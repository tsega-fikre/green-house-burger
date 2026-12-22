import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { 
  LogOut, 
  Bell, 
  CheckCircle, 
  ChefHat, 
  CreditCard, 
  Menu, 
  X, 
  Users,
  Table,
  Utensils,
  Clock,
  Leaf,
  ShoppingBag,
  User,
  AlertCircle,
  Package
} from 'lucide-react';import { useAuthStore } from '../../store/auth.store.js';
import { connectSocket } from '../../lib/socket.js';
import StatusBadge from '../../components/StatusBadge.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import api from '../../lib/api.js';
import { formatCurrency, formatDate } from '../../lib/utils.js';

export default function WaiterDashboard() {
  const { user, logout } = useAuthStore();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('orders');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [callAlerts, setCallAlerts] = useState([]); // { id, tableNumber, reason, calledAt }

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => {
      window.removeEventListener('resize', checkMobile);
      clearInterval(timer);
    };
  }, []);

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['waiter-orders'],
    queryFn: () => api.get('/waiter/orders').then((r) => r.data),
    refetchInterval: 15000,
  });

  const { data: tables = [] } = useQuery({
    queryKey: ['waiter-tables'],
    queryFn: () => api.get('/waiter/tables').then((r) => r.data),
  });

  // Real-time socket notifications
  useEffect(() => {
    const socket = connectSocket('WAITER', user.id);
    socket.on('order:new_dine_in', ({ message, order }) => {
      toast(`🍽️ ${message}`, { duration: 6000 });
      queryClient.invalidateQueries({ queryKey: ['waiter-orders'] });
      queryClient.invalidateQueries({ queryKey: ['waiter-tables'] });
    });
    socket.on('order:food_ready', ({ message }) => {
      toast(`✅ ${message}`, { duration: 6000 });
      queryClient.invalidateQueries({ queryKey: ['waiter-orders'] });
    });
    // Customer called waiter
    socket.on('waiter:called', (data) => {
      const alertId = Date.now();
      setCallAlerts((prev) => [
        { id: alertId, tableNumber: data.tableNumber, reason: data.reason, calledAt: data.calledAt },
        ...prev,
      ]);
      // Play a notification sound via Web Audio API (simple beep)
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.5);
      } catch (_) {}
      toast(`🔔 Table ${data.tableNumber} is calling you! — "${data.reason}"`, {
        duration: 10000,
        icon: '🔔',
        style: { background: '#006633', color: '#fff', fontWeight: 'bold' },
      });
    });
    return () => {
      socket.off('order:new_dine_in');
      socket.off('order:food_ready');
      socket.off('waiter:called');
    };
  }, [user.id, queryClient]);

  const acceptMutation = useMutation({
    mutationFn: (id) => api.post(`/waiter/orders/${id}/accept`),
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['waiter-orders'] }); 
      toast.success('✅ Order accepted!'); 
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to accept order'),
  });

  const confirmMutation = useMutation({
    mutationFn: (id) => api.post(`/waiter/orders/${id}/confirm`),
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['waiter-orders'] }); 
      toast.success('👨‍🍳 Order sent to kitchen!'); 
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to send to kitchen'),
  });

  const servedMutation = useMutation({
    mutationFn: (id) => api.post(`/waiter/orders/${id}/served`),
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['waiter-orders'] }); 
      toast.success('🍽️ Marked as served!'); 
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to mark as served'),
  });

  const completeMutation = useMutation({
    mutationFn: (id) => api.post(`/waiter/orders/${id}/complete`),
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['waiter-orders'] }); 
      toast.success('✅ Order completed!'); 
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to complete order'),
  });

  const freeTableMutation = useMutation({
    mutationFn: (tableId) => api.post(`/waiter/tables/${tableId}/free`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['waiter-tables'] });
      queryClient.invalidateQueries({ queryKey: ['waiter-orders'] });
      toast.success('🪑 Table is now free!');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to free table'),
  });

  const handleLogout = () => {
    logout();
    toast.success('👋 Logged out successfully');
  };

  const getActions = (order) => {
    if (order.status === 'PENDING') return (
      <button 
        onClick={() => acceptMutation.mutate(order.id)} 
        disabled={acceptMutation.isPending} 
        className="bg-[#006633] hover:bg-[#004d26] text-white font-bold py-2 px-4 rounded-xl transition-all duration-200 shadow-lg shadow-[#006633]/20 hover:shadow-[#006633]/30 text-sm flex items-center gap-2"
      >
        {acceptMutation.isPending ? (
          <span className="flex items-center gap-2">
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            Accepting...
          </span>
        ) : (
          <>
            <CheckCircle size={16} />
            Accept
          </>
        )}
      </button>
    );
    if (order.status === 'ACCEPTED') return (
      <button 
        onClick={() => confirmMutation.mutate(order.id)} 
        disabled={confirmMutation.isPending} 
        className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold py-2 px-4 rounded-xl transition-all duration-200 shadow-lg shadow-orange-200 text-sm flex items-center gap-2"
      >
        {confirmMutation.isPending ? (
          <span className="flex items-center gap-2">
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            Sending...
          </span>
        ) : (
          <>
            <ChefHat size={16} />
            Send to Kitchen
          </>
        )}
      </button>
    );
    if (order.status === 'READY') return (
      <button 
        onClick={() => servedMutation.mutate(order.id)} 
        disabled={servedMutation.isPending} 
        className="bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-bold py-2 px-4 rounded-xl transition-all duration-200 shadow-lg shadow-teal-200 text-sm flex items-center gap-2"
      >
        {servedMutation.isPending ? (
          <span className="flex items-center gap-2">
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            Marking...
          </span>
        ) : (
          <>
            <Utensils size={16} />
            Mark Served
          </>
        )}
      </button>
    );
    if (order.status === 'DELIVERED') return (
      <button 
        onClick={() => completeMutation.mutate(order.id)} 
        disabled={completeMutation.isPending} 
        className="bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white font-bold py-2 px-4 rounded-xl transition-all duration-200 shadow-lg shadow-blue-200 text-sm flex items-center gap-2"
      >
        {completeMutation.isPending ? (
          <span className="flex items-center gap-2">
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            Completing...
          </span>
        ) : (
          <>
            <CreditCard size={16} />
            Complete
          </>
        )}
      </button>
    );
    return null;
  };

  const pending = orders.filter((o) => o.status === 'PENDING');
  const accepted = orders.filter((o) => o.status === 'ACCEPTED');
  const ready = orders.filter((o) => o.status === 'READY');
  const delivered = orders.filter((o) => o.status === 'DELIVERED');
  const occupiedTables = tables.filter(t => t.status === 'OCCUPIED');
  const availableTables = tables.filter(t => t.status === 'AVAILABLE');

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f5f0] to-[#e8f0e8]">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 md:hidden animate-fadeIn" 
          onClick={() => setSidebarOpen(false)} 
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed md:sticky top-0 left-0 h-full w-64 sm:w-72 bg-gradient-to-b from-[#006633] to-[#004d26] text-white flex flex-col z-40 
        transition-all duration-300 ease-in-out shadow-2xl shadow-[#006633]/20
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        {/* Brand */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex-shrink-0">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/20 backdrop-blur-sm rounded-xl sm:rounded-2xl flex items-center justify-center border border-white/10 shadow-lg flex-shrink-0">
              <Users className="text-white" size={20} />
            </div>
            <div>
              <p className="font-extrabold text-base sm:text-lg leading-tight tracking-tight">Green House</p>
              <p className="text-green-300 text-[10px] sm:text-xs font-medium">Waiter Panel</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 sm:p-4 space-y-0.5 overflow-y-auto scrollbar-thin">
          <button
            onClick={() => { setActiveTab('orders'); if (isMobile) setSidebarOpen(false); }}
            className={`w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
              activeTab === 'orders' 
                ? 'bg-white/20 text-white shadow-lg shadow-black/10 scale-[1.02]' 
                : 'text-green-100/70 hover:bg-white/10 hover:text-white hover:scale-[1.02]'
            }`}
          >
            <ShoppingBag size={18} className="flex-shrink-0" />
            <span className="flex-1 text-left text-sm sm:text-base">Orders</span>
            {pending.length > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full animate-pulse">
                {pending.length}
              </span>
            )}
          </button>
          
          <button
            onClick={() => { setActiveTab('tables'); if (isMobile) setSidebarOpen(false); }}
            className={`w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
              activeTab === 'tables' 
                ? 'bg-white/20 text-white shadow-lg shadow-black/10 scale-[1.02]' 
                : 'text-green-100/70 hover:bg-white/10 hover:text-white hover:scale-[1.02]'
            }`}
          >
            <Table size={18} className="flex-shrink-0" />
            <span className="flex-1 text-left text-sm sm:text-base">Tables</span>
            {occupiedTables.length > 0 && (
              <span className="bg-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {occupiedTables.length}
              </span>
            )}
          </button>
        </nav>

        {/* User Profile */}
        <div className="p-3 sm:p-4 border-t border-white/10 flex-shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-white/20 to-white/10 rounded-xl flex items-center justify-center border border-white/10 flex-shrink-0">
              <span className="text-base sm:text-lg font-bold text-white">
                {user?.name?.[0]?.toUpperCase() || 'W'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{user?.name || 'Waiter'}</p>
              <p className="text-[10px] sm:text-xs text-green-300 truncate">{user?.email || 'waiter@greenhouse.com'}</p>
            </div>
          </div>

          <button 
            onClick={handleLogout} 
            className="flex items-center gap-2 sm:gap-3 px-3 py-2.5 text-green-200/70 hover:text-white hover:bg-white/10 rounded-xl transition-all duration-200 w-full mt-2 group"
          >
            <LogOut size={16} className="group-hover:rotate-12 transition-transform" />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="bg-white/80 backdrop-blur-sm border-b border-[#006633]/10 px-3 sm:px-4 md:px-6 py-3 sm:py-4 flex items-center justify-between shadow-sm sticky top-0 z-30">
          <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
            <button 
              onClick={() => setSidebarOpen(true)} 
              className="md:hidden p-1.5 sm:p-2 hover:bg-[#f0f5f0] rounded-xl transition-colors"
            >
              <Menu size={20} className="text-[#006633]" />
            </button>
            
            <div>
              <h2 className="text-base sm:text-lg md:text-xl font-bold text-gray-800 flex items-center gap-2">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#006633] to-[#004d26]">
                  {activeTab === 'orders' ? 'Orders' : 'Tables'}
                </span>
                {activeTab === 'orders' && pending.length > 0 && (
                  <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded-full animate-pulse">
                    {pending.length} new
                  </span>
                )}
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 hidden sm:block">
                Welcome back, <span className="text-[#006633] font-medium">{user?.name?.split(' ')[0] || 'Waiter'}</span> 🍽️
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden md:flex items-center gap-2 text-sm text-gray-500">
              <Clock size={16} className="text-[#006633]" />
              <span>{currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            {pending.length > 0 && (
              <span className="hidden sm:flex items-center gap-1 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                <Bell size={12} /> {pending.length} new
              </span>
            )}
            <div className="md:hidden w-8 h-8 sm:w-9 sm:h-9 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-xl flex items-center justify-center shadow-lg shadow-[#006633]/20">
              <span className="text-white font-bold text-sm">
                {user?.name?.[0]?.toUpperCase() || 'W'}
              </span>
            </div>
          </div>
        </header>

        {/* Call Alerts */}
        {callAlerts.length > 0 && (
          <div className="px-3 sm:px-4 md:px-6 pt-3 space-y-2">
            {callAlerts.map((alert) => (
              <div
                key={alert.id}
                className="flex items-center justify-between bg-[#006633] text-white px-4 py-3 rounded-2xl shadow-lg shadow-[#006633]/30 animate-slideDown"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Bell size={18} />
                  </div>
                  <div>
                    <p className="font-bold text-sm">🔔 Table {alert.tableNumber} needs you</p>
                    <p className="text-xs text-green-200">{alert.reason}</p>
                  </div>
                </div>
                <button
                  onClick={() => setCallAlerts((prev) => prev.filter((a) => a.id !== alert.id))}
                  className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-lg flex items-center justify-center transition-colors flex-shrink-0 ml-3"
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Stats Cards */}
        {activeTab === 'orders' && (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 p-3 sm:p-4 md:p-6 pb-0">
            {[
              { label: 'Pending', value: pending.length, icon: <Bell size={14} />, color: 'from-yellow-400 to-amber-500' },
              { label: 'Accepted', value: accepted.length, icon: <CheckCircle size={14} />, color: 'from-blue-400 to-blue-500' },
              { label: 'Ready', value: ready.length, icon: <ChefHat size={14} />, color: 'from-green-500 to-emerald-500' },
              { label: 'Delivered', value: delivered.length, icon: <Utensils size={14} />, color: 'from-purple-400 to-purple-500' },
            ].map((stat, idx) => (
              <div key={stat.label} className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-lg shadow-[#006633]/5 border border-[#006633]/10">
                <div className="flex items-center justify-between">
                  <div className={`w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 bg-gradient-to-br ${stat.color} rounded-lg sm:rounded-xl flex items-center justify-center text-white`}>
                    {stat.icon}
                  </div>
                  <span className="text-lg sm:text-xl md:text-2xl font-extrabold text-gray-800">{stat.value}</span>
                </div>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'tables' && (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 p-3 sm:p-4 md:p-6 pb-0">
            {[
              { label: 'Total Tables', value: tables.length, icon: <Table size={14} />, color: 'from-[#006633] to-[#004d26]' },
              { label: 'Available', value: availableTables.length, icon: <CheckCircle size={14} />, color: 'from-green-500 to-emerald-500' },
              { label: 'Occupied', value: occupiedTables.length, icon: <Users size={14} />, color: 'from-orange-400 to-orange-500' },
              { label: 'Active Orders', value: orders.filter(o => o.status !== 'COMPLETED').length, icon: <ShoppingBag size={14} />, color: 'from-blue-400 to-indigo-500' },
            ].map((stat, idx) => (
              <div key={stat.label} className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-lg shadow-[#006633]/5 border border-[#006633]/10">
                <div className="flex items-center justify-between">
                  <div className={`w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 bg-gradient-to-br ${stat.color} rounded-lg sm:rounded-xl flex items-center justify-center text-white`}>
                    {stat.icon}
                  </div>
                  <span className="text-lg sm:text-xl md:text-2xl font-extrabold text-gray-800">{stat.value}</span>
                </div>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 p-3 sm:p-4 md:p-6 pt-3 sm:pt-4">
          {isLoading ? (
            <div className="bg-white rounded-2xl sm:rounded-3xl p-8 sm:p-12 shadow-xl shadow-[#006633]/10 border border-[#006633]/20 flex items-center justify-center">
              <LoadingSpinner className="py-20" size="lg" />
            </div>
          ) : activeTab === 'orders' ? (
            orders.length === 0 ? (
              <div className="bg-white rounded-2xl sm:rounded-3xl p-8 sm:p-12 text-center shadow-xl shadow-[#006633]/10 border border-[#006633]/20">
                <div className="text-5xl sm:text-6xl mb-4">🍽️</div>
                <h3 className="text-lg sm:text-xl font-bold text-gray-700">No active orders</h3>
                <p className="text-sm sm:text-base text-gray-400 mt-2">Orders will appear here when customers place them</p>
                <div className="mt-4 p-3 bg-[#f0f5f0] rounded-xl border border-[#006633]/10 inline-block">
                  <span className="text-sm text-gray-500">🟢 Ready to serve</span>
                </div>
              </div>
            ) : (
              <div className="space-y-3 sm:space-y-4">
                {orders.map((order, index) => {
                  const isPending = order.status === 'PENDING';
                  const isReady = order.status === 'READY';
                  return (
                    <div 
                      key={order.id} 
                      className={`bg-white rounded-xl sm:rounded-2xl shadow-lg shadow-[#006633]/5 border p-4 sm:p-5 hover:shadow-xl hover:shadow-[#006633]/10 transition-all duration-300 hover:-translate-y-1 ${
                        isPending ? 'border-yellow-400 ring-2 ring-yellow-200' : 
                        isReady ? 'border-green-400 ring-2 ring-green-200' : 
                        'border-[#006633]/10'
                      }`}
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-bold text-gray-800 text-sm sm:text-base">
                              {order.type === 'DINE_IN' ? (
                                <span className="flex items-center gap-1">
                                  <Users size={16} className="text-[#006633]" />
                                  Table {order.table?.number || '—'}
                                </span>
                              ) : (
                                <span className="flex items-center gap-1">
                                  <Package size={16} className="text-blue-500" />
                                  Delivery
                                </span>
                              )}
                            </p>
                            <StatusBadge status={order.status} />
                          </div>
                          <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-2">
                            <Clock size={12} />
                            {formatDate(order.createdAt)}
                            {order.guestName && (
                              <span>• 👤 {order.guestName}</span>
                            )}
                          </p>
                        </div>
                        {getActions(order)}
                      </div>

                      <div className="space-y-1">
                        {order.orderItems?.map((item) => (
                          <div key={item.id} className="flex justify-between text-sm text-gray-700">
                            <span>{item.menuItem?.name} <span className="text-gray-400">× {item.quantity}</span></span>
                            <span className="font-medium">{formatCurrency(item.subtotal)}</span>
                          </div>
                        ))}
                      </div>

                      {order.specialNotes && (
                        <div className="mt-3 p-2 bg-amber-50 border border-amber-200 rounded-lg">
                          <p className="text-xs text-amber-700 flex items-start gap-1">
                            <AlertCircle size={12} className="mt-0.5 flex-shrink-0" />
                            <span>{order.specialNotes}</span>
                          </p>
                        </div>
                      )}

                      <div className="flex justify-between mt-3 pt-2 border-t border-[#006633]/10 text-sm font-bold">
                        <span className="text-gray-600">Total</span>
                        <span className="text-[#006633]">{formatCurrency(order.totalAmount)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            // Tables Tab
            tables.length === 0 ? (
              <div className="bg-white rounded-2xl sm:rounded-3xl p-8 sm:p-12 text-center shadow-xl shadow-[#006633]/10 border border-[#006633]/20">
                <div className="text-5xl sm:text-6xl mb-4">🪑</div>
                <h3 className="text-lg sm:text-xl font-bold text-gray-700">No tables assigned</h3>
                <p className="text-sm sm:text-base text-gray-400 mt-2">You haven't been assigned to any tables yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {tables.map((table, index) => {
                  const activeOrder = table.orders?.[0];
                  const isOccupied = table.status === 'OCCUPIED';
                  return (
                    <div 
                      key={table.id} 
                      className={`bg-white rounded-xl sm:rounded-2xl shadow-lg shadow-[#006633]/5 border p-4 sm:p-5 hover:shadow-xl hover:shadow-[#006633]/10 transition-all duration-300 hover:-translate-y-1 ${
                        isOccupied ? 'border-[#006633] ring-2 ring-[#006633]/20' : 'border-[#006633]/10'
                      }`}
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-lg font-extrabold ${
                            isOccupied 
                              ? 'bg-[#006633] text-white' 
                              : 'bg-green-100 text-green-700'
                          }`}>
                            {table.number}
                          </div>
                          <div>
                            <p className="font-bold text-gray-800">Table {table.number}</p>
                            <p className="text-xs text-gray-400">Capacity: {table.capacity}</p>
                          </div>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          isOccupied 
                            ? 'bg-orange-100 text-orange-700' 
                            : 'bg-green-100 text-green-700'
                        }`}>
                          {isOccupied ? '🟡 Occupied' : '🟢 Free'}
                        </span>
                      </div>

                      {activeOrder && (
                        <div className="bg-[#f8faf8] rounded-xl p-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-700">Order #{activeOrder.orderNumber}</span>
                            <StatusBadge status={activeOrder.status} />
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Utensils size={14} />
                            <span>{activeOrder.orderItems?.length || 0} items</span>
                            <span className="text-gray-300">•</span>
                            <span>{formatCurrency(activeOrder.totalAmount)}</span>
                          </div>
                          {activeOrder.guestName && (
                            <p className="text-xs text-gray-400 flex items-center gap-1">
                              <User size={12} />
                              {activeOrder.guestName}
                            </p>
                          )}
                          {/* Waiter can manually free if customer left without completing */}
                          {(activeOrder.status === 'COMPLETED' || activeOrder.status === 'DELIVERED') && (
                            <button
                              onClick={() => freeTableMutation.mutate(table.id)}
                              disabled={freeTableMutation.isPending}
                              className="w-full py-1.5 bg-orange-100 hover:bg-orange-200 text-orange-700 font-semibold rounded-xl transition-colors text-xs flex items-center justify-center gap-2 mt-1"
                            >
                              🪑 Free Table
                            </button>
                          )}
                        </div>
                      )}

                      {!activeOrder && isOccupied && (
                        <div className="space-y-2">
                          <p className="text-sm text-gray-400 text-center py-1">No active order</p>
                          <button
                            onClick={() => {
                              if (confirm(`Free Table ${table.number}? This will mark it as available.`))
                                freeTableMutation.mutate(table.id);
                            }}
                            disabled={freeTableMutation.isPending}
                            className="w-full py-2 bg-orange-100 hover:bg-orange-200 text-orange-700 font-semibold rounded-xl transition-colors text-sm flex items-center justify-center gap-2"
                          >
                            🪑 Free Table
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )
          )}
        </div>

        {/* Footer */}
        {((activeTab === 'orders' && orders.length > 0) || (activeTab === 'tables' && tables.length > 0)) && (
          <div className="text-center text-xs sm:text-sm text-gray-500 pb-4 px-4">
            <span className="bg-white/80 backdrop-blur-sm px-4 sm:px-6 py-2 sm:py-3 rounded-full border border-[#006633]/10 shadow-sm">
              <Leaf size={12} className="inline mr-1 text-[#006633]" />
              {activeTab === 'orders' 
                ? `${orders.length} active orders • ${pending.length} pending`
                : `${occupiedTables.length} occupied • ${availableTables.length} available`
              }
            </span>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fadeInUp {
          animation: fadeInUp 0.5s ease-out forwards;
          opacity: 0;
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
        .animate-pulse {
          animation: pulse 2s ease-in-out infinite;
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        .scrollbar-thin::-webkit-scrollbar {
          width: 3px;
        }
        .scrollbar-thin::-webkit-scrollbar-track {
          background: rgba(255,255,255,0.05);
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.2);
          border-radius: 10px;
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slideDown {
          animation: slideDown 0.3s ease-out forwards;
        }
        [style*="animation-delay"] {
          opacity: 0;
          animation: fadeInUp 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
}