import React, { useMemo } from 'react';
import {
  TrendingUp, TrendingDown, ShoppingBag, Users, Package,
  ArrowUpRight, AlertTriangle, DollarSign, BarChart3, Clock
} from 'lucide-react';
import { Transaction, Product, Customer, Expense, Organization } from '../types';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { motion } from 'framer-motion';

interface Props {
  transactions: Transaction[];
  products: Product[];
  customers: Customer[];
  expenses: Expense[];
  organization: Organization;
}

const DashboardView: React.FC<Props> = ({ transactions, products, customers, expenses, organization }) => {
  // FIXED: Calculate from REAL transaction data instead of hardcoded values
  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayTxs = transactions.filter(t => new Date(t.date) >= today);
    const sales = todayTxs.filter(t => t.type === 'SALE');
    const refunds = todayTxs.filter(t => t.type === 'REFUND');

    const todayRevenue = sales.reduce((s, t) => s + t.total, 0) - refunds.reduce((s, t) => s + t.total, 0);
    const todayTax = sales.reduce((s, t) => s + t.tax, 0) - refunds.reduce((s, t) => s + t.tax, 0);
    const allSalesRevenue = transactions.filter(t => t.type === 'SALE').reduce((s, t) => s + t.total, 0);
    const allRefundsTotal = transactions.filter(t => t.type === 'REFUND').reduce((s, t) => s + t.total, 0);
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const lowStock = products.filter(p => p.stock <= p.minStock && !p.isArchived);

    // Build last 7 days chart data
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      d.setHours(0, 0, 0, 0);
      const nextDay = new Date(d);
      nextDay.setDate(nextDay.getDate() + 1);

      const dayTxs = transactions.filter(t => {
        const td = new Date(t.date);
        return td >= d && td < nextDay;
      });
      const daySales = dayTxs.filter(t => t.type === 'SALE').reduce((s, t) => s + t.total, 0);
      const dayRefunds = dayTxs.filter(t => t.type === 'REFUND').reduce((s, t) => s + t.total, 0);
      return {
        name: d.toLocaleDateString('ar-SA', { weekday: 'short' }),
        مبيعات: Math.round(daySales),
        مرتجعات: Math.round(dayRefunds),
      };
    });

    return {
      todayRevenue,
      todayTax,
      todaySalesCount: sales.length,
      todayRefundsCount: refunds.length,
      allSalesRevenue,
      allRefundsTotal,
      totalExpenses,
      netProfit: allSalesRevenue - allRefundsTotal - totalExpenses,
      lowStock,
      chartData: last7Days,
      totalCustomers: customers.length,
      totalProducts: products.filter(p => !p.isArchived).length,
    };
  }, [transactions, products, customers, expenses]);

  const cards = [
    { label: 'إيرادات اليوم', value: stats.todayRevenue, icon: DollarSign, color: 'emerald', suffix: organization.currencySymbol },
    { label: 'مبيعات اليوم', value: stats.todaySalesCount, icon: ShoppingBag, color: 'blue', suffix: 'عملية' },
    { label: 'ضريبة اليوم', value: stats.todayTax, icon: TrendingUp, color: 'amber', suffix: organization.currencySymbol },
    { label: 'مرتجعات اليوم', value: stats.todayRefundsCount, icon: TrendingDown, color: 'rose', suffix: 'عملية' },
    { label: 'إجمالي الإيرادات', value: stats.allSalesRevenue - stats.allRefundsTotal, icon: BarChart3, color: 'loop', suffix: organization.currencySymbol },
    { label: 'صافي الربح', value: stats.netProfit, icon: ArrowUpRight, color: 'violet', suffix: organization.currencySymbol },
    { label: 'العملاء', value: stats.totalCustomers, icon: Users, color: 'cyan', suffix: 'عميل' },
    { label: 'المنتجات النشطة', value: stats.totalProducts, icon: Package, color: 'indigo', suffix: 'منتج' },
  ];

  const colorMap: Record<string, string> = {
    emerald: 'bg-emerald-500/10 text-emerald-500',
    blue: 'bg-blue-500/10 text-blue-500',
    amber: 'bg-amber-500/10 text-amber-500',
    rose: 'bg-rose-500/10 text-rose-500',
    loop: 'bg-loop/10 text-loop',
    violet: 'bg-violet-500/10 text-violet-500',
    cyan: 'bg-cyan-500/10 text-cyan-500',
    indigo: 'bg-indigo-500/10 text-indigo-500',
  };

  return (
    <div className="p-6 lg:p-12 overflow-y-auto h-full no-scrollbar space-y-8">
      <div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">لوحة التحكم</h1>
        <p className="text-xs font-bold text-slate-500 mt-1">نظرة عامة على أداء النظام</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((card, i) => (
          <motion.div key={card.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="p-6 rounded-[2rem] bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5 group">
            <div className={`w-10 h-10 rounded-xl ${colorMap[card.color]} flex items-center justify-center mb-4`}>
              <card.icon size={18} />
            </div>
            <p className="text-2xl font-mono font-black text-slate-900 dark:text-white">
              {typeof card.value === 'number' && card.suffix === organization.currencySymbol
                ? card.value.toFixed(2)
                : card.value}
            </p>
            <div className="flex items-center justify-between mt-2">
              <span className="text-[10px] font-bold text-slate-400">{card.label}</span>
              <span className="text-[9px] font-bold text-slate-300">{card.suffix}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Chart + Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-8 rounded-[2rem] bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
          <h3 className="font-black text-sm mb-6 text-slate-900 dark:text-white">مبيعات آخر 7 أيام</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={stats.chartData}>
              <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis fontSize={10} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: '1rem', border: 'none', fontSize: 11, fontWeight: 700 }} />
              <Bar dataKey="مبيعات" fill="#6C63FF" radius={[8, 8, 0, 0]} />
              <Bar dataKey="مرتجعات" fill="#f43f5e" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="p-8 rounded-[2rem] bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
          <div className="flex items-center gap-2 mb-6">
            <AlertTriangle size={18} className="text-amber-500" />
            <h3 className="font-black text-sm text-slate-900 dark:text-white">تنبيهات المخزون</h3>
          </div>
          {stats.lowStock.length === 0 ? (
            <div className="text-center py-10 opacity-30">
              <Package size={32} className="mx-auto mb-2" />
              <p className="text-[10px] font-black uppercase tracking-widest">المخزون سليم</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[220px] overflow-y-auto no-scrollbar">
              {stats.lowStock.map(p => (
                <div key={p.id} className="flex items-center gap-3 p-3 rounded-xl bg-amber-500/5 border border-amber-500/10">
                  <img src={p.image} className="w-8 h-8 rounded-lg object-cover" alt="" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-bold truncate text-slate-900 dark:text-white">{p.name}</p>
                    <p className="text-[9px] font-bold text-amber-500">متبقي: {p.stock} / أدنى: {p.minStock}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="p-8 rounded-[2rem] bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
        <div className="flex items-center gap-2 mb-6">
          <Clock size={18} className="text-slate-400" />
          <h3 className="font-black text-sm text-slate-900 dark:text-white">آخر العمليات</h3>
        </div>
        {transactions.length === 0 ? (
          <p className="text-center text-xs text-slate-400 py-8">لا توجد عمليات بعد</p>
        ) : (
          <div className="space-y-2">
            {transactions.slice(0, 8).map(tx => (
              <div key={tx.id} className="flex items-center justify-between p-4 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${tx.type === 'SALE' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                    {tx.type === 'SALE' ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-slate-900 dark:text-white">{tx.type === 'SALE' ? 'بيع' : 'إرجاع'} - {tx.items.length} أصناف</p>
                    <p className="text-[9px] text-slate-400">{new Date(tx.date).toLocaleString('ar-SA')}</p>
                  </div>
                </div>
                <span className={`font-mono font-black text-sm ${tx.type === 'SALE' ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {tx.type === 'REFUND' ? '-' : '+'}{tx.total.toFixed(2)} {organization.currencySymbol}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardView;
