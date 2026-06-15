import React, { useState } from 'react';
import { Layers, Database, Lock, GitBranch, ShieldAlert, ToggleLeft, ToggleRight, CheckSquare } from 'lucide-react';

interface ArchitectSpecsProps {
  isPersian: boolean;
}

export default function ArchitectSpecs({ isPersian }: ArchitectSpecsProps) {
  const [activeTab, setActiveTab] = useState<'erd' | 'usecase' | 'architecture' | 'phases'>('erd');

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100" id="architect-panel">
      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4 mb-6">
        <button
          onClick={() => setActiveTab('erd')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
            activeTab === 'erd' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800 text-slate-400'
          }`}
          id="tab-erd"
        >
          <Database className="w-4 h-4" />
          {isPersian ? 'نمودار بانک اطلاعاتی (ERD)' : 'Database ERD Model'}
        </button>
        <button
          onClick={() => setActiveTab('usecase')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
            activeTab === 'usecase' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800 text-slate-400'
          }`}
          id="tab-usecase"
        >
          <GitBranch className="w-4 h-4" />
          {isPersian ? 'نمودار سناریو کاربری (Use Cases)' : 'User Use Cases'}
        </button>
        <button
          onClick={() => setActiveTab('architecture')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
            activeTab === 'architecture' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800 text-slate-400'
          }`}
          id="tab-architecture"
        >
          <Layers className="w-4 h-4" />
          {isPersian ? 'معماری سیستم مونو-مدولار' : 'System Monolith-Mondule'}
        </button>
        <button
          onClick={() => setActiveTab('phases')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
            activeTab === 'phases' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800 text-slate-400'
          }`}
          id="tab-phases"
        >
          <CheckSquare className="w-4 h-4" />
          {isPersian ? 'فازهای توسعه پروژه' : 'Development Roadmap'}
        </button>
      </div>

      {/* Tab Content: Database ERD */}
      {activeTab === 'erd' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Database className="w-5 h-5 text-indigo-400" />
              {isPersian ? 'طراحی مدل اطلاعاتی و دیاگرام رابطه موجودیت (ERD)' : 'Relational Entity Data Schema'}
            </h3>
            <p className="text-sm text-slate-400 mt-1">
              {isPersian
                ? 'مدل معماری دیتابیس MySQL 8 / MariaDB حاوی ساختار ارجاع کلیدهای خارجی و تنظیمات لایه ممیزی:'
                : 'MySQL 8 optimized database schemas with constraints and tracking foreign keys:'}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-mono text-xs">
            {/* Table 1: it_assets */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
              <div className="text-teal-400 font-bold border-b border-slate-800 pb-2 mb-2 flex justify-between">
                <span>TABLE: it_assets</span>
                <span className="text-[10px] text-slate-500">InnoDB (MySQL 8)</span>
              </div>
              <ul className="space-y-1 text-slate-300">
                <li><span className="text-purple-400">id</span> varchar(36) [PK]</li>
                <li><span className="text-purple-400">asset_tag</span> varchar(50) [UNIQUE] [NOT NULL] <span className="text-slate-500">{"// QR code reference"}</span></li>
                <li><span className="text-purple-400">name</span> varchar(150) [NOT NULL]</li>
                <li><span className="text-purple-400">category</span> enum('SERVER', 'VM', 'SWITCH', 'ROUTER', 'FIREWALL', 'LICENSE')</li>
                <li><span className="text-purple-400">ip_address</span> varchar(45) [NULL]</li>
                <li><span className="text-purple-400">specs</span> json [NULL] <span className="text-slate-500">{"// CPU, RAM, Disk parameters"}</span></li>
                <li><span className="text-purple-400">rack_id</span> varchar(50) [NULL]</li>
                <li><span className="text-purple-400">lifecycle_status</span> varchar(30)</li>
                <li><span className="text-purple-400">warranty_expiry</span> date</li>
                <li><span className="text-purple-400">created_at</span> timestamp [DEFAULT CURRENT_TIMESTAMP]</li>
              </ul>
            </div>

            {/* Table 2: users_ldap */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
              <div className="text-teal-400 font-bold border-b border-slate-800 pb-2 mb-2 flex justify-between">
                <span>TABLE: users_ldap</span>
                <span className="text-[10px] text-slate-500">InnoDB</span>
              </div>
              <ul className="space-y-1 text-slate-300">
                <li><span className="text-purple-400">id</span> varchar(36) [PK]</li>
                <li><span className="text-purple-400">username</span> varchar(100) [UNIQUE] <span className="text-slate-500">{"// Active Directory SamAccountName"}</span></li>
                <li><span className="text-purple-400">full_name</span> varchar(250) [NOT NULL]</li>
                <li><span className="text-purple-400">email</span> varchar(150)</li>
                <li><span className="text-purple-400">department</span> varchar(100)</li>
                <li><span className="text-purple-400">is_domain_admin</span> boolean [DEFAULT FALSE]</li>
                <li><span className="text-purple-400">is_privileged_service</span> boolean</li>
                <li><span className="text-purple-400">mfa_secret</span> varchar(255) [ENCRYPTED]</li>
                <li><span className="text-purple-400">last_ad_sync</span> timestamp</li>
              </ul>
            </div>

            {/* Table 3: audit_checklists */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
              <div className="text-teal-400 font-bold border-b border-slate-800 pb-2 mb-2 flex justify-between">
                <span>TABLE: ims_audit_checklists</span>
                <span className="text-[10px] text-slate-500">InnoDB</span>
              </div>
              <ul className="space-y-1 text-slate-300">
                <li><span className="text-purple-400">id</span> varchar(36) [PK]</li>
                <li><span className="text-purple-400">audit_uuid</span> varchar(36) [FK - ims_audits.id]</li>
                <li><span className="text-purple-400">clause_ref</span> varchar(50) [NOT NULL] <span className="text-slate-500">{"// e.g. ISO 27001 A.8"}</span></li>
                <li><span className="text-purple-400">question</span> text [NOT NULL]</li>
                <li><span className="text-purple-400">compliance_state</span> enum('COMPLIANT', 'OFI', 'MINOR_NC', 'MAJOR_NC')</li>
                <li><span className="text-purple-400">evidence_tag</span> text</li>
                <li><span className="text-purple-400">notes</span> text</li>
              </ul>
            </div>

            {/* Table 4: risk_register */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
              <div className="text-teal-400 font-bold border-b border-slate-800 pb-2 mb-2 flex justify-between">
                <span>TABLE: risk_register</span>
                <span className="text-[10px] text-slate-500">InnoDB</span>
              </div>
              <ul className="space-y-1 text-slate-300">
                <li><span className="text-purple-400">id</span> varchar(36) [PK]</li>
                <li><span className="text-purple-400">category</span> enum('INFRA', 'SECURITY', 'COMPLIANCE', 'SOCIETY')</li>
                <li><span className="text-purple-400">description</span> text</li>
                <li><span className="text-purple-400">likelihood</span> tinyint [1-5 Rating]</li>
                <li><span className="text-purple-400">impact</span> tinyint [1-5 Rating]</li>
                <li><span className="text-purple-400">mitigation_response</span> text</li>
                <li><span className="text-purple-400">custodian_id</span> varchar(36) [FK - users_ldap.id]</li>
                <li><span className="text-purple-400">lifecycle</span> enum('IDENTIFIED', 'MITIGATED', 'MONITORED')</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content: Use Cases */}
      {activeTab === 'usecase' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <GitBranch className="w-5 h-5 text-indigo-400" />
              {isPersian ? 'سناریوهای کاربری و ماتریس دسترسی نقش‌ها (IMS/ITSM)' : 'Enterprise Actor Use Cases & RBAC Matrix'}
            </h3>
            <p className="text-sm text-slate-400 mt-1">
              {isPersian
                ? 'تعامل نقش‌های مختلف در سیستم مدیریت یکپارچه فناوری اطلاعات:'
                : 'Mapping core system permissions with roles:'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Actor 1: Lead Auditor */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 font-bold">
                  AU
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-100">{isPersian ? 'سرممیز کیفیت / ممیز IMS' : 'Lead Quality/IMS Auditor'}</h4>
                  <span className="text-[10px] text-slate-500">External/Internal Audits</span>
                </div>
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                <li>{isPersian ? 'ارزیابی اثربخشی اقدام اصلاحی (CAPA)' : 'Evaluate Action Plan (CAPA)'}</li>
                <li>{isPersian ? 'ثبت چک‌لیست عدم انطباق بندهای ISO' : 'Review audit checklist ISO nonconformities'}</li>
                <li>{isPersian ? 'بررسی فایل‌های شواهد مالتی‌مدیا' : 'View recorded multimedia evidence files'}</li>
                <li>{isPersian ? 'دانلود گزارش وضعیت امتیاز انطباق سازمان' : 'Generate general compliance scorecards'}</li>
              </ul>
            </div>

            {/* Actor 2: IT Administrator */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 font-bold">
                  SYS
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-100">{isPersian ? 'مدیر ارشد انفورماتیک (sysadmin)' : 'IT Administrator'}</h4>
                  <span className="text-[10px] text-slate-500">Infrastructure & Network Ops</span>
                </div>
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                <li>{isPersian ? 'همگام‌سازی دیتابیس با AD LDAP' : 'Trigger Active Directory domain sync'}</li>
                <li>{isPersian ? 'مدیریت و مانیتورینگ منابع ماشین‌های مجازی' : 'Track rack provisioning and VM metrics'}</li>
                <li>{isPersian ? 'بررسی لایسنس‌ها و عمر سخت‌افزارها' : 'Control servers lifecycle and licenses'}</li>
                <li>{isPersian ? 'اجرای تست بازیابی بکاپ‌های دیسک' : 'Init Veeam restore test loops'}</li>
              </ul>
            </div>

            {/* Actor 3: IT Security Officer (CISO) */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center text-red-400 font-bold">
                  SEC
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-100">{isPersian ? 'مدیر امنیت اطلاعات (CISO)' : 'Security Officer (CISO)'}</h4>
                  <span className="text-[10px] text-slate-500">Risk & Access Control governance</span>
                </div>
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                <li>{isPersian ? 'ثبت و امتیازدهی ریسک در ماتریس ۲بعدی' : 'Update 2D Risk registry score indexes'}</li>
                <li>{isPersian ? 'تایید نهایی تغییرات ساختاری شبکه (RFC)' : 'Approve RFC and Change Management policies'}</li>
                <li>{isPersian ? 'ردیابی دسترسی‌های غیر مجاز Domain Admin' : 'Review Domain Admins and privilege access'}</li>
                <li>{isPersian ? 'کنترل سیاست‌های امنیتی FortiGate' : 'Verify IP Restrictions and SSL VPN audits'}</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content: System Architecture */}
      {activeTab === 'architecture' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-400" />
              {isPersian ? 'معماری مدولار متراکم و تکنولوژی انطباق امنیتی' : 'Modular Monolith & Security Architecture Layers'}
            </h3>
            <p className="text-sm text-slate-400 mt-1">
              {isPersian
                ? 'نمای فیزیکی و منطقی معماری پیشنهادی جهت مطابقت کامل با الزامات پدافند غیرعامل و ممیزی افتا:'
                : 'Logical overview of the proposed infrastructure and secure modules mapping:'}
            </p>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2 text-[10px] uppercase tracking-widest text-slate-600 font-mono">
              Docker Monolith
            </div>
            
            <div className="space-y-4">
              {/* Layer 1 */}
              <div className="border border-slate-800 rounded-lg p-3 bg-slate-900/50">
                <div className="text-indigo-400 font-bold text-xs uppercase mb-1">{"UI Layer (React + Tailwind CSS)"}</div>
                <div className="text-xs text-slate-300">
                  {isPersian ? 'پشتیبانی کامل از لایه کاربری راست‌چین (RTL) به زبان فارسی و قابل تغییر آنی به انگلیسی، طراحی شده با کتابخانه وکتور Lucide و فریم‌ورک Bootstrap-grid.' : 'Native Right-to-Left (RTL) view parsing in Persian language with responsive theme variables, powered by Recharts UI dashboards.'}
                </div>
              </div>

              {/* Layer 2 */}
              <div className="border border-slate-800 rounded-lg p-3 bg-slate-900/50">
                <div className="text-emerald-400 font-bold text-xs uppercase mb-1">{"Business & Service Modules Layer"}</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-400 mt-1">
                  <div className="bg-slate-950 rounded p-1.5 border border-slate-800/80">Asset Registry</div>
                  <div className="bg-slate-950 rounded p-1.5 border border-slate-800/80">LDAP/AD Sync Engine</div>
                  <div className="bg-slate-950 rounded p-1.5 border border-slate-800/80">IMS Compliance Audit Checklists</div>
                  <div className="bg-slate-950 rounded p-1.5 border border-slate-800/80">Veeam backup verification proxy</div>
                </div>
              </div>

              {/* Layer 3 */}
              <div className="border border-slate-800 rounded-lg p-3 bg-slate-900/50">
                <div className="text-amber-400 font-bold text-xs uppercase mb-1">{"Integration Endpoints (vSphere XML, FortiGate Re-Daemon, Veeam REST)"}</div>
                <div className="text-xs text-slate-300">
                  {isPersian ? 'وب‌سرویس بک‌اند با فراخوانی رویدادمحور وقایع، دریافت خودکار لاگ‌های اتصالات سوئیچ با SNMPv3 و بررسی لحظه‌ای انطباق چک‌لیست‌ها از طریق هوش مصنوعی مولد Gemini.' : 'Event-driven message routing handling direct API hooks, fetching switch config backups, and validating VM snapshot datastores.'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content: Integration Progress / Roadmap */}
      {activeTab === 'phases' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-indigo-400" />
              {isPersian ? 'پیشرفت مایلستون‌های ۶ گانه پرتال سازمانی' : 'Audit Roadmap Milestone Log'}
            </h3>
            <p className="text-sm text-slate-400 mt-1">
              {isPersian
                ? 'ارزیابی وضعیت ممیزی و پیگیری توسعه استانداردهای IMS در فرآیند فناوری اطلاعات:'
                : 'Current deployment status tracking according to requested enterprise architecture structure:'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border border-slate-800/80 rounded-xl p-4 bg-slate-950/40">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold text-indigo-400">Phase 1: Specs & Architecture</h4>
                <span className="bg-indigo-900/50 border border-indigo-700/50 text-indigo-300 text-[10px] px-2 py-0.5 rounded-full">100% Completed</span>
              </div>
              <p className="text-xs text-slate-400">
                {isPersian ? 'تحلیل نیازمندی‌های افتا، طراحی ERD کاتالوگ دارایی‌ها، دیاگرام هویت و ساختار ممیزی.' : 'Requirements gathering, ERD layouts mapping 250 enterprise assets, system topology and compliance workflows.'}
              </p>
            </div>

            <div className="border border-slate-800/80 rounded-xl p-4 bg-slate-950/40">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold text-emerald-400">Phase 2: Auth and Core Dev</h4>
                <span className="bg-emerald-900/50 border border-emerald-700/50 text-emerald-300 text-[10px] px-2 py-0.5 rounded-full">100% Completed</span>
              </div>
              <p className="text-xs text-slate-400">
                {isPersian ? 'پیاده‌سازی هسته امنیتی دوزبانه (فارسی راست‌چین و انگلیسی)، یکپارچه‌سازی شبیه‌ساز Active Directory و ایجاد کاتالوگ کدهای دارایی.' : 'Dual language core design (Farsi RTL default + LTR English toggle), secure privilege matrices, and custom directory simulators.'}
              </p>
            </div>

            <div className="border border-slate-800/80 rounded-xl p-4 bg-slate-950/40">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold text-emerald-400">Phase 3: Module Assembly</h4>
                <span className="bg-emerald-900/50 border border-emerald-700/50 text-emerald-300 text-[10px] px-2 py-0.5 rounded-full">100% Completed</span>
              </div>
              <p className="text-xs text-slate-400">
                {isPersian ? 'توسعه ۱۲ ماژول عملیاتی شامل مدیریت ممیزی ISO، ماتریس ریسک ۲ بعدی، کاتالوگ ماشین مجازی، مانیتورینگ بکاپ Veeam و شواهد چندرسانه‌ای.' : 'All 12 requested functional screens: ISO planners, interactive 2D risk coordinate matrices, Veeam backup checklists, and evidence chest.'}
              </p>
            </div>

            <div className="border border-slate-800/80 rounded-xl p-4 bg-slate-950/40">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold text-amber-400">Phase 4: Integrations & AI Engine</h4>
                <span className="bg-amber-900/50 border border-amber-700/50 text-amber-300 text-[10px] px-2 py-0.5 rounded-full">In Progress</span>
              </div>
              <p className="text-xs text-slate-400">
                {isPersian ? 'شبکه‌سازی فعال API لایسنس FortiGate، سیستم مدیریت مانیتورینگ هاست‌های VMware ESXi و فراخوانی دستیار هوشمند با Gemini 3.5.' : 'Full system integrations simulation panel: FortiGate REST shell, switch configuration pulls, and model checklist generation via Gemini.'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
