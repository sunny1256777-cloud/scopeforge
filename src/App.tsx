import React, { useState } from "react";
import { ClipboardCheck, Sparkles, User, Briefcase, Settings, LogIn, ExternalLink } from "lucide-react";
import LandingPage from "./components/LandingPage";
import SmartForm from "./components/SmartForm";
import TrackingView from "./components/TrackingView";
import AdminPortal from "./components/AdminPortal";

export default function App() {
  const [currentView, setCurrentView] = useState<"landing" | "form" | "tracker" | "admin">("landing");
  const [activeTrackingId, setActiveTrackingId] = useState<string>("");

  const handleNavigateToTracking = (trackingId: string) => {
    setActiveTrackingId(trackingId);
    setCurrentView("tracker");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Professional Header Bar */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-50 shadow-sm" id="main-navigation">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo Emblem */}
            <div 
              onClick={() => setCurrentView("landing")} 
              className="flex items-center gap-2 cursor-pointer group"
            >
              <div className="p-2 bg-indigo-600 group-hover:bg-indigo-700 text-white rounded-xl transition shadow-md shadow-indigo-100 flex items-center justify-center">
                <ClipboardCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="font-display font-extrabold text-slate-900 tracking-tight text-sm sm:text-base">
                  Project Discovery <span className="text-indigo-600 font-semibold">System</span>
                </span>
                <span className="hidden sm:block text-[9px] font-mono text-slate-400 -mt-0.5 font-semibold uppercase tracking-wider">
                  Requirements Onboarding Engine
                </span>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="flex items-center gap-1.5 sm:gap-4 text-xs font-bold text-slate-600">
              <button
                onClick={() => setCurrentView("landing")}
                className={`px-3 py-2 rounded-lg cursor-pointer transition ${
                  currentView === "landing" 
                    ? "bg-indigo-50 text-indigo-700" 
                    : "hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                Home
              </button>
              <button
                onClick={() => {
                  setActiveTrackingId("");
                  setCurrentView("form");
                }}
                className={`px-3 py-2 rounded-lg cursor-pointer transition ${
                  currentView === "form" 
                    ? "bg-indigo-50 text-indigo-700" 
                    : "hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                Start Form
              </button>
              <button
                onClick={() => {
                  setActiveTrackingId("");
                  setCurrentView("tracker");
                }}
                className={`px-3 py-2 rounded-lg cursor-pointer transition ${
                  currentView === "tracker" 
                    ? "bg-indigo-50 text-indigo-700" 
                    : "hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                Track Status
              </button>
              
              <div className="h-5 w-[1px] bg-slate-200 mx-1 hidden sm:block" />

              <button
                onClick={() => setCurrentView("admin")}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg cursor-pointer transition ${
                  currentView === "admin" 
                    ? "bg-slate-900 text-white" 
                    : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Admin Panel</span>
              </button>
            </nav>

          </div>
        </div>
      </header>

      {/* Main Responsive Area Content */}
      <main className="flex-grow">
        {currentView === "landing" && (
          <LandingPage onNavigate={(view) => setCurrentView(view)} />
        )}
        {currentView === "form" && (
          <SmartForm 
            onBack={() => setCurrentView("landing")} 
            onNavigateToTracking={handleNavigateToTracking}
          />
        )}
        {currentView === "tracker" && (
          <TrackingView 
            onBack={() => setCurrentView("landing")} 
            initialTrackingId={activeTrackingId}
          />
        )}
        {currentView === "admin" && (
          <AdminPortal onBack={() => setCurrentView("landing")} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 Project Discovery System. Engineered with React, Express, & Google Gemini API.</p>
        </div>
      </footer>
    </div>
  );
}
