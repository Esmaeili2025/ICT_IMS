import React, { useState } from 'react';
import { UserCheck, RefreshCw, Layers, ShieldAlert, BadgeInfo, CheckCircle, Search, UserPlus, Users, Key, Edit3, Settings, Trash2, X } from 'lucide-react';
import { ADUser, ADConfig } from '../types';
import { Translations } from '../locales';

interface PortalUser {
  username: string;
  fullName: string;
  role: 'ADMIN' | 'MANAGER' | 'EXPERT';
}

interface DomainAccessControlProps {
  t: Translations;
  isPersian: boolean;
  users: ADUser[];
  onSetUsers?: (users: ADUser[]) => void;
  onAddUser: (user: ADUser) => void;
  onUpdateUser: (updatedUser: ADUser) => void;
  onDeleteUser: (id: string) => void;
  adConfig: ADConfig;
  onUpdateAdConfig: (updatedConfig: ADConfig) => void;
  syncAdLogs: string[];
  onTriggerSync: any;
  currentUser: PortalUser;
  operators: PortalUser[];
  onSetOperators: React.Dispatch<React.SetStateAction<PortalUser[]>>;
}

export default function DomainAccessControl({
  t,
  isPersian,
  users,
  onSetUsers,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  adConfig,
  onUpdateAdConfig,
  syncAdLogs,
  onTriggerSync,
  currentUser,
  operators,
  onSetOperators
}: DomainAccessControlProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [syncing, setSyncing] = useState(false);
  
  // New AD User state
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState('انفورماتیک');
  const [isPrivileged, setIsPrivileged] = useState(false);

  // New Portal Operator state
  const [opFullName, setOpFullName] = useState('');
  const [opUsername, setOpUsername] = useState('');
  const [opRole, setOpRole] = useState<'ADMIN' | 'MANAGER' | 'EXPERT'>('EXPERT');

  // AD config inline editing states
  const [showConfigEdit, setShowConfigEdit] = useState(false);
  const [cfgHost, setCfgHost] = useState(adConfig.ldapHost);
  const [cfgPort, setCfgPort] = useState(adConfig.ldapPort);
  const [cfgBase, setCfgBase] = useState(adConfig.baseDn);
  const [cfgUser, setCfgUser] = useState(adConfig.bindUsername);
  const [cfgFqdn, setCfgFqdn] = useState(adConfig.domainFqdn);
  const [cfgPwLen, setCfgPwLen] = useState(adConfig.pwMinLength);
  const [cfgMfa, setCfgMfa] = useState(adConfig.mfaEnforced);

  // Individual AD User inline editing modular states
  const [editingUser, setEditingUser] = useState<ADUser | null>(null);
  const [editFullName, setEditFullName] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [editDept, setEditDept] = useState('');
  const [editIsAdmin, setEditIsAdmin] = useState(false);
  const [editMfa, setEditMfa] = useState(false);
  const [editStatus, setEditStatus] = useState<'ACTIVE' | 'DISABLED'>('ACTIVE');

  // Portal Operator editing modular states
  const [editingOperator, setEditingOperator] = useState<PortalUser | null>(null);
  const [editOpFullName, setEditOpFullName] = useState('');
  const [editOpUsername, setEditOpUsername] = useState('');
  const [editOpRole, setEditOpRole] = useState<'ADMIN' | 'MANAGER' | 'EXPERT'>('EXPERT');

  const startEditingUser = (user: ADUser) => {
    setEditingUser(user);
    setEditFullName(user.fullName);
    setEditUsername(user.username);
    setEditDept(user.department);
    setEditIsAdmin(user.isDomainAdmin);
    setEditMfa(user.mfaEnabled);
    setEditStatus(user.status);
  };

  const saveUserEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    
    onUpdateUser({
      ...editingUser,
      fullName: editFullName,
      username: editUsername,
      department: editDept,
      isDomainAdmin: editIsAdmin,
      mfaEnabled: editMfa,
      status: editStatus,
      lastSync: new Date().toLocaleDateString()
    });
    setEditingUser(null);
    alert(isPersian ? 'اطلاعات پرسنل در دایرکتوری با موفقیت اصلاح شد.' : 'Personnel Active Directory properties overridden successfully.');
  };

  const startEditingOperator = (op: PortalUser) => {
    setEditingOperator(op);
    setEditOpFullName(op.fullName);
    setEditOpUsername(op.username);
    setEditOpRole(op.role);
  };

  const saveOperatorEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOperator) return;

    onSetOperators(prev => prev.map(o => o.username === editingOperator.username ? {
      username: editOpUsername.trim().toLowerCase(),
      fullName: editOpFullName.trim(),
      role: editOpRole
    } : o));

    setEditingOperator(null);
    alert(isPersian ? 'مشخصات کاربر پرتال با موفقیت به روز رسانی شد.' : 'Portal user properties updated successfully.');
  };

  const handleDeleteOperator = (usernameToDelete: string) => {
    if (usernameToDelete === currentUser.username) {
      alert(isPersian ? 'خطا: شما نمی‌توانید حساب کاربری فعال خودتان را حذف نمایید.' : 'Error: You cannot delete your current session account.');
      return;
    }
    if (confirm(isPersian ? `آیا از حذف دائم حساب کاربر پرتال (${usernameToDelete}) اطمینان دارید؟` : `Are you sure you want to permanently delete portal user (${usernameToDelete})?`)) {
      onSetOperators(prev => prev.filter(o => o.username !== usernameToDelete));
      alert(isPersian ? 'حساب کاربر پرتال با موفقیت حذف شد.' : 'Portal user account deleted successfully.');
    }
  };

  const handleToggleConfigForm = () => {
    setCfgHost(adConfig.ldapHost);
    setCfgPort(adConfig.ldapPort);
    setCfgBase(adConfig.baseDn);
    setCfgUser(adConfig.bindUsername);
    setCfgFqdn(adConfig.domainFqdn);
    setCfgPwLen(adConfig.pwMinLength);
    setCfgMfa(adConfig.mfaEnforced);
    setShowConfigEdit(!showConfigEdit);
  };

  const saveConfigEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser.role === 'MANAGER') {
      alert(isPersian ? 'خطا: سطح دسترسی شما برای تغییر تنظیمات AD ناکافی است.' : 'Error: Viewer-only administrators cannot override directory connection layouts.');
      return;
    }
    onUpdateAdConfig({
      ldapHost: cfgHost,
      ldapPort: cfgPort,
      baseDn: cfgBase,
      bindUsername: cfgUser,
      domainFqdn: cfgFqdn,
      pwMinLength: Number(cfgPwLen),
      mfaEnforced: cfgMfa,
    });
    setShowConfigEdit(false);
    alert(isPersian ? 'تنظیمات همگام‌ساز اکتیو دایرکتوری با موفقیت ذخیره و در شبکه اعمال شد.' : 'Secure connection matrix rules saved and reloaded across LDAP controllers.');
  };

  // Sync handshaker with Express backend
  const handleAdSync = async () => {
    setSyncing(true);
    try {
      const response = await fetch('/api/ad/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          initiator: 'Admin Panel WebUI',
          adConfig: adConfig
        })
      });
      const result = await response.json();
      if (result.success && result.logs) {
        onTriggerSync(result.logs);
        if (result.users && onSetUsers) {
          onSetUsers(result.users);
        }
      }
    } catch (error) {
      console.error("AD Sync Trigger Failure:", error);
    } finally {
      setTimeout(() => setSyncing(false), 800);
    }
  };

  const handleAddADUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser.role === 'MANAGER') {
      alert(isPersian ? 'خطا: کاربران گروه "مدیر" فقط دسترسی دیداری دارند.' : 'Error: Managers are read-only-restricted.');
      return;
    }
    if (!username || !fullName) return;

    const newUsr: ADUser = {
      id: `usr-${Date.now()}`,
      username: username.toLowerCase().trim(),
      fullName: fullName.trim(),
      department: department,
      email: `${username.toLowerCase().trim()}@azarestan.co`,
      isDomainAdmin: isPrivileged,
      status: 'ACTIVE',
      lastSync: new Date().toLocaleTimeString('fa-IR'),
      isPrivileged: isPrivileged,
      mfaEnabled: true
    };

    onAddUser(newUsr);
    setUsername('');
    setFullName('');
    alert(isPersian ? 'کاربر با موفقیت در اکتیو دایرکتوری شرکت عمران آذرستان درج شد.' : 'LDAP user successfully provisioned.');
  };

  const handleAddPortalOperator = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser.role !== 'ADMIN') {
      alert(isPersian ? 'خطا: فقط کاربر ادمین اصلی سیستم به این بخش دسترسی دارد.' : 'Access Denied: Admin role required.');
      return;
    }
    if (!opFullName || !opUsername) return;

    const exists = operators.some(op => op.username.toLowerCase() === opUsername.toLowerCase());
    if (exists) {
      alert(isPersian ? 'خطا: این شناسه کاربری پرتال پیشتر وارد شده است.' : 'Error: User ID already exists.');
      return;
    }

    const newOp: PortalUser = {
      fullName: opFullName.trim(),
      username: opUsername.toLowerCase().trim(),
      role: opRole
    };

    onSetOperators(prev => [...prev, newOp]);
    setOpFullName('');
    setOpUsername('');
    alert(isPersian ? `کاربر "${opFullName}" با دسترسی موفقیت‌آمیز تعریف شد.` : `Operator "${opFullName}" registered.`);
  };

  const handleRoleChange = (opUsername: string, newRole: 'ADMIN' | 'MANAGER' | 'EXPERT') => {
    if (currentUser.role !== 'ADMIN') {
      alert(isPersian ? 'خطا: شما مجوز تغییر سطوح دسترسی کاربران پرتال را ندارید.' : 'Access Denied: Only Admin can re-assign roles.');
      return;
    }
    onSetOperators(prev => prev.map(op => {
      if (op.username === opUsername) {
        return { ...op, role: newRole };
      }
      return op;
    }));
    alert(isPersian ? 'سطح دسترسی کاربر پرتال با موفقیت به روز گردید.' : 'Portal permission level upgraded successfully.');
  };

  const filteredUsers = users.filter((u) => 
    u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* 1. Portal User Management (RBAC) - Company Request */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100">
        <div className="border-b border-indigo-500/20 pb-3 mb-6">
          <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" />
            {isPersian ? 'بخش مدیریت کاربران و سطوح دسترسی پرتال (عمران آذرستان)' : 'Portal Users & Role Access Matrix'}
          </h2>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            {isPersian 
              ? 'تغییر و انتساب نقش‌های دسترسی: ادمین (دسترسی کامل) + مدیر (فقط بازدید و دیدن) + کارشناسان (اضافه کردن داده، عدم مجوز حذف یا ویرایش)'
              : 'Configure system roles: Admin (Full Operations) | Manager (Read-only Viewer) | Expert (Insert / Write, No deletes).'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active Portal Operators List */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              {isPersian ? 'لیست کاربران فعال سیستم پرتال داخلی' : 'Registered System Operation Accounts'}
            </h3>
            
            <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950/40">
              <table className="w-full text-xs text-slate-300">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 text-[10px] uppercase">
                    <th className="py-2.5 px-3 text-right">{isPersian ? 'نام کامل' : 'Full Name'}</th>
                    <th className="py-2.5 px-3 text-right">{isPersian ? 'شناسه (ایمیل)' : 'Username / Email'}</th>
                    <th className="py-2.5 px-3 text-right">{isPersian ? 'دسترسی امنیتی اختصاص یافته' : 'System Role Assignment'}</th>
                    <th className="py-2.5 px-3 text-right">{isPersian ? 'وضعیت' : 'Status'}</th>
                    <th className="py-2.5 px-3 text-center">{isPersian ? 'عملیات' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody>
                  {operators.map((op) => (
                    <tr key={op.username} className="border-b border-slate-800/50 hover:bg-slate-800/10">
                      <td className="py-3 px-3 font-bold text-slate-200">{op.fullName}</td>
                      <td className="py-3 px-3 font-mono text-slate-400 text-[11px]">{op.username}</td>
                      <td className="py-3 px-3">
                        {currentUser.role === 'ADMIN' ? (
                          <select
                            value={op.role}
                            onChange={(e) => handleRoleChange(op.username, e.target.value as any)}
                            className="bg-slate-900 border border-slate-700 text-slate-200 text-xs px-2 py-1 rounded focus:border-indigo-500 font-sans outline-none"
                          >
                            <option value="ADMIN">{isPersian ? 'ادمین (دسترسی کامل)' : 'Admin (Full)'}</option>
                            <option value="EXPERT">{isPersian ? 'کارشناس (عدم حذف)' : 'Expert (No Delete)'}</option>
                            <option value="MANAGER">{isPersian ? 'مدیر (فقط بازدید)' : 'Manager (Read-only)'}</option>
                          </select>
                        ) : (
                          <span className={`px-2 py-1 rounded text-[10px] font-bold inline-block border ${
                            op.role === 'ADMIN' ? 'bg-red-900/20 text-red-400 border-red-900/30' :
                            op.role === 'EXPERT' ? 'bg-indigo-900/20 text-indigo-450 border-indigo-900/30' :
                            'bg-emerald-900/20 text-emerald-400 border-emerald-900/30'
                          }`}>
                            {op.role === 'ADMIN' ? (isPersian ? 'ادمین (دسترسی کامل)' : 'Admin') :
                             op.role === 'EXPERT' ? (isPersian ? 'کارشناس (ثبت بدون حذف)' : 'Expert') :
                             (isPersian ? 'مدیر (فقط بازدید)' : 'Manager')}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <span className="text-[10px] text-slate-400">
                          {op.username === currentUser.username ? (
                            <span className="text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded font-bold">
                              {isPersian ? 'حساب کاربری فعلی شما' : 'Your Session'}
                            </span>
                          ) : (
                            <span className="text-green-400">● {isPersian ? 'فعال' : 'Online'}</span>
                          )}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => startEditingOperator(op)}
                            className="p-1 text-indigo-400 hover:text-white hover:bg-slate-800 rounded transition cursor-pointer"
                            title={isPersian ? 'ویرایش کاربر پرتال' : 'Edit Portal Operator'}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteOperator(op.username)}
                            className="p-1 text-red-500 hover:text-red-450 hover:bg-slate-800 rounded transition cursor-pointer"
                            title={isPersian ? 'حذف کاربر پرتال' : 'Delete Portal Operator'}
                          >
                            <Trash2 className="w-3.5 h-3.5 text-red-500 hover:text-red-450" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* New Portal User Registration - Admin Only */}
          <div className="bg-slate-950/40 p-4 border border-slate-800 rounded-xl space-y-4">
            <h3 className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 uppercase">
              <UserPlus className="w-4 h-4 text-indigo-400" />
              {isPersian ? 'کاربر جدید پرتال عمران آذرستان' : 'Add New Security Group Operator'}
            </h3>
            
            {currentUser.role !== 'ADMIN' ? (
              <div className="bg-red-950/20 border border-red-900/20 rounded-xl p-3 text-[11px] text-red-300 leading-normal">
                {isPersian 
                  ? '⚠️ دسترسی شما محدود است. طبق الزامات امنیتی، صرفاً کاربر ادمین اصلی اجازه ثبت کاربر جدید با کنترل ارشد نقش‌ها را دارا می‌باشد.'
                  : '⚠️ Non-administrator account. Only the system ICT Administrator has permissions to create secondary operator accounts.'}
              </div>
            ) : (
              <form onSubmit={handleAddPortalOperator} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 block">{isPersian ? 'نام و نام خانوادگی' : 'Full Name'}</label>
                  <input
                    type="text"
                    required
                    value={opFullName}
                    onChange={(e) => setOpFullName(e.target.value)}
                    placeholder="e.g. مهندس آریافر"
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs outline-none focus:border-indigo-500 font-sans text-slate-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 block">{isPersian ? 'شناسه کاربری پرتال (ایمیل)' : 'Portal Username (Email)'}</label>
                  <input
                    type="email"
                    required
                    value={opUsername}
                    onChange={(e) => setOpUsername(e.target.value)}
                    placeholder="example@omran.ir"
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs outline-none focus:border-indigo-500 font-mono text-slate-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 block">{isPersian ? 'تعیین سطح دسترسی کاربر' : 'Assigned Privilege Level'}</label>
                  <select
                    value={opRole}
                    onChange={(e) => setOpRole(e.target.value as any)}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs outline-none focus:border-indigo-500 font-sans text-slate-200"
                  >
                    <option value="ADMIN">{isPersian ? 'ادمین (دسترسی کامل)' : 'Admin - Full Privileges'}</option>
                    <option value="EXPERT">{isPersian ? 'کارشناس (افزودن بدون حذف)' : 'Expert - Insert Only, No Drop'}</option>
                    <option value="MANAGER">{isPersian ? 'مدیر (فقط بازدید و دیدن)' : 'Manager - Read-Only Viewer'}</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition"
                >
                  {isPersian ? 'ثبت و فعالسازی کاربر پرتال' : 'Register Operator Platform Identity'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* 2. Upper Sync trigger board */}
      {showConfigEdit ? (
        <form onSubmit={saveConfigEdit} className="bg-slate-900 border border-indigo-500/30 rounded-2xl p-6 shadow-xl text-slate-100 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Settings className="w-5 h-5 text-indigo-400" />
              {isPersian ? 'تنظیمات پیشرفته سرور Active Directory LDAP' : 'Secure LDAP Connect Configuration Matrix'}
            </h3>
            <button
              type="button"
              onClick={() => setShowConfigEdit(false)}
              className="p-1 hover:bg-slate-800 rounded text-slate-450 hover:text-white transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 block">{isPersian ? 'آدرس سرور اکتیو (Host/IP)' : 'LDAP Domain Host'}</label>
              <input
                type="text"
                required
                value={cfgHost}
                onChange={(e) => setCfgHost(e.target.value)}
                className="w-full px-2.5 py-2 bg-slate-950 border border-slate-800 rounded text-slate-250 font-mono outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 block">{isPersian ? 'پورت امن (Secure Port)' : 'LDAP S-Port'}</label>
              <input
                type="text"
                required
                value={cfgPort}
                onChange={(e) => setCfgPort(e.target.value)}
                className="w-full px-2.5 py-2 bg-slate-950 border border-slate-800 rounded text-slate-250 font-mono outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 block">{isPersian ? 'دامنه سازمانی (FQDN)' : 'Active Domain FQDN'}</label>
              <input
                type="text"
                required
                value={cfgFqdn}
                onChange={(e) => setCfgFqdn(e.target.value)}
                className="w-full px-2.5 py-2 bg-slate-950 border border-slate-800 rounded text-slate-250 font-mono outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 block">{isPersian ? 'بند اتصال (Bind CN)' : 'Binder Account Username'}</label>
              <input
                type="text"
                required
                value={cfgUser}
                onChange={(e) => setCfgUser(e.target.value)}
                className="w-full px-2.5 py-2 bg-slate-950 border border-slate-800 rounded text-slate-250 font-sans outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1 md:col-span-2">
              <label className="text-[10px] text-slate-400 block">{isPersian ? 'مسیر لایه‌ای تنه اصلی (Base DN)' : 'LDAP Base Distinguished Name (DN)'}</label>
              <input
                type="text"
                required
                value={cfgBase}
                onChange={(e) => setCfgBase(e.target.value)}
                className="w-full px-2.5 py-2 bg-slate-950 border border-slate-800 rounded text-slate-250 font-mono outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 block">{isPersian ? 'حداقل طول پسورد' : 'Min Password Length'}</label>
              <input
                type="number"
                min="6"
                required
                value={cfgPwLen}
                onChange={(e) => setCfgPwLen(Number(e.target.value))}
                className="w-full px-2.5 py-2 bg-slate-950 border border-slate-800 rounded text-slate-250 font-sans outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center gap-2 pt-5">
              <input
                type="checkbox"
                id="cfg-mfa"
                checked={cfgMfa}
                onChange={(e) => setCfgMfa(e.target.checked)}
                className="rounded text-indigo-600 focus:ring-0 bg-slate-950 border-slate-800 w-4 h-4 cursor-pointer"
              />
              <label htmlFor="cfg-mfa" className="text-[11px] text-slate-350 select-none cursor-pointer">
                {isPersian ? 'اجبار احراز هویت دوعاملی (MFA)' : 'Force Dual-Factor Enforce'}
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setShowConfigEdit(false)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-slate-250 font-semibold rounded-xl text-xs transition cursor-pointer"
            >
              {isPersian ? 'انصراف' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-550 text-white font-semibold rounded-xl text-xs transition cursor-pointer"
            >
              {isPersian ? 'بروزرسانی نود AD' : 'Update Binding Matrix'}
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1.5 flex-1">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-400" />
              {isPersian ? 'ارتباط فعال همگام‌ساز Active Directory LDAP' : 'Active Directory Active LDAP Synchronization Broker'}
            </h3>
            <p className="text-xs text-slate-400">
              {isPersian 
                ? `کانفیک فعال همگام‌ساز روی میزبان امن ${adConfig.ldapHost}:${adConfig.ldapPort} می‌باشد FQDN: ${adConfig.domainFqdn}`
                : `LDAP secure agent is active on bound server host ${adConfig.ldapHost}:${adConfig.ldapPort} FQDN: ${adConfig.domainFqdn}`}
            </p>
          </div>

          <div className="flex gap-2 w-full md:w-auto self-end md:self-auto">
            <button
              onClick={handleToggleConfigForm}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-755 text-slate-200 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
              title="Configure LDAP binding"
            >
              <Settings className="w-4 h-4 text-indigo-400" />
              <span>{isPersian ? 'ویرایش تنظیمات دسترسی AD' : 'Edit Access Settings'}</span>
            </button>

            <button
              onClick={handleAdSync}
              disabled={syncing}
              className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800/50 text-white font-semibold rounded-xl text-xs transition-all duration-200 cursor-pointer"
              id="btn-sync-ad"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? (isPersian ? 'در حال اتصال ایمن...' : 'Binding securely...') : t.simulateAdSync}
            </button>
          </div>
        </div>
      )}

      {/* Terminal sync logs output */}
      {syncAdLogs.length > 0 && (
        <div className="bg-slate-950 border border-slate-850 rounded-2xl p-4 font-mono text-xs text-emerald-400 space-y-1 relative" id="ad-terminal">
          <div className="absolute top-2 right-4 text-[9px] uppercase tracking-wider text-slate-600">Secure LDAP Log Shell</div>
          <div className="border-b border-slate-900 pb-2 mb-2 text-slate-500">// HANDSHAKE LOGSTREAM STATUS 200 OK</div>
          {syncAdLogs.map((log, i) => (
            <p key={i} className="leading-relaxed">{log}</p>
          ))}
        </div>
      )}

      {/* Grid of Users Directory and New Add Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* User directory list */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100 lg:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-indigo-400" />
              {isPersian ? 'ماتریس پرسنلی و دایرکتوری دسترسی کاربران ممیزی شده' : 'Audited Privilege Directories'}
            </h3>
            
            <div className="relative w-full sm:w-auto">
              <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={isPersian ? 'جستجو در پرسنل...' : 'Search staff...'}
                className="pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs outline-none focus:border-indigo-500 font-sans"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className={`w-full text-xs text-slate-300 ${isPersian ? 'text-right' : 'text-left'}`}>
              <thead>
                <tr className="border-b border-slate-850 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 px-2">{isPersian ? 'کاربر' : 'User Account'}</th>
                  <th className="py-2.5 px-2">{isPersian ? 'واحد سازمانی' : 'OU / Department'}</th>
                  <th className="py-2.5 px-2">{isPersian ? 'نقش ممتاز / ادمین' : 'Domain Admin'}</th>
                  <th className="py-2.5 px-2">MFA Status</th>
                  <th className="py-2.5 px-2 text-center">{isPersian ? 'وضعیت اکانت' : 'AD Status'}</th>
                  <th className="py-2.5 px-2 text-right">{t.lastSync}</th>
                  <th className="py-2.5 px-2 text-center">{isPersian ? 'عملیات' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="border-b border-slate-800/40 hover:bg-slate-800/20 transition">
                    <td className="py-3 px-2">
                      <div>
                        <p className="text-slate-100 font-bold">{u.fullName}</p>
                        <p className="text-[10px] text-slate-400 font-mono font-sans">{u.username}</p>
                      </div>
                    </td>
                    <td className="py-3 px-2">{u.department}</td>
                    <td className="py-3 px-2">
                       <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        u.isDomainAdmin ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-slate-950 text-slate-400'
                      }`}>
                        {u.isDomainAdmin ? 'Domain Admin' : 'Standard'}
                      </span>
                    </td>
                    <td className="py-3 px-2">
                      <span className={`flex items-center gap-1 text-[10px] ${u.mfaEnabled ? 'text-emerald-400' : 'text-slate-400'}`}>
                        <CheckCircle className="w-3.5 h-3.5" /> {u.mfaEnabled ? 'ACTIVE' : 'DISABLED'}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-center">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        u.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-450'
                      }`}>
                        {u.status || 'ACTIVE'}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right font-mono text-slate-400 text-[10px]">{u.lastSync}</td>
                    <td className="py-3 px-2 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => startEditingUser(u)}
                          className="p-1 text-indigo-400 hover:text-white hover:bg-slate-850 rounded transition cursor-pointer"
                          title={isPersian ? 'ویرایش مشخصات' : 'Edit directory attributes'}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(isPersian ? `آیا از حذف دائم حساب ${u.fullName} از Active Directory اطمینان دارید؟` : `Remove ${u.fullName} from directory?`)) {
                              onDeleteUser(u.id);
                              alert(isPersian ? 'پرسنل مربوطه از دایره دامین خارج شد.' : 'User deleted.');
                            }
                          }}
                          className="p-1 text-red-500 hover:text-red-400 hover:bg-slate-850 rounded transition cursor-pointer"
                          title={isPersian ? 'حذف اکانت' : 'Remove Account Object'}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right AD Provisioning Form */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-indigo-400" />
                {isPersian ? 'ایجاد/تغییر کاربر جدید در دامنه' : 'LDAP Provisioning Panel'}
              </h3>
            </div>

            {currentUser.role === 'MANAGER' ? (
              <div className="bg-slate-950/20 border border-slate-800/30 rounded-xl p-4 text-[11px] text-slate-400 leading-normal">
                {isPersian 
                  ? 'بر اساس سطح دسترسی "مدیر"، امکان افزودن کاربر جدید در دایرکتوری وجود ندارد.'
                  : 'You have viewer-only privileges. Creation of AD directory objects is disabled.'}
              </div>
            ) : (
              <form onSubmit={handleAddADUser} className="space-y-3.5" id="form-ad-user">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400">{isPersian ? 'شناسه کاربری (sAMAccountName)' : 'Domain username'}</label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. m_rezaei"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs outline-none focus:border-indigo-500 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-400">{isPersian ? 'نام و نام خانوادگی' : 'Full Name'}</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. محمد رضایی"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs outline-none focus:border-indigo-500 font-sans"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-400">{isPersian ? 'دپارتمان / واحد کاری' : 'Organization Department'}</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs outline-none focus:border-indigo-500 font-sans"
                  >
                    <option value="فناوری اطلاعات و امنیت">{isPersian ? 'فناوری اطلاعات و امنیت' : 'Security / IT Ops'}</option>
                    <option value="مالی و تضمین کیفیت">{isPersian ? 'مالی و تضمین کیفیت' : 'Financial / Quality'}</option>
                    <option value="منابع انسانی و توسعه">{isPersian ? 'منابع انسانی و توسعه' : 'HR & Sales'}</option>
                  </select>
                </div>

                <div className="flex items-center gap-2.5 pt-2">
                  <input
                    type="checkbox"
                    id="chk-priv"
                    checked={isPrivileged}
                    onChange={(e) => setIsPrivileged(e.target.checked)}
                    className="rounded bg-slate-950 border-slate-800 h-3.5 w-3.5 text-indigo-600 focus:ring-indigo-500"
                  />
                  <label htmlFor="chk-priv" className="text-xs text-slate-300 font-medium cursor-pointer">
                    {isPersian ? 'دسترسی در سطح ادمین ارشد (Domain Admin)' : 'Grant privileged domain controls'}
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl mt-3 transition"
                >
                  {isPersian ? 'افزودن و امضای توکن امنیتی' : 'Commit AD Account & Token'}
                </button>
              </form>
            )}
          </div>

          <div className="pt-4 border-t border-slate-800/80 mt-4 bg-slate-900 flex items-start gap-2 text-[10px] text-slate-400 leading-normal">
            <BadgeInfo className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
            <p>
              {isPersian 
                ? 'سرویس LDAP به طور خودکار سیاست‌های کنترلی OWASP و پایش سختی گذرواژه‌ (۱۲ کاراکتر به بالا) را بر روی کاربران اعمال می‌کند.' 
                : 'LDAP policies require 12+ char passwords. Security guidelines require MFA for all accounts.'}
            </p>
          </div>
        </div>
      </div>

      {/* 3. Infinite Edit AD User overlay modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in" dir={isPersian ? 'rtl' : 'ltr'}>
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl max-w-md w-full space-y-4 text-right">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-indigo-400" />
                {isPersian ? 'ویرایش مشخصات پرسنل در اکتیودایرکتوری' : 'Edit AD Access Profile'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={saveUserEdit} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs text-slate-400 block text-right">{isPersian ? 'نام و نام خانوادگی' : 'Full Name'}</label>
                <input
                  type="text"
                  required
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:border-indigo-500 font-sans outline-none text-right"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 block text-right">{isPersian ? 'شناسه کاربری (sAMAccountName)' : 'Domain username'}</label>
                <input
                  type="text"
                  required
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:border-indigo-500 font-mono outline-none text-right"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 block text-right">{isPersian ? 'دپارتمان / واحد کاری' : 'Organization Department'}</label>
                <select
                  value={editDept}
                  onChange={(e) => setEditDept(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:border-indigo-500 font-sans outline-none"
                >
                  <option value="فناوری اطلاعات و امنیت">{isPersian ? 'فناوری اطلاعات و امنیت' : 'Security / IT Ops'}</option>
                  <option value="مالی و تضمین کیفیت">{isPersian ? 'مالی و تضمین کیفیت' : 'Financial / Quality'}</option>
                  <option value="منابع انسانی و توسعه">{isPersian ? 'منابع انسانی و توسعه' : 'HR & Sales'}</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 block text-right">{isPersian ? 'وضعیت حساب کاربری دامین' : 'AD Acc Status'}</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as 'ACTIVE' | 'DISABLED')}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:border-indigo-500 font-sans outline-none"
                >
                  <option value="ACTIVE">{isPersian ? 'فعال (ACTIVE)' : 'Active Account'}</option>
                  <option value="DISABLED">{isPersian ? 'غیرفعال (DISABLED)' : 'Disabled Account'}</option>
                </select>
              </div>

              <div className="flex flex-col gap-2.5 pt-2 text-right">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    id="edit-chk-priv"
                    checked={editIsAdmin}
                    onChange={(e) => setEditIsAdmin(e.target.checked)}
                    className="rounded bg-slate-950 border-slate-800 h-3.5 w-3.5 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  />
                  <label htmlFor="edit-chk-priv" className="text-xs text-slate-350 cursor-pointer select-none">
                    {isPersian ? 'دسترسی ادمین ارشد دامنه (Domain Admin)' : 'Privileged domain status'}
                  </label>
                </div>

                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    id="edit-chk-mfa"
                    checked={editMfa}
                    onChange={(e) => setEditMfa(e.target.checked)}
                    className="rounded bg-slate-950 border-slate-800 h-3.5 w-3.5 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  />
                  <label htmlFor="edit-chk-mfa" className="text-xs text-slate-350 cursor-pointer select-none">
                    {isPersian ? 'الزام MFA برای ورود به شبکه' : 'Enforce dual factor login policy'}
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-755 text-slate-300 font-semibold rounded-xl text-xs transition cursor-pointer"
                >
                  {isPersian ? 'انصراف' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-550 text-white font-semibold rounded-xl text-xs transition cursor-pointer"
                >
                  {isPersian ? 'ذخیره تغییرات' : 'Commit Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Edit Portal Operator overlay modal */}
      {editingOperator && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in" dir={isPersian ? 'rtl' : 'ltr'}>
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl max-w-md w-full space-y-4 text-right">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-indigo-400" />
                {isPersian ? 'ویرایش اطلاعات کاربر پرتال داخلی' : 'Edit Portal Operator Profile'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingOperator(null)}
                className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={saveOperatorEdit} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs text-slate-400 block text-right">{isPersian ? 'نام و نام خانوادگی' : 'Full Name'}</label>
                <input
                  type="text"
                  required
                  value={editOpFullName}
                  onChange={(e) => setEditOpFullName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:border-indigo-500 font-sans outline-none text-right"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 block text-right">{isPersian ? 'شناسه (ایمیل)' : 'Username / Email'}</label>
                <input
                  type="text"
                  required
                  value={editOpUsername}
                  onChange={(e) => setEditOpUsername(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:border-indigo-500 font-mono outline-none text-right"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 block text-right">{isPersian ? 'دسترسی امنیتی اختصاص یافته' : 'System Role Assignment'}</label>
                <select
                  value={editOpRole}
                  onChange={(e) => setEditOpRole(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:border-indigo-500 font-sans outline-none"
                >
                  <option value="ADMIN">{isPersian ? 'ادمین (دسترسی کامل)' : 'Admin (Full Access)'}</option>
                  <option value="EXPERT">{isPersian ? 'کارشناس (دسترسی ثبت داده)' : 'Expert (Write Access)'}</option>
                  <option value="MANAGER">{isPersian ? 'مدیر (فقط بازدید)' : 'Manager (Read-only)'}</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingOperator(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-755 text-slate-300 font-semibold rounded-xl text-xs transition cursor-pointer"
                >
                  {isPersian ? 'انصراف' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-550 text-white font-semibold rounded-xl text-xs transition cursor-pointer"
                >
                  {isPersian ? 'ذخیره تغییرات' : 'Commit Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
