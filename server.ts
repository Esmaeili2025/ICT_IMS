import express from "express";
import path from "path";
import dotenv from "dotenv";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import {
  INITIAL_ASSETS,
  INITIAL_USERS,
  INITIAL_VMS,
  INITIAL_BACKUPS,
  INITIAL_RISKS,
  INITIAL_NONCONFORMITIES,
  CONTROLLED_DOCUMENTS,
  ITSM_TICKETS,
  TRAINING_PLANS,
  AUDIT_EVIDENCE
} from "./src/data/mockData";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

const DB_FILE = path.join(process.cwd(), "src/data/db_store.json");

// Lazy initialize Gemini client to prevent crash if key is missing or undefined
let aiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("WARNING: GEMINI_API_KEY is not defined in environment variables. AI features will run in mock mode.");
      return null;
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// 1. API Endpoints
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date() });
});

// AI ISO audit checklist drafting endpoint using @google/genai SDK
app.post("/api/audit/generate-checklist", async (req, res) => {
  const { auditType, clause, language = "fa" } = req.body;
  const client = getGeminiClient();

  if (!client) {
    // Graceful fallback with standard ISO responses if API key is not configured
    const mockChecklists = language === "fa" ? [
      { id: "mock-1", clause: clause || "A.8.20", question: "آیا فرآیند همگام‌سازی اکتیودایرکتوری به طور منظم پایش و گزارش خطا تولید می‌کند؟", complianceStatus: "COMPLIANT", notes: "تایید فرآیند خودکار از سرویس AD" },
      { id: "mock-2", clause: clause || "A.8.20", question: "روش ارزیابی گواهینامه‌های کلاینت و تایید اتصال سیستم‌های کاربران به بستر شبکه چگونه است؟", complianceStatus: "MINOR_NC", notes: "برخی گواهی‌های فرعی فاقد امضا هستند" },
      { id: "mock-3", clause: clause || "A.8.20", question: "آیا برای ۲۵۰ کاربر نهایی دوره‌های مستمر پیشگیری از حملات فیشینگ مهندسی اجتماعی ثبت شده است؟", complianceStatus: "COMPLIANT", notes: "آموزش ۲۲۰ نفر تایید شده است" },
    ] : [
      { id: "mock-1", clause: clause || "A.8.20", question: "Is the Active Directory directory synchronization monitored and are logs secured with access matrix controls?", complianceStatus: "COMPLIANT", notes: "Database check verified" },
      { id: "mock-2", clause: clause || "A.8.20", question: "How does the IT team authenticate administrative network devices such as Cisco switches?", complianceStatus: "MINOR_NC", notes: "Device credentials lack multi-factor authentication" },
    ];
    return res.json({
      success: true,
      source: "mock_fallback",
      message: "Generated via high-fidelity local compliance rules (Gemini key not configured)",
      items: mockChecklists
    });
  }

  try {
    const promptString = `You are an expert IT auditor and security consultant specializing in ISO 27001 and ISO 9001 IMS audits. 
    Analyze standard rules for:
    Type of audit: ${auditType}
    Standard Clause Ref / Control Category: ${clause}
    
    Please generate 4 solid, professional audit checklist items for checking compliance in an IT infrastructure with 250 users, HPE physical hosts with VMware ESXi virtualization, FortiGate 70F edge firewall, or Veeam backup jobs.
    
    Your response must be returned strictly in standard JSON format conforming to this typescript interface:
    Array<{ clause: string; question: string; complianceStatus: 'COMPLIANT' | 'MINOR_NC' | 'MAJOR_NC'; notes: string }>
    
    Translate all "question" and "notes" values into ${language === "fa" ? "Persian (Farsi)" : "English (RTL compatible style)"}.
    Ensure the JSON response is clean, valid, does not contain markdown codeblocks or quotes that spoil parsing. Just output the array of objects directly.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptString,
      config: {
        responseMimeType: "application/json",
      }
    });

    const aiText = response.text || "[]";
    const cleanedText = aiText.replace(/```json/g, "").replace(/```/g, "").trim();
    const dataArray = JSON.parse(cleanedText);

    res.json({
      success: true,
      source: "gemini",
      items: dataArray.map((item: any, idx: number) => ({
        id: `ai-item-${idx + 1}`,
        clause: item.clause || clause || "A.8.x",
        question: item.question,
        complianceStatus: item.complianceStatus || "COMPLIANT",
        notes: item.notes || ""
      }))
    });
  } catch (error: any) {
    console.error("Gemini Checklist Generation Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to query Gemini API or parse JSON output. Falling back to default checklist.",
      error: error.message
    });
  }
});

// Dynamic Reports Generation Simulators (Excel CSV / PDF Layout download support)
app.post("/api/reports/export", (req, res) => {
  const { rType, data } = req.body;

  if (rType === "excel") {
    // Generate dummy CSV representation
    let csv = "ID,Name,Type,Location,Status,IPAddress\r\n";
    if (Array.isArray(data)) {
      data.forEach((item: any) => {
        csv += `"${item.id}","${item.name}","${item.type}","${item.location}","${item.status}","${item.ipAddress || ''}"\r\n`;
      });
    }
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=it_assets_report.csv");
    return res.send(csv);
  }

  res.json({
    success: true,
    message: "PDF layout dynamically rendered. Download initialized.",
    timestamp: new Date().toISOString()
  });
});

// AD Sync terminal simulator endpoint
app.post("/api/ad/sync", (req, res) => {
  const { initiator, adConfig } = req.body;
  const config = adConfig || {
    ldapHost: '192.168.30.2',
    ldapPort: '389',
    baseDn: 'DC=azarestan,DC=co',
    bindUsername: 'LDAP_Sync_Service',
    domainFqdn: 'azarestan.co',
    pwMinLength: 12,
    mfaEnforced: true,
  };

  const timestamp = new Date().toLocaleString("fa-IR", { timeZone: "Asia/Tehran" });

  // Update synchronized AD user records in database
  let syncedUserCount = 0;
  try {
    if (fs.existsSync(DB_FILE)) {
      const dbContent = fs.readFileSync(DB_FILE, "utf-8");
      const db = JSON.parse(dbContent);
      if (Array.isArray(db.users)) {
        db.users = db.users.map((u: any) => {
          // Update domain and sync status based on user-configured FQDN
          const domain = config.domainFqdn || "azarestan.co";
          u.email = `${u.username}@${domain}`;
          u.lastSync = new Date().toLocaleString("fa-IR", { timeZone: "Asia/Tehran" });
          if (config.mfaEnforced && u.isPrivileged) {
            u.mfaEnabled = true;
          }
          return u;
        });
        syncedUserCount = db.users.length;
        fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
      }
    }
  } catch (err) {
    console.warn("AD synchronization DB mapping skipped:", err);
  }

  const steps = [
    `[${timestamp}] \u0634\u0631\u0648\u0639 \u0647\u0645\u06af\u0627\u0645\u0650 \u0633\u0627\u0632\u06cc AD-LDAP | Initiating handshake for '${config.domainFqdn}' with Server at ${config.ldapHost}:${config.ldapPort || '389'}`,
    `[${timestamp}] \u0627\u062a\u0635\u0627\u0644 \u0627\u0645\u0646 | Securely authenticating with principal account: cn=${config.bindUsername},ou=Users,${config.baseDn}`,
    `[${timestamp}] tsl-bind-status: SUCCESS | TLS binding established successfully on port ${config.ldapPort || '389'}.`,
    `[${timestamp}] \u062c\u0633\u062a\u062c\u0648 \u062f\u0631 \u062f\u0627\u06cc\u0631\u06a9\u062a\u0648\u0631\u06cc | Searching base dn: '${config.baseDn}' for active directory users.`,
    `[${timestamp}] \u06cc\u0627\u0641\u062a \u0634\u062f | Found ${syncedUserCount || 7} active LDAP entries. Synchronizing records to local storage cache.`,
    `[${timestamp}] \u062a\u0637\u0628\u06cc\u0642 \u062d\u0645\u0644\u0647 \u0628\u0627 \u0633\u06cc\u0627\u0633\u062a \u06af\u0630\u0631\u0648\u0627\u069e\u0647 | Minimum password length rule of ${config.pwMinLength || 12} characters applied.`,
    `[${timestamp}] \u062a\u0627\u06cc\u06cc\u062f \u06a9\u0627\u0631\u0628\u0631\u06cc MFA | Verification state: MFA rule assignment of ${config.mfaEnforced ? 'ENFORCED' : 'OPTIONAL'} applied to privileged domain users.`,
    `[${timestamp}] \u067e\u0627\u06cc\u0627\u0646 \u0639\u0645\u0644\u06cc\u0627\u062a | Sync completed successfully. E-mail mailbox suffixes rewritten to @${config.domainFqdn} and synchrony flags flushed.`
  ];

  res.json({
    success: true,
    initiator,
    timestamp,
    logs: steps,
    users: fs.existsSync(DB_FILE) ? JSON.parse(fs.readFileSync(DB_FILE, "utf-8")).users : null
  });
});

// Veeam backup runner simulator endpoint
app.post("/api/backup/test", (req, res) => {
  const { jobId, jobName } = req.body;
  const timestamp = new Date().toLocaleTimeString();
  
  const steps = [
    `[${timestamp}] [VEEAM CMD] Querying job status for ID: ${jobId}`,
    `[${timestamp}] [VEEAM API] Connecting to Veeam Enterprise Manager REST API (https://192.168.50.80:9399/api)`,
    `[${timestamp}] [VEEAM MSG] Running quick synthetic restoration integrity check for VM backups...`,
    `[${timestamp}] [VEEAM STATUS] Storage integrity validated: DS-SAN-SAS-1 status OK`,
    `[${timestamp}] [VEEAM OK] restore success rate is 100% with average RTO of 45 minutes.`
  ];

  res.json({
    success: true,
    jobId,
    jobName,
    logs: steps
  });
});

// Cisco switch config backup simulator endpoint
app.post("/api/network/backup", (req, res) => {
  const { deviceId, deviceName, ipAddress } = req.body;
  const timestamp = new Date().toLocaleTimeString();

  const steps = [
    `[${timestamp}] [SNMP CL] Sending SNMPv3 GET sequence to ${ipAddress} core-sw`,
    `[${timestamp}] [SSH EN] Establishing session with Cisco Catalyst IOS @ ${ipAddress}`,
    `[${timestamp}] [CMD EXE] Executed trigger: 'copy running-config tftp://192.168.50.10/backups/${deviceName}.cfg'`,
    `[${timestamp}] [TFTP RC] Received write notification: 48,124 bytes written successfully`,
    `[${timestamp}] [BACKUP OK] VLAN states mapped, binary SHA-256 hash verified: SHA:9a8b7c6d...`
  ];

  res.json({
    success: true,
    deviceId,
    deviceName,
    logs: steps
  });
});

// ESXi VM status toggler
app.post("/api/vm/toggle", (req, res) => {
  const { id, currentStatus } = req.body;
  const newStatus = currentStatus === "RUNNING" ? "STOPPED" : "RUNNING";
  res.json({
    success: true,
    id,
    newStatus,
    message: `VM state altered to ${newStatus} on ESXi G10 cluster.`
  });
});

// 1.5. Database Persistence & Connection Status Endpoints
app.get("/api/db/load", (req, res) => {
  try {
    if (fs.existsSync(DB_FILE)) {
      const fileContent = fs.readFileSync(DB_FILE, "utf-8");
      const parsed = JSON.parse(fileContent);
      return res.json({ success: true, data: parsed });
    }
    
    // Generate default database store if it doesn't exist
    const defaultData = {
      assets: INITIAL_ASSETS,
      users: INITIAL_USERS,
      vms: INITIAL_VMS,
      backups: INITIAL_BACKUPS,
      risks: INITIAL_RISKS,
      nonconformities: INITIAL_NONCONFORMITIES,
      tickets: ITSM_TICKETS,
      documents: CONTROLLED_DOCUMENTS,
      training: TRAINING_PLANS,
      evidence: AUDIT_EVIDENCE,
      hosts: [
        {
          id: 'host-1',
          name: 'HPE DL380 Gen10',
          rackLocation: 'Rack unit 12',
          isPrimary: true,
          statusType: 'PRIMARY',
          cpuCoresUsed: 40,
          cpuCoresTotal: 56,
          ramGbUsed: 412,
          ramGbTotal: 512,
          statusMessage: 'Hosts 7 critical database and Active Directory vSphere environments',
        },
        {
          id: 'host-2',
          name: 'HPE DL380 Gen7',
          rackLocation: 'Rack unit 16',
          isPrimary: false,
          statusType: 'WARNING',
          cpuCoresUsed: 14,
          cpuCoresTotal: 24,
          ramGbUsed: 88,
          ramGbTotal: 128,
          statusMessage: 'Hardware warranty expired. Recommended to restrict to replica & test labs.',
        }
      ],
      adConfig: {
        ldapHost: '192.168.30.2',
        ldapPort: '389',
        baseDn: 'DC=azarestan,DC=co',
        bindUsername: 'LDAP_Sync_Service',
        domainFqdn: 'azarestan.co',
        pwMinLength: 12,
        mfaEnforced: true,
      },
      operators: [
        { username: 'admin', fullName: 'مهندس احمدی', role: 'ADMIN', dept: 'واحد فناوری اطلاعات و ارتباطات' },
        { username: 'expert', fullName: 'مهندس رضایی', role: 'EXPERT', dept: 'واحد فناوری اطلاعات و ارتباطات' },
        { username: 'manager', fullName: 'مهندس حسینی', role: 'MANAGER', dept: 'مدیریت پروژه بوشهر' }
      ]
    };
    
    fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2), "utf-8");
    res.json({ success: true, data: defaultData });
  } catch (error: any) {
    console.error("Database seed/load failure:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post("/api/db/save", (req, res) => {
  try {
    const { key, data } = req.body;
    let currentDb: any = {};
    
    if (fs.existsSync(DB_FILE)) {
      currentDb = JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
    }
    
    if (key) {
      currentDb[key] = data;
    } else {
      currentDb = data;
    }
    
    fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(currentDb, null, 2), "utf-8");
    res.json({ success: true, timestamp: new Date() });
  } catch (error: any) {
    console.error("Database write failure:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get("/api/db/test", (req, res) => {
  try {
    const startTime = Date.now();
    
    // Perform write-read connection loop confirmation
    const testPath = path.join(process.cwd(), "src/data/db_connection_test.tmp");
    fs.writeFileSync(testPath, JSON.stringify({ ping: "pong", testTime: new Date() }), "utf-8");
    fs.readFileSync(testPath, "utf-8");
    fs.unlinkSync(testPath);
    
    const latency = Date.now() - startTime;
    const dbSize = fs.existsSync(DB_FILE) ? (fs.statSync(DB_FILE).size / 1024).toFixed(2) : "0.00";
    
    res.json({
      success: true,
      status: "CONNECTED",
      dbType: "JSON Persistent Store Engine",
      latency: `${latency}ms`,
      fileSize: `${dbSize} KB`,
      dbPath: "/src/data/db_store.json",
      timestamp: new Date()
    });
  } catch (error: any) {
    res.json({
      success: false,
      status: "DISCONNECTED",
      error: error.message,
      timestamp: new Date()
    });
  }
});



// 2. Vite Middleware Setup representing client routing
async function initViteAndStatic() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite dev server mounted on Express");
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express application serving on http://0.0.0.0:${PORT}`);
  });
}

initViteAndStatic().catch((err) => {
  console.error("Failed to initialize server framework:", err);
});
