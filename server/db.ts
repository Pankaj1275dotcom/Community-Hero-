import fs from "fs";
import path from "path";
import { CivicIssue, PredictionMetric, AdminRequest, IssueComment } from "../src/types";

const DATA_DIR = path.join(process.cwd(), "data");
const ISSUES_FILE = path.join(DATA_DIR, "issues.json");

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Generate high-fidelity default civic issues in San Francisco
const DEFAULT_ISSUES: CivicIssue[] = [
  {
    id: "issue-1",
    title: "Hazardous Deep Pothole",
    description: "Extremely deep pothole in the middle of the active driving lane near Civic Center. Causing cars to swerve dangerously into oncoming lanes.",
    category: "Pothole",
    severity: "High",
    status: "Reported",
    latitude: 37.7793,
    longitude: -122.4192,
    address: "Civic Center, San Francisco, CA 94102",
    reportedAt: new Date(Date.now() - 36 * 3600 * 1000).toISOString(), // 36 hours ago
    reportedBy: "Citizen",
    priorityScore: 78,
    priorityNotes: "Located in high-traffic lane near Civic Center Plaza. High density of bus transit.",
    imageUrl: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=600&q=80",
    upvotes: 12,
    upvotedBy: ["usr-1", "usr-2", "usr-3"]
  },
  {
    id: "issue-2",
    title: "Obstructed Stop Sign at Intersection",
    description: "The STOP sign at this busy intersection is completely covered by thick, overgrown tree branches. Drivers are running the stop sign, nearly causing accidents.",
    category: "Broken Sign",
    severity: "High",
    status: "Verified",
    latitude: 37.7599,
    longitude: -122.4148,
    address: "16th St & Valencia St, San Francisco, CA 94103",
    reportedAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString(), // 12 hours ago
    reportedBy: "Citizen",
    verificationNotes: "Verified by Verification Agent. No active duplicate reports. Checked street view matching.",
    priorityScore: 85,
    priorityNotes: "Critical safety hazard near school crosswalk. Elevated prioritisation for school zone safety.",
    imageUrl: "https://images.unsplash.com/photo-1597200381847-30ec200eeb9a?auto=format&fit=crop&w=600&q=80",
    upvotes: 24,
    upvotedBy: ["usr-4", "usr-5"]
  },
  {
    id: "issue-3",
    title: "Streetlight Out - Dark Corner",
    description: "Three consecutive streetlights are completely dark along this stretch. The entire block is pitch black at night, making residents feel highly unsafe.",
    category: "Streetlight Out",
    severity: "Medium",
    status: "Dispatched",
    latitude: 37.7785,
    longitude: -122.4056,
    address: "8th St & Harrison St, San Francisco, CA 94103",
    reportedAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(), // 2 days ago
    reportedBy: "Citizen",
    priorityScore: 58,
    priorityNotes: "Medium density zone. Increases night-time crime vulnerability.",
    assignedUnit: "Utility Truck 4",
    upvotes: 5,
    upvotedBy: ["usr-6"]
  },
  {
    id: "issue-4",
    title: "Major Water Main Leak",
    description: "Clean water is gushing out of the sidewalk pavement at a very high rate. It's starting to flood the gutter and create a massive pool on the road.",
    category: "Water Leak",
    severity: "Critical",
    status: "In Progress",
    latitude: 37.7609,
    longitude: -122.4350,
    address: "18th St & Castro St, San Francisco, CA 94114",
    reportedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(), // 2 hours ago
    reportedBy: "Citizen",
    priorityScore: 94,
    priorityNotes: "Active flood hazard and critical natural resource wasting. Immediate hazard to local commercial basements.",
    assignedUnit: "Emergency Plumbing Unit A",
    imageUrl: "https://images.unsplash.com/photo-1542013936693-8848e574047a?auto=format&fit=crop&w=600&q=80",
    upvotes: 41,
    upvotedBy: ["usr-7", "usr-8", "usr-9"]
  },
  {
    id: "issue-5",
    title: "Graffiti on Historic Mural",
    description: "Vandalism with spray paint covering a substantial portion of the community mural on the neighborhood center wall.",
    category: "Graffiti",
    severity: "Low",
    status: "Resolved",
    latitude: 37.7694,
    longitude: -122.4862,
    address: "Golden Gate Park, San Francisco, CA 94121",
    reportedAt: new Date(Date.now() - 72 * 3600 * 1000).toISOString(), // 3 days ago
    reportedBy: "Citizen",
    priorityScore: 32,
    priorityNotes: "Non-structural cosmetic issue. Culturally sensitive mural cleanup.",
    resolutionNotes: "Graffiti cleaned and custom protective anti-graffiti clear coating applied to the mural. Community notified.",
    resolvedAt: new Date(Date.now() - 6 * 3600 * 1000).toISOString(), // 6 hours ago
    upvotes: 2,
    upvotedBy: []
  }
];

// Predictive infrastructure models for sf neighborhoods
const DEFAULT_PREDICTIONS: PredictionMetric[] = [
  {
    neighborhood: "Mission District",
    infrastructureAge: 42,
    decayRate: 5.4,
    predictedIssuesCount: 18,
    riskLevel: "High",
    riskDetails: "Ageing storm drainage and water pipes combined with high vehicle transit. Pothole occurrence predicted to spike 20% in winter."
  },
  {
    neighborhood: "Civic Center / Tenderloin",
    infrastructureAge: 38,
    decayRate: 4.8,
    predictedIssuesCount: 14,
    riskLevel: "High",
    riskDetails: "Streetlight degradation is critical due to older copper wiring circuits. Elevated risk of block outages."
  },
  {
    neighborhood: "Castro / Noe Valley",
    infrastructureAge: 35,
    decayRate: 2.9,
    predictedIssuesCount: 6,
    riskLevel: "Medium",
    riskDetails: "Moderate road surface wear. Main hazards include gas pipeline age and tree roots buckling concrete sidewalks."
  },
  {
    neighborhood: "Richmond / Sunset",
    infrastructureAge: 50,
    decayRate: 3.1,
    predictedIssuesCount: 8,
    riskLevel: "Medium",
    riskDetails: "Sewer infrastructure age is high, but sandy soil buffers road buckling. High fog/salt water corrosion of metal signs."
  },
  {
    neighborhood: "Presidio / Marina",
    infrastructureAge: 25,
    decayRate: 1.2,
    predictedIssuesCount: 3,
    riskLevel: "Low",
    riskDetails: "Recently modernized grids and road re-surfacing. Low expectation of critical infrastructure failures."
  }
];

class Database {
  private issues: CivicIssue[] = [];
  private adminRequests: AdminRequest[] = [];

  constructor() {
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(ISSUES_FILE)) {
        const data = fs.readFileSync(ISSUES_FILE, "utf-8");
        this.issues = JSON.parse(data);
      } else {
        this.issues = [...DEFAULT_ISSUES];
        this.save();
      }
    } catch (e) {
      console.error("Error loading issues database, using defaults:", e);
      this.issues = [...DEFAULT_ISSUES];
    }

    try {
      const adminRequestsFile = path.join(DATA_DIR, "admin_requests.json");
      if (fs.existsSync(adminRequestsFile)) {
        const data = fs.readFileSync(adminRequestsFile, "utf-8");
        this.adminRequests = JSON.parse(data);
      } else {
        this.adminRequests = [];
        this.saveAdminRequests();
      }
    } catch (e) {
      console.error("Error loading admin requests database:", e);
      this.adminRequests = [];
    }
  }

  private save() {
    try {
      fs.writeFileSync(ISSUES_FILE, JSON.stringify(this.issues, null, 2), "utf-8");
    } catch (e) {
      console.error("Error saving issues database:", e);
    }
  }

  private saveAdminRequests() {
    try {
      const adminRequestsFile = path.join(DATA_DIR, "admin_requests.json");
      fs.writeFileSync(adminRequestsFile, JSON.stringify(this.adminRequests, null, 2), "utf-8");
    } catch (e) {
      console.error("Error saving admin requests:", e);
    }
  }

  public getAdminRequests(): AdminRequest[] {
    return this.adminRequests;
  }

  public addAdminRequest(req: Omit<AdminRequest, "id" | "requestedAt" | "status">): AdminRequest {
    const existingIdx = this.adminRequests.findIndex(r => r.emailOrPhone === req.emailOrPhone);
    if (existingIdx !== -1) {
      this.adminRequests[existingIdx].status = "pending";
      this.adminRequests[existingIdx].reason = req.reason;
      this.adminRequests[existingIdx].requestedAt = new Date().toISOString();
      this.saveAdminRequests();
      return this.adminRequests[existingIdx];
    }

    const newReq: AdminRequest = {
      ...req,
      id: `req-${Date.now()}`,
      status: "pending",
      requestedAt: new Date().toISOString()
    };
    this.adminRequests.push(newReq);
    this.saveAdminRequests();
    return newReq;
  }

  public updateAdminRequestStatus(id: string, status: "approved" | "denied"): AdminRequest | null {
    const idx = this.adminRequests.findIndex(r => r.id === id);
    if (idx === -1) return null;
    this.adminRequests[idx].status = status;
    this.saveAdminRequests();
    return this.adminRequests[idx];
  }

  public getIssues(): CivicIssue[] {
    return this.issues;
  }

  public getIssueById(id: string): CivicIssue | undefined {
    return this.issues.find((i) => i.id === id);
  }

  public addIssue(issue: Omit<CivicIssue, "id" | "reportedAt" | "status" | "priorityScore" | "severity" | "reportedBy"> & { severity?: CivicIssue['severity'], reportedBy?: string }): CivicIssue {
    const newIssue: CivicIssue = {
      ...issue,
      severity: issue.severity || "Medium",
      reportedBy: issue.reportedBy || "Citizen",
      id: `issue-${Date.now()}`,
      status: "Reported",
      reportedAt: new Date().toISOString(),
      priorityScore: 50 // default, to be recalculated by agent
    };
    this.issues.push(newIssue);
    this.save();
    return newIssue;
  }

  public updateIssue(id: string, updates: Partial<CivicIssue>): CivicIssue | null {
    const idx = this.issues.findIndex((i) => i.id === id);
    if (idx === -1) return null;
    this.issues[idx] = { ...this.issues[idx], ...updates };
    this.save();
    return this.issues[idx];
  }

  public upvoteIssue(id: string, userKey: string): CivicIssue | null {
    const idx = this.issues.findIndex((i) => i.id === id);
    if (idx === -1) return null;
    
    if (!this.issues[idx].upvotedBy) {
      this.issues[idx].upvotedBy = [];
    }
    if (!this.issues[idx].upvotes) {
      this.issues[idx].upvotes = 0;
    }
    
    const upvotedByList = this.issues[idx].upvotedBy!;
    if (upvotedByList.includes(userKey)) {
      // Toggle off upvote
      const removeIndex = upvotedByList.indexOf(userKey);
      upvotedByList.splice(removeIndex, 1);
      this.issues[idx].upvotes = Math.max(0, this.issues[idx].upvotes! - 1);
    } else {
      // Toggle on upvote
      upvotedByList.push(userKey);
      this.issues[idx].upvotes = (this.issues[idx].upvotes || 0) + 1;
    }

    // Agents prioritize issues based on upvotes because more citizens are affected.
    // Let's dynamically recalibrate the priorityScore with an upvote impact boost.
    // Upvotes * 3 added to the score, capped at 100.
    const basePriority = this.issues[idx].priorityScore || 50;
    const upvotesCount = this.issues[idx].upvotes || 0;
    const boost = upvotesCount * 3;
    this.issues[idx].priorityScore = Math.min(100, Math.max(10, Math.round(basePriority + boost)));
    if (!this.issues[idx].priorityNotes) {
      this.issues[idx].priorityNotes = "";
    }
    this.issues[idx].priorityNotes = `Adjusted with dynamic public upvote multiplier (+${boost} pts for ${upvotesCount} citizen supports). ` + this.issues[idx].priorityNotes;

    this.save();
    return this.issues[idx];
  }

  public addComment(issueId: string, author: string, text: string): IssueComment | null {
    const idx = this.issues.findIndex((i) => i.id === issueId);
    if (idx === -1) return null;
    
    if (!this.issues[idx].comments) {
      this.issues[idx].comments = [];
    }
    
    const newComment: IssueComment = {
      id: `comment-${Date.now()}`,
      author,
      text,
      createdAt: new Date().toISOString()
    };
    
    this.issues[idx].comments!.push(newComment);
    this.save();
    return newComment;
  }

  public deleteIssue(id: string): boolean {
    const initialLen = this.issues.length;
    this.issues = this.issues.filter((i) => i.id !== id);
    if (this.issues.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  public getPredictions(): PredictionMetric[] {
    return DEFAULT_PREDICTIONS;
  }

  public reset() {
    this.issues = [...DEFAULT_ISSUES];
    this.save();
  }
}

export const db = new Database();
