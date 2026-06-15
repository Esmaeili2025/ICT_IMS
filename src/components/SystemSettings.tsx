import React, { useState, useRef } from 'react';
import { 
  Download, Upload, Settings, RefreshCw, FileSpreadsheet, 
  Check, AlertCircle, FileJson, Trash2, Image, ShieldAlert, Database 
} from 'lucide-react';
import { ITAsset, ADUser, VirtualMachine, BackupJob, RiskRegisterItem, NonConformity, PolicyDocument, ITSMTicket, TrainingRecord, EvidenceFile } from '../types';

interface SystemSettingsProps {
  isPersian: boolean;
  currentUser: { username: string; fullName: string; role: 'ADMIN' | 'MANAGER' | 'EXPERT' };
  logo: string | null;
  onLogoUpload: (logoDataUrl: string) => void;
  onResetLogo: () => void;
  // Core system states to read/write for Full Backup/Restore & Bulk import
  assets: ITAsset[];
  setAssets: React.Dispatch<React.SetStateAction<ITAsset[]>>;
  users: ADUser[];
  setUsers: React.Dispatch<React.SetStateAction<ADUser[]>>;
  vms: VirtualMachine[];
  setVms: React.Dispatch<React.SetStateAction<VirtualMachine[]>>;
  backups: BackupJob[];
  setBackups: React.Dispatch<React.SetStateAction<BackupJob[]>>;
  risks: RiskRegisterItem[];
  setRisks: React.Dispatch<React.SetStateAction<RiskRegisterItem[]>>;
  nonconformities: NonConformity[];
  setNonconformities: React.Dispatch<React.SetStateAction<NonConformity[]>>;
  tickets: ITSMTicket[];
  setTickets: React.Dispatch<React.SetStateAction<ITSMTicket[]>>;
  documents: PolicyDocument[];
  setDocuments: React.Dispatch<React.SetStateAction<PolicyDocument[]>>;
  training: TrainingRecord[];
  setTraining: React.Dispatch<React.SetStateAction<TrainingRecord[]>>;
  evidence: EvidenceFile[];
  setEvidence: React.Dispatch<React.SetStateAction<EvidenceFile[]>>;
}

export default function SystemSettings({
  isPersian,
  currentUser,
  logo,
  onLogoUpload,
  onResetLogo,
  assets, setAssets,
  users, setUsers,
  vms, setVms,
  backups, setBackups,
  risks, setRisks,
  nonconformities, setNonconformities,
  tickets, setTickets,
  documents, setDocuments,
  training, setTraining,
  evidence, setEvidence
}: SystemSettingsProps) {
  const [selectedSection, setSelectedSection] = useState<string>('assets');
  const [inputText, setInputText] = useState<string>('');
  const [importType, setImportType] = useState<'JSON' | 'CSV'>('CSV');
  const [importStatus, setImportStatus] = useState<{ success?: boolean; message?: string } | null>(null);
  const [backupStatus, setBackupStatus] = useState<string | null>(null);
  
  // Database connection check states
  const [testingDb, setTestingDb] = useState(false);
  const [testDbResult, setTestDbResult] = useState<any>(null);

  const handleTestDbConnection = async () => {
    setTestingDb(true);
    setTestDbResult(null);
    try {
      const response = await fetch('/api/db/test');
      const result = await response.json();
      setTestDbResult(result);
    } catch (err: any) {
      setTestDbResult({
        success: false,
        status: "DISCONNECTED",
        error: err.message
      });
    } finally {
      setTimeout(() => setTestingDb(false), 600);
    }
  };
  
  const logoInputRef = useRef<HTMLInputElement>(null);
  const backupInputRef = useRef<HTMLInputElement>(null);

  // Helper dictionary for sections
  const sectionsInfo: Record<string, { labelFa: string; labelEn: string; sampleCsv: string; sampleJson: string }> = {
    assets: {
      labelFa: 'تجهیزات سخت‌افزاری و دارایی‌ها (Asset)',
      labelEn: 'IT Assets Inventory',
      sampleCsv: 'name,type,status,ipAddress,location,assignedTo,vendor,model\nروتر لبه فورتی‌گیت,FIREWALL,ACTIVE,192.168.10.1,Rack C-12,مهندس بهرامی,Fortinet,FG-100F\nسرور مانیتورینگ زابیکس,SERVER,ACTIVE,192.168.10.20,Rack A-4,مهندس احمدی,HP,DL380 Gen10',
      sampleJson: '[\n  {\n    "name": "سوییچ لایه ۳ هسته",\n    "type": "SWITCH",\n    "status": "ACTIVE",\n    "ipAddress": "192.168.10.5",\n    "location": "Rack B-2",\n    "assignedTo": "مهندس نیک‌بین",\n    "vendor": "Cisco",\n    "model": "Catalyst 9300"\n  }\n]'
    },
    users: {
      labelFa: 'پرسنل اکتیو دایرکتوری (AD Users)',
      labelEn: 'Active Directory Staff',
      sampleCsv: 'fullName,username,department,email,isDomainAdmin,mfaEnabled\nمهندس حمید علوی,h_alavi,انفورماتیک,h_alavi@azarestan.co,true,true\nسید ضیا هاشمی,z_hashemi,مالی و تضمین کیفیت,z_hashemi@azarestan.co,false,true',
      sampleJson: '[\n  {\n    "fullName": "سارا خسروی",\n    "username": "s_khosravi",\n    "department": "منابع انسانی و توسعه",\n    "email": "s_khosravi@azarestan.co",\n    "isDomainAdmin": false,\n    "mfaEnabled": true\n  }\n]'
    },
    vms: {
      labelFa: 'ماشین‌های مجازی زیرساخت (VMs)',
      labelEn: 'Virtual Machines Cluster',
      sampleCsv: 'name,status,ipAddress,vCPUs,ramGb,storageGb,datastore,host\nActive Directory DC,RUNNING,172.16.5.10,4,8,150,Datastore-Fast-A,ESXi-Node-01\nIIS Web Server,STOPPED,172.16.5.15,4,16,200,Datastore-Fast-A,ESXi-Node-02',
      sampleJson: '[\n  {\n    "name": "SQL Database Server",\n    "status": "RUNNING",\n    "ipAddress": "172.16.5.40",\n    "vCPUs": 8,\n    "ramGb": 32,\n    "storageGb": 500,\n    "datastore": "SAN-Storage-Pool",\n    "host": "ESXi-Node-03"\n  }\n]'
    },
    backup: {
      labelFa: 'سیاست‌های بکاپ‌گیری (Veeam Jobs)',
      labelEn: 'Veeam Backup Registry',
      sampleCsv: 'name,targetDevice,frequency,scheduleTime,lastRunStatus,lastRunTime\nبکاپ روزانه دیتابیس مالی,SQL-Server-2022,DAILY,23:00,SUCCESS,1405/03/24\nپشتیبان آرشیو آفلاین مستندات,Storage-SAN,WEEKLY,22:00,WARNING,1405/03/20',
      sampleJson: '[\n  {\n    "name": "بکاپ ماشین‌‌های مجازی دامین",\n    "targetDevice": "Veeam-NAS-Store",\n    "frequency": "DAILY",\n    "scheduleTime": "01:30",\n    "lastRunStatus": "SUCCESS",\n    "lastRunTime": "1405/03/25"\n  }\n]'
    },
    risks: {
      labelFa: 'ریسک‌های ممیزی شده (Audit Risks)',
      labelEn: 'Security Risk Register',
      sampleCsv: 'title,category,likelihood,impact,threatScenario,treatmentPlan,owner\nعدم مانیتورینگ دما در اتاق سرور بوشهر,SECURITY,4,4,افزایش ناگهانی دما و خاموشی ناخواسته سخت‌افزارها,نصب حسگرهای اگزوز دما متصل به هشدار پیامکی,فناوری اطلاعات و امنیت\nضغف گذرواژه کاربران دایرکتوری,COMPLIANCE,3,4,نفوذ مهاجم و دسترسی به اطلاعات کلاینت‌ها,اجباری کردن پیچیدگی کاراکترها و سیستم MFA,فناوری اطلاعات و امنیت',
      sampleJson: '[\n  {\n    "title": "عدم وجود برق اضطراری پایدار برای ترمینال",\n    "category": "INFRASTRUCTURE",\n    "likelihood": 3,\n    "impact": 5,\n    "threatScenario": "قطع کلی شبکه کارگاه بوشهر هنگام قطع برق عمومی",\n    "treatmentPlan": "تهیه و موازی‌سازی دستگاه UPS و دیزل ژنراتور دوم کارگاه",\n    "owner": "پشتیبانی کارگاهی و پروژه"\n  }\n]'
    },
    nonconformities: {
      labelFa: 'عدم انطباق‌های کیفی (NonConformities)',
      labelEn: 'Audit NonConformities',
      sampleCsv: 'auditTitle,clause,description,severity,correctiveAction,status\nممیزی کیفی بهار ۱۴۰۵,A.8.20,عدم الصاق برچسب‌های اموال روی برخی تجهیزات مستقر در کارگاه ممیزی شده,MINOR,الزام مسئول محلی به پیاده‌سازی پلاک و برچسب‌های امتنانی,OPEN',
      sampleJson: '[\n  {\n    "auditTitle": "ممیزی سالانه ISO 27001",\n    "clause": "A.5.15",\n    "description": "کامل نبودن فرم‌های تعهد عدم افشای اطلاعات پرسنل جدیدالورود شرکت",\n    "severity": "MAJOR",\n    "correctiveAction": "برگزاری جلسه فوری با منابع انسانی و تصحیح قراردادهای مکتوب",\n    "status": "OPEN"\n  }\n]'
    },
    tickets: {
      labelFa: 'تیکت‌های حوادث و پشتیبانی (ITSM Tickets)',
      labelEn: 'ITSM Support Tickets',
      sampleCsv: 'title,type,priority,status,reporter,assignee,createdAt\nقطعی کابل فیبر نوری بخش مانیتورینگ,INCIDENT,CRITICAL,OPEN,مهندس خسروی,مهندس غفاری,۱۴۰۵/۰۳/۱۵\nدرخواست اینترنت مجزا برای بخش تضمین کیفیت,SERVICE_REQUEST,MEDIUM,IN_PROGRESS,مهندس علوی,مهندس احمدی,۱۴۰۵/۰۳/۲۲',
      sampleJson: '[\n  {\n    "title": "خطای لایسنس سیستم پشتیبان‌گیری Veeam",\n    "type": "INCIDENT",\n    "priority": "HIGH",\n    "status": "OPEN",\n    "reporter": "اپراتور بکاپ",\n    "assignee": "مهندس بهرامی",\n    "createdAt": "۱۴۰۵/۰۳/۲۵"\n  }\n]'
    },
    documents: {
      labelFa: 'اسناد کنترل شده کیفی (Policy Documents)',
      labelEn: 'IMS Quality Documents',
      sampleCsv: 'title,code,version,status,approvedBy\nخط‌مشی امنیت سایبری شرکت عمران آذرستان,ISMS-POL-01,v2.4,APPROVED,واحد فناوری اطلاعات و امنیت\nدستورالعمل کنترل و پایش تجهیزات IT,ISMS-PRC-08,v1.1,DRAFT,واحد تضمین کیفیت',
      sampleJson: '[\n  {\n    "title": "سیاست پشتیبان‌گیری و بازیابی اطلاعات حیاتی",\n    "code": "ISMS-POL-04",\n    "version": "v1.2",\n    "status": "APPROVED",\n    "approvedBy": "مدیریت ارشد ممیزی"\n  }\n]'
    },
    training: {
      labelFa: 'دوره‌های آموزشی فتا و امنیت (Trainings)',
      labelEn: 'Security Training Records',
      sampleCsv: 'courseName,trainer,date,attendeesCount,status,hours\nآشنایی با مهندسی اجتماعی و حملات فیشینگ,مهندس حسینی,۱۴۰۵/۰۲/۱۵,۴۵,COMPLETED,۴\nالزامات امنیتی افتا در سیستم‌های صنعتی و کارگاهی,دکتر صادقی,۱۴۰۵/۰۳/۲۸,۳۰,PLANNED,۸',
      sampleJson: '[\n  {\n    "courseName": "امنیت کلاینت‌ها و محافظت از رمزهای عبور",\n    "trainer": "مهندس احمدی",\n    "date": "۱۴۰۵/۰۴/۰۲",\n    "attendeesCount": 20,\n    "status": "PLANNED",\n    "hours": 2\n  }\n]'
    },
    evidence: {
      labelFa: 'شواهد ممیزی و گواهی‌ها (Audit Evidence)',
      labelEn: 'Multimedia Evidence Files',
      sampleCsv: 'title,fileType,size,uploadedBy,date,tags\nتصویر فرم ممیزی تکمیل شده فروردین ماه,IMAGE,3.4 MB,مهندس خسروی,۱۴۰۵/۰۱/۲۵,ممیزی, استاندارد\nسند گواهی دوره افتا پرسنل فنی,PDF,1.2 MB,مهندس علوی,۱۴۰۵/۰۲/۱۸,آموزش, افتا',
      sampleJson: '[\n  {\n    "title": "فیلم ضبط شده از سناریو بازیابی بکاپ Veeam",\n    "fileType": "VIDEO",\n    "size": "45.1 MB",\n    "uploadedBy": "اپراتور ممیز",\n    "date": "۱۴۰۵/۰۳/۲۲",\n    "tags": ["بکاپ", "شواهد", "Veeam"]\n  }\n]'
    }
  };

  // 1. Process Logo Customization
  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onLogoUpload(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // 2. Complete System State Backup Export
  const handleExportSystemBackup = () => {
    setBackupStatus(isPersian ? 'در حال پکیج کردن داده‌های کل سیستم...' : 'Packaging entire system states...');
    try {
      const backupPayload = {
        exportedAt: new Date().toISOString(),
        exportedBy: currentUser.fullName,
        logo: logo,
        assets: assets,
        users: users,
        vms: vms,
        backups: backups,
        risks: risks,
        nonconformities: nonconformities,
        tickets: tickets,
        documents: documents,
        training: training,
        evidence: evidence
      };

      const jsonStr = JSON.stringify(backupPayload, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `azarestan-ims-fullbackup-${new Date().toISOString().substring(0,10)}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      setBackupStatus(isPersian ? 'پشتیبان با موفقیت صادر و دانلود شد.' : 'Backup successfully exported and downloaded.');
    } catch (err: any) {
      setBackupStatus(isPersian ? `خطا در اکسپورت بکاپ: ${err.message}` : `Backup export failed: ${err.message}`);
    }
  };

  // 3. Complete System State Backup Restore / Import
  const handleRestoreSystemBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (currentUser.role !== 'ADMIN') {
      alert(isPersian ? 'خطا: صرفاً کاربر ادمین اصلی اجازه بازنویسی دیتابیس با لود فایل بکاپ را دارد.' : 'Access Denied: Only Admin can overwrite database with restoration file.');
      return;
    }

    const confirmRestore = window.confirm(
      isPersian 
        ? '⚠️ توجه بسیار مهم!\nبارگذاری این بکاپ تمامی داده‌های فعلی را با داده‌های پشتیبان جایگزین خواهد کرد. آیا مطمئن هستید؟'
        : '⚠️ VERY IMPORTANT WARNING!\nRestoring this backup file WILL OVERWRITE all current live operational data. Are you sure you want to proceed?'
    );

    if (!confirmRestore) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        
        // Validation check for some core fields
        if (!data || (!data.assets && !data.users && !data.vms)) {
          throw new Error('فرمت فایل بکاپ ارسالی معتبر نیست یا شامل کلیدهای پایه نمی‌باشد.');
        }

        if (data.logo) onLogoUpload(data.logo);
        if (data.assets) setAssets(data.assets);
        if (data.users) setUsers(data.users);
        if (data.vms) setVms(data.vms);
        if (data.backups) setBackups(data.backups);
        if (data.risks) setRisks(data.risks);
        if (data.nonconformities) setNonconformities(data.nonconformities);
        if (data.tickets) setTickets(data.tickets);
        if (data.documents) setDocuments(data.documents);
        if (data.training) setTraining(data.training);
        if (data.evidence) setEvidence(data.evidence);

        setBackupStatus(
          isPersian 
            ? `بازیابی موفقیت‌آمیز انجام شد. تمامی سوابق ممیزی، کاربران و تجهیزات جایگزین گردید.` 
            : `System restored fully! All assets, audits, active AD staff & logs updated.`
        );
      } catch (err: any) {
        setBackupStatus(isPersian ? `خطا در بازیابی ساختار بکاپ: ${err.message}` : `Restoration failed: ${err.message}`);
      }
    };
    reader.readAsText(file);
  };

  // Simple clean helper to parse inline CSV format robustly
  const parseCsvBuffer = (csvText: string): Record<string, string>[] => {
    const lines = csvText.trim().split('\n');
    if (lines.length < 2) return [];
    
    // Parse header keys
    const headers = lines[0].split(',').map(h => h.trim());
    const results: Record<string, string>[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      const values = lines[i].split(',').map(v => v.trim());
      const row: Record<string, string> = {};
      headers.forEach((hdr, idx) => {
        row[hdr] = values[idx] || '';
      });
      results.push(row);
    }
    return results;
  };

  // 4. Bulk Data Append Processor
  const handleProcessBulkImport = (e: React.FormEvent) => {
    e.preventDefault();
    setImportStatus(null);

    if (currentUser.role === 'MANAGER') {
      alert(isPersian ? 'خطا: سطح دسترسی شما "مدیر (فقط بازدید)" است و مجاز به درج یا ادغام جدید نیستید.' : 'Access Denied: Managers has viewer-only privileges.');
      return;
    }

    if (!inputText.trim()) {
      setImportStatus({ success: false, message: isPersian ? 'لطفاً ابتدا داده‌ها را پیست کنید یا فایل متناظر را آپلود نمایید.' : 'Please enter or upload bulk records first.' });
      return;
    }

    try {
      let parsedData: any[] = [];
      
      if (importType === 'JSON') {
        parsedData = JSON.parse(inputText);
        if (!Array.isArray(parsedData)) {
          throw new Error(isPersian ? 'فرمت ساختار جی‌سون باید به صورت آرایه‌ای از آبجکت‌ها [{}, {}] باشد.' : 'JSON payload must be an array of objects [{}, {}].');
        }
      } else {
        // Parse CSV text
        parsedData = parseCsvBuffer(inputText);
        if (parsedData.length === 0) {
          throw new Error(isPersian ? 'فرمت فایل اکسل/متن وارد شده ناخوانا یا فاقد خط هدر بود.' : 'No rows decoded from provided CSV input buffer.');
        }
      }

      // Appending parsedData based on active folder hook
      let appendedCount = 0;
      switch (selectedSection) {
        case 'assets':
          const readyAssets = parsedData.map((item: any, idx) => ({
            id: `imported-ast-${Date.now()}-${idx}`,
            name: item.name || `دارایی ممیزی نشده ${idx + 1}`,
            type: item.type || 'OTHER',
            status: item.status || 'ACTIVE',
            ipAddress: item.ipAddress || '192.168.1.100',
            location: item.location || 'کارگاه بوشهر',
            assignedTo: item.assignedTo || 'تخصیص نیافته',
            vendor: item.vendor || 'Unknown',
            model: item.model || 'Generic',
            purchaseDate: item.purchaseDate || new Date().toLocaleDateString()
          }));
          setAssets(prev => [...readyAssets, ...prev]);
          appendedCount = readyAssets.length;
          break;

        case 'users':
          const readyUsers = parsedData.map((item: any, idx) => ({
            id: `imported-usr-${Date.now()}-${idx}`,
            fullName: item.fullName || 'کاربر جدید سازمانی',
            username: item.username ? item.username.toLowerCase() : `user_${Date.now().toString().slice(-4)}_${idx}`,
            department: item.department || 'انفورماتیک',
            email: item.email || 'info@azarestan.co',
            isDomainAdmin: String(item.isDomainAdmin).toLowerCase() === 'true',
            mfaEnabled: String(item.mfaEnabled).toLowerCase() !== 'false',
            status: 'ACTIVE',
            lastSync: new Date().toLocaleTimeString('fa-IR'),
            isPrivileged: String(item.isDomainAdmin).toLowerCase() === 'true'
          }));
          setUsers(prev => [...readyUsers, ...prev]);
          appendedCount = readyUsers.length;
          break;

        case 'vms':
          const readyVms = parsedData.map((item: any, idx) => ({
            id: `imported-vm-${Date.now()}-${idx}`,
            name: item.name || 'ماشین فرضی',
            status: item.status === 'RUNNING' ? 'RUNNING' : 'STOPPED',
            ipAddress: item.ipAddress || '10.0.0.1',
            vCPUs: Number(item.vCPUs) || 2,
            ramGb: Number(item.ramGb) || 4,
            storageGb: Number(item.storageGb) || 80,
            datastore: item.datastore || 'datastore-1',
            host: item.host || 'ESXi-Node-A'
          }));
          setVms(prev => [...readyVms, ...prev]);
          appendedCount = readyVms.length;
          break;

        case 'backup':
          const readyBackups = parsedData.map((item: any, idx) => ({
            id: `imported-bk-${Date.now()}-${idx}`,
            name: item.name || 'روبوت بکاپ روزانه',
            targetDevice: item.targetDevice || 'NAS',
            frequency: item.frequency || 'DAILY',
            scheduleTime: item.scheduleTime || '23:30',
            lastRunStatus: item.lastRunStatus || 'SUCCESS',
            lastRunTime: item.lastRunTime || new Date().toLocaleDateString()
          }));
          setBackups(prev => [...readyBackups, ...prev]);
          appendedCount = readyBackups.length;
          break;

        case 'risks':
          const readyRisks = parsedData.map((item: any, idx) => ({
            id: `imported-rsk-${Date.now()}-${idx}`,
            title: item.title || 'ریسک ثبت نامشخص',
            category: item.category || 'SECURITY',
            likelihood: Number(item.likelihood) || 3,
            impact: Number(item.impact) || 3,
            threatScenario: item.threatScenario || 'سناریو ثبت نشده',
            treatmentPlan: item.treatmentPlan || 'اقدام کنترل نشده',
            owner: item.owner || 'فناوری اطلاعات'
          }));
          setRisks(prev => [...readyRisks, ...prev]);
          appendedCount = readyRisks.length;
          break;

        case 'nonconformities':
          const readyNCs = parsedData.map((item: any, idx) => ({
            id: `imported-nc-${Date.now()}-${idx}`,
            auditTitle: item.auditTitle || 'ممیزی کارگاهی',
            clause: item.clause || 'A.5',
            description: item.description || 'مغایرت بند استانداردی',
            severity: item.severity === 'MAJOR' ? 'MAJOR' : 'MINOR',
            correctiveAction: item.correctiveAction || 'نیاز به انجام CAPA فوری',
            status: 'OPEN'
          }));
          setNonconformities(prev => [...readyNCs, ...prev]);
          appendedCount = readyNCs.length;
          break;

        case 'tickets':
          const readyTickets = parsedData.map((item: any, idx) => ({
            id: `imported-tk-${Date.now()}-${idx}`,
            title: item.title || 'حادثه پرسنلی',
            type: item.type || 'INCIDENT',
            priority: item.priority || 'MEDIUM',
            status: 'OPEN',
            reporter: item.reporter || 'کاربر مهمان',
            assignee: item.assignee || 'مسئول شیفت انفورماتیک',
            createdAt: item.createdAt || new Date().toLocaleDateString()
          }));
          setTickets(prev => [...readyTickets, ...prev]);
          appendedCount = readyTickets.length;
          break;

        case 'documents':
          const readyDocs = parsedData.map((item: any, idx) => ({
            id: `imported-doc-${Date.now()}-${idx}`,
            title: item.title || 'مکتوب سازمانی',
            code: item.code || 'ISMS-DOC',
            version: item.version || 'v1.0',
            status: item.status === 'APPROVED' ? 'APPROVED' : 'DRAFT',
            approvedBy: item.approvedBy || 'ادمین امنیت عالی'
          }));
          setDocuments(prev => [...readyDocs, ...prev]);
          appendedCount = readyDocs.length;
          break;

        case 'training':
          const readyTrainings = parsedData.map((item: any, idx) => ({
            id: `imported-trn-${Date.now()}-${idx}`,
            courseName: item.courseName || 'اصول پدافند غیرعامل افتا',
            trainer: item.trainer || 'مدرس فنی',
            date: item.date || new Date().toLocaleDateString(),
            attendeesCount: Number(item.attendeesCount) || 12,
            status: item.status || 'PLANNED',
            hours: Number(item.hours) || 2
          }));
          setTraining(prev => [...readyTrainings, ...prev]);
          appendedCount = readyTrainings.length;
          break;

        case 'evidence':
          const readyEvidence = parsedData.map((item: any, idx) => ({
            id: `imported-ev-${Date.now()}-${idx}`,
            title: item.title || 'تصویر سناریو ممیزی',
            fileType: item.fileType || 'IMAGE',
            size: item.size || '500 KB',
            uploadedBy: item.uploadedBy || 'مهندس ممیزی',
            date: item.date || new Date().toLocaleDateString(),
            tags: Array.isArray(item.tags) ? item.tags : (item.tags ? String(item.tags).split(',').map((t: string) => t.trim()) : ['شواهد'])
          }));
          setEvidence(prev => [...readyEvidence, ...prev]);
          appendedCount = readyEvidence.length;
          break;

        default:
          throw new Error('گروه نامعتبر انتخاب شده است.');
      }

      setImportStatus({
        success: true,
        message: isPersian 
          ? `تعداد ${appendedCount} سطر داده ممیزی با موفقیت به انتهای جدول بخش "${sectionsInfo[selectedSection].labelFa}" افزوده شد.`
          : `Integrated ${appendedCount} records into "${sectionsInfo[selectedSection].labelEn}" table structure dynamically.`
      });
      setInputText('');
    } catch (err: any) {
      setImportStatus({
        success: false,
        message: isPersian 
          ? `خطا در پردازش اطلاعات ورودی: ${err.message}` 
          : `Parse error detected: ${err.message}`
      });
    }
  };

  // 5. Handle Import file drag / click read text
  const handleImportFileSelector = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const extension = file.name.split('.').pop()?.toUpperCase();
    if (extension === 'JSON') {
      setImportType('JSON');
    } else {
      setImportType('CSV');
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setInputText(event.target.result as string);
        setImportStatus({
          success: true,
          message: isPersian 
            ? `فایل "${file.name}" با موفقیت بارگذاری شد. بر روی دکمه "تایید و درج اطلاعات گروهی" کلیک کنید.` 
            : `File "${file.name}" loaded. Click the process button to insert.`
        });
      }
    };
    reader.readAsText(file);
  };

  // Get active section info block
  const activeSect = sectionsInfo[selectedSection] || sectionsInfo.assets;

  // Download client-side template file helper with UTF-8 BOM for Microsoft Excel Persian support
  const handleDownloadTemplate = (sectionKey: string, format: 'CSV' | 'JSON') => {
    const section = sectionsInfo[sectionKey];
    if (!section) return;
    const content = format === 'CSV' ? section.sampleCsv : section.sampleJson;
    const mimeType = format === 'CSV' ? 'text/csv;charset=utf-8;' : 'application/json;charset=utf-8;';
    const fileExtension = format === 'CSV' ? 'csv' : 'json';
    
    // Prefix UTF-8 Byte Order Mark (BOM) to enforce correct Persian character decoding in Excel
    const finalContent = format === 'CSV' ? '\uFEFF' + content : content;
    
    const blob = new Blob([finalContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `azarestan_template_${sectionKey}.${fileExtension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      
      {/* Upper header section */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-850 flex items-center gap-2">
          <Settings className="w-5 h-5 text-indigo-600 animate-spin-slow" />
          {isPersian ? 'تنظیمات پیشرفته، پشتیبان‌گیری کامل و واردسازی گروهی داده‌ها (IMS)' : 'System Diagnostics, Backup & Bulk Import Master Control'}
        </h2>
        <p className="text-xs text-gray-500 mt-1 leading-relaxed">
          {isPersian 
            ? 'بخش جامع مهندسی اطلاعات و تضمین کیفیت پایدار پروژه مخابرات و فناوری اطلاعات بوشهر - شرکت عمران آذرستان.'
            : 'Configure logo, manage comprehensive JSON system state recovery backup snapshots and bulk import tools for all sections.'}
        </p>
      </div>

      {/* 📥 مرکز دانلود فایل‌های نمونه بارگذاری گروهی / Bulk Upload Templates Download Center */}
      <div className="bg-gradient-to-br from-indigo-900 to-slate-900 border border-slate-800 text-white rounded-2xl p-6 shadow-md relative overflow-hidden" id="bulk-templates-container">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl -ml-20 -mb-10 pointer-events-none"></div>
        
        <div className="relative">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-4 mb-4">
            <div>
              <h3 className="text-sm font-bold tracking-wide flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-indigo-400" />
                {isPersian ? 'دریافت مستقیم الگوهای بارگذاری گروهی داده‌ها (تمپلیت‌ها)' : 'Direct Access & Download: Bulk Import File Templates'}
              </h3>
              <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                {isPersian 
                  ? 'جهت واردسازی گروهی از این فایل‌های نمونه با فرمت استاندارد CSV و JSON استفاده کنید. فرمت CSV با پشتیبانی کامل UTF-8/BOM جهت تضمین نمایش بدون مشکل کاراکترهای فارسی در اکسل بهینه‌سازی شده است.'
                  : 'Download compliant CSV and JSON master templates to construct bulk datasets for any section safely.'}
              </p>
            </div>
            <div className="bg-slate-800/80 border border-slate-700/50 rounded-xl px-4 py-2 text-[10px] space-y-0.5 text-right font-mono shrink-0">
              <p className="text-emerald-400">Total Available Forms: 10/10</p>
              <p className="text-slate-400">Optimized for Excel UTF-8</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {Object.keys(sectionsInfo).map((key) => {
              const sect = sectionsInfo[key];
              return (
                <div key={key} className="p-3 bg-slate-950/50 border border-slate-850/80 rounded-xl flex items-center justify-between hover:border-slate-700 transition">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-slate-100">
                      {isPersian ? sect.labelFa : sect.labelEn}
                    </p>
                    <p className="text-[9px] text-slate-400 uppercase tracking-widest font-mono">
                      Module: {key}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleDownloadTemplate(key, 'CSV')}
                      className="px-2.5 py-1.5 bg-indigo-600/90 hover:bg-indigo-600 text-[10.5px] font-bold text-white rounded-lg transition tracking-wide flex items-center gap-1 cursor-pointer"
                      title={isPersian ? 'دانلود نمونه فایل اکسل' : 'Download CSV Template'}
                    >
                      <Download className="w-3.5 h-3.5 shrink-0" />
                      <span>{isPersian ? 'اکسل / CSV' : 'CSV'}</span>
                    </button>
                    <button
                      onClick={() => handleDownloadTemplate(key, 'JSON')}
                      className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-[10.5px] font-bold text-slate-300 hover:text-white rounded-lg transition tracking-wide flex items-center gap-1 cursor-pointer"
                      title={isPersian ? 'دانلود نمونه فایل جی‌سان' : 'Download JSON Template'}
                    >
                      <FileJson className="w-3.5 h-3.5 shrink-0" />
                      <span>{isPersian ? 'JSON' : 'JSON'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-850/80 flex flex-col sm:flex-row justify-between items-center text-[10px] text-slate-400 gap-2">
            <span className="flex items-center gap-1.5 leading-normal">
              <Check className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              {isPersian 
                ? 'کافیست یک الگو را دانلود کرده، محتوای خود را در آن وارد نموده و سپس با ابزار بارگذاری گروهی در زیر آپلود نمائید.'
                : 'Simply write values directly into your downloaded copy, then input it using the bulk importer panel below.'}
            </span>
            <span className="bg-indigo-950/40 text-indigo-300 font-mono text-[9px] px-2 py-0.5 rounded-full border border-indigo-900/30">
              Template Schema Version 2.4.0
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Row 1: Logo & System backups */}
        <div className="space-y-6 lg:col-span-1">
          
          {/* Part A: Professional Logo Customizer */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 border-b border-gray-100 pb-2.5">
              <Image className="w-4 h-4 text-indigo-600" />
              {isPersian ? 'بارگذاری لوگو اختصاصی پرتال' : 'Portal Logo Settings'}
            </h3>

            <div className="flex flex-col items-center justify-center p-3 border border-dashed border-gray-200 rounded-xl bg-slate-50 relative">
              {logo ? (
                <div className="flex flex-col items-center gap-2">
                  <img src={logo} alt="Corporate logo" className="h-16 max-w-full object-contain bg-white p-2 rounded-lg border border-gray-100" />
                  <button 
                    onClick={onResetLogo}
                    className="text-[10px] font-bold text-red-650 hover:underline flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    {isPersian ? 'حذف لوگو و بازگشت به پیش‌فرض' : 'Remove logo & reset'}
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center text-center p-4">
                  <ShieldAlert className="w-8 h-8 text-indigo-400 animate-pulse mb-2" />
                  <span className="text-[10px] text-gray-400 leading-normal">
                    {isPersian ? 'لوگو عمران آذرستان بر روی هدر سیستم در حال نمایش است.' : 'The Azarestan corporate logo is active.'}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <input 
                type="file" 
                ref={logoInputRef}
                accept="image/*" 
                className="hidden" 
                onChange={handleLogoChange}
              />
              <button
                onClick={() => logoInputRef.current?.click()}
                className="w-full py-2 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl transition flex items-center justify-center gap-2"
              >
                <Upload className="w-3.5 h-3.5" />
                {isPersian ? 'بارگذاری تصویر لوگو جدید' : 'Upload custom logo'}
              </button>
              <p className="text-[9px] text-gray-400 text-center">
                {isPersian ? 'انواع PNG ،JPG یا SVG با حجم حداکثر ۵۰۰ کیلوبایت' : 'Supported formats: PNG, JPG, or SVG under 500 KB.'}
              </p>
            </div>
          </div>

          {/* Part B: Full System State backup exporter & restorer */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 border-b border-gray-100 pb-2.5">
              <Download className="w-4 h-4 text-emerald-600" />
              {isPersian ? 'تهیه نسخه پشتیبان کل سیستم' : 'System-wide Database Backups'}
            </h3>

            <p className="text-[11px] text-gray-500 leading-relaxed">
              {isPersian 
                ? 'فایل پشتیبان صادر شده شامل آرشیو کل دارایی‌ها، ممیزی‌ها، مستندات، تیکت‌ها، اطلاعات کاربران و تنظیمات لوگوی سامانه به صورت ایمن است.'
                : 'Download a standalone single JSON backup configuration to easily relocate or archive your database and active session state.'}
            </p>

            <button
              onClick={handleExportSystemBackup}
              className="w-full py-2.5 bg-emerald-650 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              {isPersian ? 'تهیه نسخه پشتیبان (دانلود فایل JSON)' : 'Backup System Database'}
            </button>

            <div className="border-t border-gray-100 pt-3 space-y-2">
              <label className="text-[11px] font-bold text-gray-700 block">{isPersian ? 'بازیابی پشتیبان صادر شده' : 'Restore from Backup Snapshot'}</label>
              <input 
                type="file" 
                ref={backupInputRef}
                accept=".json"
                className="hidden"
                onChange={handleRestoreSystemBackup}
              />
              <button
                onClick={() => {
                  if (currentUser.role !== 'ADMIN') {
                    alert(isPersian ? 'خطا: طبق مصوبات پدافند ممیزی افتا، صرفاً نقش ادمین اصلی مجوز لود بکاپ بازنویسی دیتابیس را داراست.' : 'Access Denied: Overwriting system data requires Admin status.');
                    return;
                  }
                  backupInputRef.current?.click();
                }}
                className={`w-full py-2 border font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 ${
                  currentUser.role === 'ADMIN' 
                    ? 'border-gray-300 hover:bg-slate-50 text-gray-700 hover:text-indigo-650'
                    : 'bg-slate-100 border-none text-slate-400 cursor-not-allowed opacity-50'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                {currentUser.role === 'ADMIN' ? (isPersian ? 'انتخاب و بازیابی فایل بکاپ' : 'Upload backup file') : (isPersian ? 'مخصوص ادمین سیستم' : 'Blocked for non-admins')}
              </button>
            </div>

            {backupStatus && (
              <div className="p-2 px-3 border border-indigo-100 bg-indigo-50/50 rounded-lg text-[10px] text-indigo-800 leading-normal flex items-start gap-1 pb-2">
                <AlertCircle className="w-3.5 h-3.5 text-indigo-600 mt-0.5 shrink-0" />
                <span>{backupStatus}</span>
              </div>
            )}
          </div>

          {/* Part C: Database Connection Status Tester */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 border-b border-gray-100 pb-2.5">
              <Database className="w-4 h-4 text-indigo-600 animate-pulse" />
              {isPersian ? 'تست و عیب‌یابی اتصال سرور به دیتابیس اصلی' : 'Database Connection Diagnostics'}
            </h3>

            <p className="text-[11px] text-gray-500 leading-relaxed font-sans">
              {isPersian 
                ? 'با فشردن دکمه زیر می‌توانید صحت پایداری اتصال و سرعت پاسخ‌دهی موتور پایگاه داده اصلی (Persisted Block Store-IMS Engine) را عیب‌یابی و آزمایش کنید.'
                : 'Test connectivity logs, read-write cycle speed, and storage file sizes on our sandboxed persistent file database engine.'}
            </p>

            {testDbResult && (
              <div className={`p-3 rounded-xl border text-xs space-y-1.5 leading-relaxed ${
                testDbResult.success 
                  ? 'bg-emerald-50 border-emerald-100/60 text-emerald-850' 
                  : 'bg-rose-50 border-rose-100 text-rose-850'
              }`}>
                <div className="flex items-center gap-1.5 font-bold">
                  <div className={`w-2 h-2 rounded-full ${testDbResult.success ? 'bg-emerald-500 animate-ping' : 'bg-rose-500'}`}></div>
                  <span className="font-sans">
                    {isPersian 
                      ? (testDbResult.success ? 'پایگاه داده: متصل (عملیاتی)' : 'پایگاه داده: قطع ارتباط!')
                      : `Status: ${testDbResult.status}`}
                  </span>
                </div>
                {testDbResult.success ? (
                  <div className="text-[10px] space-y-1 font-mono text-left" dir="ltr">
                    <div className="grid grid-cols-2 gap-x-2 gap-y-1 border-t border-emerald-100/50 pt-1 text-[9px] text-emerald-800">
                      <p><strong>Latency:</strong> {testDbResult.latency}</p>
                      <p><strong>Engine:</strong> JSON Core Store</p>
                      <p><strong>Store Size:</strong> {testDbResult.fileSize}</p>
                      <p><strong>Ping Status:</strong> OK (200)</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-[10px] text-rose-600">{testDbResult.error || 'Unknown Connection Failure'}</p>
                )}
                {testDbResult.success && isPersian && (
                  <p className="text-[9px] text-emerald-700/80 mt-1 pt-1 border-t border-emerald-100/30 leading-snug font-sans text-right">
                    ✓ ارتباط خواندن و نوشتن موازی با آدرس <code className="font-mono bg-emerald-100/40 px-1 py-0.5 rounded text-[8px]">{testDbResult.dbPath}</code> با موفقیت تایید شد.
                  </p>
                )}
              </div>
            )}

            <button
              onClick={handleTestDbConnection}
              disabled={testingDb}
              type="button"
              className={`w-full py-2.5 font-bold text-xs rounded-xl shadow-sm transition flex items-center justify-center gap-2 cursor-pointer ${
                testingDb 
                  ? 'bg-slate-100 text-slate-400 cursor-wait' 
                  : 'bg-slate-900 hover:bg-slate-850 text-white'
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${testingDb ? 'animate-spin' : ''}`} />
              {testingDb 
                ? (isPersian ? 'در حال برقراری ارتباط با پورت دیتابیس...' : 'Benchmarking latency...') 
                : (isPersian ? 'تست پایداری ارتباط با دیتابیس' : 'Run DB Access Diagnostic')}
            </button>
          </div>

        </div>

        {/* Row 2: Bulk Data Importer */}
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-gray-100 pb-3">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
                {isPersian ? 'بارگذاری گروهی داده‌ها در تمامی بخش‌ها' : 'Omnichannel Bulk Data Import Panel'}
              </h3>

              <div className="flex items-center gap-2">
                <span className="text-[10px] text-gray-400">{isPersian ? 'انتخاب فرمت ورودی:' : 'Format:'}</span>
                <button
                  type="button"
                  onClick={() => setImportType('CSV')}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold border transition ${importType === 'CSV' ? 'bg-indigo-600 text-white border-indigo-600 shadow' : 'bg-slate-50 text-gray-500 border-gray-200'}`}
                >
                  Excel/CSV
                </button>
                <button
                  type="button"
                  onClick={() => setImportType('JSON')}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold border transition ${importType === 'JSON' ? 'bg-indigo-600 text-white border-indigo-600 shadow' : 'bg-slate-50 text-gray-500 border-gray-200'}`}
                >
                  JSON List
                </button>
              </div>
            </div>

            {/* Target module selector */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700 block">{isPersian ? '۱. بخش هدف جهت الحاق سوابق جدید:' : '1. Select Target Audit Section:'}</label>
              <select
                value={selectedSection}
                onChange={(e) => {
                  setSelectedSection(e.target.value);
                  setInputText('');
                  setImportStatus(null);
                }}
                className="w-full p-2 bg-white border border-gray-200 rounded-xl text-xs font-semibold outline-none focus:border-indigo-500 font-sans"
              >
                {Object.keys(sectionsInfo).map((key) => (
                  <option key={key} value={key} className="font-sans font-medium text-slate-800">
                    {isPersian ? sectionsInfo[key].labelFa : sectionsInfo[key].labelEn}
                  </option>
                ))}
              </select>
            </div>

            {/* Template format guidelines */}
            <div className="bg-slate-50 border border-slate-150 p-3 rounded-xl">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] font-bold text-gray-600 tracking-wide flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-green-500" />
                  {isPersian ? `قالب مجاز جهت نوشتن داده‌ها در بخش ${activeSect.labelFa}` : `Valid property structures for ${activeSect.labelEn}`}
                </span>
                <button
                  type="button"
                  onClick={() => setInputText(importType === 'CSV' ? activeSect.sampleCsv : activeSect.sampleJson)}
                  className="text-[9px] text-indigo-650 hover:underline font-bold"
                >
                  {isPersian ? '📝 لود دیتای پیش‌فرض در ادیتور' : '📝 Append sample draft'}
                </button>
              </div>
              
              <pre className="text-[10px] text-slate-600 font-mono bg-white p-2 rounded-lg border border-slate-100 overflow-x-auto select-all max-h-24">
                {importType === 'CSV' ? activeSect.sampleCsv : activeSect.sampleJson}
              </pre>
            </div>

            {/* Unified manual input or load file trigger */}
            <form onSubmit={handleProcessBulkImport} className="space-y-3">
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[11px] font-bold text-slate-700 block">{isPersian ? '۲. داده‌های خود را در کادر زیر وارد کنید یا فایل آن را آپلود نمایید:' : '2. Copy-paste data buffer or upload file:'}</label>
                  
                  <label className="text-[10px] font-bold text-indigo-650 hover:underline cursor-pointer flex items-center gap-1">
                    <FileJson className="w-3 h-3" />
                    <span>{isPersian ? 'آپلود فایل مستقیم (CSV/JSON)' : 'Choose excel export file'}</span>
                    <input 
                      type="file" 
                      accept=".csv, .json, .txt" 
                      className="hidden" 
                      onChange={handleImportFileSelector} 
                    />
                  </label>
                </div>

                <textarea
                  required
                  rows={6}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={
                    importType === 'CSV'
                      ? (isPersian ? 'داده‌ها به ترتیب با کاما از هم متمایز شوند...' : 'name,type,status,ipAddress...')
                      : (isPersian ? '[\n  { "name": "دستگاه ممیزی شده دایرکتوری", ... }\n]' : '[{...}]')
                  }
                  className="w-full p-3 bg-slate-950 border border-slate-900 rounded-xl font-mono text-xs text-slate-100 placeholder:text-gray-650 outline-none focus:border-indigo-500 leading-relaxed"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={currentUser.role === 'MANAGER'}
                  className={`py-2 px-5 text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-1.5 ${
                    currentUser.role === 'MANAGER'
                      ? 'bg-slate-400 cursor-not-allowed opacity-50'
                      : 'bg-indigo-600 hover:bg-indigo-500'
                  }`}
                  id="btn-confirm-bulk"
                >
                  <RefreshCw className="w-4 h-4" />
                  {currentUser.role === 'MANAGER' ? (isPersian ? 'حساب کاربری فقط ممیزی (قفل)' : 'Read-only restricted') : (isPersian ? 'تایید و درج اطلاعات گروهی' : 'Inject & Build Dynamic Matrix')}
                </button>

                <button
                  type="button"
                  onClick={() => setInputText('')}
                  className="py-2 px-3 border border-gray-200 text-gray-500 hover:bg-slate-50 text-xs font-semibold rounded-xl transition"
                >
                  {isPersian ? 'خالی کردن کادر' : 'Reset editor content'}
                </button>
              </div>
            </form>

            {importStatus && (
              <div className={`p-3 rounded-xl text-xs border leading-relaxed flex items-start gap-2 ${importStatus.success ? 'bg-emerald-55 border-emerald-150 text-emerald-850' : 'bg-rose-55 border-rose-150 text-rose-850'}`}>
                <AlertCircle className={`w-4 h-4 mt-0.5 shrink-0 ${importStatus.success ? 'text-emerald-600' : 'text-rose-600'}`} />
                <span>{importStatus.message}</span>
              </div>
            )}

          </div>

          <p className="text-[10px] text-gray-400 mt-5 border-t border-gray-100 pt-3 leading-normal">
            {isPersian 
              ? '💡 فایل نمونه را دانلود کرده یا از کادر فوق کپی کرده، در اکسل پر کنید، به فرمت CSV (Comma Separated) منجمد و صادر کرده و اینجا پیست کنید؛ سیستم آن را ادغام خواهد کرد.'
              : '💡 Note: When uploading a CSV, the first row must match the column headings provided in the sample guides perfectly.'}
          </p>

        </div>

      </div>

    </div>
  );
}
