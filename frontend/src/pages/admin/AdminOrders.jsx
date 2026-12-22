import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { 
  Eye, 
  CheckCircle, 
  XCircle, 
  Truck, 
  User, 
  Search, 
  Filter, 
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  DollarSign,
  Package,
  MapPin,
  Phone,
  Mail,
  Leaf,
  AlertCircle
} from 'lucide-react';
import StatusBadge from '../../components/StatusBadge.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import api from '../../lib/api.js';
import { formatCurrency, formatDate } from '../../lib/utils.js';

export default function AdminOrders() {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({ status: '', type: '', page: 1, search: '' });
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [assignModal, setAssignModal] = useState(null);
  const [driverId, setDriverId] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', filters],
    queryFn: () => {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.type) params.append('type', filters.type);
      if (filters.search) params.append('search', filters.search);
      params.append('page', filters.page);
      return api.get(`/admin/orders?${params}`).then((r) => r.data);
    },
  });

  const { data: drivers = [] } = useQuery({
    queryKey: ['drivers'],
    queryFn: () => api.get('/admin/staff?role=DRIVER').then((r) => r.data),
  });

  const verifyMutation = useMutation({
    mutationFn: (id) => api.post(`/admin/orders/${id}/verify-payment`),
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] }); 
      toast.success('✅ Payment verified successfully!'); 
      setSelectedOrder(null); 
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to verify payment'),
  });

  const rejectMutation = useMutation({
    mutationFn: (id) => api.post(`/admin/orders/${id}/reject-payment`, { reason: 'Payment rejected by admin' }),
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] }); 
      toast.success('❌ Payment rejected'); 
      setSelectedOrder(null); 
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to reject payment'),
  });

  const assignMutation = useMutation({
    mutationFn: ({ orderId, driverId }) => api.post(`/admin/orders/${orderId}/assign-driver`, { driverId }),
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] }); 
      toast.success('🚚 Driver assigned successfully!'); 
      setAssignModal(null); 
      setDriverId('');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to assign driver'),
  });

  const orders = data?.orders || [];
  const totalPages = data?.totalPages || 1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f5f0] to-[#e8f0e8] p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-3xl shadow-2xl shadow-[#006633]/10 border border-[#006633]/20 p-6 animate-fadeInUp">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-2xl flex items-center justify-center shadow-lg shadow-[#006633]/20">
                <Package className="text-white" size={28} />
              </div>
              <div>
                <h1 className="text-3xl font-extrabold text-gray-800 flex items-center gap-2">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#006633] to-[#004d26]">Orders</span> Management
                </h1>
                <p className="text-gray-500 text-sm flex items-center gap-2">
                  <Leaf size={14} className="text-[#006633]" />
                  Track and manage all restaurant orders
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="bg-[#f0f5f0] text-[#006633] font-bold px-4 py-2 rounded-xl text-sm">
                {orders.length} Orders
              </span>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-4 border border-[#006633]/10 shadow-sm animate-fadeInUp animation-delay-100">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#006633]" size={18} />
              <input
                type="text"
                placeholder="Search by order number or customer name..."
                value={filters.search}
                onChange={(e) => setFilters(f => ({ ...f, search: e.target.value, page: 1 }))}
                className="w-full pl-10 pr-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
              />
            </div>
            
            <div className="flex flex-wrap gap-2">
              <select 
                className="px-4 py-2.5 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] outline-none text-gray-700 text-sm"
                value={filters.status}
                onChange={(e) => setFilters(f => ({ ...f, status: e.target.value, page: 1 }))}
              >
                <option value="">All Statuses</option>
                {['PENDING','WAITING_FOR_PAYMENT_VERIFICATION','ACCEPTED','CONFIRMED','PREPARING','READY','OUT_FOR_DELIVERY','DELIVERED','COMPLETED','CANCELLED'].map((s) => (
                  <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                ))}
              </select>

              <select 
                className="px-4 py-2.5 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] outline-none text-gray-700 text-sm"
                value={filters.type}
                onChange={(e) => setFilters(f => ({ ...f, type: e.target.value, page: 1 }))}
              >
                <option value="">All Types</option>
                <option value="DINE_IN">🍽️ Dine-in</option>
                <option value="DELIVERY">🚚 Delivery</option>
              </select>

              <button className="px-4 py-2.5 bg-[#006633] text-white rounded-xl hover:bg-[#004d26] transition-colors flex items-center gap-2">
                <Filter size={16} />
                <span className="hidden sm:inline">Apply</span>
              </button>
            </div>
          </div>
        </div>

        {/* Orders Table */}
        {isLoading ? (
          <div className="bg-white rounded-3xl p-12 shadow-xl shadow-[#006633]/10 border border-[#006633]/20 flex items-center justify-center">
            <LoadingSpinner className="py-20" size="lg" />
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center shadow-xl shadow-[#006633]/10 border border-[#006633]/20">
            <div className="text-6xl mb-4">📦</div>
            <h3 className="text-xl font-bold text-gray-700">No orders found</h3>
            <p className="text-gray-400 mt-2">Try adjusting your filters or search terms</p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl shadow-xl shadow-[#006633]/10 border border-[#006633]/20 overflow-hidden animate-fadeInUp animation-delay-200">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-[#f0f5f0] to-[#e8f0e8] border-b-2 border-[#006633]/10">
                    <th className="px-6 py-4 text-left text-xs font-semibold text-[#006633] uppercase tracking-wider">Order #</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-[#006633] uppercase tracking-wider">Type</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-[#006633] uppercase tracking-wider">Customer</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-[#006633] uppercase tracking-wider">Total</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-[#006633] uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-[#006633] uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-[#006633] uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#006633]/5">
                  {orders.map((order, index) => (
                    <tr 
                      key={order.id} 
                      className="hover:bg-[#f8faf8] transition-all duration-200 group"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <td className="px-6 py-4">
                        <span className="font-mono font-semibold text-gray-800 text-sm">
                          #{order.orderNumber}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                          order.type === 'DINE_IN' 
                            ? 'bg-purple-100 text-purple-700' 
                            : 'bg-blue-100 text-blue-700'
                        }`}>
                          {order.type === 'DINE_IN' ? '🍽️ Dine-in' : '🚚 Delivery'}
                        </span>
                        {order.type === 'DINE_IN' && order.table && (
                          <span className="ml-1 text-xs text-gray-400">Table {order.table.number}</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-[#006633]/10 rounded-full flex items-center justify-center text-[#006633] font-bold text-xs">
                            {(order.guestName || order.waiter?.name || 'G')[0].toUpperCase()}
                          </div>
                          <span className="text-sm text-gray-700">
                            {order.guestName || order.waiter?.name || '—'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-bold text-[#006633]">{formatCurrency(order.totalAmount)}</span>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs text-gray-400">{formatDate(order.createdAt)}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          <button 
                            onClick={() => setSelectedOrder(order)} 
                            className="p-2 hover:bg-[#f0f5f0] rounded-xl transition-all hover:scale-110"
                            title="View Details"
                          >
                            <Eye size={16} className="text-[#006633]" />
                          </button>
                          {order.status === 'WAITING_FOR_PAYMENT_VERIFICATION' && (
                            <>
                              <button 
                                onClick={() => verifyMutation.mutate(order.id)} 
                                className="p-2 hover:bg-green-50 rounded-xl transition-all hover:scale-110"
                                title="Verify Payment"
                              >
                                <CheckCircle size={16} className="text-green-600" />
                              </button>
                              <button 
                                onClick={() => rejectMutation.mutate(order.id)} 
                                className="p-2 hover:bg-red-50 rounded-xl transition-all hover:scale-110"
                                title="Reject Payment"
                              >
                                <XCircle size={16} className="text-red-500" />
                              </button>
                            </>
                          )}
                          {order.type === 'DELIVERY' && !order.driverId && 
                           ['ACCEPTED', 'PREPARING', 'READY'].includes(order.status) && (
                            <button 
                              onClick={() => setAssignModal(order)} 
                              className="p-2 hover:bg-blue-50 rounded-xl transition-all hover:scale-110"
                              title="Assign Driver"
                            >
                              <Truck size={16} className="text-blue-600" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-6 py-4 bg-[#f0f5f0] border-t border-[#006633]/10 flex items-center justify-between">
                <span className="text-sm text-gray-500">
                  Page {filters.page} of {totalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setFilters(f => ({ ...f, page: Math.max(1, f.page - 1) }))}
                    disabled={filters.page === 1}
                    className="px-4 py-2 bg-white border border-[#006633]/20 rounded-xl text-sm text-gray-600 hover:bg-[#f0f5f0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    onClick={() => setFilters(f => ({ ...f, page: Math.min(totalPages, f.page + 1) }))}
                    disabled={filters.page === totalPages}
                    className="px-4 py-2 bg-white border border-[#006633]/20 rounded-xl text-sm text-gray-600 hover:bg-[#f0f5f0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Order Detail Modal */}
        {selectedOrder && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-white rounded-3xl w-full max-w-lg p-8 shadow-2xl border border-[#006633]/20 animate-scaleIn max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-2xl flex items-center justify-center shadow-lg shadow-[#006633]/20">
                    <Package className="text-white" size={22} />
                  </div>
                  <div>
                    <h2 className="text-xl font-extrabold text-gray-800">Order #{selectedOrder.orderNumber}</h2>
                    <p className="text-xs text-gray-400">{formatDate(selectedOrder.createdAt)}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedOrder(null)} 
                  className="w-8 h-8 hover:bg-[#f0f5f0] rounded-xl flex items-center justify-center transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                {/* Status */}
                <div className="flex items-center justify-between p-3 bg-[#f8faf8] rounded-xl border border-[#006633]/10">
                  <span className="text-sm text-gray-600">Status</span>
                  <StatusBadge status={selectedOrder.status} />
                </div>

                {/* Order Details */}
                <div className="space-y-2 p-3 bg-[#f8faf8] rounded-xl border border-[#006633]/10">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Type</span>
                    <span className="font-medium text-gray-700">{selectedOrder.type}</span>
                  </div>
                  {selectedOrder.guestName && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500 flex items-center gap-1"><User size={14} /> Customer</span>
                      <span className="font-medium text-gray-700">{selectedOrder.guestName}</span>
                    </div>
                  )}
                  {selectedOrder.guestPhone && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500 flex items-center gap-1"><Phone size={14} /> Phone</span>
                      <span className="font-medium text-gray-700">{selectedOrder.guestPhone}</span>
                    </div>
                  )}
                  {selectedOrder.guestAddress && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500 flex items-center gap-1"><MapPin size={14} /> Address</span>
                      <span className="font-medium text-gray-700">{selectedOrder.guestAddress}</span>
                    </div>
                  )}
                </div>

                {/* Payment Details */}
                {selectedOrder.paymentMethod && (
                  <div className="p-3 bg-[#f8faf8] rounded-xl border border-[#006633]/10 space-y-2">
                    <p className="font-semibold text-sm text-gray-700 flex items-center gap-2">
                      <DollarSign size={14} className="text-[#006633]" />
                      Payment Details
                    </p>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Method</span>
                      <span className="font-medium text-gray-700">{selectedOrder.paymentMethod}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Ref #</span>
                      <span className="font-mono text-sm text-gray-700">{selectedOrder.transactionId}</span>
                    </div>
                    {selectedOrder.receiptScreenshot && (
                      <a 
                        href={selectedOrder.receiptScreenshot} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-[#006633] underline text-xs hover:text-[#004d26] transition-colors"
                      >
                        View Receipt Screenshot
                      </a>
                    )}
                  </div>
                )}

                {/* Order Items */}
                <div className="p-3 bg-[#f8faf8] rounded-xl border border-[#006633]/10">
                  <p className="font-semibold text-sm text-gray-700 mb-2 flex items-center gap-2">
                    <Package size={14} className="text-[#006633]" />
                    Order Items
                  </p>
                  <div className="space-y-1.5">
                    {selectedOrder.orderItems?.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span className="text-gray-700">
                          {item.menuItem?.name} <span className="text-gray-400">× {item.quantity}</span>
                        </span>
                        <span className="font-medium text-gray-700">{formatCurrency(item.subtotal)}</span>
                      </div>
                    ))}
                    <div className="border-t border-[#006633]/10 pt-2 flex justify-between font-bold">
                      <span className="text-gray-800">Total</span>
                      <span className="text-[#006633] text-lg">{formatCurrency(selectedOrder.totalAmount)}</span>
                    </div>
                    {selectedOrder.bookingFee > 0 && (
                      <div className="flex justify-between text-sm text-gray-500">
                        <span>Booking Fee</span>
                        <span>{formatCurrency(selectedOrder.bookingFee)}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                {selectedOrder.status === 'WAITING_FOR_PAYMENT_VERIFICATION' && (
                  <div className="flex gap-3 pt-2">
                    <button 
                      onClick={() => rejectMutation.mutate(selectedOrder.id)} 
                      className="flex-1 px-6 py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-red-500/20"
                    >
                      <XCircle size={18} className="inline mr-2" />
                      Reject Payment
                    </button>
                    <button 
                      onClick={() => verifyMutation.mutate(selectedOrder.id)} 
                      className="flex-1 px-6 py-3 bg-[#006633] hover:bg-[#004d26] text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-[#006633]/20"
                    >
                      <CheckCircle size={18} className="inline mr-2" />
                      Verify Payment
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Assign Driver Modal */}
        {assignModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl border border-[#006633]/20 animate-scaleIn">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-2xl flex items-center justify-center shadow-lg shadow-[#006633]/20">
                  <Truck className="text-white" size={22} />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-gray-800">Assign Driver</h2>
                  <p className="text-xs text-gray-400">Order #{assignModal.orderNumber}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1.5">
                    Select Driver <span className="text-red-500">*</span>
                  </label>
                  <select 
                    className="w-full px-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
                    value={driverId} 
                    onChange={(e) => setDriverId(e.target.value)}
                  >
                    <option value="">Choose a driver...</option>
                    {drivers.filter((d) => d.isActive).map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} — {d.phone || 'No phone'}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                  <div className="flex items-start gap-2">
                    <AlertCircle size={16} className="text-amber-600 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-amber-700">
                      The driver will be notified and will only see this delivery after you assign them.
                      Make sure they are available before assigning.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button 
                  onClick={() => { setAssignModal(null); setDriverId(''); }} 
                  className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-all duration-200"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => assignMutation.mutate({ orderId: assignModal.id, driverId })} 
                  disabled={!driverId || assignMutation.isPending} 
                  className={`flex-1 px-6 py-3 bg-[#006633] text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-[#006633]/20 ${
                    !driverId || assignMutation.isPending 
                      ? 'opacity-50 cursor-not-allowed' 
                      : 'hover:scale-105 hover:shadow-[#006633]/30'
                  }`}
                >
                  {assignMutation.isPending ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      Assigning...
                    </span>
                  ) : (
                    <>
                      <Truck size={18} className="inline mr-2" />
                      Assign Driver
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes fadeInUp {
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
        tr {
          animation: fadeInUp 0.3s ease-out forwards;
          opacity: 0;
        }
      `}</style>
    </div>
  );
}