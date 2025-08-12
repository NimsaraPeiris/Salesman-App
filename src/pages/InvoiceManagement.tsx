import React, { useState } from 'react';
import { Card } from '../components/UI/Card';
import { Button } from '../components/UI/Button';
import { Badge } from '../components/UI/Badge';
import { Table } from '../components/UI/Table';
import { Modal } from '../components/UI/Modal';
import { Plus, Edit, Trash2, Eye, Download, DollarSign, Clock, AlertTriangle } from 'lucide-react';
import { mockInvoices, mockOrders } from '../data/mockData';
import { Invoice, Order } from '../types';
import { format } from 'date-fns';

export const InvoiceManagement: React.FC = () => {
  const [invoices, setInvoices] = useState(mockInvoices);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'create' | 'edit' | 'view'>('create');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [sortColumn, setSortColumn] = useState<string>('createdAt');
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
    setSelectedInvoice(null);
    setModalType('create');
    setIsModalOpen(true);
  };

  const handleEdit = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setModalType('edit');
    setIsModalOpen(true);
  };

  const handleView = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setModalType('view');
    setIsModalOpen(true);
  };

  const handleDelete = (invoice: Invoice) => {
    if (confirm(`Are you sure you want to delete invoice ${invoice.invoiceNumber}?`)) {
      setInvoices(invoices.filter(i => i.id !== invoice.id));
    }
  };

  const handleStatusChange = (invoice: Invoice, newStatus: Invoice['status']) => {
    const updatedInvoice = { 
      ...invoice, 
      status: newStatus,
      paidDate: newStatus === 'paid' ? new Date() : undefined
    };
    setInvoices(invoices.map(i => 
      i.id === invoice.id ? updatedInvoice : i
    ));
  };

  const handleDownload = (invoice: Invoice) => {
    // Simulate PDF download
    alert(`Downloading invoice ${invoice.invoiceNumber} as PDF...`);
  };

  const filteredInvoices = invoices.filter(invoice => 
    filterStatus === 'all' || invoice.status === filterStatus
  );

  const sortedInvoices = [...filteredInvoices].sort((a, b) => {
    const aVal = a[sortColumn as keyof Invoice];
    const bVal = b[sortColumn as keyof Invoice];
    
    if (sortDirection === 'asc') {
      return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
    } else {
      return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
    }
  });

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'paid': return 'success';
      case 'overdue': return 'danger';
      case 'cancelled': return 'gray';
      default: return 'warning';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid': return DollarSign;
      case 'overdue': return AlertTriangle;
      default: return Clock;
    }
  };

  const isOverdue = (invoice: Invoice) => {
    return invoice.status === 'pending' && new Date() > new Date(invoice.dueDate);
  };

  const columns = [
    {
      key: 'invoiceNumber',
      title: 'Invoice #',
      sortable: true,
    },
    {
      key: 'order',
      title: 'Customer',
      sortable: true,
      render: (value: Order) => value.customer.name
    },
    {
      key: 'amount',
      title: 'Amount',
      sortable: true,
      render: (value: number) => `$${value.toFixed(2)}`
    },
    {
      key: 'taxAmount',
      title: 'Tax',
      sortable: true,
      render: (value: number) => `$${value.toFixed(2)}`
    },
    {
      key: 'totalAmount',
      title: 'Total',
      sortable: true,
      render: (value: number) => `$${value.toFixed(2)}`
    },
    {
      key: 'status',
      title: 'Status',
      sortable: true,
      render: (value: string, invoice: Invoice) => {
        const Icon = getStatusIcon(value);
        const actualStatus = isOverdue(invoice) ? 'overdue' : value;
        return (
          <div className="flex items-center space-x-2">
            <Icon className="h-4 w-4" />
            <Badge variant={getStatusBadgeVariant(actualStatus)}>
              {actualStatus.charAt(0).toUpperCase() + actualStatus.slice(1)}
            </Badge>
          </div>
        );
      }
    },
    {
      key: 'dueDate',
      title: 'Due Date',
      sortable: true,
      render: (value: Date, invoice: Invoice) => (
        <span className={isOverdue(invoice) ? 'text-red-600 font-medium' : ''}>
          {format(new Date(value), 'MMM dd, yyyy')}
        </span>
      )
    },
    {
      key: 'paidDate',
      title: 'Paid Date',
      sortable: true,
      render: (value: Date | undefined) => value ? format(new Date(value), 'MMM dd, yyyy') : '-'
    },
    {
      key: 'actions',
      title: 'Actions',
      sortable: false,
      render: (_: any, invoice: Invoice) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleView(invoice)}
            className="p-1 text-blue-600 hover:bg-blue-100 rounded"
            title="View"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            onClick={() => handleDownload(invoice)}
            className="p-1 text-green-600 hover:bg-green-100 rounded"
            title="Download PDF"
          >
            <Download className="h-4 w-4" />
          </button>
          <button
            onClick={() => handleEdit(invoice)}
            className="p-1 text-gray-600 hover:bg-gray-100 rounded"
            title="Edit"
          >
            <Edit className="h-4 w-4" />
          </button>
          {invoice.status === 'pending' && (
            <button
              onClick={() => handleStatusChange(invoice, 'paid')}
              className="p-1 text-green-600 hover:bg-green-100 rounded"
              title="Mark as Paid"
            >
              <DollarSign className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={() => handleDelete(invoice)}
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
    all: invoices.length,
    pending: invoices.filter(i => i.status === 'pending' && !isOverdue(i)).length,
    overdue: invoices.filter(i => isOverdue(i)).length,
    paid: invoices.filter(i => i.status === 'paid').length,
    cancelled: invoices.filter(i => i.status === 'cancelled').length,
  };

  const totalRevenue = invoices.filter(i => i.status === 'paid').reduce((sum, i) => sum + i.totalAmount, 0);
  const pendingAmount = invoices.filter(i => i.status === 'pending').reduce((sum, i) => sum + i.totalAmount, 0);
  const overdueAmount = invoices.filter(i => isOverdue(i)).reduce((sum, i) => sum + i.totalAmount, 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Invoice Management</h1>
          <p className="text-gray-600">Manage invoices and track payments</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Create Invoice
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">${totalRevenue.toFixed(2)}</p>
            <p className="text-sm text-gray-600">Total Revenue</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-orange-600">${pendingAmount.toFixed(2)}</p>
            <p className="text-sm text-gray-600">Pending Amount</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600">${overdueAmount.toFixed(2)}</p>
            <p className="text-sm text-gray-600">Overdue Amount</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{statusCounts.all}</p>
            <p className="text-sm text-gray-600">Total Invoices</p>
          </div>
        </Card>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-orange-600">{statusCounts.pending}</p>
            <p className="text-sm text-gray-600">Pending</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600">{statusCounts.overdue}</p>
            <p className="text-sm text-gray-600">Overdue</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{statusCounts.paid}</p>
            <p className="text-sm text-gray-600">Paid</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-600">{statusCounts.cancelled}</p>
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
              <option value="paid">Paid</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <Table
          columns={columns}
          data={sortedInvoices}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onSort={handleSort}
        />
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          modalType === 'create' ? 'Create New Invoice' :
          modalType === 'edit' ? 'Edit Invoice' : 'Invoice Details'
        }
        size="lg"
      >
        <InvoiceForm
          invoice={selectedInvoice}
          mode={modalType}
          onSubmit={(invoiceData) => {
            if (modalType === 'create') {
              const newInvoice: Invoice = {
                ...invoiceData,
                id: Date.now().toString(),
                invoiceNumber: `INV-${new Date().getFullYear()}-${String(invoices.length + 1).padStart(3, '0')}`,
                createdAt: new Date()
              };
              setInvoices([...invoices, newInvoice]);
            } else if (modalType === 'edit' && selectedInvoice) {
              setInvoices(invoices.map(i => 
                i.id === selectedInvoice.id ? { ...selectedInvoice, ...invoiceData } : i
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

interface InvoiceFormProps {
  invoice: Invoice | null;
  mode: 'create' | 'edit' | 'view';
  onSubmit: (data: Partial<Invoice>) => void;
  onCancel: () => void;
}

const InvoiceForm: React.FC<InvoiceFormProps> = ({ invoice, mode, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    order: invoice?.order || mockOrders[0],
    amount: invoice?.amount || 0,
    taxAmount: invoice?.taxAmount || 0,
    status: invoice?.status || 'pending',
    dueDate: invoice?.dueDate ? format(new Date(invoice.dueDate), 'yyyy-MM-dd') : format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
    paidDate: invoice?.paidDate ? format(new Date(invoice.paidDate), 'yyyy-MM-dd') : ''
  });

  const calculateTotalAmount = () => {
    return formData.amount + formData.taxAmount;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      totalAmount: calculateTotalAmount(),
      dueDate: new Date(formData.dueDate),
      paidDate: formData.paidDate ? new Date(formData.paidDate) : undefined
    });
  };

  const isReadOnly = mode === 'view';

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Order
          </label>
          <select
            value={formData.order.id}
            onChange={(e) => {
              const selectedOrder = mockOrders.find(o => o.id === e.target.value)!;
              setFormData({ 
                ...formData, 
                order: selectedOrder,
                amount: selectedOrder.totalAmount,
                taxAmount: selectedOrder.totalAmount * 0.1 // 10% tax
              });
            }}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isReadOnly}
          >
            {mockOrders.map(order => (
              <option key={order.id} value={order.id}>
                Order #{order.id} - {order.customer.name}
              </option>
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
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Amount ($)
          </label>
          <input
            type="number"
            step="0.01"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
            disabled={isReadOnly}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tax Amount ($)
          </label>
          <input
            type="number"
            step="0.01"
            value={formData.taxAmount}
            onChange={(e) => setFormData({ ...formData, taxAmount: parseFloat(e.target.value) || 0 })}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
            disabled={isReadOnly}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Due Date
          </label>
          <input
            type="date"
            value={formData.dueDate}
            onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
            disabled={isReadOnly}
          />
        </div>

        {formData.status === 'paid' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Paid Date
            </label>
            <input
              type="date"
              value={formData.paidDate}
              onChange={(e) => setFormData({ ...formData, paidDate: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={isReadOnly}
            />
          </div>
        )}
      </div>

      <div className="p-4 bg-gray-50 rounded-lg">
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">Subtotal:</span>
            <span className="text-sm font-medium">${formData.amount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">Tax:</span>
            <span className="text-sm font-medium">${formData.taxAmount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between border-t pt-2">
            <span className="text-lg font-medium text-gray-900">Total Amount:</span>
            <span className="text-xl font-bold text-blue-600">${calculateTotalAmount().toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Order Details */}
      <div className="border-t pt-4">
        <h4 className="text-sm font-medium text-gray-900 mb-3">Order Details</h4>
        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium text-gray-700">Customer:</span>
              <span className="ml-2 text-gray-600">{formData.order.customer.name}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Order Date:</span>
              <span className="ml-2 text-gray-600">{format(new Date(formData.order.orderDate), 'MMM dd, yyyy')}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Salesman:</span>
              <span className="ml-2 text-gray-600">{formData.order.salesman.name}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Order Status:</span>
              <span className="ml-2">
                <Badge variant={formData.order.status === 'delivered' ? 'success' : 'warning'}>
                  {formData.order.status.charAt(0).toUpperCase() + formData.order.status.slice(1)}
                </Badge>
              </span>
            </div>
          </div>
        </div>
      </div>

      {!isReadOnly && (
        <div className="flex justify-end space-x-3 pt-4">
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit">
            {mode === 'create' ? 'Create Invoice' : 'Update Invoice'}
          </Button>
        </div>
      )}

      {isReadOnly && invoice && (
        <div className="pt-4 border-t">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium text-gray-700">Invoice Number:</span>
              <span className="ml-2 text-gray-600">{invoice.invoiceNumber}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Created:</span>
              <span className="ml-2 text-gray-600">{format(new Date(invoice.createdAt), 'PPP')}</span>
            </div>
          </div>
        </div>
      )}
    </form>
  );
};