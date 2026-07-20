import React from "react";
import { ArrowRight, ClipboardCheck, Code, ShieldAlert, Sparkles, Search, HelpCircle, Layers, Monitor, Phone, MessageSquare } from "lucide-react";

interface LandingPageProps {
  onNavigate: (view: "landing" | "form" | "tracker" | "admin") => void;
}

export default function LandingPage({ onNavigate }: LandingPageProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero Section */}
      <div className="text-center max-w-3xl mx-auto mb-16 animate-fade-in" id="hero-section">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-full text-xs font-semibold mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Next-Gen Project Scoping Platform</span>
        </div>
        <h1 className="text-5xl font-extrabold tracking-tight text-slate-900 font-display mb-6 leading-tight">
          Stop onboarding clients with <span className="text-indigo-600 underline decoration-indigo-300">boring Google Forms</span>
        </h1>
        <p className="text-lg text-slate-600 leading-relaxed mb-8">
          Project Discovery System is an intelligent dynamic scoping platform for freelancers, agencies, and developers. Collect deep, technical requirements upfront, eliminate scope creep, and get production-ready project requirements documents (PRDs) instantly.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            id="cta-start-project"
            onClick={() => onNavigate("form")}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-indigo-100 transition duration-150 cursor-pointer text-base"
          >
            Start New Project Form
            <ArrowRight className="w-5 h-5" />
          </button>
          <button
            id="cta-track-project"
            onClick={() => onNavigate("tracker")}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold rounded-xl shadow-sm transition duration-150 cursor-pointer text-base"
          >
            Track Existing Project
            <Search className="w-5 h-5 animate-pulse" />
          </button>
        </div>
      </div>

      {/* Stats/Proof Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20" id="stats-section">
        <div className="bg-white border border-slate-200 p-8 rounded-2xl shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl w-fit mb-6">
            <ClipboardCheck className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-950 mb-2 font-display tracking-tight">100% Comprehensive</h3>
          <p className="text-slate-600 text-sm leading-relaxed">
            Covers client data, business profile, goals, functional modules, user roles, timeline, and design aesthetics in one structured flow. No more back-and-forth emails.
          </p>
        </div>
        <div className="bg-white border border-slate-200 p-8 rounded-2xl shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl w-fit mb-6">
            <Layers className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-950 mb-2 font-display tracking-tight">Dynamic Scoping Engine</h3>
          <p className="text-slate-600 text-sm leading-relaxed">
            The questions adjust dynamically based on project type. Whether you are building a SaaS dashboard, mobile app, CRM, or AI Agent, clients only see tailored, relevant questions.
          </p>
        </div>
        <div className="bg-white border border-slate-200 p-8 rounded-2xl shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-xl w-fit mb-6">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-950 mb-2 font-display tracking-tight">AI PRD & prompt Generator</h3>
          <p className="text-slate-600 text-sm leading-relaxed">
            Powered by Google Gemini. Instantly compiles submissions into clean database schemas, phased code roadmaps, full Markdown PRDs, and ready-to-run IDE prompts.
          </p>
        </div>
      </div>

      {/* Feature Walkthrough */}
      <div className="bg-slate-900 rounded-3xl p-10 md:p-16 text-white mb-20 shadow-xl relative overflow-hidden border border-slate-800" id="features-showcase">
        <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -left-24 -bottom-24 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="max-w-3xl relative z-10">
          <span className="text-indigo-400 font-mono font-bold tracking-widest uppercase text-xs">Engineered for Developers</span>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight font-display mt-2 mb-6">
            The cleanest bridge between client vision and technical specifications.
          </h2>
          <p className="text-slate-300 text-base leading-relaxed mb-10">
            When a client submits the discovery form, they receive a unique tracking ID to monitor review, approval, and active development status. For developers, the app generates automated technical blueprints ready to be exported to PDF, JSON, or copied directly as IDE prompts into Claude Code or Cursor.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-slate-800 border border-slate-700/50 rounded-lg flex items-center justify-center text-indigo-400 font-bold">1</span>
              <div>
                <h4 className="font-semibold text-slate-100">Dynamic UI Questions</h4>
                <p className="text-slate-400 text-xs mt-1">Questions mutate based on selection (e.g. App offline capabilities, school compliance, LLM data sources).</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-slate-800 border border-slate-700/50 rounded-lg flex items-center justify-center text-indigo-400 font-bold">2</span>
              <div>
                <h4 className="font-semibold text-slate-100">Attachment Storage</h4>
                <p className="text-slate-400 text-xs mt-1">Clients can upload Excel ledgers, design brand assets, and reference wireframes directly.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-slate-800 border border-slate-700/50 rounded-lg flex items-center justify-center text-indigo-400 font-bold">3</span>
              <div>
                <h4 className="font-semibold text-slate-100">Interactive Status Timeline</h4>
                <p className="text-slate-400 text-xs mt-1">Status changes sync automatically, reflecting Reviewing, Waiting, Approved, or Development.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-slate-800 border border-slate-700/50 rounded-lg flex items-center justify-center text-indigo-400 font-bold">4</span>
              <div>
                <h4 className="font-semibold text-slate-100">Prompt Engineering Output</h4>
                <p className="text-slate-400 text-xs mt-1">Auto-generates optimized Cursor rules files and Claude system instructions with one click.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Call to Action */}
      <div className="bg-white border border-slate-200 rounded-3xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm" id="bottom-bar">
        <div className="flex items-center gap-4 text-left">
          <div className="p-3 bg-indigo-100 text-indigo-700 rounded-xl hidden sm:block">
            <Code className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-lg font-bold text-slate-900 font-display">Are you the developer / administrator?</h4>
            <p className="text-slate-500 text-sm">Access the secure admin dashboard to review discoveries, write notes, and run Gemini AI analysis.</p>
          </div>
        </div>
        <button
          id="cta-admin-portal"
          onClick={() => onNavigate("admin")}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-slate-800 hover:bg-slate-900 text-white font-medium rounded-xl transition duration-150 cursor-pointer text-sm"
        >
          Developer Dashboard Login
        </button>
      </div>
    </div>
  );
}
