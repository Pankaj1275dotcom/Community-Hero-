import React, { useState } from "react";
import { CivicIssue } from "../types";
import { Map as MapIcon, Compass, Navigation, AlertTriangle, Route } from "lucide-react";

// Read API key from process env or meta env
const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  "";

const hasValidKey = Boolean(API_KEY) && API_KEY !== "" && API_KEY !== "YOUR_API_KEY";

interface MapViewProps {
  issues: CivicIssue[];
  selectedIssue: CivicIssue | null;
  onSelectIssue: (issue: CivicIssue) => void;
  onMapClick: (coords: { lat: number; lng: number; address: string }) => void;
  activeRoute: { lat: number; lng: number }[] | null;
  activeRouteUnit?: string;
}

export default function MapView({
  issues,
  selectedIssue,
  onSelectIssue,
  onMapClick,
  activeRoute,
  activeRouteUnit,
}: MapViewProps) {
  const [clickMode, setClickMode] = useState(false);

  // Fallback high-fidelity vector simulator for the map
  // Maps SF bounding box: latitude [37.74, 37.81], longitude [-122.50, -122.39]
  const mapCenter = { lat: 37.7749, lng: -122.4194 };
  const latRange = 0.07;
  const lngRange = 0.11;

  // Convert lat/lng to percentage for vector plotting
  const getCoordsPercentage = (lat: number, lng: number) => {
    const latPercent = ((37.81 - lat) / latRange) * 100;
    const lngPercent = ((lng - (-122.50)) / lngRange) * 100;
    return {
      top: `${Math.max(5, Math.min(95, latPercent))}%`,
      left: `${Math.max(5, Math.min(95, lngPercent))}%`,
    };
  };

  const handleMockMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!clickMode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const leftPercent = (x / rect.width) * 100;
    const topPercent = (y / rect.height) * 100;

    // Convert back to lat/lng
    const calculatedLng = -122.50 + (leftPercent / 100) * lngRange;
    const calculatedLat = 37.81 - (topPercent / 100) * latRange;

    // Standard SF neighborhoods approximation
    let address = "Market St, San Francisco, CA";
    if (calculatedLat > 37.785) address = "Marina Blvd, San Francisco, CA 94123";
    else if (calculatedLat < 37.76) address = "Mission St, San Francisco, CA 94110";
    else if (calculatedLng < -122.45) address = "Fulton St, San Francisco, CA 94121";

    onMapClick({
      lat: Math.round(calculatedLat * 10000) / 10000,
      lng: Math.round(calculatedLng * 10000) / 10000,
      address,
    });
    setClickMode(false);
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case "Pothole": return "bg-amber-500 border-amber-600 text-white";
      case "Broken Sign": return "bg-blue-500 border-blue-600 text-white";
      case "Graffiti": return "bg-purple-500 border-purple-600 text-white";
      case "Streetlight Out": return "bg-yellow-500 border-yellow-600 text-slate-950";
      case "Water Leak": return "bg-sky-500 border-sky-600 text-white";
      case "Trash Dumping": return "bg-emerald-600 border-emerald-700 text-white";
      default: return "bg-slate-500 border-slate-600 text-white";
    }
  };

  return (
    <div className="relative w-full h-[400px] md:h-full min-h-[350px] bg-slate-900 rounded-xl overflow-hidden shadow-inner border border-slate-800">
      {/* Map Header / Control */}
      <div className="absolute top-3 left-3 z-10 flex gap-2 flex-wrap max-w-[90%]">
        <button
          onClick={() => setClickMode(!clickMode)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-md transition-all ${
            clickMode
              ? "bg-rose-500 text-white ring-2 ring-rose-300 animate-pulse"
              : "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          {clickMode ? "Click Map to Pin..." : "Drop Report Pin"}
        </button>

        {activeRoute && (
          <div className="flex items-center gap-1.5 bg-blue-950/90 text-blue-300 border border-blue-800 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-md">
            <Route className="w-3.5 h-3.5" />
            Active Route: {activeRouteUnit || "Dispatch Truck"}
          </div>
        )}
      </div>

      {/* Real-time indicator */}
      <div className="absolute bottom-3 right-3 z-10 flex items-center gap-2 bg-slate-900/80 backdrop-blur-md border border-slate-700/60 px-2.5 py-1.2 rounded-full text-[10px] font-mono text-emerald-400">
        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
        CIVIC RADAR ACTIVE
      </div>

      {/* SVG Canvas Simulator */}
      <div
        onClick={handleMockMapClick}
        className={`relative w-full h-full select-none ${
          clickMode ? "cursor-crosshair" : "cursor-default"
        }`}
        style={{
          backgroundImage: `
            radial-gradient(circle at 50% 50%, #1e293b 10%, transparent 10.2%),
            linear-gradient(rgba(51, 65, 85, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(51, 65, 85, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: "100px 100px, 20px 20px, 20px 20px",
          backgroundColor: "#0f172a",
        }}
      >
        {/* Mock Streets grid in background */}
        <svg className="absolute inset-0 w-full h-full opacity-20 pointer-events-none">
          {/* Main Boulevards */}
          <line x1="0" y1="30%" x2="100%" y2="40%" stroke="#475569" strokeWidth="6" />
          <line x1="0" y1="70%" x2="100%" y2="60%" stroke="#475569" strokeWidth="6" />
          <line x1="30%" y1="0" x2="40%" y2="100%" stroke="#475569" strokeWidth="6" />
          <line x1="75%" y1="0" x2="65%" y2="100%" stroke="#475569" strokeWidth="6" />
          {/* Secondary streets */}
          <line x1="0" y1="15%" x2="100%" y2="15%" stroke="#334155" strokeWidth="2" />
          <line x1="0" y1="50%" x2="100%" y2="50%" stroke="#334155" strokeWidth="2" />
          <line x1="0" y1="85%" x2="100%" y2="85%" stroke="#334155" strokeWidth="2" />
          <line x1="15%" y1="0" x2="15%" y2="100%" stroke="#334155" strokeWidth="2" />
          <line x1="55%" y1="0" x2="55%" y2="100%" stroke="#334155" strokeWidth="2" />
          <line x1="90%" y1="0" x2="90%" y2="100%" stroke="#334155" strokeWidth="2" />

          {/* Golden Gate Park area mock outline */}
          <rect x="5%" y="45%" width="25%" height="30%" rx="8" fill="#065f46" opacity="0.2" />
          <text x="7%" y="50%" fill="#34d399" fontSize="10" className="font-sans font-medium">Golden Gate Park</text>

          {/* Civic center landmark */}
          <circle cx="35%" cy="33%" r="15" fill="#1e3a8a" opacity="0.3" />
          <text x="38%" y="32%" fill="#60a5fa" fontSize="10" className="font-sans font-medium">Civic Center</text>

          {/* Mission District landmark */}
          <rect x="35%" y="65%" width="20%" height="20%" rx="6" fill="#7c2d12" opacity="0.2" />
          <text x="37%" y="70%" fill="#fb923c" fontSize="10" className="font-sans font-medium">Mission District</text>
        </svg>

        {/* Draw active truck route lines */}
        {activeRoute && activeRoute.length > 1 && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
            <polyline
              points={activeRoute
                .map((pt) => {
                  const pos = getCoordsPercentage(pt.lat, pt.lng);
                  return `${parseFloat(pos.left)},${parseFloat(pos.top)}`;
                })
                .join(" ")}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="4"
              strokeDasharray="6,4"
              className="animate-[dash_20s_linear_infinite]"
            />
            {/* Animated vehicle avatar tracing the route */}
            <circle cx={getCoordsPercentage(activeRoute[0].lat, activeRoute[0].lng).left} cy={getCoordsPercentage(activeRoute[0].lat, activeRoute[0].lng).top} r="6" fill="#60a5fa" className="animate-ping" />
          </svg>
        )}

        {/* Plot civic issues as highly styled markers */}
        {issues.map((issue) => {
          const isSelected = selectedIssue?.id === issue.id;
          const pos = getCoordsPercentage(issue.latitude, issue.longitude);
          const isDuplicate = Boolean(issue.duplicateOfId);

          return (
            <div
              key={issue.id}
              className="absolute z-20 transition-all duration-300"
              style={{
                top: pos.top,
                left: pos.left,
                transform: `translate(-50%, -100%) scale(${isSelected ? 1.25 : 1})`,
              }}
            >
              <button
                onClick={() => onSelectIssue(issue)}
                className={`group relative flex items-center justify-center w-8 h-8 rounded-full border-2 transition-all shadow-lg ${getCategoryColor(
                  issue.category
                )} ${
                  isSelected ? "ring-4 ring-white border-transparent scale-110 z-30" : "hover:scale-115"
                }`}
              >
                {isDuplicate ? (
                  <span className="text-[10px] font-bold">D</span>
                ) : issue.severity === "Critical" ? (
                  <AlertTriangle className="w-4 h-4 text-rose-100 animate-bounce" />
                ) : (
                  <span className="text-[11px] font-bold">
                    {issue.category.charAt(0)}
                  </span>
                )}

                {/* Marker Tooltip on hover */}
                <span className="absolute bottom-full mb-2 hidden group-hover:block bg-slate-950 text-white text-[10px] py-1 px-2 rounded shadow-md whitespace-nowrap z-50 pointer-events-none">
                  <div className="font-bold flex items-center gap-1">
                    {issue.title}
                    {issue.duplicateOfId && <span className="bg-rose-900 px-1 rounded text-[8px]">Duplicate</span>}
                  </div>
                  <div className="text-slate-300 font-mono">
                    Score: {issue.priorityScore} | {issue.status}
                  </div>
                </span>
              </button>
            </div>
          );
        })}

        {/* Instruct users how to add Google Maps Key if missing, but DO NOT block the mock experience! */}
        {!hasValidKey && (
          <div className="absolute top-24 left-1/2 -translate-x-1/2 bg-slate-950/90 border border-slate-700/60 p-4 rounded-lg shadow-xl max-w-[90%] text-center text-xs text-slate-300 z-10 backdrop-blur-md">
            <h4 className="font-bold text-slate-100 flex items-center justify-center gap-1 mb-1">
              <MapIcon className="w-4 h-4 text-blue-400" />
              Standard Map Simulation Mode
            </h4>
            <p className="text-slate-400 mb-2 leading-relaxed">
              Google Maps Platform Key is not configured. Drop pins, trace optimized dispatch routes, and interact with the platform seamlessly above!
            </p>
            <div className="text-[10px] bg-slate-900 border border-slate-800 p-2 rounded text-left font-mono">
              <p className="text-blue-400 font-semibold mb-1">To enable live satellite Google Maps:</p>
              <ol className="list-decimal list-inside space-y-1">
                <li>Create key at Google Cloud Console.</li>
                <li>In AI Studio click the top-right Settings Gear.</li>
                <li>Add secret: <span className="text-yellow-400">GOOGLE_MAPS_PLATFORM_KEY</span>.</li>
              </ol>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
