import React from 'react';
import { Shield, AlertTriangle, UserCheck, CheckCircle2, Cpu, Database, Network, Clock, ListFilter } from 'lucide-react';
import { Translations } from '../locales';

interface DashboardProps {
  t: Translations;
  isPersian: boolean;
  onNavigate: (tab: string) => void;
  syncAdLogs: string[];
}

export default function Dashboard({ t, isPersian, onNavigate, syncAdLogs }: DashboardProps) {
  // Mock data for the logs stream
  const systemLogs = [
    { id: 1, time: "23:18", type: "INFO", text: isPersian ? "پشتیبان‌گیری موفق از ماشین مجازی Database_SQL_Production توسط Veeam" : "Veeam: Database_SQL_Production daily backup finished with SUCCESS state." },
    { id: 2, time: "22:30", type: "AUDIT", text: isPersian ? "همگام‌سازی دوره‌ای Active Directory: ۲۵۰ کاربر بررسی شدند" : "AD sync completed: 250 users parsed, 4 Domain Admins found." },
    { id: 3, time: "21:05", type: "WARN", text: isPersian ? "ممیزی امنیتی: لایسنس پشتیبانی فیزیکی سرور HPE ProLiant DL380 G7 یک سال منقضی شده است" : "Audit: Physical DL380 G7 support license is expired. Security NC raised." },
    { id: 4, time: "18:22", type: "SECURITY", text: isPersian ? "اتصال موفق VPN از آدرس IP مجاز کاربر ممتاز (سینا یگانه)" : "SSL VPN: Privileged user s.yeganeh securely authenticated on FortiGate 70F." },
  ];

  return (
    <div className="space-y-6">
      {/* Upper Grid - Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Compliance Dial Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex items-center justify-between text-slate-100 relative overflow-hidden" id="card-compliance">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-medium">{t.complianceScore}</span>
            <h3 className="text-3xl font-extrabold text-indigo-400 font-sans">94.8%</h3>
            <p className="text-[11px] text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              {isPersian ? 'منطبق با ISO 27001' : 'ISO 27001 Certified'}
            </p>
          </div>
          <div className="relative w-16 h-16 flex items-center justify-center">
            {/* SVG Arc Progress Dial */}
            <svg className="w-full h-full -rotate-90">
              <circle cx="32" cy="32" r="28" stroke="#1e293b" strokeWidth="4" fill="transparent" />
              <circle cx="32" cy="32" r="28" stroke="#6366f1" strokeWidth="4" fill="transparent" strokeDasharray="175" strokeDashoffset="10" />
            </svg>
            <Shield className="w-6 h-6 text-indigo-400 absolute" />
          </div>
        </div>

        {/* Assets Stat Card */}
        <div 
          onClick={() => onNavigate('assets')}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex items-center justify-between text-slate-100 cursor-pointer hover:border-indigo-500 transition-all duration-200"
          id="card-assets"
        >
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-medium">{t.activeAssets}</span>
            <h3 className="text-3xl font-extrabold text-white font-sans">15 + 13</h3>
            <p className="text-[11px] text-slate-400">{isPersian ? '۱۵ سخت‌افزار + ۱۳ ماشین مجازی' : '15 HW nodes & 13 ESXi VMs'}</p>
          </div>
          <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
            <Database className="w-6 h-6" />
          </div>
        </div>

        {/* Privileged Admins Card */}
        <div 
          onClick={() => onNavigate('users')}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex items-center justify-between text-slate-100 cursor-pointer hover:border-indigo-500 transition-all duration-200"
          id="card-users"
        >
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-medium">{t.domainAdmins}</span>
            <h3 className="text-3xl font-extrabold text-amber-400 font-sans">4</h3>
            <p className="text-[11px] text-emerald-400 font-sans">100% MFA Active</p>
          </div>
          <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400">
            <UserCheck className="w-6 h-6" />
          </div>
        </div>

        {/* Open Risks & Incidents */}
        <div 
          onClick={() => onNavigate('risks')}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex items-center justify-between text-slate-100 cursor-pointer hover:border-red-500 transition-all duration-200"
          id="card-risks"
        >
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-medium">{t.openRisks}</span>
            <h3 className="text-3xl font-extrabold text-rose-500 font-sans">3</h3>
            <p className="text-[11px] text-rose-400 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              {isPersian ? '۱ رویکرد اصلاحی فوری' : '1 High SLA remediation required'}
            </p>
          </div>
          <div className="p-3 bg-rose-500/10 rounded-xl text-rose-400">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Middle Interactive Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Core Infrastructure Performance */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg text-slate-100 space-y-6 lg:col-span-2">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-indigo-400" />
              {t.infrastructureUtilization}
            </h3>
            <span className="text-xs text-slate-500 font-sans">{isPersian ? 'کلاستر HPE ESXi' : 'HPE ESXi Cluster Status'}</span>
          </div>

          <div className="space-y-4">
            {/* CPU Commit */}
            <div className="space-y-1.5" id="util-cpu">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">{isPersian ? 'تخصیص پردازنده (CPU Cores Allocation)' : 'Calculated vCPU Core allocation'}</span>
                <span className="text-indigo-400 font-sans">64% (36 / 56 Cores Committed)</span>
              </div>
              <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div className="bg-indigo-500 h-full rounded-full transition-all duration-500" style={{ width: '64%' }}></div>
              </div>
            </div>

            {/* RAM Commit */}
            <div className="space-y-1.5" id="util-ram">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">{isPersian ? 'تخصیص حافظه موقت (RAM Commits)' : 'RAM capacity commits'}</span>
                <span className="text-teal-400 font-sans">78% (500 / 640 GB Configured)</span>
              </div>
              <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div className="bg-teal-400 h-full rounded-full transition-all duration-500" style={{ width: '78%' }}></div>
              </div>
            </div>

            {/* SAN Storage Commit */}
            <div className="space-y-1.5" id="util-storage">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">{isPersian ? 'ذخیره‌ساز متمرکز دیتااستور (SAN DataStore Commit)' : 'SAN Target DataStore status'}</span>
                <span className="text-amber-400 font-sans">82% (13.1 / 16 TB Utilized)</span>
              </div>
              <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div className="bg-amber-400 h-full rounded-full transition-all duration-500" style={{ width: '82%' }}></div>
              </div>
            </div>

            {/* Network Interfaces load */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-3 text-center">
                <span className="text-[10px] text-slate-400 block mb-0.5">{isPersian ? 'شبکه‌های VLAN فعال فیزیکی' : 'VLAN Port Maps'}</span>
                <span className="text-lg font-bold text-white font-sans">12 Cisco switches</span>
              </div>
              <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-3 text-center">
                <span className="text-[10px] text-slate-400 block mb-0.5">{isPersian ? 'فریم‌ور فایروال لبه' : 'FortiGate Edge Status'}</span>
                <span className="text-lg font-bold text-emerald-400 font-sans">UTM Secured</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Audit Trail / Live Logs */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg text-slate-100 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-400" />
                {t.recentLogs}
              </h3>
            </div>

            <div className="space-y-3 font-mono text-[11px]" id="logs-feed border-b">
              {systemLogs.map((log) => (
                <div key={log.id} className="p-2 bg-slate-950/60 rounded-lg border border-slate-800/60 flex items-start gap-2.5">
                  <span className="text-indigo-400/80 text-[10px]">{log.time}</span>
                  <div className="flex-1">
                    <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold mr-1 ${
                      log.type === 'WARN' ? 'bg-amber-600/20 text-amber-400' :
                      log.type === 'SECURITY' ? 'bg-emerald-600/20 text-emerald-400' : 'bg-slate-800 text-slate-300'
                    }`}>
                      {log.type}
                    </span>
                    <p className="text-slate-300 mt-0.5 font-sans leading-relaxed">{log.text}</p>
                  </div>
                </div>
              ))}

              {/* Append Active Synchronizations dynamically from local memory logs if exists */}
              {syncAdLogs.length > 0 && (
                <div className="p-2 border border-emerald-800/50 bg-emerald-950/20 rounded-lg space-y-1 mt-2">
                  <span className="text-emerald-400 text-[10px] font-bold block">{isPersian ? 'عملیات سنکرون AD:' : 'Active Directory Bind Logs:'}</span>
                  {syncAdLogs.slice(-2).map((aLog, i) => (
                    <p key={i} className="text-[10px] text-slate-300 leading-normal">{aLog}</p>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800 mt-4">
            <p className="text-[10px] text-slate-500 leading-relaxed text-center">
              {isPersian 
                ? 'موقعیت زمانی پرتال متصل به زمان هماهنگ دوقلو محلی تهران' 
                : 'UTC Local Time Sync. Active directory policies match ISO audit targets.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
