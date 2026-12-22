import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ShoppingBag, 
  DollarSign, 
  Star, 
  Clock, 
  Users, 
  Leaf,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  Utensils,
  Calendar,
  ArrowUp,
  ArrowDown,
  Settings
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { connectSocket } from '../../lib/socket.js';
import { useAuthStore } from '../../store/auth.store.js';
import api from '../../lib/api.js';
import { formatCurrency } from '../../lib/utils.js';

export default function AdminHome() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [currentTime, setCurrentTime] = useState(new Date());

  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => api.get('/admin/dashboard').then((r) => r.data),
    refetchInterval: 30000,
  });

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!user) return;
    const socket = connectSocket('ADMIN', user.id);
    socket.on('order:new_delivery', ({ message }) => {
      toast(`📦 ${message}`, { duration: 6000 });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
    });
    socket.on('order:payment_submitted', ({ message }) => {
      toast(`💳 ${message}`, { duration: 6000, icon: '🔔' });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
    });
    return () => { 
      socket.off('order:new_delivery'); 
      socket.off('order:payment_submitted'); 
    };
  }, [user.id, queryClient]);

  if (isLoading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-[#006633] border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-gray-500 mt-4">Loading dashboard...</p>
      </div>
    </div>
  );

  const statCards = [
    { 
      label: 'Total Orders', 
      value: stats?.totalOrders || 0, 
      icon: ShoppingBag, 
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
      change: '+12%',
      trend: 'up'
    },
    { 
      label: 'Total Sales', 
      value: formatCurrency(stats?.totalSales || 0), 
      icon: DollarSign, 
      color: 'from-green-500 to-emerald-600',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600',
      change: '+8%',
      trend: 'up'
    },
    { 
      label: 'Pending Payments', 
      value: stats?.pendingPayments || 0, 
      icon: Clock, 
      color: 'from-amber-500 to-orange-600',
      bgColor: 'bg-amber-50',
      textColor: 'text-amber-600',
      change: stats?.pendingPayments > 0 ? '+3' : '0',
      trend: stats?.pendingPayments > 0 ? 'up' : 'down',
      alert: stats?.pendingPayments > 0 
    },
    { 
      label: 'Total Customers', 
      value: stats?.totalCustomers || 0, 
      icon: Users, 
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-600',
      change: '+5%',
      trend: 'up'
    },
  ];

  return (
    <div className="space-y-6 animate-fadeInUp">
      {/* Welcome Header */}
      <div className="bg-gradient-to-br from-[#006633] to-[#004d26] rounded-3xl p-6 text-white shadow-2xl shadow-[#006633]/20 relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
        
        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Leaf size={18} className="text-green-300" />
              <span className="text-green-300 text-sm font-medium">Admin Dashboard</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold">
              Welcome back, <span className="text-green-300">{user?.name?.split(' ')[0] || 'Admin'}</span>! 👋
            </h1>
            <p className="text-green-200/80 text-sm mt-1">
              Here's what's happening with your restaurant today
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2 border border-white/10">
              <div className="flex items-center gap-2">
                <Calendar size={16} className="text-green-300" />
                <span className="text-sm font-medium">
                  {currentTime.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </span>
                <span className="text-green-300/50">|</span>
                <span className="text-sm text-green-300">
                  {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((s, index) => {
          const Icon = s.icon;
          return (
            <div 
              key={s.label} 
              className={`bg-white rounded-2xl p-5 shadow-lg shadow-[#006633]/5 border border-[#006633]/10 hover:shadow-xl hover:shadow-[#006633]/10 transition-all duration-300 hover:-translate-y-1 ${
                s.alert ? 'ring-2 ring-amber-400 ring-offset-2' : ''
              }`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`w-11 h-11 ${s.bgColor} rounded-xl flex items-center justify-center`}>
                  <Icon size={20} className={s.textColor} />
                </div>
                {s.change && (
                  <div className={`flex items-center gap-0.5 text-xs font-semibold ${
                    s.trend === 'up' ? 'text-green-600' : 'text-red-500'
                  }`}>
                    {s.trend === 'up' ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                    {s.change}
                  </div>
                )}
              </div>
              <p className="text-2xl font-extrabold text-gray-900">{s.value}</p>
              <p className="text-sm text-gray-500 mt-0.5">{s.label}</p>
              {s.alert && (
                <div className="mt-2 flex items-center gap-1 text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded-lg">
                  <AlertCircle size={12} />
                  <span className="font-medium">Needs attention</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Top Items */}
        <div className="bg-white rounded-2xl shadow-lg shadow-[#006633]/5 border border-[#006633]/10 p-5 hover:shadow-xl hover:shadow-[#006633]/10 transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-[#006633]/10 rounded-lg flex items-center justify-center">
                <Utensils size={16} className="text-[#006633]" />
              </div>
              <h2 className="font-bold text-gray-800">Top Selling Items</h2>
            </div>
            <span className="text-xs text-gray-400">This month</span>
          </div>
          
          <div className="space-y-3">
            {stats?.topItems?.length > 0 ? (
              stats.topItems.map((item, i) => (
                <div key={item.menuItemId} className="flex items-center gap-3 group">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                    i === 0 ? 'bg-yellow-400' : 
                    i === 1 ? 'bg-gray-400' : 
                    i === 2 ? 'bg-amber-600' : 'bg-[#006633]/20 text-[#006633]'
                  }`}>
                    {i + 1}
                  </span>
                  <span className="flex-1 text-sm text-gray-700 group-hover:text-[#006633] transition-colors">
                    {item.menuItem?.name || 'Unknown Item'}
                  </span>
                  <span className="text-sm font-semibold text-gray-800">
                    {item._sum?.quantity || 0} sold
                  </span>
                  <div className="w-16 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-[#006633] to-[#004d26] rounded-full transition-all duration-1000"
                      style={{ width: `${Math.min((item._sum?.quantity / (stats.topItems[0]?._sum?.quantity || 1)) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-400 text-sm py-4">No sales data available</p>
            )}
          </div>
        </div>

        {/* Recent Reviews */}
        <div className="bg-white rounded-2xl shadow-lg shadow-[#006633]/5 border border-[#006633]/10 p-5 hover:shadow-xl hover:shadow-[#006633]/10 transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-yellow-50 rounded-lg flex items-center justify-center">
                <Star size={16} className="text-yellow-500" />
              </div>
              <h2 className="font-bold text-gray-800">Recent Reviews</h2>
            </div>
            <span className="text-xs text-gray-400">Latest feedback</span>
          </div>
          
          <div className="space-y-3 max-h-64 overflow-y-auto pr-2 scrollbar-thin">
            {stats?.recentRatings?.length > 0 ? (
              stats.recentRatings.slice(0, 5).map((r) => (
                <div key={r.id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-[#f0f5f0] transition-colors group">
                  <div className="w-10 h-10 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
                    {r.customer?.name?.[0]?.toUpperCase() || 'G'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <span key={i} className={`text-sm ${i < (r.restRating || 0) ? 'text-yellow-400' : 'text-gray-200'}`}>
                            ★
                          </span>
                        ))}
                      </div>
                      <span className="text-xs text-gray-400 truncate">
                        {r.customer?.name || 'Anonymous'}
                      </span>
                    </div>
                    {r.review && (
                      <p className="text-sm text-gray-600 mt-0.5 line-clamp-2 group-hover:line-clamp-none transition-all">
                        "{r.review}"
                      </p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(r.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                  <ChevronRight size={14} className="text-gray-300 group-hover:text-[#006633] transition-colors" />
                </div>
              ))
            ) : (
              <p className="text-center text-gray-400 text-sm py-4">No reviews yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl shadow-lg shadow-[#006633]/5 border border-[#006633]/10 p-5">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 bg-[#006633]/10 rounded-lg flex items-center justify-center">
            <CheckCircle size={16} className="text-[#006633]" />
          </div>
          <h2 className="font-bold text-gray-800">Quick Actions</h2>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { icon: <ShoppingBag size={18} />, label: 'View Orders', color: 'from-blue-500 to-blue-600', path: '/admin/orders' },
            { icon: <Utensils size={18} />, label: 'Manage Menu', color: 'from-[#006633] to-[#004d26]', path: '/admin/menu' },
            { icon: <Users size={18} />, label: 'Staff', color: 'from-purple-500 to-purple-600', path: '/admin/staff' },
            { icon: <Settings size={18} />, label: 'Settings', color: 'from-gray-500 to-gray-600', path: '/admin/settings' },
          ].map((action) => (
            <button
              key={action.label}
              onClick={() => navigate(action.path)}
              className="flex flex-col items-center gap-2 p-4 rounded-xl bg-[#f8faf8] hover:bg-white border-2 border-transparent hover:border-[#006633]/20 transition-all duration-200 hover:scale-105 hover:shadow-lg group"
            >
              <div className={`w-12 h-12 bg-gradient-to-br ${action.color} rounded-xl flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform`}>
                {action.icon}
              </div>
              <span className="text-sm font-medium text-gray-700">{action.label}</span>
            </button>
          ))}
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeInUp {
          animation: fadeInUp 0.5s ease-out forwards;
          opacity: 0;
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
          animation: fadeInUp 0.5s ease-out forwards;
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .group:hover .group-hover\\:line-clamp-none {
          -webkit-line-clamp: unset;
        }
      `}</style>
    </div>
  );
}