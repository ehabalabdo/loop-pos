// ============================================
// LOOP POS - Enterprise Type Definitions
// ============================================

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  image: string;
  barcode: string;
  taxRate: number;
  isArchived: boolean;
  status: 'Active' | 'Inactive';
}

export type UserRole = 'Admin' | 'Manager' | 'Cashier' | 'Accountant';

export interface AttendanceRecord {
  date: string;
  checkIn: string;
  checkOut?: string;
}

export interface Employee {
  id: string;
  name: string;
  phone: string;
  email?: string;
  role: string;
  salary: number;
  hireDate: string;
  isActive: boolean;
  attendance: AttendanceRecord[];
}

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  timestamp: string;
  metadata: Record<string, unknown>;
}

export interface Transaction {
  id: string;
  date: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: PaymentMethod;
  type: TransactionType;
  parentTransactionId?: string;
  isRefunded?: boolean;
  customerId?: string;
  branchId: string;
  staffId: string;
  sessionId: string;
  eInvoiceStatus?: EInvoiceStatus;
  eInvoiceUuid?: string;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
  approvedBy?: string;
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  POS = 'POS',
  INVENTORY = 'INVENTORY',
  CRM = 'CRM',
  EXPENSES = 'EXPENSES',
  EMPLOYEES = 'EMPLOYEES',
  REPORTS = 'REPORTS',
  SETTINGS = 'SETTINGS',
  CASH_SESSIONS = 'CASH_SESSIONS'
}

export interface CartItem extends Product { quantity: number }

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  points: number;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
  joinDate: string;
  totalSpent: number;
}

export type TransactionType = 'SALE' | 'REFUND';
export type PaymentMethod = 'Cash' | 'Card';
export enum EInvoiceStatus { PENDING = 'PENDING', SENT = 'SENT', ACCEPTED = 'ACCEPTED', REJECTED = 'REJECTED' }

export interface Organization {
  id: string;
  name: string;
  logo: string;
  currencySymbol: string;
  taxNumber: string;
  country: string;
  currencyCode: string;
  phone: string;
  email: string;
  address: string;
  taxRate: number;
  taxType: 'inclusive' | 'exclusive';
  eInvoiceEnabled: boolean;
  joFotaraClientId?: string;
  joFotaraSecret?: string;
}

export interface User { id: string; name: string; role: UserRole; branchId: string }

export interface CashSession {
  id: string;
  userId: string;
  branchId: string;
  status: 'OPEN' | 'CLOSED';
  openingBalance: number;
  closingBalance: number;
  totalSales: number;
  startTime: string;
  endTime?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}
