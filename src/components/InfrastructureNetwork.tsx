import React, { useState } from 'react';
import { Cpu, Server, Network, Play, Square, Activity, ShieldOff, RefreshCw } from 'lucide-react';
import { VirtualMachine, NetworkDevice } from '../types';
import { Translations } from '../locales';

interface InfrastructureNetworkProps {
  t: Translations;
  isPersian: boolean;
  vms: VirtualMachine[];
  switches: NetworkDevice[];
  onToggleVm: (id: string, status: 'RUNNING' | 'STOPPED' | 'PAUSED') => void;
  currentUser: { username: string; fullName: string; role: 'ADMIN' | 'MANAGER' | 'EXPERT' };
}

export default function InfrastructureNetwork({ t, isPersian, vms, switches, onToggleVm, currentUser }: InfrastructureNetworkProps) {
  const [selectedVlan, setSelectedVlan] = useState<string>('ALL');
  const [activeVMHost, setActiveVMHost] = useState<string>('ALL');
  const [networkLogs, setNetworkLogs] = useState<string[]>([]);
  const [backingUpDevice, setBackingUpDevice] = useState<string | null>(null);

  const handleVmToggle = async (vmId: string, currentStatus: 'RUNNING' | 'STOPPED' | 'PAUSED') => {
    if (currentUser.role === 'MANAGER') {
      alert(isPersian ? 'خطا: شما به عنوان مدیر دسترسی فقط مشاهده دارید و مجاز به تغییر وضعیت ماشین‌های مجازی نیستید.' : 'Access Denied: Read-only Managers are not authorized to toggle VM servers.');
      return;
    }
    try {
      const response = await fetch('/api/vm/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: vmId, currentStatus })
      });
      const result = await response.json();
      if (result.success) {
        onToggleVm(vmId, result.newStatus);
        
        // Log to local console feed
        const stamp = new Date().toLocaleTimeString();
        setNetworkLogs(prev => [
          `[${stamp}] INFO: State altered for ${vmId} to ${result.newStatus} on ESXi G10 cluster.`,
          ...prev
        ]);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeviceBackup = async (switchId: string, switchName: string, ip: string) => {
    if (currentUser.role === 'MANAGER') {
      alert(isPersian ? 'خطا: سطح دسترسی شما مدیر است و امکان راه‌اندازی فرآیند پشتیبان‌گیری مستقیم از تجهیزات سوییچ شبکه را ندارید.' : 'Access Denied: Managers back up locks on network switches are enforced.');
      return;
    }
    setBackingUpDevice(switchId);
    try {
      const response = await fetch('/api/network/backup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId: switchId, deviceName: switchName, ipAddress: ip })
      });
      const result = await response.json();
      if (result.success && result.logs) {
        setNetworkLogs(prev => [...result.logs, ...prev]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setBackingUpDevice(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Upper HPE Host Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* HPE DL380 Gen10 High Performance host */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg text-slate-100 flex gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 shrink-0">
            <Server className="w-6 h-6" />
          </div>
          <div className="space-y-3 flex-1">
            <div>
              <div className="flex justify-between items-start">
                <h4 className="text-sm font-bold text-slate-200">HPE ProLiant DL380 Gen10 (Rack unit 12)</h4>
                <span className="bg-emerald-950/40 border border-emerald-800 text-emerald-400 text-[9px] px-2 py-0.5 rounded-full font-mono">PRIMARY HOST</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">{isPersian ? 'سیستم مدیریت متمرکز ماشین‌های بحرانی سازمان' : 'Hosts 7 critical database and Active Directory vSphere environments'}</p>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80">
                <span className="text-[9px] text-slate-400 block">CPU Cores</span>
                <span className="font-bold text-slate-200 font-sans">40 / 56 Cores</span>
              </div>
              <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80">
                <span className="text-[9px] text-slate-400 block">RAM committed</span>
                <span className="font-bold text-slate-200 font-sans">412 / 512 GB</span>
              </div>
              <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80">
                <span className="text-[9px] text-slate-400 block">VMs Hosted</span>
                <span className="font-bold text-indigo-400 font-sans">7 VMs</span>
              </div>
            </div>
          </div>
        </div>

        {/* HPE DL380 Gen7 Legacy host */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg text-slate-100 flex gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 shrink-0">
            <Server className="w-6 h-6" />
          </div>
          <div className="space-y-3 flex-1">
            <div>
              <div className="flex justify-between items-start">
                <h4 className="text-sm font-bold text-slate-200">HPE ProLiant DL380 Gen7 (Rack unit 16)</h4>
                <span className="bg-amber-950/40 border border-amber-800 text-amber-500 text-[9px] px-2 py-0.5 rounded-full font-mono font-sans">WARRANTY INCIDENT</span>
              </div>
              <p className="text-[11px] text-rose-400/90 mt-1">
                {isPersian 
                  ? 'منقضی شدن گارانتی قطعات سخت‌افزاری • به کارهای ثانویه اختصاص یافت.' 
                  : 'Hardware warranty expired. Recommended to restrict to replica & test labs.'}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80">
                <span className="text-[9px] text-slate-400 block">CPU Cores</span>
                <span className="font-bold text-slate-200 font-sans">14 / 24 Cores</span>
              </div>
              <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80">
                <span className="text-[9px] text-slate-400 block">RAM committed</span>
                <span className="font-bold text-slate-200 font-sans">88 / 128 GB</span>
              </div>
              <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80">
                <span className="text-[9px] text-slate-400 block">VMs Hosted</span>
                <span className="font-bold text-amber-400 font-sans">6 VMs</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: left VMs inventory, right switches and router logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* VMs database interactive rows */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100 lg:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-indigo-400" />
              {isPersian ? 'ماشین‌های مجازی فعال در کلاستر ESXi' : 'ESXi Virtual Clusters Pool'}
            </h3>
            
            <div className="flex gap-1.5 text-xs select-none">
              <span 
                onClick={() => setActiveVMHost('ALL')} 
                className={`px-2 py-1 rounded-lg cursor-pointer ${activeVMHost === 'ALL' ? 'bg-indigo-600 text-white' : 'bg-slate-950 text-slate-400'}`}
              >
                {isPersian ? 'همه' : 'All'}
              </span>
              <span 
                onClick={() => setActiveVMHost('HPE DL380 Gen10')} 
                className={`px-2 py-1 rounded-lg cursor-pointer ${activeVMHost === 'HPE DL380 Gen10' ? 'bg-indigo-600 text-white' : 'bg-slate-950 text-slate-400'}`}
              >
                Gen10
              </span>
              <span 
                onClick={() => setActiveVMHost('HPE DL380 Gen7')} 
                className={`px-2 py-1 rounded-lg cursor-pointer ${activeVMHost === 'HPE DL380 Gen7' ? 'bg-indigo-600 text-white' : 'bg-slate-950 text-slate-400'}`}
              >
                Gen7
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className={`w-full text-xs text-slate-300 ${isPersian ? 'text-right' : 'text-left'}`}>
              <thead>
                <tr className="border-b border-slate-850 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 px-2">VM Name / IP</th>
                  <th className="py-2.5 px-2">OS System</th>
                  <th className="py-2.5 px-2">vCPUs / RAM</th>
                  <th className="py-2.5 px-2">assigned Host</th>
                  <th className="py-2.5 px-2">Status</th>
                  <th className="py-2.5 px-2 text-right">Power</th>
                </tr>
              </thead>
              <tbody>
                {vms
                  .filter(vm => activeVMHost === 'ALL' || vm.hostName === activeVMHost)
                  .map((vm) => (
                    <tr key={vm.id} className="border-b border-slate-800/40 hover:bg-slate-800/20 transition">
                      <td className="py-2.5 px-2">
                        <div>
                          <p className="text-slate-100 font-bold font-mono">{vm.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{vm.ipAddress}</p>
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-slate-400 text-[10px]">{vm.os}</td>
                      <td className="py-2.5 px-2 font-mono text-[10px]">{vm.vCPUs} vCPUs • {vm.ramGb} GB</td>
                      <td className="py-2.5 px-2 text-slate-400 text-[10px]">{vm.hostName}</td>
                      <td className="py-2.5 px-2">
                        <span className={`inline-flex items-center gap-1.5 text-[9px] font-bold ${
                          vm.status === 'RUNNING' ? 'text-emerald-400' : 'text-slate-400'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${vm.status === 'RUNNING' ? 'bg-emerald-400' : 'bg-slate-400'}`}></span>
                          {vm.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-right">
                        <button
                          onClick={() => handleVmToggle(vm.id, vm.status)}
                          className={`p-1.5 rounded-lg border transition ${
                            vm.status === 'RUNNING' 
                              ? 'border-rose-900/30 text-rose-400 bg-rose-950/20 hover:bg-rose-900/30' 
                              : 'border-emerald-900/30 text-emerald-400 bg-emerald-950/20 hover:bg-emerald-900/30'
                          }`}
                          id={`btn-vm-toggle-${vm.id}`}
                        >
                          {vm.status === 'RUNNING' ? <Play className="w-3.5 h-3.5 rotate-90" /> : <Play className="w-3.5 h-3.5" />}
                        </button>
                      </td>
                    </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Cisco Switch backup, FortiGate monitor terminal */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <Network className="w-5 h-5 text-indigo-400" />
                {isPersian ? 'شبکه و فایروال لبه FortiGate' : 'Security Edge FortiGate'}
              </h3>
            </div>

            <div className="space-y-2 text-xs">
              <p className="text-slate-400 font-medium">{isPersian ? 'لیست سوئیچ‌های ۲۴ و ۴۸ پورت سیسکو:' : 'Active Managed Switched Ports:'}</p>
              
              <div className="space-y-1.5 overflow-y-auto max-h-[180px] pr-1 scrollbar-thin">
                {switches.slice(0, 4).map((sw) => (
                  <div key={sw.id} className="p-2 bg-slate-950 border border-slate-850 rounded-xl flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-200">{sw.name}</p>
                      <p className="text-[10px] text-slate-400 font-mono">{sw.ipAddress}</p>
                    </div>
                    <button
                      onClick={() => handleDeviceBackup(sw.id, sw.name, sw.ipAddress)}
                      disabled={backingUpDevice === sw.id}
                      className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[10px] font-mono flex items-center gap-1 transition"
                      id={`btn-bak-sw-${sw.id}`}
                    >
                      <RefreshCw className={`w-3 h-3 ${backingUpDevice === sw.id ? 'animate-spin' : ''}`} />
                      BACKUP
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Network live console logs */}
          <div className="mt-4 pt-3 border-t border-slate-800">
            <div className="bg-slate-950 rounded-xl p-3 font-mono text-[10px] text-indigo-400 h-[100px] overflow-y-auto space-y-1">
              <p className="text-slate-400">// TRAPPED SNMP SNMPv3 PACKETS</p>
              {networkLogs.length > 0 ? (
                networkLogs.map((log, i) => <p key={i} className="leading-tight text-indigo-300">{log}</p>)
              ) : (
                <p className="text-slate-400 italic text-center py-4">{isPersian ? 'گزارش لاگ شبکه خالی است' : 'Logs stream idle'}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
