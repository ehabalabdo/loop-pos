import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Activity, Box, Fingerprint, Sun, Moon, Settings, Wallet, Lock, MinusCircle, PieChart, Users, X, Infinity as InfinityIcon, LogOut } from 'lucide-react';
import { AppView, Product, CartItem, Transaction, Customer, CashSession, Expense, Employee, PaymentMethod, EInvoiceStatus, User, Organization } from './types';
import { MOCK_PRODUCTS, MOCK_CUSTOMERS, MOCK_EMPLOYEES, SYSTEM_USERS, MOCK_ORGANIZATION, calculateCartTotals } from './constants';
import { storage } from './storage';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardView from './components/DashboardView';
import POSView from './components/POSView';
import InventoryView from './components/InventoryView';
import CRMView from './components/CRMView';
import ReportsView from './components/ReportsView';
import SettingsView from './components/SettingsView';
import CashSessionView from './components/CashSessionView';
import ExpensesView from './components/ExpensesView';
import EmployeesView from './components/EmployeesView';
import LoginPage from './components/LoginPage';

const App: React.FC = () => {
  // Auth
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('loop_pos_user');
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });

  // UI
  const [activeView, setActiveView] = useState<AppView>(AppView.POS);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isOrbitalOpen, setIsOrbitalOpen] = useState(false);

  // Data - loaded from localStorage
  const [inventory, setInventory] = useState<Product[]>(() => storage.loadInventory());
  const [transactions, setTransactions] = useState<Transaction[]>(() => storage.loadTransactions());
  const [expenses, setExpenses] = useState<Expense[]>(() => storage.loadExpenses());
  const [currentSession, setCurrentSession] = useState<CashSession | null>(() => storage.loadSession());
  const [closedSessions, setClosedSessions] = useState<CashSession[]>(() => storage.loadClosedSessions());
  const [customers, setCustomers] = useState<Customer[]>(() => storage.loadCustomers());
  const [employees, setEmployees] = useState<Employee[]>(() => storage.loadEmployees());
  const [organization, setOrganization] = useState<Organization>(() => storage.loadOrganization());

  const currentSessionRef = useRef<CashSession | null>(null);
  useEffect(() => { currentSessionRef.current = currentSession; }, [currentSession]);

  // Persist data on changes
  useEffect(() => { storage.saveTransactions(transactions); }, [transactions]);
  useEffect(() => { storage.saveExpenses(expenses); }, [expenses]);
  useEffect(() => { storage.saveInventory(inventory); }, [inventory]);
  useEffect(() => { storage.saveSession(currentSession); }, [currentSession]);
  useEffect(() => { storage.saveCustomers(customers); }, [customers]);
  useEffect(() => { storage.saveOrganization(organization); }, [organization]);
  useEffect(() => { storage.saveEmployees(employees); }, [employees]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
  }, [isDarkMode]);

  // Login handler
  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('loop_pos_user', JSON.stringify(user));
    setActiveView(user.role === 'Cashier' ? AppView.POS : AppView.DASHBOARD);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('loop_pos_user');
  };

  // ============================================
  // FIXED: Proper tax calculation per item
  // ============================================
  const handleTransaction = useCallback((
    cart: CartItem[], total: number, paymentMethod: PaymentMethod,
    type: 'SALE' | 'REFUND' = 'SALE', parentTransactionId?: string, customerId?: string
  ) => {
    const uniqueId = crypto.randomUUID();
    const activeSessionId = currentSessionRef.current?.id || 'OFFLINE';
    const totals = calculateCartTotals(cart);

    const newTx: Transaction = {
      id: uniqueId,
      date: new Date().toISOString(),
      items: [...cart],
      subtotal: totals.subtotal,
      tax: totals.tax,
      total: totals.total,
      paymentMethod,
      type,
      parentTransactionId,
      customerId,
      branchId: currentUser?.branchId || 'B-AMMAN-01',
      staffId: currentUser?.id || 'u1',
      sessionId: activeSessionId,
      eInvoiceStatus: EInvoiceStatus.PENDING,
      eInvoiceUuid: crypto.randomUUID()
    };

    setTransactions(prev => [newTx, ...prev]);

    // Update inventory
    setInventory(prev => prev.map(p => {
      const cartItem = cart.find(i => i.id === p.id);
      if (!cartItem) return p;
      return { ...p, stock: Math.max(0, p.stock + (type === 'SALE' ? -cartItem.quantity : cartItem.quantity)) };
    }));

    // FIXED: Mark original transaction as refunded to prevent double refunds
    if (type === 'REFUND' && parentTransactionId) {
      setTransactions(prev => prev.map(tx =>
        tx.id === parentTransactionId ? { ...tx, isRefunded: true } : tx
      ));
    }

    // FIXED: Award customer loyalty points (1 point per 1 JOD spent)
    if (customerId && type === 'SALE') {
      setCustomers(prev => prev.map(c =>
        c.id === customerId
          ? { ...c, points: c.points + Math.floor(totals.total), totalSpent: c.totalSpent + totals.total }
          : c
      ));
    }
  }, [currentUser]);

  // Cash Session handlers
  const handleOpenSession = useCallback((openingBalance: number) => {
    const session: CashSession = {
      id: crypto.randomUUID(),
      userId: currentUser?.id || 'u1',
      branchId: currentUser?.branchId || 'B-AMMAN-01',
      status: 'OPEN',
      openingBalance,
      closingBalance: 0,
      totalSales: 0,
      startTime: new Date().toISOString(),
    };
    setCurrentSession(session);
  }, [currentUser]);

  const handleCloseSession = useCallback(() => {
    if (!currentSession) return;
    const sessionTxs = transactions.filter(t => {
      const txDate = new Date(t.date);
      const sessionStart = new Date(currentSession.startTime);
      return txDate >= sessionStart;
    });
    const salesTotal = sessionTxs.filter(t => t.type === 'SALE').reduce((s, t) => s + t.total, 0);
    const refundsTotal = sessionTxs.filter(t => t.type === 'REFUND').reduce((s, t) => s + t.total, 0);
    const cashSales = sessionTxs.filter(t => t.type === 'SALE' && t.paymentMethod === 'Cash').reduce((s, t) => s + t.total, 0);
    const cashRefunds = sessionTxs.filter(t => t.type === 'REFUND' && t.paymentMethod === 'Cash').reduce((s, t) => s + t.total, 0);

    const closedSession: CashSession = {
      ...currentSession,
      status: 'CLOSED',
      endTime: new Date().toISOString(),
      totalSales: salesTotal - refundsTotal,
      closingBalance: currentSession.openingBalance + cashSales - cashRefunds,
    };
    setClosedSessions(prev => {
      const updated = [closedSession, ...prev];
      storage.saveClosedSessions(updated);
      return updated;
    });
    setCurrentSession(null);
  }, [currentSession, transactions]);

  // Organization settings update handler
  const handleOrgUpdate = useCallback((data: Organization) => {
    setOrganization(data);
  }, []);

  // If not logged in, show login
  if (!currentUser) {
    return <LoginPage onLogin={handleLogin} isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />;
  }

  const isCashier = currentUser.role === 'Cashier';

  // Cashier: POS + Cash Sessions only
  const cashierNavItems = [
    { id: AppView.POS, icon: Wallet, label: 'نقطة البيع' },
    { id: AppView.CASH_SESSIONS, icon: Lock, label: 'الوردية' },
  ];

  // Admin/Manager: All views
  const adminNavItems = [
    { id: AppView.DASHBOARD, icon: Activity, label: 'لوحة التحكم' },
    { id: AppView.POS, icon: Wallet, label: 'نقطة البيع' },
    { id: AppView.INVENTORY, icon: Box, label: 'المخزون' },
    { id: AppView.EMPLOYEES, icon: Users, label: 'الموظفين' },
    { id: AppView.EXPENSES, icon: MinusCircle, label: 'المصاريف' },
    { id: AppView.REPORTS, icon: PieChart, label: 'التقارير' },
    { id: AppView.CRM, icon: Fingerprint, label: 'العملاء' },
    { id: AppView.CASH_SESSIONS, icon: Lock, label: 'الوردية' },
    { id: AppView.SETTINGS, icon: Settings, label: 'الإعدادات' },
  ];

  const navItems = isCashier ? cashierNavItems : adminNavItems;

  return (
    <div className="flex h-screen w-full flex-col bg-slate-50 dark:bg-[#020617] text-slate-900 dark:text-slate-100 transition-colors duration-500 overflow-hidden relative">
      <header className="h-16 lg:h-20 flex items-center justify-between px-4 lg:px-10 border-b border-slate-200 dark:border-white/5 bg-white/50 dark:bg-slate-900/40 backdrop-blur-2xl z-[100]">
        <div className="flex items-center gap-4">
          <div className="flex flex-col">
            <span className="text-[12px] font-black uppercase tracking-[0.2em] text-loop">LOOP_POS</span>
            <span className="text-[8px] text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              {isCashier ? 'CASHIER MODE' : 'ADMIN PANEL'} v3.0
            </span>
          </div>
          <div className={`w-2 h-2 rounded-full animate-pulse ${currentSession ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
        </div>

        <div className="flex items-center gap-4">
          <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-3 rounded-2xl bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-300 hover:text-loop transition-all">
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <div className="flex items-center gap-3 pr-4 border-r border-slate-200 dark:border-white/10 hidden md:flex">
            <div className="text-right">
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-200 uppercase tracking-widest block">{currentUser.name}</span>
              <span className="text-[8px] font-bold text-loop uppercase">{currentUser.role}</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-loop/10 text-loop flex items-center justify-center font-black text-xs border border-loop/20 shadow-inner">
              {currentUser.name.charAt(0)}
            </div>
          </div>
          <button onClick={handleLogout} className="p-3 rounded-2xl bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition-all" title="تسجيل خروج">
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-auto no-scrollbar relative z-10">
        {activeView === AppView.POS && (
          <POSView
            products={inventory}
            transactions={transactions}
            onCompleteTransaction={handleTransaction}
            currentSession={currentSession}
            organization={organization}
            customers={customers}
          />
        )}
        {activeView === AppView.DASHBOARD && !isCashier && (
          <DashboardView transactions={transactions} products={inventory} customers={customers} expenses={expenses} organization={organization} />
        )}
        {activeView === AppView.INVENTORY && !isCashier && (
          <InventoryView products={inventory} organization={organization} onUpdateProducts={setInventory} />
        )}
        {activeView === AppView.EMPLOYEES && !isCashier && (
          <EmployeesView employees={employees} organization={organization} onUpdateEmployees={setEmployees} />
        )}
        {activeView === AppView.EXPENSES && !isCashier && (
          <ExpensesView expenses={expenses} organization={organization} onUpdateExpenses={setExpenses} />
        )}
        {activeView === AppView.CRM && !isCashier && (
          <CRMView customers={customers} transactions={transactions} organization={organization} onUpdateCustomers={setCustomers} />
        )}
        {activeView === AppView.REPORTS && !isCashier && (
          <ReportsView transactions={transactions} expenses={expenses} products={inventory} organization={organization} />
        )}
        {activeView === AppView.CASH_SESSIONS && (
          <CashSessionView
            currentSession={currentSession}
            closedSessions={closedSessions}
            transactions={transactions}
            organization={organization}
            onOpenSession={handleOpenSession}
            onCloseSession={handleCloseSession}
          />
        )}
        {activeView === AppView.SETTINGS && !isCashier && (
          <SettingsView organization={organization} onUpdateOrganization={handleOrgUpdate} />
        )}
      </main>

      {/* Orbital Navigation */}
      <div className="fixed bottom-10 right-10 z-[1000]">
        <div className="relative">
          <AnimatePresence>
            {isOrbitalOpen && navItems.map((item, index) => {
              const totalItems = navItems.length;
              const startAngle = 180;
              const endAngle = 270;
              const angleStep = totalItems > 1 ? (endAngle - startAngle) / (totalItems - 1) : 0;
              const angle = startAngle + (index * angleStep);
              const radius = 200;
              const x = Math.cos((angle * Math.PI) / 180) * radius;
              const y = Math.sin((angle * Math.PI) / 180) * radius;

              return (
                <motion.div
                  key={item.id}
                  initial={{ x: 0, y: 0, scale: 0, opacity: 0, rotate: -90 }}
                  animate={{ x, y, scale: 1, opacity: 1, rotate: 0 }}
                  exit={{ x: 0, y: 0, scale: 0, opacity: 0, rotate: -90 }}
                  transition={{ type: 'spring', damping: 25, stiffness: 200, delay: index * 0.03 }}
                  className="absolute bottom-0 right-0"
                >
                  <div className="relative group flex items-center justify-center">
                    <div className="absolute right-full mr-6 opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 transition-all duration-300 pointer-events-none">
                      <div className="bg-slate-900 dark:bg-white text-white dark:text-black px-5 py-2.5 rounded-full shadow-2xl border border-white/10 dark:border-black/5 flex items-center gap-2">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] whitespace-nowrap text-inherit">{item.label}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => { setActiveView(item.id); setIsOrbitalOpen(false); }}
                      className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-500 shadow-2xl border-2 group-hover:scale-125 group-hover:shadow-loop/40 group-hover:rotate-[360deg] ${activeView === item.id ? 'bg-loop border-loop text-white ring-8 ring-loop/10' : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-white/5 text-slate-500 dark:text-slate-300 group-hover:border-loop group-hover:text-loop'}`}
                    >
                      <item.icon size={20} />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          <button
            onClick={() => setIsOrbitalOpen(!isOrbitalOpen)}
            className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-700 shadow-[0_20px_50px_rgba(79,70,229,0.3)] z-[1200] ${isOrbitalOpen ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 rotate-[135deg] scale-90' : 'bg-loop text-white hover:scale-110 active:scale-95'}`}
          >
            <div className="relative transition-transform duration-500">
              {isOrbitalOpen ? <X size={28} strokeWidth={3} /> : <InfinityIcon size={38} strokeWidth={2.5} />}
            </div>
            {!isOrbitalOpen && (
              <div className="absolute inset-0 rounded-full bg-loop/20 animate-ping -z-10"></div>
            )}
          </button>
        </div>
      </div>

      {isOrbitalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsOrbitalOpen(false)}
          className="fixed inset-0 z-[900] bg-slate-950/40 backdrop-blur-md transition-all duration-700"
        />
      )}
    </div>
  );
};

export default App;
