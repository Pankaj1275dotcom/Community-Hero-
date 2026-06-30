import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { db } from "./server/db";
import {
  runVisionAgent,
  runVerificationAgent,
  runPrioritizationAgent,
  runPredictionAgent,
  runRoutingAgent,
  runChatAgent,
} from "./server/agents";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parsers with limits for vision base64 image payloads
  app.use(express.json({ limit: "15mb" }));
  app.use(express.urlencoded({ limit: "15mb", extended: true }));

  // ==========================================
  // API ROUTES (Always register FIRST)
  // ==========================================

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Get detected user details from proxy headers or metadata fallback
  app.get("/api/auth/detected-user", (req, res) => {
    const headers = req.headers;
    let detectedEmail = "";
    
    // Look through common user email headers from proxies/IAPs
    const emailHeaderKeys = [
      "x-goog-authenticated-user-email",
      "x-forwarded-email",
      "x-forwarded-user",
      "x-appengine-user-email"
    ];

    for (const key of emailHeaderKeys) {
      const val = headers[key];
      if (val && typeof val === "string") {
        detectedEmail = val.replace("accounts.google.com:", "").trim();
        break;
      }
    }

    // Default fallback to MNIT user email from request metadata
    if (!detectedEmail) {
      detectedEmail = "2023uee1275@mnit.ac.in";
    }

    // Generate a clean display name from the email prefix
    let displayName = "MNIT Student";
    if (detectedEmail.includes("@")) {
      const prefix = detectedEmail.split("@")[0];
      // If MNIT style, format as MNIT Student (prefix), else titlecase
      if (prefix.toLowerCase().startsWith("2023uee")) {
        displayName = `MNIT Student (${prefix})`;
      } else {
        displayName = prefix.split(".")[0].replace(/^\w/, (c) => c.toUpperCase());
      }
    }

    res.json({
      email: detectedEmail,
      displayName: displayName,
      uid: `google-${detectedEmail.replace(/[^a-zA-Z0-9]/g, "-")}`
    });
  });

  // 1. Issues CRUD
  app.get("/api/issues", (req, res) => {
    try {
      const issues = db.getIssues();
      res.json(issues);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Create a new issue (Runs Verification and Prioritization agents automatically)
  app.post("/api/issues", async (req, res) => {
    try {
      const { title, description, category, latitude, longitude, address, imageUrl } = req.body;
      
      if (!title || !category || !latitude || !longitude) {
        return res.status(400).json({ error: "Missing required fields: title, category, latitude, longitude" });
      }

      // Add report with defaults
      const draftIssue = db.addIssue({
        title,
        description: description || "No additional description provided.",
        category,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        address: address || "Unknown Address",
        imageUrl: imageUrl || "",
      });

      const logs: string[] = [`[Civic Intelligence Core] Received new report: "${title}"`];

      // Step 1: Verification Agent Check for duplicates
      const existingIssues = db.getIssues().filter((i) => i.id !== draftIssue.id);
      const verificationResult = await runVerificationAgent(draftIssue, existingIssues);
      
      logs.push(...verificationResult.logs);

      let finalStatus = "Reported";
      let duplicateOfId = undefined;
      let verNotes = verificationResult.reasoning;

      if (verificationResult.isDuplicate && verificationResult.confidenceScore > 75) {
        finalStatus = "Reported"; // Keep reported but flagged as duplicate
        duplicateOfId = verificationResult.duplicateOfId || undefined;
        verNotes = `[DUPLICATE DETECTED] ${verificationResult.reasoning}`;
      } else {
        finalStatus = "Verified";
        verNotes = `[VERIFIED UNIQUE] ${verificationResult.reasoning}`;
      }

      // Step 2: Prioritization Agent
      const prioritizationResult = await runPrioritizationAgent(draftIssue);
      logs.push(...prioritizationResult.logs);

      // Save fully enhanced report
      const updatedIssue = db.updateIssue(draftIssue.id, {
        status: finalStatus as any,
        duplicateOfId,
        verificationNotes: verNotes,
        priorityScore: prioritizationResult.priorityScore,
        priorityNotes: prioritizationResult.priorityNotes,
      });

      res.json({
        issue: updatedIssue,
        logs,
      });
    } catch (error: any) {
      console.error("API Create Issue Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Update status or dispatch info
  app.put("/api/issues/:id", (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const updated = db.updateIssue(id, updates);
      if (!updated) {
        return res.status(404).json({ error: "Issue not found" });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Upvote an issue
  app.post("/api/issues/:id/upvote", (req, res) => {
    try {
      const { id } = req.params;
      const { userKey } = req.body;
      if (!userKey) {
        return res.status(400).json({ error: "Missing userKey for upvote validation" });
      }
      const updated = db.upvoteIssue(id, userKey);
      if (!updated) {
        return res.status(404).json({ error: "Issue not found" });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Re-run Prioritization Agent on a specific issue
  app.post("/api/agents/prioritize/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const issue = db.getIssueById(id);
      if (!issue) {
        return res.status(404).json({ error: "Issue not found" });
      }
      const prioritizationResult = await runPrioritizationAgent(issue);
      const updatedIssue = db.updateIssue(id, {
        priorityScore: prioritizationResult.priorityScore,
        priorityNotes: prioritizationResult.priorityNotes,
      });
      res.json({
        success: true,
        issue: updatedIssue,
        logs: prioritizationResult.logs,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Add comment to an issue
  app.post("/api/issues/:id/comments", (req, res) => {
    try {
      const { id } = req.params;
      const { author, text } = req.body;
      if (!author || !text) {
        return res.status(400).json({ error: "Missing author or text for comment" });
      }
      const comment = db.addComment(id, author, text);
      if (!comment) {
        return res.status(404).json({ error: "Issue not found" });
      }
      res.json({ success: true, comment });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Delete an issue
  app.delete("/api/issues/:id", (req, res) => {
    try {
      const { id } = req.params;
      const deleted = db.deleteIssue(id);
      if (!deleted) {
        return res.status(404).json({ error: "Issue not found" });
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Reset database to defaults
  app.post("/api/issues/reset", (req, res) => {
    try {
      db.reset();
      res.json({ success: true, issues: db.getIssues() });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Admin approval request endpoints
  app.get("/api/admin/requests", (req, res) => {
    try {
      const requests = db.getAdminRequests();
      res.json(requests);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/admin/requests", (req, res) => {
    try {
      const { emailOrPhone, displayName, reason } = req.body;
      if (!emailOrPhone || !displayName) {
        return res.status(400).json({ error: "Missing required fields: emailOrPhone, displayName" });
      }
      const newRequest = db.addAdminRequest({
        emailOrPhone,
        displayName,
        reason: reason || "No description provided."
      });
      res.json({ success: true, request: newRequest });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put("/api/admin/requests/:id", (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      if (status !== "approved" && status !== "denied") {
        return res.status(400).json({ error: "Invalid status. Must be approved or denied." });
      }
      const updated = db.updateAdminRequestStatus(id, status);
      if (!updated) {
        return res.status(404).json({ error: "Admin request not found" });
      }
      res.json({ success: true, request: updated });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // 2. Predictions Agent Forecasts
  app.get("/api/predictions", async (req, res) => {
    try {
      const issues = db.getIssues();
      const forecast = await runPredictionAgent(issues);
      res.json(forecast);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // 3. Vision Agent Image Classification
  app.post("/api/agents/vision", async (req, res) => {
    try {
      const { imageBase64, mimeType } = req.body;
      if (!imageBase64) {
        return res.status(400).json({ error: "Missing imageBase64 data" });
      }
      const type = mimeType || "image/jpeg";
      // Remove data:image/...;base64, prefix if sent
      const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");
      
      const result = await runVisionAgent(cleanBase64, type);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // 4. Routing Agent truck path optimization
  app.post("/api/agents/route", (req, res) => {
    try {
      const { unitName, issueIds } = req.body;
      if (!unitName || !issueIds || !Array.isArray(issueIds)) {
        return res.status(400).json({ error: "Missing unitName or valid issueIds array" });
      }

      const allIssues = db.getIssues();
      const issuesToRoute = allIssues.filter((i) => issueIds.includes(i.id));

      const routingResult = runRoutingAgent(unitName, issuesToRoute);
      res.json(routingResult);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // 5. Chat Agent conversational turn
  app.post("/api/agents/chat", async (req, res) => {
    try {
      const { message, history, persona } = req.body;
      if (!message) {
        return res.status(400).json({ error: "Missing message body" });
      }

      const selectedPersona = persona === "officer" ? "officer" : "citizen";
      const result = await runChatAgent(message, history || [], selectedPersona);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ==========================================
  // VITE DEVELOPMENT MIDDLEWARE / PRODUCTION STATIC SERVING
  // ==========================================
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Bind to port 3000 and 0.0.0.0
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Community Hero AI] Server booting up on http://localhost:${PORT}`);
  });
}

startServer();
