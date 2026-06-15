import React, { useState } from 'react';
import { CheckSquare, AlertTriangle, ShieldCheck, HelpCircle, Sparkles, AlertCircle, RefreshCw, Plus, ArrowRightLeft } from 'lucide-react';
import { AuditPlan, AuditChecklistItem, NonConformity, RiskRegisterItem } from '../types';
import { Translations } from '../locales';

interface AuditRiskSuiteProps {
  t: Translations;
  isPersian: boolean;
  audits: AuditPlan[];
  nonconformities: NonConformity[];
  risks: RiskRegisterItem[];
  onAddRisk: (newRisk: RiskRegisterItem) => void;
  onAddNC: (newNC: NonConformity) => void;
  currentUser: { username: string; fullName: string; role: 'ADMIN' | 'MANAGER' | 'EXPERT' };
}

export default function AuditRiskSuite({ t, isPersian, audits, nonconformities, risks, onAddRisk, onAddNC, currentUser }: AuditRiskSuiteProps) {
  const [activePlanId, setActivePlanId] = useState<string>(audits[0]?.id || 'aud-1');
  const [aiDrafting, setAiDrafting] = useState(false);
  const [selectedClause, setSelectedClause] = useState<string>('A.8.20');
  
  // Risk interactive matrix hover/click coordinate states
  const [matrixHoverCell, setMatrixHoverCell] = useState<{ l: number; i: number } | null>(null);
  
  // Mock checklists state
  const [checklists, setChecklists] = useState<AuditChecklistItem[]>([
    { id: 'ch-1', auditId: 'aud-2', clause: '8.4 (تامین خارجی - ISO 9001)', question: 'آیا برای شرکت‌های ارائه‌دهنده سرویس‌های پشتیبانی سخت‌افزار ارزیابی سالانه تکمیل شده است؟', complianceStatus: 'COMPLIANT', notes: 'تاییدیه ارزیابی تامین‌کنندگان ثبت گردیده است.' },
    { id: 'ch-2', auditId: 'aud-2', clause: '7.2 (شایستگی کارکنان - ISO 9001)', question: 'آیا رکوردهای شرکت در وبینار امنیت فتا برای کلیه ۲۵۰ کاربر نهایی ثبت گردیده است؟', complianceStatus: 'MINOR_NC', notes: '۳۰ نفر فاقد ثبت ورود و امضا هستند.' },
    { id: 'ch-3', auditId: 'aud-1', clause: 'A.8.24 (پیکربندی هویت‌ها - ISO 27001)', question: 'آیا دسترسی‌های برتر (Domain Admin) به طور فصلی ارزیابی و ممیزی می‌شوند؟', complianceStatus: 'COMPLIANT', notes: 'آخرین همگام‌سازی AD دیروز با تاییدیه انجام شد.' }
  ]);

  // AI draft checklist using Express api endpoint
  const handleAiDraftChecklist = async () => {
    setAiDrafting(true);
    try {
      const response = await fetch('/api/audit/generate-checklist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          auditType: activePlanId === 'aud-1' ? 'ISO27001' : 'ISO9001',
          clause: selectedClause,
          language: isPersian ? 'fa' : 'en'
        })
      });
      const result = await response.json();
      if (result.success && Array.isArray(result.items)) {
        const mappedItems: AuditChecklistItem[] = result.items.map((item: any, idx: number) => ({
          id: `ai-audit-${Date.now()}-${idx}`,
          auditId: activePlanId,
          clause: item.clause || selectedClause,
          question: item.question,
          complianceStatus: item.complianceStatus || 'COMPLIANT',
          notes: item.notes || `Drafted via Gemini ${result.source === 'gemini' ? 'AI' : 'Local Controller'}`
        }));
        setChecklists(prev => [...mappedItems, ...prev]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAiDrafting(false);
    }
  };

  // 2D Likelihood x Impact Risk heatmap click handler
  const handleMatrixCellClick = (l: number, i: number) => {
    if (currentUser.role === 'MANAGER') {
      alert(isPersian ? 'خطا: شما به عنوان مدیر صرفاً دسترسی مشاهده دارید و مجاز به ادغام ریسک جدید نیستید.' : 'Access Denied: Managers are restricted from appending active risks.');
      return;
    }
    const score = l * i;
    const cat = score > 12 ? 'SECURITY' : score > 8 ? 'INFRASTRUCTURE' : 'COMPLIANCE';
    const description = isPersian 
      ? `ریسک جدید ثبت شده با شاخص نهایی ${score} (محاسبه شده در مختصات ماتریس احتمال ${l || 1} و تاثیر ${i || 1})`
      : `New interactive risk registered with score index: ${score} (Co-ord L: ${l}, I: ${i})`;

    const newRisk: RiskRegisterItem = {
      id: `r-${Date.now()}`,
      category: cat as any,
      description,
      likelihood: l,
      impact: i,
      score,
      treatmentPlan: isPersian ? 'درمان انتخابی بر اساس سناریو کاهش ریسک و پایش فایروال.' : 'Enforcing active FortiGate SSL inspection logs.',
      owner: isPersian ? 'تضمین کیفیت و انفورماتیک' : 'Corporate Risk Room',
      status: 'IDENTIFIED'
    };
    onAddRisk(newRisk);
  };

  // Filter checklists
  const filteredChecklists = checklists.filter(c => c.auditId === activePlanId);

  return (
    <div className="space-y-6">
      {/* Upper plan selecetor navbar tab */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap gap-2.5 shadow-md">
        <span className="text-xs text-slate-400 font-bold self-center px-1.5">{isPersian ? 'موضوع ممیزی فعال:' : 'Active Audit Project:'}</span>
        {audits.map((plan) => (
          <button
            key={plan.id}
            onClick={() => setActivePlanId(plan.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
              activePlanId === plan.id ? 'bg-indigo-600 text-white' : 'bg-slate-950 text-slate-400 hover:bg-slate-800'
            }`}
          >
            {plan.title}
          </button>
        ))}
      </div>

      {/* Main interactive audits and checklist panel with AI option */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Dynamic Checklist and AI builder */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100 lg:col-span-2 space-y-5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-indigo-400" />
              {isPersian ? 'چک‌لیست بندها و سوالات ارزیابی انطباق' : 'ISO Assessment Compliance Checklists'}
            </h3>

            {/* AI generation triggers inline */}
            <div className="flex gap-1.5">
              <input
                type="text"
                value={selectedClause}
                onChange={(e) => setSelectedClause(e.target.value)}
                placeholder="ISO Clause target (e.g. A.8.20)"
                className="px-2.5 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-xs outline-none focus:border-indigo-500 font-sans"
              />
              <button
                onClick={() => {
                  if (currentUser.role === 'MANAGER') {
                    alert(isPersian ? 'خطا: شما در سطح دسترسی "مدیر" قرار دارید و مجاز به استفاده از ابزار هوشمند ثبت بند در چک لیست نیستید.' : 'Access Denied: Managers are not authorized to draft new checkpoint templates.');
                    return;
                  }
                  handleAiDraftChecklist();
                }}
                disabled={aiDrafting}
                className={`flex items-center gap-1.5 px-3 py-1.5 border font-medium text-white rounded-lg text-[11px] transition-all ${
                  currentUser.role === 'MANAGER'
                    ? 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed opacity-45'
                    : 'bg-indigo-600/10 hover:bg-indigo-600 border-indigo-500/30'
                }`}
                id="btn-ai-audit"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                {aiDrafting ? 'Drafting...' : (currentUser.role === 'MANAGER' ? (isPersian ? 'فقط بازدید' : 'Restricted') : t.aiAssist)}
              </button>
            </div>
          </div>

          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
            {filteredChecklists.length > 0 ? (
              filteredChecklists.map((item) => (
                <div key={item.id} className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <span className="bg-indigo-900/40 text-indigo-300 border border-indigo-800/60 font-mono text-[9px] px-2 py-0.5 rounded">
                      {item.clause}
                    </span>
                    
                    <select
                      value={item.complianceStatus}
                      disabled={currentUser.role === 'MANAGER'}
                      onChange={(e) => {
                        const nextState = e.target.value as any;
                        setChecklists(prev => prev.map(c => c.id === item.id ? { ...c, complianceStatus: nextState } : c));
                      }}
                      className={`px-2.5 py-1 bg-slate-900 border rounded-lg text-[9px] text-slate-300 outline-none ${
                        currentUser.role === 'MANAGER' ? 'opacity-40 cursor-not-allowed border-none' : 'border-slate-800'
                      }`}
                    >
                      <option value="COMPLIANT">COMPLIANT (منطبق)</option>
                      <option value="MINOR_NC">MINOR NC (عدم انطباق جزئی)</option>
                      <option value="MAJOR_NC">MAJOR NC (عدم انطباق عمده)</option>
                    </select>
                  </div>
                  
                  <p className="text-xs text-slate-100 font-bold leading-relaxed">{item.question}</p>
                  
                  <div className="text-[10px] text-slate-400 font-sans bg-slate-900 p-2 rounded border border-slate-800 flex items-start gap-1 justify-between">
                    <span>{isPersian ? 'مستند شواهد / یادداشت ممیز:' : 'Evidence details:'} {item.notes}</span>
                    <span className="text-[9px] text-slate-600 uppercase">Audit Record</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 italic text-center py-10">
                {isPersian ? 'هنوز چک‌لیستی برای این ممیزی ثبت نشده است. با دکمه بالا چک‌لیست هوشمند بسازید!' : 'Checklist is currently empty. Query AI helper above to draft standard questions.'}
              </p>
            )}
          </div>
        </div>

        {/* 2D Risk Matrix and CAPAs */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100 space-y-5">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-indigo-400" />
              {isPersian ? 'ماتریس احتمال و شدت اثر ریسک (IMS 5x5)' : 'L x I 5x5 Scoring Risk Matrix'}
            </h3>
          </div>

          <div className="space-y-4">
            {/* Visual Heatmap Grid */}
            <div className="flex flex-col items-center">
              <div className="text-[10px] text-slate-500 mb-1.5 uppercase tracking-widest font-sans font-medium">{isPersian ? 'شدت اثر (Impact) ──►' : 'Impact Index (1-5) ──►'}</div>
              <div className="grid grid-cols-5 gap-1.5 w-full max-w-[240px]">
                {Array.from({ length: 5 }, (_, rIdx) => {
                  const lValue = 5 - rIdx; // Likelihood (row coordinate)
                  return Array.from({ length: 5 }, (_, cIdx) => {
                    const iValue = cIdx + 1; // Impact (col coordinate)
                    const score = lValue * iValue;
                    
                    // Style coloring depending on score
                    const colorClass = score >= 15 ? 'bg-red-600 hover:bg-red-500 text-white' :
                                       score >= 8 ? 'bg-amber-600 hover:bg-amber-500 text-slate-100' :
                                       'bg-slate-850 hover:bg-slate-700 text-slate-400';

                    return (
                      <div
                        key={`${lValue}-${iValue}`}
                        onClick={() => handleMatrixCellClick(lValue, iValue)}
                        onMouseEnter={() => setMatrixHoverCell({ l: lValue, i: iValue })}
                        onMouseLeave={() => setMatrixHoverCell(null)}
                        title={`L: ${lValue} x I: ${iValue} = Score: ${score}`}
                        className={`aspect-square rounded-lg flex items-center justify-center font-bold text-xs cursor-pointer transition duration-150 ${colorClass}`}
                      >
                        {score}
                      </div>
                    );
                  });
                })}
              </div>
              <div className="text-[10px] text-slate-500 mt-2 rotate-180 uppercase tracking-widest font-mono font-medium" style={{ writingMode: 'vertical-rl' }}>
                {isPersian ? '◄── احتمال (Likelihood)' : '◄── Likelihood (5-1)'}
              </div>
            </div>

            {/* Matrix Tooltip or coordinates */}
            <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl text-[11px] text-center text-slate-400">
              {matrixHoverCell ? (
                <p>
                  {isPersian ? 'مختصات انتخابی:' : 'Isolate Matrix Coordinate:'} 
                  <span className="font-bold text-slate-200"> L: {matrixHoverCell.l} • I: {matrixHoverCell.i} ({isPersian ? 'ریسک:' : 'Score:'} {matrixHoverCell.l * matrixHoverCell.i})</span>
                  <span className="block text-[10px] text-indigo-400 mt-0.5">{isPersian ? 'جهت تخصیص مهارگر جدید کلیک کنید!' : 'Click cell to append instant risk!'}</span>
                </p>
              ) : (
                <p>{isPersian ? 'جهت تعیین و درمان ریسک جدید، یک خانه را کلیک کنید.' : 'Hover and select cell coordinate to plot risks.'}</p>
              )}
            </div>

            {/* List of active high-score risks */}
            <div className="space-y-2 overflow-y-auto max-h-[140px] pr-1 scrollbar-thin">
              {risks.slice(0, 3).map((r) => (
                <div key={r.id} className="p-2.5 bg-slate-950/60 border border-slate-850 rounded-xl flex justify-between items-center">
                  <div className="flex-1 pr-2">
                    <p className="text-[11px] font-bold text-slate-200 line-clamp-1">{r.description}</p>
                    <span className="text-[10px] text-slate-500">{r.owner}</span>
                  </div>
                  <span className={`text-xs font-extrabold px-2 py-0.5 rounded ${
                    r.score >= 12 ? 'bg-red-500/20 text-red-400' : 'bg-slate-800 text-slate-300'
                  }`}>
                    S: {r.score}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Nonconformities and Corrective Actions CAPAs Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100 space-y-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
          <AlertCircle className="w-5 h-5 text-indigo-400" />
          {isPersian ? 'عدم انطباق‌های باز ممیزی و برنامه‌های اقدام اصلاحی (CAPA)' : 'Registered Nonconformities & CAR logs'}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {nonconformities.map((nc) => (
            <div key={nc.id} className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-3">
              <div className="flex justify-between items-center border-b border-slate-900 pb-2">
                <span className="text-amber-400 font-bold font-mono text-[10px] bg-amber-500/10 px-2 py-0.5 rounded">
                  {nc.clause}
                </span>
                <span className={`text-[9px] uppercase px-1.5 py-0.2 rounded font-bold ${
                  nc.status === 'OPEN' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20'
                }`}>
                  {nc.status}
                </span>
              </div>
              
              <p className="text-xs text-slate-200 font-medium leading-relaxed">{nc.description}</p>
              
              {nc.correctiveAction ? (
                <div className="text-[10px] text-slate-400 bg-slate-900 border border-slate-850 p-2 rounded leading-normal">
                  <span className="font-bold text-emerald-400 block">{isPersian ? 'اقدام اصلاحی پیاده شده (CAPA):' : 'Corrective Action Plan:'}</span>
                  {nc.correctiveAction}
                </div>
              ) : (
                <div className="text-[10px] text-rose-400/90 italic p-1">
                  {isPersian ? '▲ هنوز اقدام اصلاحی ثبتی برای این نقض تائید نگردیده است.' : '▲ Action plan requested from IT department owner.'}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
