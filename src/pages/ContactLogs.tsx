import React, { useState } from 'react';
import { Card } from '../components/UI/Card';
import { Button } from '../components/UI/Button';
import { Badge } from '../components/UI/Badge';
import { Table } from '../components/UI/Table';
import { Modal } from '../components/UI/Modal';
import { Plus, Edit, Trash2, Eye, Phone, PhoneOff, Clock, CheckCircle } from 'lucide-react';
import { mockContactLogs, mockUsers } from '../data/mockData';
import { ContactLog, User } from '../types';
import { format } from 'date-fns';

export const ContactLogs: React.FC = () => {
  const [contactLogs, setContactLogs] = useState(mockContactLogs);
  const [selectedLog, setSelectedLog] = useState<ContactLog | null>(null);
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
    setSelectedLog(null);
    setModalType('create');
    setIsModalOpen(true);
  };

  const handleEdit = (log: ContactLog) => {
    setSelectedLog(log);
    setModalType('edit');
    setIsModalOpen(true);
  };

  const handleView = (log: ContactLog) => {
    setSelectedLog(log);
    setModalType('view');
    setIsModalOpen(true);
  };

  const handleDelete = (log: ContactLog) => {
    if (confirm('Are you sure you want to delete this contact log?')) {
      setContactLogs(contactLogs.filter(l => l.id !== log.id));
    }
  };

  const handleRetryNow = (log: ContactLog) => {
    const updatedLog = {
      ...log,
      status: 'successful' as const,
      nextRetryTime: undefined,
      notes: (log.notes || '') + '\n[Admin Override] Marked as successful'
    };
    setContactLogs(contactLogs.map(l => l.id === log.id ? updatedLog : l));
  };

  const filteredLogs = contactLogs.filter(log => 
    filterStatus === 'all' || log.status === filterStatus
  );

  const sortedLogs = [...filteredLogs].sort((a, b) => {
    const aVal = a[sortColumn as keyof ContactLog];
    const bVal = b[sortColumn as keyof ContactLog];
    
    if (sortDirection === 'asc') {
      return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
    } else {
      return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
    }
  });

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'successful': return 'success';
      case 'failed': return 'danger';
      case 'no_answer': return 'warning';
      case 'busy': return 'gray';
      default: return 'gray';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'successful': return CheckCircle;
      case 'failed': return PhoneOff;
      case 'no_answer': return Phone;
      case 'busy': return Clock;
      default: return Phone;
    }
  };

  const columns = [
    {
      key: 'salesman',
      title: 'Salesman',
      sortable: true,
      render: (value: User) => value.name
    },
    {
      key: 'distributor',
      title: 'Distributor',
      sortable: true,
      render: (value: User) => value.name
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
              {value.replace('_', ' ').charAt(0).toUpperCase() + value.replace('_', ' ').slice(1)}
            </Badge>
          </div>
        );
      }
    },
    {
      key: 'reason',
      title: 'Reason',
      sortable: false,
      render: (value: string | undefined) => value || '-'
    },
    {
      key: 'createdAt',
      title: 'Contact Time',
      sortable: true,
      render: (value: Date) => format(new Date(value), 'MMM dd, yyyy HH:mm')
    },
    {
      key: 'nextRetryTime',
      title: 'Next Retry',
      sortable: true,
      render: (value: Date | undefined) => {
        if (!value) return '-';
        const isOverdue = new Date() > new Date(value);
        return (
          <span className={isOverdue ? 'text-red-600 font-medium' : ''}>
            {format(new Date(value), 'MMM dd, yyyy HH:mm')}
          </span>
        );
      }
    },
    {
      key: 'actions',
      title: 'Actions',
      sortable: false,
      render: (_: any, log: ContactLog) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleView(log)}
            className="p-1 text-blue-600 hover:bg-blue-100 rounded"
            title="View"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            onClick={() => handleEdit(log)}
            className="p-1 text-gray-600 hover:bg-gray-100 rounded"
            title="Edit"
          >
            <Edit className="h-4 w-4" />
          </button>
          {log.status === 'failed' && log.nextRetryTime && (
            <button
              onClick={() => handleRetryNow(log)}
              className="p-1 text-green-600 hover:bg-green-100 rounded"
              title="Mark as Successful"
            >
              <CheckCircle className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={() => handleDelete(log)}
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
    all: contactLogs.length,
    successful: contactLogs.filter(l => l.status === 'successful').length,
    failed: contactLogs.filter(l => l.status === 'failed').length,
    no_answer: contactLogs.filter(l => l.status === 'no_answer').length,
    busy: contactLogs.filter(l => l.status === 'busy').length,
  };

  const overdueRetries = contactLogs.filter(l => 
    l.nextRetryTime && new Date() > new Date(l.nextRetryTime)
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Contact Logs</h1>
          <p className="text-gray-600">Track salesman-distributor contact attempts</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Add Contact Log
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{statusCounts.all}</p>
            <p className="text-sm text-gray-600">Total Contacts</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{statusCounts.successful}</p>
            <p className="text-sm text-gray-600">Successful</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600">{statusCounts.failed}</p>
            <p className="text-sm text-gray-600">Failed</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-orange-600">{statusCounts.no_answer}</p>
            <p className="text-sm text-gray-600">No Answer</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-600">{overdueRetries}</p>
            <p className="text-sm text-gray-600">Overdue Retries</p>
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
              <option value="successful">Successful</option>
              <option value="failed">Failed</option>
              <option value="no_answer">No Answer</option>
              <option value="busy">Busy</option>
            </select>
          </div>
        </div>

        <Table
          columns={columns}
          data={sortedLogs}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onSort={handleSort}
        />
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          modalType === 'create' ? 'Add Contact Log' :
          modalType === 'edit' ? 'Edit Contact Log' : 'Contact Log Details'
        }
        size="lg"
      >
        <ContactLogForm
          log={selectedLog}
          mode={modalType}
          onSubmit={(logData) => {
            if (modalType === 'create') {
              const newLog: ContactLog = {
                ...logData,
                id: Date.now().toString(),
                createdAt: new Date()
              };
              setContactLogs([...contactLogs, newLog]);
            } else if (modalType === 'edit' && selectedLog) {
              setContactLogs(contactLogs.map(l => 
                l.id === selectedLog.id ? { ...selectedLog, ...logData } : l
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

interface ContactLogFormProps {
  log: ContactLog | null;
  mode: 'create' | 'edit' | 'view';
  onSubmit: (data: Partial<ContactLog>) => void;
  onCancel: () => void;
}

const ContactLogForm: React.FC<ContactLogFormProps> = ({ log, mode, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    salesman: log?.salesman || mockUsers.find(u => u.role === 'salesman')!,
    distributor: log?.distributor || mockUsers.find(u => u.role === 'distributor')!,
    status: log?.status || 'failed',
    reason: log?.reason || '',
    nextRetryTime: log?.nextRetryTime ? format(new Date(log.nextRetryTime), "yyyy-MM-dd'T'HH:mm") : '',
    notes: log?.notes || ''
  });

  const salesmen = mockUsers.filter(u => u.role === 'salesman');
  const distributors = mockUsers.filter(u => u.role === 'distributor');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      nextRetryTime: formData.nextRetryTime ? new Date(formData.nextRetryTime) : undefined
    });
  };

  const isReadOnly = mode === 'view';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
            Distributor
          </label>
          <select
            value={formData.distributor.id}
            onChange={(e) => setFormData({ ...formData, distributor: distributors.find(d => d.id === e.target.value)! })}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isReadOnly}
          >
            {distributors.map(distributor => (
              <option key={distributor.id} value={distributor.id}>{distributor.name}</option>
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
            <option value="successful">Successful</option>
            <option value="failed">Failed</option>
            <option value="no_answer">No Answer</option>
            <option value="busy">Busy</option>
          </select>
        </div>

        {formData.status !== 'successful' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Next Retry Time
            </label>
            <input
              type="datetime-local"
              value={formData.nextRetryTime}
              onChange={(e) => setFormData({ ...formData, nextRetryTime: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={isReadOnly}
            />
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Reason
        </label>
        <input
          type="text"
          value={formData.reason}
          onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Reason for contact status..."
          disabled={isReadOnly}
        />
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
            {mode === 'create' ? 'Create Log' : 'Update Log'}
          </Button>
        </div>
      )}

      {isReadOnly && log && (
        <div className="pt-4 border-t">
          <div className="text-sm text-gray-600">
            <span className="font-medium">Contact Time:</span> {format(new Date(log.createdAt), 'PPP p')}
          </div>
        </div>
      )}
    </form>
  );
};