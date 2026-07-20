import React, { useState, useEffect } from "react";
import { Search, ArrowLeft, Loader2, Sparkles, AlertCircle, CheckCircle, Clock, Settings, Hourglass, Trash2, ShieldCheck, Check } from "lucide-react";
import { ProjectDiscovery, ProjectStatus } from "../types";

interface TrackingViewProps {
  onBack: () => void;
  initialTrackingId?: string;
}

const STATUS_TIMELINE = [
  { status: ProjectStatus.New, label: "Just Submitted", desc: "Your scoping requirements have been safely ingested and queued." },
  { status: ProjectStatus.Reviewing, label: "Under Evaluation", desc: "A developer is active, analyzing files and estimating efforts." },
  { status: ProjectStatus.Waiting, label: "Waiting on Client", desc: "We need a bit more context. Check your email inbox for specific questions." },
  { status: ProjectStatus.Approved, label: "Approved", desc: "The blueprint is finalized and developer resource slot has been locked." },
  { status: ProjectStatus.Development, label: "In Development", desc: "Engineers are active! Code is being compiled and written." },
  { status: ProjectStatus.Completed, label: "Completed & Delivered", desc: "Your system is ready and deployed! Handover details sent." },
  { status: ProjectStatus.Cancelled, label: "Dropped / Cancelled", desc: "This project has been cancelled or set on hold." }
];

export default function TrackingView({ onBack, initialTrackingId = "" }: TrackingViewProps) {
  const [searchKey, setSearchKey] = useState(initialTrackingId);
  const [loading, setLoading] = useState(false);
  const [project, setProject] = useState<ProjectDiscovery | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchProject = async (id: string) => {
    if (!id.trim()) return;
    setLoading(true);
    setError(null);
    setProject(null);

    try {
      // First try direct ID fetch
      const res = await fetch(`/api/projects/${id.trim()}`);
      if (res.ok) {
        const data = await res.json();
        setProject(data);
      } else {
        // If ID search fails, search generally (name or phone)
        const generalRes = await fetch(`/api/projects?search=${encodeURIComponent(id.trim())}`);
        if (generalRes.ok) {
          const list = await generalRes.json();
          if (list.length > 0) {
            setProject(list[0]); // Return the closest match
          } else {
            setError("No active project found matching that Tracking ID, Client Name, or Phone.");
          }
        } else {
          setError("Failed to query project database. Try again.");
        }
      }
    } catch (err) {
      setError("Server connection failure. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialTrackingId) {
      fetchProject(initialTrackingId);
    }
  }, [initialTrackingId]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProject(searchKey);
  };

  // Determine color coding for active/past statuses
  const getStatusIndex = (current: ProjectStatus) => {
    return STATUS_TIMELINE.findIndex(item => item.status === current);
  };

  const activeIndex = project ? getStatusIndex(project.status) : -1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in" id="tracking-view-container">
      {/* Navigation */}
      <div className="mb-8 flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">
          Live Client Tracker
        </span>
      </div>

      {/* Search Bar Section */}
      <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm mb-8">
        <h2 className="text-2xl font-bold text-slate-950 font-display tracking-tight mb-2">Track your Discovery Progress</h2>
        <p className="text-slate-600 text-sm mb-6">
          Enter your unique <strong className="text-slate-800 font-semibold">Project Tracking ID</strong> (e.g., `proj_01`) or the <strong className="text-slate-800 font-semibold">Client Name / Phone</strong> provided during onboarding.
        </p>

        <form onSubmit={handleSearchSubmit} className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              required
              placeholder="e.g. proj_01, Sarah Jenkins, +91..."
              value={searchKey}
              onChange={(e) => setSearchKey(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:outline-none focus:border-indigo-500 text-sm transition-all duration-150"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-sm flex items-center gap-1.5 cursor-pointer disabled:bg-slate-200 transition-colors duration-150 shadow-sm"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Track"}
          </button>
        </form>

        {error && (
          <div className="mt-4 p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Main Track Detail Results */}
      {project && (
        <div className="space-y-8 animate-fade-in" id="project-tracking-result">
          
          {/* Card 1: Project Details Header */}
          <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6 mb-6">
              <div>
                <span className="text-[10px] font-mono font-bold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-md border border-indigo-100">ID: {project.id}</span>
                <h1 className="text-3xl font-bold text-slate-950 mt-2 font-display tracking-tight">{project.projectTitle}</h1>
                <p className="text-slate-500 text-xs mt-1">Submitted on {new Date(project.submissionDate).toLocaleDateString("en-IN", { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
              </div>
              <div className="flex flex-col items-start sm:items-end gap-1 flex-shrink-0">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Current Status</span>
                <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest ${
                  project.status === ProjectStatus.New ? "bg-blue-50 text-blue-700 border border-blue-200" :
                  project.status === ProjectStatus.Reviewing ? "bg-amber-50 text-amber-700 border border-amber-200" :
                  project.status === ProjectStatus.Waiting ? "bg-purple-50 text-purple-700 border border-purple-200" :
                  project.status === ProjectStatus.Approved ? "bg-emerald-50 text-emerald-700 border border-emerald-200" :
                  project.status === ProjectStatus.Development ? "bg-indigo-50 text-indigo-700 border border-indigo-200 animate-pulse" :
                  project.status === ProjectStatus.Completed ? "bg-teal-50 text-teal-700 border border-teal-200" :
                  "bg-slate-50 text-slate-600 border border-slate-200"
                }`}>
                  {project.status}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
              <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-200">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Onboardee Client</h4>
                <p className="font-bold text-slate-900 text-base">{project.clientInfo.name}</p>
                <p className="text-slate-600 text-sm mt-0.5">{project.clientInfo.company}</p>
                <p className="text-indigo-600 text-xs font-medium font-mono mt-3">{project.clientInfo.email}</p>
              </div>
              <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-200">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Project Parameters</h4>
                <p className="font-bold text-slate-900">Category: <span className="font-normal text-slate-600">{project.projectCategory}</span></p>
                <p className="text-slate-600 text-sm mt-1.5">Budget Target: <span className="font-semibold text-indigo-600">{project.budgetRange}</span></p>
                <p className="text-slate-600 text-sm mt-0.5">Timeline: <span className="font-semibold text-slate-800">{project.timelinePreference}</span></p>
              </div>
              <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-200">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Files & Attachments</h4>
                <p className="font-bold text-slate-900">
                  {project.attachments.length} {project.attachments.length === 1 ? "file" : "files"} uploaded
                </p>
                {project.attachments.length > 0 ? (
                  <div className="mt-2 max-h-24 overflow-y-auto space-y-1.5">
                    {project.attachments.map((file, i) => (
                      <p key={i} className="text-xs text-indigo-600 hover:text-indigo-700 underline truncate cursor-pointer">{file.name}</p>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 mt-2">No file assets submitted.</p>
                )}
              </div>
            </div>
          </div>

          {/* Card 2: Interactive Roadmap Tracker Timeline */}
          <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
            <h3 className="text-xl font-bold text-slate-950 font-display tracking-tight mb-8 flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-500" />
              Interactive Milestones Pipeline
            </h3>

            {/* Custom Interactive Status Bar */}
            <div className="relative pl-6 sm:pl-8 border-l border-slate-200 space-y-8 py-2">
              {STATUS_TIMELINE.map((step, idx) => {
                const isPast = idx < activeIndex;
                const isActive = idx === activeIndex;
                const isFuture = idx > activeIndex;

                return (
                  <div key={step.status} className="relative group">
                    {/* Circle Indicator on vertical line */}
                    <span className={`absolute -left-[31px] sm:-left-[39px] top-1 w-5 h-5 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                      isActive ? "bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-100 scale-125 z-10" :
                      isPast ? "bg-emerald-100 border-emerald-500 text-emerald-600 z-10" :
                      "bg-white border-slate-200 text-slate-400 z-10"
                    }`}>
                      {isPast ? (
                        <Check className="w-3 h-3 stroke-[3]" />
                      ) : (
                        <span className="text-[10px] font-bold font-mono">{idx + 1}</span>
                      )}
                    </span>

                    {/* Content segment */}
                    <div className={`p-5 rounded-2xl border transition-all duration-200 ${
                      isActive ? "bg-indigo-50/30 border-indigo-200 shadow-sm" :
                      isPast ? "bg-slate-50/30 border-slate-100 opacity-80" :
                      "bg-white border-transparent opacity-60"
                    }`}>
                      <h4 className={`text-sm font-bold font-display ${isActive ? "text-indigo-950" : isPast ? "text-slate-800" : "text-slate-500"}`}>
                        {step.label}
                      </h4>
                      <p className="text-xs text-slate-600 mt-1">{step.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
