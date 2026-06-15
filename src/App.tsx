import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, Database, Users, Server, Network, 
  Archive, FileCheck, AlertTriangle, FileText, 
  Ticket, Award, Camera, Layers, Globe, Menu, ShieldAlert, Settings
} from 'lucide-react';

import { farsiTranslations, englishTranslations, Translations } from './locales';
import { 
  INITIAL_ASSETS, INITIAL_USERS, INITIAL_VMS, 
  INITIAL_SWITCHES, INITIAL_BACKUPS, INITIAL_RISKS, 
  INITIAL_NONCONFORMITIES, CONTROLLED_DOCUMENTS, 
  ITSM_TICKETS, TRAINING_PLANS, AUDIT_EVIDENCE, INITIAL_AUDIT_PLANS
} from './data/mockData';

import { ITAsset, ADUser, VirtualMachine, BackupJob, RiskRegisterItem, NonConformity, PolicyDocument, ITSMTicket, TrainingRecord, EvidenceFile, HostServer, ADConfig } from './types';

// Importing our custom modular sub-components
import Dashboard from './components/Dashboard';
import AssetManager from './components/AssetManager';
import DomainAccessControl from './components/DomainAccessControl';
import InfrastructureNetwork from './components/InfrastructureNetwork';
import BackupRegistry from './components/BackupRegistry';
import AuditRiskSuite from './components/AuditRiskSuite';
import DocumentITSM from './components/DocumentITSM';
import TrainingEvidence from './components/TrainingEvidence';
import ArchitectSpecs from './components/ArchitectSpecs';
import Login from './components/Login';
import SystemSettings from './components/SystemSettings';

// Live portal operator user definition
export interface PortalUser {
  username: string;
  fullName: string;
  role: 'ADMIN' | 'MANAGER' | 'EXPERT';
  dept?: string;
}

export default function App() {
  const [isPersian, setIsPersian] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Authentication custom states
  const [currentUser, setCurrentUser] = useState<PortalUser | null>(null);
  const [logo, setLogo] = useState<string | null>(() => {
    try {
      return localStorage.getItem('corp_logo_azarestan') || null;
    } catch {
      return null;
    }
  });

  const [operators, setOperators] = useState<PortalUser[]>([
    { username: 'admin', fullName: 'مهندس احمدی', role: 'ADMIN', dept: 'واحد فناوری اطلاعات و ارتباطات' },
    { username: 'expert', fullName: 'مهندس رضایی', role: 'EXPERT', dept: 'واحد فناوری اطلاعات و ارتباطات' },
    { username: 'manager', fullName: 'مهندس حسینی', role: 'MANAGER', dept: 'مدیریت پروژه بوشهر' }
  ]);

  const handleLogoUpload = (logoDataUrl: string) => {
    setLogo(logoDataUrl);
    try {
      localStorage.setItem('corp_logo_azarestan', logoDataUrl);
    } catch (e) {
      console.warn("Storage quota limit exceeded. Preset loaded.", e);
    }
  };

  const handleResetLogo = () => {
    setLogo(null);
    try {
      localStorage.removeItem('corp_logo_azarestan');
    } catch (e) {
      console.warn(e);
    }
  };

  // Core application states (persisted locally across active components)
  const [assets, setAssets] = useState<ITAsset[]>(INITIAL_ASSETS);
  const [users, setUsers] = useState<ADUser[]>(INITIAL_USERS);
  const [vms, setVms] = useState<VirtualMachine[]>(INITIAL_VMS);
  const [backups, setBackups] = useState<BackupJob[]>(INITIAL_BACKUPS);
  const [risks, setRisks] = useState<RiskRegisterItem[]>(INITIAL_RISKS);
  const [nonconformities, setNonconformities] = useState<NonConformity[]>(INITIAL_NONCONFORMITIES);
  const [tickets, setTickets] = useState<ITSMTicket[]>(ITSM_TICKETS);
  const [documents, setDocuments] = useState<PolicyDocument[]>(CONTROLLED_DOCUMENTS);
  const [training, setTraining] = useState<TrainingRecord[]>(TRAINING_PLANS);
  const [evidence, setEvidence] = useState<EvidenceFile[]>(AUDIT_EVIDENCE);
  const [syncAdLogs, setSyncAdLogs] = useState<string[]>([]);

  // Physical Host Servers state
  const [hosts, setHosts] = useState<HostServer[]>([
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
  ]);

  // AD/LDAP Access and Security Configuration parameters
  const [adConfig, setAdConfig] = useState<ADConfig>({
    ldapHost: '192.168.30.2',
    ldapPort: '389',
    baseDn: 'DC=azarestan,DC=co',
    bindUsername: 'LDAP_Sync_Service',
    domainFqdn: 'azarestan.co',
    pwMinLength: 12,
    mfaEnforced: true,
  });

  const [dbLoaded, setDbLoaded] = useState(false);

  // 1. Initial State Database Load
  useEffect(() => {
    const loadDatabase = async () => {
      try {
        const response = await fetch('/api/db/load');
        const result = await response.json();
        if (result.success && result.data) {
          const d = result.data;
          if (Array.isArray(d.assets)) setAssets(d.assets);
          if (Array.isArray(d.users)) setUsers(d.users);
          if (Array.isArray(d.vms)) setVms(d.vms);
          if (Array.isArray(d.backups)) setBackups(d.backups);
          if (Array.isArray(d.risks)) setRisks(d.risks);
          if (Array.isArray(d.nonconformities)) setNonconformities(d.nonconformities);
          if (Array.isArray(d.tickets)) setTickets(d.tickets);
          if (Array.isArray(d.documents)) setDocuments(d.documents);
          if (Array.isArray(d.training)) setTraining(d.training);
          if (Array.isArray(d.evidence)) setEvidence(d.evidence);
          if (Array.isArray(d.hosts)) setHosts(d.hosts);
          if (d.adConfig) setAdConfig(d.adConfig);
          if (Array.isArray(d.operators)) setOperators(d.operators);
        }
      } catch (err) {
        console.error("Failed to load initial database state:", err);
      } finally {
        setDbLoaded(true);
      }
    };
    loadDatabase();
  }, []);

  // 2. Automated Key Database Multi-State Sync Trigger (Debounced Save)
  useEffect(() => {
    if (!dbLoaded) return;
    
    const saveDatabase = async () => {
      try {
        await fetch('/api/db/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            data: {
              assets,
              users,
              vms,
              backups,
              risks,
              nonconformities,
              tickets,
              documents,
              training,
              evidence,
              hosts,
              adConfig,
              operators
            }
          })
        });
      } catch (err) {
        console.error("Failed to automatically synchronize database changes:", err);
      }
    };
    
    const timeoutId = setTimeout(saveDatabase, 200);
    return () => clearTimeout(timeoutId);
  }, [
    dbLoaded, assets, users, vms, backups, risks, nonconformities, 
    tickets, documents, training, evidence, hosts, adConfig, operators
  ]);

  // Choose dictionary translation based on active language state
  const t: Translations = isPersian ? farsiTranslations : englishTranslations;

  // Global State Mutators
  const handleAddAsset = (newAsset: ITAsset) => {
    setAssets(prev => [newAsset, ...prev]);
  };

  const handleUpdateAsset = (updatedAsset: ITAsset) => {
    setAssets(prev => prev.map(a => a.id === updatedAsset.id ? updatedAsset : a));
  };

  const handleDeleteAsset = (id: string) => {
    setAssets(prev => prev.filter(a => a.id !== id));
  };

  const handleAddUser = (newUsr: ADUser) => {
    setUsers(prev => [newUsr, ...prev]);
  };

  const handleUpdateUser = (updatedUser: ADUser) => {
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
  };

  const handleDeleteUser = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
  };

  const handleToggleVm = (id: string, nextState: 'RUNNING' | 'STOPPED' | 'PAUSED') => {
    setVms(prev => prev.map(vm => vm.id === id ? { ...vm, status: nextState } : vm));
  };

  const handleAddVm = (newVm: VirtualMachine) => {
    setVms(prev => [newVm, ...prev]);
  };

  const handleUpdateVm = (updatedVm: VirtualMachine) => {
    setVms(prev => prev.map(vm => vm.id === updatedVm.id ? updatedVm : vm));
  };

  const handleDeleteVm = (id: string) => {
    setVms(prev => prev.filter(vm => vm.id !== id));
  };

  const handleAddHost = (newHost: HostServer) => {
    setHosts(prev => [...prev, newHost]);
  };

  const handleUpdateHost = (updatedHost: HostServer) => {
    setHosts(prev => prev.map(h => h.id === updatedHost.id ? updatedHost : h));
  };

  const handleDeleteHost = (id: string) => {
    setHosts(prev => prev.filter(h => h.id !== id));
  };

  const handleTriggerBackupRun = (id: string, s: 'SUCCESS' | 'WARNING' | 'FAILED') => {
    setBackups(prev => prev.map(b => b.id === id ? { ...b, lastRunStatus: s, lastRunTime: new Date().toLocaleDateString() } : b));
  };

  const handleApproveDoc = (id: string) => {
    setDocuments(prev => prev.map(doc => doc.id === id ? { ...doc, status: 'APPROVED', approvedBy: isPersian ? 'واحد تضمین کیفیت' : 'CISO QA board' } : doc));
  };

  const handleAddTicket = (newTkt: ITSMTicket) => {
    setTickets(prev => [newTkt, ...prev]);
  };

  const handleAddRisk = (newRisk: RiskRegisterItem) => {
    setRisks(prev => [newRisk, ...prev]);
  };

  const handleAddNC = (newNC: NonConformity) => {
    setNonconformities(prev => [newNC, ...prev]);
  };

  const handleAddTraining = (newTrn: TrainingRecord) => {
    setTraining(prev => [newTrn, ...prev]);
  };

  const handleAddEvidence = (newEv: EvidenceFile) => {
    setEvidence(prev => [newEv, ...prev]);
  };

  const handleUpdateAdConfig = (updatedConfig: ADConfig) => {
    setAdConfig(updatedConfig);
  };

  // Switch tabs programmatically
  const handleNavigate = (tab: string) => {
    setActiveTab(tab);
  };

  // Define sidebar menu options
  const menuItems = [
    { id: 'dashboard', label: t.dashboard, icon: ShieldCheck },
    { id: 'assets', label: t.assets, icon: Database },
    { id: 'users', label: t.users, icon: Users },
    { id: 'infrastructure', label: isPersian ? 'زیرساخت و ارتباطات فیزیکی' : 'Cluster & Switched HW', icon: Server },
    { id: 'backup', label: t.backup, icon: Archive },
    { id: 'audits', label: isPersian ? 'ممیزی‌های استاندارد و ریسک' : 'ISO Audits & Risks Matrix', icon: FileCheck },
    { id: 'documents', label: isPersian ? 'اسناد و فرآیندهای ITSM' : 'Policies & ITSM Registry', icon: FileText },
    { id: 'training', label: isPersian ? 'آموزش و بایگانی شواهد' : 'Qualifications & Evidence', icon: Award },
    { id: 'architecture', label: t.architecture, icon: Layers },
    { id: 'system-settings', label: isPersian ? 'تنظیمات و پشتیبان‌گیری' : 'Settings & Backups', icon: Settings },
  ];

  return (
    <div className={`min-h-screen bg-[#f0f2f5] text-slate-850 flex flex-col font-sans`} dir={isPersian ? 'rtl' : 'ltr'} id="applet-root">
      {!currentUser ? (
        <Login
          onLogin={setCurrentUser}
          isPersian={isPersian}
          onLanguageToggle={() => setIsPersian(!isPersian)}
          currentLogo={logo}
          onLogoUpload={handleLogoUpload}
        />
      ) : (
        <>
          {/* Upper Global Navigation Header Bar */}
          <header className="border-b border-gray-200 bg-white sticky top-0 z-50 px-6 py-2 flex items-center justify-between shadow-sm h-14 shrink-0 transition-all z-10">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
                className="md:hidden p-1.5 text-slate-500 hover:text-slate-800 rounded-lg"
              >
                <Menu className="w-5 h-5" />
              </button>
              
              <div className="flex items-center gap-2">
                <div className="p-1 px-2.5 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-lg flex items-center gap-1.5 shadow-sm">
                  {logo ? (
                    <img src={logo} alt="Logo" className="w-5 h-5 object-contain rounded" />
                  ) : (
                    <ShieldAlert className="w-4 h-4 text-indigo-600 animate-pulse" />
                  )}
                  <span className="text-xs font-bold font-mono tracking-wider">{isPersian ? 'عمران آذرستان' : 'Azarestan'}</span>
                </div>
                <div>
                  <h1 className="text-xs md:text-sm font-bold text-gray-850 leading-none">{t.appName}</h1>
                  <p className="text-[9px] text-gray-500 mt-0.5 leading-none">{isPersian ? 'تهیه کننده: واحد فناوری اطلاعات و ارتباطات' : 'Prepared by: ICT Infrastructure Dept'}</p>
                </div>
              </div>
            </div>

            {/* Dynamic header stats & active role indicators */}
            <div className="flex items-center gap-2 md:gap-4">
              <div className="hidden lg:flex items-center gap-1.5 bg-indigo-50/60 border border-indigo-100 px-3 py-1 rounded-lg text-xs text-gray-700">
                <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></span>
                <span className="text-gray-400 text-[11px]">{isPersian ? 'کاربر:' : 'User:'}</span>
                <span className="font-bold text-slate-800">{currentUser.fullName}</span>
                <span className={`px-1.5 py-0.5 rounded text-[9px] text-white font-extrabold ${
                  currentUser.role === 'ADMIN' ? 'bg-red-650' : currentUser.role === 'EXPERT' ? 'bg-indigo-650' : 'bg-emerald-650'
                }`}>
                  {currentUser.role === 'ADMIN' ? (isPersian ? 'ادمین' : 'Admin') : 
                   currentUser.role === 'EXPERT' ? (isPersian ? 'کارشناس' : 'Expert') : 
                   (isPersian ? 'مدیر (دیداری)' : 'Manager')}
                </span>
              </div>

              <div className="hidden sm:flex items-center gap-1.5 bg-green-50 border border-green-200 px-3 py-1 rounded-full text-[11px] font-semibold text-green-700 shadow-sm">
                <span>● {isPersian ? 'وضعیت: پایدار' : 'Stable'}</span>
                <span className="text-green-300 opacity-40">|</span>
                <span className="text-gray-500">{isPersian ? 'انطباق:' : 'Adherence:'}</span>
                <span className="font-bold text-green-700">94.8%</span>
              </div>

              <button
                onClick={() => setIsPersian(!isPersian)}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-50 border border-gray-200 text-gray-700 hover:bg-slate-100 rounded-lg text-[11px] font-bold transition duration-200 shadow-sm"
                id="btn-lang-toggle"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{isPersian ? 'EN' : 'FA'}</span>
              </button>

              <button
                onClick={() => setCurrentUser(null)}
                className="flex items-center gap-1 px-3 py-1.5 bg-rose-50 border border-rose-200 text-rose-750 hover:bg-rose-600 hover:text-white font-bold rounded-lg text-[11px] transition duration-200 shadow-sm"
              >
                <span>{isPersian ? 'خروج' : 'Logout'}</span>
              </button>
            </div>
          </header>

          {/* Main Structural layout container split */}
          <div className="flex-1 flex flex-col md:flex-row relative">
            {/* Left Navigation Sidebar Desktop */}
            <aside className={`w-full md:w-64 bg-slate-900 text-slate-300 flex flex-col py-4 px-3 shrink-0 shadow-xl border-r border-slate-800 md:block ${mobileMenuOpen ? 'block' : 'hidden'} absolute md:relative z-40 h-full md:h-auto`}>
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400/60 uppercase tracking-wider font-sans font-bold px-3 block mb-2">{isPersian ? 'بخش‌های مدیریتی پرتال' : 'Directory Units'}</span>
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs font-semibold tracking-wide transition-colors ${
                        activeTab === item.id 
                          ? 'bg-indigo-600 text-white shadow-lg' 
                          : 'hover:bg-slate-800 text-slate-300 hover:text-white'
                      }`}
                      id={`side-nav-${item.id}`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
          
              <div className="px-3 py-4 border-t border-slate-800 mt-auto text-[10px] text-slate-400 space-y-1 block">
                <div className="font-bold text-white text-xs leading-normal">{isPersian ? 'پروژه بوشهر' : 'Bushehr Operations'}</div>
                <div className="opacity-70 text-[9px]">
                  {isPersian ? 'تهیه کننده: واحد فناوری اطلاعات' : 'By: ICT Department'}
                </div>
                <div className="opacity-40 text-[9px]">
                  {isPersian ? 'شرکت عمران آذرستان' : 'Omran Azarestan Company'}
                </div>
              </div>
            </aside>

        {/* Main Work Area Workspace */}
        <main className="flex-1 bg-[#f0f2f5] p-4 md:p-6 lg:p-8 overflow-y-auto" id="main-work-canvas">
          {/* Active Tab Router rendering child views */}
          {activeTab === 'dashboard' && (
            <Dashboard 
              t={t} 
              isPersian={isPersian} 
              onNavigate={handleNavigate} 
              syncAdLogs={syncAdLogs}
            />
          )}
          
          {activeTab === 'assets' && (
            <AssetManager 
              t={t} 
              isPersian={isPersian} 
              assets={assets}
              onAddAsset={handleAddAsset}
              onUpdateAsset={handleUpdateAsset}
              onDeleteAsset={handleDeleteAsset}
              currentUser={currentUser}
            />
          )}

          {activeTab === 'users' && (
            <DomainAccessControl 
              t={t} 
              isPersian={isPersian} 
              users={users}
              onSetUsers={setUsers}
              onAddUser={handleAddUser}
              onUpdateUser={handleUpdateUser}
              onDeleteUser={handleDeleteUser}
              adConfig={adConfig}
              onUpdateAdConfig={handleUpdateAdConfig}
              syncAdLogs={syncAdLogs}
              onTriggerSync={setSyncAdLogs}
              currentUser={currentUser}
              operators={operators}
              onSetOperators={setOperators}
            />
          )}

          {activeTab === 'infrastructure' && (
            <InfrastructureNetwork 
              t={t} 
              isPersian={isPersian} 
              vms={vms}
              onAddVm={handleAddVm}
              onUpdateVm={handleUpdateVm}
              onDeleteVm={handleDeleteVm}
              hosts={hosts}
              onAddHost={handleAddHost}
              onUpdateHost={handleUpdateHost}
              onDeleteHost={handleDeleteHost}
              switches={INITIAL_SWITCHES}
              onToggleVm={handleToggleVm}
              currentUser={currentUser}
            />
          )}

          {activeTab === 'backup' && (
            <BackupRegistry 
              t={t} 
              isPersian={isPersian} 
              backups={backups}
              onTriggerBackupRun={handleTriggerBackupRun}
              currentUser={currentUser}
            />
          )}

          {activeTab === 'audits' && (
            <AuditRiskSuite 
              t={t} 
              isPersian={isPersian} 
              audits={INITIAL_AUDIT_PLANS}
              nonconformities={nonconformities}
              risks={risks}
              onAddRisk={handleAddRisk}
              onAddNC={handleAddNC}
              currentUser={currentUser}
            />
          )}

          {activeTab === 'documents' && (
            <DocumentITSM 
              t={t} 
              isPersian={isPersian} 
              documents={documents}
              tickets={tickets}
              onApproveDoc={handleApproveDoc}
              onAddTicket={handleAddTicket}
              currentUser={currentUser}
            />
          )}

          {activeTab === 'training' && (
            <TrainingEvidence 
              t={t} 
              isPersian={isPersian} 
              training={training}
              evidence={evidence}
              onAddTraining={handleAddTraining}
              onAddEvidence={handleAddEvidence}
              currentUser={currentUser}
            />
          )}

          {activeTab === 'architecture' && (
            <ArchitectSpecs 
              isPersian={isPersian} 
            />
          )}

          {activeTab === 'system-settings' && (
            <SystemSettings
              isPersian={isPersian}
              currentUser={currentUser}
              logo={logo}
              onLogoUpload={handleLogoUpload}
              onResetLogo={handleResetLogo}
              assets={assets}
              setAssets={setAssets}
              users={users}
              setUsers={setUsers}
              vms={vms}
              setVms={setVms}
              backups={backups}
              setBackups={setBackups}
              risks={risks}
              setRisks={setRisks}
              nonconformities={nonconformities}
              setNonconformities={setNonconformities}
              tickets={tickets}
              setTickets={setTickets}
              documents={documents}
              setDocuments={setDocuments}
              training={training}
              setTraining={setTraining}
              evidence={evidence}
              setEvidence={setEvidence}
            />
          )}
        </main>
      </div>
      </>
      )}
    </div>
  );
}
