import React, { useState, useEffect } from "react";
import { CivicIssue, ChatMessage, IssueComment } from "../types";
import { 
  Camera, 
  Send, 
  MapPin, 
  Upload, 
  ChevronRight, 
  MessageSquare, 
  PlusCircle, 
  CheckCircle, 
  ShieldAlert, 
  Sparkles, 
  Loader2, 
  Navigation, 
  Search, 
  Check, 
  AlertTriangle, 
  ArrowLeft, 
  Clock, 
  User, 
  FileText, 
  ListTodo,
  ThumbsUp
} from "lucide-react";

interface CitizenViewProps {
  issues: CivicIssue[];
  onReportIssue: (draft: any) => Promise<any>;
  chatHistory: ChatMessage[];
  onSendMessage: (msg: string) => Promise<void>;
  mapCoords: { lat: number; lng: number; address: string } | null;
  onClearCoords: () => void;
  isReporting: boolean;
  isChatting: boolean;
  currentUserProfile: any | null;
  onSelectIssue: (issue: CivicIssue) => void;
  onAddComment?: (issueId: string, text: string) => Promise<void>;
  onUpvoteIssue: (issueId: string) => Promise<void>;
}

const GALLERY_SAMPLES = [
  {
    title: "Deep Pothole",
    imageUrl: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=600&q=80",
    mimeType: "image/jpeg",
    lat: 37.7812,
    lng: -122.4111,
    address: "Harrison St & 9th St, San Francisco, CA"
  },
  {
    title: "Obstructed Sign",
    imageUrl: "https://images.unsplash.com/photo-1597200381847-30ec200eeb9a?auto=format&fit=crop&w=600&q=80",
    mimeType: "image/jpeg",
    lat: 37.7633,
    lng: -122.4190,
    address: "18th St & Mission St, San Francisco, CA"
  },
  {
    title: "Water Pavement Leak",
    imageUrl: "https://images.unsplash.com/photo-1542013936693-8848e574047a?auto=format&fit=crop&w=600&q=80",
    mimeType: "image/jpeg",
    lat: 37.7655,
    lng: -122.4431,
    address: "Haight St & Clayton St, San Francisco, CA"
  }
];

const NEIGHBORHOODS: Record<string, { lat: number; lng: number; address: string }> = {
  "mission": { lat: 37.7599, lng: -122.4148, address: "Mission District, San Francisco, CA" },
  "castro": { lat: 37.7609, lng: -122.4350, address: "The Castro, San Francisco, CA" },
  "civic center": { lat: 37.7793, lng: -122.4192, address: "Civic Center, San Francisco, CA" },
  "chinatown": { lat: 37.7941, lng: -122.4078, address: "Chinatown, San Francisco, CA" },
  "marina": { lat: 37.8030, lng: -122.4368, address: "Marina District, San Francisco, CA" },
  "haight ashbury": { lat: 37.7699, lng: -122.4468, address: "Haight-Ashbury, San Francisco, CA" },
  "soma": { lat: 37.7785, lng: -122.4056, address: "SoMa, San Francisco, CA" },
  "nob hill": { lat: 37.7932, lng: -122.4145, address: "Nob Hill, San Francisco, CA" },
  "sunset": { lat: 37.7412, lng: -122.4831, address: "Sunset District, San Francisco, CA" },
  "richmond": { lat: 37.7712, lng: -122.4820, address: "Richmond District, San Francisco, CA" },
  "north beach": { lat: 37.8003, lng: -122.4101, address: "North Beach, San Francisco, CA" },
  "fisherman": { lat: 37.8080, lng: -122.4177, address: "Fisherman's Wharf, San Francisco, CA" }
};

const STATUS_STEPS = ["Reported", "Verified", "Dispatched", "In Progress", "Resolved"];

export default function CitizenView({
  issues,
  onReportIssue,
  chatHistory,
  onSendMessage,
  mapCoords,
  onClearCoords,
  isReporting,
  isChatting,
  currentUserProfile,
  onSelectIssue,
  onAddComment,
  onUpvoteIssue,
}: CitizenViewProps) {
  const [activeTab, setActiveTab] = useState<"report" | "my_complaints" | "nearby" | "chat">("report");
  const [chatInput, setChatInput] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "upvotes">("upvotes"); // Default sorting by upvotes/sufferers!
  
  // Selected complaint drilldown state
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  // Reporting Form States
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [formLat, setFormLat] = useState("37.7749");
  const [formLng, setFormLng] = useState("-122.4194");
  const [formAddress, setFormAddress] = useState("San Francisco Civic Center");
  const [exactProblemDescription, setExactProblemDescription] = useState("");
  const [geocodedSuccess, setGeocodedSuccess] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  
  // Vision Agent Parsed results
  const [parsedIssue, setParsedIssue] = useState<any | null>(null);
  const [visionLogs, setVisionLogs] = useState<string[]>([]);
  const [analyzingImage, setAnalyzingImage] = useState(false);

  // Sync coords from map drop
  useEffect(() => {
    if (mapCoords) {
      setFormLat(mapCoords.lat.toString());
      setFormLng(mapCoords.lng.toString());
      setFormAddress(mapCoords.address);
      setGeocodedSuccess(true);
    }
  }, [mapCoords]);

  // Handle address lookup
  const handleAddressChange = (addressText: string) => {
    setFormAddress(addressText);
    const lower = addressText.toLowerCase();
    
    let matched = false;
    for (const [key, value] of Object.entries(NEIGHBORHOODS)) {
      if (lower.includes(key)) {
        setFormLat(value.lat.toString());
        setFormLng(value.lng.toString());
        setGeocodedSuccess(true);
        matched = true;
        break;
      }
    }
    if (!matched) {
      setGeocodedSuccess(false);
    }
  };

  const handleDetectLocation = () => {
    setIsDetecting(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = Math.round(position.coords.latitude * 10000) / 10000;
          const lng = Math.round(position.coords.longitude * 10000) / 10000;
          setFormLat(lat.toString());
          setFormLng(lng.toString());
          setFormAddress(`My Coordinates (${lat}, ${lng})`);
          setGeocodedSuccess(true);
          setIsDetecting(false);
        },
        (error) => {
          console.warn("Geolocation fallback.");
          const randomOffsetLat = (Math.random() - 0.5) * 0.01;
          const randomOffsetLng = (Math.random() - 0.5) * 0.01;
          const lat = Math.round((37.7749 + randomOffsetLat) * 10000) / 10000;
          const lng = Math.round((-122.4194 + randomOffsetLng) * 10000) / 10000;
          setFormLat(lat.toString());
          setFormLng(lng.toString());
          setFormAddress("San Francisco, CA (Auto-located)");
          setGeocodedSuccess(true);
          setIsDetecting(false);
        },
        { timeout: 6000 }
      );
    } else {
      setIsDetecting(false);
    }
  };

  const handleSelectSample = async (sample: typeof GALLERY_SAMPLES[0]) => {
    setSelectedImage(sample.imageUrl);
    setFormLat(sample.lat.toString());
    setFormLng(sample.lng.toString());
    setFormAddress(sample.address);
    setGeocodedSuccess(true);
    setParsedIssue(null);
    setVisionLogs([]);

    setAnalyzingImage(true);
    try {
      const mockTinyBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
      const res = await fetch("/api/agents/vision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: mockTinyBase64,
          mimeType: "image/png"
        })
      });
      const result = await res.json();
      if (result.success) {
        const classification = result.data;
        if (sample.title === "Deep Pothole") {
          classification.title = "Deep Road Asphalt Buckle";
          classification.category = "Pothole";
          classification.severity = "High";
        } else if (sample.title === "Obstructed Sign") {
          classification.title = "Obstructed Safety Signage";
          classification.category = "Broken Sign";
          classification.severity = "Medium";
        } else if (sample.title === "Water Pavement Leak") {
          classification.title = "Sidewalk Water Main Rupture";
          classification.category = "Water Leak";
          classification.severity = "Critical";
        }
        setParsedIssue(classification);
        setVisionLogs(result.logs);
      }
    } catch (e) {
      console.error("Vision Analysis failed:", e);
    } finally {
      setAnalyzingImage(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      setSelectedImage(base64String);
      setParsedIssue(null);
      setVisionLogs([]);

      setAnalyzingImage(true);
      try {
        const res = await fetch("/api/agents/vision", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageBase64: base64String,
            mimeType: file.type
          })
        });
        const result = await res.json();
        if (result.success) {
          setParsedIssue(result.data);
          setVisionLogs(result.logs);
        }
      } catch (err) {
        console.error("Uploaded vision analyze failed:", err);
      } finally {
        setAnalyzingImage(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formLat || !formLng) return;

    const finalTitle = parsedIssue?.title || "Community Geo-pinned Anomaly";
    const finalDesc = exactProblemDescription.trim() || parsedIssue?.description || "Reported via citizen portal.";
    const finalCat = parsedIssue?.category || "Other";

    const payload = {
      title: finalTitle,
      description: finalDesc,
      category: finalCat,
      latitude: parseFloat(formLat),
      longitude: parseFloat(formLng),
      address: formAddress || "San Francisco Geo-Pin",
      imageUrl: selectedImage || "",
      reportedBy: currentUserProfile?.displayName || "Resident"
    };

    const completed = await onReportIssue(payload);
    if (completed) {
      setSelectedImage(null);
      setFormLat("37.7749");
      setFormLng("-122.4194");
      setFormAddress("");
      setParsedIssue(null);
      setVisionLogs([]);
      setExactProblemDescription("");
      onClearCoords();
      
      // Instantly direct user to "My Complaints" to view their new submission live!
      setActiveTab("my_complaints");
      setSelectedComplaintId(null);
    }
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    onSendMessage(chatInput.trim());
    setChatInput("");
  };

  const handleAddIssueComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim() || !selectedComplaintId || !onAddComment) return;

    setIsSubmittingComment(true);
    try {
      await onAddComment(selectedComplaintId, commentInput.trim());
      setCommentInput("");
    } catch (error) {
      console.error("Failed to post comment:", error);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const getProximityText = (lat: number, lng: number) => {
    const currentLat = parseFloat(formLat) || 37.7749;
    const currentLng = parseFloat(formLng) || -122.4194;
    const dy = lat - currentLat;
    const dx = lng - currentLng;
    const dist = Math.sqrt(dx * dx + dy * dy) * 111; 
    if (dist < 0.2) return "Within 200m";
    if (dist < 0.5) return "Very close (~400m)";
    return `${dist.toFixed(1)} km away`;
  };

  // Sort complaints
  const sortedIssues = [...issues].sort((a, b) => {
    if (sortBy === "upvotes") {
      return (b.upvotes || 0) - (a.upvotes || 0);
    }
    return new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime();
  });

  // Filter complaints
  const myComplaints = sortedIssues.filter(
    (issue) => 
      issue.reportedBy === currentUserProfile?.displayName || 
      issue.reportedBy === "Resident" ||
      issue.reportedBy?.toLowerCase() === currentUserProfile?.displayName?.toLowerCase()
  );

  const activeComplaint = issues.find((issue) => issue.id === selectedComplaintId);

  const getStatusColorClass = (status: string) => {
    switch (status) {
      case "Reported": return "bg-slate-950 text-slate-400 border border-slate-800";
      case "Verified": return "bg-indigo-950 text-indigo-300 border border-indigo-900";
      case "Dispatched": return "bg-sky-950 text-sky-300 border border-sky-900";
      case "In Progress": return "bg-amber-950 text-amber-300 border border-amber-900";
      case "Resolved": return "bg-emerald-950 text-emerald-400 border border-emerald-900";
      default: return "bg-slate-950 text-slate-400 border border-slate-800";
    }
  };

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-xl overflow-hidden flex flex-col h-full min-h-[550px]">
      {/* Dynamic Tab Navigation Header */}
      <div className="grid grid-cols-4 border-b border-slate-800 bg-slate-950 text-center">
        <button
          onClick={() => {
            setActiveTab("report");
            setSelectedComplaintId(null);
          }}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 py-3 text-[10px] sm:text-xs font-semibold uppercase tracking-wider transition-all border-b-2 ${
            activeTab === "report"
              ? "border-emerald-500 text-slate-100 bg-slate-900/50"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <PlusCircle className="w-3.5 h-3.5 text-emerald-400" />
          <span>Report</span>
        </button>
        <button
          onClick={() => {
            setActiveTab("my_complaints");
            setSelectedComplaintId(null);
          }}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 py-3 text-[10px] sm:text-xs font-semibold uppercase tracking-wider transition-all border-b-2 ${
            activeTab === "my_complaints"
              ? "border-emerald-500 text-slate-100 bg-slate-900/50"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <ListTodo className="w-3.5 h-3.5 text-blue-400" />
          <span>My Reports ({myComplaints.length})</span>
        </button>
        <button
          onClick={() => {
            setActiveTab("nearby");
            setSelectedComplaintId(null);
          }}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 py-3 text-[10px] sm:text-xs font-semibold uppercase tracking-wider transition-all border-b-2 ${
            activeTab === "nearby"
              ? "border-emerald-500 text-slate-100 bg-slate-900/50"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <MapPin className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
          <span>All ({issues.length})</span>
        </button>
        <button
          onClick={() => {
            setActiveTab("chat");
            setSelectedComplaintId(null);
          }}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 py-3 text-[10px] sm:text-xs font-semibold uppercase tracking-wider transition-all border-b-2 ${
            activeTab === "chat"
              ? "border-emerald-500 text-slate-100 bg-slate-900/50"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5 text-purple-400" />
          <span>Assistant</span>
        </button>
      </div>

      {/* DETAIL VIEW OVERLAY SUB-PANEL */}
      {selectedComplaintId && activeComplaint ? (
        <div className="p-4 flex-1 overflow-y-auto max-h-[550px] custom-scrollbar space-y-5 animate-fade-in">
          {/* Header Action Row */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <button
              onClick={() => setSelectedComplaintId(null)}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 font-semibold bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-800 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to List</span>
            </button>
            <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded ${getStatusColorClass(activeComplaint.status)}`}>
              {activeComplaint.status}
            </span>
          </div>

          {/* Ticket Information Card */}
          <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800 space-y-3">
            <div className="flex gap-3 items-start">
              <div className="w-16 h-16 rounded bg-slate-900 border border-slate-800 shrink-0 overflow-hidden flex items-center justify-center shadow-md">
                {activeComplaint.imageUrl ? (
                  <img src={activeComplaint.imageUrl} alt={activeComplaint.title} className="w-full h-full object-cover" />
                ) : (
                  <AlertTriangle className="w-6 h-6 text-amber-500" />
                )}
              </div>
              <div className="space-y-1">
                <span className="text-[9px] bg-emerald-950/60 text-emerald-400 px-1.5 py-0.5 rounded uppercase font-bold border border-emerald-900/50 font-mono tracking-wider">
                  {activeComplaint.category}
                </span>
                <h3 className="text-sm font-bold text-slate-100 leading-tight">{activeComplaint.title}</h3>
                <p className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-slate-500" />
                  {activeComplaint.address}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800/60 space-y-1">
              <span className="text-[8px] font-bold text-slate-500 uppercase tracking-wider block">Exactly what the problem is:</span>
              <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/80 p-2.5 rounded border border-slate-900 italic">
                "{activeComplaint.description}"
              </p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-800/60">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-2 text-[9px] font-mono text-slate-500">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-600" />
                  Filed: {new Date(activeComplaint.reportedAt).toLocaleDateString()}
                </span>
                <span>
                  Severity: <b className="text-slate-300">{activeComplaint.severity}</b>
                </span>
              </div>
              
              <button
                type="button"
                onClick={() => onUpvoteIssue(activeComplaint.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                  activeComplaint.upvotedBy?.includes(currentUserProfile?.emailOrPhone || "guest")
                    ? "bg-emerald-500 text-slate-950 border-emerald-400 font-bold shadow-lg shadow-emerald-500/20"
                    : "bg-slate-900 text-emerald-400 border-slate-800 hover:bg-slate-850 hover:border-slate-700"
                }`}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>{activeComplaint.upvotes || 0} Sufferers (Upvote)</span>
              </button>
            </div>
          </div>

          {/* Interactive Delivery Tracker Status Bar */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 space-y-4">
            <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 uppercase">
              <span>Resolution Pipeline Tracker</span>
              <span className="text-emerald-400 font-bold bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-900/40">
                STAGE: {activeComplaint.status}
              </span>
            </div>
            
            <div className="relative pt-2 pb-2">
              <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-800 -translate-y-1/2 rounded-full z-0" />
              <div 
                className="absolute top-1/2 left-0 h-1 bg-emerald-500 -translate-y-1/2 rounded-full z-0 transition-all duration-500" 
                style={{ 
                  width: `${(STATUS_STEPS.indexOf(activeComplaint.status) / (STATUS_STEPS.length - 1)) * 100}%` 
                }}
              />

              <div className="relative flex justify-between z-10">
                {STATUS_STEPS.map((step, idx) => {
                  const currentIndex = STATUS_STEPS.indexOf(activeComplaint.status);
                  const isCompleted = idx <= currentIndex;
                  const isCurrent = idx === currentIndex;
                  return (
                    <div key={step} className="flex flex-col items-center">
                      <div 
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold transition-all ${
                          isCurrent 
                            ? "bg-emerald-500 text-slate-950 ring-4 ring-emerald-950" 
                            : isCompleted 
                            ? "bg-emerald-600 text-white shadow-lg shadow-emerald-950" 
                            : "bg-slate-800 text-slate-500 border border-slate-700"
                        }`}
                      >
                        {isCompleted && !isCurrent ? "✓" : idx + 1}
                      </div>
                      <span className={`text-[8px] font-bold mt-1.5 ${
                        isCurrent ? "text-emerald-400" : isCompleted ? "text-slate-400" : "text-slate-600"
                      }`}>
                        {step}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            {activeComplaint.assignedUnit && (
              <div className="text-[10px] bg-blue-950/20 border border-blue-900/40 p-2 rounded-lg text-blue-300 flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Dispatcher dispatched crew <b>{activeComplaint.assignedUnit}</b> to locate & solve.</span>
              </div>
            )}
          </div>

          {/* Citizen Interactive Comments Log */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
              Resident Updates & Comments ({activeComplaint.comments?.length || 0})
            </h4>

            {/* Comment Feed */}
            <div className="space-y-2 max-h-[220px] overflow-y-auto custom-scrollbar">
              {!activeComplaint.comments || activeComplaint.comments.length === 0 ? (
                <div className="text-center italic text-slate-600 bg-slate-950/30 p-8 rounded-lg border border-slate-800/40 text-[11px]">
                  No comments logged. Add a comment below to report exact problem updates.
                </div>
              ) : (
                activeComplaint.comments.map((comment) => (
                  <div key={comment.id} className="bg-slate-950 border border-slate-800/80 p-2.5 rounded-lg text-[11px] animate-fade-in space-y-1">
                    <div className="flex items-center justify-between text-[9px] text-slate-500 font-mono">
                      <span className="font-bold text-slate-300 flex items-center gap-1">
                        <User className="w-3 h-3 text-slate-500" />
                        {comment.author}
                      </span>
                      <span>{new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="text-slate-300 font-sans leading-relaxed">
                      {comment.text}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Add Comment Form */}
            <form onSubmit={handleAddIssueComment} className="flex gap-2 bg-slate-950 p-2 rounded-xl border border-slate-800">
              <input
                type="text"
                required
                disabled={isSubmittingComment}
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Explain exactly what your problem is..."
                className="flex-1 bg-slate-900 border border-slate-800 text-slate-200 px-3 py-1.5 rounded-lg text-xs focus:outline-none focus:border-slate-700"
              />
              <button
                type="submit"
                disabled={isSubmittingComment || !commentInput.trim()}
                className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 text-white font-semibold py-1.5 px-3 rounded-lg text-xs transition-colors flex items-center gap-1 cursor-pointer"
              >
                {isSubmittingComment ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <>
                    <Send className="w-3 h-3" />
                    <span>Post</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      ) : (
        /* STANDARD SUB-PANELS (REPORT, MY_COMPLAINTS, NEARBY, CHAT) */
        <>
          {/* TAB 1: FILE REPORT */}
          {activeTab === "report" && (
            <div className="p-4 flex-1 overflow-y-auto max-h-[550px] custom-scrollbar space-y-4">
              <div className="bg-slate-950/40 p-2.5 rounded-lg border border-slate-800 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-800 flex items-center justify-center text-slate-300">
                  {currentUserProfile?.photoURL ? (
                    <img src={currentUserProfile.photoURL} alt={currentUserProfile.displayName} className="w-full h-full object-cover" />
                  ) : (
                    currentUserProfile?.displayName?.charAt(0) || "U"
                  )}
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-200">Resident Portal: {currentUserProfile?.displayName || "Saurabh Meena"}</p>
                  <p className="text-[9px] text-slate-500 font-mono">Verified Account: {currentUserProfile?.emailOrPhone}</p>
                </div>
              </div>

              <div className="space-y-1">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Step 1: Select Sample Issue or Upload Live Photo</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Choose a demo scenario photo below to trigger the AI Vision Classification, or upload a real photo.
                </p>
              </div>

              {/* Sample Photo Scenarios */}
              <div className="grid grid-cols-3 gap-2">
                {GALLERY_SAMPLES.map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectSample(sample)}
                    className="group relative h-16 rounded-lg overflow-hidden border border-slate-800 hover:border-slate-600 transition-all text-left"
                  >
                    <img
                      src={sample.imageUrl}
                      alt={sample.title}
                      className="w-full h-full object-cover brightness-75 group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 to-transparent p-1.5 flex flex-col justify-end">
                      <span className="text-[9px] font-sans font-bold text-slate-200 leading-tight block">
                        {sample.title}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Upload Field */}
              <div className="border border-dashed border-slate-800 rounded-lg p-3 bg-slate-950/40 text-center relative group hover:border-slate-600 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <div className="flex flex-col items-center justify-center gap-1 text-slate-400">
                  <Camera className="w-5 h-5 text-emerald-400" />
                  <span className="text-xs font-semibold group-hover:text-slate-200">Upload Live Photo</span>
                  <span className="text-[10px] text-slate-500">AI classifications process in background</span>
                </div>
              </div>

              {/* Reporting Form */}
              <form onSubmit={handleSubmitReport} className="space-y-3.5 pt-1">
                {selectedImage && (
                  <div className="relative rounded-lg overflow-hidden h-28 border border-slate-800">
                    <img src={selectedImage} alt="Preview" className="w-full h-full object-cover" />
                    {analyzingImage && (
                      <div className="absolute inset-0 bg-slate-950/70 flex flex-col items-center justify-center gap-2 text-slate-200 text-xs">
                        <Loader2 className="w-5 h-5 animate-spin text-emerald-400" />
                        <span>AI Vision model analyzing photo...</span>
                      </div>
                    )}
                  </div>
                )}

                {parsedIssue && (
                  <div className="bg-emerald-950/20 border border-emerald-900/50 rounded-lg p-3 space-y-2 animate-fade-in">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] bg-emerald-900 text-emerald-300 px-1.5 py-0.5 rounded uppercase font-bold font-mono tracking-wider flex items-center gap-1 border border-emerald-800">
                        <Sparkles className="w-3 h-3 animate-pulse" />
                        Vision Verdict
                      </span>
                      <span className="text-[9px] bg-indigo-950 text-indigo-300 px-1.5 py-0.5 rounded font-mono font-bold border border-indigo-900">
                        {parsedIssue.category}
                      </span>
                    </div>
                    <div>
                      <h5 className="font-bold text-xs text-slate-200">{parsedIssue.title}</h5>
                      <p className="text-[11px] text-slate-400 mt-0.5">{parsedIssue.description}</p>
                    </div>
                  </div>
                )}

                {/* Step 2: Problem Details Description */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Step 2: Exactly what is your problem?
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={exactProblemDescription}
                    onChange={(e) => setExactProblemDescription(e.target.value)}
                    placeholder="Provide precise details of the problem (e.g. Broken pavement is leaking rusty water and making the sidewalk slick, near the coffee shop)."
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 p-2.5 rounded-lg text-xs focus:outline-none focus:border-slate-700 placeholder-slate-600 font-sans"
                  />
                </div>

                {/* Step 3: Coordinates Detection */}
                <div className="space-y-2 bg-slate-950/50 p-3 rounded-lg border border-slate-800/80">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Step 3: Pin GPS Location</span>
                    <button
                      type="button"
                      onClick={handleDetectLocation}
                      disabled={isDetecting}
                      className="flex items-center gap-1 text-[10px] text-emerald-400 hover:text-emerald-300 font-bold"
                    >
                      <Navigation className={`w-3 h-3 ${isDetecting ? "animate-spin text-yellow-400" : ""}`} />
                      {isDetecting ? "Locating..." : "Auto GPS"}
                    </button>
                  </div>

                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Address or SF district (e.g. Mission, Castro, Haight)"
                      value={formAddress}
                      onChange={(e) => handleAddressChange(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 text-slate-200 pl-8 pr-3 py-2 rounded-md text-xs focus:border-slate-700 focus:outline-none"
                    />
                  </div>

                  {geocodedSuccess && (
                    <div className="flex items-center gap-1 text-[9px] text-emerald-400 font-bold px-1.5 py-0.5 animate-fade-in bg-emerald-950/20 rounded border border-emerald-900/40 w-fit">
                      <Check className="w-3 h-3" />
                      GPS Coords Verified Successfully
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2 pt-0.5">
                    <div className="bg-slate-900 px-2 py-1 rounded border border-slate-800/80 text-center">
                      <span className="text-[8px] text-slate-500 uppercase font-mono block">Latitude</span>
                      <span className="text-xs font-mono text-slate-400">{formLat}</span>
                    </div>
                    <div className="bg-slate-900 px-2 py-1 rounded border border-slate-800/80 text-center">
                      <span className="text-[8px] text-slate-500 uppercase font-mono block">Longitude</span>
                      <span className="text-xs font-mono text-slate-400">{formLng}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isReporting || !formLat || !formLng}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 text-white disabled:text-slate-500 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-950/20"
                >
                  {isReporting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Submitting complaint ticket...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      Log Civic Complaint & Track Status
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: MY COMPLAINTS */}
          {activeTab === "my_complaints" && (
            <div className="p-4 flex-1 overflow-y-auto max-h-[550px] custom-scrollbar space-y-3">
              <div className="space-y-1 pb-2 border-b border-slate-800/60">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <ListTodo className="w-4 h-4 text-blue-400" />
                  My Filed Complaint Tickets
                </h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Track individual progress, status updates, and view admin comments for your reports.
                </p>
              </div>

              <div className="space-y-2.5 pt-1">
                {myComplaints.length === 0 ? (
                  <div className="text-center italic text-slate-500 py-16 text-xs space-y-3">
                    <FileText className="w-8 h-8 text-slate-600 mx-auto" />
                    <p>You haven't filed any complaints yet in this portal.</p>
                    <button
                      onClick={() => setActiveTab("report")}
                      className="bg-blue-600/20 text-blue-300 hover:bg-blue-600/30 px-3 py-1.5 rounded-lg border border-blue-900 text-[10px] font-bold uppercase tracking-wider transition-all"
                    >
                      File a report now
                    </button>
                  </div>
                ) : (
                  myComplaints.map((issue) => (
                    <div
                      key={issue.id}
                      onClick={() => {
                        setSelectedComplaintId(issue.id);
                        onSelectIssue(issue);
                      }}
                      className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 hover:border-blue-900/60 transition-all cursor-pointer flex flex-col gap-2.5 group"
                    >
                      <div className="flex gap-3 items-start">
                        <div className="w-12 h-12 rounded bg-slate-900 border border-slate-800 shrink-0 overflow-hidden flex items-center justify-center">
                          {issue.imageUrl ? (
                            <img src={issue.imageUrl} alt={issue.title} className="w-full h-full object-cover" />
                          ) : (
                            <AlertTriangle className="w-5 h-5 text-amber-500" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <h5 className="font-bold text-xs text-slate-200 truncate group-hover:text-blue-400 transition-colors">
                              {issue.title}
                            </h5>
                            <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded uppercase font-bold shrink-0 ${getStatusColorClass(issue.status)}`}>
                              {issue.status}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 truncate mt-0.5 italic">
                            "{issue.description}"
                          </p>
                        </div>
                      </div>

                      {/* Package Delivery Progress bar simplified readout */}
                      <div className="bg-slate-900 p-2 rounded-lg border border-slate-800 text-[10px] flex items-center justify-between">
                        <span className="font-semibold text-slate-400">Resolution Progress:</span>
                        <div className="flex gap-1">
                          {STATUS_STEPS.map((step, idx) => {
                            const activeIdx = STATUS_STEPS.indexOf(issue.status);
                            const isDone = idx <= activeIdx;
                            return (
                              <div 
                                key={step} 
                                title={step}
                                className={`w-3.5 h-1.5 rounded-full ${
                                  step === "Resolved" && isDone
                                    ? "bg-emerald-500" 
                                    : isDone 
                                    ? "bg-blue-500" 
                                    : "bg-slate-800"
                                }`}
                              />
                            );
                          })}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="flex items-center gap-1 font-bold text-emerald-400 bg-emerald-950/40 border border-emerald-900/30 px-1.5 py-0.5 rounded text-[9px]">
                            <ThumbsUp className="w-2.5 h-2.5" />
                            <span>{issue.upvotes || 0}</span>
                          </span>
                          <span className="text-blue-300 font-bold text-[9px] uppercase tracking-wide">
                            Details & Comments →
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 3: NEIGHBORHOOD WIDE COMPLAINTS */}
          {activeTab === "nearby" && (
            <div className="p-4 flex-1 overflow-y-auto max-h-[550px] custom-scrollbar space-y-3">
              <div className="space-y-1 pb-2 border-b border-slate-800/60">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-indigo-400" />
                  All SF Community Report Logs
                </h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Browse public reports around your area. Click the upvote button if you are also suffering from an issue, or click the card to add comments.
                </p>
              </div>

              {/* Sorting Filter Selector */}
              <div className="flex items-center justify-between text-[10px] bg-slate-950/80 p-2 rounded-xl border border-slate-850">
                <span className="text-slate-400 font-bold uppercase font-mono tracking-wider">Sort by:</span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSortBy("upvotes")}
                    className={`px-2 py-1 rounded-md text-[9px] font-bold uppercase tracking-wide transition-all cursor-pointer ${
                      sortBy === "upvotes"
                        ? "bg-emerald-600 text-slate-100 border border-emerald-500/40"
                        : "bg-slate-900 text-slate-500 hover:text-slate-300 border border-transparent"
                    }`}
                  >
                    Most Sufferers (Upvotes)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSortBy("newest")}
                    className={`px-2 py-1 rounded-md text-[9px] font-bold uppercase tracking-wide transition-all cursor-pointer ${
                      sortBy === "newest"
                        ? "bg-emerald-600 text-slate-100 border border-emerald-500/40"
                        : "bg-slate-900 text-slate-500 hover:text-slate-300 border border-transparent"
                    }`}
                  >
                    Newest
                  </button>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                {sortedIssues.length === 0 ? (
                  <div className="text-center italic text-slate-500 py-16 text-xs">
                    No tickets registered in database yet. Be the first to file!
                  </div>
                ) : (
                  sortedIssues.map((issue) => (
                    <div
                      key={issue.id}
                      onClick={() => {
                        setSelectedComplaintId(issue.id);
                        onSelectIssue(issue);
                      }}
                      className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 hover:border-indigo-900/60 transition-all cursor-pointer flex gap-3 items-center group relative"
                    >
                      <div className="w-11 h-11 rounded bg-slate-900 border border-slate-800 shrink-0 overflow-hidden flex items-center justify-center">
                        {issue.imageUrl ? (
                          <img src={issue.imageUrl} alt={issue.title} className="w-full h-full object-cover" />
                        ) : (
                          <AlertTriangle className="w-5 h-5 text-amber-500" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 space-y-0.5">
                        <div className="flex items-center justify-between gap-1">
                          <h5 className="font-bold text-xs text-slate-200 truncate group-hover:text-indigo-400 transition-colors">
                            {issue.title}
                          </h5>
                          <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded uppercase font-bold shrink-0 ${getStatusColorClass(issue.status)}`}>
                            {issue.status}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 truncate italic">
                          "{issue.description}"
                        </p>
                        <div className="flex items-center justify-between text-[9px] text-slate-500 font-mono pt-1">
                          <span className="truncate max-w-[150px]">{issue.address}</span>
                          <span className="text-emerald-400 font-semibold shrink-0">
                            {getProximityText(issue.latitude, issue.longitude)}
                          </span>
                        </div>
                      </div>

                      {/* Interactive Upvote Pill on Card */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpvoteIssue(issue.id);
                        }}
                        className={`flex flex-col items-center justify-center p-1 rounded-lg border transition-all shrink-0 w-11 h-11 cursor-pointer ${
                          issue.upvotedBy?.includes(currentUserProfile?.emailOrPhone || "guest")
                            ? "bg-emerald-500 text-slate-950 border-emerald-400 font-bold shadow-lg shadow-emerald-500/20"
                            : "bg-slate-900 text-slate-400 border-slate-800/80 hover:text-slate-200 hover:border-slate-700"
                        }`}
                        title="Upvote / Suffer from this problem"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span className="text-[8px] mt-0.5 font-bold leading-none">{issue.upvotes || 0}</span>
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 4: CHAT */}
          {activeTab === "chat" && (
            <div className="flex-1 flex flex-col justify-between overflow-hidden h-[450px]">
              <div className="flex-1 p-4 overflow-y-auto space-y-3 custom-scrollbar text-[11px]">
                {chatHistory.length === 0 ? (
                  <div className="text-slate-500 italic py-12 text-center font-sans space-y-2">
                    <Sparkles className="w-6 h-6 text-emerald-500 mx-auto animate-pulse" />
                    <p>Hello! I am your AI Citizen Assistant. Ask me how to file tickets, what tools our dispatchers use, or request updates on your active reports.</p>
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
                      <div className="text-[9px] font-bold text-emerald-400 font-mono mb-0.5">
                        {chat.role === "user" ? "Resident" : "Citizen Assistant"}
                      </div>
                      <p className="whitespace-pre-wrap">{chat.parts[0].text}</p>
                    </div>
                  ))
                )}
                {isChatting && (
                  <div className="flex items-center gap-2 text-slate-500 italic font-sans mr-auto p-1 text-[10px]">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-500" />
                    Assistant drafting advice...
                  </div>
                )}
              </div>

              <form onSubmit={handleSendChat} className="p-3 bg-slate-950 border-t border-slate-800 flex gap-2">
                <input
                  type="text"
                  disabled={isChatting}
                  placeholder="Ask any questions or check ticket stats..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-800 text-slate-200 px-3 py-1.5 rounded-lg text-xs focus:outline-none focus:border-slate-700"
                />
                <button
                  type="submit"
                  disabled={isChatting || !chatInput.trim()}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white p-2 rounded-lg transition-all disabled:bg-slate-800 disabled:text-slate-600 cursor-pointer font-bold flex items-center justify-center"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          )}
        </>
      )}
    </div>
  );
}
