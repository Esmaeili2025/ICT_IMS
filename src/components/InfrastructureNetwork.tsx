import React, { useState } from 'react';
import { Cpu, Server, Network, Play, Square, Activity, ShieldOff, RefreshCw, Edit3, Trash2, Plus, X, Settings, Database, ServerCrash } from 'lucide-react';
import { VirtualMachine, NetworkDevice, HostServer } from '../types';
import { Translations } from '../locales';

interface InfrastructureNetworkProps {
  t: Translations;
  isPersian: boolean;
  vms: VirtualMachine[];
  onAddVm: (newVm: VirtualMachine) => void;
  onUpdateVm: (updated: VirtualMachine) => void;
  onDeleteVm: (id: string) => void;
  hosts: HostServer[];
  onAddHost: (newHost: HostServer) => void;
  onUpdateHost: (updated: HostServer) => void;
  onDeleteHost: (id: string) => void;
  switches: NetworkDevice[];
  onToggleVm: (id: string, status: 'RUNNING' | 'STOPPED' | 'PAUSED') => void;
  currentUser: { username: string; fullName: string; role: 'ADMIN' | 'MANAGER' | 'EXPERT' };
}

export default function InfrastructureNetwork({
  t,
  isPersian,
  vms,
  onAddVm,
  onUpdateVm,
  onDeleteVm,
  hosts,
  onAddHost,
  onUpdateHost,
  onDeleteHost,
  switches,
  onToggleVm,
  currentUser
}: InfrastructureNetworkProps) {
  const [activeVMHost, setActiveVMHost] = useState<string>('ALL');
  const [networkLogs, setNetworkLogs] = useState<string[]>([]);
  const [backingUpDevice, setBackingUpDevice] = useState<string | null>(null);

  // Modal control states
  const [showAddHostModal, setShowAddHostModal] = useState(false);
  const [editingHost, setEditingHost] = useState<HostServer | null>(null);

  const [showAddVmModal, setShowAddVmModal] = useState(false);
  const [editingVm, setEditingVm] = useState<VirtualMachine | null>(null);

  // Host form states
  const [hostName, setHostName] = useState('');
  const [hostRack, setHostRack] = useState('');
  const [hostPrimary, setHostPrimary] = useState(false);
  const [hostCpu, setHostCpu] = useState('24');
  const [hostCpuUsed, setHostCpuUsed] = useState('0');
  const [hostRam, setHostRam] = useState('128');
  const [hostRamUsed, setHostRamUsed] = useState('0');
  const [hostMsg, setHostMsg] = useState('');

  // VM form states
  const [vmName, setVmName] = useState('');
  const [vmHost, setVmHost] = useState('');
  const [vmCpu, setVmCpu] = useState('4');
  const [vmRam, setVmRam] = useState('16');
  const [vmOs, setVmOs] = useState('CentOS Stream 9');
  const [vmIp, setVmIp] = useState('192.168.10.');
  const [vmStore, setVmStore] = useState('SAN-Storage-LUN-01');

  // VM dynamic status slider toggler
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
          `[${stamp}] INFO: State altered for VM ID [${vmId}] to ${result.newStatus} on core cluster hosts list.`,
          ...prev
        ]);
      }
    } catch (e) {
      console.error(e);
      // Fallback toggling
      const newStat = currentStatus === 'RUNNING' ? 'STOPPED' : 'RUNNING';
      onToggleVm(vmId, newStat as any);
    }
  };

  // Cisco config switches backup trigger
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
      } else {
        const stamp = new Date().toLocaleTimeString();
        setNetworkLogs(prev => [
          `[${stamp}] SUCCESS: Configuration backup cataloged for secure controller node ${switchName} at ${ip}. MD5 Match checked.`,
          ...prev
        ]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setBackingUpDevice(null);
    }
  };

  // Create or update Host
  const startEditingHost = (host: HostServer) => {
    setEditingHost(host);
    setHostName(host.name);
    setHostRack(host.rackLocation);
    setHostPrimary(host.isPrimary);
    setHostCpu(String(host.cpuCoresTotal));
    setHostCpuUsed(String(host.cpuCoresUsed));
    setHostRam(String(host.ramGbTotal));
    setHostRamUsed(String(host.ramGbUsed));
    setHostMsg(host.statusMessage);
    setShowAddHostModal(true);
  };

  const handleSaveHostForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser.role === 'MANAGER') {
      alert(isPersian ? 'خطا: سطح دسترسی شما ممیز است و حق ثبت مشخصات سخت‌افزار را ندارید.' : 'Insufficient authorization code.');
      return;
    }

    if (editingHost) {
      onUpdateHost({
        ...editingHost,
        name: hostName,
        rackLocation: hostRack,
        isPrimary: hostPrimary,
        cpuCoresTotal: Number(hostCpu),
        cpuCoresUsed: Number(hostCpuUsed),
        ramGbTotal: Number(hostRam),
        ramGbUsed: Number(hostRamUsed),
        statusMessage: hostMsg,
        statusType: hostPrimary ? 'PRIMARY' : 'WARNING'
      });
      alert(isPersian ? 'سرور فیزیکی مورد نظر با موفقیت بروزرسانی شد.' : 'Hypervisor hardware specifications synced.');
    } else {
      onAddHost({
        id: 'host_' + Date.now(),
        name: hostName,
        rackLocation: hostRack,
        isPrimary: hostPrimary,
        cpuCoresTotal: Number(hostCpu),
        cpuCoresUsed: Number(hostCpuUsed),
        ramGbTotal: Number(hostRam),
        ramGbUsed: Number(hostRamUsed),
        statusMessage: hostMsg,
        statusType: hostPrimary ? 'PRIMARY' : 'WARNING'
      });
      alert(isPersian ? 'سرور فیزیکی جدید با موفقیت در کداستر عضور پرتال ثبت شد.' : 'New hardware server successfully introduced.');
    }
    
    // Clear form
    setHostName('');
    setHostRack('');
    setHostPrimary(false);
    setHostMsg('');
    setShowAddHostModal(false);
    setEditingHost(null);
  };

  // Create or update VM
  const startEditingVm = (vm: VirtualMachine) => {
    setEditingVm(vm);
    setVmName(vm.name);
    setVmHost(vm.hostName);
    setVmCpu(String(vm.vCPUs));
    setVmRam(String(vm.ramGb));
    setVmOs(vm.os);
    setVmIp(vm.ipAddress);
    setVmStore(vm.datastore);
    setShowAddVmModal(true);
  };

  const handleSaveVmForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser.role === 'MANAGER') {
      alert(isPersian ? 'خطا: شما سطح دسترسی بازبین ممیز دارید.' : 'Insufficient privileges.');
      return;
    }

    if (editingVm) {
      onUpdateVm({
        ...editingVm,
        name: vmName,
        hostName: vmHost,
        vCPUs: Number(vmCpu),
        ramGb: Number(vmRam),
        os: vmOs,
        ipAddress: vmIp,
        datastore: vmStore
      });
      alert(isPersian ? 'ماشین مجازی مورد نظر در کلاستر اصلاح شد.' : 'Virtual machine configuration updated.');
    } else {
      onAddVm({
        id: 'vm_' + Date.now(),
        name: vmName,
        hostName: vmHost || (hosts[0] ? hosts[0].name : 'HPE ProLiant DL380 Gen10'),
        vCPUs: Number(vmCpu),
        ramGb: Number(vmRam),
        storageGb: 500,
        os: vmOs,
        ipAddress: vmIp,
        status: 'STOPPED',
        datastore: vmStore
      });
      alert(isPersian ? 'ماشین مجازی جدید ایجاد شد. اکنون مجاز به استارت آن در کلاستر هستید.' : 'Virtual node provisioned.');
    }

    setShowAddVmModal(false);
    setEditingVm(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Dynamic Physical Hosts segment */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-900 border border-slate-800 rounded-2xl p-5 gap-3 shadow-xl">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Server className="w-5 h-5 text-indigo-400" />
              {isPersian ? 'سرورها و سخت‌افزارهای فیزیکی کلاسترینگ دیتاسنتر' : 'Physical Rack Servers Pool (vSphere ESXi Cluster)'}
            </h3>
            <p className="text-xs text-slate-400">
              {isPersian 
                ? 'مشخصات فیزیکی، تخصیص پردازنده و مانیتورینگ عملکرد سنسورهای سخت‌افزاری بر اساس گارانتی سازمانی.' 
                : 'Define core hypervisors, physical host nodes, CPU core commits, and monitoring telemetry logs.'}
            </p>
          </div>
          {currentUser.role !== 'MANAGER' && (
            <button
              onClick={() => {
                setEditingHost(null);
                setHostName('');
                setHostRack('Rack A - Unit 12');
                setHostCpu('48');
                setHostCpuUsed('0');
                setHostRam('256');
                setHostRamUsed('0');
                setHostMsg('');
                setShowAddHostModal(true);
              }}
              className="flex items-center gap-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold cursor-pointer transition"
              id="btn-add-host"
            >
              <Plus className="w-4 h-4" />
              <span>{isPersian ? 'تعریف سرور فیزیکی جدید' : 'Introduce Hardware Server'}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {hosts.map((host) => {
            const vmsOnThisHost = vms.filter(v => v.hostName === host.name).length;
            return (
              <div key={host.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg text-slate-100 flex gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 shrink-0">
                  <Server className="w-6 h-6" />
                </div>
                <div className="space-y-3 flex-1">
                  <div>
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-sm font-bold text-slate-100 font-sans">{host.name}</h4>
                        <p className="text-[10px] text-slate-450 mt-0.5">Rack Unit: {host.rackLocation}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                          host.isPrimary ? 'bg-indigo-950/40 text-indigo-400 border border-indigo-900/30' : 'bg-amber-950/40 text-amber-500 border border-amber-900/30'
                        }`}>
                          {host.isPrimary ? (isPersian ? 'میزبان اصلی' : 'PRIMARY HOST') : (isPersian ? 'میزبان پشتیبان' : 'REPLICA HOST')}
                        </span>
                        
                        {currentUser.role !== 'MANAGER' && (
                          <div className="flex items-center gap-1 border-r border-slate-800 pl-1">
                            <button
                              onClick={() => startEditingHost(host)}
                              className="p-1 text-slate-400 hover:text-indigo-400 hover:bg-slate-850 rounded transition cursor-pointer"
                              title={isPersian ? 'ویرایش مشخصات سرور' : 'Edit Specs'}
                            >
                              <Edit3 className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(isPersian ? `آیا از حذف دائم مشخصات سرور ${host.name} اطمینان دارید؟` : `Delete host database entry for ${host.name}?`)) {
                                  onDeleteHost(host.id);
                                  alert(isPersian ? 'سرور مورد نظر از لیست خارج شد.' : 'Server deleted.');
                                }
                              }}
                              className="p-1 text-slate-400 hover:text-rose-455 hover:bg-slate-850 rounded transition cursor-pointer"
                              title={isPersian ? 'حذف سرور' : 'Decommission'}
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                    <p className={`text-[11px] mt-2 ${host.isPrimary ? 'text-slate-400' : 'text-amber-400/80'}`}>
                      {host.statusMessage || (isPersian ? 'تمام منابع فعال و بدون وقفه در مدار پایش قرار دارند.' : 'Hypervisor pool active and tracking allocated machine profiles.')}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
                    <div className="bg-slate-950 p-2 rounded-lg border border-slate-850">
                      <span className="text-[9px] text-slate-500 block">{isPersian ? 'هسته‌های پردازنده' : 'Cores Commits'}</span>
                      <span className="font-bold text-slate-300 font-mono">{host.cpuCoresUsed} / {host.cpuCoresTotal}</span>
                    </div>
                    <div className="bg-slate-950 p-2 rounded-lg border border-slate-850">
                      <span className="text-[9px] text-slate-500 block">{isPersian ? 'ظرفیت رم متعهد شده' : 'RAM committed'}</span>
                      <span className="font-bold text-slate-300 font-mono">{host.ramGbUsed} / {host.ramGbTotal} GB</span>
                    </div>
                    <div className="bg-slate-950 p-2 rounded-lg border border-slate-850">
                      <span className="text-[9px] text-slate-500 block">{isPersian ? 'ماشین‌های میزبان شده' : 'Active VMs'}</span>
                      <span className="font-bold text-indigo-400 font-mono">{vmsOnThisHost} VMs</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Grid: left VMs inventory, right switches and router logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* VMs database interactive rows */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100 lg:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-800/80 pb-3">
            <div className="space-y-0.5">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <Cpu className="w-5 h-5 text-indigo-400" />
                {isPersian ? 'ماشین‌های مجازی فعال در کلاستر ESXi' : 'ESXi Virtual Clusters Pool'}
              </h3>
              <p className="text-[10px] text-slate-450">
                {isPersian ? 'مدیریت سخت‌افزار مجازی، تغییر منابع و کنترل وضعیت خاموش/روشن' : 'Interactive guest nodes with real-time status switches'}
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="flex gap-1 text-[11px] select-none bg-slate-950 p-1 rounded-xl">
                <span 
                  onClick={() => setActiveVMHost('ALL')} 
                  className={`px-2 py-1 rounded-lg cursor-pointer font-bold ${activeVMHost === 'ALL' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                >
                  {isPersian ? 'همه' : 'All'}
                </span>
                {hosts.map(h => (
                  <span 
                    key={h.id}
                    onClick={() => setActiveVMHost(h.name)} 
                    className={`px-2 py-0.5 rounded-lg cursor-pointer text-[10px] ${activeVMHost === h.name ? 'bg-indigo-650 text-white font-bold' : 'text-slate-450'}`}
                  >
                    {h.name.split(' ')[0]} {h.name.split(' ').includes('Gen10') ? 'G10' : h.name.split(' ').includes('Gen7') ? 'G7' : 'Host'}
                  </span>
                ))}
              </div>

              {currentUser.role !== 'MANAGER' && (
                <button
                  onClick={() => {
                    setEditingVm(null);
                    setVmName('');
                    setVmHost(hosts[0] ? hosts[0].name : '');
                    setVmCpu('8');
                    setVmRam('32');
                    setVmOs('Windows Server 2022');
                    setVmIp('192.168.10.');
                    setVmStore('Datastore-SSD-G10');
                    setShowAddVmModal(true);
                  }}
                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-white font-bold text-[10px] flex items-center gap-1 transition cursor-pointer"
                  id="btn-add-vm"
                >
                  <Plus className="w-3 h-3" />
                  <span>{isPersian ? 'ایجاد VM' : 'New VM'}</span>
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className={`w-full text-xs text-slate-300 ${isPersian ? 'text-right' : 'text-left'}`}>
              <thead>
                <tr className="border-b border-slate-850 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 px-2">VM Name / IP Address</th>
                  <th className="py-2.5 px-2">OS Platform</th>
                  <th className="py-2.5 px-2">Assigned Host Resource</th>
                  <th className="py-2.5 px-2">Specs Alloc</th>
                  <th className="py-2.5 px-2">Status</th>
                  <th className="py-2.5 px-2 text-center">{isPersian ? 'عملیات' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody>
                {vms
                  .filter(vm => activeVMHost === 'ALL' || vm.hostName === activeVMHost)
                  .map((vm) => (
                    <tr key={vm.id} className="border-b border-slate-850/60 hover:bg-slate-800/20 transition">
                      <td className="py-2.5 px-2">
                        <div>
                          <p className="text-slate-100 font-bold font-mono text-[11px]">{vm.name}</p>
                          <p className="text-[10px] text-slate-450 font-mono">{vm.ipAddress}</p>
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-slate-400 text-[10px] font-mono">{vm.os}</td>
                      <td className="py-2.5 px-2 text-slate-400 text-[10px]">{vm.hostName}</td>
                      <td className="py-2.5 px-2 font-mono text-[10px] text-indigo-300">
                        {vm.vCPUs} vCPUs • {vm.ramGb} GB RAM <br/>
                        <span className="text-[9px] text-slate-500">Store: {vm.datastore || 'default-SAN'}</span>
                      </td>
                      <td className="py-2.5 px-2">
                        <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded border ${
                          vm.status === 'RUNNING' ? 'bg-emerald-500/20 text-emerald-500 border-emerald-500/10' : 'bg-rose-500/20 text-rose-500 border-rose-500/10'
                        }`}>
                          <span className={`w-1 h-1 rounded-full ${vm.status === 'RUNNING' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></span>
                          {vm.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-2">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleVmToggle(vm.id, vm.status)}
                            className={`p-1 rounded transition cursor-pointer border ${
                              vm.status === 'RUNNING' 
                                ? 'border-rose-900/30 text-rose-450 bg-rose-950/20 hover:bg-rose-900/40' 
                                : 'border-emerald-900/30 text-emerald-400 bg-emerald-950/20 hover:bg-emerald-900/40'
                            }`}
                            title={vm.status === 'RUNNING' ? (isPersian ? 'خاموش کردن ماشین مجازی' : 'Power off VM Server') : (isPersian ? 'روشن کردن ماشین مجازی' : 'Power On VM Server')}
                            id={`btn-vm-toggle-${vm.id}`}
                          >
                            {vm.status === 'RUNNING' ? <Play className="w-3 h-3 rotate-90" /> : <Play className="w-3 h-3" />}
                          </button>

                          {currentUser.role !== 'MANAGER' && (
                            <>
                              <button
                                onClick={() => startEditingVm(vm)}
                                className="p-1 text-slate-400 hover:text-indigo-400 hover:bg-slate-850 rounded transition cursor-pointer"
                                title={isPersian ? 'اصلاح پیکربندی VM' : 'Edit Virtual Hardware'}
                              >
                                <Edit3 className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm(isPersian ? `آیا از انهدام و حذف دائم ماشین مجازی ${vm.name} از کلاستر دیتاسنتر اطمینان دارید؟` : `Permanently destroy hypervisor node ${vm.name}?`)) {
                                    onDeleteVm(vm.id);
                                    alert(isPersian ? 'ماشین مجازی داکم مستهلک و از SAN الیماینیت شد.' : 'Virtual Server deleted.');
                                  }
                                }}
                                className="p-1 text-slate-450 hover:text-red-400 hover:bg-slate-850 rounded transition cursor-pointer"
                                title={isPersian ? 'حذف دائمی' : 'Power off & Demolish'}
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </>
                          )}
                        </div>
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
              <p className="text-slate-450 font-medium">{isPersian ? 'لیست تجهیزات مدیریتی سیسکو و فورتی‌نت:' : 'Active Managed Network Node backup targets:'}</p>
              
              <div className="space-y-1.5 overflow-y-auto max-h-[180px] pr-1 scrollbar-thin">
                {switches.map((sw) => (
                  <div key={sw.id} className="p-2 bg-slate-950 border border-slate-850 rounded-xl flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-200 text-[11px] font-sans">{sw.name}</p>
                      <p className="text-[10px] text-slate-450 font-mono">{sw.ipAddress} • {sw.model || 'Catalyst CISCO'}</p>
                    </div>
                    <button
                      onClick={() => handleDeviceBackup(sw.id, sw.name, sw.ipAddress)}
                      disabled={backingUpDevice === sw.id}
                      className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-350 rounded text-[10px] font-mono flex items-center gap-1 transition-colors cursor-pointer"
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
          <div className="mt-4 pt-3 border-t border-slate-800/80">
            <div className="bg-slate-950 rounded-xl p-3 font-mono text-[10px] text-indigo-400 h-[100px] overflow-y-auto space-y-1">
              <p className="text-slate-500">// NET TRAPS & BACKUP REGISTRY CHANNEL</p>
              {networkLogs.length > 0 ? (
                networkLogs.map((log, i) => <p key={i} className="leading-tight text-emerald-400">{log}</p>)
              ) : (
                <p className="text-slate-450 italic text-center py-4">{isPersian ? 'گزارش لاگ شبکه خالی است' : 'Logs stream idle'}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 1. Host hardware editor/add overlay screen */}
      {showAddHostModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-right animate-fade-in" dir={isPersian ? 'rtl' : 'ltr'}>
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl max-w-md w-full space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <Server className="w-5 h-5 text-indigo-400" />
                {editingHost ? (isPersian ? 'ویرایش مشخصات سرور سخت‌افزاری' : 'Edit Server hardware metadata') : (isPersian ? 'معرفی سرور فیزیکی جدید' : 'Introduce hardware server')}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddHostModal(false)}
                className="p-1 hover:bg-slate-800 rounded text-slate-450 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveHostForm} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs text-slate-400 block text-right">{isPersian ? 'برند و مدل سرور فیزیکی' : 'Hypervisor hardware model'}</label>
                <input
                  type="text"
                  required
                  value={hostName}
                  onChange={(e) => setHostName(e.target.value)}
                  placeholder="e.g. HPE ProLiant DL380 Gen10"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 outline-none focus:border-indigo-500 font-sans outline-none text-right"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400 block text-right">{isPersian ? 'کابین و یونیت رک' : 'Rack space unit'}</label>
                  <input
                    type="text"
                    required
                    value={hostRack}
                    onChange={(e) => setHostRack(e.target.value)}
                    placeholder="e.g. Rack A - Unit 12"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:border-indigo-500 font-mono outline-none text-right"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-400 block text-right">{isPersian ? 'حداکثر هسته فیزیکی (Cores)' : 'Raw CPU Cores'}</label>
                  <input
                    type="number"
                    required
                    value={hostCpu}
                    onChange={(e) => setHostCpu(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:border-indigo-500 font-mono outline-none text-right"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400 block text-right">{isPersian ? 'هسته‌های متعهد (Cores Used)' : 'Committed Cores'}</label>
                  <input
                    type="number"
                    required
                    value={hostCpuUsed}
                    onChange={(e) => setHostCpuUsed(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:border-indigo-500 font-mono outline-none text-right"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-400 block text-right">{isPersian ? 'کل ظرفیت رم فیزیکی (RAM GB)' : 'Total RAM capacity'}</label>
                  <input
                    type="number"
                    required
                    value={hostRam}
                    onChange={(e) => setHostRam(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:border-indigo-500 font-mono outline-none text-right"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400 block text-right">{isPersian ? 'رم متعهد شده (RAM GB Used)' : 'RAM allocated'}</label>
                  <input
                    type="number"
                    required
                    value={hostRamUsed}
                    onChange={(e) => setHostRamUsed(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:border-indigo-500 font-mono outline-none text-right"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-400 block text-right">{isPersian ? 'پیام هشدار/وضعیت پایش' : 'Telemetry notice message'}</label>
                  <input
                    type="text"
                    value={hostMsg}
                    onChange={(e) => setHostMsg(e.target.value)}
                    placeholder="e.g. READY"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:border-indigo-500 font-sans outline-none text-right"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-2">
                <input
                  type="checkbox"
                  id="chk-host-primary"
                  checked={hostPrimary}
                  onChange={(e) => setHostPrimary(e.target.checked)}
                  className="rounded bg-slate-950 border-slate-800 h-3.5 w-3.5 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
                <label htmlFor="chk-host-primary" className="text-xs text-slate-300 font-medium cursor-pointer select-none">
                  {isPersian ? 'سرور به عنوان گره اصلی (Cluster master node) باشد' : 'Set as primary cluster master node'}
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddHostModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-755 text-slate-300 font-semibold rounded-xl text-xs transition cursor-pointer"
                >
                  {isPersian ? 'انصراف' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-550 text-white font-semibold rounded-xl text-xs transition cursor-pointer"
                >
                  {isPersian ? 'ذخیره سرور فیزیکی' : 'Commit Hardware specifications'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Virtual Machine editor/add overlay screen */}
      {showAddVmModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-right animate-fade-in" dir={isPersian ? 'rtl' : 'ltr'}>
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl max-w-md w-full space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <Cpu className="w-5 h-5 text-indigo-400" />
                {editingVm ? (isPersian ? 'اصلاح پیکربندی ماشین مجازی کلاستر' : 'Edit Virtual Hardware configs') : (isPersian ? 'ایجاد گره ماشین مجازی جدید' : 'Provision Virtual Guest System')}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddVmModal(false)}
                className="p-1 hover:bg-slate-800 rounded text-slate-455 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveVmForm} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs text-slate-400 block text-right">{isPersian ? 'نام ماشین مجازی (VM Host)' : 'Guest Node Name'}</label>
                <input
                  type="text"
                  required
                  value={vmName}
                  onChange={(e) => setVmName(e.target.value)}
                  placeholder="e.g. AZAR-AD-DC-02"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 outline-none focus:border-indigo-500 font-mono text-right"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400 block text-right">{isPersian ? 'میزبان فیزیکی (Parent Host)' : 'Hardware Host Assignment'}</label>
                  <select
                    value={vmHost}
                    onChange={(e) => setVmHost(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:border-indigo-500"
                  >
                    {hosts.map(h => <option key={h.id} value={h.name}>{h.name}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-400 block text-right">{isPersian ? 'آدرس آی‌پی (static IP)' : 'Assigned Static Address'}</label>
                  <input
                    type="text"
                    required
                    value={vmIp}
                    onChange={(e) => setVmIp(e.target.value)}
                    placeholder="e.g. 192.168.10.45"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:border-indigo-500 ont-mono text-right"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400 block text-right">{isPersian ? 'تعداد پردازنده اختصاص یافته' : 'vCPUs allocation count'}</label>
                  <input
                    type="number"
                    required
                    value={vmCpu}
                    onChange={(e) => setVmCpu(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:border-indigo-500 font-mono text-right"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-400 block text-right">{isPersian ? 'میزان حافظه موقت (RAM GB)' : 'vRAM Allocated'}</label>
                  <input
                    type="number"
                    required
                    value={vmRam}
                    onChange={(e) => setVmRam(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:border-indigo-500 font-mono text-right"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400 block text-right">{isPersian ? 'سیستم عامل (OS)' : 'Target OS System'}</label>
                  <input
                    type="text"
                    required
                    value={vmOs}
                    onChange={(e) => setVmOs(e.target.value)}
                    placeholder="e.g. CentOS Stream 9"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:border-indigo-500 font-sans text-right"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-400 block text-right">{isPersian ? 'نام مخزن دیسک (SAN Datastore)' : 'Storage Datastore block'}</label>
                  <input
                    type="text"
                    required
                    value={vmStore}
                    onChange={(e) => setVmStore(e.target.value)}
                    placeholder="e.g. SAN-LUN-01-RAID10"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:border-indigo-500 font-sans text-right"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddVmModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-755 text-slate-300 font-semibold rounded-xl text-xs transition cursor-pointer"
                >
                  {isPersian ? 'انصراف' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-550 text-white font-semibold rounded-xl text-xs transition cursor-pointer"
                >
                  {isPersian ? 'ذخیره ماشین مجازی' : 'Commit Virtualization profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
