import React, { useState, useRef } from "react";
import { 
  ArrowLeft, ArrowRight, Check, Upload, FileText, Image, Briefcase, 
  User, DollarSign, Calendar, Eye, HelpCircle, AlertCircle, Info 
} from "lucide-react";
import { 
  ProjectCategory, ClientInfo, BusinessInfo, DynamicAnswer, 
  AttachmentFile, DYNAMIC_QUESTIONS 
} from "../types";

interface SmartFormProps {
  onBack: () => void;
  onNavigateToTracking: (trackingId: string) => void;
}

export default function SmartForm({ onBack, onNavigateToTracking }: SmartFormProps) {
  const [step, setStep] = useState<number>(1);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<any>(null);

  // Form State
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [companyName, setCompanyName] = useState("");

  const [businessName, setBusinessName] = useState("");
  const [industry, setIndustry] = useState("");
  const [website, setWebsite] = useState("");
  const [employeeCount, setEmployeeCount] = useState("");

  const [projectTitle, setProjectTitle] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [currentProblems, setCurrentProblems] = useState("");
  const [currentWorkflow, setCurrentWorkflow] = useState("");
  const [goals, setGoals] = useState("");

  const [projectCategory, setProjectCategory] = useState<ProjectCategory>(ProjectCategory.Web);
  // Keep track of answers for all questions
  const [customAnswers, setCustomAnswers] = useState<Record<string, string>>({});

  const [themeColor, setThemeColor] = useState("#4f46e5");
  const [styleVibe, setStyleVibe] = useState("Minimalist & Clean");
  const [referenceUrls, setReferenceUrls] = useState("");

  const [budgetRange, setBudgetRange] = useState("$5k-$15k");
  const [timelinePreference, setTimelinePreference] = useState("1-3 months");
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [attachments, setAttachments] = useState<AttachmentFile[]>([]);

  // Drag & drop state
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Validate active step
  const canGoNext = () => {
    if (step === 1) {
      return clientName.trim() !== "" && clientEmail.trim() !== "" && companyName.trim() !== "";
    }
    if (step === 2) {
      return projectTitle.trim() !== "" && projectDescription.trim() !== "";
    }
    if (step === 3) {
      // Check required dynamic questions
      const questions = DYNAMIC_QUESTIONS[projectCategory] || [];
      const requiredUnanswered = questions.some(q => q.required && !customAnswers[q.id]);
      return !requiredUnanswered;
    }
    return true;
  };

  // Handle dynamic question input
  const handleDynamicChange = (questionId: string, value: string) => {
    setCustomAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  // Handle file uploads
  const handleFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    const newAttachments: AttachmentFile[] = [];
    
    Array.from(fileList).forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        setAttachments(prev => [
          ...prev,
          {
            name: file.name,
            size: file.size,
            type: file.type,
            base64: base64
          }
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  // Submit form payload
  const handleSubmit = async () => {
    if (!canGoNext()) return;
    setSubmitting(true);
    setSubmitError(null);

    // Build dynamicAnswers list
    const questions = DYNAMIC_QUESTIONS[projectCategory] || [];
    const dynamicAnswers: DynamicAnswer[] = questions.map(q => ({
      questionId: q.id,
      questionLabel: q.label,
      answer: customAnswers[q.id] || "N/A"
    }));

    const payload = {
      clientInfo: {
        name: clientName,
        email: clientEmail,
        phone: clientPhone,
        company: companyName
      },
      businessInfo: {
        businessName: businessName || companyName,
        industry: industry || "Technology",
        website: website,
        employeeCount: employeeCount
      },
      projectTitle,
      projectDescription,
      currentProblems,
      currentWorkflow,
      goals,
      projectCategory,
      dynamicAnswers,
      designPreferences: {
        themeColor,
        styleVibe,
        referenceUrls
      },
      budgetRange,
      timelinePreference,
      additionalNotes,
      attachments
    };

    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error("Failed to submit. Please try again.");
      }

      const result = await response.json();
      setSubmitSuccess(result);
      setStep(5); // Show success view
    } catch (err: any) {
      setSubmitError(err.message || "An unexpected error occurred during submission.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in" id="smart-form-container">
      {/* Header and Back navigation */}
      {step < 5 && (
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>
          
          <div className="text-right">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Onboarding Form</span>
            <p className="text-sm font-bold text-slate-700">Step {step} of 4</p>
          </div>
        </div>
      )}

      {/* Steps Visual Bar Indicator */}
      {step < 5 && (
        <div className="w-full bg-slate-100 h-1.5 rounded-full mb-10 overflow-hidden flex">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`flex-1 h-full transition-all duration-300 ${
                i <= step ? "bg-indigo-600" : "bg-slate-200"
              } ${i < step ? "border-r border-indigo-700/20" : ""}`}
            />
          ))}
        </div>
      )}

      {/* Main Content Pane */}
      <div className="bg-white border border-slate-200 rounded-3xl shadow-md p-8 md:p-12">
        
        {/* Step 1: Client & Business Information */}
        {step === 1 && (
          <div className="space-y-8 animate-fade-in" id="form-step-1">
            <div>
              <h2 className="text-3xl font-bold text-slate-950 font-display tracking-tight flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <User className="w-6 h-6" />
                </div>
                Who are we onboarding?
              </h2>
              <p className="text-slate-600 text-sm mt-3 ml-1">
                Let's start with your core details so we can assign an engineer to your account.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
              {/* Client Info */}
              <div className="space-y-6">
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 border-b border-slate-100 pb-2">Personal Contact</h3>
                
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Your Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="e.g. rahul@company.com"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="e.g. +91 98765 43210"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition text-sm"
                  />
                </div>
              </div>

              {/* Business Info */}
              <div className="space-y-5 border-t md:border-t-0 md:border-l border-slate-100 pt-6 md:pt-0 md:pl-6">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Business Details</h3>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Company Name / Business <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => {
                      setCompanyName(e.target.value);
                      if (!businessName) setBusinessName(e.target.value);
                    }}
                    placeholder="e.g. Sharma Tech Solutions"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Industry / Sector
                  </label>
                  <input
                    type="text"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    placeholder="e.g. FinTech, Real Estate, E-learning"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Website URL
                    </label>
                    <input
                      type="url"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Team Size
                    </label>
                    <select
                      value={employeeCount}
                      onChange={(e) => setEmployeeCount(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition text-sm"
                    >
                      <option value="">Select...</option>
                      <option value="1-10 employees">1-10 employees</option>
                      <option value="11-50 employees">11-50 employees</option>
                      <option value="51-200 employees">51-200 employees</option>
                      <option value="200+ employees">200+ employees</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: General Project Profile */}
        {step === 2 && (
          <div className="space-y-8 animate-fade-in" id="form-step-2">
            <div>
              <h2 className="text-3xl font-bold text-slate-950 font-display tracking-tight flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <Briefcase className="w-6 h-6" />
                </div>
                Tell us about the project
              </h2>
              <p className="text-slate-600 text-sm mt-3 ml-1">
                Help us understand the high-level goals and the actual problem we are solving.
              </p>
            </div>

            <div className="space-y-6 pt-2">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Project Title / Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  placeholder="e.g. AI-Powered CRM Portal, Hyperlocal Food Delivery App..."
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Project Description <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  value={projectDescription}
                  onChange={(e) => setProjectDescription(e.target.value)}
                  placeholder="Describe what the system should do. What are the core user flows? (Write as much as you'd like)"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition text-sm"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    What are the current problems?
                  </label>
                  <textarea
                    rows={3}
                    value={currentProblems}
                    onChange={(e) => setCurrentProblems(e.target.value)}
                    placeholder="e.g., Manual paper tracking takes 3 hours a day, high customer communication gaps..."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    What is your current workflow?
                  </label>
                  <textarea
                    rows={3}
                    value={currentWorkflow}
                    onChange={(e) => setCurrentWorkflow(e.target.value)}
                    placeholder="e.g., Customer texts on WhatsApp -> Staff inputs to Excel spreadsheet -> Generates invoice PDF..."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Core Success Goals & Metrics
                </label>
                <input
                  type="text"
                  value={goals}
                  onChange={(e) => setGoals(e.target.value)}
                  placeholder="e.g., Reduce booking time by 50%, support 1,000 active users simultaneously..."
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Project Category & Dynamic Questions Engine */}
        {step === 3 && (
          <div className="space-y-8 animate-fade-in" id="form-step-3">
            <div>
              <h2 className="text-3xl font-bold text-slate-950 font-display tracking-tight flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <Eye className="w-6 h-6" />
                </div>
                Dynamic Scope Customization
              </h2>
              <p className="text-slate-600 text-sm mt-3 ml-1">
                Select your project sector. The system loads specialized questions instantly to target your exact requirements.
              </p>
            </div>

            {/* Category Selector */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
              {Object.values(ProjectCategory).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setProjectCategory(cat);
                    // Clear previous dynamic answers to prevent mismatch
                    setCustomAnswers({});
                  }}
                  className={`px-5 py-4 rounded-xl border text-center font-semibold text-xs transition-all duration-150 cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                    projectCategory === cat
                      ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-100 scale-[1.02]"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:border-slate-300"
                  }`}
                >
                  <span className="font-bold block text-sm">{cat}</span>
                </button>
              ))}
            </div>

            {/* Dynamic Questions Rendering */}
            <div className="space-y-6 bg-slate-50/50 p-6 md:p-8 rounded-2xl border border-slate-200">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-3 mb-4 flex items-center gap-2">
                <Info className="w-4 h-4 text-indigo-500" />
                Specialized {projectCategory} Specifications
              </h3>

              {DYNAMIC_QUESTIONS[projectCategory]?.map((q) => (
                <div key={q.id} className="space-y-2 animate-fade-in">
                  <label className="block text-sm font-semibold text-slate-800">
                    {q.label} {q.required && <span className="text-rose-500">*</span>}
                  </label>

                  {q.type === "text" && (
                    <input
                      type="text"
                      required={q.required}
                      placeholder={q.placeholder}
                      value={customAnswers[q.id] || ""}
                      onChange={(e) => handleDynamicChange(q.id, e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition text-sm"
                    />
                  )}

                  {q.type === "textarea" && (
                    <textarea
                      rows={3}
                      required={q.required}
                      placeholder={q.placeholder}
                      value={customAnswers[q.id] || ""}
                      onChange={(e) => handleDynamicChange(q.id, e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition text-sm"
                    />
                  )}

                  {q.type === "select" && (
                    <select
                      required={q.required}
                      value={customAnswers[q.id] || ""}
                      onChange={(e) => handleDynamicChange(q.id, e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition text-sm cursor-pointer"
                    >
                      <option value="">Select option...</option>
                      {q.options?.map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  )}

                  {q.type === "checkbox-group" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                      {q.options?.map(opt => {
                        const currentSelections = customAnswers[q.id] ? customAnswers[q.id].split(", ") : [];
                        const isChecked = currentSelections.includes(opt);
                        
                        return (
                          <label key={opt} className={`inline-flex items-center gap-2.5 px-4 py-3 border rounded-xl text-xs font-medium cursor-pointer transition ${
                            isChecked 
                              ? "bg-indigo-50/50 border-indigo-200 text-indigo-950 font-semibold" 
                              : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                          }`}>
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={(e) => {
                                let updated: string[];
                                if (e.target.checked) {
                                  updated = [...currentSelections, opt];
                                } else {
                                  updated = currentSelections.filter(x => x !== opt);
                                }
                                handleDynamicChange(q.id, updated.join(", "));
                              }}
                              className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                            />
                            <span>{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Design, Budget, Timeline & File Ingestion */}
        {step === 4 && (
          <div className="space-y-8 animate-fade-in" id="form-step-4">
            <div>
              <h2 className="text-3xl font-bold text-slate-950 font-display tracking-tight flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <DollarSign className="w-6 h-6" />
                </div>
                Parameters, Aesthetics & Files
              </h2>
              <p className="text-slate-600 text-sm mt-3 ml-1">
                Final step. Fill out budget, visual style, and upload any reference docs (Excel lists, layouts, diagrams).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
              {/* Left Column: Budget / Timeline */}
              <div className="space-y-6">
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 border-b border-slate-100 pb-2">Budget & Timeline</h3>
                
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Approximate Budget Range
                  </label>
                  <select
                    value={budgetRange}
                    onChange={(e) => setBudgetRange(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition text-sm cursor-pointer"
                  >
                    <option value="<$5k">Under $5,000 USD</option>
                    <option value="$5k-$15k">$5,000 - $15,000 USD</option>
                    <option value="$15k-$50k">$15,000 - $50,000 USD</option>
                    <option value="$50k+">$50,000+ USD</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Target Timeline
                  </label>
                  <select
                    value={timelinePreference}
                    onChange={(e) => setTimelinePreference(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition text-sm cursor-pointer"
                  >
                    <option value="ASAP">As soon as possible (ASAP)</option>
                    <option value="<1 month">Under 1 Month</option>
                    <option value="1-3 months">1 to 3 Months</option>
                    <option value="3-6 months">3 to 6 Months</option>
                    <option value="Flexible">Flexible</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Visual Style / Brand Vibe
                  </label>
                  <select
                    value={styleVibe}
                    onChange={(e) => setStyleVibe(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition text-sm cursor-pointer"
                  >
                    <option value="Minimalist & Clean">Minimalist & Clean</option>
                    <option value="Corporate & Technical">Corporate & Technical</option>
                    <option value="Playful & Welcoming">Playful & Welcoming</option>
                    <option value="Dark & Cyberpunk font">Dark & Cyberpunk theme</option>
                    <option value="Bold & Colorful">Bold & Colorful</option>
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-4 items-center pt-2">
                  <label className="block text-sm font-semibold text-slate-700 col-span-2">
                    Visual Theme Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={themeColor}
                      onChange={(e) => setThemeColor(e.target.value)}
                      className="w-10 h-10 rounded-xl cursor-pointer border border-slate-200 bg-slate-50 p-1"
                    />
                    <span className="text-xs font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md">{themeColor}</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Reference & File Uploads */}
              <div className="space-y-6 border-t md:border-t-0 md:border-l border-slate-200 pt-6 md:pt-0 md:pl-8">
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 border-b border-slate-100 pb-2">Design References & Uploads</h3>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Reference URLs (comma separated)
                  </label>
                  <input
                    type="text"
                    value={referenceUrls}
                    onChange={(e) => setReferenceUrls(e.target.value)}
                    placeholder="e.g. competitor-site.com, dribbble.com/shot..."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition text-sm"
                  />
                </div>

                {/* File Upload Zone */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Upload Reference Assets (PDF, Excel, Images, ZIP)
                  </label>
                  
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-150 ${
                      isDragging 
                        ? "border-indigo-500 bg-indigo-50/50" 
                        : "border-slate-300 hover:bg-slate-50 hover:border-slate-400"
                    }`}
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      multiple
                      onChange={(e) => handleFiles(e.target.files)}
                      className="hidden"
                    />
                    <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="text-sm font-bold text-slate-800">Drag & drop files here</p>
                    <p className="text-xs text-slate-500 mt-1">or click to browse from folders</p>
                  </div>

                  {/* List Uploaded Files */}
                  {attachments.length > 0 && (
                    <div className="mt-4 space-y-2 max-h-36 overflow-y-auto">
                      {attachments.map((file, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl text-xs border border-slate-200 transition-all">
                          <div className="flex items-center gap-2 truncate pr-2">
                            {file.type.startsWith("image/") ? <Image className="w-4 h-4 text-emerald-600" /> : <FileText className="w-4 h-4 text-indigo-600" />}
                            <span className="truncate font-semibold text-slate-800">{file.name}</span>
                            <span className="text-slate-500 text-[10px] flex-shrink-0">({(file.size / 1024).toFixed(1)} KB)</span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeAttachment(idx);
                            }}
                            className="text-slate-400 hover:text-rose-600 font-bold px-2 py-0.5 rounded-md hover:bg-rose-50 cursor-pointer transition-colors"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Additional Notes
                  </label>
                  <textarea
                    rows={2}
                    value={additionalNotes}
                    onChange={(e) => setAdditionalNotes(e.target.value)}
                    placeholder="Anything else you want to tell the team?"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition text-sm"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Success Landing Screen */}
        {step === 5 && submitSuccess && (
          <div className="text-center py-8 space-y-6 animate-fade-in" id="form-success-step">
            <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-200 shadow-sm shadow-emerald-50">
              <Check className="w-10 h-10 stroke-[3]" />
            </div>

            <div className="space-y-3">
              <h2 className="text-4xl font-bold text-slate-950 font-display tracking-tight">Discovery Submitted!</h2>
              <p className="text-slate-600 text-sm max-w-lg mx-auto leading-relaxed">
                Thank you, <span className="font-semibold text-slate-800">{submitSuccess.clientInfo?.name}</span>. Your requirements have been safely locked. The development team has been notified.
              </p>
            </div>

            {/* Tracking ID visual display card */}
            <div className="bg-indigo-50/50 border border-indigo-150 rounded-2xl p-6 max-w-md mx-auto shadow-sm">
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 block mb-2">Your Project Tracking ID</span>
              <div className="flex items-center justify-center gap-2">
                <span className="font-mono text-3xl font-extrabold text-indigo-950 select-all tracking-tight">{submitSuccess.id}</span>
              </div>
              <p className="text-xs text-slate-500 mt-3 leading-relaxed">
                Save this key. You can use it below to check review status and development milestones real-time.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
              <button
                onClick={() => onNavigateToTracking(submitSuccess.id)}
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-100 cursor-pointer transition text-sm"
              >
                Track Project Status Now
              </button>
              <button
                onClick={onBack}
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 font-semibold rounded-xl shadow-sm cursor-pointer transition text-sm"
              >
                Back to Homepage
              </button>
            </div>
          </div>
        )}

        {/* Error state */}
        {submitError && (
          <div className="mt-6 p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Form Controls / Buttons */}
        {step < 5 && (
          <div className="flex items-center justify-between border-t border-slate-200 pt-8 mt-12">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(prev => prev - 1)}
                className="inline-flex items-center gap-2 px-5 py-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-semibold text-sm transition cursor-pointer shadow-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous Step
              </button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <button
                type="button"
                disabled={!canGoNext()}
                onClick={() => setStep(prev => prev + 1)}
                className={`inline-flex items-center gap-2 px-7 py-3 font-bold text-sm rounded-xl transition shadow-md cursor-pointer ${
                  canGoNext()
                    ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-100"
                    : "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
                }`}
              >
                Next Step
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting || !canGoNext()}
                onClick={handleSubmit}
                className={`inline-flex items-center gap-2 px-7 py-3 font-bold text-sm rounded-xl transition shadow-lg cursor-pointer ${
                  submitting
                    ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                    : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-100"
                }`}
              >
                {submitting ? "Submitting Discovery..." : "Submit Discovery Form"}
                <Check className="w-4 h-4 stroke-[3]" />
              </button>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
