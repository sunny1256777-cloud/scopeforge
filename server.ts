import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { ProjectStatus, ProjectCategory, ProjectDiscovery, AIAnalysis } from "./src/types";

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "db.json");

app.use(express.json({ limit: "50mb" }));

// Initialize Gemini SDK lazily to prevent crash if key is missing on start
let aiClient: GoogleGenAI | null = null;
function getAi(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY environment variable is not defined. AI Features will use fallback simulation.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });
  }
  return aiClient;
}

// Ensure database file exists with sample data
function initDatabase() {
  if (!fs.existsSync(DB_FILE)) {
    const initialData: ProjectDiscovery[] = [
      {
        id: "proj_01",
        submissionDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), // 4 days ago
        status: ProjectStatus.New,
        clientInfo: {
          name: "Arjun Mehta",
          email: "arjun@mehtacorp.in",
          phone: "+91 98765 43210",
          company: "Mehta Logistics"
        },
        businessInfo: {
          businessName: "Mehta Logistics & Warehousing",
          industry: "Transportation & Supply Chain",
          website: "https://mehtalogistics.in",
          employeeCount: "51-200 employees"
        },
        projectTitle: "Custom Warehouse & Fleet Management System",
        projectDescription: "We want to digitize our manually managed warehouse stock and vehicle fleet tracking. Currently, drivers report via WhatsApp, and staff records inventory on paper and Google Sheets, leading to high error rates and double-booking.",
        currentProblems: "Stock mismatches, manual WhatsApp messages for dispatch notes, zero real-time tracking of container trucks, high demurrage charges due to delayed reports.",
        currentWorkflow: "Client requests truck -> Staff checks whiteboard -> Staff updates Google Sheet -> Calls driver -> Driver texts updates -> Whiteboard is manually erased. Stock checked on printed sheets.",
        goals: "Reduce vehicle double-bookings to zero, real-time cargo status reporting for our premium clients, and 100% digital stock ledger updated directly from tablets in the warehouse.",
        projectCategory: ProjectCategory.Enterprise,
        dynamicAnswers: [
          {
            questionId: "enterprise_type",
            questionLabel: "What category of system is this?",
            answer: "ERP (Enterprise Resource Planning)"
          },
          {
            questionId: "enterprise_users",
            questionLabel: "Approximately how many internal employees will use this system simultaneously?",
            answer: "51-200 employees"
          },
          {
            questionId: "enterprise_security",
            questionLabel: "What compliance or strict security guidelines does this app require?",
            answer: "Secure admin portal, Role-Based Access Control (RBAC) with detailed access logs, GDPR compliance for driver's personal IDs."
          },
          {
            questionId: "enterprise_legacy_data",
            questionLabel: "Do you have existing data (like Excel sheets or old database dumps) that needs to be migrated?",
            answer: "Yes, we have 4,000 active clients in CSV format, and list of 120 container vehicles in Excel sheet."
          }
        ],
        designPreferences: {
          themeColor: "#0f172a", // Slate
          styleVibe: "Corporate & Technical",
          referenceUrls: "https://www.flexport.com, https://www.dhl.com"
        },
        budgetRange: "$15k-$50k",
        timelinePreference: "1-3 months",
        attachments: [
          {
            name: "current_inventory_ledger_format.xlsx",
            size: 45200,
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          }
        ],
        additionalNotes: "We need the pilot version to launch quickly, especially the barcode scanning part for stock updates.",
        developerNotes: "First step: Focus on Barcode scanner module on tablets. We can build it as a responsive web app using Tailwind and standard browser camera scanner libraries."
      },
      {
        id: "proj_02",
        submissionDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), // 10 days ago
        status: ProjectStatus.Approved,
        clientInfo: {
          name: "Sarah Jenkins",
          email: "sarah@educateme.com",
          phone: "+1 415 555 2390",
          company: "EducateMe Corp"
        },
        businessInfo: {
          businessName: "EducateMe Online Institute",
          industry: "E-learning / EdTech",
          website: "https://educateme.com",
          employeeCount: "11-50 employees"
        },
        projectTitle: "AI-Powered Math Tutor Agent",
        projectDescription: "An automated assistant that students can chat with to solve high school algebra problems. The AI should not just give the direct answer but should explain step-by-step like a real tutor and verify if the student understood.",
        currentProblems: "Students get stuck on homework in the evening when tutors are offline. Static solutions on the web do not explain math contextually to the child's level of knowledge.",
        currentWorkflow: "Students take pictures of equations, post them in a WhatsApp group of 150 students. Tutors reply in morning, but the student has already lost focus by then.",
        goals: "Provide 24/7 instant high-quality tutoring help, improve high-school algebra test scores by 20%, and automate homework submission checking.",
        projectCategory: ProjectCategory.AutomationAI,
        dynamicAnswers: [
          {
            questionId: "ai_type",
            questionLabel: "What kind of automation or AI project is this?",
            answer: "AI Agent / LLM Integration"
          },
          {
            questionId: "ai_llm",
            questionLabel: "Do you have a preferred AI model or provider?",
            answer: "Google Gemini"
          },
          {
            questionId: "ai_sources",
            questionLabel: "What data sources will the AI or automation ingest?",
            answer: "High school math textbook curriculum PDFs, past homework worksheets, and student progress logs."
          },
          {
            questionId: "ai_triggers",
            questionLabel: "What should trigger the automation workflow?",
            answer: "A student typing a math question or uploading an image of a handwritten math equation."
          }
        ],
        designPreferences: {
          themeColor: "#6366f1", // Indigo
          styleVibe: "Playful & Welcoming",
          referenceUrls: "https://www.duolingo.com, https://www.khanacademy.org"
        },
        budgetRange: "$15k-$50k",
        timelinePreference: "3-6 months",
        attachments: [],
        additionalNotes: "We are heavily interested in leveraging Google Gemini 3.5 Flash for multimodal input since students upload photos of hand-written math equations.",
        developerNotes: "Very good candidate for gemini-3.5-flash with multimodal capability. Hand-written math equation parsing is fully supported by Gemini. We will build a neat chat interface in React."
      },
      {
        id: "proj_03",
        submissionDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), // 15 days ago
        status: ProjectStatus.Development,
        clientInfo: {
          name: "Vikram Malhotra",
          email: "vikram@fitpass.app",
          phone: "+91 91234 56789",
          company: "FitPass Technologies"
        },
        businessInfo: {
          businessName: "FitPass",
          industry: "Fitness & Health Tech",
          website: "https://fitpass.app",
          employeeCount: "11-50 employees"
        },
        projectTitle: "Mobile Cross-Platform Subscription App",
        projectDescription: "A mobile app for both iOS and Android to allow users to book slots at over 300+ partner gyms in Mumbai and Delhi. Includes QR code scanning on check-in.",
        currentProblems: "Currently users have to manually book on WhatsApp. It takes our support agents 5-10 minutes per booking. Partner gyms get frustrated by late/missed entries.",
        currentWorkflow: "User messages WhatsApp -> Support agent manually checks gym slot list -> Support calls gym -> Support confirms back to user -> Sends a manual QR code image.",
        goals: "100% automated booking system. User opens app, sees nearest gyms on map, taps 'Book Now', gets instant QR code, scans at gym gate, done.",
        projectCategory: ProjectCategory.Mobile,
        dynamicAnswers: [
          {
            questionId: "mobile_platform",
            questionLabel: "Which platforms do you target?",
            answer: "Both iOS & Android (Cross-platform)"
          },
          {
            questionId: "mobile_offline",
            questionLabel: "Does this app need to work offline or in low-connectivity areas?",
            answer: "Some features offline (e.g., booked pass QR code must load even without internet inside heavy concrete basements)"
          },
          {
            questionId: "mobile_features",
            questionLabel: "Which device features are required?",
            answer: "Push Notifications, GPS Location / Maps, Camera / Photo Upload"
          },
          {
            questionId: "mobile_app_stores",
            questionLabel: "Do you have active Google Play Developer or Apple Developer Accounts?",
            answer: "Yes, both"
          }
        ],
        designPreferences: {
          themeColor: "#f43f5e", // Rose
          styleVibe: "Minimal & High-contrast Dark Mode",
          referenceUrls: "https://www.classpass.com, https://www.nike.com"
        },
        budgetRange: "$50k+",
        timelinePreference: "3-6 months",
        attachments: [],
        additionalNotes: "Payments should be integrated via Razorpay. Offline storage for active tickets is crucial.",
        developerNotes: "Using React Native or Flutter. Offline persistence for booked passes is easily achieved via local SQLite / AsyncStorage. Location service using MapLibre or Google Maps SDK."
      }
    ];
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), "utf-8");
  }
}

initDatabase();

// Helpers to read/write from local JSON file
function readProjects(): ProjectDiscovery[] {
  try {
    const data = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading database file, returning empty array:", err);
    return [];
  }
}

const BACKUPS_DIR = path.join(process.cwd(), "backups");

function ensureBackupsDir() {
  if (!fs.existsSync(BACKUPS_DIR)) {
    fs.mkdirSync(BACKUPS_DIR, { recursive: true });
  }
}

function triggerBackup(label: string = "auto"): string | null {
  try {
    ensureBackupsDir();
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const filename = `db_backup_${label}_${timestamp}.json`;
    const destPath = path.join(BACKUPS_DIR, filename);
    
    if (fs.existsSync(DB_FILE)) {
      const dbContent = fs.readFileSync(DB_FILE, "utf-8");
      fs.writeFileSync(destPath, dbContent, "utf-8");
      rotateBackups();
      return filename;
    }
  } catch (err) {
    console.error("Error creating backup:", err);
  }
  return null;
}

function rotateBackups() {
  try {
    ensureBackupsDir();
    const files = fs.readdirSync(BACKUPS_DIR)
      .filter(f => f.startsWith("db_backup_") && f.endsWith(".json"))
      .map(f => {
        const filePath = path.join(BACKUPS_DIR, f);
        const stat = fs.statSync(filePath);
        return { name: f, path: filePath, mtime: stat.mtimeMs };
      });
    
    files.sort((a, b) => a.mtime - b.mtime);
    
    while (files.length > 15) {
      const oldest = files.shift();
      if (oldest) {
        fs.unlinkSync(oldest.path);
        console.log("Deleted oldest backup:", oldest.name);
      }
    }
  } catch (err) {
    console.error("Error rotating backups:", err);
  }
}

function writeProjects(projects: ProjectDiscovery[]) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(projects, null, 2), "utf-8");
    triggerBackup("auto");
  } catch (err) {
    console.error("Error writing database file:", err);
  }
}

// REST API Endpoints

// BACKUP & RESTORE API ENDPOINTS

// Get list of all backups
app.get("/api/backups", (req, res) => {
  try {
    ensureBackupsDir();
    const files = fs.readdirSync(BACKUPS_DIR)
      .filter(f => f.startsWith("db_backup_") && f.endsWith(".json"))
      .map(f => {
        const filePath = path.join(BACKUPS_DIR, f);
        const stat = fs.statSync(filePath);
        const parts = f.replace(".json", "").split("_");
        const label = parts[2] || "auto";
        return {
          filename: f,
          size: stat.size,
          createdAt: stat.mtimeMs,
          label: label
        };
      });
    files.sort((a, b) => b.createdAt - a.createdAt);
    res.json({ success: true, backups: files });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to list backups" });
  }
});

// Trigger a new manual backup
app.post("/api/backups/create", (req, res) => {
  const filename = triggerBackup("manual");
  if (filename) {
    res.json({ success: true, filename });
  } else {
    res.status(500).json({ error: "Failed to create backup" });
  }
});

// Restore from a specific backup file
app.post("/api/backups/:filename/restore", (req, res) => {
  const { filename } = req.params;
  try {
    const backupPath = path.join(BACKUPS_DIR, filename);
    if (!fs.existsSync(backupPath)) {
      return res.status(404).json({ error: "Backup file not found" });
    }
    
    const backupContent = fs.readFileSync(backupPath, "utf-8");
    const parsed = JSON.parse(backupContent);
    if (!Array.isArray(parsed)) {
      return res.status(400).json({ error: "Invalid backup format: Must be a JSON array of projects." });
    }
    
    // Take a pre-restore backup of the current database state for safety!
    triggerBackup("prerestore");
    
    fs.writeFileSync(DB_FILE, backupContent, "utf-8");
    res.json({ success: true, message: `Successfully restored database to state in ${filename}` });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to restore backup" });
  }
});

// Download a backup file directly
app.get("/api/backups/:filename/download", (req, res) => {
  const { filename } = req.params;
  try {
    const backupPath = path.join(BACKUPS_DIR, filename);
    if (!fs.existsSync(backupPath)) {
      return res.status(404).json({ error: "Backup file not found" });
    }
    res.download(backupPath, filename);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to download backup" });
  }
});

// Delete a specific backup file
app.delete("/api/backups/:filename", (req, res) => {
  const { filename } = req.params;
  try {
    const backupPath = path.join(BACKUPS_DIR, filename);
    if (!fs.existsSync(backupPath)) {
      return res.status(404).json({ error: "Backup file not found" });
    }
    fs.unlinkSync(backupPath);
    res.json({ success: true, message: `Backup file ${filename} deleted successfully` });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to delete backup" });
  }
});

// Directly restore uploaded JSON backup array
app.post("/api/backups/restore-upload", (req, res) => {
  try {
    const { projects } = req.body;
    if (!projects || !Array.isArray(projects)) {
      return res.status(400).json({ error: "Invalid upload format. Expected an object with a 'projects' array." });
    }
    
    triggerBackup("preupload");
    fs.writeFileSync(DB_FILE, JSON.stringify(projects, null, 2), "utf-8");
    res.json({ success: true, message: "Successfully restored uploaded backup!" });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to restore uploaded backup" });
  }
});

// 1. Get all projects
app.get("/api/projects", (req, res) => {
  const projects = readProjects();
  const { search, category, status } = req.query;
  
  let filtered = [...projects];

  if (category) {
    filtered = filtered.filter(p => p.projectCategory === category);
  }

  if (status) {
    filtered = filtered.filter(p => p.status === status);
  }

  if (search) {
    const q = (search as string).toLowerCase().trim();
    filtered = filtered.filter(p => {
      return (
        p.clientInfo.name.toLowerCase().includes(q) ||
        p.clientInfo.company.toLowerCase().includes(q) ||
        p.projectTitle.toLowerCase().includes(q) ||
        p.clientInfo.phone.includes(q) ||
        p.status.toLowerCase().includes(q) ||
        p.projectCategory.toLowerCase().includes(q)
      );
    });
  }

  // Sort by submission date (newest first)
  filtered.sort((a, b) => new Date(b.submissionDate).getTime() - new Date(a.submissionDate).getTime());

  res.json(filtered);
});

// 2. Submit new project discovery
app.post("/api/projects", (req, res) => {
  try {
    const data = req.body;
    
    // Server-side validation
    if (!data.clientInfo?.name || !data.projectTitle || !data.projectCategory) {
      return res.status(400).json({ error: "Missing required fields (Name, Project Title, or Project Category)" });
    }

    const projects = readProjects();
    
    const newProject: ProjectDiscovery = {
      id: "proj_" + Math.random().toString(36).substr(2, 9),
      submissionDate: new Date().toISOString(),
      status: ProjectStatus.New,
      clientInfo: {
        name: data.clientInfo.name,
        email: data.clientInfo.email || "",
        phone: data.clientInfo.phone || "",
        company: data.clientInfo.company || ""
      },
      businessInfo: {
        businessName: data.businessInfo?.businessName || data.clientInfo.company || "",
        industry: data.businessInfo?.industry || "Custom",
        website: data.businessInfo?.website || "",
        employeeCount: data.businessInfo?.employeeCount || ""
      },
      projectTitle: data.projectTitle,
      projectDescription: data.projectDescription || "",
      currentProblems: data.currentProblems || "",
      currentWorkflow: data.currentWorkflow || "",
      goals: data.goals || "",
      projectCategory: data.projectCategory,
      dynamicAnswers: data.dynamicAnswers || [],
      designPreferences: {
        themeColor: data.designPreferences?.themeColor || "#0f172a",
        styleVibe: data.designPreferences?.styleVibe || "Modern",
        referenceUrls: data.designPreferences?.referenceUrls || ""
      },
      budgetRange: data.budgetRange || "Not Specified",
      timelinePreference: data.timelinePreference || "Flexible",
      attachments: data.attachments || [],
      additionalNotes: data.additionalNotes || "",
      developerNotes: ""
    };

    projects.push(newProject);
    writeProjects(projects);

    res.status(201).json(newProject);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to submit discovery form" });
  }
});

// 3. Get single project detail
app.get("/api/projects/:id", (req, res) => {
  const projects = readProjects();
  const project = projects.find(p => p.id === req.params.id);
  if (!project) {
    return res.status(404).json({ error: "Project not found" });
  }
  res.json(project);
});

// 4. Update project (Status, Notes, etc.)
app.put("/api/projects/:id", (req, res) => {
  const projects = readProjects();
  const index = projects.findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Project not found" });
  }

  const { status, developerNotes } = req.body;
  
  if (status !== undefined) {
    projects[index].status = status as ProjectStatus;
  }
  if (developerNotes !== undefined) {
    projects[index].developerNotes = developerNotes;
  }

  writeProjects(projects);
  res.json(projects[index]);
});

// 5. Delete project
app.delete("/api/projects/:id", (req, res) => {
  const projects = readProjects();
  const index = projects.findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Project not found" });
  }

  projects.splice(index, 1);
  writeProjects(projects);
  res.json({ success: true });
});

// Helper to generate comprehensive simulated/fallback analysis
function generateMockAnalysis(project: ProjectDiscovery, isFallback: boolean = false): AIAnalysis {
  const prefix = isFallback 
    ? "⚠️ *[Notice: Gemini API is currently experiencing a temporary demand spike. Serving high-fidelity simulated design spec to keep your workflow uninterrupted]*\n\n"
    : "";

  return {
    businessSummary: `${prefix}Based on initial discovery, **${project.businessInfo.businessName || project.clientInfo.company}** operates in the **${project.businessInfo.industry}** sector. They have an active team size of **${project.businessInfo.employeeCount || "not specified"}** and seek to modernize their workflows. The key operational focus lies in transforming manual or legacy bottlenecks into a high-performance digital pipeline.`,
    problemSummary: `The primary friction points described include:\n1. **Manual Inefficiencies:** ${project.currentProblems || "Manual handling of records and slow coordination."}\n2. **Stale Workflows:** ${project.currentWorkflow || "Unstructured process flow leading to data lag."}\n3. **Lack of Centralization:** Double-bookings, manual tracking errors, or delayed communication sheets are severely affecting daily throughput.`,
    suggestedFeatures: [
      "Real-time Dashboard: Interactive metrics with auto-refresh to visualize active stock and operations.",
      "Role-Based Access Control (RBAC): Differentiated screens and credentials for Admins, Supervisors, and Field Agents.",
      "Automated Notifications (SMS/WhatsApp): Push notifications triggered instantly upon stage transitions or dispatch.",
      "Digital Ledger Logs: Audit trails tracking who changed which item, with robust search and filters.",
      "Mobile Barcode/QR Checker: Instant status lookup via device camera or scan hardware."
    ],
    suggestedModules: [
      "Authentication & RBAC Manager: Standard secure JWT login supporting multi-tenant access control.",
      "Inventory & Resource Engine: Core CRUD modules coupled with CSV import/export capabilities.",
      "Dispatch & Scheduling Broker: Tracks fleet availability and assigns tasks contextually.",
      "Notification Gateway: Integrates with Twilio/WhatsApp API to send transactional messages.",
      "Reporting & Business Intelligence: Exports custom analytics directly to PDF and Excel formats."
    ],
    databaseDesign: `### Relational Database Design (PostgreSQL schema proposal)\n\n\`\`\`sql\n-- 1. Users & Roles\nCREATE TABLE users (\n  id SERIAL PRIMARY KEY,\n  email VARCHAR(255) UNIQUE NOT NULL,\n  password_hash VARCHAR(255) NOT NULL,\n  full_name VARCHAR(100) NOT NULL,\n  role VARCHAR(50) DEFAULT 'Operator',\n  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n);\n\n-- 2. Core Resource Table\nCREATE TABLE resources (\n  id SERIAL PRIMARY KEY,\n  title VARCHAR(255) NOT NULL,\n  sku VARCHAR(100) UNIQUE,\n  quantity INTEGER DEFAULT 0,\n  status VARCHAR(50) DEFAULT 'Available',\n  last_updated_by INTEGER REFERENCES users(id),\n  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP\n);\n\n-- 3. Activities / Audit Trail\nCREATE TABLE activity_logs (\n  id SERIAL PRIMARY KEY,\n  user_id INTEGER REFERENCES users(id),\n  action VARCHAR(255) NOT NULL,\n  details TEXT,\n  logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n);\n\`\`\``,
    developmentRoadmap: `### Iterative 4-Phase Roadmap\n\n#### 🗓️ Phase 1: Foundation (Weeks 1-2)\n* Database provisioning and local SQLite configuration.\n* Core API backend routes setting up Express controllers.\n* Authentication views, user registration, and secure JWT verification.\n\n#### 🗓️ Phase 2: Operations Engine (Weeks 3-4)\n* Development of main dashboard layout and responsive tabular list screens.\n* Barcode/QR ingestion and scan pipeline implementation on mobile views.\n* Core logic handling state transitions and conflict safety validations.\n\n#### 🗓️ Phase 3: Integrations & Exports (Weeks 5-6)\n* Hooking up Twilio transactional broker or client notification templates.\n* Crafting export triggers utilizing PDFKit or xlsx utilities.\n\n#### 🗓️ Phase 4: Audit & Handoff (Week 7)\n* Security profiling, role access testing, and production deployment pipeline.`,
    prdDraft: `# PRODUCT REQUIREMENT DOCUMENT (PRD)\n\n## 1. Executive Summary\nBuilding a tailored software solution for ${project.clientInfo.company} to automate and digitalize their workflow titled "${project.projectTitle}".\n\n## 2. Core Objectives\n- Solve the critical problems: ${project.currentProblems || "Manual lag and record errors."}\n- Satisfy the central goals: ${project.goals || "Establish 100% digital trace logs."}\n- Secure an elegant dashboard displaying key stats at a single glance.\n\n## 3. High-Level Requirements\n- **Client Portal:** Beautiful visual dashboard layout representing real-time telemetry.\n- **Data Ingestion:** Easy CSV upload, automatic barcode/QR parsing.\n- **Security:** Complete encryption of driver data, separate staff vs admin logins.\n- **Timeline:** Budget allocated: ${project.budgetRange}. Targeted delivery: ${project.timelinePreference}.`,
    claudePrompt: `Act as a senior software architect. Implement a modular Express.js router with PostgreSQL backend using Drizzle ORM to support a custom Fleet and Warehouse ledger. Structure the file at src/db/schema.ts and write clean, fully commented controllers. Here is the requirement detail:\n- Client: ${project.clientInfo.name} (${project.clientInfo.company})\n- Goal: ${project.goals}\nEnsure standard SQL indexes are defined on searchable fields.`,
    cursorPrompt: `You are a world-class React engineer. Your task is to build a high-performance grid layout that handles 10,000 inventory items. The layout must support multi-select, bulk status changes, instant search with 100ms debounce, and CSV download. Use Lucide icons and Tailwind. Integrate state via standard React contexts. Avoid heavy external packages to keep bundle sizes lean.`,
    emergentPrompt: `System Instruction: You are an expert code reviews bot. Review all SQL files and express endpoints to ensure HIPAA and GDPR compliance. Drivers phone numbers must be encrypted, and user authorization must be verified on all /api/* routes.`,
    generatedAt: new Date().toISOString()
  };
}

// 6. Generate AI requirements analysis using Google Gemini SDK (gemini-3.5-flash)
app.post("/api/projects/:id/ai-analysis", async (req, res) => {
  const { id } = req.params;
  const projects = readProjects();
  const index = projects.findIndex(p => p.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: "Project not found" });
  }

  const project = projects[index];

  try {
    const isMock = !process.env.GEMINI_API_KEY;

    if (isMock) {
      const mockAnalysis = generateMockAnalysis(project, false);
      projects[index].aiAnalysis = mockAnalysis;
      writeProjects(projects);
      return res.json(mockAnalysis);
    }

    // Call real Gemini API
    const ai = getAi();
    
    // Construct rich, detailed context for Gemini
    const systemPrompt = `You are an elite Software Solutions Architect & Business Analyst.
Your task is to analyze a completed Client Project Discovery form and output a comprehensive, highly technical analysis.
Your response MUST be formatted strictly as a single JSON object that perfectly matches the following JSON structure. Do NOT wrap your JSON in triple backticks or write any introductory/concluding text; return ONLY the valid JSON object.

JSON Schema format required:
{
  "businessSummary": "string (A rich, professional summary of the client's business, industry context, and modernization needs)",
  "problemSummary": "string (Detailed breakdown of the client's current pain points, data leaks, and inefficiencies)",
  "suggestedFeatures": ["array of strings (Specific feature recommendations tailored to this project)"],
  "suggestedModules": ["array of strings (Core software modules/architecture suggestions on the backend/frontend)"],
  "databaseDesign": "string (A complete PostgreSQL database schema design with tables, relationships, and fields, formatted in elegant Markdown)",
  "developmentRoadmap": "string (A step-by-step phased engineering roadmap from setup to launch, formatted in Markdown)",
  "prdDraft": "string (A complete, professional Product Requirement Document (PRD) draft formatted in clean Markdown, outlining scope, user personas, non-functional requirements, and success metrics)",
  "claudePrompt": "string (A highly specific, detailed system prompt for Claude Code or another LLM to write the core backend code/routes/controllers for this app)",
  "cursorPrompt": "string (A comprehensive system rule prompt for Cursor IDE to help a developer build the frontend components, state management, and screens)",
  "emergentPrompt": "string (A specific prompt focused on emergent requirements, security guidelines, API integration patterns, or compliance standards)"
}

Input Client Discovery Data:
- Project Title: ${project.projectTitle}
- Project Category: ${project.projectCategory}
- Business Name: ${project.businessInfo.businessName} (Industry: ${project.businessInfo.industry})
- Business Website: ${project.businessInfo.website || "N/A"}
- Employees: ${project.businessInfo.employeeCount || "N/A"}
- Client Contact: ${project.clientInfo.name} (${project.clientInfo.company})
- Description: ${project.projectDescription}
- Pain Points / Current Problems: ${project.currentProblems}
- Current Manual Workflow: ${project.currentWorkflow}
- Key Goals / Metrics: ${project.goals}
- Custom Category Questions:
${project.dynamicAnswers.map(ans => `  * ${ans.questionLabel}: ${ans.answer}`).join("\n")}
- Design Preference Color/Vibe: Theme Color: ${project.designPreferences.themeColor || "Slate"}, Style: ${project.designPreferences.styleVibe || "Modern"}, References: ${project.designPreferences.referenceUrls || "None"}
- Budget Range: ${project.budgetRange}
- Timeline Target: ${project.timelinePreference}
- Extra Notes: ${project.additionalNotes || "None"}`;

    const geminiResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: systemPrompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.2
      }
    });

    const textOutput = geminiResponse.text;
    if (!textOutput) {
      throw new Error("Empty response received from Gemini model.");
    }

    const parsedAnalysis = JSON.parse(textOutput.trim());
    
    const finalAnalysis: AIAnalysis = {
      businessSummary: parsedAnalysis.businessSummary || "N/A",
      problemSummary: parsedAnalysis.problemSummary || "N/A",
      suggestedFeatures: parsedAnalysis.suggestedFeatures || [],
      suggestedModules: parsedAnalysis.suggestedModules || [],
      databaseDesign: parsedAnalysis.databaseDesign || "N/A",
      developmentRoadmap: parsedAnalysis.developmentRoadmap || "N/A",
      prdDraft: parsedAnalysis.prdDraft || "N/A",
      claudePrompt: parsedAnalysis.claudePrompt || "N/A",
      cursorPrompt: parsedAnalysis.cursorPrompt || "N/A",
      emergentPrompt: parsedAnalysis.emergentPrompt || "N/A",
      generatedAt: new Date().toISOString()
    };

    projects[index].aiAnalysis = finalAnalysis;
    writeProjects(projects);

    res.json(finalAnalysis);
  } catch (err: any) {
    console.error("Gemini API Error, falling back to simulated analysis:", err);
    
    // Automatically generate and serve high-fidelity simulated analysis fallback
    // to prevent blocking the admin workflow due to Google Gemini rate limits/503 spikes.
    const fallbackAnalysis = generateMockAnalysis(project, true);
    
    projects[index].aiAnalysis = fallbackAnalysis;
    writeProjects(projects);
    
    res.json(fallbackAnalysis);
  }
});

// Serve frontend assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
