import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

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
  const { initiator } = req.body;
  const timestamp = new Date().toLocaleString("fa-IR", { timeZone: "Asia/Tehran" });
  
  // Return some structural steps demonstrating standard enterprise LDAP handshake
  const steps = [
    `[${timestamp}] INFO: Initiating AD-LDAP handshake for enterprise.local with DC Controller 'Active_Directory_PDC' at 192.168.30.2`,
    `[${timestamp}] INFO: Binding securely with principal account: cn=LDAP_Sync_Admin,ou=Special_Accounts,dc=enterprise,dc=local`,
    `[${timestamp}] SUCCESS: Secure TLS binding established on LDAPS port 636`,
    `[${timestamp}] INFO: Searching base OU=Corporate_Users,dc=enterprise,dc=local for active accounts`,
    `[${timestamp}] INFO: Found 250 active user objects, 12 security groups, 4 privilege organizational units`,
    `[${timestamp}] VERIFY: Verifying multi-factor status (MFA) attribute 'msDS-MFA-Enabled'`,
    `[${timestamp}] AUDIT: Found 4 accounts with isDomainAdmin=TRUE (s.yeganeh, a.hosseini, administrator, domain_sync)`,
    `[${timestamp}] SUCCESS: 250/250 user accounts and 14 privileged security matrix configurations synced to local IMS cache successfully.`
  ];

  res.json({
    success: true,
    initiator,
    timestamp,
    logs: steps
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
