import React, { useState } from "react";
import { ShieldAlert, Hourglass, CheckCircle2, XCircle, ArrowRight, Loader2, Sparkles, RefreshCw } from "lucide-react";
import { AdminRequest } from "../types";

interface AdminApprovalPortalProps {
  currentUser: any;
  currentRequest: AdminRequest | null;
  onRefreshRequestStatus: () => Promise<void>;
  onSubmitRequest: (reason: string) => Promise<void>;
  isSubmitting: boolean;
}

export default function AdminApprovalPortal({
  currentUser,
  currentRequest,
  onRefreshRequestStatus,
  onSubmitRequest,
  isSubmitting,
}: AdminApprovalPortalProps) {
  const [reason, setReason] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      setErrorMsg("Please provide a brief justification for requesting dispatcher privileges.");
      return;
    }
    setErrorMsg("");
    onSubmitRequest(reason.trim());
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await onRefreshRequestStatus();
    setIsRefreshing(false);
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 space-y-6">
      {/* Header Warning */}
      <div className="text-center space-y-2">
        <div className="mx-auto w-12 h-12 rounded-xl bg-amber-950/40 border border-amber-900/60 flex items-center justify-center text-amber-500 shadow-lg">
          <ShieldAlert className="w-6 h-6 animate-pulse" />
        </div>
        <h2 className="text-lg font-bold tracking-tight text-slate-100">Restricted Officer Access</h2>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          The dispatch and routing logistics panels are restricted to certified city administrators.
        </p>
      </div>

      {/* User profile read-only card */}
      <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex items-center justify-between text-xs">
        <div>
          <span className="text-[10px] text-slate-500 uppercase font-mono block">Your Login</span>
          <span className="font-bold text-slate-200">{currentUser.displayName}</span>
          <span className="text-slate-400 font-mono block text-[10px]">{currentUser.emailOrPhone}</span>
        </div>
        <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400 font-bold uppercase tracking-wider text-[8px] font-mono">
          Unauthorized
        </span>
      </div>

      {/* STATUS CASE 1: NO REQUEST SUBMITTED */}
      {(!currentRequest || currentRequest.status === "denied") && (
        <form onSubmit={handleSubmit} className="space-y-4">
          {currentRequest?.status === "denied" && (
            <div className="bg-rose-950/30 border border-rose-900/60 rounded-xl p-3 flex items-start gap-3">
              <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div className="text-xs space-y-0.5 text-rose-300">
                <p className="font-bold">Prior Application Denied</p>
                <p className="text-[11px] leading-relaxed">
                  Your previous application was rejected. Please submit a revised reason if your credentials have updated.
                </p>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Administrative Reason for Access
            </label>
            <textarea
              required
              rows={3}
              placeholder="e.g. I am the lead operator for the Haight-Ashbury Municipal Water Repair crew. Need to coordinate water leak repairs."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-slate-200 p-3 rounded-lg text-xs focus:outline-none focus:border-slate-700 placeholder-slate-600 leading-relaxed font-sans"
            />
            {errorMsg && <p className="text-rose-400 text-[10px] mt-1">{errorMsg}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 rounded-lg text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-md shadow-blue-950/30"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Dispatching approval request...
              </>
            ) : (
              <>
                Submit Authorization Request
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
          
          <p className="text-[10px] text-slate-500 text-center leading-normal">
            Applications are securely dispatched to the default Super Admin: <span className="font-bold text-slate-400">sainipankaj9456@gmail.com</span>.
          </p>
        </form>
      )}

      {/* STATUS CASE 2: REQUEST IS PENDING */}
      {currentRequest && currentRequest.status === "pending" && (
        <div className="space-y-4 bg-amber-950/10 border border-amber-900/40 rounded-xl p-4 text-center animate-fade-in">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-amber-950 border border-amber-900/60 mb-2">
            <Hourglass className="w-5 h-5 text-amber-500 animate-spin" style={{ animationDuration: "3s" }} />
          </div>
          
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-amber-400">Pending Authorization</h3>
            <p className="text-[11px] text-slate-400 leading-relaxed max-w-sm mx-auto">
              Your dispatcher application was logged and is currently in the queue. Until <b>sainipankaj9456@gmail.com</b> approves, you cannot access Officer pages.
            </p>
          </div>

          {/* Reason summary */}
          <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-900 text-left">
            <span className="text-[8px] font-mono text-slate-500 block uppercase">justification filed</span>
            <p className="text-xs text-slate-300 italic mt-1 font-sans">"{currentRequest.reason}"</p>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
              Check Approval Status
            </button>
          </div>
        </div>
      )}

      {/* STATUS CASE 3: APPROVED (Wait state, shouldn't stay here long) */}
      {currentRequest && currentRequest.status === "approved" && (
        <div className="space-y-4 bg-emerald-950/10 border border-emerald-900/40 rounded-xl p-4 text-center animate-fade-in">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-emerald-950 border border-emerald-900/60 mb-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </div>
          
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-emerald-400">Application Approved!</h3>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Super Admin <b>sainipankaj9456@gmail.com</b> has granted you full Officer & Dispatcher privileges.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2 rounded-lg text-xs uppercase tracking-wider transition-all"
          >
            Launch Officer Command Center
          </button>
        </div>
      )}
    </div>
  );
}
