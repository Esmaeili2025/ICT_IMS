import React, { useState } from 'react';
import { Award, Camera, Search, PlusCircle, BadgeInfo, Eye, Tag, FileText } from 'lucide-react';
import { TrainingRecord, EvidenceFile } from '../types';
import { Translations } from '../locales';

interface TrainingEvidenceProps {
  t: Translations;
  isPersian: boolean;
  training: TrainingRecord[];
  evidence: EvidenceFile[];
  onAddTraining: (trn: TrainingRecord) => void;
  onAddEvidence: (ev: EvidenceFile) => void;
  currentUser: { username: string; fullName: string; role: 'ADMIN' | 'MANAGER' | 'EXPERT' };
}

export default function TrainingEvidence({ t, isPersian, training, evidence, onAddTraining, onAddEvidence, currentUser }: TrainingEvidenceProps) {
  const [evidenceSearch, setEvidenceSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('ALL');
  
  // Simulated file upload form states
  const [evTitle, setEvTitle] = useState('');
  const [evType, setEvType] = useState<'IMAGE' | 'LOG_FILE' | 'PDF'>('IMAGE');
  const [evTagInput, setEvTagInput] = useState('');

  // Extract all unique tags
  const allTags = ['ALL', ...Array.from(new Set(evidence.flatMap(e => e.tags)))];

  const handleEvidenceUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser.role === 'MANAGER') {
      alert(isPersian ? 'خطا: شما حساب کاربری "مدیر" (فقط دیدنی) دارید و فاقد مجوز آپلود سند هستید.' : 'Access Denied: Read-only Managers cannot attach active evidence files.');
      return;
    }
    if (!evTitle) return;

    const parsedTags = evTagInput ? evTagInput.split(',').map(tag => tag.trim()) : ['شواهد'];
    const newEv: EvidenceFile = {
      id: `ev-${Date.now()}`,
      title: evTitle,
      type: evType,
      filePath: `/assets/simulated_${Date.now()}_file`,
      uploadedBy: isPersian ? 'سینا یگانه' : 's.yeganeh',
      uploadDate: new Date().toISOString().split('T')[0],
      tags: parsedTags,
      fileSizeMb: Math.floor(Math.random() * 10) + 1
    };

    onAddEvidence(newEv);
    setEvTitle('');
    setEvTagInput('');
  };

  const filteredEvidence = evidence.filter(ev => {
    const matchesSearch = ev.title.toLowerCase().includes(evidenceSearch.toLowerCase()) || 
                          ev.tags.some(tag => tag.toLowerCase().includes(evidenceSearch.toLowerCase()));
    const matchesTag = selectedTag === 'ALL' || ev.tags.includes(selectedTag);
    return matchesSearch && matchesTag;
  });

  return (
    <div className="space-y-6">
      {/* Upper Grid: Left Cybersecurity Training, Right Evidence Upload mock */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Training plan records */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100 lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-400" />
              {isPersian ? 'رکوردهای احراز صلاحیت و دوره‌های مستمر صیانت سایبری' : 'Compliance & Security Qualification Training Records'}
            </h3>
            <span className="text-xs text-slate-500 font-sans">{training.length} Sessions</span>
          </div>

          <div className="space-y-3">
            {training.map((trn) => (
              <div key={trn.id} className="p-4 bg-slate-950 border border-slate-850 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition hover:bg-slate-950/85">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-slate-200">{trn.title}</h4>
                  <p className="text-[10px] text-slate-400">
                    {isPersian ? 'مدرس:' : 'Instructor:'} {trn.instructor} • {isPersian ? 'تاریخ برگزاری:' : 'Conducted on:'} {trn.date}
                  </p>
                </div>

                <div className="flex items-center gap-4 text-xs font-mono font-sans self-stretch sm:self-auto justify-between border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-900">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block">Participants</span>
                    <span className="font-bold text-slate-300">{trn.participantsCount} Users</span>
                  </div>

                  {trn.effectivenessScore ? (
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block">Effectiveness</span>
                      <span className="font-bold text-emerald-400">{trn.effectivenessScore}% Verified</span>
                    </div>
                  ) : (
                    <span className="bg-slate-900 text-slate-400 text-[10px] px-2 py-1 rounded">NOT EVALUATED</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Evidence attachment simulated upload form */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <Camera className="w-5 h-5 text-indigo-400" />
                {isPersian ? 'بارگذاری سند دیجیتال شواهد برای مامیزی' : 'Evidence Registration'}
              </h3>
            </div>

            <form onSubmit={handleEvidenceUpload} className="space-y-3" id="form-evidence">
              <div className="space-y-1">
                <label className="text-xs text-slate-400">{isPersian ? 'عنوان مستند علمی' : 'Evidence Title'}</label>
                <input
                  type="text"
                  required
                  value={evTitle}
                  onChange={(e) => setEvTitle(e.target.value)}
                  placeholder="e.g. Server Room Air Conditioner Temp Log"
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs outline-none focus:border-indigo-500 font-sans"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400">{isPersian ? 'نوع مستند دیجیتالی' : 'Evidence Format'}</label>
                <select
                  value={evType}
                  onChange={(e) => setEvType(e.target.value as any)}
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs outline-none focus:border-indigo-500 font-sans"
                >
                  <option value="IMAGE">IMAGE / Screenshot</option>
                  <option value="LOG_FILE">LOG File (متنی)</option>
                  <option value="PDF">PDF Report</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400">{isPersian ? 'برچسب‌ها (با کاما جدا کنید)' : 'System tags (Comma separated)'}</label>
                <input
                  type="text"
                  value={evTagInput}
                  onChange={(e) => setEvTagInput(e.target.value)}
                  placeholder="e.g. رک, دماسنج, تاییدیه"
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs outline-none focus:border-indigo-500 font-sans"
                />
              </div>

              <button
                type="submit"
                disabled={currentUser.role === 'MANAGER'}
                className={`w-full py-2 text-white text-xs font-semibold rounded-xl mt-4 transition ${
                  currentUser.role === 'MANAGER'
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-50'
                    : 'bg-indigo-600 hover:bg-indigo-500'
                }`}
              >
                {currentUser.role === 'MANAGER' ? (isPersian ? 'پنل فقط خواندنی' : 'Read-Only Panel') : t.uploadEvidence}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Multimedia Evidence Search Chest */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-800 pb-3">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Camera className="w-5 h-5 text-indigo-400" />
            {isPersian ? 'صندوق بایگانی شواهد چندرسانه‌ای ممیزی (Audit Evidence Chest)' : 'IMS Legal Evidence Chest'}
          </h3>

          <div className="flex flex-wrap gap-2 items-center w-full sm:w-auto">
            {/* Tag bubbles selection */}
            <div className="flex gap-1 overflow-x-auto select-none">
              {allTags.slice(0, 4).map(tag => (
                <span
                  key={tag}
                  onClick={() => setSelectedTag(tag)}
                  className={`px-2 py-1 rounded text-[10px] font-semibold cursor-pointer border ${
                    selectedTag === tag 
                      ? 'bg-indigo-600 text-white border-indigo-500' 
                      : 'bg-slate-950 text-slate-400 border-slate-850 hover:bg-slate-800'
                  }`}
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="relative flex-1 sm:flex-none">
              <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-slate-500" />
              <input
                type="text"
                value={evidenceSearch}
                onChange={(e) => setEvidenceSearch(e.target.value)}
                placeholder={isPersian ? 'جستجوی مدرک...' : 'Search tags / docs...'}
                className="pl-8 pr-3 py-1 bg-slate-950 border border-slate-800 rounded-lg text-xs outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Evidence files grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredEvidence.map((ev) => (
            <div key={ev.id} className="p-4 bg-slate-950 border border-slate-850 rounded-xl relative overflow-hidden flex flex-col justify-between space-y-3">
              <div>
                <div className="flex justify-between items-start">
                  <span className="text-[9px] text-indigo-400 font-bold tracking-wider font-mono">{ev.type}</span>
                  <span className="text-[10px] text-slate-400 font-mono">{ev.fileSizeMb} MB</span>
                </div>
                <h4 className="text-xs font-bold text-slate-200 mt-1">{ev.title}</h4>
                
                {/* Simulated file display visual */}
                <div className="bg-slate-900 border border-slate-800 mt-2 p-3 text-[10px] text-slate-400 font-mono rounded flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-slate-400" />
                  <span className="truncate">{ev.filePath}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1 border-t border-slate-900 pt-2 items-center justify-between mt-1">
                <div className="flex gap-1 flex-wrap">
                  {ev.tags.map(tG => (
                    <span key={tG} className="px-1.5 py-0.2 bg-slate-900 text-slate-400 border border-slate-800 text-[8px] rounded flex items-center gap-0.5">
                      <Tag className="w-2 h-2 text-indigo-400" />
                      {tG}
                    </span>
                  ))}
                </div>
                <span className="text-[9px] text-slate-400 font-sans">{ev.uploadDate}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
