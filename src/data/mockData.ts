import { User, Product, Quotation, Order, Invoice, ContactLog, DashboardStats } from '../types';

export const mockUsers: User[] = [
  {
    id: '1',
    name: 'John Smith',
    email: 'john@company.com',
    phone: '+1234567890',
    role: 'salesman',
    status: 'active',
    createdAt: new Date('2024-01-15'),
    lastLogin: new Date('2024-12-20')
  },
  {
    id: '2',
    name: 'Sarah Wilson',
    email: 'sarah@distributor.com',
    phone: '+1234567891',
    role: 'distributor',
    status: 'active',
    createdAt: new Date('2024-02-10'),
    lastLogin: new Date('2024-12-19')
  },
  {
    id: '3',
    name: 'Mike Johnson',
    email: 'mike@customer.com',
    phone: '+1234567892',
    role: 'customer',
    status: 'active',
    createdAt: new Date('2024-03-05'),
    lastLogin: new Date('2024-12-18')
  }
];

export const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Premium Widget A',
    category: 'Electronics',
    price: 299.99,
    stock: 150,
    sku: 'PWA-001',
    description: 'High-quality electronic widget with advanced features',
    status: 'active',
    createdAt: new Date('2024-01-20')
  },
  {
    id: '2',
    name: 'Standard Widget B',
    category: 'Electronics',
    price: 199.99,
    stock: 25,
    sku: 'SWB-002',
    description: 'Standard electronic widget for everyday use',
    status: 'active',
    createdAt: new Date('2024-02-15')
  }
];

export const mockQuotations: Quotation[] = [
  {
    id: '1',
    customer: mockUsers[2],
    salesman: mockUsers[0],
    products: [
      {
        product: mockProducts[0],
        quantity: 10,
        unitPrice: 299.99
      }
    ],
    status: 'pending',
    totalAmount: 2999.90,
    validUntil: new Date('2025-01-30'),
    createdAt: new Date('2024-12-15'),
    notes: 'Bulk order discount applied'
  }
];

export const mockOrders: Order[] = [
  {
    id: '1',
    customer: mockUsers[2],
    distributor: mockUsers[1],
    salesman: mockUsers[0],
    products: [
      {
        product: mockProducts[0],
        quantity: 5,
        unitPrice: 299.99
      }
    ],
    status: 'processing',
    totalAmount: 1499.95,
    orderDate: new Date('2024-12-18'),
    deliveryDate: new Date('2024-12-25')
  }
];

export const mockInvoices: Invoice[] = [
  {
    id: '1',
    order: mockOrders[0],
    invoiceNumber: 'INV-2024-001',
    amount: 1499.95,
    taxAmount: 149.99,
    totalAmount: 1649.94,
    status: 'pending',
    dueDate: new Date('2025-01-18'),
    createdAt: new Date('2024-12-18')
  }
];

export const mockContactLogs: ContactLog[] = [
  {
    id: '1',
    salesman: mockUsers[0],
    distributor: mockUsers[1],
    status: 'failed',
    reason: 'No answer after 3 attempts',
    nextRetryTime: new Date('2024-12-21T14:00:00'),
    createdAt: new Date('2024-12-20T10:30:00'),
    notes: 'Will try again during business hours'
  }
];

export const mockDashboardStats: DashboardStats = {
  totalUsers: 1247,
  totalProducts: 89,
  totalOrders: 342,
  totalRevenue: 125890.50,
  pendingQuotations: 23,
  activeDistributors: 15,
  overdueInvoices: 8,
  lowStockProducts: 5
};

export const mockSalesData = [
  { month: 'Jan', sales: 12000, orders: 45 },
  { month: 'Feb', sales: 15000, orders: 52 },
  { month: 'Mar', sales: 18000, orders: 61 },
  { month: 'Apr', sales: 22000, orders: 75 },
  { month: 'May', sales: 19000, orders: 68 },
  { month: 'Jun', sales: 25000, orders: 84 }
];