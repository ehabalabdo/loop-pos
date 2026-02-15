import React, { useState } from 'react';
import {
  Settings, Building2, Globe, Receipt, Save,
  CheckCircle2, Palette, Bell, Shield, Database
} from 'lucide-react';
import { Organization } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  organization: Organization;
  onUpdateOrganization: (org: Organization) => void;
}

const SettingsView: React.FC<Props> = ({ organization, onUpdateOrganization }) => {
  const [editOrg, setEditOrg] = useState<Organization>({ ...organization });
  const [saved, setSaved] = useState(false);
  const [activeSection, setActiveSection] = useState('general');

  // FIXED: Actually save when user clicks save
  const handleSave = () => {
    onUpdateOrganization(editOrg);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const sections = [
    { key: 'general', label: 'عام', icon: Building2 },
    { key: 'tax', label: 'الضريبة', icon: Receipt },
    { key: 'einvoice', label: 'الفوترة الإلكترونية', icon: Globe },
  ];

  return (
    <div className="h-full overflow-y-auto no-scrollbar p-6 lg:p-12 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white">الإعدادات</h1>
          <p className="text-xs font-bold text-slate-500 mt-1">إعدادات المؤسسة والنظام</p>
        </div>
        <button onClick={handleSave} className={`px-8 py-3 rounded-2xl font-black text-xs flex items-center gap-2 shadow-lg transition-all ${saved ? 'bg-emerald-500 text-white' : 'bg-loop text-white hover:shadow-xl'}`}>
          {saved ? <><CheckCircle2 size={18} /> تم الحفظ</> : <><Save size={18} /> حفظ التغييرات</>}
        </button>
      </div>

      {/* Section Tabs */}
      <div className="flex gap-2">
        {sections.map(s => (
          <button key={s.key} onClick={() => setActiveSection(s.key)} className={`px-6 py-3 rounded-xl text-xs font-black flex items-center gap-2 transition-all ${activeSection === s.key ? 'bg-loop text-white shadow-lg' : 'bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-500'}`}>
            <s.icon size={16} /> {s.label}
          </button>
        ))}
      </div>

      {/* General Settings */}
      {activeSection === 'general' && (
        <div className="space-y-6">
          <div className="p-8 rounded-[2rem] bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5 space-y-6">
            <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2"><Building2 size={18} className="text-loop" /> معلومات المؤسسة</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">اسم المؤسسة</label>
                <input value={editOrg.name} onChange={e => setEditOrg({ ...editOrg, name: e.target.value })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop" />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">الرقم الضريبي</label>
                <input value={editOrg.taxNumber} onChange={e => setEditOrg({ ...editOrg, taxNumber: e.target.value })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop font-mono" />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">العنوان</label>
                <input value={editOrg.address} onChange={e => setEditOrg({ ...editOrg, address: e.target.value })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop" />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">الهاتف</label>
                <input value={editOrg.phone} onChange={e => setEditOrg({ ...editOrg, phone: e.target.value })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop" />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">رمز العملة</label>
                <input value={editOrg.currencySymbol} onChange={e => setEditOrg({ ...editOrg, currencySymbol: e.target.value })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop" />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">كود العملة</label>
                <input value={editOrg.currencyCode} onChange={e => setEditOrg({ ...editOrg, currencyCode: e.target.value })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop font-mono" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tax Settings */}
      {activeSection === 'tax' && (
        <div className="space-y-6">
          <div className="p-8 rounded-[2rem] bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5 space-y-6">
            <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2"><Receipt size={18} className="text-amber-500" /> إعدادات الضريبة</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">نسبة الضريبة الافتراضية %</label>
                <input type="number" step="0.01" value={editOrg.taxRate * 100} onChange={e => setEditOrg({ ...editOrg, taxRate: (parseFloat(e.target.value) || 0) / 100 })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop font-mono" />
                <p className="text-[9px] text-slate-400 mt-1">الأردن: 16% ضريبة مبيعات عامة</p>
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">نوع الضريبة</label>
                <select value={editOrg.taxType} onChange={e => setEditOrg({ ...editOrg, taxType: e.target.value as 'inclusive' | 'exclusive' })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop">
                  <option value="inclusive">شامل الضريبة</option>
                  <option value="exclusive">غير شامل الضريبة</option>
                </select>
                <p className="text-[9px] text-slate-400 mt-1">شامل = السعر يتضمن الضريبة | غير شامل = تضاف على السعر</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* E-Invoice Settings */}
      {activeSection === 'einvoice' && (
        <div className="space-y-6">
          <div className="p-8 rounded-[2rem] bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5 space-y-6">
            <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2"><Globe size={18} className="text-emerald-500" /> نظام الفوترة الإلكترونية (JoFotara)</h3>
            <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
              <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">نظام JoFotara هو نظام الفوترة الإلكترونية المعتمد في المملكة الأردنية الهاشمية</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">Client ID</label>
                <input value={editOrg.joFotaraClientId || ''} onChange={e => setEditOrg({ ...editOrg, joFotaraClientId: e.target.value })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop font-mono" placeholder="أدخل Client ID" />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">Secret Key</label>
                <input type="password" value={editOrg.joFotaraSecret || ''} onChange={e => setEditOrg({ ...editOrg, joFotaraSecret: e.target.value })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop font-mono" placeholder="••••••••" />
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-white/5 rounded-2xl">
              <input type="checkbox" checked={editOrg.eInvoiceEnabled} onChange={e => setEditOrg({ ...editOrg, eInvoiceEnabled: e.target.checked })} className="w-4 h-4 accent-loop" />
              <div>
                <p className="text-xs font-black text-slate-900 dark:text-white">تفعيل الفوترة الإلكترونية</p>
                <p className="text-[9px] text-slate-400">إرسال الفواتير تلقائياً لمنصة JoFotara بعد كل عملية</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Toast */}
      <AnimatePresence>
        {saved && (
          <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }} className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-emerald-500 text-white px-8 py-4 rounded-2xl font-black text-sm flex items-center gap-3 shadow-2xl z-50">
            <CheckCircle2 size={20} /> تم حفظ الإعدادات بنجاح
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SettingsView;
