import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { 
  LogOut, 
  Clock, 
  Menu, 
  X, 
  ChefHat, 
  Package, 
  CheckCircle, 
  AlertCircle,
  Leaf,
  Users,
  Utensils,
  Bell,
  TrendingUp
} from 'lucide-react';
import { useAuthStore } from '../../store/auth.store.js';
import { connectSocket } from '../../lib/socket.js';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import api from '../../lib/api.js';
import { formatDate, formatCurrency } from '../../lib/utils.js';

const COLUMNS = [
  { 
    status: 'CONFIRMED', 
    label: 'New Orders', 
    color: 'from-yellow-400 to-amber-500', 
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-400',
    badgeColor: 'bg-yellow-100 text-yellow-800',
    icon: <Bell size={14} />
  },
  { 
    status: 'PREPARING', 
    label: 'Preparing', 
    color: 'from-orange-400 to-orange-500', 
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-400',
    badgeColor: 'bg-orange-100 text-orange-800',
    icon: <ChefHat size={14} />
  },
  { 
    status: 'READY', 
    label: 'Ready', 
    color: 'from-green-500 to-emerald-500', 
    bgColor: 'bg-green-50',
    borderColor: 'border-green-400',
    badgeColor: 'bg-green-100 text-green-800',
    icon: <CheckCircle size={14} />
  },
];

export default function KitchenDashboard() {
  const { user, logout } = useAuthStore();
  const queryClient = useQueryClient();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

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
    queryKey: ['kitchen-orders'],
    queryFn: () => api.get('/kitchen/orders').then((r) => r.data),
    refetchInterval: 10000,
  });

  useEffect(() => {
    const socket = connectSocket('KITCHEN', user.id);
    socket.on('order:new_kitchen_order', ({ message }) => {
      toast(`🍳 ${message}`, { duration: 6000 });
      queryClient.invalidateQueries({ queryKey: ['kitchen-orders'] });
    });
    socket.on('order:payment_verified', () => {
      queryClient.invalidateQueries({ queryKey: ['kitchen-orders'] });
    });
    return () => {
      socket.off('order:new_kitchen_order');
      socket.off('order:payment_verified');
    };
  }, [user.id, queryClient]);

  const prepareMutation = useMutation({
    mutationFn: (id) => api.post(`/kitchen/orders/${id}/prepare`),
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['kitchen-orders'] }); 
      toast.success('👨‍🍳 Started preparing order!'); 
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to start preparing'),
  });

  const readyMutation = useMutation({
    mutationFn: (id) => api.post(`/kitchen/orders/${id}/ready`),
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['kitchen-orders'] }); 
      toast.success('✅ Order marked as ready for pickup!'); 
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to mark as ready'),
  });

  const handleLogout = () => {
    logout();
    toast.success('👋 Logged out successfully');
  };

  const getAction = (order) => {
    if (order.status === 'CONFIRMED') return (
      <button 
        onClick={() => prepareMutation.mutate(order.id)} 
        disabled={prepareMutation.isPending}
        className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold py-2.5 rounded-xl transition-all duration-200 shadow-lg shadow-orange-200 flex items-center justify-center gap-2 text-sm"
      >
        {prepareMutation.isPending ? (
          <span className="flex items-center gap-2">
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            Starting...
          </span>
        ) : (
          <>
            <ChefHat size={16} />
            Start Preparing
          </>
        )}
      </button>
    );
    if (order.status === 'PREPARING') return (
      <button 
        onClick={() => readyMutation.mutate(order.id)} 
        disabled={readyMutation.isPending}
        className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold py-2.5 rounded-xl transition-all duration-200 shadow-lg shadow-green-200 flex items-center justify-center gap-2 text-sm"
      >
        {readyMutation.isPending ? (
          <span className="flex items-center gap-2">
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            Marking...
          </span>
        ) : (
          <>
            <CheckCircle size={16} />
            Mark Ready ✓
          </>
        )}
      </button>
    );
    if (order.status === 'READY') return (
      <div className="w-full bg-green-100 text-green-700 font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm">
        <CheckCircle size={16} />
        Ready for Pickup
      </div>
    );
    return null;
  };

  // Calculate stats
  const newOrders = orders.filter(o => o.status === 'CONFIRMED').length;
  const preparingOrders = orders.filter(o => o.status === 'PREPARING').length;
  const readyOrders = orders.filter(o => o.status === 'READY').length;
  const totalOrders = orders.length;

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
              <ChefHat className="text-white" size={20} />
            </div>
            <div>
              <p className="font-extrabold text-base sm:text-lg leading-tight tracking-tight">Green House</p>
              <p className="text-green-300 text-[10px] sm:text-xs font-medium">Kitchen Panel</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 sm:p-4 space-y-0.5 overflow-y-auto scrollbar-thin">
          <div className="px-3 sm:px-4 py-2.5 rounded-xl bg-white/10 text-white">
            <div className="flex items-center gap-2 sm:gap-3">
              <Utensils size={18} className="flex-shrink-0" />
              <span className="text-sm sm:text-base font-medium">Kitchen Orders</span>
            </div>
          </div>
          
          {/* Stats in sidebar */}
          <div className="mt-4 space-y-2 px-2">
            <div className="flex items-center justify-between text-sm text-green-200/70 px-2 py-1.5 bg-white/5 rounded-lg">
              <span>🆕 New</span>
              <span className="font-bold text-white">{newOrders}</span>
            </div>
            <div className="flex items-center justify-between text-sm text-green-200/70 px-2 py-1.5 bg-white/5 rounded-lg">
              <span>👨‍🍳 Preparing</span>
              <span className="font-bold text-white">{preparingOrders}</span>
            </div>
            <div className="flex items-center justify-between text-sm text-green-200/70 px-2 py-1.5 bg-white/5 rounded-lg">
              <span>✅ Ready</span>
              <span className="font-bold text-white">{readyOrders}</span>
            </div>
            <div className="flex items-center justify-between text-sm text-green-200/70 px-2 py-1.5 bg-white/5 rounded-lg border-t border-white/5 pt-2">
              <span>📦 Total</span>
              <span className="font-bold text-white">{totalOrders}</span>
            </div>
          </div>
        </nav>

        {/* User Profile */}
        <div className="p-3 sm:p-4 border-t border-white/10 flex-shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-white/20 to-white/10 rounded-xl flex items-center justify-center border border-white/10 flex-shrink-0">
              <span className="text-base sm:text-lg font-bold text-white">
                {user?.name?.[0]?.toUpperCase() || 'K'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{user?.name || 'Kitchen'}</p>
              <p className="text-[10px] sm:text-xs text-green-300 truncate">{user?.email || 'kitchen@greenhouse.com'}</p>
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
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#006633] to-[#004d26]">Kitchen</span> Dashboard
                {totalOrders > 0 && (
                  <span className="text-xs bg-[#006633] text-white px-2 py-0.5 rounded-full">
                    {totalOrders}
                  </span>
                )}
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 hidden sm:block">
                Welcome back, <span className="text-[#006633] font-medium">{user?.name?.split(' ')[0] || 'Chef'}</span> 👨‍🍳
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden md:flex items-center gap-2 text-sm text-gray-500">
              <Clock size={16} className="text-[#006633]" />
              <span>{currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div className="md:hidden w-8 h-8 sm:w-9 sm:h-9 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-xl flex items-center justify-center shadow-lg shadow-[#006633]/20">
              <span className="text-white font-bold text-sm">
                {user?.name?.[0]?.toUpperCase() || 'K'}
              </span>
            </div>
          </div>
        </header>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 p-3 sm:p-4 md:p-6 pb-0">
          {[
            { label: 'New Orders', value: newOrders, icon: <Bell size={14} />, color: 'from-yellow-400 to-amber-500' },
            { label: 'Preparing', value: preparingOrders, icon: <ChefHat size={14} />, color: 'from-orange-400 to-orange-500' },
            { label: 'Ready', value: readyOrders, icon: <CheckCircle size={14} />, color: 'from-green-500 to-emerald-500' },
            { label: 'Total Today', value: totalOrders, icon: <Package size={14} />, color: 'from-[#006633] to-[#004d26]' },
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

        {/* Kanban Board */}
        <div className="flex-1 p-3 sm:p-4 md:p-6 pt-3 sm:pt-4">
          {isLoading ? (
            <div className="bg-white rounded-2xl sm:rounded-3xl p-8 sm:p-12 shadow-xl shadow-[#006633]/10 border border-[#006633]/20 flex items-center justify-center">
              <LoadingSpinner className="py-20" size="lg" />
            </div>
          ) : totalOrders === 0 ? (
            <div className="bg-white rounded-2xl sm:rounded-3xl p-8 sm:p-12 text-center shadow-xl shadow-[#006633]/10 border border-[#006633]/20">
              <div className="text-5xl sm:text-6xl mb-4">🍳</div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-700">No orders in kitchen</h3>
              <p className="text-sm sm:text-base text-gray-400 mt-2">Orders will appear here when they are confirmed</p>
              <div className="mt-4 p-3 bg-[#f0f5f0] rounded-xl border border-[#006633]/10 inline-block">
                <span className="text-sm text-gray-500">🟢 Kitchen is ready for orders</span>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
              {COLUMNS.map((col, colIndex) => {
                const colOrders = orders.filter((o) => o.status === col.status);
                return (
                  <div 
                    key={col.status} 
                    className="bg-white rounded-xl sm:rounded-2xl shadow-lg shadow-[#006633]/5 border border-[#006633]/10 overflow-hidden animate-fadeInUp"
                    style={{ animationDelay: `${colIndex * 100}ms` }}
                  >
                    {/* Column Header */}
                    <div className={`px-4 py-3 flex items-center justify-between border-b ${col.borderColor} bg-gradient-to-r ${col.color} bg-opacity-10`}>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-700">{col.icon}</span>
                        <h2 className="font-bold text-gray-800 text-sm tracking-wide">{col.label}</h2>
                      </div>
                      <span className={`${col.badgeColor} text-xs font-bold px-2.5 py-1 rounded-full`}>
                        {colOrders.length}
                      </span>
                    </div>

                    {/* Orders */}
                    <div className="p-3 space-y-3 max-h-[calc(100vh-300px)] overflow-y-auto scrollbar-thin">
                      {colOrders.length === 0 ? (
                        <div className="text-center py-8">
                          <div className="text-3xl mb-2 opacity-30">📭</div>
                          <p className="text-gray-400 text-sm">No orders</p>
                        </div>
                      ) : colOrders.map((order, idx) => (
                        <div 
                          key={order.id} 
                          className="bg-[#f8faf8] rounded-xl p-3 sm:p-4 border border-[#006633]/5 hover:shadow-md transition-all duration-200 hover:-translate-y-0.5"
                          style={{ animationDelay: `${idx * 50}ms` }}
                        >
                          {/* Order Header */}
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-gray-800 text-sm">
                                  {order.type === 'DINE_IN' ? (
                                    <span className="flex items-center gap-1">
                                      <Users size={14} className="text-[#006633]" />
                                      Table {order.table?.number || '—'}
                                    </span>
                                  ) : (
                                    <span className="flex items-center gap-1">
                                      <Package size={14} className="text-blue-500" />
                                      Delivery
                                    </span>
                                  )}
                                </span>
                                {order.guestName && (
                                  <span className="text-xs text-gray-400">• {order.guestName}</span>
                                )}
                              </div>
                              <p className="text-xs text-gray-400">#{order.orderNumber}</p>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-gray-400">
                              <Clock size={12} />
                              {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>

                          {/* Order Items */}
                          <div className="space-y-1">
                            {order.orderItems?.slice(0, 4).map((item) => (
                              <div key={item.id} className="flex items-center gap-2 text-sm">
                                <span className="w-6 h-6 bg-[#006633] text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                                  {item.quantity}
                                </span>
                                <span className="text-gray-700">{item.menuItem?.name}</span>
                              </div>
                            ))}
                            {order.orderItems?.length > 4 && (
                              <p className="text-xs text-gray-400 pl-8">+{order.orderItems.length - 4} more items</p>
                            )}
                          </div>

                          {/* Special Notes */}
                          {order.specialNotes && (
                            <div className="mt-2 p-2 bg-amber-50 border border-amber-200 rounded-lg">
                              <p className="text-xs text-amber-700 flex items-start gap-1">
                                <AlertCircle size={12} className="mt-0.5 flex-shrink-0" />
                                <span>{order.specialNotes}</span>
                              </p>
                            </div>
                          )}

                          {/* Action Button */}
                          <div className="mt-3">
                            {getAction(order)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        {totalOrders > 0 && (
          <div className="text-center text-xs sm:text-sm text-gray-500 pb-4 px-4">
            <span className="bg-white/80 backdrop-blur-sm px-4 sm:px-6 py-2 sm:py-3 rounded-full border border-[#006633]/10 shadow-sm">
              <Leaf size={12} className="inline mr-1 text-[#006633]" />
              Kitchen is running • {totalOrders} orders in queue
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
        .scrollbar-thin::-webkit-scrollbar {
          width: 4px;
        }
        .scrollbar-thin::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: #006633;
          border-radius: 10px;
        }
        [style*="animation-delay"] {
          opacity: 0;
          animation: fadeInUp 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
}