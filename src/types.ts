export interface IssueComment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface CivicIssue {
  id: string;
  title: string;
  description: string;
  category: "Pothole" | "Broken Sign" | "Graffiti" | "Streetlight Out" | "Water Leak" | "Trash Dumping" | "Other";
  severity: "Low" | "Medium" | "High" | "Critical";
  status: "Reported" | "Verified" | "Dispatched" | "In Progress" | "Resolved";
  latitude: number;
  longitude: number;
  address: string;
  reportedAt: string;
  reportedBy: string; // "Citizen" or user identifier
  imageUrl?: string;
  verificationNotes?: string;
  duplicateOfId?: string; // If Verification Agent detects a duplicate
  priorityScore: number; // calculated by Prioritization Agent (0-100)
  priorityNotes?: string;
  assignedUnit?: string; // Name of dispatch team / vehicle
  resolutionNotes?: string;
  resolvedAt?: string;
  comments?: IssueComment[];
  upvotes?: number;
  upvotedBy?: string[];
}

export interface AgentState {
  name: string;
  status: "idle" | "processing" | "success" | "error";
  lastAction: string;
  logs: string[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "model" | "system";
  parts: { text: string }[];
  timestamp: string;
  agentName?: string; // Citizen Assistant or Officer Copilot
}

export interface PredictionMetric {
  neighborhood: string;
  infrastructureAge: number;
  decayRate: number; // % annual wear
  predictedIssuesCount: number; // forecast for next 6 months
  riskLevel: "Low" | "Medium" | "High";
  riskDetails: string;
}

export interface ServiceRoute {
  id: string;
  unitName: string;
  vehicleType: string;
  issuesToVisit: CivicIssue[];
  optimizedPath: { lat: number; lng: number }[];
  totalDistanceKm: number;
  totalDurationMins: number;
}

export interface AdminRequest {
  id: string;
  emailOrPhone: string;
  displayName: string;
  status: "pending" | "approved" | "denied";
  requestedAt: string;
  reason: string;
}

