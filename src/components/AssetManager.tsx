import React, { useState } from 'react';
import { Plus, Search, Table, Trash, ShieldCheck, Download, QrCode, Check } from 'lucide-react';
import { ITAsset, AssetType } from '../types';
import { Translations } from '../locales';

interface AssetManagerProps {
  t: Translations;
  isPersian: boolean;
  assets: ITAsset[];
  onAddAsset: (newAsset: ITAsset) => void;
  onUpdateAsset: (updatedAsset: ITAsset) => void;
  onDeleteAsset: (id: string) => void;
  currentUser: { username: string; fullName: string; role: 'ADMIN' | 'MANAGER' | 'EXPERT' };
}

export default function AssetManager({ t, isPersian, assets, onAddAsset, onUpdateAsset, onDeleteAsset, currentUser }: AssetManagerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedAssetForQR, setSelectedAssetForQR] = useState<ITAsset | null>(assets[0] || null);

  // Form states (Add)
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<AssetType>(AssetType.SERVER);
  const [newVendor, setNewVendor] = useState('');
  const [newModel, setNewModel] = useState('');
  const [newIp, setNewIp] = useState('');
  const [newTag, setNewTag] = useState('');
  const [newRack, setNewRack] = useState('');
  const [newStatus, setNewStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');

  // Form states (Edit)
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editType, setEditType] = useState<AssetType>(AssetType.SERVER);
  const [editVendor, setEditVendor] = useState('');
  const [editModel, setEditModel] = useState('');
  const [editIp, setEditIp] = useState('');
  const [editTag, setEditTag] = useState('');
  const [editLocation, setEditLocation] = useState('');

  const startEditing = (asset: ITAsset) => {
    if (currentUser.role === 'MANAGER') {
      alert(isPersian ? 'خطا: نقش شما مدیر (فقط بازدید) است و مجوز ویرایش داده ندارید.' : 'Error: Managers are read-only restricted.');
      return;
    }
    setEditName(asset.name);
    setEditType(asset.type);
    setEditVendor(asset.vendor || '');
    setEditModel(asset.model || '');
    setEditIp(asset.ipAddress || '');
    setEditTag(asset.tag);
    setEditLocation(asset.location || '');
    setIsEditing(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssetForQR) return;
    if (!editName || !editVendor) return;

    const updated: ITAsset = {
      ...selectedAssetForQR,
      name: editName,
      type: editType,
      vendor: editVendor,
      model: editModel,
      ipAddress: editIp || undefined,
      tag: editTag,
      location: editLocation,
      specs: { ...selectedAssetForQR.specs, 'Vendor': editVendor, 'Model': editModel }
    };

    onUpdateAsset(updated);
    setSelectedAssetForQR(updated);
    setIsEditing(false);
    alert(isPersian ? 'اطلاعات تجهیز به صورت آنی بروزرسانی گردید.' : 'Asset attributes updated successfully.');
  };

  const filteredAssets = assets.filter((asset) => {
    const matchesSearch = asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          asset.tag.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (asset.ipAddress && asset.ipAddress.includes(searchTerm));
    const matchesType = filterType === 'ALL' || asset.type === filterType;
    return matchesSearch && matchesType;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newVendor) return;

    const newId = `as-${Date.now()}`;
    const item: ITAsset = {
      id: newId,
      name: newName,
      type: newType,
      tag: newTag || `TAG-${newType}-${Math.floor(Math.random() * 9000 + 1000)}`,
      location: newRack || 'Rack A - Unit 20',
      status: 'ACTIVE',
      vendor: newVendor,
      model: newModel,
      purchaseDate: new Date().toISOString().split('T')[0],
      ipAddress: newIp || undefined,
      specs: { 'Vendor': newVendor, 'Model': newModel }
    };

    onAddAsset(item);
    setShowAddForm(false);
    
    // Clear forms
    setNewName('');
    setNewVendor('');
    setNewModel('');
    setNewIp('');
    setNewTag('');
    setNewRack('');
  };

  // Full interactive download CSV handler
  const handleDownloadCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "ID,Asset Tag,Name,Type,Location,Status,IP Address,Vendor,Model\n";
    
    filteredAssets.forEach(a => {
      csvContent += `${a.id},"${a.tag}","${a.name}","${a.type}","${a.location}","${a.status}","${a.ipAddress || ''}","${a.vendor}","${a.model}"\n`;
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `IT_Assets_${isPersian ? 'fa' : 'en'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg text-slate-100 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-1 min-w-[260px] relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t.search}
            className={`w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 outline-none focus:border-indigo-500 font-sans`}
          />
        </div>

        <div className="flex gap-2">
          {/* Filter categorizer */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 font-sans outline-none focus:border-indigo-500"
          >
            <option value="ALL">{t.filterAll}</option>
            <option value="SERVER">{isPersian ? 'سرور فیزیکی' : 'Physical Server'}</option>
            <option value="FIREWALL">{isPersian ? 'فایروال امنیتی' : 'Security Firewall'}</option>
            <option value="ROUTER">{isPersian ? 'مسیریاب (Router)' : 'Edge Router'}</option>
          </select>

          <button
            onClick={() => {
              if (currentUser.role === 'MANAGER') {
                alert(isPersian ? 'خطا: نقش شما مدیر (فقط بازدید) است و مجوز تعریف داده ندارید.' : 'Error: Your role is Manager (read-only); writing is prohibited.');
                return;
              }
              setShowAddForm(!showAddForm);
            }}
            className={`flex items-center gap-1.5 px-4 py-2 text-white font-medium rounded-xl text-xs transition ${
              currentUser.role === 'MANAGER'
                ? 'bg-slate-700 cursor-not-allowed opacity-40'
                : 'bg-indigo-600 hover:bg-indigo-500'
            }`}
            id="btn-add-asset"
          >
            <Plus className="w-4 h-4" />
            {currentUser.role === 'MANAGER' ? (isPersian ? 'پنل فقط خواندنی' : 'Read-only Panel') : t.addAsset}
          </button>

          <button
            onClick={handleDownloadCSV}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-xl transition"
            id="btn-export-assets"
          >
            <Download className="w-4 h-4" />
            {t.exportExcel}
          </button>
        </div>
      </div>

      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-slate-900 border border-indigo-500/30 rounded-2xl p-6 shadow-xl text-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4" id="form-asset">
          <div className="space-y-1">
            <label className="text-xs text-slate-400 font-medium">{isPersian ? 'نام کامل تجهیز' : 'Asset Description'}</label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Server_RackB_Active"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 outline-none font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-slate-400 font-medium">{isPersian ? 'سازنده (Vendor)' : 'Manufacturer'}</label>
            <input
              type="text"
              required
              value={newVendor}
              onChange={(e) => setNewVendor(e.target.value)}
              placeholder="HPE, Cisco, APC"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 outline-none font-sans"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-slate-400 font-medium">{isPersian ? 'مدل دقیق' : 'Exact Model'}</label>
            <input
              type="text"
              value={newModel}
              onChange={(e) => setNewModel(e.target.value)}
              placeholder="Catalyst 2960X"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 outline-none font-sans"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-slate-400 font-medium">{isPersian ? 'دسته‌بندی تجهیز' : 'Category'}</label>
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as AssetType)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 outline-none font-sans"
            >
              <option value="SERVER">Server</option>
              <option value="SWITCH">Switch</option>
              <option value="ROUTER">Router</option>
              <option value="FIREWALL">Firewall</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-slate-400 font-medium">{isPersian ? 'گذرگاه شبکه IP (اختیاری)' : 'Static IP address (Optional)'}</label>
            <input
              type="text"
              value={newIp}
              onChange={(e) => setNewIp(e.target.value)}
              placeholder="192.168.x.x"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 outline-none font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-slate-400 font-medium">{isPersian ? 'شناسه پلاک اموال (Asset tag)' : 'Asset ID Tag'}</label>
            <input
              type="text"
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              placeholder="e.g. TAG-Cisco-03"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 outline-none font-mono"
            />
          </div>

          <div className="md:col-span-3 flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-2 bg-slate-800 text-slate-300 text-xs font-semibold rounded-xl hover:bg-slate-700 transition"
            >
              {t.close}
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl hover:bg-indigo-500 transition"
            >
              {t.save}
            </button>
          </div>
        </form>
      )}

      {/* Assets Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Assets List Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100 lg:col-span-2 overflow-x-auto">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Table className="w-5 h-5 text-indigo-400" />
              {isPersian ? 'فهرست دارایی‌های سخت‌افزاری شبکه' : 'IT Assets Ledger'}
            </h3>
            <span className="text-xs text-slate-500 font-sans">{filteredAssets.length} Nodes</span>
          </div>

          <table className={`w-full text-xs text-slate-300 ${isPersian ? 'text-right' : 'text-left'}`}>
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
                <th className="py-2.5 px-2">{t.name}</th>
                <th className="py-2.5 px-2">{t.type}</th>
                <th className="py-2.5 px-2">{t.ipAddress}</th>
                <th className="py-2.5 px-2">{t.location}</th>
                <th className="py-2.5 px-2">{t.status}</th>
                <th className="py-2.5 px-2 text-right">{t.action}</th>
              </tr>
            </thead>
            <tbody>
              {filteredAssets.map((asset) => (
                <tr
                  key={asset.id}
                  onClick={() => setSelectedAssetForQR(asset)}
                  className={`border-b border-slate-800/60 hover:bg-slate-800/40 cursor-pointer transition ${
                    selectedAssetForQR?.id === asset.id ? 'bg-indigo-950/20 text-indigo-200' : ''
                  }`}
                >
                  <td className="py-3 px-2 font-medium">
                    <div>
                      <p className="text-slate-100 font-bold">{asset.name}</p>
                      <p className="text-[10px] text-slate-400 font-mono font-sans">{asset.tag}</p>
                    </div>
                  </td>
                  <td className="py-3 px-2">
                    <span className="px-2 py-0.5 rounded-full text-[9px] bg-slate-950 border border-slate-800 text-slate-300 font-mono">
                      {asset.type}
                    </span>
                  </td>
                  <td className="py-3 px-2 font-mono text-slate-400">{asset.ipAddress || '--'}</td>
                  <td className="py-3 px-2 text-slate-400">{isPersian ? 'رک سرور مرکز' : asset.location}</td>
                  <td className="py-3 px-2">
                    <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-semibold font-mono">
                      <ShieldCheck className="w-3 h-3" /> ACTIVE
                    </span>
                  </td>
                  <td className="py-3 px-2 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (currentUser.role !== 'ADMIN') {
                          alert(isPersian ? 'خطا: بر اساس دسترسی تعریف شده، فقط ادمین اصلی پرتال اجازه حذف دارد.' : 'Error: Only the portal administrator is authorized to delete assets.');
                          return;
                        }
                        onDeleteAsset(asset.id);
                      }}
                      className={`p-1 transition ${
                        currentUser.role === 'ADMIN'
                          ? 'text-slate-500 hover:text-red-400'
                          : 'text-slate-700 cursor-not-allowed opacity-30'
                      }`}
                      id={`btn-del-${asset.id}`}
                      title={currentUser.role === 'ADMIN' ? 'Delete' : 'Protected'}
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* QR & Specifications sidebar card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100 flex flex-col justify-between">
          <div className="space-y-5">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <QrCode className="w-5 h-5 text-indigo-400" />
                {isPersian ? 'نمودار برچسب اموال هوشمند' : 'Smart Asset QR tag'}
              </h3>
            </div>

            {selectedAssetForQR ? (
              <div className="space-y-4">
                {isEditing ? (
                  <form onSubmit={handleSaveEdit} className="space-y-3 text-xs bg-slate-950/40 p-4 border border-indigo-500/30 rounded-xl" id="asset-edit-sidebar">
                    <h4 className="font-bold text-slate-200 border-b border-slate-800 pb-1.5 flex justify-between items-center">
                      <span>{isPersian ? 'ویرایش مشخصات تجهیز' : 'Edit Asset Specifications'}</span>
                      <span className="text-[10px] text-indigo-400 font-mono font-sans">{selectedAssetForQR.id}</span>
                    </h4>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 block">{isPersian ? 'نام کامل تجهیز' : 'Asset Description'}</label>
                      <input
                        type="text"
                        required
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded text-slate-200 outline-none focus:border-indigo-500 font-sans"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 block">{isPersian ? 'شناسه پلاک اموال (Asset tag)' : 'Asset Tag ID'}</label>
                      <input
                        type="text"
                        required
                        value={editTag}
                        onChange={(e) => setEditTag(e.target.value)}
                        className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded text-slate-200 outline-none focus:border-indigo-500 font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 block">{isPersian ? 'سازنده (Vendor)' : 'Manufacturer'}</label>
                      <input
                        type="text"
                        required
                        value={editVendor}
                        onChange={(e) => setEditVendor(e.target.value)}
                        className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded text-slate-200 outline-none focus:border-indigo-500 font-sans"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 block">{isPersian ? 'مدل دقیق' : 'Exact Model'}</label>
                      <input
                        type="text"
                        value={editModel}
                        onChange={(e) => setEditModel(e.target.value)}
                        className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded text-slate-200 outline-none focus:border-indigo-500 font-sans"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 block">{isPersian ? 'موقعیت فیزیکی' : 'Rack placement'}</label>
                      <input
                        type="text"
                        required
                        value={editLocation}
                        onChange={(e) => setEditLocation(e.target.value)}
                        className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded text-slate-200 outline-none focus:border-indigo-500 font-sans"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 block">{isPersian ? 'آپلینک آدرس IP' : 'Static Gateway IP'}</label>
                      <input
                        type="text"
                        value={editIp}
                        onChange={(e) => setEditIp(e.target.value)}
                        placeholder="192.168.30.x"
                        className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded text-slate-200 outline-none focus:border-indigo-500 font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 block">{isPersian ? 'دسته‌بندی تجهیز' : 'Category'}</label>
                      <select
                        value={editType}
                        onChange={(e) => setEditType(e.target.value as AssetType)}
                        className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded text-slate-200 outline-none focus:border-indigo-500"
                      >
                        <option value="SERVER">SERVER</option>
                        <option value="SWITCH">SWITCH</option>
                        <option value="ROUTER">ROUTER</option>
                        <option value="FIREWALL">FIREWALL</option>
                      </select>
                    </div>

                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[11px] font-semibold transition cursor-pointer"
                      >
                        {isPersian ? 'انصراف' : 'Cancel'}
                      </button>
                      <button
                        type="submit"
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[11px] font-semibold transition cursor-pointer"
                      >
                        {isPersian ? 'ذخیره تغییرات' : 'Save Changes'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col items-center justify-center space-y-3">
                      {/* Real visual barcode simulation */}
                      <div className="bg-white p-3.5 rounded-lg flex flex-col items-center">
                        {/* SVG barcode bars representation */}
                        <svg className="w-40 h-20" xmlns="http://www.w3.org/2000/svg">
                          <rect x="5" y="5" width="2" height="50" fill="black" />
                          <rect x="10" y="5" width="4" height="50" fill="black" />
                          <rect x="18" y="5" width="1" height="50" fill="black" />
                          <rect x="22" y="5" width="3" height="50" fill="black" />
                          <rect x="28" y="5" width="1" height="50" fill="black" />
                          <rect x="32" y="5" width="5" height="50" fill="black" />
                          <rect x="40" y="5" width="2" height="50" fill="black" />
                          <rect x="44" y="5" width="4" height="50" fill="black" />
                          <rect x="52" y="5" width="1" height="50" fill="black" />
                          <rect x="56" y="5" width="3" height="50" fill="black" />
                          <rect x="62" y="5" width="1" height="50" fill="black" />
                          <rect x="66" y="5" width="2" height="50" fill="black" />
                          <rect x="72" y="5" width="4" height="50" fill="black" />
                          <rect x="80" y="5" width="1" height="50" fill="black" />
                          <rect x="84" y="5" width="3" height="50" fill="black" />
                          <rect x="90" y="5" width="5" height="50" fill="black" />
                          <rect x="98" y="5" width="1" height="50" fill="black" />
                          <rect x="102" y="5" width="2" height="50" fill="black" />
                          <rect x="108" y="5" width="4" height="50" fill="black" />
                          <rect x="116" y="5" width="2" height="50" fill="black" />
                          <rect x="122" y="5" width="1" height="50" fill="black" />
                          <rect x="126" y="5" width="3" height="50" fill="black" />
                          <rect x="132" y="5" width="5" height="50" fill="black" />
                          <rect x="140" y="5" width="2" height="50" fill="black" />
                          <rect x="144" y="5" width="3" height="50" fill="black" />
                          <rect x="150" y="5" width="1" height="50" fill="black" />
                          
                          <text x="80" y="68" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="black">
                            {selectedAssetForQR.tag}
                          </text>
                        </svg>
                      </div>
                      
                      <div className="text-center">
                        <p className="text-xs font-bold text-slate-200">{selectedAssetForQR.name}</p>
                        <p className="text-[10px] text-slate-400 font-mono font-sans">{selectedAssetForQR.vendor} • {selectedAssetForQR.model}</p>
                      </div>
                    </div>

                    <div className="bg-slate-950 border border-slate-850 rounded-xl p-3 space-y-2 text-[11px]">
                      <h4 className="font-bold text-slate-300 border-b border-slate-800 pb-1">{isPersian ? 'مشخصات فنی و پلاک سخت‌افزار' : 'Hardware Parameters'}</h4>
                      <div className="flex justify-between">
                        <span className="text-slate-400">{isPersian ? 'برند' : 'Vendor'}</span>
                        <span className="text-slate-200 font-mono">{selectedAssetForQR.vendor}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">{isPersian ? 'موقعیت فیزیکی' : 'Rack placement'}</span>
                        <span className="text-slate-200 font-sans">{selectedAssetForQR.location}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">{isPersian ? 'آپلینک آدرس IP' : 'Admin Gateway IP'}</span>
                        <span className="text-slate-200 font-mono text-indigo-400">{selectedAssetForQR.ipAddress || '--'}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => startEditing(selectedAssetForQR)}
                      className="w-full mt-2 py-2 bg-slate-800 hover:bg-slate-700 text-slate-250 font-bold rounded-lg text-xs transition uppercase font-sans tracking-wide cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Check className="w-4 h-4 text-indigo-400" />
                      <span>{isPersian ? 'ویرایش اطلاعات این دارایی' : 'Edit Asset Specifications'}</span>
                    </button>
                  </>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic text-center py-10">
                {isPersian ? 'جهت بررسی برچسب بارکد دارایی، یک سطر انتخاب کنید.' : 'Specify asset block to examine.'}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
