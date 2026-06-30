import React from "react";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
  textDirection?: "horizontal" | "vertical";
}

export default function CommunityHeroLogo({
  className = "",
  size = "md",
  showText = false,
  textDirection = "horizontal",
}: LogoProps) {
  // Dimensions based on size
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-20 h-20",
    xl: "w-32 h-32",
  };

  const finalClassName = className || sizeClasses[size];

  return (
    <div className={`flex ${textDirection === "vertical" ? "flex-col items-center text-center gap-3" : "items-center gap-3"}`}>
      {/* Dynamic Emblem */}
      <svg
        viewBox="0 0 100 100"
        className={`${finalClassName} shrink-0`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Vibrant Gradients matching the user's uploaded logo */}
          <linearGradient id="heartGrad" x1="40" y1="35" x2="60" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ff2e5b" />
            <stop offset="100%" stopColor="#de002a" />
          </linearGradient>

          <linearGradient id="orangeGrad" x1="40" y1="12" x2="65" y2="35" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>

          <linearGradient id="blueGrad" x1="60" y1="20" x2="85" y2="45" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>

          <linearGradient id="purpleGrad" x1="55" y1="50" x2="80" y2="75" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C084FC" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>

          <linearGradient id="indigoGrad" x1="30" y1="55" x2="55" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#818CF8" />
            <stop offset="100%" stopColor="#4F46E5" />
          </linearGradient>

          <linearGradient id="greenGrad" x1="15" y1="25" x2="40" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A3E635" />
            <stop offset="100%" stopColor="#15803D" />
          </linearGradient>

          {/* Soft drop shadow for elements */}
          <filter id="logoShadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodColor="#000000" floodOpacity="0.4" />
          </filter>
        </defs>

        {/* 5 Stylized interlocked figures holding hands */}
        <g filter="url(#logoShadow)">
          {/* 1. Yellow/Orange Figure (Top) */}
          <g transform="rotate(0 50 50)">
            <circle cx="38" cy="22" r="5.5" fill="url(#orangeGrad)" />
            <path
              d="M 38 27.5 C 34 30, 30 38, 30 46 C 30 52, 36 50, 42 46 C 46 43, 50 36, 50 30 C 50 25, 43 25, 38 27.5 Z"
              fill="url(#orangeGrad)"
            />
          </g>

          {/* 2. Blue Figure (Top-Right) */}
          <g transform="rotate(72 50 50)">
            <circle cx="38" cy="22" r="5.5" fill="url(#blueGrad)" />
            <path
              d="M 38 27.5 C 34 30, 30 38, 30 46 C 30 52, 36 50, 42 46 C 46 43, 50 36, 50 30 C 50 25, 43 25, 38 27.5 Z"
              fill="url(#blueGrad)"
            />
          </g>

          {/* 3. Purple Figure (Bottom-Right) */}
          <g transform="rotate(144 50 50)">
            <circle cx="38" cy="22" r="5.5" fill="url(#purpleGrad)" />
            <path
              d="M 38 27.5 C 34 30, 30 38, 30 46 C 30 52, 36 50, 42 46 C 46 43, 50 36, 50 30 C 50 25, 43 25, 38 27.5 Z"
              fill="url(#purpleGrad)"
            />
          </g>

          {/* 4. Indigo Figure (Bottom-Left) */}
          <g transform="rotate(216 50 50)">
            <circle cx="38" cy="22" r="5.5" fill="url(#indigoGrad)" />
            <path
              d="M 38 27.5 C 34 30, 30 38, 30 46 C 30 52, 36 50, 42 46 C 46 43, 50 36, 50 30 C 50 25, 43 25, 38 27.5 Z"
              fill="url(#indigoGrad)"
            />
          </g>

          {/* 5. Green Figure (Left/Top-Left) */}
          <g transform="rotate(288 50 50)">
            <circle cx="38" cy="22" r="5.5" fill="url(#greenGrad)" />
            <path
              d="M 38 27.5 C 34 30, 30 38, 30 46 C 30 52, 36 50, 42 46 C 46 43, 50 36, 50 30 C 50 25, 43 25, 38 27.5 Z"
              fill="url(#greenGrad)"
            />
          </g>
        </g>

        {/* Central Red Heart */}
        <path
          d="M 50 61.5 C 50 61.5 39.5 52 39.5 45 C 39.5 39.5 43.5 36 48 36 C 49.8 36 51.5 37.2 52.5 38.8 C 53.5 37.2 55.2 36 57 36 C 61.5 36 65.5 39.5 65.5 45 C 65.5 52 55 61.5 55 61.5 Z"
          fill="url(#heartGrad)"
          filter="url(#logoShadow)"
        />
      </svg>

      {/* Brand Text */}
      {showText && (
        <div className={textDirection === "vertical" ? "text-center" : "text-left"}>
          <h1 className="font-sans font-black text-slate-100 tracking-wider text-lg uppercase leading-none">
            COMMUNITY
          </h1>
          <div className="flex items-center justify-center gap-1.5 mt-0.5">
            <div className="h-[2px] bg-amber-500 w-3 rounded-full" />
            <span className="font-sans font-extrabold text-amber-500 tracking-[0.2em] text-xs uppercase leading-none">
              HERO
            </span>
            <div className="h-[2px] bg-amber-500 w-3 rounded-full" />
          </div>
        </div>
      )}
    </div>
  );
}
