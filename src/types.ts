export enum ProjectStatus {
  New = "New",
  Reviewing = "Reviewing",
  Waiting = "Waiting",
  Approved = "Approved",
  Development = "Development",
  Completed = "Completed",
  Cancelled = "Cancelled"
}

export enum ProjectCategory {
  Web = "Web",
  Mobile = "Mobile",
  Enterprise = "Enterprise",
  SectorSpecific = "Sector-specific",
  AutomationAI = "Automation/AI",
  Other = "Other"
}

export interface ClientInfo {
  name: string;
  email: string;
  phone: string;
  company: string;
}

export interface BusinessInfo {
  businessName: string;
  industry: string;
  website?: string;
  employeeCount?: string;
}

export interface DynamicAnswer {
  questionId: string;
  questionLabel: string;
  answer: string;
}

export interface AttachmentFile {
  name: string;
  size: number;
  type: string;
  base64?: string;
}

export interface ProjectDiscovery {
  id: string;
  submissionDate: string;
  status: ProjectStatus;
  
  // 1. Client Information
  clientInfo: ClientInfo;
  
  // 2. Business Information
  businessInfo: BusinessInfo;
  
  // 3-6. General Project Info
  projectTitle: string;
  projectDescription: string;
  currentProblems: string;
  currentWorkflow: string;
  goals: string;
  
  // 7. Project Type & 8-12. Dynamic Questions Answers
  projectCategory: ProjectCategory;
  dynamicAnswers: DynamicAnswer[];
  
  // 13. Design Preferences
  designPreferences: {
    themeColor?: string;
    styleVibe?: string; // e.g. Minimal, Playful, Corporate, Dark/Cyberpunk
    referenceUrls?: string;
  };
  
  // 14. Budget
  budgetRange: string; // e.g., <$5k, $5k-$15k, $15k-$50k, $50k+
  
  // 15. Timeline
  timelinePreference: string; // e.g., ASAP, <1 month, 1-3 months, 3-6 months
  
  // 16. File Upload / Attachments
  attachments: AttachmentFile[];
  
  // 17. Additional Notes
  additionalNotes?: string;
  
  // 18. Admin/Developer Specific Fields
  developerNotes?: string;
  aiAnalysis?: AIAnalysis;
}

export interface AIAnalysis {
  businessSummary: string;
  problemSummary: string;
  suggestedFeatures: string[];
  suggestedModules: string[];
  databaseDesign: string; // Markdown layout of tables/fields
  developmentRoadmap: string; // Step-by-step
  prdDraft: string; // Full Markdown PRD
  claudePrompt: string; // Code generation prompt
  cursorPrompt: string; // Cursor system/rules prompt
  emergentPrompt: string; // Direct system instruction prompt
  generatedAt: string;
}

export interface DynamicQuestion {
  id: string;
  label: string;
  type: "text" | "textarea" | "select" | "checkbox-group";
  options?: string[];
  placeholder?: string;
  required?: boolean;
}

export const DYNAMIC_QUESTIONS: Record<ProjectCategory, DynamicQuestion[]> = {
  [ProjectCategory.Web]: [
    {
      id: "web_type",
      label: "What kind of web project are you building?",
      type: "select",
      options: ["Corporate Website", "SaaS Platform", "E-commerce Store", "Developer API", "Custom Dashboard", "Other"],
      required: true
    },
    {
      id: "web_domain",
      label: "Do you already own a domain and hosting? If yes, please specify where.",
      type: "text",
      placeholder: "e.g., Godaddy, Namecheap, Vercel, AWS..."
    },
    {
      id: "web_seo",
      label: "Are SEO (Search Engine Optimization) and performance analytics high priorities?",
      type: "select",
      options: ["Yes, critical", "Nice to have", "No, internal tool only"]
    },
    {
      id: "web_cms",
      label: "Do you need a Content Management System (CMS) to edit text/images on your own?",
      type: "select",
      options: ["Yes (WordPress/Sanity/Strapi)", "No, static content is fine", "Undecided"]
    }
  ],
  [ProjectCategory.Mobile]: [
    {
      id: "mobile_platform",
      label: "Which platforms do you target?",
      type: "select",
      options: ["Both iOS & Android (Cross-platform)", "iOS Only", "Android Only"],
      required: true
    },
    {
      id: "mobile_offline",
      label: "Does this app need to work offline or in low-connectivity areas?",
      type: "select",
      options: ["Yes, full offline sync", "Some features offline", "No, online-only is fine"]
    },
    {
      id: "mobile_features",
      label: "Which device features are required?",
      type: "checkbox-group",
      options: ["Push Notifications", "GPS Location / Maps", "Camera / Photo Upload", "Biometric Login (FaceID/Fingerprint)", "Bluetooth / NFC"]
    },
    {
      id: "mobile_app_stores",
      label: "Do you have active Google Play Developer or Apple Developer Accounts?",
      type: "select",
      options: ["Yes, both", "Only Google Play", "Only Apple Store", "No, need assistance creating them"]
    }
  ],
  [ProjectCategory.Enterprise]: [
    {
      id: "enterprise_type",
      label: "What category of system is this?",
      type: "select",
      options: ["CRM (Customer Relationship Management)", "ERP (Enterprise Resource Planning)", "HRMS (Human Resources)", "Inventory/Warehouse Management", "Custom Internal Portal"],
      required: true
    },
    {
      id: "enterprise_users",
      label: "Approximately how many internal employees will use this system simultaneously?",
      type: "select",
      options: ["1-10 employees", "11-50 employees", "51-200 employees", "200+ employees"]
    },
    {
      id: "enterprise_security",
      label: "What compliance or strict security guidelines does this app require?",
      type: "text",
      placeholder: "e.g., SOC2, GDPR compliance, HIPAA, role-based access control..."
    },
    {
      id: "enterprise_legacy_data",
      label: "Do you have existing data (like Excel sheets or old database dumps) that needs to be migrated?",
      type: "textarea",
      placeholder: "Yes, we have 10,000 customers in CSV files..."
    }
  ],
  [ProjectCategory.SectorSpecific]: [
    {
      id: "sector_type",
      label: "What sector does your business operate in?",
      type: "select",
      options: ["Healthcare / Hospital", "Education / School", "Real Estate", "Finance / Fintech", "Logistics & Transport", "Other"],
      required: true
    },
    {
      id: "sector_compliance",
      label: "Are there standard regulatory requirements we must follow (e.g., HIPAA for health, FERPA for schools)?",
      type: "text",
      placeholder: "Specify regulatory bodies or standards..."
    },
    {
      id: "sector_integrations",
      label: "Are there specific legacy sector databases we must connect to?",
      type: "textarea",
      placeholder: "e.g., HL7 feeds, Canvas LMS, MLS real estate databases..."
    }
  ],
  [ProjectCategory.AutomationAI]: [
    {
      id: "ai_type",
      label: "What kind of automation or AI project is this?",
      type: "select",
      options: ["AI Agent / LLM Integration", "n8n / Zapier Automated Workflows", "Chatbot (Customer Support)", "Data Scraping & Analysis Pipeline", "Other AI tool"],
      required: true
    },
    {
      id: "ai_llm",
      label: "Do you have a preferred AI model or provider?",
      type: "select",
      options: ["Google Gemini", "OpenAI GPT", "Claude (Anthropic)", "Open-source (Llama/Mistral)", "No preference"]
    },
    {
      id: "ai_sources",
      label: "What data sources will the AI or automation ingest?",
      type: "textarea",
      placeholder: "e.g., PDF reports, live Slack messages, Google Sheets, internal product databases..."
    },
    {
      id: "ai_triggers",
      label: "What should trigger the automation workflow?",
      type: "text",
      placeholder: "e.g., A new email arrives, a webhook is called, daily cron schedule..."
    }
  ],
  [ProjectCategory.Other]: [
    {
      id: "other_platform",
      label: "What form factor or environment will this software run in?",
      type: "select",
      options: ["Desktop App (Mac/Windows)", "Chrome Extension", "Command Line Interface (CLI)", "Embedded / IoT Device", "Other"],
      required: true
    },
    {
      id: "other_custom_needs",
      label: "Please specify any unique or low-level technical constraints.",
      type: "textarea",
      placeholder: "e.g., Must run on offline hardware, need support for USB receipt printers..."
    }
  ]
};
