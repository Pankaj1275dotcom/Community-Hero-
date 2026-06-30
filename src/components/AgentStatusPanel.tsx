import React, { useState } from "react";
import { Eye, MapPin, CheckSquare, Shield, Activity, Truck, UserCheck, Settings, CornerRightDown, Terminal } from "lucide-react";

interface Agent {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  description: string;
  status: "idle" | "processing" | "success" | "error";
  lastAction: string;
}

interface AgentStatusPanelProps {
  logs: string[];
  agents: Agent[];
}

export default function AgentStatusPanel({ logs, agents }: AgentStatusPanelProps) {
  const [selectedAgent, setSelectedAgent] = useState<string>("vision");

  const getAgentLogs = (agentId: string) => {
    // Filter global console logs for this specific agent prefix
    const prefix = `[${agents.find((a) => a.id === agentId)?.name}`;
    return logs.filter((log) => log.startsWith(prefix));
  };

  const getStatusBadge = (status: "idle" | "processing" | "success" | "error") => {
    switch (status) {
      case "processing":
        return (
          <span className="flex items-center gap-1 text-[10px] bg-blue-900/40 text-blue-400 px-2 py-0.5 rounded-full font-mono border border-blue-800 animate-pulse">
            <span className="w-1 h-1 bg-blue-400 rounded-full animate-ping"></span>
            ACTIVE
          </span>
        );
      case "success":
        return (
          <span className="flex items-center gap-1 text-[10px] bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded-full font-mono border border-emerald-900">
            ● IDLE
          </span>
        );
      case "error":
        return (
          <span className="flex items-center gap-1 text-[10px] bg-rose-950 text-rose-400 px-2 py-0.5 rounded-full font-mono border border-rose-900">
            ▲ ERR
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1 text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full font-mono">
            ● STANDBY
          </span>
        );
    }
  };

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-xl overflow-hidden flex flex-col h-full min-h-[450px]">
      {/* Title */}
      <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
        <h3 className="font-sans font-semibold text-xs text-slate-200 tracking-wider uppercase flex items-center gap-1.5">
          <Terminal className="w-4 h-4 text-emerald-400" />
          Autonomous Multi-Agent Telemetry
        </h3>
        <span className="text-[10px] text-slate-500 font-mono">8 Agent Threads Registered</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 flex-1 divide-y md:divide-y-0 md:divide-x divide-slate-800">
        {/* Agent Grid Selection (Left) */}
        <div className="md:col-span-6 p-3 flex flex-col gap-2 overflow-y-auto max-h-[300px] md:max-h-[500px]">
          {agents.map((agent) => {
            const Icon = agent.icon;
            const isSelected = selectedAgent === agent.id;
            return (
              <button
                key={agent.id}
                onClick={() => setSelectedAgent(agent.id)}
                className={`w-full text-left p-2.5 rounded-lg border transition-all flex items-center gap-3 ${
                  isSelected
                    ? "bg-slate-800/80 border-slate-700 text-slate-100 shadow-inner"
                    : "bg-slate-900/40 hover:bg-slate-800/30 border-slate-800/80 text-slate-400"
                }`}
              >
                <div
                  className={`p-1.5 rounded-md ${
                    isSelected ? "bg-emerald-950 text-emerald-400" : "bg-slate-950 text-slate-500"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-semibold text-xs truncate block">{agent.name}</span>
                    {getStatusBadge(agent.status)}
                  </div>
                  <span className="text-[10px] text-slate-500 truncate block mt-0.5">
                    {agent.lastAction || "Awaiting task..."}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Agent Terminal Logs (Right) */}
        <div className="md:col-span-6 p-4 flex flex-col bg-slate-950/80 font-mono text-[11px] text-slate-300 h-full min-h-[250px] md:min-h-0 justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
              <div>
                <h4 className="font-bold text-slate-200">
                  {agents.find((a) => a.id === selectedAgent)?.name} Engine
                </h4>
                <p className="text-[10px] text-slate-500 font-sans mt-0.5">
                  {agents.find((a) => a.id === selectedAgent)?.description}
                </p>
              </div>
            </div>

            {/* Terminal Window */}
            <div className="space-y-2 overflow-y-auto max-h-[200px] md:max-h-[350px] pr-2 custom-scrollbar">
              {getAgentLogs(selectedAgent).length === 0 ? (
                <div className="text-slate-600 italic py-8 text-center font-sans">
                  No active telemetry signals for this agent. Trigger actions in the platform (e.g. upload reports, request dispatch optimization) to invoke real Gemini-driven agent tasks.
                </div>
              ) : (
                getAgentLogs(selectedAgent).map((log, idx) => (
                  <div key={idx} className="flex gap-2 items-start text-emerald-400/90 leading-relaxed">
                    <span className="text-emerald-700 select-none">&gt;</span>
                    <span>{log}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="border-t border-slate-900 pt-2 flex items-center justify-between text-[10px] text-slate-600 font-sans">
            <span>Thread Connection: Secured</span>
            <span>Gemini LLM Guard active</span>
          </div>
        </div>
      </div>
    </div>
  );
}
