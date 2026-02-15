import React, { useState, useMemo } from 'react';
import {
  Users, Search, Star, Phone, Gift, TrendingUp,
  ShoppingBag, Calendar, ArrowUpRight, X, Edit3, Save, Plus
} from 'lucide-react';
import { Customer, Transaction, Organization } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  customers: Customer[];
  transactions: Transaction[];
  organization: Organization;
  onUpdateCustomers: (customers: Customer[]) => void;
}

const CRMView: React.FC<Props> = ({ customers, transactions, organization, onUpdateCustomers }) => {
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editCustomer, setEditCustomer] = useState<Customer | null>(null);

  const filteredCustomers = useMemo(() => {
    if (!search) return customers;
    const q = search.toLowerCase();
    return customers.filter(c => c.name.toLowerCase().includes(q) || c.phone.includes(q) || c.email?.toLowerCase().includes(q));
  }, [customers, search]);

  // FIXED: Calculate customer stats from REAL transactions
  const getCustomerStats = (customerId: string) => {
    const customerTxs = transactions.filter(t => t.customerId === customerId && t.type === 'SALE');
    const totalSpent = customerTxs.reduce((s, t) => s + t.total, 0);
    const lastVisit = customerTxs.length > 0 ? customerTxs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0].date : null;
    return { totalSpent, visitCount: customerTxs.length, lastVisit };
  };

  const totalStats = useMemo(() => ({
    totalCustomers: customers.length,
    totalPoints: customers.reduce((s, c) => s + c.points, 0),
    activeCustomers: customers.filter(c => {
      const stats = getCustomerStats(c.id);
      return stats.visitCount > 0;
    }).length,
  }), [customers, transactions]);

  const openNew = () => {
    setEditCustomer({
      id: crypto.randomUUID(),
      name: '',
      phone: '',
      email: '',
      points: 0,
      tier: 'Bronze',
      joinDate: new Date().toISOString(),
      totalSpent: 0,
    });
    setShowForm(true);
  };

  const openEdit = (c: Customer) => {
    setEditCustomer({ ...c });
    setShowForm(true);
  };

  const handleSave = () => {
    if (!editCustomer || !editCustomer.name || !editCustomer.phone) return;
    const existing = customers.find(c => c.id === editCustomer.id);
    if (existing) {
      onUpdateCustomers(customers.map(c => c.id === editCustomer.id ? editCustomer : c));
    } else {
      onUpdateCustomers([...customers, editCustomer]);
    }
    setShowForm(false);
    setEditCustomer(null);
  };

  const tierColors: Record<string, string> = {
    Bronze: 'bg-orange-500/10 text-orange-500',
    Silver: 'bg-slate-400/10 text-slate-400',
    Gold: 'bg-amber-500/10 text-amber-500',
    Platinum: 'bg-violet-500/10 text-violet-500',
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-6 lg:px-12 py-6 border-b border-slate-200 dark:border-white/5 bg-white/40 dark:bg-black/20 backdrop-blur-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">إدارة العملاء (CRM)</h1>
            <p className="text-[10px] font-bold text-slate-500 mt-1">
              {totalStats.totalCustomers} عميل • {totalStats.totalPoints} نقطة مجمعة • {totalStats.activeCustomers} نشط
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative flex-1 lg:w-64">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input value={search} onChange={e => setSearch(e.target.value)} className="w-full pr-9 pl-4 py-2.5 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-xs font-bold outline-none focus:border-loop" placeholder="بحث بالاسم أو الهاتف..." />
            </div>
            <button onClick={openNew} className="px-5 py-2.5 bg-loop text-white rounded-xl text-xs font-black flex items-center gap-2 shadow-lg">
              <Plus size={16} /> عميل جديد
            </button>
          </div>
        </div>
      </div>

      {/* Customer List + Detail */}
      <div className="flex-1 flex overflow-hidden">
        <div className={`flex-1 overflow-y-auto no-scrollbar p-6 lg:p-12 space-y-3 ${selectedCustomer ? 'hidden lg:block' : 'block'}`}>
          {filteredCustomers.length === 0 ? (
            <div className="text-center py-20 opacity-30">
              <Users size={48} className="mx-auto mb-4" />
              <p className="text-xs font-black uppercase tracking-widest">لا يوجد عملاء</p>
            </div>
          ) : (
            filteredCustomers.map(c => {
              const stats = getCustomerStats(c.id);
              return (
                <div key={c.id} onClick={() => setSelectedCustomer(c)} className={`p-5 rounded-2xl bg-white dark:bg-white/[0.03] border transition-all cursor-pointer group ${selectedCustomer?.id === c.id ? 'border-loop shadow-lg' : 'border-slate-100 dark:border-white/5 hover:border-loop/30'}`}>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-loop/10 text-loop flex items-center justify-center font-black text-lg">{c.name.charAt(0)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-black text-slate-900 dark:text-white truncate">{c.name}</p>
                        <span className={`px-2 py-0.5 rounded-md text-[8px] font-black ${tierColors[c.tier]}`}>{c.tier}</span>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-[10px] font-bold text-slate-400">
                        <span className="flex items-center gap-1"><Phone size={10} /> {c.phone}</span>
                        <span className="flex items-center gap-1"><Star size={10} className="text-amber-500" /> {c.points} نقطة</span>
                      </div>
                    </div>
                    <div className="hidden md:block text-left">
                      <p className="text-sm font-mono font-black text-slate-900 dark:text-white">{stats.totalSpent.toFixed(2)}</p>
                      <p className="text-[9px] font-bold text-slate-400">{stats.visitCount} زيارة</p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Customer Detail Panel */}
        {selectedCustomer && (
          <div className="w-full lg:w-[400px] border-r border-slate-100 dark:border-white/5 bg-slate-50 dark:bg-black/40 flex flex-col">
            <div className="p-6 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
              <button onClick={() => setSelectedCustomer(null)} className="lg:hidden text-loop text-xs font-black">العودة</button>
              <button onClick={() => openEdit(selectedCustomer)} className="p-2 text-slate-400 hover:text-loop transition-colors"><Edit3 size={16} /></button>
            </div>
            <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-6">
              <div className="text-center">
                <div className="w-20 h-20 rounded-full bg-loop/10 text-loop flex items-center justify-center font-black text-3xl mx-auto mb-3">{selectedCustomer.name.charAt(0)}</div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">{selectedCustomer.name}</h3>
                <span className={`inline-block px-3 py-1 rounded-lg text-[9px] font-black mt-1 ${tierColors[selectedCustomer.tier]}`}>{selectedCustomer.tier}</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {(() => {
                  const stats = getCustomerStats(selectedCustomer.id);
                  return (
                    <>
                      <div className="p-4 rounded-2xl bg-white dark:bg-white/5 text-center">
                        <p className="text-lg font-mono font-black text-loop">{selectedCustomer.points}</p>
                        <p className="text-[9px] font-bold text-slate-400">النقاط</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-white dark:bg-white/5 text-center">
                        <p className="text-lg font-mono font-black text-slate-900 dark:text-white">{stats.visitCount}</p>
                        <p className="text-[9px] font-bold text-slate-400">الزيارات</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-white dark:bg-white/5 text-center col-span-2">
                        <p className="text-lg font-mono font-black text-emerald-500">{stats.totalSpent.toFixed(2)} {organization.currencySymbol}</p>
                        <p className="text-[9px] font-bold text-slate-400">إجمالي المشتريات</p>
                      </div>
                    </>
                  );
                })()}
              </div>

              <div className="space-y-2">
                <p className="text-[10px] font-black text-slate-400 uppercase">معلومات التواصل</p>
                <div className="p-3 bg-white dark:bg-white/5 rounded-xl text-xs font-bold"><Phone size={12} className="inline ml-2 text-slate-400" /> {selectedCustomer.phone}</div>
                {selectedCustomer.email && <div className="p-3 bg-white dark:bg-white/5 rounded-xl text-xs font-bold">📧 {selectedCustomer.email}</div>}
                <div className="p-3 bg-white dark:bg-white/5 rounded-xl text-xs font-bold"><Calendar size={12} className="inline ml-2 text-slate-400" /> عضو منذ {new Date(selectedCustomer.joinDate).toLocaleDateString('ar-SA')}</div>
              </div>

              {/* Recent transactions for this customer */}
              <div className="space-y-2">
                <p className="text-[10px] font-black text-slate-400 uppercase">آخر العمليات</p>
                {transactions.filter(t => t.customerId === selectedCustomer.id).slice(0, 5).map(tx => (
                  <div key={tx.id} className="p-3 bg-white dark:bg-white/5 rounded-xl flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold text-slate-900 dark:text-white">{tx.type === 'SALE' ? 'شراء' : 'إرجاع'}</p>
                      <p className="text-[9px] text-slate-400">{new Date(tx.date).toLocaleDateString('ar-SA')}</p>
                    </div>
                    <span className={`text-xs font-mono font-black ${tx.type === 'SALE' ? 'text-emerald-500' : 'text-rose-500'}`}>{tx.total.toFixed(2)}</span>
                  </div>
                ))}
                {transactions.filter(t => t.customerId === selectedCustomer.id).length === 0 && (
                  <p className="text-center text-[10px] text-slate-400 py-4">لا توجد عمليات</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Customer Modal */}
      <AnimatePresence>
        {showForm && editCustomer && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowForm(false)} className="fixed inset-0 bg-black/80 backdrop-blur-xl" />
            <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="relative w-full max-w-md bg-white dark:bg-slate-950 rounded-[3rem] shadow-2xl overflow-hidden border border-white/5">
              <div className="p-8 border-b border-slate-100 dark:border-white/5 flex justify-between items-center">
                <h3 className="text-xl font-black">{customers.find(c => c.id === editCustomer.id) ? 'تعديل العميل' : 'عميل جديد'}</h3>
                <button onClick={() => setShowForm(false)}><X size={20} /></button>
              </div>
              <div className="p-8 space-y-4">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">الاسم *</label>
                  <input value={editCustomer.name} onChange={e => setEditCustomer({ ...editCustomer, name: e.target.value })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">الهاتف *</label>
                  <input value={editCustomer.phone} onChange={e => setEditCustomer({ ...editCustomer, phone: e.target.value })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">البريد الإلكتروني</label>
                  <input value={editCustomer.email || ''} onChange={e => setEditCustomer({ ...editCustomer, email: e.target.value })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">الفئة</label>
                  <select value={editCustomer.tier} onChange={e => setEditCustomer({ ...editCustomer, tier: e.target.value as Customer['tier'] })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop">
                    <option value="Bronze">برونزي</option>
                    <option value="Silver">فضي</option>
                    <option value="Gold">ذهبي</option>
                    <option value="Platinum">بلاتيني</option>
                  </select>
                </div>
              </div>
              <div className="p-8 border-t border-slate-100 dark:border-white/5">
                <button onClick={handleSave} className="w-full py-4 bg-loop text-white rounded-2xl font-black text-xs flex items-center justify-center gap-2 shadow-lg">
                  <Save size={18} /> حفظ
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CRMView;
