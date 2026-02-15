import React, { useState, useMemo } from 'react';
import {
  BarChart3, TrendingUp, TrendingDown, Calendar,
  Download, Filter, DollarSign, ShoppingBag, Package, Users
} from 'lucide-react';
import { Transaction, Expense, Product, Organization } from '../types';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

interface Props {
  transactions: Transaction[];
  expenses: Expense[];
  products: Product[];
  organization: Organization;
}

type DateRange = '7d' | '30d' | '90d' | 'all';

const ReportsView: React.FC<Props> = ({ transactions, expenses, products, organization }) => {
  const [dateRange, setDateRange] = useState<DateRange>('30d');
  const [activeTab, setActiveTab] = useState<'sales' | 'products' | 'financial'>('sales');

  const filteredData = useMemo(() => {
    const now = new Date();
    let startDate = new Date(0);

    if (dateRange === '7d') { startDate = new Date(now); startDate.setDate(startDate.getDate() - 7); }
    if (dateRange === '30d') { startDate = new Date(now); startDate.setDate(startDate.getDate() - 30); }
    if (dateRange === '90d') { startDate = new Date(now); startDate.setDate(startDate.getDate() - 90); }

    const txs = transactions.filter(t => new Date(t.date) >= startDate);
    const exps = expenses.filter(e => new Date(e.date) >= startDate);

    return { txs, exps };
  }, [transactions, expenses, dateRange]);

  // FIXED: All calculations from REAL data
  const salesReport = useMemo(() => {
    const { txs } = filteredData;
    const sales = txs.filter(t => t.type === 'SALE');
    const refunds = txs.filter(t => t.type === 'REFUND');

    const totalSales = sales.reduce((s, t) => s + t.total, 0);
    const totalRefunds = refunds.reduce((s, t) => s + t.total, 0);
    const totalTax = sales.reduce((s, t) => s + t.tax, 0) - refunds.reduce((s, t) => s + t.tax, 0);
    const cashSales = sales.filter(t => t.paymentMethod === 'Cash').reduce((s, t) => s + t.total, 0);
    const cardSales = sales.filter(t => t.paymentMethod === 'Card').reduce((s, t) => s + t.total, 0);
    const avgTransaction = sales.length > 0 ? totalSales / sales.length : 0;

    // Daily breakdown
    const dailyMap = new Map<string, { sales: number; refunds: number; count: number }>();
    txs.forEach(t => {
      const day = new Date(t.date).toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' });
      const current = dailyMap.get(day) || { sales: 0, refunds: 0, count: 0 };
      if (t.type === 'SALE') {
        current.sales += t.total;
        current.count++;
      } else {
        current.refunds += t.total;
      }
      dailyMap.set(day, current);
    });

    const dailyData = Array.from(dailyMap.entries()).map(([name, data]) => ({
      name,
      مبيعات: Math.round(data.sales),
      مرتجعات: Math.round(data.refunds),
    }));

    // Payment method pie
    const paymentPie = [
      { name: 'نقدي', value: cashSales },
      { name: 'بطاقة', value: cardSales },
    ].filter(p => p.value > 0);

    return {
      totalSales,
      totalRefunds,
      netSales: totalSales - totalRefunds,
      totalTax,
      salesCount: sales.length,
      refundsCount: refunds.length,
      avgTransaction,
      cashSales,
      cardSales,
      dailyData,
      paymentPie,
    };
  }, [filteredData]);

  const productsReport = useMemo(() => {
    const { txs } = filteredData;
    const sales = txs.filter(t => t.type === 'SALE');

    // Product sales breakdown
    const productMap = new Map<string, { name: string; quantity: number; revenue: number }>();
    sales.forEach(t => {
      t.items.forEach(item => {
        const current = productMap.get(item.id) || { name: item.name, quantity: 0, revenue: 0 };
        current.quantity += item.quantity;
        current.revenue += item.quantity * item.price;
        productMap.set(item.id, current);
      });
    });

    const topProducts = Array.from(productMap.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);

    const categoryMap = new Map<string, number>();
    sales.forEach(t => {
      t.items.forEach(item => {
        const product = products.find(p => p.id === item.id);
        const category = product?.category || 'أخرى';
        categoryMap.set(category, (categoryMap.get(category) || 0) + item.quantity * item.price);
      });
    });

    const categoryData = Array.from(categoryMap.entries()).map(([name, value]) => ({
      name,
      value: Math.round(value),
    }));

    return { topProducts, categoryData };
  }, [filteredData, products]);

  const financialReport = useMemo(() => {
    const { txs, exps } = filteredData;
    const totalRevenue = txs.filter(t => t.type === 'SALE').reduce((s, t) => s + t.total, 0);
    const totalRefunds = txs.filter(t => t.type === 'REFUND').reduce((s, t) => s + t.total, 0);
    const totalExpenses = exps.reduce((s, e) => s + e.amount, 0);
    const netProfit = totalRevenue - totalRefunds - totalExpenses;

    const expenseByCategory = new Map<string, number>();
    exps.forEach(e => {
      expenseByCategory.set(e.category, (expenseByCategory.get(e.category) || 0) + e.amount);
    });

    const expensePie = Array.from(expenseByCategory.entries()).map(([name, value]) => ({
      name,
      value: Math.round(value),
    }));

    return { totalRevenue, totalRefunds, totalExpenses, netProfit, expensePie };
  }, [filteredData]);

  const COLORS = ['#6C63FF', '#f43f5e', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4'];

  const ranges: { key: DateRange; label: string }[] = [
    { key: '7d', label: '7 أيام' },
    { key: '30d', label: '30 يوم' },
    { key: '90d', label: '90 يوم' },
    { key: 'all', label: 'الكل' },
  ];

  const tabs = [
    { key: 'sales' as const, label: 'المبيعات', icon: ShoppingBag },
    { key: 'products' as const, label: 'المنتجات', icon: Package },
    { key: 'financial' as const, label: 'المالية', icon: DollarSign },
  ];

  return (
    <div className="h-full overflow-y-auto no-scrollbar p-6 lg:p-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white">التقارير والتحليلات</h1>
          <p className="text-xs font-bold text-slate-500 mt-1">تحليل شامل للأداء من البيانات الفعلية</p>
        </div>
        <div className="flex items-center gap-2">
          {ranges.map(r => (
            <button key={r.key} onClick={() => setDateRange(r.key)} className={`px-4 py-2 rounded-xl text-[10px] font-black transition-all ${dateRange === r.key ? 'bg-loop text-white shadow-lg' : 'bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-500'}`}>
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-white/5 pb-4">
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)} className={`px-6 py-3 rounded-xl text-xs font-black flex items-center gap-2 transition-all ${activeTab === tab.key ? 'bg-loop text-white shadow-lg' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5'}`}>
            <tab.icon size={16} /> {tab.label}
          </button>
        ))}
      </div>

      {/* Sales Tab */}
      {activeTab === 'sales' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
              <p className="text-2xl font-mono font-black text-emerald-500">{salesReport.netSales.toFixed(2)}</p>
              <p className="text-[10px] font-bold text-slate-400 mt-1">صافي المبيعات</p>
            </div>
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
              <p className="text-2xl font-mono font-black text-slate-900 dark:text-white">{salesReport.salesCount}</p>
              <p className="text-[10px] font-bold text-slate-400 mt-1">عدد العمليات</p>
            </div>
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
              <p className="text-2xl font-mono font-black text-amber-500">{salesReport.totalTax.toFixed(2)}</p>
              <p className="text-[10px] font-bold text-slate-400 mt-1">الضريبة المحصلة</p>
            </div>
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
              <p className="text-2xl font-mono font-black text-loop">{salesReport.avgTransaction.toFixed(2)}</p>
              <p className="text-[10px] font-bold text-slate-400 mt-1">متوسط الفاتورة</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 p-8 rounded-[2rem] bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
              <h3 className="font-black text-sm mb-6">المبيعات اليومية</h3>
              {salesReport.dailyData.length === 0 ? (
                <p className="text-center text-xs text-slate-400 py-16">لا توجد بيانات في هذه الفترة</p>
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={salesReport.dailyData}>
                    <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '1rem', border: 'none', fontSize: 11 }} />
                    <Bar dataKey="مبيعات" fill="#6C63FF" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="مرتجعات" fill="#f43f5e" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
            <div className="p-8 rounded-[2rem] bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
              <h3 className="font-black text-sm mb-6">طرق الدفع</h3>
              {salesReport.paymentPie.length === 0 ? (
                <p className="text-center text-xs text-slate-400 py-16">لا توجد بيانات</p>
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie data={salesReport.paymentPie} innerRadius={50} outerRadius={75} dataKey="value" paddingAngle={5}>
                        {salesReport.paymentPie.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: '1rem', border: 'none', fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex justify-center gap-4 mt-2">
                    {salesReport.paymentPie.map((p, i) => (
                      <div key={p.name} className="flex items-center gap-2 text-[10px] font-bold">
                        <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i] }} />
                        {p.name}: {p.value.toFixed(0)}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Products Tab */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-8 rounded-[2rem] bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
              <h3 className="font-black text-sm mb-6">أكثر المنتجات مبيعاً</h3>
              {productsReport.topProducts.length === 0 ? (
                <p className="text-center text-xs text-slate-400 py-16">لا توجد بيانات</p>
              ) : (
                <div className="space-y-3">
                  {productsReport.topProducts.map((p, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="text-xs font-mono font-black text-slate-300 w-6">{i + 1}</span>
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">{p.name}</span>
                          <span className="text-xs font-mono font-black text-loop">{p.revenue.toFixed(2)}</span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-white/5 rounded-full h-1.5">
                          <div className="bg-loop h-1.5 rounded-full" style={{ width: `${(p.revenue / (productsReport.topProducts[0]?.revenue || 1)) * 100}%` }} />
                        </div>
                        <span className="text-[9px] font-bold text-slate-400">{p.quantity} قطعة</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="p-8 rounded-[2rem] bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
              <h3 className="font-black text-sm mb-6">المبيعات حسب التصنيف</h3>
              {productsReport.categoryData.length === 0 ? (
                <p className="text-center text-xs text-slate-400 py-16">لا توجد بيانات</p>
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={productsReport.categoryData} innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={5}>
                        {productsReport.categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: '1rem', border: 'none', fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex flex-wrap justify-center gap-3 mt-4">
                    {productsReport.categoryData.map((c, i) => (
                      <div key={c.name} className="flex items-center gap-1 text-[10px] font-bold">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                        {c.name}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Financial Tab */}
      {activeTab === 'financial' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
              <p className="text-2xl font-mono font-black text-emerald-500">{financialReport.totalRevenue.toFixed(2)}</p>
              <p className="text-[10px] font-bold text-slate-400 mt-1">إجمالي الإيرادات</p>
            </div>
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
              <p className="text-2xl font-mono font-black text-rose-500">{financialReport.totalRefunds.toFixed(2)}</p>
              <p className="text-[10px] font-bold text-slate-400 mt-1">المرتجعات</p>
            </div>
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
              <p className="text-2xl font-mono font-black text-amber-500">{financialReport.totalExpenses.toFixed(2)}</p>
              <p className="text-[10px] font-bold text-slate-400 mt-1">المصروفات</p>
            </div>
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
              <p className={`text-2xl font-mono font-black ${financialReport.netProfit >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>{financialReport.netProfit.toFixed(2)}</p>
              <p className="text-[10px] font-bold text-slate-400 mt-1">صافي الربح</p>
            </div>
          </div>

          {financialReport.expensePie.length > 0 && (
            <div className="p-8 rounded-[2rem] bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
              <h3 className="font-black text-sm mb-6">المصروفات حسب التصنيف</h3>
              <div className="flex flex-col lg:flex-row items-center gap-8">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={financialReport.expensePie} innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={5}>
                      {financialReport.expensePie.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '1rem', border: 'none', fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2">
                  {financialReport.expensePie.map((c, i) => (
                    <div key={c.name} className="flex items-center gap-2 text-xs font-bold">
                      <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                      <span className="text-slate-500">{c.name}:</span>
                      <span className="font-mono">{c.value.toFixed(2)} {organization.currencySymbol}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ReportsView;
