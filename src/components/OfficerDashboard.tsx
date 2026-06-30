import React, { useState } from "react";
import { CivicIssue, ChatMessage, PredictionMetric, AdminRequest } from "../types";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Truck, MapPin, Send, AlertCircle, TrendingUp, HelpCircle, Activity, ClipboardList, CheckSquare, MessageSquare, Loader2, Sparkles, RefreshCw, ShieldAlert, Check, X } from "lucide-react";

interface OfficerDashboardProps {
  issues: CivicIssue[];
  predictions: PredictionMetric[];
  chatHistory: ChatMessage[];
  onSendMessage: (msg: string) => Promise<void>;
  onOptimizeRoute: (unitName: string, issueIds: string[]) => Promise<any>;
  onUpdateIssueStatus: (id: string, updates: Partial<CivicIssue>) => Promise<void>;
  onResetDatabase: () => Promise<void>;
  isChatting: boolean;
  isOptimizing: boolean;
  isUpdating: boolean;
  isSuperAdmin?: boolean;
  adminRequests?: AdminRequest[];
  onApproveAdminRequest?: (id: string, status: "approved" | "denied") => Promise<void>;
  isProcessingRequest?: boolean;
}

const COLORS = ["#f59e0b", "#3b82f6", "#a855f7", "#eab308", "#0ea5e9", "#10b981", "#64748b"];

export default function OfficerDashboard({
  issues,
  predictions,
  chatHistory,
  onSendMessage,
  onOptimizeRoute,
  onUpdateIssueStatus,
  onResetDatabase,
  isChatting,
  isOptimizing,
  isUpdating,
  isSuperAdmin = false,
  adminRequests = [],
  onApproveAdminRequest,
  isProcessingRequest = false,
}: OfficerDashboardProps) {
  const [activeTab, setActiveTab] = useState<"analytics" | "dispatch" | "predictions" | "copilot" | "approvals">("analytics");
  const [copilotInput, setCopilotInput] = useState("");
  
  // Dispatch Unit form state
  const [dispatchUnit, setDispatchUnit] = useState("Utility Repair Truck 1");
  const [selectedIssueIds, setSelectedIssueIds] = useState<string[]>([]);

  // Calculate stats for charts
  const categoryData = Object.entries(
    issues.reduce((acc, issue) => {
      acc[issue.category] = (acc[issue.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  const statusData = Object.entries(
    issues.reduce((acc, issue) => {
      acc[issue.status] = (acc[issue.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  const handleToggleIssueSelect = (id: string) => {
    setSelectedIssueIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDispatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIssueIds.length === 0) return;
    await onOptimizeRoute(dispatchUnit, selectedIssueIds);
  };

  const handleSendCopilot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!copilotInput.trim()) return;
    onSendMessage(copilotInput.trim());
    setCopilotInput("");
  };

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-xl overflow-hidden flex flex-col h-full min-h-[500px]">
      {/* Tab Selectors */}
      <div className="flex border-b border-slate-800 bg-slate-950 flex-wrap">
        <button
          onClick={() => setActiveTab("analytics")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[11px] font-semibold uppercase tracking-wider transition-all border-b-2 min-w-[100px] ${
            activeTab === "analytics"
              ? "border-blue-500 text-slate-100 bg-slate-900/50"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <ClipboardList className="w-3.5 h-3.5 text-blue-400" />
          Analytics
        </button>
        <button
          onClick={() => setActiveTab("dispatch")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[11px] font-semibold uppercase tracking-wider transition-all border-b-2 min-w-[100px] ${
            activeTab === "dispatch"
              ? "border-blue-500 text-slate-100 bg-slate-900/50"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Truck className="w-3.5 h-3.5 text-blue-400" />
          Dispatch Logistics
        </button>
        <button
          onClick={() => setActiveTab("predictions")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[11px] font-semibold uppercase tracking-wider transition-all border-b-2 min-w-[100px] ${
            activeTab === "predictions"
              ? "border-blue-500 text-slate-100 bg-slate-900/50"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5 text-blue-400" />
          Decay Forecasts
        </button>
        <button
          onClick={() => setActiveTab("copilot")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[11px] font-semibold uppercase tracking-wider transition-all border-b-2 min-w-[100px] ${
            activeTab === "copilot"
              ? "border-blue-500 text-slate-100 bg-slate-900/50"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5 text-blue-400" />
          Officer Copilot
        </button>
        {isSuperAdmin && (
          <button
            onClick={() => setActiveTab("approvals")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[11px] font-semibold uppercase tracking-wider transition-all border-b-2 min-w-[100px] ${
              activeTab === "approvals"
                ? "border-rose-500 text-rose-200 bg-slate-900/50"
                : "border-transparent text-rose-400/70 hover:text-rose-300"
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
            Approvals ({adminRequests.filter(r => r.status === "pending").length})
          </button>
        )}
      </div>

      {/* ANALYTICS TAB */}
      {activeTab === "analytics" && (
        <div className="p-4 flex-1 overflow-y-auto max-h-[550px] space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">Dynamic Backlog Overview</h4>
            <button
              onClick={onResetDatabase}
              className="flex items-center gap-1 px-2.5 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[10px] text-slate-400 rounded transition-all font-mono"
            >
              <RefreshCw className="w-3 h-3 text-slate-500" />
              Reset DB Defaults
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-center">
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Unresolved Issues</span>
              <span className="text-xl font-bold font-mono text-amber-500 mt-1 block">
                {issues.filter((i) => i.status !== "Resolved").length}
              </span>
            </div>
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-center">
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Average Priority</span>
              <span className="text-xl font-bold font-mono text-blue-400 mt-1 block">
                {Math.round(
                  issues.reduce((sum, i) => sum + i.priorityScore, 0) / (issues.length || 1)
                )}
              </span>
            </div>
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-center">
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Critical Severity</span>
              <span className="text-xl font-bold font-mono text-rose-500 mt-1 block">
                {issues.filter((i) => i.severity === "Critical").length}
              </span>
            </div>
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-center">
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Issues Resolved</span>
              <span className="text-xl font-bold font-mono text-emerald-400 mt-1 block">
                {issues.filter((i) => i.status === "Resolved").length}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {/* Chart Categories */}
            <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-3 h-48 flex flex-col justify-between">
              <h5 className="font-bold text-[10px] uppercase text-slate-400 tracking-wider">Reports by Category</h5>
              <div className="w-full h-36 mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={9} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={9} tickLine={false} allowDecimals={false} />
                    <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #334155" }} />
                    <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Status Pie */}
            <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-3 h-48 flex flex-col justify-between">
              <h5 className="font-bold text-[10px] uppercase text-slate-400 tracking-wider">Reports by Ticket Status</h5>
              <div className="w-full h-36 mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={30}
                      outerRadius={50}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #334155" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DISPATCH LOGISTICS TAB */}
      {activeTab === "dispatch" && (
        <div className="p-4 flex-1 overflow-y-auto max-h-[550px] space-y-4 text-xs">
          <div>
            <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">Routing Agent Dispatch Engine</h4>
            <p className="text-slate-400 text-[11px] mt-0.5">
              Select verified civic tickets to package into an optimized municipal repair truck route.
            </p>
          </div>

          <form onSubmit={handleDispatchSubmit} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <input
                type="text"
                required
                placeholder="Vehicle / Crew Name"
                value={dispatchUnit}
                onChange={(e) => setDispatchUnit(e.target.value)}
                className="bg-slate-950 border border-slate-800 text-slate-200 px-3 py-1.5 rounded text-xs focus:outline-none focus:border-slate-700"
              />
              <button
                type="submit"
                disabled={isOptimizing || selectedIssueIds.length === 0}
                className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 font-semibold uppercase tracking-wider py-1.5 px-3 rounded text-[11px] transition-all flex items-center justify-center gap-1.5"
              >
                {isOptimizing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Optimizing Route...
                  </>
                ) : (
                  "Optimize Route via AI Agent"
                )}
              </button>
            </div>

            {/* Checklist of un-resolved issues */}
            <div className="space-y-1.5 max-h-[220px] overflow-y-auto border border-slate-800 p-2 rounded bg-slate-950/40 custom-scrollbar">
              <span className="text-[10px] font-sans font-bold text-slate-500 uppercase tracking-wider block mb-1">Select Tickets for Route:</span>
              {issues
                .filter((i) => i.status !== "Resolved")
                .map((issue) => {
                  const isChecked = selectedIssueIds.includes(issue.id);
                  return (
                    <div
                      key={issue.id}
                      onClick={() => handleToggleIssueSelect(issue.id)}
                      className={`flex items-start gap-2.5 p-2 rounded border cursor-pointer select-none transition-colors ${
                        isChecked
                          ? "bg-blue-950/20 border-blue-900 text-blue-200"
                          : "bg-slate-900/50 hover:bg-slate-800 border-slate-800/80 text-slate-400"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}} // handled by div click
                        className="mt-0.5"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-slate-200 truncate block text-[11px]">{issue.title}</span>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono flex items-center gap-1 ${
                            issue.severity === "Critical" ? "bg-rose-950 text-rose-400 border border-rose-900/40" : "bg-slate-800 text-slate-400 border border-slate-700/50"
                          }`}>
                            P: {issue.priorityScore} | Upvotes: {issue.upvotes || 0}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 truncate block mt-0.5">{issue.address}</p>
                      </div>
                    </div>
                  );
                })}
              {issues.filter((i) => i.status !== "Resolved").length === 0 && (
                <div className="text-slate-600 italic py-6 text-center font-sans">
                  No active tickets currently requiring dispatch.
                </div>
              )}
            </div>
          </form>
        </div>
      )}

      {/* PREDICTIONS TAB */}
      {activeTab === "predictions" && (
        <div className="p-4 flex-1 overflow-y-auto max-h-[550px] space-y-4 text-xs">
          <div>
            <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">Prediction Agent Infrastructure Forecast</h4>
            <p className="text-slate-400 text-[11px] mt-0.5">
              Machine learning models correlating reported issues, neighborhood density, and street-grid age to project upcoming degradation.
            </p>
          </div>

          <div className="space-y-3">
            {predictions.map((p, idx) => (
              <div
                key={idx}
                className="bg-slate-950 border border-slate-800 p-3 rounded-lg space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-200 text-[12px]">{p.neighborhood} Grid</span>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                    p.riskLevel === "High"
                      ? "bg-rose-950/60 text-rose-400 border-rose-900"
                      : p.riskLevel === "Medium"
                      ? "bg-amber-950/60 text-amber-400 border-amber-900"
                      : "bg-emerald-950/60 text-emerald-400 border-emerald-900"
                  }`}>
                    {p.riskLevel} Risk
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">{p.riskDetails}</p>
                <div className="grid grid-cols-3 gap-2 text-[10px] text-slate-500 font-mono border-t border-slate-900 pt-2">
                  <div>Grid Age: <span className="text-slate-300 font-bold">{p.infrastructureAge} yrs</span></div>
                  <div>Decay Index: <span className="text-slate-300 font-bold">{p.decayRate}%</span></div>
                  <div>6M Forecast: <span className="text-blue-400 font-bold">+{p.predictedIssuesCount} reports</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* OFFICER COPILOT TAB */}
      {activeTab === "copilot" && (
        <div className="flex-1 flex flex-col justify-between overflow-hidden h-[450px]">
          {/* Scrollable history */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 custom-scrollbar text-[11px]">
            {chatHistory.length === 0 ? (
              <div className="text-slate-500 italic py-10 text-center font-sans space-y-2">
                <Sparkles className="w-6 h-6 text-blue-500 mx-auto animate-pulse" />
                <p>Hello, Officer! I am your Officer Copilot. I can help compile dispatch tickets, write community notices about resolved water leaks, or query statistical balances of active potholes.</p>
              </div>
            ) : (
              chatHistory.map((chat) => (
                <div
                  key={chat.id}
                  className={`max-w-[85%] rounded-lg p-2.5 leading-relaxed font-sans ${
                    chat.role === "user"
                      ? "bg-slate-800 text-slate-100 ml-auto border border-slate-700/50"
                      : "bg-slate-950 text-slate-300 mr-auto border border-slate-900"
                  }`}
                >
                  <div className="text-[9px] font-bold text-blue-400 font-mono mb-0.5">
                    {chat.role === "user" ? "Officer / Dispatcher" : "Officer Copilot"}
                  </div>
                  <p className="whitespace-pre-wrap">{chat.parts[0].text}</p>
                </div>
              ))
            )}
            {isChatting && (
              <div className="flex items-center gap-2 text-slate-500 italic font-sans mr-auto p-1 text-[10px]">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />
                Copilot compiling...
              </div>
            )}
          </div>

          {/* Form sender */}
          <form onSubmit={handleSendCopilot} className="p-3 bg-slate-950 border-t border-slate-800 flex gap-2">
            <input
              type="text"
              disabled={isChatting}
              placeholder="Ask Officer Copilot..."
              value={copilotInput}
              onChange={(e) => setCopilotInput(e.target.value)}
              className="flex-1 bg-slate-900 border border-slate-800 text-slate-200 px-3 py-1.5 rounded-md text-xs focus:outline-none focus:border-slate-700"
            />
            <button
              type="submit"
              disabled={isChatting || !copilotInput.trim()}
              className="bg-blue-600 hover:bg-blue-500 text-white p-2 rounded-md transition-all disabled:bg-slate-800 disabled:text-slate-600"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* APPROVALS TAB */}
      {activeTab === "approvals" && isSuperAdmin && (
        <div className="p-4 flex-1 overflow-y-auto max-h-[550px] space-y-4 text-xs">
          <div>
            <h4 className="font-bold text-rose-400 uppercase tracking-wider text-[11px]">Officer Access Approval Hub</h4>
            <p className="text-slate-400 text-[11px] mt-0.5">
              Review, approve, or deny pending dispatcher applications. Only <b>sainipankaj9456@gmail.com</b> can authorize additional administrators.
            </p>
          </div>

          <div className="space-y-2.5">
            {adminRequests.length === 0 ? (
              <div className="text-center italic text-slate-500 py-12 text-xs">
                No dispatcher registration requests logged in the database yet.
              </div>
            ) : (
              adminRequests.map((req) => (
                <div
                  key={req.id}
                  className="bg-slate-950 border border-slate-800 p-3.5 rounded-lg flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-in"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-200 text-sm">{req.displayName}</span>
                      <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded font-bold uppercase ${
                        req.status === "approved"
                          ? "bg-emerald-950 text-emerald-400 border border-emerald-900"
                          : req.status === "denied"
                          ? "bg-rose-950 text-rose-400 border border-rose-900"
                          : "bg-amber-950 text-amber-400 border border-amber-900"
                      }`}>
                        {req.status}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-mono">{req.emailOrPhone}</p>
                    <div className="bg-slate-900 p-2.5 rounded border border-slate-800 text-[11px] text-slate-300 italic">
                      "{req.reason}"
                    </div>
                    <span className="text-[9px] text-slate-500 font-mono block">
                      Requested: {new Date(req.requestedAt).toLocaleString()}
                    </span>
                  </div>

                  {req.status === "pending" && (
                    <div className="flex md:flex-col lg:flex-row gap-2 shrink-0">
                      <button
                        onClick={() => onApproveAdminRequest?.(req.id, "approved")}
                        disabled={isProcessingRequest}
                        className="flex-1 lg:flex-none bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-1.5 px-3 rounded flex items-center justify-center gap-1 text-[10px] uppercase tracking-wide transition-all shadow-md shadow-emerald-950/20 disabled:bg-slate-800 disabled:text-slate-500"
                      >
                        {isProcessingRequest ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Check className="w-3.5 h-3.5" />
                        )}
                        Approve
                      </button>
                      <button
                        onClick={() => onApproveAdminRequest?.(req.id, "denied")}
                        disabled={isProcessingRequest}
                        className="flex-1 lg:flex-none bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-200 font-bold py-1.5 px-3 rounded flex items-center justify-center gap-1 text-[10px] uppercase tracking-wide transition-all disabled:bg-slate-800 disabled:text-slate-500"
                      >
                        <X className="w-3.5 h-3.5 text-rose-400" />
                        Deny
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
