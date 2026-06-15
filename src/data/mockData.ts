import { ITAsset, AssetType, ADUser, VirtualMachine, NetworkDevice, BackupJob, AuditPlan, RiskRegisterItem, PolicyDocument, ITSMTicket, TrainingRecord, EvidenceFile, NonConformity } from '../types';

export const INITIAL_ASSETS: ITAsset[] = [
  {
    id: 'as-1',
    name: 'HPE ProLiant DL380 Gen10',
    type: AssetType.SERVER,
    tag: 'TAG-HPE-G10-001',
    location: 'Rack A - Unit 12',
    status: 'ACTIVE',
    vendor: 'HPE',
    model: 'DL380 Gen10 Enterprise',
    purchaseDate: '2023-01-15',
    expiryDate: '2028-01-15',
    ipAddress: '192.168.50.10',
    specs: { 'CPU': 'Intel Xeon Gold 6248R x2', 'RAM': '512 GB DDR4', 'Storage': '16 TB SAS SSD Hardware RAID-10', 'Power': 'Dual 800W Redundant' }
  },
  {
    id: 'as-2',
    name: 'HPE ProLiant DL380 Gen7',
    type: AssetType.SERVER,
    tag: 'TAG-HPE-G7-002',
    location: 'Rack A - Unit 16',
    status: 'ACTIVE',
    vendor: 'HPE',
    model: 'DL380 Gen7 Legacy',
    purchaseDate: '2017-06-20',
    expiryDate: '2022-06-20', // Expired warranty - flagged in IMS audit
    ipAddress: '192.168.50.11',
    specs: { 'CPU': 'Intel Xeon E5649 x2', 'RAM': '128 GB DDR3', 'Storage': '4 TB SAS-2 RAID-5', 'Power': 'Dual 460W Redundant' }
  },
  {
    id: 'as-3',
    name: 'FortiGate 70F Edge Firewall',
    type: AssetType.FIREWALL,
    tag: 'TAG-FW-FORTI-70F',
    location: 'Rack A - Unit 24',
    status: 'ACTIVE',
    vendor: 'Fortinet',
    model: 'FortiGate 70F',
    purchaseDate: '2024-03-01',
    expiryDate: '2027-03-01',
    ipAddress: '192.168.50.1',
    specs: { 'Throughput': '10 Gbps', 'Ports': '8x GE RJ45, 2x Shared, 2x SFP WAN', 'OS': 'FortiOS v7.4.2', 'License': 'UDM UTM Suite Active' }
  },
  {
    id: 'as-4',
    name: 'MikroTik CCR2004 Access Router',
    type: AssetType.ROUTER,
    tag: 'TAG-RTR-MIKRO-001',
    location: 'Rack A - Unit 22',
    status: 'ACTIVE',
    vendor: 'MikroTik',
    model: 'CCR2004-16G-2S+',
    purchaseDate: '2022-10-10',
    expiryDate: '2026-10-10',
    ipAddress: '192.168.50.2',
    specs: { 'CPU': 'AL32400 Quad-core 1.7GHz', 'RAM': '4 GB', 'Ports': '16x 10/100/1000 ports, 2x 10G SFP+', 'OS': 'RouterOS v7.11' }
  }
];

export const INITIAL_VMS: VirtualMachine[] = [
  { id: 'vm-1', name: 'Active_Directory_PDC', hostName: 'HPE DL380 Gen10', vCPUs: 4, ramGb: 16, storageGb: 150, os: 'Windows Server 2022 Datacenter', ipAddress: '192.168.30.2', status: 'RUNNING', datastore: 'DS-SAN-SAS-1' },
  { id: 'vm-2', name: 'Active_Directory_BDC', hostName: 'HPE DL380 Gen7', vCPUs: 2, ramGb: 8, storageGb: 150, os: 'Windows Server 2022 Datacenter', ipAddress: '192.168.30.3', status: 'RUNNING', datastore: 'DS-LOCAL-SAS-G7' },
  { id: 'vm-3', name: 'Web_IIS_Portal', hostName: 'HPE DL380 Gen10', vCPUs: 4, ramGb: 16, storageGb: 200, os: 'Windows Server 2019', ipAddress: '192.168.30.40', status: 'RUNNING', datastore: 'DS-SAN-SAS-1' },
  { id: 'vm-4', name: 'Database_SQL_Production', hostName: 'HPE DL380 Gen10', vCPUs: 12, ramGb: 64, storageGb: 2048, os: 'Windows Server 2022 + MSSQL 2019', ipAddress: '192.168.30.15', status: 'RUNNING', datastore: 'DS-SAN-SSD-Premium' },
  { id: 'vm-5', name: 'Database_SQL_Replica', hostName: 'HPE DL380 Gen10', vCPUs: 12, ramGb: 64, storageGb: 2048, os: 'Windows Server 2022 + MSSQL 2019', ipAddress: '192.168.30.16', status: 'RUNNING', datastore: 'DS-SAN-SAS-1' },
  { id: 'vm-6', name: 'Corporate_ERP_System', hostName: 'HPE DL380 Gen10', vCPUs: 8, ramGb: 32, storageGb: 800, os: 'Rocky Linux 9.2 (Odoo ERP)', ipAddress: '192.168.30.50', status: 'RUNNING', datastore: 'DS-SAN-SSD-Premium' },
  { id: 'vm-7', name: 'CRM_Sales_Suite', hostName: 'HPE DL380 Gen10', vCPUs: 4, ramGb: 16, storageGb: 400, os: 'Ubuntu 22.04 LTS (Docker Pool)', ipAddress: '192.168.30.55', status: 'RUNNING', datastore: 'DS-SAN-SAS-1' },
  { id: 'vm-8', name: 'HR_Management_App', hostName: 'HPE DL380 Gen7', vCPUs: 2, ramGb: 8, storageGb: 200, os: 'Windows Server 2016 (IIS + ASP)', ipAddress: '192.168.30.60', status: 'RUNNING', datastore: 'DS-LOCAL-SAS-G7' },
  { id: 'vm-9', name: 'FileServer_DFS_01', hostName: 'HPE DL380 Gen10', vCPUs: 4, ramGb: 16, storageGb: 4096, os: 'Windows Server 2022', ipAddress: '192.168.30.10', status: 'RUNNING', datastore: 'DS-SAN-SAS-1' },
  { id: 'vm-10', name: 'FileServer_DFS_02', hostName: 'HPE DL380 Gen7', vCPUs: 4, ramGb: 12, storageGb: 4096, os: 'Windows Server 2019', ipAddress: '192.168.30.11', status: 'RUNNING', datastore: 'DS-LOCAL-SAS-G7' },
  { id: 'vm-11', name: 'Veeam_Backup_Proxy', hostName: 'HPE DL380 Gen10', vCPUs: 8, ramGb: 32, storageGb: 500, os: 'Windows Server 2022 (Veeam V12)', ipAddress: '192.168.50.80', status: 'RUNNING', datastore: 'DS-SAN-SAS-2' },
  { id: 'vm-12', name: 'Reverse_Proxy_Nginx', hostName: 'HPE DL380 Gen7', vCPUs: 2, ramGb: 4, storageGb: 80, os: 'Alpine Linux (Security Gateway)', ipAddress: '192.168.10.254', status: 'RUNNING', datastore: 'DS-LOCAL-SAS-G7' },
  { id: 'vm-13', name: 'Zabbix_PRTG_Monitoring', hostName: 'HPE DL380 Gen7', vCPUs: 4, ramGb: 12, storageGb: 300, os: 'Ubuntu 22.04 LTS', ipAddress: '192.168.50.90', status: 'RUNNING', datastore: 'DS-LOCAL-SAS-G7' },
];

export const INITIAL_SWITCHES: NetworkDevice[] = Array.from({ length: 12 }, (_, i) => ({
  id: `sw-${i + 1}`,
  name: i === 0 ? 'Core-Switch-3850' : i === 1 ? 'SW_ServerRoom_Stack_01' : `SW_Floor${Math.ceil(i/3)}_Access_0${(i % 3) + 1}`,
  ipAddress: `192.168.50.${101 + i}`,
  model: i === 0 ? 'Cisco Catalyst 3850-24S (Core Fiber Intersect)' : 'Cisco Catalyst 2960X-48FPD-L',
  firmwareVersion: i === 0 ? 'IOS-XE 16.12.5b' : 'IOS 15.2(2)E8',
  vlanRange: i === 0 ? '10,20,30,40,50,60' : '10,20,50',
  configurationBackupDate: '2026-06-01',
  status: 'ONLINE',
  portsCount: i === 0 ? 24 : 48
}));

export const INITIAL_USERS: ADUser[] = [
  { id: 'usr-1', username: 'syeganeh', fullName: 'سینا یگانه', department: 'فناوری اطلاعات و ارتباطات', email: 's.yeganeh@enterprise.local', isDomainAdmin: true, status: 'ACTIVE', lastSync: '2026-06-14 22:30', isPrivileged: true, mfaEnabled: true },
  { id: 'usr-2', username: 'm_dehghan', fullName: 'مریم دهقان', department: 'مالی و اداری', email: 'm.dehghan@enterprise.local', isDomainAdmin: false, status: 'ACTIVE', lastSync: '2026-06-14 22:30', isPrivileged: false, mfaEnabled: true },
  { id: 'usr-3', username: 'h_karimi', fullName: 'حمید کریمی', department: 'ممیزی و تضمین کیفیت', email: 'h.karimi@enterprise.local', isDomainAdmin: false, status: 'ACTIVE', lastSync: '2026-06-14 22:30', isPrivileged: true, mfaEnabled: true },
  { id: 'usr-4', username: 'a_hosseini', fullName: 'امیر حسینی', department: 'فناوری اطلاعات - پشتیبانی شبکه', email: 'a.hosseini@enterprise.local', isDomainAdmin: true, status: 'ACTIVE', lastSync: '2026-06-14 22:30', isPrivileged: true, mfaEnabled: true },
  { id: 'usr-5', username: 'z_rezaei', fullName: 'زهرا رضایی', department: 'فروش و بازاریابی', email: 'z.rezaei@enterprise.local', isDomainAdmin: false, status: 'ACTIVE', lastSync: '2026-06-14 22:30', isPrivileged: false, mfaEnabled: false },
  { id: 'usr-6', username: 'k_ahmadi', fullName: 'کوروش احمدی', department: 'تولید و برنامه‌ریزی', email: 'k.ahmadi@enterprise.local', isDomainAdmin: false, status: 'ACTIVE', lastSync: '2026-06-14 22:30', isPrivileged: false, mfaEnabled: false },
  { id: 'usr-7', username: 'f_nobakht', fullName: 'فریبرز نوبخت', department: 'مدیریت ارشد', email: 'f.nobakht@enterprise.local', isDomainAdmin: false, status: 'ACTIVE', lastSync: '2026-06-14 22:30', isPrivileged: false, mfaEnabled: true },
];

export const INITIAL_BACKUPS: BackupJob[] = [
  { id: 'b-1', name: 'Database_Backup_Hourly_Log', source: 'Database_SQL_Production', target: 'Enterprise NAS RAID-6 Storage', schedule: 'ساعتی (هر ۴ ساعت)', rpoHours: 4, rtoMinutes: 30, lastRunStatus: 'SUCCESS', lastRunTime: '2026-06-14 23:00', restoreTestedDate: '2026-06-10', restoreSuccessRate: 100 },
  { id: 'b-2', name: 'ActiveDirectory_State_Backup', source: 'Active_Directory_PDC & BDC', target: 'HPE DL380 G10 Hot Storage Block', schedule: 'روزانه (ساعت ۲ بامداد)', rpoHours: 24, rtoMinutes: 60, lastRunStatus: 'SUCCESS', lastRunTime: '2026-06-14 02:00', restoreTestedDate: '2026-06-12', restoreSuccessRate: 100 },
  { id: 'b-3', name: 'FileServer_DFS_Mirror_Weekly', source: 'FileServer_DFS_01', target: 'Offsite Cloud Backup Gateway', schedule: 'هفتگی (جمعه‌ها ساعت ۲۲)', rpoHours: 168, rtoMinutes: 480, lastRunStatus: 'WARNING', lastRunTime: '2026-06-12 22:00', restoreTestedDate: '2026-06-01', restoreSuccessRate: 98 },
  { id: 'b-4', name: 'ERP_Postgres_Full_Daily', source: 'Corporate_ERP_System', target: 'Enterprise NAS RAID-6 Storage', schedule: 'روزانه (ساعت ۱ بامداد)', rpoHours: 24, rtoMinutes: 120, lastRunStatus: 'SUCCESS', lastRunTime: '2026-06-14 01:00', restoreTestedDate: '2026-06-13', restoreSuccessRate: 100 }
];

export const INITIAL_AUDIT_PLANS: AuditPlan[] = [
  { id: 'aud-1', title: 'ممیزی خارجی سالانه ISO 27001:2022', type: 'ISO27001', leadAuditor: 'دکتر علیرضا رحیمی (شرکت IMQ)', startDate: '2026-06-16', endDate: '2026-06-19', status: 'PLANNED', checklistsCount: 15, nonconformitiesCount: 2 },
  { id: 'aud-2', title: 'ممیزی فرآیندی داخلی تضمین کیفیت ISO 9001:2015', type: 'ISO9001', leadAuditor: 'مهندس حمید کریمی (تیم مدیریت کیفیت)', startDate: '2026-06-10', endDate: '2026-06-12', status: 'COMPLETED', checklistsCount: 10, nonconformitiesCount: 1 },
  { id: 'aud-3', title: 'ارزیابی خودآزمایی امنیت اطلاعات دایره فتا', type: 'INTERNAL', leadAuditor: 'سینا یگانه (رئیس انفورماتیک)', startDate: '2026-06-01', endDate: '2026-06-04', status: 'COMPLETED', checklistsCount: 8, nonconformitiesCount: 0 }
];

export const INITIAL_NONCONFORMITIES: NonConformity[] = [
  {
    id: 'nc-1',
    auditId: 'aud-2',
    description: 'ردپای منقضی شدن گارانتی سرور فیزیکی HPE DL380 G7 (فاقد پوشش پشتیبانی معتبر از سوی فروشنده یا قرارداد سرویس نگهداری سالانه)',
    clause: '8.1 (کنترل عملیات - ISO 9001)',
    raisedBy: 'حمید کریمی',
    owner: 'مدیریت فناوری اطلاعات (س. یگانه)',
    status: 'RESOLVED_PENDING_EFFECTIVENESS',
    correctiveAction: 'انتقال ۲ ماشین مجازی غیر حساسیتی باقیمانده به هاست DL380 Gen10 و ثبت این سرور فیزیکی به عنوان استندبای اضطراری غیر عملیاتی.',
    preventiveAction: 'بازخرید قرارداد گارانتی قطعات برای سرورهای فیزیکی کمتر از ۵ سال سن و غیرفعال‌سازی تجهیزات با عمر بالای ۹ سال.',
    targetDate: '2026-06-18',
    effectivenessEvaluation: 'بسیار اثربخش؛ کلیه سرویس‌ها به هاست امن G10 منتقل شد و مانیتورینگ PRTG قطع دسترسی فیزیکی را تایید می‌کند.'
  },
  {
    id: 'nc-2',
    auditId: 'aud-1',
    description: 'عدم فعال‌سازی تأیید هویت دو مرحله‌ای (MFA) برای برخی از کاربران نیمه ممتاز در بخش اداری و مالی با دسترسی مستقیم به پوشه‌ کارهای شبکه اکتیو دایرکتوری.',
    clause: 'A.8.5 (مدیریت دسترسی امن - ISO 27001)',
    raisedBy: 'دکتر علیرضا رحیمی',
    owner: 'ممیزی و تضمین کیفیت (ح. کریمی)',
    status: 'OPEN',
    targetDate: '2026-06-25',
  }
];

export const INITIAL_RISKS: RiskRegisterItem[] = [
  { id: 'r-1', category: 'INFRASTRUCTURE', description: 'خرابی سخت‌افزاری سرور فیزیکی DL380 G7 به علت استهلاک شدید منابع تغذیه اصلی و عمر بالای برد اصلی.', likelihood: 4, impact: 4, score: 16, treatmentPlan: 'برنامه‌ریزی برای انتقال نهایی تمامی ۱۳ ماشین مجازی به بستر یکپارچه HPE Gen10 و خرید سرور فیزیکی جدید جایگزین.', owner: 'مدیریت زیرساخت (س. یگانه)', status: 'MONITORED' },
  { id: 'r-2', category: 'SECURITY', description: 'مسیرهای ورودی از طریق ایمیل‌های آلوده و مهندسی معکوس گذرواژه‌های فاقد سختی بالا.', likelihood: 3, impact: 5, score: 15, treatmentPlan: 'اجبار سیاست دوره‌ای اکتیو دایرکتوری جهت افزایش طول کلمات عبور به ۱۲ کاراکتر و اجرای وبینارهای پیاپی فیشینگ برای ۲۵۰ کاربر نهایی.', owner: 'حفاظت اطلاعات و حراست IT', status: 'IDENTIFIED' },
  { id: 'r-3', category: 'COMPLIANCE', description: 'تخطی از بندهای پدافند غیرعامل به سبب کمبود بکاپ‌های فیزیکی مجزا آفلاین در خارج از ساختمان اصلی مرکز داده.', likelihood: 2, impact: 5, score: 10, treatmentPlan: 'نصب مجدد لایسنس کپی دیسک روی Tape پشتیبان در انبار ضدحریق ضلع جنوبی در هفته اول هر ماه.', owner: 'مسئول بکاپ (م. دهقان)', status: 'TREATED' }
];

export const CONTROLLED_DOCUMENTS: PolicyDocument[] = [
  { id: 'doc-1', title: 'خط‌مشی امنیت اطلاعات سازمان (Information Security Policy)', code: 'IMS-POL-IS-01', type: 'POLICY', version: '3.0', approvedBy: 'هیات مدیره ارشد', status: 'APPROVED', lastUpdated: '2026-03-10' },
  { id: 'doc-2', title: 'دستورالعمل جامع پشتیبان‌گیری و بازیابی فتا (Veeam DR Procedure)', code: 'IMS-PRC-BK-04', type: 'PROCEDURE', version: '2.1', approvedBy: 'رئیس انفورماتیک', status: 'APPROVED', lastUpdated: '2026-05-18' },
  { id: 'doc-3', title: 'فرم الکترونیک واگذاری دارایی‌های سخت‌افزاری به کاربران', code: 'IMS-FRM-AST-12', type: 'FORM', version: '1.0', approvedBy: 'مدیر تضمین کیفیت', status: 'APPROVED', lastUpdated: '2025-09-01' },
  { id: 'doc-4', title: 'طرح واکنش امنیتی به نفوذ و حوادث سایبری (Incident Response)', code: 'IMS-WRI-SEC-09', type: 'WORK_INSTRUCTION', version: '1.5', approvedBy: 'کمیته راهبردی امنیت', status: 'APPROVED', lastUpdated: '2026-01-20' },
];

export const ITSM_TICKETS: ITSMTicket[] = [
  { id: 't-1', type: 'INCIDENT', title: 'اختلال شدید در دسترسی پورت‌های دسترسی سوئیچ کابینت طبقه دوم به پوشه اشتراکی DFS مالی', priority: 'CRITICAL', reporter: 'مریم دهقان', assignee: 'امیر حسینی', status: 'WORK_IN_PROGRESS', createdAt: '2026-06-14 10:15' },
  { id: 't-2', type: 'CHANGE', title: 'درخواست اضطراری ارتقای رم ماشین مجازی دیتابیس CRM از ۱۶ به ۳۲ گیگابایت برای بهینه‌سازی پرفورمنس پردازشی', priority: 'HIGH', reporter: 'سینا یگانه', assignee: 'امیر حسینی', status: 'NEW', createdAt: '2026-06-14 21:00' },
  { id: 't-3', type: 'PROBLEM', title: 'تکرار مداوم خطای عدم شناسایی گواهی SSL در کلاینت‌های مستقر در پلتفرم وب‌سایت مرکز داده', priority: 'MEDIUM', reporter: 'زهرا رضایی', assignee: 'سینا یگانه', status: 'RESOLVED', createdAt: '2026-06-11 14:00', closedAt: '2026-06-12 18:30' }
];

export const TRAINING_PLANS: TrainingRecord[] = [
  { id: 'trn-1', title: 'مباحث پیشرفته ارتقای امنیت سایبری کاربران مرکز داده (دوره خودآگاهی)', instructor: 'سینا یگانه', date: '2026-06-08', participantsCount: 220, effectivenessScore: 92, status: 'COMPLETED' },
  { id: 'trn-2', title: 'آشنایی با الگوهای طراحی کنترل‌های ممیزی خارجی ISO 27001 جهت مدیران فرآیندها', instructor: 'دکتر علیرضا رحیمی', date: '2026-06-25', participantsCount: 15, status: 'SCHEDULED' }
];

export const AUDIT_EVIDENCE: EvidenceFile[] = [
  { id: 'ev-1', title: 'تصویر وضعیت رک شماره ۱ اتاق سرور و کابل‌کشی استاندارد', type: 'IMAGE', filePath: '/assets/rack_evidence_ok.png', uploadedBy: 'امیر حسینی', uploadDate: '2026-06-02', tags: ['رک', 'سخت افزار', 'شواهد فیزیکی'], fileSizeMb: 3.2, referenceId: 'as-1' },
  { id: 'ev-2', title: 'نسخه پشتیبان تاییدیه لاگ رویدادهای فایروال FortiGate در قالب گزارش متنی', type: 'LOG_FILE', filePath: '/assets/fortigate_logs_audit.txt', uploadedBy: 'سینا یگانه', uploadDate: '2026-06-13', tags: ['فایروال', 'لاگ وقایع', 'A.8.5'], fileSizeMb: 12.8, referenceId: 'nc-2' }
];
