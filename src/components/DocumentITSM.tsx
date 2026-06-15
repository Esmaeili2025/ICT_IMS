import React, { useState } from 'react';
import { FileText, Ticket, Check, RefreshCw, BadgeInfo, AlertOctagon, Plus, Activity, PlusCircle } from 'lucide-react';
import { PolicyDocument, ITSMTicket } from '../types';
import { Translations } from '../locales';

interface DocumentITSMProps {
  t: Translations;
  isPersian: boolean;
  documents: PolicyDocument[];
  tickets: ITSMTicket[];
  onApproveDoc: (id: string) => void;
  onAddTicket: (newTkt: ITSMTicket) => void;
  currentUser: { username: string; fullName: string; role: 'ADMIN' | 'MANAGER' | 'EXPERT' };
}

export default function DocumentITSM({ t, isPersian, documents, tickets, onApproveDoc, onAddTicket, currentUser }: DocumentITSMProps) {
  const [showAddTicket, setShowAddTicket] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<'INCIDENT' | 'CHANGE' | 'SERVICE_REQUEST'>('INCIDENT');
  const [newPriority, setNewPriority] = useState<'CRITICAL' | 'HIGH' | 'MEDIUM'>('MEDIUM');

  const handleTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;

    const tkt: ITSMTicket = {
      id: `t-${Date.now()}`,
      type: newType,
      title: newTitle,
      priority: newPriority,
      reporter: isPersian ? 'مریم دهقان (کاربر)' : 'm.dehghan',
      assignee: isPersian ? 'امیر حسینی (شبکه)' : 'a.hosseini',
      status: 'NEW',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' ')
    };

    onAddTicket(tkt);
    setNewTitle('');
    setShowAddTicket(false);
  };

  return (
    <div className="space-y-6">
      {/* Upper Controlled Documents Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100 space-y-4">
        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-400" />
            {isPersian ? 'دفتر اسناد کنترل شده و فرآیندهای بازبینی IMS' : 'ISO Controlled Documentation Register & Approvals'}
          </h3>
          <span className="text-xs text-slate-500 font-sans">{documents.length} Files</span>
        </div>

        <div className="overflow-x-auto">
          <table className={`w-full text-xs text-slate-300 ${isPersian ? 'text-right' : 'text-left'}`}>
            <thead>
              <tr className="border-b border-slate-850 text-slate-400 uppercase tracking-wider text-[10px]">
                <th className="py-2.5 px-2">{t.documentCode}</th>
                <th className="py-2.5 px-2">{t.name}</th>
                <th className="py-2.5 px-2">{t.version}</th>
                <th className="py-2.5 px-2">{t.approvedBy}</th>
                <th className="py-2.5 px-2">{t.status}</th>
                <th className="py-2.5 px-2 text-right">{t.action}</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((doc) => (
                <tr key={doc.id} className="border-b border-slate-800/40 hover:bg-slate-800/10 transition">
                  <td className="py-3 px-2 font-mono text-indigo-400 font-bold">{doc.code}</td>
                  <td className="py-3 px-2 font-medium text-slate-200">{doc.title}</td>
                  <td className="py-3 px-2 font-mono text-[11px] text-slate-400">V{doc.version}</td>
                  <td className="py-3 px-2 text-slate-400">{doc.approvedBy}</td>
                  <td className="py-3 px-2">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                      doc.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/25'
                    }`}>
                      {doc.status}
                    </span>
                  </td>
                  <td className="py-3 px-2 text-right">
                    {doc.status !== 'APPROVED' ? (
                      <button
                        onClick={() => {
                          if (currentUser.role !== 'ADMIN') {
                            alert(isPersian ? 'خطا: طبق بندهای استاندارد IMS، تصویب و انتشار نهایی اسناد کیفی سازمان صرفاً در حیطه اختیارات ادمین سیستم است.' : 'Access Denied: Quality control documents can only be approved and released by the security Admin.');
                            return;
                          }
                          onApproveDoc(doc.id);
                        }}
                        className={`p-1 px-2.5 rounded text-[10px] font-bold transition flex items-center gap-1 ml-auto ${
                          currentUser.role === 'ADMIN'
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                            : 'bg-slate-850 hover:bg-slate-700 text-slate-500 cursor-not-allowed opacity-50'
                        }`}
                        id={`btn-appr-doc-${doc.id}`}
                      >
                        <Check className="w-3 h-3" />
                        {currentUser.role === 'ADMIN' ? (isPersian ? 'موافقت و انتشار' : 'Approve & Release') : (isPersian ? 'مخصوص ادمین' : 'Admin only')}
                      </button>
                    ) : (
                      <span className="text-[9px] text-slate-500 font-bold font-sans">RELEASED</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Under ITSM incident/problem and change workflow register */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* ITSM ticket lists */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100 lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Ticket className="w-5 h-5 text-indigo-400" />
              {isPersian ? 'سیستم مدیریت حوادث و تغییرات زیرساخت (ITSM)' : 'ITSM Incidents & RFC Change Requests'}
            </h3>
            
            <button
              onClick={() => {
                if (currentUser.role === 'MANAGER') {
                  alert(isPersian ? 'خطا: شما به عنوان مدیر دسترسی فقط مشاهده دارید و مجاز به ثبت تیکت جدید حادثه نیستید.' : 'Access Denied: Read-only Managers are restricted from logging new IT service incidents.');
                  return;
                }
                setShowAddTicket(!showAddTicket);
              }}
              className={`flex items-center gap-1 px-3 py-1.5 font-semibold rounded-xl text-xs transition ${
                currentUser.role === 'MANAGER'
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-40'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white'
              }`}
              id="btn-tkt-toggle"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              {currentUser.role === 'MANAGER' ? (isPersian ? 'فقط بازدید' : 'Viewer locked') : (isPersian ? 'ثبت درخواست جدید' : 'Log Request')}
            </button>
          </div>

          {showAddTicket && (
            <form onSubmit={handleTicketSubmit} className="p-4 bg-slate-950 border border-indigo-500/20 rounded-xl grid grid-cols-1 md:grid-cols-3 gap-4" id="form-tkt">
              <div className="space-y-1">
                <label className="text-xs text-slate-400">{isPersian ? 'عنوان درخواست ممیزی شده' : 'Request Brief'}</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Host G7 memory threshold over"
                  className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400">{isPersian ? 'نوع فرآیند' : 'Request Class'}</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as any)}
                  className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs outline-none font-sans"
                >
                  <option value="INCIDENT">INCIDENT (حادثه)</option>
                  <option value="CHANGE">CHANGE / RFC (درخواست تغییر)</option>
                  <option value="SERVICE_REQUEST">SERVICE REQUEST</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400">{isPersian ? 'اولویت اقدام' : 'SLA Priority'}</label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as any)}
                  className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs outline-none font-sans"
                >
                  <option value="CRITICAL">CRITICAL (بحرانی)</option>
                  <option value="HIGH">HIGH (بالا)</option>
                  <option value="MEDIUM">MEDIUM (متوسط)</option>
                </select>
              </div>

              <div className="md:col-span-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddTicket(false)}
                  className="px-3 py-1.5 bg-slate-800 text-slate-300 text-xs rounded-lg hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 text-white text-xs rounded-lg hover:bg-indigo-500"
                >
                  Log Ticket
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto">
            <table className={`w-full text-xs text-slate-300 font-sans ${isPersian ? 'text-right' : 'text-left'}`}>
              <thead>
                <tr className="border-b border-slate-850 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 px-2">Ticket ID</th>
                  <th className="py-2.5 px-2">Description</th>
                  <th className="py-2.5 px-2">Type</th>
                  <th className="py-2.5 px-2">Priority</th>
                  <th className="py-2.5 px-2">Handling Eng.</th>
                  <th className="py-2.5 px-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((tkt) => (
                  <tr key={tkt.id} className="border-b border-slate-800/40 hover:bg-slate-800/10 transition">
                    <td className="py-3 px-2 font-mono text-indigo-400 text-[10px]">{tkt.id}</td>
                    <td className="py-3 px-2 font-bold text-slate-100">
                      <div>
                        <p>{tkt.title}</p>
                        <p className="text-[10px] text-slate-400 font-mono font-sans">Reporter: {tkt.reporter}</p>
                      </div>
                    </td>
                    <td className="py-3 px-2">
                      <span className="px-1.5 py-0.5 rounded text-[9px] bg-slate-950 text-slate-400 border border-slate-800 uppercase tracking-wider">
                        {tkt.type}
                      </span>
                    </td>
                    <td className="py-3 px-2">
                      <span className={`text-[9px] font-bold px-1.5 rounded ${
                        tkt.priority === 'CRITICAL' ? 'bg-red-500/20 text-red-400' :
                        tkt.priority === 'HIGH' ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {tkt.priority}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-slate-400 text-[10px]">{tkt.assignee || '--'}</td>
                    <td className="py-3 px-2 text-right">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        tkt.status === 'RESOLVED' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-indigo-900/20 text-indigo-300'
                      }`}>
                        {tkt.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* CISO Security guidelines panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <AlertOctagon className="w-5 h-5 text-indigo-400" />
                {isPersian ? 'کنترل تضمین کیفیت و تایید تغییرات' : 'Change advisory Board guidelines'}
              </h3>
            </div>

            <div className="space-y-3.5 text-xs text-slate-300 leading-normal">
              <p>{isPersian ? 'تمام فرآیندهای تغییر ساختاری در شبکه (RFC) باید بندهای ممیزی زیر را امضا نمایند:' : 'According to ISO 27001 guidelines, structural switch or server cluster modification requires:'}</p>
              
              <ul className="space-y-2 list-decimal list-inside pl-1 text-[11px] text-slate-400">
                <li>{isPersian ? 'مستندسازی دقیق اثرات زیان‌بار و سناریو بازیابی هفتا' : 'Rigorous backup validation before initiating update loops'}</li>
                <li>{isPersian ? 'بررسی آدرس‌های IP و جلوگیری از تخریب آدرس‌های رزرو شده دامنه DNS' : 'Assure active routing parameters check on FortiGate firewalls'}</li>
                <li>{isPersian ? 'ثبت لاگ‌های رویداد برای حساب‌های مجاز ممتاز در کنسول حوادث' : 'Detailed change logs archived under centralized audit trail.'}</li>
              </ul>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/85 mt-4 bg-slate-900 flex items-start gap-2 text-[10px] text-slate-400 leading-normal">
            <BadgeInfo className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
            <p>
              {isPersian
                ? 'کمیته مشورتی تغییرات (CAB) مسئول کنترل پایداری لایسنس و ممیزی مسیرهای ورودی به اتاق سرور فیزیکی مرکز داده است.'
                : 'Centralized Change Advisory Board governs security parameters and server room entry permissions.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
