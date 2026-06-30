import React, { useState } from "react";
import { Mail, Lock, Phone, User, ArrowRight, ShieldCheck, Sparkles, AlertCircle, Loader2 } from "lucide-react";
import CommunityHeroLogo from "./Logo";

export interface UserProfile {
  uid: string;
  displayName: string;
  emailOrPhone: string;
  photoURL?: string;
  authMethod: "google" | "email" | "phone";
}

interface AuthPortalProps {
  onLoginSuccess: (profile: UserProfile) => void;
}

export default function AuthPortal({ onLoginSuccess }: AuthPortalProps) {
  const [authMethod, setAuthMethod] = useState<"google" | "email" | "phone">("google");
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Email form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");

  // Phone form states
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [activeSmsNotification, setActiveSmsNotification] = useState(false);

  // Dynamic Google Simulated details
  const [googleEmail, setGoogleEmail] = useState("2023uee1275@mnit.ac.in");
  const [googleName, setGoogleName] = useState("MNIT Student");

  React.useEffect(() => {
    fetch("/api/auth/detected-user")
      .then((res) => {
        if (!res.ok) throw new Error("Status " + res.status);
        return res.json();
      })
      .then((data) => {
        if (data.email) setGoogleEmail(data.email);
        if (data.displayName) setGoogleName(data.displayName);
      })
      .catch((err) => console.error("Could not fetch detected active user email:", err));
  }, []);

  const handleGoogleSignIn = () => {
    setIsLoading(true);
    setErrorMsg("");
    setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess({
        uid: `google-${googleEmail.replace(/[^a-zA-Z0-9]/g, "-")}`,
        displayName: googleName,
        emailOrPhone: googleEmail,
        photoURL: `https://api.dicebear.com/7.x/bottts/svg?seed=${googleEmail}`,
        authMethod: "google"
      });
    }, 1200);
  };

  const handleEmailAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg("Please fill in all fields.");
      return;
    }
    if (isSignUp && !fullName) {
      setErrorMsg("Please provide your name.");
      return;
    }

    setIsLoading(true);
    setErrorMsg("");
    setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess({
        uid: `email-${Date.now()}`,
        displayName: isSignUp ? fullName : email.split("@")[0],
        emailOrPhone: email,
        photoURL: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80",
        authMethod: "email"
      });
    }, 1500);
  };

  const handlePhoneSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber) {
      setErrorMsg("Please enter your mobile number.");
      return;
    }
    setIsLoading(true);
    setErrorMsg("");
    setTimeout(() => {
      setIsLoading(false);
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedOtp(code);
      setOtpSent(true);
      setActiveSmsNotification(true);
      // Auto dismiss SMS toast alert after 12 seconds
      setTimeout(() => {
        setActiveSmsNotification(false);
      }, 12000);
    }, 1000);
  };

  const handlePhoneVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode) {
      setErrorMsg("Please enter the 6-digit OTP code.");
      return;
    }
    if (otpCode !== generatedOtp) {
      setErrorMsg("Invalid verification code! Please enter the correct OTP code sent to your device.");
      return;
    }
    setIsLoading(true);
    setErrorMsg("");
    setTimeout(() => {
      setIsLoading(false);
      setActiveSmsNotification(false);
      onLoginSuccess({
        uid: `phone-${Date.now()}`,
        displayName: `Resident +${phoneNumber.replace(/\D/g, "")}`,
        emailOrPhone: phoneNumber,
        photoURL: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=150&q=80",
        authMethod: "phone"
      });
    }, 1200);
  };

  return (
    <div className="w-full max-w-md mx-auto bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden p-6 space-y-6">
      {/* Header section */}
      <div className="text-center space-y-3 flex flex-col items-center">
        <CommunityHeroLogo size="lg" showText={true} textDirection="vertical" />
        <h2 className="text-lg font-bold tracking-tight text-slate-100 pt-1">Access Citizen Portal</h2>
        <p className="text-xs text-slate-400">
          Sign in or register to submit real complaints, view nearby issues, and access autonomous city telemetry.
        </p>
      </div>

      {/* Quick Test Accounts */}
      <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 space-y-2">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block text-center">Fast-Track Quick Login Profiles</span>
        
        {/* Active Detected Google Session Profile */}
        <button
          type="button"
          id="quick-login-detected"
          onClick={() => {
            setIsLoading(true);
            setTimeout(() => {
              setIsLoading(false);
              onLoginSuccess({
                uid: `google-${googleEmail.replace(/[^a-zA-Z0-9]/g, "-")}`,
                displayName: googleName,
                emailOrPhone: googleEmail,
                photoURL: `https://api.dicebear.com/7.x/bottts/svg?seed=${googleEmail}`,
                authMethod: "google"
              });
            }, 600);
          }}
          className="w-full flex items-center justify-between p-2.5 rounded-lg border-2 border-emerald-500/80 bg-emerald-950/20 hover:bg-emerald-950/40 transition-all gap-3 cursor-pointer text-left group"
        >
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center font-bold text-emerald-400 text-xs">
              {googleName.charAt(0)}
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-100 block">{googleName}</span>
              <span className="text-[9px] text-slate-400 block font-mono">{googleEmail}</span>
            </div>
          </div>
          <span className="text-[8px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded uppercase font-mono tracking-wider font-extrabold animate-pulse">
            Your Account
          </span>
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            id="quick-login-admin"
            onClick={() => {
              setIsLoading(true);
              setTimeout(() => {
                setIsLoading(false);
                onLoginSuccess({
                  uid: "admin-saini",
                  displayName: "Pankaj Saini",
                  emailOrPhone: "sainipankaj9456@gmail.com",
                  photoURL: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=150&q=80",
                  authMethod: "google"
                });
              }, 600);
            }}
            className="flex flex-col items-center justify-center p-2 rounded-lg border border-blue-900/60 bg-blue-950/20 hover:bg-blue-950/40 transition-all text-center gap-1 group"
          >
            <ShieldCheck className="w-4 h-4 text-blue-400 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-bold text-blue-200">sainipankaj9456@gmail.com</span>
            <span className="text-[8px] text-slate-500 uppercase font-mono tracking-wide">Default Super Admin</span>
          </button>
          <button
            type="button"
            id="quick-login-resident"
            onClick={() => {
              setIsLoading(true);
              setTimeout(() => {
                setIsLoading(false);
                onLoginSuccess({
                  uid: "resident-saurabh",
                  displayName: "Saurabh Meena",
                  emailOrPhone: "saurabh.meena.mnit@gmail.com",
                  photoURL: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
                  authMethod: "google"
                });
              }, 600);
            }}
            className="flex flex-col items-center justify-center p-2 rounded-lg border border-slate-800 bg-slate-950/40 hover:bg-slate-900 transition-all text-center gap-1 group"
          >
            <User className="w-4 h-4 text-slate-400 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-bold text-slate-300">saurabh.meena.mnit@gmail.com</span>
            <span className="text-[8px] text-slate-500 uppercase font-mono tracking-wide">Demo Resident</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
        <button
          onClick={() => {
            setAuthMethod("google");
            setErrorMsg("");
          }}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
            authMethod === "google" ? "bg-slate-800 text-slate-100 shadow" : "text-slate-500 hover:text-slate-300"
          }`}
        >
          Google
        </button>
        <button
          onClick={() => {
            setAuthMethod("email");
            setErrorMsg("");
          }}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
            authMethod === "email" ? "bg-slate-800 text-slate-100 shadow" : "text-slate-500 hover:text-slate-300"
          }`}
        >
          Email
        </button>
        <button
          onClick={() => {
            setAuthMethod("phone");
            setErrorMsg("");
          }}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
            authMethod === "phone" ? "bg-slate-800 text-slate-100 shadow" : "text-slate-500 hover:text-slate-300"
          }`}
        >
          Mobile OTP
        </button>
      </div>

      {/* Error Message */}
      {errorMsg && (
        <div className="bg-rose-950/30 border border-rose-900/60 p-3 rounded-lg flex items-start gap-2.5 text-rose-300 text-xs animate-shake">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Loading state overlay */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-10 space-y-3">
          <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
          <span className="text-xs text-slate-400 font-medium">Authenticating credentials...</span>
        </div>
      )}

      {!isLoading && (
        <>
          {/* GOOGLE VIEW */}
          {authMethod === "google" && (
            <div className="space-y-4 py-2">
              <div className="bg-slate-950/60 border border-slate-850 rounded-xl p-3 space-y-2.5">
                <div className="flex items-center gap-1.5 justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Google Account Config</span>
                  <span className="text-[8px] text-emerald-400 bg-emerald-950/50 border border-emerald-900/30 px-2 py-0.5 rounded-full font-mono font-bold">
                    SSO SIMULATOR
                  </span>
                </div>
                
                <div className="space-y-2">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wide block">Google Full Name</label>
                    <input
                      type="text"
                      value={googleName}
                      onChange={(e) => setGoogleName(e.target.value)}
                      placeholder="e.g. your name"
                      className="w-full bg-slate-900 border border-slate-800 text-slate-200 px-2.5 py-1.5 rounded-lg text-xs focus:outline-none focus:border-slate-700 font-sans"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wide block">Google Email Address</label>
                    <input
                      type="email"
                      value={googleEmail}
                      onChange={(e) => setGoogleEmail(e.target.value)}
                      placeholder="e.g. student@mnit.ac.in"
                      className="w-full bg-slate-900 border border-slate-800 text-slate-200 px-2.5 py-1.5 rounded-lg text-xs focus:outline-none focus:border-slate-700 font-mono"
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="w-full flex items-center justify-center gap-3 bg-white hover:bg-slate-100 text-slate-900 font-bold py-2.5 px-4 rounded-lg shadow-md transition-all text-sm cursor-pointer"
              >
                {/* Google Icon logo */}
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                Sign in with {googleEmail}
              </button>
              <p className="text-[10px] text-slate-500 text-center leading-relaxed">
                Single-Sign On simulates Google OAuth using the custom email mapping specified above.
              </p>
            </div>
          )}

          {/* EMAIL VIEW */}
          {authMethod === "email" && (
            <form onSubmit={handleEmailAuth} className="space-y-4">
              {isSignUp && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="e.g. Saurabh Meena"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 text-slate-200 pl-10 pr-3 py-2 rounded-lg text-xs focus:outline-none focus:border-slate-700 font-sans"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    placeholder="e.g. resident@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 pl-10 pr-3 py-2 rounded-lg text-xs focus:outline-none focus:border-slate-700 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 pl-10 pr-3 py-2 rounded-lg text-xs focus:outline-none focus:border-slate-700 font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2 rounded-lg text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-md shadow-emerald-950/20"
              >
                {isSignUp ? "Create Account" : "Sign In to Account"}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(!isSignUp);
                    setErrorMsg("");
                  }}
                  className="text-[11px] text-emerald-400 hover:text-emerald-300 underline"
                >
                  {isSignUp ? "Already have an account? Sign in" : "Need an account? Sign up"}
                </button>
              </div>
            </form>
          )}

          {/* MOBILE PHONE OTP VIEW */}
          {authMethod === "phone" && (
            <div className="space-y-4">
              {/* Dynamic Simulated SMS Gateway Notification Banner */}
              {activeSmsNotification && (
                <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-sm w-[90%] bg-slate-950/95 border-2 border-emerald-500 rounded-xl p-3.5 shadow-2xl flex gap-3 items-start text-xs text-slate-100 animate-in fade-in slide-in-from-top duration-300">
                  <div className="w-8 h-8 rounded-full bg-emerald-950 flex items-center justify-center shrink-0 border border-emerald-800">
                    <Phone className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between items-center text-[10px] text-slate-400">
                      <span className="font-bold text-emerald-400 tracking-wider">💬 SMS GATEWAY SIMULATOR</span>
                      <span>Just Now</span>
                    </div>
                    <p className="leading-normal text-slate-200">
                      Your Citizen Portal OTP is: <span className="font-mono text-yellow-400 font-extrabold text-sm tracking-wider select-all">{generatedOtp}</span>.
                    </p>
                    <p className="text-[9px] text-slate-500">Sent securely to {phoneNumber}</p>
                  </div>
                </div>
              )}

              {!otpSent ? (
                <form onSubmit={handlePhoneSendOtp} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Mobile Number</label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                      <input
                        type="tel"
                        required
                        placeholder="e.g. +91 98765 43210"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 text-slate-200 pl-10 pr-3 py-2 rounded-lg text-xs focus:outline-none focus:border-slate-700 font-mono"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2 rounded-lg text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
                  >
                    Send Simulated OTP Code
                    <Sparkles className="w-3.5 h-3.5" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handlePhoneVerifyOtp} className="space-y-4 animate-fade-in">
                  <div className="bg-emerald-950/30 border border-emerald-900/60 p-2.5 rounded-lg text-center text-emerald-300 text-[11px]">
                    Simulated SMS sent to <span className="font-bold text-white">{phoneNumber}</span>. 
                    <span className="block mt-1">Look at the SMS notification banner at the top of your screen, or use OTP code: <span className="font-bold text-yellow-400 font-mono text-xs">{generatedOtp}</span></span>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Verification Code (OTP)</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      placeholder={`Enter ${generatedOtp}`}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 text-slate-200 py-2.5 rounded-lg text-center text-sm tracking-[0.5em] focus:outline-none focus:border-slate-700 font-mono"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setOtpSent(false)}
                      className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold py-2 rounded-lg text-xs transition-all cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="flex-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2 px-6 rounded-lg text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer"
                    >
                      Verify Code
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
