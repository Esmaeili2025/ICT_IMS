import React, { useState } from 'react';
import { Lock, User, ShieldAlert, KeyRound, ArrowLeftRight, Landmark, Upload } from 'lucide-react';

interface LoginProps {
  onLogin: (user: { username: string; fullName: string; role: 'ADMIN' | 'MANAGER' | 'EXPERT' }) => void;
  isPersian: boolean;
  onLanguageToggle: () => void;
  currentLogo: string | null;
  onLogoUpload: (logoUrl: string) => void;
}

export default function Login({ onLogin, isPersian, onLanguageToggle, currentLogo, onLogoUpload }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Pre-configured accounts for testing different roles
  const demoAccounts = [
    {
      role: 'ADMIN' as const,
      username: 'admin',
      label: isPersian ? 'ادمین سیستم (دسترسی کامل)' : 'System Admin (Full Access)',
      fullName: isPersian ? 'مهندس احمدی (مدیر کل IT)' : 'Eng. Ahmadi (IT Director)',
      description: isPersian ? 'مجوز کامل نوشتن، خواندن، ویرایش و حذف داده‌ها' : 'Full read, write, edit & delete rights'
    },
    {
      role: 'EXPERT' as const,
      username: 'expert',
      label: isPersian ? 'کارشناس (دسترسی ثبت داده)' : 'Expert (Write Access)',
      fullName: isPersian ? 'مهندس رضایی (ارشد شبکه)' : 'Eng. Rezaei (Senior Network Admin)',
      description: isPersian ? 'مجوز ثبت دارایی، ریسک و تیکت جدید. عدم امکان حذف یا ویرایش' : 'Allowed to add new data. Cannot edit or delete'
    },
    {
      role: 'MANAGER' as const,
      username: 'manager',
      label: isPersian ? 'مدیر (دیدن و نظارت)' : 'Manager (Read Only)',
      fullName: isPersian ? 'مهندس حسینی (مدیر پروژه)' : 'Eng. Hosseini (Project Manager)',
      description: isPersian ? 'دسترسی فقط مشاهده گزارش‌ها، داشبورد و ممیزی‌ها' : 'Pure read-only auditing and report tracking'
    }
  ];

  const handleCustomLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    
    const matched = demoAccounts.find(acc => acc.username === username.trim().toLowerCase());
    if (matched && password === '123') {
      onLogin({
        username: matched.username,
        fullName: matched.fullName,
        role: matched.role
      });
    } else if (username && password) {
      // Allow custom credentials matching as admin
      onLogin({
        username: username,
        fullName: isPersian ? `${username} (کاربر مهمان)` : `${username} (Guest)`,
        role: 'EXPERT'
      });
    } else {
      setErrorMsg(isPersian ? 'لطفاً نام کاربری و رمز عبور را وارد کنید (رمز پیش‌فرض برای دمو: 123)' : 'Please input username and password (default password: 123)');
    }
  };

  const handleSelectDemo = (acc: typeof demoAccounts[0]) => {
    onLogin({
      username: acc.username,
      fullName: acc.fullName,
      role: acc.role
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          onLogoUpload(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen bg-[#f0f2f5] flex flex-col items-center justify-center p-4" dir={isPersian ? 'rtl' : 'ltr'}>
      {/* Top language switch anchor */}
      <div className="absolute top-4 right-4 z-10">
        <button
          onClick={onLanguageToggle}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-all shadow-sm"
        >
          <span>{isPersian ? 'English' : 'فارسی'}</span>
        </button>
      </div>

      <div className="w-full max-w-4xl bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left/Right Column: Brand & Logo upload panel */}
        <div className="md:col-span-5 bg-slate-900 text-white p-8 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle graphical background pattern */}
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-2xl"></div>
          <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-teal-500/10 rounded-full blur-2xl"></div>

          <div className="space-y-6 z-10">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-xl shadow-lg border border-indigo-400">
                {currentLogo ? (
                  <img src={currentLogo} alt="Logo" className="w-full h-full object-contain rounded-xl" />
                ) : (
                  'IMS'
                )}
              </div>
              <div>
                <h2 className="text-sm font-semibold tracking-wide text-indigo-400">BUILD_CONNECTED</h2>
                <h1 className="text-lg font-extrabold text-white">سامانه ممیزی یکپارچه</h1>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-5 space-y-3">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest block">سازمان کارفرما</span>
                <span className="text-base font-bold text-slate-100 flex items-center gap-1.5">
                  <Landmark className="w-4 h-4 text-indigo-400" />
                  {isPersian ? 'شرکت عمران آذرستان' : 'Omran Azarestan Company'}
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest block">محل پروژه</span>
                <span className="text-sm font-medium text-slate-200">{isPersian ? 'پروژه بوشهر' : 'Bushehr Operations Project'}</span>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 block">تهیه کننده سیستم</span>
                <span className="text-xs text-slate-300 font-semibold">{isPersian ? 'واحد فناوری اطلاعات و ارتباطات' : 'ICT Administration'}</span>
              </div>
            </div>
          </div>

          {/* Logo upload feature on the login screen */}
          <div className="mt-8 border-t border-slate-850 pt-5 space-y-2 z-10">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-4 h-4 text-emerald-400" />
              <span>{isPersian ? 'بارگذاری لوگو اختصاصی شرکت' : 'Upload custom corporate logo'}</span>
            </label>
            <p className="text-[10px] text-slate-400">
              {isPersian 
                ? 'لوگو انتخابی شما در هدر و تمامی صفحات پرتال نمایش داده می‌شود.' 
                : 'Selected logo displays in header and system layouts.'}
            </p>
            
            <div className="flex items-center gap-2 mt-2">
              <input 
                type="file" 
                accept="image/*" 
                id="logo-login-input" 
                onChange={handleFileChange}
                className="hidden" 
              />
              <label 
                htmlFor="logo-login-input"
                className="cursor-pointer px-4 py-1.5 bg-slate-800 text-slate-200 hover:bg-slate-750 text-xs rounded border border-slate-700 transition duration-150 inline-block text-center"
              >
                {isPersian ? 'انتخاب فایل تصویر' : 'Select Image File'}
              </label>
              {currentLogo && (
                <span className="text-xs text-emerald-400 flex items-center gap-1">
                  <span>✓</span> {isPersian ? 'بارگذاری شد' : 'Uploaded'}
                </span>
              )}
            </div>
          </div>

          <div className="text-[10px] text-slate-500 font-mono mt-8 z-10">
            Secure Terminal ISO 27001 Access Control.
          </div>
        </div>

        {/* Right/Left Column: Custom credentials login inputs AND Quick Role Pickers */}
        <div className="md:col-span-7 p-8 flex flex-col justify-between">
          <div>
            <div className="mb-6">
              <h1 className="text-xl font-bold text-gray-800">
                {isPersian ? 'ورود به سامانه مدیریت فناوری اطلاعات' : 'Sign In to Operations System'}
              </h1>
              <p className="text-xs text-gray-500 mt-1">
                {isPersian 
                  ? 'بر اساس مجوزهای امنیتی و الزامات افتا، به تناسب نقش، به امکانات سیستم دسترسی خواهید داشت.' 
                  : 'Core system resources are dynamically restricted depending on your role.'}
              </p>
            </div>

            <form onSubmit={handleCustomLogin} className="space-y-4">
              {errorMsg && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 block">
                  {isPersian ? 'نام کاربری (مثال: admin, expert)' : 'Username (e.g. admin, expert)'}
                </label>
                <div className="relative">
                  <User className="absolute right-3 top-2.5 w-4.5 h-4.5 text-gray-400" style={{ [isPersian ? 'right' : 'left']: '12px' }} />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={isPersian ? 'ادمین = admin ...' : 'admin / manager / expert'}
                    className="w-full bg-white border border-gray-300 rounded-lg py-2 pl-4 pr-10 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    style={{ 
                      paddingRight: isPersian ? '2.5rem' : '1rem',
                      paddingLeft: isPersian ? '1rem' : '2.5rem'
                    }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 block">
                  {isPersian ? 'رمز عبور' : 'Password'}
                </label>
                <div className="relative">
                  <Lock className="absolute right-3 top-2.5 w-4.5 h-4.5 text-gray-400" style={{ [isPersian ? 'right' : 'left']: '12px' }} />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="123"
                    className="w-full bg-white border border-gray-300 rounded-lg py-2 pl-4 pr-10 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    style={{ 
                      paddingRight: isPersian ? '2.5rem' : '1rem',
                      paddingLeft: isPersian ? '1rem' : '2.5rem'
                    }}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-lg transition-colors shadow"
              >
                {isPersian ? 'ورود به سیستم' : 'Authenticate User'}
              </button>
            </form>
          </div>

          {/* Quick Click Login - Highly interactive to test the user role authorization rules requested! */}
          <div className="mt-8 border-t border-gray-200 pt-6">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-indigo-650" />
              <span>{isPersian ? 'دکمه‌های ورود سریع جهت ارزیابی دسترسی نقش‌ها:' : 'Quick Testing Role Selection (Password: 123)'}</span>
            </h3>

            <div className="space-y-2">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.role}
                  onClick={() => handleSelectDemo(acc)}
                  className="w-full text-right flex items-center justify-between p-2.5 bg-slate-50 border border-gray-200 hover:border-indigo-300 hover:bg-slate-100 rounded-lg text-xs transition duration-150 group"
                  dir={isPersian ? 'rtl' : 'ltr'}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`w-3 h-3 rounded-full ${
                      acc.role === 'ADMIN' ? 'bg-red-500' : acc.role === 'EXPERT' ? 'bg-indigo-500' : 'bg-emerald-500'
                    }`} />
                    <div className="text-right">
                      <span className="font-bold text-gray-800 block">{acc.fullName}</span>
                      <span className="text-[10px] text-gray-500 block leading-tight">{acc.description}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] font-bold text-indigo-600 bg-indigo-50/70 border border-indigo-100 group-hover:bg-indigo-600 group-hover:text-white px-2.5 py-1 rounded transition duration-150">
                    <span>{acc.label}</span>
                    <span>→</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
