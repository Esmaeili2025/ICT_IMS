import React, { useState } from 'react';
import { Database, ShieldAlert, CheckCircle2, AlertOctagon, HelpCircle, RefreshCw, BadgeInfo } from 'lucide-react';
import { BackupJob } from '../types';
import { Translations } from '../locales';

interface BackupRegistryProps {
  t: Translations;
  isPersian: boolean;
  backups: BackupJob[];
  onTriggerBackupRun: (id: string, status: 'SUCCESS' | 'WARNING' | 'FAILED') => void;
  currentUser: { username: string; fullName: string; role: 'ADMIN' | 'MANAGER' | 'EXPERT' };
}

export default function BackupRegistry({ t, isPersian, backups, onTriggerBackupRun, currentUser }: BackupRegistryProps) {
  const [runningJobId, setRunningJobId] = useState<string | null>(null);
  const [veeamLogs, setVeeamLogs] = useState<string[]>([]);

  const handleBackupTestTrigger = async (jobId: string, jobName: string) => {
    setRunningJobId(jobId);
    try {
      const response = await fetch('/api/backup/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId, jobName })
      });
      const result = await response.json();
      if (result.success && result.logs) {
        setVeeamLogs(prev => [...result.logs, ...prev]);
        onTriggerBackupRun(jobId, 'SUCCESS');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setTimeout(() => setRunningJobId(null), 800);
    }
  };

  return (
    <div className="space-y-6">
      {/* Upper Alerts & KPIs Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex items-center gap-4 text-slate-100">
          <div className="p-3.5 bg-emerald-500/10 rounded-xl text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-sans">BACKUP SUCCESS RATE</span>
            <h4 className="text-xl font-extrabold font-mono">99.2%</h4>
            <p className="text-[10px] text-slate-400">{isPersian ? 'میانگین ۳۰ روز گذشته' : 'Average across past 30 days pool'}</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex items-center gap-4 text-slate-100">
          <div className="p-3.5 bg-amber-500/10 rounded-xl text-amber-400">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-sans">RTO DELAY VIOLATIONS</span>
            <h4 className="text-xl font-extrabold font-mono text-amber-400">0</h4>
            <p className="text-[10px] text-slate-400">{isPersian ? 'انطباق ۱۰۰٪ با زمان SLA' : '100% adherence to mitigation RTOs'}</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex items-center gap-4 text-slate-100">
          <div className="p-3.5 bg-rose-500/10 rounded-xl text-rose-400">
            <AlertOctagon className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-sans">UNPROTECTED ESXi DATASTORES</span>
            <h4 className="text-xl font-extrabold font-mono text-rose-500">0</h4>
            <p className="text-[10px] text-slate-400">{isPersian ? 'تمام دیسک‌ها محافظت می‌شوند' : 'All datastores reside under backup schedules'}</p>
          </div>
        </div>
      </div>

      {/* Veeam Backup Jobs table and details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100 lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Database className="w-5 h-5 text-indigo-400" />
              {isPersian ? 'پالیسی‌های زمان‌بندی بکاپ مرکز داده (Veeam B&R)' : 'Active Veeam backup Policies'}
            </h3>
            <span className="text-xs text-slate-400 font-sans">{backups.length} Registered Rules</span>
          </div>

          <div className="overflow-x-auto">
            <table className={`w-full text-xs text-slate-300 ${isPersian ? 'text-right' : 'text-left'}`}>
              <thead>
                <tr className="border-b border-slate-850 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 px-2">Backup Job / Schedule</th>
                  <th className="py-2.5 px-2">Storage Target</th>
                  <th className="py-2.5 px-2">RPO Requirement</th>
                  <th className="py-2.5 px-2">Last Status</th>
                  <th className="py-2.5 px-2 text-right">Drill Test</th>
                </tr>
              </thead>
              <tbody>
                {backups.map((job) => (
                  <tr key={job.id} className="border-b border-slate-800/40 hover:bg-slate-800/20 transition">
                    <td className="py-3 px-2">
                      <div>
                        <p className="text-slate-100 font-bold font-sans">{job.name}</p>
                        <p className="text-[10px] text-slate-400 font-mono font-sans">{job.schedule}</p>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-slate-400 text-[10px]">{job.target}</td>
                    <td className="py-3 px-2 font-mono text-[10px]">{job.rpoHours}h RPO • {job.rtoMinutes}m RTO</td>
                    <td className="py-3 px-2">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        job.lastRunStatus === 'SUCCESS' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                        job.lastRunStatus === 'WARNING' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-slate-950 text-slate-400'
                      }`}>
                        {job.lastRunStatus}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right">
                      <button
                        onClick={() => {
                          if (currentUser.role === 'MANAGER') {
                            alert(isPersian ? 'خطا: سطح دسترسی شما "مدیر" است که فاقد مجوز آغاز تست بازیابی اطلاعات بکاپ سازمانی می‌باشد.' : 'Access Denied: Read-only Managers are not authorized to invoke Veeam restoration tests.');
                            return;
                          }
                          handleBackupTestTrigger(job.id, job.name);
                        }}
                        disabled={runningJobId === job.id}
                        className={`p-1 px-2.5 border rounded text-[10px] font-medium transition flex items-center gap-1.5 ml-auto ${
                          currentUser.role === 'MANAGER'
                            ? 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed opacity-50'
                            : 'bg-indigo-600/10 hover:bg-indigo-600 border-indigo-500/20 text-indigo-300 hover:text-white'
                        }`}
                        id={`btn-dril-${job.id}`}
                      >
                        <RefreshCw className={`w-3 h-3 ${runningJobId === job.id ? 'animate-spin' : ''}`} />
                        {currentUser.role === 'MANAGER' ? (isPersian ? 'غیر فعال' : 'Viewer Locked') : (isPersian ? 'تست بازیابی' : 'TEST Restoration')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Console Log outputs for Veeam API replies */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-indigo-400" />
                {isPersian ? 'پایش لحظه‌ای صحت بازیابی اطلاعات' : 'Veeam Disaster Drill Logs'}
              </h3>
            </div>

            <div className="bg-slate-950 rounded-xl p-3 font-mono text-[10px] text-emerald-400 h-[180px] overflow-y-auto space-y-1">
              <p className="text-slate-455">// WAITING FOR VEEAM TRIGGER EVENT</p>
              {veeamLogs.length > 0 ? (
                veeamLogs.map((log, i) => (
                  <p key={i} className="leading-tight text-emerald-300">{log}</p>
                ))
              ) : (
                <p className="text-slate-400 italic text-center py-10">{isPersian ? 'لاگی جهت نمایش وجود ندارد. با زدن دکمه TEST شبیه‌سازی را شروع کنید.' : 'No diagnostic runs logged in this layout.'}</p>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/80 mt-4 bg-slate-900 flex items-start gap-2 text-[10px] text-slate-400 leading-normal">
            <BadgeInfo className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
            <p>
              {isPersian 
                ? 'طبق استانداردهای پدافند غیرعامل و ممیزی ISO 27050، کارهای پشتیبان‌گیری کلیدی باید گواه تائید بازیابی معتبر فیزیکی با نرخ حداقل دو باری در ماه داشته باشند.' 
                : 'ISO 27050 policy benchmarks dictate that production databases require double monthly offline restore test confirmations.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
