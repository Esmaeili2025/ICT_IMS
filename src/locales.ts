export interface Translations {
  appName: string;
  appDescription: string;
  langPersian: string;
  langEnglish: string;
  companyName: string;
  projectName: string;
  preparedBy: string;
  dashboard: string;
  assets: string;
  users: string;
  infrastructure: string;
  network: string;
  backup: string;
  audits: string;
  risks: string;
  documents: string;
  itsm: string;
  training: string;
  evidence: string;
  architecture: string;

  // Overview / General Stats
  complianceScore: string;
  activeAssets: string;
  domainAdmins: string;
  openRisks: string;
  pendingAudits: string;
  backupHealth: string;
  openIncidents: string;
  recentLogs: string;
  infrastructureUtilization: string;
  backupSuccessRate: string;

  // Columns & Headers
  name: string;
  type: string;
  status: string;
  ipAddress: string;
  location: string;
  action: string;
  lastSync: string;
  assignedTo: string;
  vendor: string;
  model: string;
  purchaseDate: string;
  vCPUs: string;
  ramGb: string;
  storageGb: string;
  datastore: string;
  hosts: string;
  vms: string;
  vlan: string;
  portsCount: string;
  lastRunStatus: string;
  lastRunTime: string;
  syncNow: string;
  testConnection: string;

  // Audits & Risks
  title: string;
  auditType: string;
  auditor: string;
  date: string;
  targetDate: string;
  likelihood: string;
  impact: string;
  riskScore: string;
  treatmentPlan: string;
  owner: string;
  nonconformities: string;
  correctiveActions: string;
  clause: string;
  evidenceTags: string;

  // Documents & ITSM
  documentCode: string;
  version: string;
  approvedBy: string;
  priority: string;
  assignee: string;
  reporter: string;
  createdAt: string;

  // Controls & Action Buttons
  addAsset: string;
  addUser: string;
  uploadEvidence: string;
  generateReport: string;
  exportPdf: string;
  exportExcel: string;
  aiAssist: string;
  close: string;
  save: string;
  search: string;
  filterAll: string;
  languageSelect: string;

  // Integration Simulator Labels
  connectedToAD: string;
  connectedToVeeam: string;
  connectedToESXi: string;
  connectedToFortiGate: string;
  integrationStatus: string;
  logOutput: string;
  simulateAdSync: string;
  simulateVeeamRun: string;
}

export const farsiTranslations: Translations = {
  appName: "پرتال IMS شرکت عمران آذرستان (پروژه بوشهر)",
  companyName: "شرکت عمران آذرستان",
  projectName: "پروژه بوشهر",
  preparedBy: "واحد فناوری اطلاعات و ارتباطات",
  appDescription: "سیستم یکپارچه سازمانی مدیریت تجهیزات IT، کنترل دسترسی، امنیت شبکه و ارزیابی استانداردهای ISO 9001 و ISO 27001",
  langPersian: "فارسی",
  langEnglish: "English",
  dashboard: "داشبورد مدیریتی",
  assets: "مدیریت دارایی‌ها (Asset)",
  users: "کنترل کاربران و دایرکتوری",
  infrastructure: "مدیریت زیرساخت مجازی",
  network: "مدیریت شبکه و تجهیزات",
  backup: "پشتیبان‌گیری (Veeam)",
  audits: "ممیزی یکپارچه (IMS)",
  risks: "مدیریت ریسک‌های امنیتی",
  documents: "اسناد و مکتوبات IMS",
  itsm: "پشتیبانی و فرایندهای ITSM",
  training: "مدیریت آموزش فتا",
  evidence: "شواهد و مستندات مالتی‌مدیا",
  architecture: "معماری سیستم و فازها",

  complianceScore: "امتیاز انطباق استاندارد",
  activeAssets: "دارایی‌های شبکه فعال",
  domainAdmins: "مدیران ارشد دامنه (Admins)",
  openRisks: "ریسک‌های باز و فعال",
  pendingAudits: "ممیزی‌های در دست اقدام",
  backupHealth: "وضعیت بکاپ‌های دیسک",
  openIncidents: "حوادث فعال و تیکت‌ها",
  recentLogs: "آخرین گزارش وقایع امنیتی (Audit Logs)",
  infrastructureUtilization: "میزان بهره‌وری زیرساخت فیزیکی",
  backupSuccessRate: "نرخ موفقیت بازیابی اطلاعات",

  name: "نام دارایی / عنوان",
  type: "نوع دارایی",
  status: "وضعیت",
  ipAddress: "آدرس IP",
  location: "محل قرارگیری / رک",
  action: "عملیات",
  lastSync: "آخرین همگام‌سازی",
  assignedTo: "تخصیص داده شده به",
  vendor: "سازنده / برند",
  model: "مدل دستگاه",
  purchaseDate: "تاریخ خرید",
  vCPUs: "هسته CPU",
  ramGb: "رم (گیگابایت)",
  storageGb: "فضای دیسک (گیگابایت)",
  datastore: "دیتااستور ذخیره‌ساز",
  hosts: "هاست‌های فیزیکی ESXi",
  vms: "ماشین‌های مجازی فعال",
  vlan: "شبکه VLAN",
  portsCount: "تعداد پورت‌های فعال",
  lastRunStatus: "آخرین وضعیت اجرا",
  lastRunTime: "زمان اجرای قبلی",
  syncNow: "همگام‌سازی فعال",
  testConnection: "تست ارتباط با API",

  title: "عنوان فعالیت",
  auditType: "نوع ممیزی",
  auditor: "سرممیز / مسئول",
  date: "تاریخ ممیزی",
  targetDate: "مهلت اقدام اصلاحی",
  likelihood: "احتمال وقوع",
  impact: "شدت اثر",
  riskScore: "شاخص نهایی ریسک",
  treatmentPlan: "کاهش ریسک تجویز شده",
  owner: "مالک ریسک / واحد",
  nonconformities: "عدم انطباق‌های ممیزی",
  correctiveActions: "اقدام اصلاحی و پیشگیرانه (CAPA)",
  clause: "بند استاندارد",
  evidenceTags: "برچسب‌های مدرک دیجیتال",

  documentCode: "شناسه سند سازمانی",
  version: "نسخه سند",
  approvedBy: "تایید کننده مجاز",
  priority: "اولویت تیکت",
  assignee: "کارشناس تخصیص یافته",
  reporter: "گزارش دهنده",
  createdAt: "تاریخ ایجاد",

  addAsset: "افزودن دارایی جدید",
  addUser: "ثبت کاربر در اکتیو دایرکتوری",
  uploadEvidence: "بارگذاری شواهد مستند ممیزی",
  generateReport: "تولید گزارش جامع به فارسی",
  exportPdf: "خروجی PDF رسمی",
  exportExcel: "دانلود فایل Excel دارایی‌ها",
  aiAssist: "دستیار ممیزی هوشمند AI",
  close: "بستن",
  save: "ذخیره تغییرات",
  search: "جستجو در دیتابیس...",
  filterAll: "نمایش همه موارد",
  languageSelect: "تغییر زبان پرتال (Localization)",

  connectedToAD: "اتصال موفق به Active Directory",
  connectedToVeeam: "اتصال موفق به سیستم Veeam B&R",
  connectedToESXi: "اتصال موفق به سرویس VMware vCenter",
  connectedToFortiGate: "اتصال موفق به فایروال FortiGate",
  integrationStatus: "وضعیت اتصال‌های خارجی سازمان",
  logOutput: "گزارش زنده وب‌سرویس (Log Console)",
  simulateAdSync: "همگام‌سازی اضطراری اکتیودایرکتوری",
  simulateVeeamRun: "بارگذاری آخرین گزارش کارهای بکاپ بومی",
};

export const englishTranslations: Translations = {
  appName: "Omran Azarestan IMS Portal (Bushehr Project)",
  companyName: "Omran Azarestan Co.",
  projectName: "Bushehr Project",
  preparedBy: "ICT Administration Department",
  appDescription: "Integrated corporate system for dynamic IT Asset Tracking, LDAP governance, Network Security and ISO 9001/ISO 27001 Auditor checklists.",
  langPersian: "Persian (Farsi)",
  langEnglish: "English",
  dashboard: "Management Dashboard",
  assets: "Asset Management",
  users: "Identity & LDAP Controls",
  infrastructure: "Virtual Infrastructure",
  network: "Network Management",
  backup: "Veeam Backup Registry",
  audits: "IMS Audit Planning",
  risks: "Security Risk Register",
  documents: "IMS Controlled Documents",
  itsm: "ITSM Processes",
  training: "Specialized Training Plans",
  evidence: "Multimedia Evidence Chest",
  architecture: "System Architecture Docs",

  complianceScore: "IMS Compliance Score",
  activeAssets: "Active Network Assets",
  domainAdmins: "Privileged Domain Admins",
  openRisks: "Active Tracked Risks",
  pendingAudits: "Pending ISO Audits",
  backupHealth: "Veeam Policy Health",
  openIncidents: "Active ITSM Incidents",
  recentLogs: "Live Core System Audit Trail",
  infrastructureUtilization: "ESXi HW Resource Commits",
  backupSuccessRate: "RTO Restoration Confidence",

  name: "Asset / Title Name",
  type: "Asset Category",
  status: "Status",
  ipAddress: "IP Address",
  location: "Physical / Rack Location",
  action: "Action",
  lastSync: "Last Directory Sync",
  assignedTo: "Assigned Representative",
  vendor: "Manufacturer",
  model: "Model / Suffix",
  purchaseDate: "Acquisition Date",
  vCPUs: "vCPU Cores",
  ramGb: "RAM (GB)",
  storageGb: "Disk Size (GB)",
  datastore: "Assigned Datastore",
  hosts: "Physical ESXi Hosts",
  vms: "Active Hosted VMs",
  vlan: "Configured VLAN",
  portsCount: "Total Patch Ports",
  lastRunStatus: "Policy Last Status",
  lastRunTime: "Previous Backup Finish",
  syncNow: "Sync Now",
  testConnection: "Ping API Connection",

  title: "Activity Title / Clause",
  auditType: "Assessment Type",
  auditor: "Lead Auditor / Spec",
  date: "Audit Conduct Date",
  targetDate: "Target Action Deadline",
  likelihood: "Likelihood Level",
  impact: "SLA Impact Rating",
  riskScore: "Total Vulnerability Index",
  treatmentPlan: "Risk Treatment Response",
  owner: "Risk Custodian Room",
  nonconformities: "Audit Nonconformities",
  correctiveActions: "CAPA Execution Registry",
  clause: "Standard Clause Ref",
  evidenceTags: "Evidence System Tags",

  documentCode: "Controlled Doc Sequence",
  version: "Document Revision",
  approvedBy: "Approver Signature",
  priority: "Ticket Priority",
  assignee: "Handling Engineer",
  reporter: "Client User Name",
  createdAt: "Created Datetime",

  addAsset: "Provision New Asset",
  addUser: "Populate AD Record",
  uploadEvidence: "Upload Multimedia Evidence",
  generateReport: "Execute Core Translation Report",
  exportPdf: "Export Official PDF",
  exportExcel: "Download Excel Summary",
  aiAssist: "Verify Compliance with AI Agent",
  close: "Dismiss",
  save: "Commit Changes",
  search: "Query corporate dataset...",
  filterAll: "Expose Entire Stack",
  languageSelect: "Toggle Localized Interface",

  connectedToAD: "Successfully Connected to Active Directory LDAP",
  connectedToVeeam: "Successfully Connected to Veeam Enterprise Manager",
  connectedToESXi: "Successfully Connected to VMware Horizon / ESXi hosts",
  connectedToFortiGate: "Successfully Connected to FortiOS Rest Daemon",
  integrationStatus: "External APIs Connection State",
  logOutput: "Real-time Operations Logging Daemon",
  simulateAdSync: "Trigger Urgent Active Directory sync",
  simulateVeeamRun: "Retrieve Veeam job run records from terminal",
};
