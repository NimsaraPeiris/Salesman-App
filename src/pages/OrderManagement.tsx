import React, { useState } from 'react';
import { Card } from '../components/UI/Card';
import { Button } from '../components/UI/Button';
import { Badge } from '../components/UI/Badge';
import { Table } from '../components/UI/Table';
import { Modal } from '../components/UI/Modal';
import { Plus, Edit, Trash2, Eye, Truck, Package, CheckCircle } from 'lucide-react';
import { mockOrders, mockUsers, mockProducts } from '../data/mockData';
import { Order, User, Product } from '../types';
import { format } from 'date-fns';

export const OrderManagement: React.FC = () => {
  const [orders, setOrders] = useState(mockOrders);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'create' | 'edit' | 'view'>('create');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [sortColumn, setSortColumn] = useState<string>('orderDate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const handleCreate = () => {
    setSelectedOrder(null);
    setModalType('create');
    setIsModalOpen(true);
  };

  const handleEdit = (order: Order) => {
    setSelectedOrder(order);
    setModalType('edit');
    setIsModalOpen(true);
  };

  const handleView = (order: Order) => {
    setSelectedOrder(order);
    setModalType('view');
    setIsModalOpen(true);
  };

  const handleDelete = (order: Order) => {
    if (confirm(`Are you sure you want to delete order #${order.id}?`)) {
      setOrders(orders.filter(o => o.id !== order.id));
    }
  };

  const handleStatusChange = (order: Order, newStatus: Order['status']) => {
    setOrders(orders.map(o => 
      o.id === order.id ? { ...o, status: newStatus } : o
    ));
  };

  const filteredOrders = orders.filter(order => 
    filterStatus === 'all' || order.status === filterStatus
  );

  const sortedOrders = [...filteredOrders].sort((a, b) => {
    const aVal = a[sortColumn as keyof Order];
    const bVal = b[sortColumn as keyof Order];
    
    if (sortDirection === 'asc') {
      return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
    } else {
      return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
    }
  });

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'delivered': return 'success';
      case 'cancelled': return 'danger';
      case 'shipped': return 'primary';
      case 'processing': return 'warning';
      default: return 'gray';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered': return CheckCircle;
      case 'shipped': return Truck;
      case 'processing': return Package;
      default: return Package;
    }
  };

  const columns = [
    {
      key: 'id',
      title: 'Order ID',
      sortable: true,
      render: (value: string) => `#${value}`
    },
    {
      key: 'customer',
      title: 'Customer',
      sortable: true,
      render: (value: User) => value.name
    },
    {
      key: 'distributor',
      title: 'Distributor',
      sortable: true,
      render: (value: User | undefined) => value?.name || 'Unassigned'
    },
    {
      key: 'salesman',
      title: 'Salesman',
      sortable: true,
      render: (value: User) => value.name
    },
    {
      key: 'totalAmount',
      title: 'Total Amount',
      sortable: true,
      render: (value: number) => `$${value.toFixed(2)}`
    },
    {
      key: 'status',
      title: 'Status',
      sortable: true,
      render: (value: string) => {
        const Icon = getStatusIcon(value);
        return (
          <div className="flex items-center space-x-2">
            <Icon className="h-4 w-4" />
            <Badge variant={getStatusBadgeVariant(value)}>
              {value.charAt(0).toUpperCase() + value.slice(1)}
            </Badge>
          </div>
        );
      }
    },
    {
      key: 'orderDate',
      title: 'Order Date',
      sortable: true,
      render: (value: Date) => format(new Date(value), 'MMM dd, yyyy')
    },
    {
      key: 'deliveryDate',
      title: 'Delivery Date',
      sortable: true,
      render: (value: Date | undefined) => value ? format(new Date(value), 'MMM dd, yyyy') : 'TBD'
    },
    {
      key: 'actions',
      title: 'Actions',
      sortable: false,
      render: (_: any, order: Order) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleView(order)}
            className="p-1 text-blue-600 hover:bg-blue-100 rounded"
            title="View"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            onClick={() => handleEdit(order)}
            className="p-1 text-gray-600 hover:bg-gray-100 rounded"
            title="Edit"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            onClick={() => handleDelete(order)}
            className="p-1 text-red-600 hover:bg-red-100 rounded"
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )
    }
  ];

  const statusCounts = {
    all: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    processing: orders.filter(o => o.status === 'processing').length,
    shipped: orders.filter(o => o.status === 'shipped').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
    cancelled: orders.filter(o => o.status === 'cancelled').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Order Management</h1>
          <p className="text-gray-600">Track and manage customer orders</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Create Order
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{statusCounts.all}</p>
            <p className="text-sm text-gray-600">Total</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-600">{statusCounts.pending}</p>
            <p className="text-sm text-gray-600">Pending</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-orange-600">{statusCounts.processing}</p>
            <p className="text-sm text-gray-600">Processing</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">{statusCounts.shipped}</p>
            <p className="text-sm text-gray-600">Shipped</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{statusCounts.delivered}</p>
            <p className="text-sm text-gray-600">Delivered</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600">{statusCounts.cancelled}</p>
            <p className="text-sm text-gray-600">Cancelled</p>
          </div>
        </Card>
      </div>

      <Card>
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">Filter by status:</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <Table
          columns={columns}
          data={sortedOrders}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onSort={handleSort}
        />
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          modalType === 'create' ? 'Create New Order' :
          modalType === 'edit' ? 'Edit Order' : 'Order Details'
        }
        size="xl"
      >
        <OrderForm
          order={selectedOrder}
          mode={modalType}
          onSubmit={(orderData) => {
            if (modalType === 'create') {
              const newOrder: Order = {
                ...orderData,
                id: Date.now().toString(),
                orderDate: new Date()
              };
              setOrders([...orders, newOrder]);
            } else if (modalType === 'edit' && selectedOrder) {
              setOrders(orders.map(o => 
                o.id === selectedOrder.id ? { ...selectedOrder, ...orderData } : o
              ));
            }
            setIsModalOpen(false);
          }}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

interface OrderFormProps {
  order: Order | null;
  mode: 'create' | 'edit' | 'view';
  onSubmit: (data: Partial<Order>) => void;
  onCancel: () => void;
}

const OrderForm: React.FC<OrderFormProps> = ({ order, mode, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    customer: order?.customer || mockUsers.find(u => u.role === 'customer')!,
    distributor: order?.distributor || undefined,
    salesman: order?.salesman || mockUsers.find(u => u.role === 'salesman')!,
    products: order?.products || [{ product: mockProducts[0], quantity: 1, unitPrice: mockProducts[0].price }],
    status: order?.status || 'pending',
    deliveryDate: order?.deliveryDate ? format(new Date(order.deliveryDate), 'yyyy-MM-dd') : '',
    notes: order?.notes || ''
  });

  const customers = mockUsers.filter(u => u.role === 'customer');
  const distributors = mockUsers.filter(u => u.role === 'distributor');
  const salesmen = mockUsers.filter(u => u.role === 'salesman');

  const calculateTotal = () => {
    return formData.products.reduce((total, item) => total + (item.quantity * item.unitPrice), 0);
  };

  const addProduct = () => {
    setFormData({
      ...formData,
      products: [...formData.products, { product: mockProducts[0], quantity: 1, unitPrice: mockProducts[0].price }]
    });
  };

  const removeProduct = (index: number) => {
    setFormData({
      ...formData,
      products: formData.products.filter((_, i) => i !== index)
    });
  };

  const updateProduct = (index: number, field: string, value: any) => {
    const updatedProducts = [...formData.products];
    if (field === 'product') {
      updatedProducts[index] = { ...updatedProducts[index], product: value, unitPrice: value.price };
    } else {
      updatedProducts[index] = { ...updatedProducts[index], [field]: value };
    }
    setFormData({ ...formData, products: updatedProducts });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      deliveryDate: formData.deliveryDate ? new Date(formData.deliveryDate) : undefined,
      totalAmount: calculateTotal()
    });
  };

  const isReadOnly = mode === 'view';

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Customer
          </label>
          <select
            value={formData.customer.id}
            onChange={(e) => setFormData({ ...formData, customer: customers.find(c => c.id === e.target.value)! })}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isReadOnly}
          >
            {customers.map(customer => (
              <option key={customer.id} value={customer.id}>{customer.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Distributor
          </label>
          <select
            value={formData.distributor?.id || ''}
            onChange={(e) => setFormData({ ...formData, distributor: e.target.value ? distributors.find(d => d.id === e.target.value) : undefined })}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isReadOnly}
          >
            <option value="">Select Distributor</option>
            {distributors.map(distributor => (
              <option key={distributor.id} value={distributor.id}>{distributor.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Salesman
          </label>
          <select
            value={formData.salesman.id}
            onChange={(e) => setFormData({ ...formData, salesman: salesmen.find(s => s.id === e.target.value)! })}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isReadOnly}
          >
            {salesmen.map(salesman => (
              <option key={salesman.id} value={salesman.id}>{salesman.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <select
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isReadOnly}
          >
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Delivery Date
          </label>
          <input
            type="date"
            value={formData.deliveryDate}
            onChange={(e) => setFormData({ ...formData, deliveryDate: e.target.value })}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isReadOnly}
          />
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-4">
          <label className="block text-sm font-medium text-gray-700">
            Products
          </label>
          {!isReadOnly && (
            <Button type="button" variant="secondary" size="sm" onClick={addProduct}>
              <Plus className="h-4 w-4 mr-1" />
              Add Product
            </Button>
          )}
        </div>

        <div className="space-y-4">
          {formData.products.map((item, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Product
                  </label>
                  <select
                    value={item.product.id}
                    onChange={(e) => updateProduct(index, 'product', mockProducts.find(p => p.id === e.target.value)!)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                    disabled={isReadOnly}
                  >
                    {mockProducts.map(product => (
                      <option key={product.id} value={product.id}>{product.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updateProduct(index, 'quantity', parseInt(e.target.value))}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                    disabled={isReadOnly}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Unit Price
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={item.unitPrice}
                    onChange={(e) => updateProduct(index, 'unitPrice', parseFloat(e.target.value))}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                    disabled={isReadOnly}
                  />
                </div>

                <div className="flex items-end">
                  <div className="w-full">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Total
                    </label>
                    <div className="text-lg font-semibold text-gray-900">
                      ${(item.quantity * item.unitPrice).toFixed(2)}
                    </div>
                  </div>
                  {!isReadOnly && formData.products.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeProduct(index)}
                      className="ml-2 p-2 text-red-600 hover:bg-red-100 rounded"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <div className="flex justify-between items-center">
            <span className="text-lg font-medium text-gray-900">Total Amount:</span>
            <span className="text-2xl font-bold text-blue-600">${calculateTotal().toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Notes
        </label>
        <textarea
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          rows={3}
          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Additional notes or comments..."
          disabled={isReadOnly}
        />
      </div>

      {!isReadOnly && (
        <div className="flex justify-end space-x-3 pt-4">
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit">
            {mode === 'create' ? 'Create Order' : 'Update Order'}
          </Button>
        </div>
      )}

      {isReadOnly && order && (
        <div className="pt-4 border-t">
          <div className="text-sm text-gray-600">
            <span className="font-medium">Order Date:</span> {format(new Date(order.orderDate), 'PPP')}
          </div>
        </div>
      )}
    </form>
  );
};