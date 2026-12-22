import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { 
  Plus, 
  QrCode, 
  RefreshCw, 
  Pencil, 
  Trash2, 
  Download, 
  Search, 
  X, 
  Users,
  User,
  CheckCircle,
  AlertCircle,
  Leaf,
  Grid3X3,
  List,
  Printer,
  KeyRound,
  LayoutGrid
} from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import api from '../../lib/api.js';

export default function AdminTables() {
  const queryClient = useQueryClient();
  const [modal, setModal] = useState(null);
  const [qrModal, setQrModal] = useState(null);
  const [form, setForm] = useState({ number: '', capacity: 4, waiterId: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid');

  const { data: tables = [], isLoading } = useQuery({
    queryKey: ['admin-tables'],
    queryFn: () => api.get('/tables').then((r) => r.data),
  });

  const { data: waiters = [] } = useQuery({
    queryKey: ['waiters'],
    queryFn: () => api.get('/admin/staff?role=WAITER').then((r) => r.data),
  });

  const saveMutation = useMutation({
    mutationFn: () => modal === 'create'
      ? api.post('/tables', { ...form, number: parseInt(form.number) })
      : api.put(`/tables/${modal.id}`, form),
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['admin-tables'] }); 
      toast.success('✅ Table saved successfully!'); 
      setModal(null); 
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to save table'),
  });

  const regenMutation = useMutation({
    mutationFn: (id) => api.post(`/tables/${id}/regenerate-qr`),
    onSuccess: (res) => { 
      queryClient.invalidateQueries({ queryKey: ['admin-tables'] }); 
      setQrModal(res.data); 
      toast.success('📱 QR code regenerated'); 
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to regenerate QR'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/tables/${id}`),
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['admin-tables'] }); 
      toast.success('🗑️ Table deleted'); 
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete table'),
  });

  const downloadQr = (table) => {
    const a = document.createElement('a');
    a.href = table.qrCode;
    a.download = `table-${table.number}-qr.png`;
    a.click();
    toast.success('📥 QR code downloaded');
  };

  const printCard = (table) => {
    // Read token from Zustand persist store in localStorage
    let token = '';
    try {
      const stored = JSON.parse(localStorage.getItem('gh-auth') || '{}');
      token = stored?.state?.token || '';
    } catch { /* ignore */ }
    const base = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    const url = `${base}/api/tables/${table.id}/print?token=${encodeURIComponent(token)}`;
    const w = window.open(url, '_blank');
    if (!w) toast.error('Pop-up blocked. Please allow pop-ups for this site.');
  };

  const open = (table = null) => {
    setForm(table ? { 
      number: table.number, 
      capacity: table.capacity, 
      waiterId: table.waiterId || '' 
    } : { number: '', capacity: 4, waiterId: '' });
    setModal(table || 'create');
  };

  const closeModal = () => {
    setModal(null);
    setForm({ number: '', capacity: 4, waiterId: '' });
  };

  const filteredTables = tables.filter(table => {
    const matchesSearch = table.number.toString().includes(searchTerm) ||
      table.waiter?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' ||
      (statusFilter === 'available' && table.status === 'AVAILABLE') ||
      (statusFilter === 'occupied' && table.status === 'OCCUPIED');
    return matchesSearch && matchesStatus;
  });

  const totalTables = tables.length;
  const availableTables = tables.filter(t => t.status === 'AVAILABLE').length;
  const busyTables = tables.filter(t => t.status === 'OCCUPIED').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f5f0] to-[#e8f0e8] p-4 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl shadow-[#006633]/10 border border-[#006633]/20 p-4 sm:p-6 animate-fadeInUp">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg shadow-[#006633]/20 flex-shrink-0">
                <LayoutGrid className="text-white" size={24} />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-gray-800 flex flex-wrap items-center gap-2">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#006633] to-[#004d26]">Tables</span>
                  <span className="text-sm sm:text-base font-normal text-gray-400">QR Management</span>
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 flex items-center gap-2">
                  <Leaf size={12} className="text-[#006633]" />
                  Manage your restaurant tables and QR codes
                </p>
              </div>
            </div>
            <button 
              onClick={() => open()} 
              className="w-full sm:w-auto bg-[#006633] text-white font-bold px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-[#006633]/20 hover:shadow-[#006633]/30 transition-all duration-300 hover:scale-105"
            >
              <Plus size={18} />
              <span>Add Table</span>
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 animate-fadeInUp animation-delay-100">
          {[
            { label: 'Total Tables', value: totalTables, icon: <LayoutGrid size={16} />, color: 'from-[#006633] to-[#004d26]' },
            { label: 'Available', value: availableTables, icon: <CheckCircle size={16} />, color: 'from-green-500 to-emerald-500' },
            { label: 'Busy', value: busyTables, icon: <AlertCircle size={16} />, color: 'from-red-500 to-red-600' },
            { label: 'Waiters', value: waiters.filter(w => w.isActive).length, icon: <User size={16} />, color: 'from-blue-500 to-indigo-500' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-lg shadow-[#006633]/5 border border-[#006633]/10">
              <div className="flex items-center justify-between">
                <div className={`w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br ${stat.color} rounded-lg sm:rounded-xl flex items-center justify-center text-white`}>
                  {stat.icon}
                </div>
                <span className="text-lg sm:text-2xl font-extrabold text-gray-800">{stat.value}</span>
              </div>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Search & Filters - Responsive */}
        <div className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-[#006633]/10 shadow-sm animate-fadeInUp animation-delay-200">
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#006633]" size={16} />
              <input
                type="text"
                placeholder="Search by table number or waiter..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 sm:py-3 text-sm bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
              />
              {searchTerm && (
                <button 
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X size={16} />
                </button>
              )}
            </div>
            
            <div className="flex flex-wrap gap-2">
              <select 
                className="px-3 sm:px-4 py-2.5 sm:py-3 text-sm bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] outline-none text-gray-700 flex-1 sm:flex-none"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="available">🟢 Available</option>
                <option value="occupied">🔴 Occupied</option>
              </select>

              <div className="flex gap-1">
                <button 
                  onClick={() => setViewMode('grid')}
                  className={`p-2.5 rounded-xl transition-all duration-200 ${
                    viewMode === 'grid' 
                      ? 'bg-[#006633] text-white shadow-lg shadow-[#006633]/20' 
                      : 'bg-[#f8faf8] text-gray-500 hover:bg-[#f0f5f0] border-2 border-[#006633]/20'
                  }`}
                >
                  <Grid3X3 size={16} />
                </button>
                <button 
                  onClick={() => setViewMode('list')}
                  className={`p-2.5 rounded-xl transition-all duration-200 ${
                    viewMode === 'list' 
                      ? 'bg-[#006633] text-white shadow-lg shadow-[#006633]/20' 
                      : 'bg-[#f8faf8] text-gray-500 hover:bg-[#f0f5f0] border-2 border-[#006633]/20'
                  }`}
                >
                  <List size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Tables Grid/List */}
        {isLoading ? (
          <div className="bg-white rounded-2xl sm:rounded-3xl p-8 sm:p-12 shadow-xl shadow-[#006633]/10 border border-[#006633]/20 flex items-center justify-center">
            <LoadingSpinner className="py-20" size="lg" />
          </div>
        ) : filteredTables.length === 0 ? (
          <div className="bg-white rounded-2xl sm:rounded-3xl p-8 sm:p-12 text-center shadow-xl shadow-[#006633]/10 border border-[#006633]/20 animate-fadeInUp animation-delay-300">
            <div className="text-5xl sm:text-6xl mb-4">🪑</div>
            <h3 className="text-lg sm:text-xl font-bold text-gray-700">No tables found</h3>
            <p className="text-sm sm:text-base text-gray-400 mt-2">Try adjusting your search or add a new table</p>
            <button 
              onClick={() => open()} 
              className="mt-4 px-4 sm:px-6 py-2 bg-[#006633] text-white rounded-xl hover:bg-[#004d26] transition-colors text-sm sm:text-base"
            >
              <Plus size={16} className="inline mr-1" /> Add Table
            </button>
          </div>
        ) : (
          <div className={`grid ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1'} gap-3 sm:gap-4 animate-fadeInUp animation-delay-300`}>
            {filteredTables.map((table, index) => (
              <div 
                key={table.id} 
                className={`bg-white rounded-xl sm:rounded-2xl shadow-lg shadow-[#006633]/5 border border-[#006633]/10 hover:shadow-xl hover:shadow-[#006633]/10 transition-all duration-300 hover:-translate-y-1 overflow-hidden ${
                  viewMode === 'list' ? 'flex flex-col sm:flex-row items-start sm:items-center gap-0' : ''
                }`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {/* Colour strip */}
                <div className={`h-1 ${viewMode === 'list' ? 'hidden' : 'block'} ${table.status === 'AVAILABLE' ? 'bg-gradient-to-r from-green-400 to-emerald-500' : 'bg-gradient-to-r from-orange-400 to-red-500'}`} />

                <div className={`${viewMode === 'list' ? 'flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 w-full' : 'p-4 sm:p-5'}`}>

                  {/* Top row: number badge + status */}
                  <div className={`flex items-center justify-between w-full ${viewMode === 'list' ? 'sm:w-auto sm:min-w-[110px]' : 'mb-3'}`}>
                    <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center text-xl sm:text-2xl font-extrabold flex-shrink-0 ${
                      table.status === 'AVAILABLE' 
                        ? 'bg-green-100 text-green-700 border-2 border-green-200' 
                        : 'bg-orange-100 text-orange-700 border-2 border-orange-200'
                    }`}>
                      {String(table.number).padStart(2, '0')}
                    </div>
                    <span className={`ml-3 px-2.5 py-1 rounded-full text-xs font-semibold ${
                      table.status === 'AVAILABLE' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-orange-100 text-orange-700'
                    }`}>
                      {table.status === 'AVAILABLE' ? '🟢 Free' : '🟡 Occupied'}
                    </span>
                  </div>

                  {/* Table code + waiter */}
                  <div className={`flex-1 w-full ${viewMode === 'list' ? '' : 'mb-3'}`}>
                    {table.tableCode && (
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <KeyRound size={13} className="text-[#006633] flex-shrink-0" />
                        <span className="font-mono font-bold text-[#006633] tracking-widest text-sm">
                          {table.tableCode}
                        </span>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Users size={12} className="text-[#006633]" />
                        Cap: <span className="font-semibold text-gray-700">{table.capacity}</span>
                      </span>
                      {table.waiter ? (
                        <span className="flex items-center gap-1">
                          <User size={12} className="text-[#006633]" />
                          <span className="font-semibold text-gray-700">{table.waiter.name}</span>
                        </span>
                      ) : (
                        <span className="text-gray-400 italic">No waiter</span>
                      )}
                    </div>
                  </div>

                  {/* QR thumbnail — grid only */}
                  {viewMode === 'grid' && table.qrCode && (
                    <div className="flex justify-center mb-3">
                      <img 
                        src={table.qrCode} 
                        alt={`QR Table ${table.number}`} 
                        className="w-24 h-24 sm:w-28 sm:h-28 object-contain rounded-lg border border-[#006633]/10 p-1 cursor-pointer hover:scale-105 transition-transform"
                        onClick={() => setQrModal(table)}
                      />
                    </div>
                  )}

                  {/* QR thumbnail — list only */}
                  {viewMode === 'list' && table.qrCode && (
                    <div className="flex-shrink-0">
                      <img 
                        src={table.qrCode} 
                        alt={`QR Table ${table.number}`} 
                        className="w-14 h-14 object-contain rounded-lg border border-[#006633]/10 p-1 cursor-pointer hover:scale-105 transition-transform"
                        onClick={() => setQrModal(table)}
                      />
                    </div>
                  )}

                  {/* Action buttons */}
                  <div className={`flex flex-wrap gap-1 sm:gap-1.5 ${viewMode === 'list' ? 'sm:ml-auto' : 'border-t border-[#006633]/5 pt-3'}`}>
                    <ActionBtn onClick={() => setQrModal(table)} title="View QR" color="text-[#006633]">
                      <QrCode size={14} />
                    </ActionBtn>
                    <ActionBtn onClick={() => downloadQr(table)} title="Download QR" color="text-blue-600">
                      <Download size={14} />
                    </ActionBtn>
                    <ActionBtn onClick={() => printCard(table)} title="Print Card" color="text-purple-600">
                      <Printer size={14} />
                    </ActionBtn>
                    <ActionBtn onClick={() => regenMutation.mutate(table.id)} title="Regenerate QR" color="text-amber-600">
                      <RefreshCw size={14} />
                    </ActionBtn>
                    <ActionBtn onClick={() => open(table)} title="Edit" color="text-[#006633]">
                      <Pencil size={14} />
                    </ActionBtn>
                    <ActionBtn
                      onClick={() => { 
                        if (confirm(`Delete Table ${table.number}?\nThis will remove the table and its QR code.`)) 
                          deleteMutation.mutate(table.id); 
                      }} 
                      title="Delete"
                      color="text-red-400 hover:text-red-600"
                      hoverBg="hover:bg-red-50"
                    >
                      <Trash2 size={14} />
                    </ActionBtn>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        {filteredTables.length > 0 && (
          <div className="text-center text-xs sm:text-sm text-gray-500 animate-fadeInUp animation-delay-400">
            <span className="bg-white/80 backdrop-blur-sm px-4 sm:px-6 py-2 sm:py-3 rounded-full border border-[#006633]/10 shadow-sm">
              <Leaf size={12} className="inline mr-1 text-[#006633]" />
              Showing <span className="font-bold text-[#006633]">{filteredTables.length}</span> of {tables.length} tables
            </span>
          </div>
        )}

        {/* Table Form Modal */}
        {modal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
            <div className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-sm sm:max-w-md p-5 sm:p-8 shadow-2xl border border-[#006633]/20 animate-scaleIn max-h-[90vh] overflow-y-auto">
              <div className="flex items-center gap-3 mb-5 sm:mb-6">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg shadow-[#006633]/20 flex-shrink-0">
                  {modal === 'create' ? (
                    <Plus className="text-white" size={18} />
                  ) : (
                    <Pencil className="text-white" size={18} />
                  )}
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-gray-800">
                    {modal === 'create' ? 'Add Table' : `Edit Table ${modal.number}`}
                  </h2>
                  <p className="text-xs text-gray-400">
                    {modal === 'create' ? 'Add a new table to your restaurant' : 'Update table information'}
                  </p>
                </div>
              </div>

              <div className="space-y-3 sm:space-y-4">
                {modal === 'create' && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1.5">
                      Table Number <span className="text-red-500">*</span>
                    </label>
                    <input 
                      className="w-full px-4 py-2.5 sm:py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
                      type="number" 
                      placeholder="1" 
                      value={form.number} 
                      onChange={(e) => setForm((f) => ({ ...f, number: e.target.value }))} 
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1.5">
                    <Users size={14} className="inline mr-1" /> Capacity
                  </label>
                  <input 
                    className="w-full px-4 py-2.5 sm:py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
                    type="number" 
                    placeholder="4" 
                    value={form.capacity} 
                    onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))} 
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1.5">
                    <User size={14} className="inline mr-1" /> Assigned Waiter
                  </label>
                  <select 
                    className="w-full px-4 py-2.5 sm:py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
                    value={form.waiterId} 
                    onChange={(e) => setForm((f) => ({ ...f, waiterId: e.target.value }))}
                  >
                    <option value="">No waiter assigned</option>
                    {waiters.filter((w) => w.isActive).map((w) => (
                      <option key={w.id} value={w.id}>{w.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-3 mt-5 sm:mt-8">
                <button 
                  onClick={closeModal} 
                  className="flex-1 px-4 sm:px-6 py-2.5 sm:py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-all duration-200 text-sm sm:text-base"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => saveMutation.mutate()} 
                  disabled={saveMutation.isPending || (modal === 'create' && !form.number)} 
                  className={`flex-1 px-4 sm:px-6 py-2.5 sm:py-3 bg-[#006633] text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-[#006633]/20 text-sm sm:text-base ${
                    saveMutation.isPending || (modal === 'create' && !form.number)
                      ? 'opacity-50 cursor-not-allowed' 
                      : 'hover:scale-105 hover:shadow-[#006633]/30'
                  }`}
                >
                  {saveMutation.isPending ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      Saving...
                    </span>
                  ) : (
                    'Save Table'
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* QR View Modal */}
        {qrModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
            <div className="bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-center shadow-2xl border border-[#006633]/20 animate-scaleIn max-w-sm w-full">
              {/* Header */}
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-xl flex items-center justify-center shadow-lg shadow-[#006633]/20 flex-shrink-0">
                  <QrCode className="text-white" size={18} />
                </div>
                <div className="text-left">
                  <h2 className="text-lg sm:text-xl font-extrabold text-gray-800">
                    Table {String(qrModal.number).padStart(2, '0')}
                  </h2>
                  {qrModal.tableCode && (
                    <div className="flex items-center gap-1 mt-0.5">
                      <KeyRound size={12} className="text-[#006633]" />
                      <span className="font-mono font-bold text-[#006633] text-sm tracking-widest">
                        {qrModal.tableCode}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              
              {/* QR code */}
              <div className="bg-white p-3 sm:p-4 rounded-xl border-2 border-[#006633]/10 inline-block mx-auto">
                <img src={qrModal.qrCode} alt="QR" className="w-48 h-48 sm:w-56 sm:h-56 object-contain" />
              </div>
              
              {qrModal.tableCode && (
                <div className="mt-3 bg-[#f0f5f0] rounded-xl px-4 py-2 inline-block">
                  <p className="text-xs text-gray-500">Enter code manually</p>
                  <p className="font-mono font-extrabold text-[#006633] text-xl tracking-widest">
                    {qrModal.tableCode}
                  </p>
                </div>
              )}
              
              <p className="text-xs text-gray-400 mt-2">Scan QR or enter code to start ordering</p>
              
              <div className="grid grid-cols-3 gap-2 mt-5">
                <button 
                  onClick={() => setQrModal(null)} 
                  className="px-3 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-all text-sm"
                >
                  Close
                </button>
                <button 
                  onClick={() => downloadQr(qrModal)} 
                  className="px-3 py-2.5 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-xl transition-all shadow-lg shadow-blue-200 text-sm flex items-center justify-center gap-1"
                >
                  <Download size={14} />
                  Save
                </button>
                <button 
                  onClick={() => printCard(qrModal)} 
                  className="px-3 py-2.5 bg-[#006633] hover:bg-[#004d26] text-white font-semibold rounded-xl transition-all shadow-lg shadow-[#006633]/20 text-sm flex items-center justify-center gap-1"
                >
                  <Printer size={14} />
                  Print
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fadeInUp {
          animation: fadeInUp 0.5s ease-out forwards;
          opacity: 0;
        }
        .animate-scaleIn {
          animation: scaleIn 0.3s ease-out forwards;
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
        .animation-delay-100 {
          animation-delay: 0.1s;
          opacity: 0;
        }
        .animation-delay-200 {
          animation-delay: 0.2s;
          opacity: 0;
        }
        .animation-delay-300 {
          animation-delay: 0.3s;
          opacity: 0;
        }
        .animation-delay-400 {
          animation-delay: 0.4s;
          opacity: 0;
        }
        [style*="animation-delay"] {
          opacity: 0;
          animation: fadeInUp 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
}

// Small reusable icon button
function ActionBtn({ onClick, title, color, hoverBg = 'hover:bg-[#f0f5f0]', children }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`p-1.5 sm:p-2 ${hoverBg} rounded-lg transition-all hover:scale-110 ${color}`}
    >
      {children}
    </button>
  );
}
