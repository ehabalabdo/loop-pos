import React, { useState, useMemo } from 'react';
import {
  Search, Plus, Minus, Banknote,
  CheckCircle2, Trash2, History, X,
  Lock, ShoppingCart, User, Printer, ArrowRight, RotateCcw,
  Globe, Code, ShieldCheck, RefreshCw, UserPlus, Phone
} from 'lucide-react';
import { Product, CartItem, Organization, Transaction, CashSession, Customer, PaymentMethod, EInvoiceStatus } from '../types';
import { calculateCartTotals } from '../constants';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  products: Product[];
  transactions: Transaction[];
  customers: Customer[];
  organization: Organization;
  currentSession: CashSession | null;
  onCompleteTransaction: (cart: CartItem[], total: number, paymentMethod: PaymentMethod, type: 'SALE' | 'REFUND', parentTransactionId?: string, customerId?: string) => void;
}

const POSView: React.FC<Props> = ({ products, transactions, organization, onCompleteTransaction, currentSession, customers }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState('');
  const [success, setSuccess] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showCustomerPicker, setShowCustomerPicker] = useState(false);
  const [showXml, setShowXml] = useState(false);
  const [showMobileCart, setShowMobileCart] = useState(false);

  const displayProducts = useMemo(() => {
    return products.filter(p => !p.isArchived && p.status === 'Active' && (
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode.includes(search)
    ));
  }, [products, search]);

  // FIXED: Proper tax calculation using each item's rate
  const cartTotals = useMemo(() => calculateCartTotals(cart), [cart]);

  // FIXED: Stock validation - check available stock before adding
  const addToCart = (p: Product) => {
    if (!currentSession || p.stock <= 0) return;
    setCart(prev => {
      const exist = prev.find(i => i.id === p.id);
      if (exist) {
        // FIXED: Check if we exceeded available stock
        if (exist.quantity >= p.stock) return prev;
        return prev.map(i => i.id === p.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...p, quantity: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.quantity + delta;
        // FIXED: Prevent exceeding stock
        const product = products.find(p => p.id === id);
        if (product && newQty > product.stock) return item;
        return { ...item, quantity: Math.max(0, newQty) };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const handlePay = (method: PaymentMethod) => {
    if (cart.length === 0 || !currentSession) return;
    onCompleteTransaction(cart, cartTotals.total, method, 'SALE', undefined, selectedCustomer?.id);
    setSuccess(true);
    setTimeout(() => {
      setCart([]);
      setSelectedCustomer(null);
      setSuccess(false);
      setShowMobileCart(false);
    }, 1000);
  };

  // FIXED: Prevent double refund
  const handleRefund = (tx: Transaction) => {
    if (!currentSession || tx.type === 'REFUND' || tx.isRefunded) return;
    onCompleteTransaction(tx.items, tx.total, tx.paymentMethod, 'REFUND', tx.id, tx.customerId);
    setShowHistory(false);
    setSelectedTx(null);
  };

  return (
    <div className="flex flex-col lg:flex-row h-full w-full overflow-hidden relative">
      {/* Products Grid */}
      <div className="flex-1 flex flex-col overflow-hidden bg-slate-50 dark:bg-transparent">
        <div className="h-16 lg:h-20 px-4 lg:px-10 flex items-center justify-between border-b border-slate-200 dark:border-white/5 bg-white/40 dark:bg-black/20 backdrop-blur-md">
          <div className="relative flex-1 lg:max-w-xs">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input value={search} onChange={e => setSearch(e.target.value)} className="w-full pr-10 py-2 bg-transparent text-sm font-semibold outline-none text-slate-900 dark:text-white placeholder:text-slate-500" placeholder="بحث سريع..." />
          </div>
          <div className="flex gap-2">
            {/* FIXED: Mobile cart button */}
            <button onClick={() => setShowMobileCart(true)} className="lg:hidden relative p-2 bg-loop text-white rounded-full">
              <ShoppingCart size={18} />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[9px] font-black rounded-full flex items-center justify-center">{cart.length}</span>
              )}
            </button>
            <button onClick={() => setShowCustomerPicker(true)} className={`p-2 lg:px-6 lg:py-3 bg-white dark:bg-white/5 border rounded-full text-[10px] font-black flex items-center gap-2 transition-all ${selectedCustomer ? 'border-loop text-loop ring-4 ring-loop/5' : 'border-slate-200 dark:border-white/10 text-slate-500 dark:text-white'}`}>
              <User size={18} />
              <span className="hidden lg:inline">{selectedCustomer ? selectedCustomer.name : 'اختيار عميل'}</span>
            </button>
            <button onClick={() => setShowHistory(true)} className="p-2 lg:px-6 lg:py-3 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-full text-[10px] font-bold flex items-center gap-2 group text-slate-900 dark:text-white hover:bg-loop transition-colors hover:text-white shadow-sm">
              <History size={18} /> <span className="hidden lg:inline">سجل الفواتير</span>
            </button>
          </div>
        </div>

        <div className="flex-1 p-4 lg:p-12 overflow-y-auto no-scrollbar">
          {!currentSession && (
            <div className="h-full flex flex-col items-center justify-center space-y-4">
              <div className="w-20 h-20 bg-rose-500/10 text-rose-500 rounded-3xl flex items-center justify-center animate-pulse"><Lock size={32} /></div>
              <p className="font-bold text-lg text-slate-500">النظام مغلق - افتح وردية للبدء</p>
            </div>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-6 gap-4 lg:gap-6">
            {currentSession && displayProducts.map((p) => (
              <div key={p.id} onClick={() => addToCart(p)} className={`relative group cursor-pointer ${p.stock <= 0 ? 'opacity-40 pointer-events-none' : ''}`}>
                <div className="aspect-square rounded-3xl overflow-hidden mb-3 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 shadow-sm">
                  <img src={p.image} className="w-full h-full object-cover transition-transform group-hover:scale-105" alt={p.name} />
                  {p.stock <= p.minStock && p.stock > 0 && <span className="absolute top-2 left-2 bg-rose-500 text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase">مخزون منخفض</span>}
                  {p.stock <= 0 && <span className="absolute top-2 left-2 bg-slate-900 text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase">نفد</span>}
                </div>
                <p className="font-black text-[12px] truncate px-1 text-slate-900 dark:text-white">{p.name}</p>
                <p className="text-xs font-bold text-loop mt-0.5 px-1">{p.price.toFixed(2)} {organization.currencySymbol}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Desktop Cart Sidebar */}
      <div className="hidden lg:flex w-[380px] border-l border-slate-200 dark:border-white/5 bg-white dark:bg-slate-950/60 backdrop-blur-2xl flex-col">
        <CartContent
          cart={cart}
          cartTotals={cartTotals}
          selectedCustomer={selectedCustomer}
          organization={organization}
          currentSession={currentSession}
          onUpdateQty={updateQty}
          onClearCart={() => setCart([])}
          onPay={handlePay}
        />
      </div>

      {/* FIXED: Mobile Cart Modal */}
      <AnimatePresence>
        {showMobileCart && (
          <div className="fixed inset-0 z-[9999] lg:hidden flex flex-col">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowMobileCart(false)} className="fixed inset-0 bg-black/80 backdrop-blur-xl" />
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25 }} className="relative mt-auto w-full max-h-[85vh] bg-white dark:bg-slate-950 rounded-t-[3rem] shadow-2xl flex flex-col overflow-hidden border-t border-white/5">
              <div className="p-4 border-b border-slate-200 dark:border-white/5 flex items-center justify-between">
                <span className="font-black text-sm">السلة ({cart.length})</span>
                <button onClick={() => setShowMobileCart(false)} className="p-2"><X size={20} /></button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <CartContent
                  cart={cart}
                  cartTotals={cartTotals}
                  selectedCustomer={selectedCustomer}
                  organization={organization}
                  currentSession={currentSession}
                  onUpdateQty={updateQty}
                  onClearCart={() => setCart([])}
                  onPay={handlePay}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Customer Picker Modal */}
      <AnimatePresence>
        {showCustomerPicker && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowCustomerPicker(false)} className="fixed inset-0 bg-black/80 backdrop-blur-xl" />
            <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="relative w-full max-w-lg bg-white dark:bg-slate-950 rounded-[3rem] shadow-2xl overflow-hidden border border-white/5">
              <div className="p-8 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
                <h3 className="text-2xl font-black">اختيار عميل</h3>
                <button onClick={() => setShowCustomerPicker(false)} className="p-2"><X size={20} /></button>
              </div>
              <div className="p-8 space-y-4 max-h-[60vh] overflow-y-auto no-scrollbar">
                {selectedCustomer && (
                  <button onClick={() => { setSelectedCustomer(null); setShowCustomerPicker(false); }} className="w-full p-4 rounded-2xl border border-rose-500/30 text-rose-500 text-[11px] font-black text-center hover:bg-rose-500/5 transition-all">
                    إزالة العميل المحدد
                  </button>
                )}
                {customers.map(c => (
                  <div key={c.id} onClick={() => { setSelectedCustomer(c); setShowCustomerPicker(false); }} className={`p-6 rounded-[2rem] border transition-all cursor-pointer flex items-center justify-between group ${selectedCustomer?.id === c.id ? 'bg-loop border-loop text-white' : 'bg-slate-50 dark:bg-white/5 border-slate-100 dark:border-white/5'}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center font-black ${selectedCustomer?.id === c.id ? 'bg-white/20' : 'bg-loop/10 text-loop'}`}>{c.name.charAt(0)}</div>
                      <div>
                        <p className="font-black text-sm">{c.name}</p>
                        <p className={`text-[10px] flex items-center gap-1 ${selectedCustomer?.id === c.id ? 'text-white/70' : 'text-slate-500'}`}><Phone size={10} /> {c.phone} — {c.points} نقطة</p>
                      </div>
                    </div>
                    <ArrowRight size={18} className={selectedCustomer?.id === c.id ? 'text-white' : 'text-slate-300 opacity-0 group-hover:opacity-100'} />
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Transaction History Panel */}
      <AnimatePresence>
        {showHistory && (
          <div className="fixed inset-0 z-[9999] flex items-stretch lg:items-center justify-end">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => { setShowHistory(false); setSelectedTx(null); }} className="fixed inset-0 bg-black/80 backdrop-blur-xl" />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className="relative w-full max-w-3xl bg-white dark:bg-slate-950 shadow-2xl flex flex-col overflow-hidden">
              <div className="p-8 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white">سجل العمليات</h2>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">مراقبة الفواتير والربط الضريبي (JoFotara)</p>
                </div>
                <button onClick={() => { setShowHistory(false); setSelectedTx(null); }} className="p-4 bg-slate-50 dark:bg-white/5 rounded-2xl text-slate-400 hover:text-rose-500 transition-colors shadow-inner"><X size={20} /></button>
              </div>

              <div className="flex-1 flex overflow-hidden">
                <div className={`flex-1 overflow-y-auto no-scrollbar p-6 space-y-4 ${selectedTx ? 'hidden md:block' : 'block'}`}>
                  {transactions.length === 0 && (
                    <div className="py-20 text-center opacity-30">
                      <History size={48} className="mx-auto mb-4" />
                      <p className="text-xs font-black uppercase tracking-widest">لا توجد عمليات بعد</p>
                    </div>
                  )}
                  {transactions.map(tx => (
                    <div key={tx.id} onClick={() => setSelectedTx(tx)} className={`p-6 rounded-[2rem] border transition-all cursor-pointer group ${selectedTx?.id === tx.id ? 'bg-loop/5 border-loop shadow-lg' : 'bg-slate-50 dark:bg-white/[0.02] border-slate-100 dark:border-white/5 hover:border-loop/30'}`}>
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] font-mono font-black text-slate-400">#{tx.id.slice(0, 8)}</span>
                          <span className="text-[9px] font-bold text-slate-500">{new Date(tx.date).toLocaleString('ar-SA')}</span>
                        </div>
                        <div className="flex gap-2">
                          <span className={`px-3 py-1 rounded-lg text-[8px] font-black uppercase ${tx.type === 'SALE' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                            {tx.type === 'SALE' ? 'بيع' : 'إرجاع'}
                          </span>
                          {tx.isRefunded && (
                            <span className="px-3 py-1 rounded-lg text-[8px] font-black uppercase bg-slate-500/10 text-slate-500">تم إرجاعها</span>
                          )}
                        </div>
                      </div>
                      <div className="flex justify-between items-end">
                        <h3 className="text-2xl font-mono font-black text-slate-900 dark:text-white">{tx.total.toFixed(2)} <span className="text-xs text-loop">{organization.currencySymbol}</span></h3>
                      </div>
                    </div>
                  ))}
                </div>

                {selectedTx && (
                  <div className="w-full md:w-[400px] border-r border-slate-100 dark:border-white/5 bg-slate-50 dark:bg-black/40 flex flex-col">
                    <div className="p-8 flex-1 overflow-y-auto no-scrollbar space-y-8">
                      <button onClick={() => setSelectedTx(null)} className="md:hidden mb-6 flex items-center gap-2 text-loop font-black text-xs"><ArrowRight size={16} /> العودة</button>

                      {/* Invoice details */}
                      <div className="bg-white dark:bg-white/5 p-6 rounded-[2.5rem] space-y-4">
                        <div className="flex items-center justify-between border-b dark:border-white/5 pb-4">
                          <span className="text-[10px] font-black text-slate-400 uppercase">مكونات الفاتورة</span>
                          <span className="text-[10px] font-black text-loop">{selectedTx.items.length} أصناف</span>
                        </div>
                        <div className="space-y-3">
                          {selectedTx.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center">
                              <div className="text-right">
                                <p className="text-[11px] font-black text-slate-900 dark:text-white">{item.name}</p>
                                <p className="text-[9px] text-slate-500">{item.quantity} × {item.price.toFixed(2)}</p>
                              </div>
                              <span className="text-xs font-mono font-black text-slate-900 dark:text-white">{(item.quantity * item.price).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>
                        <div className="border-t dark:border-white/5 pt-4 space-y-2 text-[11px] font-bold">
                          <div className="flex justify-between"><span className="text-slate-400">المجموع قبل الضريبة</span><span>{selectedTx.subtotal.toFixed(2)}</span></div>
                          <div className="flex justify-between"><span className="text-slate-400">الضريبة</span><span className="text-amber-500">{selectedTx.tax.toFixed(2)}</span></div>
                          <div className="flex justify-between text-lg font-black"><span>الإجمالي</span><span className="text-loop">{selectedTx.total.toFixed(2)}</span></div>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button onClick={() => setShowXml(!showXml)} className="flex-1 py-4 bg-slate-900 dark:bg-white dark:text-black text-white rounded-2xl font-black text-[10px] flex items-center justify-center gap-2 shadow-lg"><Code size={16} /> عرض XML</button>
                        <button onClick={() => handleRefund(selectedTx)} disabled={selectedTx.type === 'REFUND' || !!selectedTx.isRefunded} className="flex-1 py-4 border border-rose-500/30 text-rose-500 rounded-2xl font-black text-[10px] flex items-center justify-center gap-2 hover:bg-rose-500 hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none"><RotateCcw size={16} /> إرجاع</button>
                      </div>

                      {showXml && (
                        <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} className="p-6 bg-black text-emerald-400 rounded-3xl font-mono text-[9px] overflow-hidden border border-emerald-500/20 shadow-inner">
                          <pre className="whitespace-pre-wrap leading-relaxed opacity-80">
{`<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2">
  <ID>${selectedTx.id.slice(0, 8)}</ID>
  <UUID>${selectedTx.eInvoiceUuid}</UUID>
  <IssueDate>${new Date(selectedTx.date).toISOString().split('T')[0]}</IssueDate>
  <InvoiceTypeCode>388</InvoiceTypeCode>
  <TaxAmount>${selectedTx.tax.toFixed(3)}</TaxAmount>
  <PayableAmount>${selectedTx.total.toFixed(3)}</PayableAmount>
</Invoice>`}
                          </pre>
                        </motion.div>
                      )}
                    </div>
                    <div className="p-8 border-t border-slate-100 dark:border-white/5">
                      <button onClick={() => window.print()} className="w-full py-5 bg-loop text-white rounded-2xl font-black text-xs flex items-center justify-center gap-3 shadow-xl"><Printer size={20} /> طباعة الفاتورة</button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Success Animation */}
      <AnimatePresence>
        {success && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 backdrop-blur-md">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-white dark:bg-slate-900 p-12 rounded-[4rem] text-center shadow-2xl">
              <div className="w-20 h-20 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6"><CheckCircle2 size={40} /></div>
              <h2 className="text-3xl font-black text-slate-900 dark:text-white">تم الحفظ</h2>
              <p className="text-xs font-bold text-slate-500 mt-2 uppercase tracking-widest">الفاتورة الإلكترونية جاهزة</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Extracted Cart Component (used for both desktop sidebar and mobile modal)
const CartContent: React.FC<{
  cart: CartItem[];
  cartTotals: { subtotal: number; tax: number; total: number };
  selectedCustomer: Customer | null;
  organization: Organization;
  currentSession: CashSession | null;
  onUpdateQty: (id: string, delta: number) => void;
  onClearCart: () => void;
  onPay: (method: PaymentMethod) => void;
}> = ({ cart, cartTotals, selectedCustomer, organization, currentSession, onUpdateQty, onClearCart, onPay }) => (
  <div className="flex flex-col h-full">
    <div className="p-6 lg:p-8 border-b border-slate-200 dark:border-white/5 flex items-center justify-between">
      <div className="flex flex-col">
        <span className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest">السلة ({cart.length})</span>
        {selectedCustomer && <span className="text-[11px] font-bold text-loop mt-1 truncate max-w-[150px]">العميل: {selectedCustomer.name}</span>}
      </div>
      <button onClick={onClearCart} className="p-2 text-slate-400 hover:text-rose-500 transition-colors"><Trash2 size={18} /></button>
    </div>

    <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-3">
      {cart.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center opacity-20"><ShoppingCart size={60} /><p className="text-[11px] font-bold mt-2 text-slate-900 dark:text-white">السلة فارغة</p></div>
      ) : cart.map(item => (
        <div key={item.id} className="p-4 bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/5 rounded-2xl flex items-center gap-3">
          <img src={item.image} className="w-10 h-10 rounded-lg object-cover" alt="" />
          <div className="flex-1 min-w-0 text-right">
            <p className="text-[12px] font-bold truncate text-slate-900 dark:text-white">{item.name}</p>
            <p className="text-[11px] font-bold text-loop">{item.price.toFixed(2)} {organization.currencySymbol}</p>
          </div>
          <div className="flex items-center gap-2 bg-slate-100 dark:bg-white/10 rounded-xl px-2 py-1">
            <button onClick={() => onUpdateQty(item.id, -1)} className="text-slate-400 hover:text-rose-500"><Minus size={12} /></button>
            <span className="text-xs font-bold font-mono text-slate-900 dark:text-white">{item.quantity}</span>
            <button onClick={() => onUpdateQty(item.id, 1)} className="text-slate-400 hover:text-loop"><Plus size={12} /></button>
          </div>
        </div>
      ))}
    </div>

    <div className="p-6 lg:p-10 bg-slate-50 dark:bg-black/40 border-t border-slate-200 dark:border-white/10">
      {/* FIXED: Show subtotal, tax, and total separately */}
      <div className="space-y-2 mb-6">
        <div className="flex justify-between text-[11px] font-bold text-slate-400">
          <span>المجموع</span><span>{cartTotals.subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-[11px] font-bold text-amber-500">
          <span>الضريبة (16%)</span><span>{cartTotals.tax.toFixed(2)}</span>
        </div>
        <div className="flex justify-between items-baseline">
          <span className="text-[11px] font-black uppercase text-slate-400 tracking-widest">الإجمالي</span>
          <div className="text-left text-slate-900 dark:text-white">
            <span className="text-3xl font-mono font-black">{cartTotals.total.toFixed(2)}</span>
            <span className="text-xs font-bold ml-1 text-loop">{organization.currencySymbol}</span>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button disabled={cart.length === 0 || !currentSession} onClick={() => onPay('Cash')} className="flex flex-col items-center gap-2 py-5 rounded-2xl bg-emerald-500 text-white shadow-lg active:scale-95 disabled:opacity-20 transition-all font-black uppercase text-[10px]">
          <Banknote size={20} /> نقدي
        </button>
        <button disabled={cart.length === 0 || !currentSession} onClick={() => onPay('Card')} className="flex flex-col items-center gap-2 py-5 rounded-2xl bg-loop text-white shadow-lg active:scale-95 disabled:opacity-20 transition-all font-black uppercase text-[10px]">
          💳 بطاقة
        </button>
      </div>
    </div>
  </div>
);

export default POSView;
