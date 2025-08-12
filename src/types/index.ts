export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'admin' | 'salesman' | 'distributor' | 'customer';
  status: 'active' | 'inactive';
  createdAt: Date;
  lastLogin?: Date;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  sku: string;
  description: string;
  status: 'active' | 'inactive';
  createdAt: Date;
}

export interface Quotation {
  id: string;
  customer: User;
  salesman: User;
  products: Array<{
    product: Product;
    quantity: number;
    unitPrice: number;
  }>;
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'expired';
  totalAmount: number;
  validUntil: Date;
  createdAt: Date;
  notes?: string;
}

export interface Order {
  id: string;
  customer: User;
  distributor?: User;
  salesman: User;
  products: Array<{
    product: Product;
    quantity: number;
    unitPrice: number;
  }>;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  totalAmount: number;
  orderDate: Date;
  deliveryDate?: Date;
  notes?: string;
}

export interface Invoice {
  id: string;
  order: Order;
  invoiceNumber: string;
  amount: number;
  taxAmount: number;
  totalAmount: number;
  status: 'pending' | 'paid' | 'overdue' | 'cancelled';
  dueDate: Date;
  paidDate?: Date;
  createdAt: Date;
}

export interface ContactLog {
  id: string;
  salesman: User;
  distributor: User;
  status: 'successful' | 'failed' | 'no_answer' | 'busy';
  reason?: string;
  nextRetryTime?: Date;
  createdAt: Date;
  notes?: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  pendingQuotations: number;
  activeDistributors: number;
  overdueInvoices: number;
  lowStockProducts: number;
}