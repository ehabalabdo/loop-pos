import React, { useState, useMemo } from 'react';
import {
  Clock, Play, Square, DollarSign, TrendingUp,
  Banknote, CreditCard, Calculator, X, AlertTriangle, CheckCircle2
} from 'lucide-react';
import { CashSession, Transaction, Organization } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  currentSession: CashSession | null;
  closedSessions: CashSession[];
  transactions: Transaction[];
  organization: Organization;
  onOpenSession: (openingBalance: number) => void;
  onCloseSession: () => void;
}

const CashSessionView: React.FC<Props> = ({ currentSession, closedSessions, transactions, organization, onOpenSession, onCloseSession }) => {
  const [openingBalance, setOpeningBalance] = useState(0);
  const [showConfirmClose, setShowConfirmClose] = useState(false);

  // FIXED: Calculate session stats from REAL transactions
  const sessionStats = useMemo(() => {
    if (!currentSession) return null;
    const sessionTxs = transactions.filter(t => {
      const txDate = new Date(t.date);
      const sessionStart = new Date(currentSession.startTime);
      return txDate >= sessionStart;
    });

    const sales = sessionTxs.filter(t => t.type === 'SALE');
    const refunds = sessionTxs.filter(t => t.type === 'REFUND');
    const cashSales = sales.filter(t => t.paymentMethod === 'Cash').reduce((s, t) => s + t.total, 0);
    const cardSales = sales.filter(t => t.paymentMethod === 'Card').reduce((s, t) => s + t.total, 0);
    const totalSales = sales.reduce((s, t) => s + t.total, 0);
    const totalRefunds = refunds.reduce((s, t) => s + t.total, 0);
    const totalTax = sales.reduce((s, t) => s + t.tax, 0) - refunds.reduce((s, t) => s + t.tax, 0);
    const cashRefunds = refunds.filter(t => t.paymentMethod === 'Cash').reduce((s, t) => s + t.total, 0);

    return {
      salesCount: sales.length,
      refundsCount: refunds.length,
      cashSales,
      cardSales,
      totalSales,
      totalRefunds,
      totalTax,
      expectedCash: currentSession.openingBalance + cashSales - cashRefunds,
      netRevenue: totalSales - totalRefunds,
    };
  }, [currentSession, transactions]);

  const handleOpen = () => {
    onOpenSession(openingBalance);
    setOpeningBalance(0);
  };

  const handleClose = () => {
    onCloseSession();
    setShowConfirmClose(false);
  };

  const formatTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('ar-SA', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <div className="h-full overflow-y-auto no-scrollbar p-6 lg:p-12 space-y-8">
      <div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">إدارة الورديات</h1>
        <p className="text-xs font-bold text-slate-500 mt-1">فتح وإغلاق الورديات ومتابعة الصندوق</p>
      </div>

      {/* Current Session Status */}
      {!currentSession ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-10 rounded-[3rem] bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5 text-center space-y-6">
          <div className="w-20 h-20 bg-loop/10 text-loop rounded-3xl flex items-center justify-center mx-auto">
            <Play size={32} />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white">لا توجد وردية مفتوحة</h2>
            <p className="text-xs text-slate-500 mt-1">أدخل الرصيد الافتتاحي لبدء وردية جديدة</p>
          </div>
          <div className="max-w-xs mx-auto">
            <label className="text-[10px] font-black text-slate-400 uppercase block mb-2">الرصيد الافتتاحي ({organization.currencySymbol})</label>
            <input type="number" step="0.01" value={openingBalance} onChange={e => setOpeningBalance(parseFloat(e.target.value) || 0)} className="w-full p-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl text-center text-2xl font-mono font-black outline-none focus:border-loop transition-colors" />
          </div>
          <button onClick={handleOpen} className="px-10 py-4 bg-loop text-white rounded-2xl font-black text-sm shadow-xl hover:shadow-2xl transition-all flex items-center gap-3 mx-auto">
            <Play size={20} /> فتح الوردية
          </button>
        </motion.div>
      ) : (
        <div className="space-y-6">
          {/* Active Session Header */}
          <div className="p-8 rounded-[3rem] bg-gradient-to-br from-loop to-indigo-600 text-white shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse" />
                <span className="text-xs font-black uppercase tracking-widest opacity-80">وردية نشطة</span>
              </div>
              <span className="text-xs font-mono opacity-60">منذ {formatTime(currentSession.startTime)}</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-white/10 rounded-2xl">
                <p className="text-[10px] font-bold opacity-60">الرصيد الافتتاحي</p>
                <p className="text-xl font-mono font-black">{currentSession.openingBalance.toFixed(2)}</p>
              </div>
              <div className="p-4 bg-white/10 rounded-2xl">
                <p className="text-[10px] font-bold opacity-60">إجمالي المبيعات</p>
                <p className="text-xl font-mono font-black">{sessionStats?.totalSales.toFixed(2) || '0.00'}</p>
              </div>
              <div className="p-4 bg-white/10 rounded-2xl">
                <p className="text-[10px] font-bold opacity-60">المرتجعات</p>
                <p className="text-xl font-mono font-black text-rose-300">{sessionStats?.totalRefunds.toFixed(2) || '0.00'}</p>
              </div>
              <div className="p-4 bg-white/10 rounded-2xl">
                <p className="text-[10px] font-bold opacity-60">النقد المتوقع</p>
                <p className="text-xl font-mono font-black text-emerald-300">{sessionStats?.expectedCash.toFixed(2) || '0.00'}</p>
              </div>
            </div>
          </div>

          {/* Session Details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center"><Banknote size={20} /></div>
              <div>
                <p className="text-lg font-mono font-black text-slate-900 dark:text-white">{sessionStats?.cashSales.toFixed(2) || '0.00'}</p>
                <p className="text-[10px] font-bold text-slate-400">مبيعات نقدية</p>
              </div>
            </div>
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center"><CreditCard size={20} /></div>
              <div>
                <p className="text-lg font-mono font-black text-slate-900 dark:text-white">{sessionStats?.cardSales.toFixed(2) || '0.00'}</p>
                <p className="text-[10px] font-bold text-slate-400">مبيعات بطاقة</p>
              </div>
            </div>
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center"><Calculator size={20} /></div>
              <div>
                <p className="text-lg font-mono font-black text-slate-900 dark:text-white">{sessionStats?.totalTax.toFixed(2) || '0.00'}</p>
                <p className="text-[10px] font-bold text-slate-400">الضريبة المحصلة</p>
              </div>
            </div>
          </div>

          {/* Close Session Button */}
          <button onClick={() => setShowConfirmClose(true)} className="w-full py-5 bg-rose-500 text-white rounded-2xl font-black text-sm flex items-center justify-center gap-3 shadow-lg hover:shadow-xl transition-all">
            <Square size={20} /> إغلاق الوردية
          </button>
        </div>
      )}

      {/* Closed Sessions History */}
      {closedSessions.length > 0 && (
        <div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white mb-4">سجل الورديات المغلقة</h2>
          <div className="space-y-3">
            {closedSessions.map((session, i) => (
              <div key={i} className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-emerald-500" />
                    <span className="text-xs font-black text-slate-900 dark:text-white">{formatDate(session.startTime)}</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">
                    {formatTime(session.startTime)} - {session.endTime ? formatTime(session.endTime) : '---'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-sm font-mono font-black text-slate-900 dark:text-white">{session.openingBalance.toFixed(2)}</p>
                    <p className="text-[9px] font-bold text-slate-400">افتتاحي</p>
                  </div>
                  <div>
                    <p className="text-sm font-mono font-black text-emerald-500">{session.totalSales.toFixed(2)}</p>
                    <p className="text-[9px] font-bold text-slate-400">مبيعات</p>
                  </div>
                  <div>
                    <p className="text-sm font-mono font-black text-slate-900 dark:text-white">{session.closingBalance.toFixed(2)}</p>
                    <p className="text-[9px] font-bold text-slate-400">إغلاق</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Close Confirmation Modal */}
      <AnimatePresence>
        {showConfirmClose && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowConfirmClose(false)} className="fixed inset-0 bg-black/80 backdrop-blur-xl" />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative w-full max-w-md bg-white dark:bg-slate-950 rounded-[3rem] shadow-2xl overflow-hidden border border-white/5 p-10 text-center">
              <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <AlertTriangle size={30} />
              </div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">إغلاق الوردية؟</h3>
              <p className="text-xs text-slate-500 mb-6">سيتم حفظ بيانات الوردية وإغلاق الصندوق. لن تتمكن من إجراء عمليات حتى فتح وردية جديدة.</p>
              {sessionStats && (
                <div className="p-4 bg-slate-50 dark:bg-white/5 rounded-2xl mb-6 text-right space-y-2 text-xs font-bold">
                  <div className="flex justify-between"><span className="text-slate-400">عدد العمليات</span><span>{sessionStats.salesCount + sessionStats.refundsCount}</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">صافي المبيعات</span><span className="text-emerald-500">{sessionStats.netRevenue.toFixed(2)}</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">النقد المتوقع</span><span className="font-mono">{sessionStats.expectedCash.toFixed(2)}</span></div>
                </div>
              )}
              <div className="flex gap-3">
                <button onClick={() => setShowConfirmClose(false)} className="flex-1 py-4 border border-slate-200 dark:border-white/10 rounded-2xl text-xs font-black text-slate-500">إلغاء</button>
                <button onClick={handleClose} className="flex-1 py-4 bg-rose-500 text-white rounded-2xl text-xs font-black shadow-lg">تأكيد الإغلاق</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CashSessionView;
