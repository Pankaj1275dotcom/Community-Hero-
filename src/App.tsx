import React, { useState, useEffect } from "react";
import { CivicIssue, ChatMessage, PredictionMetric, AgentState, AdminRequest } from "./types";
import MapView from "./components/MapView";
import CitizenView from "./components/CitizenView";
import OfficerDashboard from "./components/OfficerDashboard";
import AgentStatusPanel from "./components/AgentStatusPanel";
import AuthPortal, { UserProfile } from "./components/AuthPortal";
import AdminApprovalPortal from "./components/AdminApprovalPortal";
import CommunityHeroLogo from "./components/Logo";
import {
  Eye,
  MapPin,
  CheckSquare,
  Shield,
  Activity,
  Truck,
  UserCheck,
  Settings,
  AlertTriangle,
  Building,
  Users,
  X,
  Compass,
  Calendar,
  Layers,
  Sparkles,
  ChevronRight,
  Terminal,
  Clock,
  LogOut,
  Sun,
  Moon,
} from "lucide-react";

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [adminRequests, setAdminRequests] = useState<AdminRequest[]>([]);
  const [isProcessingRequest, setIsProcessingRequest] = useState(false);
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);

  const isSuperAdmin = currentUser?.emailOrPhone === "sainipankaj9456@gmail.com";
  const userRequest = adminRequests.find((r) => r.emailOrPhone === currentUser?.emailOrPhone) || null;
  const isApprovedAdmin = isSuperAdmin || userRequest?.status === "approved";

  const [issues, setIssues] = useState<CivicIssue[]>([]);
  const [predictions, setPredictions] = useState<PredictionMetric[]>([]);
  const [selectedIssue, setSelectedIssue] = useState<CivicIssue | null>(null);
  const [mapCoords, setMapCoords] = useState<{ lat: number; lng: number; address: string } | null>(null);

  // Active truck route optimized path to highlight on map
  const [activeRoutePath, setActiveRoutePath] = useState<{ lat: number; lng: number }[] | null>(null);
  const [activeRouteUnit, setActiveRouteUnit] = useState<string>("");

  // Tabs for the primary user perspective selector
  const [userRole, setUserRole] = useState<"citizen" | "officer">("citizen");

  // Global Multi-Agent logs list
  const [telemetryLogs, setTelemetryLogs] = useState<string[]>([
    "[Civic Intelligence Core] Initializing platform systems...",
    "[Mapping Agent] Georeferencing central depot at San Francisco Civic Center (37.7793, -122.4192).",
    "[Prediction Agent] Synced historical decay coefficients.",
  ]);

  // Conversational states
  const [citizenChat, setCitizenChat] = useState<ChatMessage[]>([]);
  const [officerChat, setOfficerChat] = useState<ChatMessage[]>([]);

  // Loading states
  const [isReporting, setIsReporting] = useState(false);
  const [isChatting, setIsChatting] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // List of the 8 agents for telemetry
  const [agents, setAgents] = useState<any[]>([
    {
      id: "vision",
      name: "Vision Agent",
      icon: Eye,
      description: "Classifies photo reports, identifies issues, and estimates hazard severity.",
      status: "idle",
      lastAction: "Awaiting new report attachment.",
    },
    {
      id: "mapping",
      name: "Mapping Agent",
      icon: MapPin,
      description: "Appends location tags, maps metadata, and coordinates grid overlay.",
      status: "idle",
      lastAction: "Plotted default San Francisco assets.",
    },
    {
      id: "verification",
      name: "Verification Agent",
      icon: CheckSquare,
      description: "Applies semantic models to detect duplications in spatial buffer ranges.",
      status: "idle",
      lastAction: "Idle.",
    },
    {
      id: "prioritization",
      name: "Prioritization Agent",
      icon: Shield,
      description: "Formulates safety risk scores based on public severity and local traffic factors.",
      status: "idle",
      lastAction: "Risk weight factors fully stabilized.",
    },
    {
      id: "prediction",
      name: "Prediction Agent",
      icon: Activity,
      description: "Forecasts concrete/infrastructure wear rates and identifies structural risk spots.",
      status: "idle",
      lastAction: "Decay forecast charts synced.",
    },
    {
      id: "routing",
      name: "Routing Agent",
      icon: Truck,
      description: "Computes traveling salesperson optimization algorithms for repair dispatch crews.",
      status: "idle",
      lastAction: "Standing by for route requests.",
    },
    {
      id: "citizen",
      name: "Citizen Assistant",
      icon: UserCheck,
      description: "Interactive helper answering citizen questions and guiding report flows.",
      status: "idle",
      lastAction: "Citizen chat assistant thread online.",
    },
    {
      id: "officer",
      name: "Officer Copilot",
      icon: Settings,
      description: "Logistics copilot parsing dispatch schedules and generating work orders.",
      status: "idle",
      lastAction: "Officer command assistant thread online.",
    },
  ]);

  // Load issues, predictions, and admin requests
  useEffect(() => {
    fetchIssues();
    fetchPredictions();
    fetchAdminRequests();
  }, [currentUser]);

  const fetchIssues = async () => {
    try {
      const res = await fetch("/api/issues");
      const data = await res.json();
      if (Array.isArray(data)) {
        setIssues(data);
        // Sync selectedIssue with fresh values
        setSelectedIssue((prev) => {
          if (!prev) return null;
          const updated = data.find((i) => i.id === prev.id);
          return updated || prev;
        });
      }
    } catch (e) {
      console.error("Error fetching issues:", e);
    }
  };

  const fetchAdminRequests = async () => {
    try {
      const res = await fetch("/api/admin/requests");
      const data = await res.json();
      if (Array.isArray(data)) {
        setAdminRequests(data);
      }
    } catch (e) {
      console.error("Error fetching admin requests:", e);
    }
  };

  const handleSubmitAdminRequest = async (reason: string) => {
    if (!currentUser) return;
    setIsSubmittingRequest(true);
    try {
      const res = await fetch("/api/admin/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          emailOrPhone: currentUser.emailOrPhone,
          displayName: currentUser.displayName,
          reason,
        }),
      });
      const data = await res.json();
      if (data.success) {
        addTelemetry([`[Security Engine] Dispatch access request registered for ${currentUser.displayName}.`]);
        await fetchAdminRequests();
      }
    } catch (e) {
      console.error("Error submitting admin request:", e);
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  const handleApproveAdminRequest = async (id: string, status: "approved" | "denied") => {
    setIsProcessingRequest(true);
    try {
      const res = await fetch(`/api/admin/requests/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.success) {
        const actionLabel = status === "approved" ? "APPROVED" : "DENIED";
        addTelemetry([`[Security Engine] Super Admin sainipankaj9456@gmail.com ${actionLabel} request ID: ${id}`]);
        await fetchAdminRequests();
      }
    } catch (e) {
      console.error("Error updating admin request:", e);
    } finally {
      setIsProcessingRequest(false);
    }
  };

  const handleAddComment = async (issueId: string, text: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/issues/${issueId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: currentUser.displayName,
          text,
        }),
      });
      const data = await res.json();
      if (data.success) {
        addTelemetry([`[Citizen Portal] Comment added to ticket ${issueId} by ${currentUser.displayName}.`]);
        await fetchIssues();
      }
    } catch (e) {
      console.error("Error adding comment:", e);
    }
  };

  const handleUpvoteIssue = async (issueId: string) => {
    const userKey = currentUser?.emailOrPhone || "guest";
    try {
      const res = await fetch(`/api/issues/${issueId}/upvote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userKey }),
      });
      const data = await res.json();
      if (data && !data.error) {
        addTelemetry([`[Citizen Portal] Registered upvote on issue ${issueId}. Total votes: ${data.upvotes || 0}`]);
        await fetchIssues();
        
        // Trigger server-side dynamic prioritization agent recheck for this issue!
        setAgentStatus("prioritization", "processing", "Recalibrating priority score via LLM based on new vote counts...");
        try {
          const reRes = await fetch(`/api/agents/prioritize/${issueId}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
          });
          const reData = await reRes.json();
          if (reData.success) {
            addTelemetry(reData.logs);
            setAgentStatus("prioritization", "success", "Prioritization successfully recalculated.");
            await fetchIssues();
            
            // If the selected issue is the one upvoted, update its inspector state
            if (selectedIssue && selectedIssue.id === issueId) {
              setSelectedIssue(reData.issue);
            }
          } else {
            setAgentStatus("prioritization", "success", "Score persisted.");
          }
        } catch (pe) {
          console.error("Prioritization agent re-run failed:", pe);
          setAgentStatus("prioritization", "error", "Recalibration failed.");
        }
      }
    } catch (e) {
      console.error("Upvote failed:", e);
    }
  };

  const fetchPredictions = async () => {
    try {
      const res = await fetch("/api/predictions");
      const data = await res.json();
      if (data && data.predictions) {
        setPredictions(data.predictions);
        if (data.logs) {
          addTelemetry(data.logs);
        }
      }
    } catch (e) {
      console.error("Error fetching predictions:", e);
    }
  };

  const addTelemetry = (newLogs: string[]) => {
    setTelemetryLogs((prev) => [...prev, ...newLogs]);
  };

  const setAgentStatus = (id: string, status: "idle" | "processing" | "success" | "error", lastAction: string) => {
    setAgents((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status, lastAction } : a))
    );
  };

  // Callback to submit a new issue
  const handleReportIssue = async (payload: any) => {
    setIsReporting(true);
    setAgentStatus("vision", "processing", "Classifying issue photograph...");
    setAgentStatus("verification", "processing", "Cross-referencing active report grids...");
    setAgentStatus("prioritization", "processing", "Evaluating risk multipliers...");
    setAgentStatus("mapping", "processing", "Mapping geoposition coordinates...");

    try {
      const res = await fetch("/api/issues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (result.issue) {
        // Refresh local issues
        await fetchIssues();
        
        // Push agent logs to telemetry terminal
        addTelemetry(result.logs);
        
        setAgentStatus("vision", "success", "Successfully parsed and classified.");
        setAgentStatus("verification", "success", "Uniqueness verify completed.");
        setAgentStatus("prioritization", "success", "Assigned dynamic priority score.");
        setAgentStatus("mapping", "success", "Geolocated onto interactive canvas.");
        
        // Select the newly created issue
        setSelectedIssue(result.issue);
        return true;
      }
    } catch (err) {
      console.error("Report issue failed:", err);
      setAgentStatus("vision", "error", "Classification failed.");
      setAgentStatus("verification", "error", "Scan aborted.");
    } finally {
      setIsReporting(false);
    }
    return false;
  };

  // Callback to chat with citizen/officer assistants
  const handleSendMessage = async (msg: string) => {
    const isCitizen = userRole === "citizen";
    const currentChat = isCitizen ? citizenChat : officerChat;
    const agentId = isCitizen ? "citizen" : "officer";
    const agentName = isCitizen ? "Citizen Assistant" : "Officer Copilot";

    // Append user turn
    const userMsg: ChatMessage = {
      id: `chat-usr-${Date.now()}`,
      role: "user",
      parts: [{ text: msg }],
      timestamp: new Date().toISOString(),
    };

    if (isCitizen) {
      setCitizenChat((prev) => [...prev, userMsg]);
    } else {
      setOfficerChat((prev) => [...prev, userMsg]);
    }

    setIsChatting(true);
    setAgentStatus(agentId, "processing", "Analyzing natural language input...");

    try {
      const res = await fetch("/api/agents/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: msg,
          history: currentChat,
          persona: userRole,
        }),
      });
      const result = await res.json();
      if (result.text) {
        const modelMsg: ChatMessage = {
          id: `chat-mdl-${Date.now()}`,
          role: "model",
          parts: [{ text: result.text }],
          timestamp: new Date().toISOString(),
        };

        if (isCitizen) {
          setCitizenChat((prev) => [...prev, modelMsg]);
        } else {
          setOfficerChat((prev) => [...prev, modelMsg]);
        }

        addTelemetry(result.logs);
        setAgentStatus(agentId, "success", "Replied to query.");
      }
    } catch (err) {
      console.error("Chat turn failed:", err);
      setAgentStatus(agentId, "error", "Loop disrupted.");
    } finally {
      setIsChatting(false);
    }
  };

  // Callback to optimize routes for dispatch trucks
  const handleOptimizeRoute = async (unitName: string, issueIds: string[]) => {
    setIsOptimizing(true);
    setAgentStatus("routing", "processing", "Executing spatial TSP heuristics...");

    try {
      const res = await fetch("/api/agents/route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ unitName, issueIds }),
      });
      const result = await res.json();
      if (result.optimizedPath) {
        setActiveRoutePath(result.optimizedPath);
        setActiveRouteUnit(unitName);
        addTelemetry(result.logs);
        
        // Update assigned truck tag in all targeted issues locally & on server
        for (const issueId of issueIds) {
          await fetch(`/api/issues/${issueId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              status: "Dispatched",
              assignedUnit: unitName,
            }),
          });
        }
        await fetchIssues(); // re-fetch to see dispatched badges
        
        setAgentStatus("routing", "success", `Optimized route sequence for ${unitName}.`);
        return result;
      }
    } catch (err) {
      console.error("Routing optimization failed:", err);
      setAgentStatus("routing", "error", "Logistics logic fault.");
    } finally {
      setIsOptimizing(false);
    }
    return null;
  };

  // Update status (e.g. mark complete)
  const handleUpdateIssueStatus = async (id: string, updates: Partial<CivicIssue>) => {
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/issues/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        await fetchIssues();
        const updatedObj = await res.json();
        setSelectedIssue(updatedObj);
        addTelemetry([
          `[Civic Intelligence Core] Work-ticket ID ${id} status updated directly to: "${updates.status}".`,
        ]);
      }
    } catch (e) {
      console.error("Status update failed:", e);
    } finally {
      setIsUpdating(false);
    }
  };

  // Reset database back to default initial issues
  const handleResetDatabase = async () => {
    try {
      const res = await fetch("/api/issues/reset", { method: "POST" });
      if (res.ok) {
        await fetchIssues();
        setSelectedIssue(null);
        setActiveRoutePath(null);
        setActiveRouteUnit("");
        addTelemetry(["[Civic Intelligence Core] Resetting databases to SF defaults. All telemetry cleared."]);
      }
    } catch (e) {
      console.error("Reset database failed:", e);
    }
  };

  return (
    <div className={`min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans ${highContrast ? "high-contrast-light" : ""}`}>
      {/* Top Navigation Bar */}
      <header className="bg-slate-900 border-b border-slate-800 px-4 py-3 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CommunityHeroLogo size="sm" />
            <div>
              <h1 className="font-bold text-sm tracking-tight text-slate-100 leading-none">Community Hero AI</h1>
              <p className="text-[9px] text-slate-500 uppercase tracking-widest font-mono mt-1">Civic Intelligence Platform</p>
            </div>
          </div>

          {/* Perspective Toggle (Citizen vs Officer Command Dashboard) */}
          <div className="flex items-center gap-3">
            {/* Accessibility Toggle */}
            <button
              onClick={() => {
                setHighContrast(!highContrast);
                addTelemetry([`[UI Core] Theme set to: ${!highContrast ? "High-Contrast Light Theme" : "Default Dark Theme"}`]);
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                highContrast
                  ? "bg-white border-slate-300 text-slate-900 shadow-sm"
                  : "bg-slate-950 border-slate-800 text-slate-300 hover:text-slate-100 hover:bg-slate-900"
              }`}
              title={highContrast ? "Switch to Dark Theme" : "Switch to High-Contrast Light Theme"}
              id="accessibility-theme-toggle"
            >
              {highContrast ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-amber-600" />
                  <span className="hidden md:inline">Dark Mode</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                  <span className="hidden md:inline">High Contrast</span>
                </>
              )}
            </button>

            {currentUser && (
              <div className="flex items-center gap-2 bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-800">
                <div className="w-5 h-5 rounded-full overflow-hidden bg-emerald-600 flex items-center justify-center text-white text-[10px]">
                  {currentUser.photoURL ? (
                    <img src={currentUser.photoURL} alt={currentUser.displayName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    currentUser.displayName.charAt(0)
                  )}
                </div>
                <span className="text-[11px] text-slate-300 hidden sm:inline truncate max-w-[120px] font-medium">{currentUser.displayName}</span>
                <button
                  onClick={() => setCurrentUser(null)}
                  className="text-slate-500 hover:text-rose-400 p-0.5 rounded transition-all"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {currentUser && (isApprovedAdmin || userRole === "officer") && (
              <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
                <button
                  onClick={() => setUserRole("citizen")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                    userRole === "citizen"
                      ? "bg-emerald-600 text-white shadow"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  Resident Portal
                </button>
                <button
                  onClick={() => setUserRole("officer")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                    userRole === "officer"
                      ? "bg-blue-600 text-white shadow"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Building className="w-3.5 h-3.5" />
                  {isApprovedAdmin ? "Officer Dashboard" : "Apply for Admin"}
                </button>
              </div>
            )}

            {currentUser && !isApprovedAdmin && userRole === "citizen" && (
              <button
                onClick={() => setUserRole("officer")}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-950 hover:bg-slate-900 border border-slate-800 text-rose-400 hover:text-rose-300 transition-all cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
                <span>Officer Portal</span>
              </button>
            )}
        </div>
        </div>
      </header>

      {/* Main Workspace layout */}
      <main className="max-w-7xl mx-auto p-4 md:p-6 flex-1 w-full grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left column: Map & Selected Issue details (7 cols on large screens) */}
        <section className="lg:col-span-7 flex flex-col gap-4 h-full">
          <div className="flex-1 min-h-[400px] h-[550px]">
            <MapView
              issues={issues}
              selectedIssue={selectedIssue}
              onSelectIssue={(issue) => setSelectedIssue(issue)}
              onMapClick={(coords) => setMapCoords(coords)}
              activeRoute={activeRoutePath}
              activeRouteUnit={activeRouteUnit}
            />
          </div>

          {/* Selected Issue Inspector */}
          {selectedIssue ? (
            <div className="bg-slate-900 rounded-xl border border-slate-800 p-4 space-y-3 relative animate-fade-in shadow-xl">
              <button
                onClick={() => setSelectedIssue(null)}
                className="absolute top-3 right-3 text-slate-500 hover:text-slate-300 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <span className={`text-[9px] px-2 py-0.5 rounded-full font-mono font-bold uppercase tracking-wider ${
                  selectedIssue.status === "Resolved"
                    ? "bg-emerald-950 text-emerald-400 border border-emerald-900"
                    : selectedIssue.status === "In Progress"
                    ? "bg-blue-950 text-blue-400 border border-blue-900"
                    : "bg-slate-950 text-slate-400 border border-slate-800"
                }`}>
                  {selectedIssue.status}
                </span>
                <span className={`text-[9px] px-2 py-0.5 rounded-full font-mono font-bold uppercase tracking-wider ${
                  selectedIssue.severity === "Critical"
                    ? "bg-rose-950 text-rose-400 border border-rose-900"
                    : selectedIssue.severity === "High"
                    ? "bg-amber-950 text-amber-400 border border-amber-900"
                    : "bg-slate-800 text-slate-300"
                }`}>
                  {selectedIssue.severity} Severity
                </span>
                {selectedIssue.duplicateOfId && (
                  <span className="text-[9px] px-2 py-0.5 rounded-full font-mono font-bold bg-rose-950 text-rose-300 border border-rose-900">
                    Duplicate Blocked
                  </span>
                )}
              </div>

              <div>
                <h3 className="font-bold text-sm text-slate-100 flex items-center gap-1.5">
                  {selectedIssue.title}
                </h3>
                <div className="flex items-center gap-1 text-[10px] text-slate-500 font-mono mt-0.5">
                  <MapPin className="w-3 h-3 text-slate-500" />
                  {selectedIssue.address} ({selectedIssue.latitude.toFixed(4)}, {selectedIssue.longitude.toFixed(4)})
                </div>
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/50">
                {selectedIssue.description}
              </p>

              {/* Dynamic Priority details calculated by Prioritization Agent */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs border-t border-slate-800 pt-3">
                <div className="bg-slate-950/50 p-2 rounded border border-slate-800/80 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Priority Score (AI)</span>
                    <span className="font-mono text-xs font-bold text-blue-400">{selectedIssue.priorityScore}/100</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-tight">
                    {selectedIssue.priorityNotes || "Dynamic prioritisation factors queued."}
                  </p>
                </div>

                <div className="bg-slate-950/50 p-2 rounded border border-slate-800/80 space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Verification Verdict</span>
                  <p className="text-[10px] text-slate-400 leading-tight">
                    {selectedIssue.verificationNotes || "Awaiting verification."}
                  </p>
                </div>
              </div>

              {/* Action operations for dispatchers inside Officer Dashboard perspective */}
              {userRole === "officer" && (
                <div className="flex gap-2 justify-end border-t border-slate-800 pt-3">
                  {selectedIssue.status !== "In Progress" && selectedIssue.status !== "Resolved" && (
                    <button
                      onClick={() => handleUpdateIssueStatus(selectedIssue.id, { status: "In Progress" })}
                      disabled={isUpdating}
                      className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold py-1 px-3 rounded text-[10px] uppercase tracking-wider transition-all"
                    >
                      Begin Repairs
                    </button>
                  )}
                  {selectedIssue.status !== "Resolved" && (
                    <button
                      onClick={() =>
                        handleUpdateIssueStatus(selectedIssue.id, {
                          status: "Resolved",
                          resolutionNotes: "Repair completed by City Crew. Surface re-stabilized.",
                          resolvedAt: new Date().toISOString(),
                        })
                      }
                      disabled={isUpdating}
                      className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold py-1 px-3 rounded text-[10px] uppercase tracking-wider transition-all"
                    >
                      Resolve & Close Ticket
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-slate-900 rounded-xl border border-slate-800 p-8 text-center text-xs text-slate-400 flex flex-col items-center justify-center gap-1 shadow-xl h-[120px]">
              <Compass className="w-5 h-5 text-slate-600 animate-pulse" />
              <span>Select any ticket marker on the map to inspect dynamic telemetry, or tap the map to drop a pin.</span>
            </div>
          )}
        </section>

        {/* Right column: Form uploaders, predictive analytics, and conversational agents (5 cols) */}
        <section className="lg:col-span-5 flex flex-col gap-4">
          {!currentUser ? (
            <AuthPortal onLoginSuccess={(profile) => setCurrentUser(profile)} />
          ) : userRole === "citizen" ? (
            <CitizenView
              issues={issues}
              onReportIssue={handleReportIssue}
              chatHistory={citizenChat}
              onSendMessage={handleSendMessage}
              mapCoords={mapCoords}
              onClearCoords={() => setMapCoords(null)}
              isReporting={isReporting}
              isChatting={isChatting}
              currentUserProfile={currentUser}
              onSelectIssue={(issue) => setSelectedIssue(issue)}
              onAddComment={handleAddComment}
              onUpvoteIssue={handleUpvoteIssue}
            />
          ) : isApprovedAdmin ? (
            <OfficerDashboard
              issues={issues}
              predictions={predictions}
              chatHistory={officerChat}
              onSendMessage={handleSendMessage}
              onOptimizeRoute={handleOptimizeRoute}
              onUpdateIssueStatus={handleUpdateIssueStatus}
              onResetDatabase={handleResetDatabase}
              isChatting={isChatting}
              isOptimizing={isOptimizing}
              isUpdating={isUpdating}
              isSuperAdmin={isSuperAdmin}
              adminRequests={adminRequests}
              onApproveAdminRequest={handleApproveAdminRequest}
              isProcessingRequest={isProcessingRequest}
            />
          ) : (
            <AdminApprovalPortal
              currentUser={currentUser}
              currentRequest={userRequest}
              onRefreshRequestStatus={fetchAdminRequests}
              onSubmitRequest={handleSubmitAdminRequest}
              isSubmitting={isSubmittingRequest}
            />
          )}
        </section>
      </main>

      {/* Footer / Telemetry Console */}
      <footer className="max-w-7xl mx-auto p-4 w-full mt-auto">
        <AgentStatusPanel logs={telemetryLogs} agents={agents} />
      </footer>
    </div>
  );
}
