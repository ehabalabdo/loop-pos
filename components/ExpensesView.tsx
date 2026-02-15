import React, { useState, useMemo } from 'react';
import {
  Receipt, Plus, Search, Calendar, Tag,
  Trash2, Edit3, X, Save, DollarSign, TrendingDown, Filter
} from 'lucide-react';
import { Expense, Organization } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  expenses: Expense[];
  organization: Organization;
  onUpdateExpenses: (expenses: Expense[]) => void;
}

const EXPENSE_CATEGORIES = ['إيجار', 'رواتب', 'مشتريات', 'كهرباء وماء', 'إنترنت', 'صيانة', 'تسويق', 'نقل', 'أخرى'];

const ExpensesView: React.FC<Props> = ({ expenses, organization, onUpdateExpenses }) => {
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);
  const [editExpense, setEditExpense] = useState<Expense | null>(null);

  const filteredExpenses = useMemo(() => {
    let list = expenses;
    if (filterCategory !== 'all') list = list.filter(e => e.category === filterCategory);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(e => e.description.toLowerCase().includes(q) || e.category.toLowerCase().includes(q));
    }
    return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [expenses, search, filterCategory]);

  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    return {
      total: expenses.reduce((s, e) => s + e.amount, 0),
      thisMonth: expenses.filter(e => new Date(e.date) >= thisMonth).reduce((s, e) => s + e.amount, 0),
      today: expenses.filter(e => new Date(e.date) >= today).reduce((s, e) => s + e.amount, 0),
      count: expenses.length,
    };
  }, [expenses]);

  const openNew = () => {
    setEditExpense({
      id: crypto.randomUUID(),
      description: '',
      amount: 0,
      category: 'أخرى',
      date: new Date().toISOString(),
      approvedBy: '',
    });
    setShowForm(true);
  };

  const openEdit = (e: Expense) => {
    setEditExpense({ ...e });
    setShowForm(true);
  };

  const handleSave = () => {
    if (!editExpense || !editExpense.description || editExpense.amount <= 0) return;
    const existing = expenses.find(e => e.id === editExpense.id);
    if (existing) {
      onUpdateExpenses(expenses.map(e => e.id === editExpense.id ? editExpense : e));
    } else {
      onUpdateExpenses([...expenses, editExpense]);
    }
    setShowForm(false);
    setEditExpense(null);
  };

  const handleDelete = (id: string) => {
    onUpdateExpenses(expenses.filter(e => e.id !== id));
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-6 lg:px-12 py-6 border-b border-slate-200 dark:border-white/5 bg-white/40 dark:bg-black/20 backdrop-blur-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">إدارة المصروفات</h1>
            <p className="text-[10px] font-bold text-slate-500 mt-1">
              الإجمالي: {stats.total.toFixed(2)} {organization.currencySymbol} • هذا الشهر: {stats.thisMonth.toFixed(2)}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative flex-1 lg:w-64">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input value={search} onChange={e => setSearch(e.target.value)} className="w-full pr-9 pl-4 py-2.5 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-xs font-bold outline-none focus:border-loop" placeholder="بحث..." />
            </div>
            <button onClick={openNew} className="px-5 py-2.5 bg-loop text-white rounded-xl text-xs font-black flex items-center gap-2 shadow-lg">
              <Plus size={16} /> مصروف جديد
            </button>
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex gap-2 mt-4 overflow-x-auto no-scrollbar">
          <button onClick={() => setFilterCategory('all')} className={`px-4 py-2 rounded-xl text-[10px] font-black whitespace-nowrap transition-all ${filterCategory === 'all' ? 'bg-loop text-white' : 'bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-500'}`}>
            الكل ({expenses.length})
          </button>
          {EXPENSE_CATEGORIES.map(cat => {
            const count = expenses.filter(e => e.category === cat).length;
            if (count === 0) return null;
            return (
              <button key={cat} onClick={() => setFilterCategory(cat)} className={`px-4 py-2 rounded-xl text-[10px] font-black whitespace-nowrap transition-all ${filterCategory === cat ? 'bg-loop text-white' : 'bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-500'}`}>
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Stats */}
      <div className="px-6 lg:px-12 py-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
            <p className="text-lg font-mono font-black text-rose-500">{stats.today.toFixed(2)}</p>
            <p className="text-[9px] font-bold text-slate-400">مصروفات اليوم</p>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
            <p className="text-lg font-mono font-black text-amber-500">{stats.thisMonth.toFixed(2)}</p>
            <p className="text-[9px] font-bold text-slate-400">هذا الشهر</p>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
            <p className="text-lg font-mono font-black text-slate-900 dark:text-white">{stats.total.toFixed(2)}</p>
            <p className="text-[9px] font-bold text-slate-400">الإجمالي الكلي</p>
          </div>
        </div>
      </div>

      {/* Expenses List */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-6 lg:px-12 pb-6 space-y-3">
        {filteredExpenses.length === 0 ? (
          <div className="text-center py-20 opacity-30">
            <Receipt size={48} className="mx-auto mb-4" />
            <p className="text-xs font-black uppercase tracking-widest">لا توجد مصروفات</p>
          </div>
        ) : (
          filteredExpenses.map(e => (
            <div key={e.id} className="p-5 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center flex-shrink-0">
                <TrendingDown size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{e.description}</p>
                <div className="flex items-center gap-3 mt-1 text-[10px] font-bold text-slate-400">
                  <span className="flex items-center gap-1"><Tag size={10} /> {e.category}</span>
                  <span className="flex items-center gap-1"><Calendar size={10} /> {new Date(e.date).toLocaleDateString('ar-SA')}</span>
                </div>
              </div>
              <p className="text-lg font-mono font-black text-rose-500">{e.amount.toFixed(2)}</p>
              <div className="flex items-center gap-1">
                <button onClick={() => openEdit(e)} className="p-2 text-slate-400 hover:text-loop transition-colors"><Edit3 size={14} /></button>
                <button onClick={() => handleDelete(e.id)} className="p-2 text-slate-400 hover:text-rose-500 transition-colors"><Trash2 size={14} /></button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showForm && editExpense && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowForm(false)} className="fixed inset-0 bg-black/80 backdrop-blur-xl" />
            <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="relative w-full max-w-md bg-white dark:bg-slate-950 rounded-[3rem] shadow-2xl overflow-hidden border border-white/5">
              <div className="p-8 border-b border-slate-100 dark:border-white/5 flex justify-between items-center">
                <h3 className="text-xl font-black">{expenses.find(e => e.id === editExpense.id) ? 'تعديل المصروف' : 'مصروف جديد'}</h3>
                <button onClick={() => setShowForm(false)}><X size={20} /></button>
              </div>
              <div className="p-8 space-y-4">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">الوصف *</label>
                  <input value={editExpense.description} onChange={e => setEditExpense({ ...editExpense, description: e.target.value })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop" placeholder="مثال: فاتورة كهرباء" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">المبلغ *</label>
                  <input type="number" step="0.01" value={editExpense.amount} onChange={e => setEditExpense({ ...editExpense, amount: parseFloat(e.target.value) || 0 })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop font-mono" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">التصنيف</label>
                  <select value={editExpense.category} onChange={e => setEditExpense({ ...editExpense, category: e.target.value })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop">
                    {EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">التاريخ</label>
                  <input type="date" value={editExpense.date.split('T')[0]} onChange={e => setEditExpense({ ...editExpense, date: new Date(e.target.value).toISOString() })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop" />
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

export default ExpensesView;
