// ============================================
// LOOP POS - Data Persistence (localStorage)
// ============================================
import { Transaction, Expense, Product, CashSession, Customer, Organization, Employee } from './types';
import { MOCK_PRODUCTS, MOCK_CUSTOMERS, MOCK_ORGANIZATION, MOCK_EMPLOYEES } from './constants';

const KEYS = {
  TRANSACTIONS: 'loop_pos_transactions',
  EXPENSES: 'loop_pos_expenses',
  INVENTORY: 'loop_pos_inventory',
  CUSTOMERS: 'loop_pos_customers',
  SESSION: 'loop_pos_session',
  ORGANIZATION: 'loop_pos_organization',
  CLOSED_SESSIONS: 'loop_pos_closed_sessions',
  EMPLOYEES: 'loop_pos_employees',
};

function load<T>(key: string, fallback: T): T {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('Failed to save to localStorage:', e);
  }
}

export const storage = {
  loadTransactions: (): Transaction[] => load(KEYS.TRANSACTIONS, []),
  saveTransactions: (data: Transaction[]) => save(KEYS.TRANSACTIONS, data),

  loadExpenses: (): Expense[] => load(KEYS.EXPENSES, []),
  saveExpenses: (data: Expense[]) => save(KEYS.EXPENSES, data),

  loadInventory: (): Product[] => load(KEYS.INVENTORY, MOCK_PRODUCTS),
  saveInventory: (data: Product[]) => save(KEYS.INVENTORY, data),

  loadCustomers: (): Customer[] => load(KEYS.CUSTOMERS, MOCK_CUSTOMERS),
  saveCustomers: (data: Customer[]) => save(KEYS.CUSTOMERS, data),

  loadSession: (): CashSession | null => load(KEYS.SESSION, null),
  saveSession: (data: CashSession | null) => save(KEYS.SESSION, data),

  loadOrganization: (): Organization => load(KEYS.ORGANIZATION, MOCK_ORGANIZATION),
  saveOrganization: (data: Organization) => save(KEYS.ORGANIZATION, data),

  loadClosedSessions: (): CashSession[] => load(KEYS.CLOSED_SESSIONS, []),
  saveClosedSessions: (data: CashSession[]) => save(KEYS.CLOSED_SESSIONS, data),

  loadEmployees: (): Employee[] => load(KEYS.EMPLOYEES, MOCK_EMPLOYEES),
  saveEmployees: (data: Employee[]) => save(KEYS.EMPLOYEES, data),
};
