import { Product, Customer, User, Organization, Employee } from './types';

export const MOCK_ORGANIZATION: Organization = {
  id: 'org1',
  name: 'لووب بوس (LOOP POS)',
  logo: 'https://api.dicebear.com/7.x/initials/svg?seed=Loop',
  currencySymbol: 'JOD',
  taxNumber: '123456789',
  country: 'JO',
  currencyCode: 'JOD',
  phone: '0790000000',
  email: 'tax@loop.pos',
  address: 'عمان، الأردن',
  taxRate: 0.16,
  taxType: 'exclusive',
  eInvoiceEnabled: false,
};

export const MOCK_EMPLOYEES: Employee[] = [
  {
    id: 'E1', name: 'سامر الحلبي', phone: '0795551122', role: 'كاشير',
    salary: 450, hireDate: '2024-01-01T00:00:00.000Z', isActive: true,
    attendance: [],
  },
  {
    id: 'E2', name: 'لينا قاسم', phone: '0784443322', role: 'مدير',
    salary: 800, hireDate: '2024-01-01T00:00:00.000Z', isActive: true,
    attendance: [],
  }
];

export const MOCK_PRODUCTS: Product[] = [
  { id: '1', name: 'إسبريسو دبل', category: 'قهوة', price: 1.5, cost: 0.3, stock: 100, minStock: 10, barcode: '101', image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=400&h=400&fit=crop', taxRate: 16, status: 'Active', isArchived: false },
  { id: '2', name: 'كابتشينو', category: 'قهوة', price: 2.25, cost: 0.5, stock: 80, minStock: 15, barcode: '102', image: 'https://images.unsplash.com/photo-1534778101976-62847782c213?w=400&h=400&fit=crop', taxRate: 16, status: 'Active', isArchived: false },
  { id: '3', name: 'لاتيه', category: 'قهوة', price: 2.5, cost: 0.6, stock: 60, minStock: 10, barcode: '103', image: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400&h=400&fit=crop', taxRate: 16, status: 'Active', isArchived: false },
  { id: '4', name: 'كيك شوكولاتة', category: 'حلويات', price: 3.0, cost: 1.0, stock: 30, minStock: 5, barcode: '201', image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&h=400&fit=crop', taxRate: 16, status: 'Active', isArchived: false },
  { id: '5', name: 'كرواسون', category: 'مخبوزات', price: 1.25, cost: 0.4, stock: 50, minStock: 10, barcode: '301', image: 'https://images.unsplash.com/photo-1555507036-ab1f4038024a?w=400&h=400&fit=crop', taxRate: 16, status: 'Active', isArchived: false },
  { id: '6', name: 'عصير برتقال طازج', category: 'عصائر', price: 2.0, cost: 0.7, stock: 40, minStock: 8, barcode: '401', image: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400&h=400&fit=crop', taxRate: 16, status: 'Active', isArchived: false },
];

export const MOCK_CUSTOMERS: Customer[] = [
  { id: 'c1', name: 'أحمد علي', phone: '0791234567', points: 850, tier: 'Gold', joinDate: '2024-01-15', totalSpent: 450 },
  { id: 'c2', name: 'سارة محمد', phone: '0789876543', email: 'sara@mail.com', points: 320, tier: 'Silver', joinDate: '2024-03-01', totalSpent: 180 },
];

// Users for login
export const SYSTEM_USERS: Array<User & { password: string }> = [
  { id: 'u1', name: 'أدمن لووب', role: 'Admin', branchId: 'B-AMMAN-01', password: 'admin123' },
  { id: 'u2', name: 'كاشير 1', role: 'Cashier', branchId: 'B-AMMAN-01', password: 'cashier123' },
];

export const CURRENT_USER: User = SYSTEM_USERS[0];

// ============================================
// Utility: Tax Calculation (Jordan 16%)
// ============================================
export function calculateItemTax(price: number, quantity: number, taxRate: number): { subtotal: number; tax: number; total: number } {
  const subtotal = price * quantity;
  const tax = subtotal * (taxRate / 100);
  const total = subtotal + tax;
  return { subtotal, tax, total };
}

export function calculateCartTotals(items: Array<{ price: number; quantity: number; taxRate: number }>) {
  let subtotal = 0;
  let totalTax = 0;
  for (const item of items) {
    const calc = calculateItemTax(item.price, item.quantity, item.taxRate);
    subtotal += calc.subtotal;
    totalTax += calc.tax;
  }
  return { subtotal, tax: totalTax, total: subtotal + totalTax };
}
