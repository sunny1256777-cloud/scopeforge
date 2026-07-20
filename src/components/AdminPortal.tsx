import React, { useState, useEffect } from "react";
import { 
  Users, Briefcase, Clock, ClipboardCheck, Sparkles, Search, Filter, 
  Trash2, FileText, Download, Printer, Save, MessageSquare, AlertCircle, 
  Check, Loader2, ArrowLeft, ChevronRight, RefreshCw, Layers, Database, 
  Calendar, Code, Copy, ExternalLink 
} from "lucide-react";
import { ProjectDiscovery, ProjectStatus, ProjectCategory, AIAnalysis } from "../types";

interface AdminPortalProps {
  onBack: () => void;
}

export default function AdminPortal({ onBack }: AdminPortalProps) {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [passcode, setPasscode] = useState<string>("");
  const [loginError, setLoginError] = useState<string | null>(null);

  // Database / List State
  const [projects, setProjects] = useState<ProjectDiscovery[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectDiscovery | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  
  // Loading & Action states
  const [loadingList, setLoadingList] = useState<boolean>(false);
  const [updatingProject, setUpdatingProject] = useState<boolean>(false);
  const [aiAnalyzing, setAiAnalyzing] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Active detailed panel tabs (Client profile vs AI Analysis)
  const [activeDetailTab, setActiveDetailTab] = useState<"profile" | "ai">("profile");
  // Active AI panel sub-tabs (Summary, Schema, Roadmap, PRD, Prompts)
  const [activeAiTab, setActiveAiTab] = useState<"summary" | "features" | "schema" | "roadmap" | "prd" | "prompts">("summary");

  // Edit fields for notes & status in details panel
  const [tempNotes, setTempNotes] = useState<string>("");
  const [tempStatus, setTempStatus] = useState<ProjectStatus>(ProjectStatus.New);
  const [showNotification, setShowNotification] = useState<string | null>(null);

  // Copy feedback state
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const triggerCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // 1. Authenticate locally (easy standard login, default: admin)
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.toLowerCase() === "admin" || passcode === "admin123") {
      setIsAuthenticated(true);
      setLoginError(null);
    } else {
      setLoginError("Invalid administrator credentials. Access denied.");
    }
  };

  // 2. Fetch Projects from backend Express server
  const fetchProjects = async () => {
    setLoadingList(true);
    try {
      let url = "/api/projects";
      const params: string[] = [];
      if (searchQuery) params.push(`search=${encodeURIComponent(searchQuery)}`);
      if (statusFilter !== "all") params.push(`status=${statusFilter}`);
      if (categoryFilter !== "all") params.push(`category=${categoryFilter}`);
      
      if (params.length > 0) {
        url += "?" + params.join("&");
      }

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setProjects(data);
        
        // Auto-refresh selected project if it is still active in the detail panel
        if (selectedProject) {
          const updatedSelected = data.find((p: ProjectDiscovery) => p.id === selectedProject.id);
          if (updatedSelected) {
            setSelectedProject(updatedSelected);
          }
        }
      }
    } catch (err) {
      console.error("Failed to fetch discovery submissions:", err);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchProjects();
    }
  }, [isAuthenticated, searchQuery, statusFilter, categoryFilter]);

  // Sync selected project edit forms
  useEffect(() => {
    if (selectedProject) {
      setTempNotes(selectedProject.developerNotes || "");
      setTempStatus(selectedProject.status);
      if (selectedProject.aiAnalysis) {
        setActiveDetailTab("ai");
      } else {
        setActiveDetailTab("profile");
      }
    }
  }, [selectedProject]);

  // 3. Save Developer notes & Status updates
  const handleSaveDetails = async () => {
    if (!selectedProject) return;
    setUpdatingProject(true);
    try {
      const res = await fetch(`/api/projects/${selectedProject.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: tempStatus,
          developerNotes: tempNotes
        })
      });

      if (res.ok) {
        const updated = await res.json();
        setSelectedProject(updated);
        
        // Refresh master list
        setProjects(prev => prev.map(p => p.id === updated.id ? updated : p));
        
        setShowNotification("Saved successfully!");
        setTimeout(() => setShowNotification(null), 2500);
      }
    } catch (err) {
      console.error("Failed to update project status:", err);
    } finally {
      setUpdatingProject(false);
    }
  };

  // 4. Delete discovery submission
  const handleDeleteProject = async (id: string) => {
    if (!window.confirm("Are you absolutely sure you want to permanently delete this client submission? This cannot be undone.")) return;
    try {
      const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      if (res.ok) {
        if (selectedProject?.id === id) {
          setSelectedProject(null);
        }
        setProjects(prev => prev.filter(p => p.id !== id));
      }
    } catch (err) {
      console.error("Failed to delete project:", err);
    }
  };

  // 5. Trigger server-side Google Gemini PRD requirements analysis
  const triggerAiAnalysis = async () => {
    if (!selectedProject) return;
    setAiAnalyzing(true);
    setAiError(null);

    try {
      const res = await fetch(`/api/projects/${selectedProject.id}/ai-analysis`, {
        method: "POST"
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Gemini execution failed.");
      }

      const analysisResult = await res.json();
      
      // Update local and selected state with the new analysis
      const updatedProject = {
        ...selectedProject,
        aiAnalysis: analysisResult
      };
      setSelectedProject(updatedProject);
      setProjects(prev => prev.map(p => p.id === updatedProject.id ? updatedProject : p));
      setActiveDetailTab("ai");
      setActiveAiTab("summary");
    } catch (err: any) {
      setAiError(err.message || "Failed to contact Gemini engine. Check API keys and server configuration.");
    } finally {
      setAiAnalyzing(false);
    }
  };

  // 6. Export to JSON helper
  const downloadJson = () => {
    if (!selectedProject) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(selectedProject, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `discovery_${selectedProject.id}_${selectedProject.clientInfo.name.replace(/\s+/g, '_')}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // --- DATABASE BACKUP & RESTORE PANEL STATE ---
  interface BackupInfo {
    filename: string;
    size: number;
    createdAt: number;
    label: string;
  }
  const [showBackupPanel, setShowBackupPanel] = useState<boolean>(false);
  const [backups, setBackups] = useState<BackupInfo[]>([]);
  const [loadingBackups, setLoadingBackups] = useState<boolean>(false);
  const [creatingBackup, setCreatingBackup] = useState<boolean>(false);
  const [restoringBackup, setRestoringBackup] = useState<string | null>(null);

  const fetchBackups = async () => {
    setLoadingBackups(true);
    try {
      const res = await fetch("/api/backups");
      if (res.ok) {
        const data = await res.json();
        setBackups(data.backups || []);
      }
    } catch (err) {
      console.error("Failed to load backups:", err);
    } finally {
      setLoadingBackups(false);
    }
  };

  const handleCreateBackup = async () => {
    setCreatingBackup(true);
    try {
      const res = await fetch("/api/backups/create", { method: "POST" });
      if (res.ok) {
        setShowNotification("Manual backup created successfully!");
        setTimeout(() => setShowNotification(null), 2500);
        fetchBackups();
      }
    } catch (err) {
      console.error("Failed to create backup:", err);
    } finally {
      setCreatingBackup(false);
    }
  };

  const handleRestoreBackup = async (filename: string) => {
    if (!window.confirm(`WARNING: Are you sure you want to restore the database to the state in ${filename}? This will overwrite all current submissions!`)) {
      return;
    }
    setRestoringBackup(filename);
    try {
      const res = await fetch(`/api/backups/${encodeURIComponent(filename)}/restore`, { method: "POST" });
      if (res.ok) {
        setShowNotification("Database restored successfully!");
        setTimeout(() => setShowNotification(null), 2500);
        fetchProjects(); // Reload projects list
        setSelectedProject(null); // Clear active detail view
        fetchBackups();
      } else {
        const err = await res.json();
        alert("Failed to restore backup: " + (err.error || "Unknown error"));
      }
    } catch (err) {
      console.error("Failed to restore backup:", err);
    } finally {
      setRestoringBackup(null);
    }
  };

  const handleDeleteBackup = async (filename: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete backup file ${filename}?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/backups/${encodeURIComponent(filename)}`, { method: "DELETE" });
      if (res.ok) {
        setShowNotification("Backup deleted!");
        setTimeout(() => setShowNotification(null), 2000);
        fetchBackups();
      }
    } catch (err) {
      console.error("Failed to delete backup:", err);
    }
  };

  const handleUploadBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        
        let projectsArray: any[] = [];
        if (Array.isArray(parsed)) {
          projectsArray = parsed;
        } else if (parsed && Array.isArray(parsed.projects)) {
          projectsArray = parsed.projects;
        } else {
          alert("Invalid file format. Must be a JSON array of projects or an object containing a 'projects' array.");
          return;
        }

        if (!window.confirm(`Are you sure you want to restore from this uploaded JSON file? This will overwrite the current database with ${projectsArray.length} entries.`)) {
          return;
        }

        const res = await fetch("/api/backups/restore-upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ projects: projectsArray })
        });

        if (res.ok) {
          setShowNotification("Uploaded backup restored successfully!");
          setTimeout(() => setShowNotification(null), 2500);
          fetchProjects();
          setSelectedProject(null);
          fetchBackups();
        } else {
          const err = await res.json();
          alert("Failed to restore uploaded backup: " + (err.error || "Unknown error"));
        }
      } catch (err: any) {
        alert("Failed to parse JSON file: " + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleDownloadFullDbBackup = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projects, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `all_projects_db_backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Fetch backups list whenever panel opens
  useEffect(() => {
    if (showBackupPanel && isAuthenticated) {
      fetchBackups();
    }
  }, [showBackupPanel, isAuthenticated]);

  // Calculate dashboard visual metrics
  const totalSubmissions = projects.length;
  const pendingReviews = projects.filter(p => p.status === ProjectStatus.New || p.status === ProjectStatus.Reviewing).length;
  const inDevelopment = projects.filter(p => p.status === ProjectStatus.Development).length;
  const completedProjects = projects.filter(p => p.status === ProjectStatus.Completed).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in" id="admin-portal-view">
      
      {/* 1. LOGIN GATE SCREEN */}
      {!isAuthenticated ? (
        <div className="max-w-md mx-auto mt-20 bg-white border border-slate-200 rounded-3xl p-8 md:p-10 shadow-lg">
          <div className="text-center mb-8">
            <div className="p-4 bg-slate-950 text-white rounded-2xl w-fit mx-auto mb-5 border border-slate-800 shadow-sm">
              <ClipboardCheck className="w-6 h-6 text-indigo-400" />
            </div>
            <h2 className="text-3xl font-bold font-display text-slate-950 tracking-tight">Developer Control Panel</h2>
            <p className="text-slate-600 text-sm mt-3 leading-relaxed">Authenticate to review project requirements and run Gemini AI analytics.</p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Enter Administrator Passcode</label>
              <input
                type="password"
                required
                placeholder="Hint: admin"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none text-center font-mono font-bold tracking-widest text-lg transition-all"
              />
            </div>

            {loginError && (
              <p className="text-xs font-semibold text-rose-600 flex items-center justify-center gap-1.5 bg-rose-50 border border-rose-100 p-2.5 rounded-lg">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {loginError}
              </p>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onBack}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer transition text-center"
              >
                Back
              </button>
              <button
                type="submit"
                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl cursor-pointer transition shadow-md shadow-indigo-100"
              >
                Unlock Dashboard
              </button>
            </div>
          </form>
        </div>
      ) : (
        
        /* 2. ADMIN PORTAL CENTRAL DASHBOARD */
        <div className="space-y-8">
          
          {/* Header row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <button
                onClick={() => setIsAuthenticated(false)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-slate-600 mb-2 cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Lock Dashboard / Exit
              </button>
              <h1 className="text-3xl font-extrabold text-slate-950 font-display tracking-tight">Client Onboarding Admin</h1>
              <p className="text-slate-600 text-sm mt-0.5">Evaluate, manage, and accelerate technical project discovery workflows.</p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setShowBackupPanel(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold rounded-xl cursor-pointer transition shadow-sm"
              >
                <Database className="w-3.5 h-3.5 animate-pulse" />
                Database Backup & Restore
              </button>
              <button
                onClick={fetchProjects}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer transition shadow-sm"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Reload Database
              </button>
            </div>
          </div>

          {/* Key Stats Bar Widget */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="stats-widget-grid">
            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm hover:border-slate-300 transition-all duration-150">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Total Projects</span>
                <Users className="w-4 h-4 text-indigo-500" />
              </div>
              <p className="text-3xl font-extrabold text-slate-950 font-display tracking-tight">{totalSubmissions}</p>
              <p className="text-[10px] text-indigo-600 font-bold mt-2">↑ 12% This month</p>
            </div>
            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm border-l-4 border-l-amber-500 hover:border-slate-300 transition-all duration-150">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Pending Reviews</span>
                <Clock className="w-4 h-4 text-amber-500" />
              </div>
              <p className="text-3xl font-extrabold text-slate-950 font-display tracking-tight">{pendingReviews}</p>
              <p className="text-[10px] text-amber-600 font-bold mt-2">Action Required</p>
            </div>
            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm border-l-4 border-l-indigo-500 hover:border-slate-300 transition-all duration-150">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Active Dev</span>
                <Layers className="w-4 h-4 text-indigo-500" />
              </div>
              <p className="text-3xl font-extrabold text-slate-950 font-display tracking-tight">{inDevelopment}</p>
              <p className="text-[10px] text-indigo-600 font-bold mt-2">Approved for Phase 2</p>
            </div>
            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm border-l-4 border-l-emerald-500 hover:border-slate-300 transition-all duration-150">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Delivered</span>
                <ClipboardCheck className="w-4 h-4 text-emerald-500" />
              </div>
              <p className="text-3xl font-extrabold text-slate-950 font-display tracking-tight">{completedProjects}</p>
              <p className="text-[10px] text-emerald-600 font-bold mt-2">Version 2 Engine Active</p>
            </div>
          </div>

          {/* Master-Detail Panel Split Container */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT: MASTER LIST PANELS (5 Cols on Large screen) */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <h3 className="text-base font-bold text-slate-950 font-display">Submitted Forms</h3>
                  <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg">{projects.length} Entries</span>
                </div>

                {/* Filter and Search Bar Row */}
                <div className="space-y-3">
                  <div className="relative">
                    <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search Client, company, phone, status..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none text-xs transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {/* Status Filter select */}
                    <div>
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:outline-none text-slate-700 font-medium text-xs cursor-pointer transition-all"
                      >
                        <option value="all">Status: All</option>
                        {Object.values(ProjectStatus).map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>

                    {/* Category Filter select */}
                    <div>
                      <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:outline-none text-slate-700 font-medium text-xs cursor-pointer transition-all"
                      >
                        <option value="all">Type: All</option>
                        {Object.values(ProjectCategory).map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Vertical Scrollable Submissions List */}
                <div className="space-y-3 max-h-[620px] overflow-y-auto pr-1">
                  {loadingList ? (
                    <div className="text-center py-12">
                      <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mx-auto mb-2" />
                      <p className="text-slate-400 text-xs">Querying submissions database...</p>
                    </div>
                  ) : projects.length === 0 ? (
                    <div className="text-center py-12 border border-dashed border-slate-200 rounded-2xl">
                      <p className="text-slate-400 text-xs font-semibold">No project submissions match filters.</p>
                    </div>
                  ) : (
                    projects.map((proj) => {
                      const isSelected = selectedProject?.id === proj.id;
                      return (
                        <div
                          key={proj.id}
                          onClick={() => setSelectedProject(proj)}
                          className={`p-4.5 rounded-2xl border text-left cursor-pointer transition-all duration-150 flex items-start justify-between gap-3 hover:-translate-y-[1px] ${
                            isSelected 
                              ? "bg-slate-950 border-slate-950 text-white shadow-lg shadow-slate-200" 
                              : "bg-slate-50 hover:bg-slate-100/80 border-slate-250/60 text-slate-800"
                          }`}
                        >
                          <div className="space-y-1 truncate">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                                isSelected 
                                  ? "bg-slate-800 text-slate-200" 
                                  : "bg-white text-indigo-700 border border-indigo-100"
                              }`}>{proj.projectCategory}</span>
                              <span className={`text-[10px] font-mono font-bold ${isSelected ? "text-indigo-300" : "text-slate-400"}`}>ID: {proj.id}</span>
                            </div>
                            <h4 className="font-bold text-xs truncate leading-tight mt-1.5">{proj.projectTitle}</h4>
                            <p className={`text-[11px] truncate ${isSelected ? "text-slate-300 font-semibold" : "text-slate-600"}`}>
                              {proj.clientInfo.name} • <span className="italic opacity-85">{proj.clientInfo.company}</span>
                            </p>
                            <p className={`text-[10px] ${isSelected ? "text-slate-400" : "text-slate-400"}`}>
                              {new Date(proj.submissionDate).toLocaleDateString("en-IN", { day: 'numeric', month: 'short' })}
                            </p>
                          </div>

                          <div className="flex flex-col items-end justify-between h-full gap-4 flex-shrink-0">
                            <span className={`text-[9px] font-extrabold px-2.5 py-1 rounded-full ${
                              proj.status === ProjectStatus.New ? "bg-blue-100 text-blue-700" :
                              proj.status === ProjectStatus.Reviewing ? "bg-amber-100 text-amber-700" :
                              proj.status === ProjectStatus.Waiting ? "bg-purple-100 text-purple-700" :
                              proj.status === ProjectStatus.Approved ? "bg-emerald-100 text-emerald-700" :
                              proj.status === ProjectStatus.Development ? "bg-indigo-100 text-indigo-700" :
                              proj.status === ProjectStatus.Completed ? "bg-teal-100 text-teal-700" :
                              "bg-slate-250 text-slate-700"
                            }`}>
                              {proj.status}
                            </span>
                            
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteProject(proj.id);
                              }}
                              className={`p-1.5 rounded-lg hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer ${
                                isSelected ? "text-slate-400 hover:bg-slate-800" : "text-slate-400"
                              }`}
                              title="Delete Submission"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT: DETAILED PANEL DISCOVERY INSIGHTS (7 Cols on Large screen) */}
            <div className="lg:col-span-7">
              {selectedProject ? (
                <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden animate-fade-in" id="project-detail-panel">
                  
                  {/* Detail Panel Toolbar */}
                  <div className="bg-slate-50 border-b border-slate-200 px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-mono font-bold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-md border border-indigo-100">ID: {selectedProject.id}</span>
                      <h3 className="text-xl font-bold text-slate-950 font-display mt-2.5 truncate max-w-sm tracking-tight">{selectedProject.projectTitle}</h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={downloadJson}
                        className="p-2.5 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 rounded-xl border border-slate-200 transition cursor-pointer shadow-sm"
                        title="Export JSON"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => window.print()}
                        className="p-2.5 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 rounded-xl border border-slate-200 transition cursor-pointer shadow-sm"
                        title="Print Form"
                      >
                        <Printer className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Dual Mode Tab Selector: (Profile vs Gemini AI specifications) */}
                  <div className="border-b border-slate-200 flex text-sm bg-slate-50/50 p-1">
                    <button
                      onClick={() => setActiveDetailTab("profile")}
                      className={`flex-1 py-3 text-center font-bold rounded-xl transition cursor-pointer text-xs ${
                        activeDetailTab === "profile" 
                          ? "bg-white text-slate-950 shadow-sm border border-slate-200/60" 
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      Client Response Sheet
                    </button>
                    <button
                      onClick={() => {
                        if (selectedProject.aiAnalysis) {
                          setActiveDetailTab("ai");
                        } else {
                          triggerAiAnalysis();
                        }
                      }}
                      className={`flex-1 py-3 text-center font-bold rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 text-xs ${
                        activeDetailTab === "ai" 
                          ? "bg-indigo-600 text-white shadow-sm shadow-indigo-100" 
                          : "text-indigo-600 hover:bg-indigo-50/30"
                      }`}
                    >
                      <Sparkles className="w-4 h-4" />
                      AI Technical spec {selectedProject.aiAnalysis ? "✓" : ""}
                    </button>
                  </div>

                  {/* DETAILS BODY AREA */}
                  <div className="p-6 md:p-8 space-y-8 max-h-[560px] overflow-y-auto">
                    
                    {/* CASE A: CLIENT SUBMITTED RESPONSE PROFILE */}
                    {activeDetailTab === "profile" && (
                      <div className="space-y-8 animate-fade-in" id="client-response-profile-tab">
                        
                        {/* Section 1: Client & Business profile */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-3.5 bg-slate-50 p-5 rounded-2xl border border-slate-200">
                            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 border-b border-slate-100 pb-1.5">Client Information</h4>
                            <div className="space-y-2 text-xs text-slate-600">
                              <p><strong className="text-slate-900 font-semibold">Name:</strong> {selectedProject.clientInfo.name}</p>
                              <p><strong className="text-slate-900 font-semibold">Email:</strong> {selectedProject.clientInfo.email}</p>
                              <p><strong className="text-slate-900 font-semibold">Phone:</strong> {selectedProject.clientInfo.phone || "N/A"}</p>
                              <p><strong className="text-slate-900 font-semibold">Company:</strong> {selectedProject.clientInfo.company}</p>
                            </div>
                          </div>

                          <div className="space-y-3.5 bg-slate-50 p-5 rounded-2xl border border-slate-200">
                            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 border-b border-slate-100 pb-1.5">Business Context</h4>
                            <div className="space-y-2 text-xs text-slate-600">
                              <p><strong className="text-slate-900 font-semibold">Legal Name:</strong> {selectedProject.businessInfo.businessName}</p>
                              <p><strong className="text-slate-900 font-semibold">Sector:</strong> {selectedProject.businessInfo.industry}</p>
                              <p><strong className="text-slate-900 font-semibold">Website:</strong> {selectedProject.businessInfo.website ? <a href={selectedProject.businessInfo.website} target="_blank" rel="noreferrer" className="text-indigo-600 underline hover:text-indigo-800 inline-flex items-center gap-0.5">{selectedProject.businessInfo.website} <ExternalLink className="w-3 h-3" /></a> : "N/A"}</p>
                              <p><strong className="text-slate-900 font-semibold">Employees:</strong> {selectedProject.businessInfo.employeeCount || "N/A"}</p>
                            </div>
                          </div>
                        </div>

                        {/* Section 2: General Description & Workflows */}
                        <div className="space-y-4">
                          <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 border-b border-slate-150 pb-2">Project Overview</h4>
                          <div className="space-y-5 text-xs leading-relaxed text-slate-700">
                            <div>
                              <strong className="block text-slate-950 font-bold mb-1.5">Core Description:</strong>
                              <p className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-slate-600 whitespace-pre-wrap">{selectedProject.projectDescription}</p>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <strong className="block text-slate-950 font-bold mb-1.5">Current Problems:</strong>
                                <p className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-slate-600 whitespace-pre-wrap">{selectedProject.currentProblems || "Not specified."}</p>
                              </div>
                              <div>
                                <strong className="block text-slate-950 font-bold mb-1.5">Current Manual Workflow:</strong>
                                <p className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-slate-600 whitespace-pre-wrap">{selectedProject.currentWorkflow || "Not specified."}</p>
                              </div>
                            </div>
                            <div>
                              <strong className="block text-slate-950 font-bold mb-1.5">Target Goals / Success Metrics:</strong>
                              <p className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-slate-600">{selectedProject.goals || "Not specified."}</p>
                            </div>
                          </div>
                        </div>

                        {/* Section 3: Specialized Dynamic Answers */}
                        <div className="space-y-4">
                          <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 border-b border-slate-150 pb-2">Sector Specifications ({selectedProject.projectCategory})</h4>
                          {selectedProject.dynamicAnswers.length > 0 ? (
                            <div className="grid grid-cols-1 gap-4">
                              {selectedProject.dynamicAnswers.map((ans, i) => (
                                <div key={i} className="bg-indigo-50/20 border border-indigo-100 p-5 rounded-2xl text-xs">
                                  <span className="font-bold text-indigo-950 block mb-1.5">{ans.questionLabel}</span>
                                  <p className="text-slate-600 whitespace-pre-wrap leading-relaxed">{ans.answer || "N/A"}</p>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-slate-400 text-xs italic">No dynamic criteria specified.</p>
                          )}
                        </div>

                        {/* Section 4: Budget, Timeline, Aesthetics */}
                        <div className="space-y-4">
                          <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 border-b border-slate-150 pb-2">Parameters & Aesthetics</h4>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-slate-600">
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Budget Target</span>
                              <p className="font-extrabold text-indigo-700 text-base mt-1">{selectedProject.budgetRange}</p>
                            </div>
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Target Delivery</span>
                              <p className="font-bold text-slate-900 text-base mt-1">{selectedProject.timelinePreference}</p>
                            </div>
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Visual Style</span>
                              <p className="font-bold text-slate-900 text-base mt-1 truncate">{selectedProject.designPreferences.styleVibe || "Modern"}</p>
                            </div>
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-center justify-between">
                              <div>
                                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Theme Color</span>
                                <p className="font-mono text-xs font-bold text-slate-900 mt-1">{selectedProject.designPreferences.themeColor || "Slate"}</p>
                              </div>
                              <div 
                                className="w-6 h-6 rounded-lg border border-slate-300 shadow-inner flex-shrink-0" 
                                style={{ backgroundColor: selectedProject.designPreferences.themeColor || "#0f172a" }}
                              />
                            </div>
                          </div>

                          {selectedProject.designPreferences.referenceUrls && (
                            <div className="text-xs">
                              <strong className="text-slate-800">Client Reference URLs:</strong>
                              <p className="text-indigo-600 mt-1.5 truncate font-semibold">{selectedProject.designPreferences.referenceUrls}</p>
                            </div>
                          )}
                        </div>

                        {/* Section 5: Files & Attachments */}
                        {selectedProject.attachments.length > 0 && (
                          <div className="space-y-3">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-1.5">Inbound Assets</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {selectedProject.attachments.map((file, idx) => (
                                <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs">
                                  <div className="truncate pr-2 flex items-center gap-2">
                                    <FileText className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                                    <span className="truncate font-semibold text-slate-700">{file.name}</span>
                                  </div>
                                  {file.base64 ? (
                                    <a
                                      href={file.base64}
                                      download={file.name}
                                      className="text-[10px] bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-bold px-2 py-1 rounded cursor-pointer"
                                    >
                                      Download
                                    </a>
                                  ) : (
                                    <span className="text-[10px] text-slate-400">Ready</span>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* CASE B: GEMINI AI REQUIREMENTS ANALYSIS SPECS */}
                    {activeDetailTab === "ai" && (
                      <div className="space-y-6 animate-fade-in" id="ai-specifications-tab">
                        {aiAnalyzing ? (
                          <div className="text-center py-20 space-y-4">
                            <Loader2 className="w-10 h-10 animate-spin text-indigo-600 mx-auto" />
                            <div className="space-y-1">
                              <h4 className="text-sm font-bold text-slate-800 font-display">Executing Gemini requirement analytics...</h4>
                              <p className="text-xs text-slate-400 max-w-sm mx-auto">Gemini is structuring relational schemas, phased deployment roadmaps, complete PRD templates, and custom code prompt presets.</p>
                            </div>
                          </div>
                        ) : aiError ? (
                          <div className="p-6 bg-rose-50 border border-rose-100 rounded-2xl text-rose-700 space-y-3">
                            <div className="flex items-center gap-2">
                              <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-500" />
                              <h4 className="font-bold text-sm">AI Analysis Error</h4>
                            </div>
                            <p className="text-xs leading-relaxed">{aiError}</p>
                            <button
                              onClick={triggerAiAnalysis}
                              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold cursor-pointer transition"
                            >
                              Retry Requirements Evaluation
                            </button>
                          </div>
                        ) : selectedProject.aiAnalysis ? (
                          <div className="space-y-6 animate-fade-in">
                            {/* AI Header */}
                            <div className="flex items-center justify-between bg-indigo-50 border border-indigo-100/50 p-4 rounded-2xl">
                              <div className="flex items-center gap-2.5">
                                <Sparkles className="w-5 h-5 text-indigo-600" />
                                <div>
                                  <h4 className="text-xs font-extrabold text-indigo-950 uppercase tracking-wider">Requirements Specifications AI Sheet</h4>
                                  <p className="text-[10px] text-indigo-500">Generated successfully using Google Gemini 3.5 Flash</p>
                                </div>
                              </div>
                              <button
                                onClick={triggerAiAnalysis}
                                className="text-[10px] bg-white hover:bg-slate-50 border border-indigo-200 px-2.5 py-1 text-indigo-700 font-bold rounded-lg cursor-pointer transition flex items-center gap-1"
                              >
                                <RefreshCw className="w-3 h-3" />
                                Re-analyze
                              </button>
                            </div>

                            {/* Horizontal AI Sub-tabs selector */}
                            <div className="flex flex-wrap gap-1.5 border-b border-slate-100 pb-3 text-xs">
                              {[
                                { key: "summary", label: "Analysis" },
                                { key: "features", label: "Scope / Features" },
                                { key: "schema", label: "DB Schema" },
                                { key: "roadmap", label: "Roadmap" },
                                { key: "prd", label: "PRD Draft" },
                                { key: "prompts", label: "IDE Prompts" }
                              ].map((tab) => (
                                <button
                                  key={tab.key}
                                  onClick={() => setActiveAiTab(tab.key as any)}
                                  className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                                    activeAiTab === tab.key 
                                      ? "bg-indigo-600 text-white shadow-sm" 
                                      : "bg-slate-100 hover:bg-slate-200/70 text-slate-600"
                                  }`}
                                >
                                  {tab.label}
                                </button>
                              ))}
                            </div>

                            {/* AI SUB-TAB CONTENT RENDERERS */}
                            <div className="bg-slate-50/50 p-5 border border-slate-100 rounded-2xl min-h-[300px]">
                              
                              {/* 1. Summary tab */}
                              {activeAiTab === "summary" && (
                                <div className="space-y-5 animate-fade-in text-xs text-slate-700 leading-relaxed">
                                  <div>
                                    <h5 className="font-extrabold text-slate-900 border-l-4 border-l-indigo-600 pl-2 mb-2">BUSINESS SUMMARY</h5>
                                    <p className="bg-white p-3.5 rounded-xl border border-slate-100 text-slate-600 font-sans leading-relaxed whitespace-pre-wrap">{selectedProject.aiAnalysis.businessSummary}</p>
                                  </div>
                                  <div>
                                    <h5 className="font-extrabold text-slate-900 border-l-4 border-l-indigo-600 pl-2 mb-2">CRITICAL PROBLEM ANALYSIS</h5>
                                    <p className="bg-white p-3.5 rounded-xl border border-slate-100 text-slate-600 font-sans leading-relaxed whitespace-pre-wrap">{selectedProject.aiAnalysis.problemSummary}</p>
                                  </div>
                                </div>
                              )}

                              {/* 2. Scope Features Tab */}
                              {activeAiTab === "features" && (
                                <div className="space-y-5 animate-fade-in text-xs">
                                  <div>
                                    <h5 className="font-extrabold text-slate-900 border-l-4 border-l-indigo-600 pl-2 mb-3">SUGGESTED HIGH-LEVEL FEATURES</h5>
                                    <ul className="grid grid-cols-1 gap-2">
                                      {selectedProject.aiAnalysis.suggestedFeatures.map((f, i) => (
                                        <li key={i} className="flex items-start gap-2 bg-white p-3 rounded-xl border border-slate-100">
                                          <span className="flex-shrink-0 w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold font-mono text-[10px]">✓</span>
                                          <span className="text-slate-600 font-medium leading-normal">{f}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                  <div>
                                    <h5 className="font-extrabold text-slate-900 border-l-4 border-l-indigo-600 pl-2 mb-3">CORE SYSTEM BACKEND MODULES</h5>
                                    <ul className="grid grid-cols-1 gap-2">
                                      {selectedProject.aiAnalysis.suggestedModules.map((m, i) => (
                                        <li key={i} className="flex items-start gap-2 bg-white p-3 rounded-xl border border-slate-100">
                                          <span className="flex-shrink-0 w-5 h-5 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold font-mono text-[10px]">{i+1}</span>
                                          <span className="text-slate-600 font-medium leading-normal">{m}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                </div>
                              )}

                              {/* 3. DB Schema Tab */}
                              {activeAiTab === "schema" && (
                                <div className="space-y-4 animate-fade-in text-xs">
                                  <div className="flex items-center justify-between">
                                    <h5 className="font-extrabold text-slate-900 border-l-4 border-l-indigo-600 pl-2">RELATIONAL SQL LAYOUT PROPOSAL</h5>
                                    <button
                                      onClick={() => triggerCopy(selectedProject.aiAnalysis!.databaseDesign, "db")}
                                      className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-600 hover:text-indigo-800"
                                    >
                                      <Copy className="w-3 h-3" />
                                      {copiedKey === "db" ? "Copied!" : "Copy SQL"}
                                    </button>
                                  </div>
                                  <pre className="p-4 bg-slate-900 text-slate-300 rounded-2xl font-mono text-[11px] overflow-x-auto leading-relaxed whitespace-pre-wrap max-h-96">
                                    {selectedProject.aiAnalysis.databaseDesign}
                                  </pre>
                                </div>
                              )}

                              {/* 4. Technical roadmap Tab */}
                              {activeAiTab === "roadmap" && (
                                <div className="space-y-4 animate-fade-in text-xs">
                                  <h5 className="font-extrabold text-slate-900 border-l-4 border-l-indigo-600 pl-2">STEP-BY-STEP DEVELOPMENT PHASES</h5>
                                  <div className="bg-white p-4 rounded-2xl border border-slate-100 text-slate-600 font-sans leading-relaxed whitespace-pre-wrap max-h-96 overflow-y-auto">
                                    {selectedProject.aiAnalysis.developmentRoadmap}
                                  </div>
                                </div>
                              )}

                              {/* 5. PRD Draft Tab */}
                              {activeAiTab === "prd" && (
                                <div className="space-y-4 animate-fade-in text-xs">
                                  <div className="flex items-center justify-between">
                                    <h5 className="font-extrabold text-slate-900 border-l-4 border-l-indigo-600 pl-2">PRODUCT REQUIREMENT DOCUMENT (PRD)</h5>
                                    <button
                                      onClick={() => triggerCopy(selectedProject.aiAnalysis!.prdDraft, "prd")}
                                      className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-600 hover:text-indigo-800"
                                    >
                                      <Copy className="w-3 h-3" />
                                      {copiedKey === "prd" ? "Copied!" : "Copy PRD Markdown"}
                                    </button>
                                  </div>
                                  <div className="bg-white p-5 rounded-2xl border border-slate-100 text-slate-600 font-sans leading-relaxed whitespace-pre-wrap max-h-96 overflow-y-auto">
                                    {selectedProject.aiAnalysis.prdDraft}
                                  </div>
                                </div>
                              )}

                              {/* 6. Prompts Tab (IDE Integration shortcuts) */}
                              {activeAiTab === "prompts" && (
                                <div className="space-y-6 animate-fade-in text-xs">
                                  <div className="bg-indigo-50 border border-indigo-100/50 p-3.5 rounded-xl">
                                    <p className="text-[11px] text-indigo-950 font-medium leading-relaxed">
                                      <strong>Prompt Presets:</strong> Copy these optimized prompts directly into your IDE agents (like Claude Code or Cursor) to start building this exact project instantly with pre-engineered criteria!
                                    </p>
                                  </div>

                                  {/* Claude Code Prompt Box */}
                                  <div className="space-y-2 bg-white p-4 rounded-xl border border-slate-100">
                                    <div className="flex items-center justify-between">
                                      <span className="font-extrabold text-slate-800 uppercase tracking-wider text-[10px]">Claude Code Prompt Preset</span>
                                      <button
                                        onClick={() => triggerCopy(selectedProject.aiAnalysis!.claudePrompt, "claude")}
                                        className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                                      >
                                        <Copy className="w-3.5 h-3.5" />
                                        {copiedKey === "claude" ? "Copied!" : "Copy System Prompt"}
                                      </button>
                                    </div>
                                    <pre className="p-3 bg-slate-950 text-slate-300 font-mono text-[10px] rounded-lg overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-40">
                                      {selectedProject.aiAnalysis.claudePrompt}
                                    </pre>
                                  </div>

                                  {/* Cursor Rules Prompt Box */}
                                  <div className="space-y-2 bg-white p-4 rounded-xl border border-slate-100">
                                    <div className="flex items-center justify-between">
                                      <span className="font-extrabold text-slate-800 uppercase tracking-wider text-[10px]">Cursor System Rules Prompt</span>
                                      <button
                                        onClick={() => triggerCopy(selectedProject.aiAnalysis!.cursorPrompt, "cursor")}
                                        className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                                      >
                                        <Copy className="w-3.5 h-3.5" />
                                        {copiedKey === "cursor" ? "Copied!" : "Copy System Prompt"}
                                      </button>
                                    </div>
                                    <pre className="p-3 bg-slate-950 text-slate-300 font-mono text-[10px] rounded-lg overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-40">
                                      {selectedProject.aiAnalysis.cursorPrompt}
                                    </pre>
                                  </div>

                                  {/* Emergent Guidelines Prompt Box */}
                                  <div className="space-y-2 bg-white p-4 rounded-xl border border-slate-100">
                                    <div className="flex items-center justify-between">
                                      <span className="font-extrabold text-slate-800 uppercase tracking-wider text-[10px]">Emergent Security / API Guidelines Prompt</span>
                                      <button
                                        onClick={() => triggerCopy(selectedProject.aiAnalysis!.emergentPrompt, "emergent")}
                                        className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                                      >
                                        <Copy className="w-3.5 h-3.5" />
                                        {copiedKey === "emergent" ? "Copied!" : "Copy System Prompt"}
                                      </button>
                                    </div>
                                    <pre className="p-3 bg-slate-950 text-slate-300 font-mono text-[10px] rounded-lg overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-40">
                                      {selectedProject.aiAnalysis.emergentPrompt}
                                    </pre>
                                  </div>
                                </div>
                              )}

                            </div>
                          </div>
                        ) : (
                          /* Initial Call to Action to trigger Gemini Analysis */
                          <div className="text-center py-20 border-2 border-dashed border-indigo-100 bg-indigo-50/20 rounded-3xl space-y-5">
                            <Sparkles className="w-10 h-10 text-indigo-600 mx-auto" />
                            <div className="space-y-2 max-w-sm mx-auto">
                              <h4 className="font-bold text-sm text-slate-800">Generate AI Technical Blueprint</h4>
                              <p className="text-slate-500 text-xs leading-relaxed">Let Google Gemini analyze client answers and instantly construct database schemas, development roadmaps, full Markdown PRD drafts, and IDE Prompt sets.</p>
                            </div>
                            <button
                              onClick={triggerAiAnalysis}
                              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-md shadow-indigo-100 cursor-pointer transition flex items-center gap-1.5 mx-auto"
                            >
                              <Sparkles className="w-4 h-4" />
                              Analyze with Gemini AI
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                  </div>

                  {/* BOTTOM: ADMIN ACTION BAR (DEVELOPER NOTES & PROJECT STATUS DROPDOWN) */}
                  <div className="bg-slate-50 border-t border-slate-100 px-6 py-5 space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Private Administration & Status Control</h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      {/* Status Dropdown selector */}
                      <div className="md:col-span-4">
                        <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Set Project Pipeline Status</label>
                        <select
                          value={tempStatus}
                          onChange={(e) => setTempStatus(e.target.value as ProjectStatus)}
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none text-xs font-semibold text-slate-700"
                        >
                          {Object.values(ProjectStatus).map(st => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </div>

                      {/* Developer private Notes textbox */}
                      <div className="md:col-span-6">
                        <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Developer Private Notes (Internal Only)</label>
                        <input
                          type="text"
                          placeholder="Write private notes..."
                          value={tempNotes}
                          onChange={(e) => setTempNotes(e.target.value)}
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none text-xs text-slate-700"
                        />
                      </div>

                      {/* Save Status & Notes button */}
                      <div className="md:col-span-2 pt-4 md:pt-0">
                        <button
                          onClick={handleSaveDetails}
                          disabled={updatingProject}
                          className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer disabled:bg-slate-200 transition shadow-sm"
                        >
                          {updatingProject ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <>
                              <Save className="w-3.5 h-3.5" />
                              Save
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {showNotification && (
                      <div className="p-2 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-700 text-[10px] font-semibold text-center animate-fade-in flex items-center justify-center gap-1.5">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        <span>{showNotification}</span>
                      </div>
                    )}
                  </div>

                </div>
              ) : (
                /* Empty state */
                <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl p-24 text-center space-y-4">
                  <Briefcase className="w-12 h-12 text-slate-300 mx-auto" />
                  <div className="space-y-1">
                    <h3 className="text-md font-bold text-slate-800 font-display">No Project Selected</h3>
                    <p className="text-slate-400 text-xs max-w-xs mx-auto">Select any client onboarding submission from the left panel to review requirements, update tracking milestones, and trigger Gemini AI analysis.</p>
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* 3. DATABASE BACKUP & DISASTER RECOVERY DRAWER / MODAL */}
      {showBackupPanel && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in" id="backup-recovery-modal">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col shadow-2xl">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-sm shadow-indigo-100">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-950 font-display leading-tight">Database Backup & Recovery</h3>
                  <p className="text-slate-500 text-xs mt-0.5">Maintain system snapshots and restore database points instantly.</p>
                </div>
              </div>
              <button
                onClick={() => setShowBackupPanel(false)}
                className="p-2 hover:bg-slate-100 text-slate-400 hover:text-slate-700 rounded-xl transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              
              {/* Core quick actions block */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Manual snapshot block */}
                <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-3">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">Create Fresh Snapshot</h4>
                  <p className="text-slate-500 text-[11px] leading-relaxed">Save the current database state as an immutable manual snapshot on the server storage.</p>
                  <button
                    onClick={handleCreateBackup}
                    disabled={creatingBackup}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer shadow-sm disabled:opacity-50"
                  >
                    {creatingBackup ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5" />
                        Create Server Backup
                      </>
                    )}
                  </button>
                </div>

                {/* Local Import & Export block */}
                <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-3">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">Local Export & Restore</h4>
                  <p className="text-slate-500 text-[11px] leading-relaxed">Download current database directly to your PC, or upload a JSON database backup file to restore.</p>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={handleDownloadFullDbBackup}
                      className="flex-1 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-slate-500" />
                      Download DB
                    </button>
                    
                    <label className="flex-1 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer text-center">
                      <FileText className="w-3.5 h-3.5 text-slate-500" />
                      <span>Upload JSON</span>
                      <input
                        type="file"
                        accept=".json"
                        onChange={handleUploadBackup}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Backups List Table Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">Available Backup Restore Points</h4>
                  <span className="text-[10px] font-semibold text-slate-400">{backups.length} points logged</span>
                </div>

                {loadingBackups ? (
                  <div className="text-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-indigo-500 mx-auto mb-2" />
                    <p className="text-slate-400 text-xs">Fetching backups from server storage...</p>
                  </div>
                ) : backups.length === 0 ? (
                  <div className="text-center py-12 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                    <p className="text-slate-400 text-xs font-semibold">No backups available yet.</p>
                    <p className="text-slate-400 text-[10px] mt-1">Submit or edit dynamic forms to automatically populate backup logs.</p>
                  </div>
                ) : (
                  <div className="border border-slate-200 rounded-2xl overflow-hidden max-h-[300px] overflow-y-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold text-[10px] uppercase">
                          <th className="p-3">Backup File Details</th>
                          <th className="p-3">Origin</th>
                          <th className="p-3">Size</th>
                          <th className="p-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {backups.map((bk) => (
                          <tr key={bk.filename} className="hover:bg-slate-50/70 transition-colors">
                            <td className="p-3 space-y-0.5">
                              <p className="font-mono font-semibold text-slate-800 text-[11px] truncate max-w-[200px]" title={bk.filename}>
                                {bk.filename}
                              </p>
                              <p className="text-[10px] text-slate-400 font-medium">
                                {new Date(bk.createdAt).toLocaleString("en-IN")}
                              </p>
                            </td>
                            <td className="p-3">
                              <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                                bk.label === "manual" ? "bg-amber-100 text-amber-700" :
                                bk.label === "prerestore" ? "bg-rose-100 text-rose-700" :
                                bk.label === "preupload" ? "bg-purple-100 text-purple-700" :
                                "bg-blue-100 text-blue-700"
                              }`}>
                                {bk.label}
                              </span>
                            </td>
                            <td className="p-3 font-mono text-[11px] text-slate-500">
                              {(bk.size / 1024).toFixed(1)} KB
                            </td>
                            <td className="p-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => handleRestoreBackup(bk.filename)}
                                  disabled={restoringBackup !== null}
                                  className="px-2 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-[10px] rounded-lg cursor-pointer transition shadow-sm"
                                  title="Restore this point"
                                >
                                  {restoringBackup === bk.filename ? "Restoring..." : "Restore"}
                                </button>
                                <a
                                  href={`/api/backups/${encodeURIComponent(bk.filename)}/download`}
                                  className="p-1.5 bg-white border border-slate-250 hover:bg-slate-50 text-slate-500 hover:text-slate-800 rounded-lg cursor-pointer transition flex items-center justify-center"
                                  title="Download File"
                                  download
                                >
                                  <Download className="w-3.5 h-3.5" />
                                </a>
                                <button
                                  onClick={() => handleDeleteBackup(bk.filename)}
                                  className="p-1.5 bg-white border border-slate-250 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 rounded-lg cursor-pointer transition text-slate-400"
                                  title="Delete snapshot"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button
                onClick={() => setShowBackupPanel(false)}
                className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer hover:bg-slate-50 transition"
              >
                Close Backups
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
