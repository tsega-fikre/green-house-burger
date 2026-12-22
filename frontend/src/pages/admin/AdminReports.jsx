import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  BarChart2, 
  Calendar, 
  Download, 
  TrendingUp, 
  TrendingDown,
  DollarSign,
  ShoppingBag,
  Users,
  Utensils,
  Truck,
  Leaf,
  Filter,
  RefreshCw,
  PieChart,
  Clock,
  Award
} from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import api from '../../lib/api.js';
import { formatCurrency, formatDate } from '../../lib/utils.js';

export default function AdminReports() {
  const [dateRange, setDateRange] = useState({ from: '', to: '' });
  const [activeTab, setActiveTab] = useState('overview');

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['admin-reports', dateRange],
    queryFn: () => {
      const params = new URLSearchParams();
      if (dateRange.from) params.append('from', dateRange.from);
      if (dateRange.to) params.append('to', dateRange.to);
      return api.get(`/admin/reports?${params}`).then((r) => r.data);
    },
  });

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <BarChart2 size={16} /> },
    { id: 'orders', label: 'Orders', icon: <ShoppingBag size={16} /> },
    { id: 'revenue', label: 'Revenue', icon: <DollarSign size={16} /> },
    { id: 'customers', label: 'Customers', icon: <Users size={16} /> },
  ];

  const summary = data?.summary || {};
  const byType = data?.byType || [];
  const dailySales = data?.byDay || [];
  const topItems = data?.topItems || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f5f0] to-[#e8f0e8] p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-3xl shadow-2xl shadow-[#006633]/10 border border-[#006633]/20 p-6 animate-fadeInUp">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-2xl flex items-center justify-center shadow-lg shadow-[#006633]/20">
                <BarChart2 className="text-white" size={28} />
              </div>
              <div>
                <h1 className="text-3xl font-extrabold text-gray-800 flex items-center gap-2">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#006633] to-[#004d26]">Reports</span> & Analytics
                </h1>
                <p className="text-gray-500 text-sm flex items-center gap-2">
                  <Leaf size={14} className="text-[#006633]" />
                  Track your restaurant performance
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => refetch()} 
                disabled={isRefetching}
                className="px-4 py-2 bg-[#f0f5f0] text-[#006633] rounded-xl hover:bg-[#e8f0e8] transition-colors flex items-center gap-2 text-sm font-medium"
              >
                <RefreshCw size={16} className={isRefetching ? 'animate-spin' : ''} />
                Refresh
              </button>
              <button className="px-4 py-2 bg-[#006633] text-white rounded-xl hover:bg-[#004d26] transition-colors flex items-center gap-2 text-sm font-medium">
                <Download size={16} />
                Export
              </button>
            </div>
          </div>
        </div>

        {/* Date Filter */}
        <div className="bg-white rounded-2xl p-4 border border-[#006633]/10 shadow-sm animate-fadeInUp animation-delay-100">
          <div className="flex flex-col sm:flex-row items-end gap-4">
            <div className="flex-1 flex flex-wrap gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5 flex items-center gap-1">
                  <Calendar size={14} /> From
                </label>
                <input 
                  type="date" 
                  className="px-4 py-2.5 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] outline-none text-gray-700 text-sm w-full sm:w-auto"
                  value={dateRange.from} 
                  onChange={(e) => setDateRange((r) => ({ ...r, from: e.target.value }))} 
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5 flex items-center gap-1">
                  <Calendar size={14} /> To
                </label>
                <input 
                  type="date" 
                  className="px-4 py-2.5 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] outline-none text-gray-700 text-sm w-full sm:w-auto"
                  value={dateRange.to} 
                  onChange={(e) => setDateRange((r) => ({ ...r, to: e.target.value }))} 
                />
              </div>
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <button 
                onClick={() => refetch()} 
                className="flex-1 sm:flex-none px-6 py-2.5 bg-[#006633] text-white rounded-xl hover:bg-[#004d26] transition-colors text-sm font-medium"
              >
                Apply
              </button>
              <button 
                onClick={() => setDateRange({ from: '', to: '' })} 
                className="flex-1 sm:flex-none px-6 py-2.5 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 transition-colors text-sm font-medium"
              >
                Clear
              </button>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="bg-white rounded-3xl p-12 shadow-xl shadow-[#006633]/10 border border-[#006633]/20 flex items-center justify-center">
            <LoadingSpinner className="py-20" size="lg" />
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-fadeInUp animation-delay-200">
              {[
                { 
                  label: 'Total Orders', 
                  value: summary._count || 0, 
                  icon: <ShoppingBag size={18} />, 
                  color: 'from-blue-500 to-indigo-500',
                  bgColor: 'bg-blue-50',
                  textColor: 'text-blue-600',
                  change: '+12%'
                },
                { 
                  label: 'Total Revenue', 
                  value: formatCurrency(summary._sum?.totalAmount || 0), 
                  icon: <DollarSign size={18} />, 
                  color: 'from-green-500 to-emerald-500',
                  bgColor: 'bg-green-50',
                  textColor: 'text-green-600',
                  change: '+8%'
                },
                { 
                  label: 'Booking Fees', 
                  value: formatCurrency(summary._sum?.bookingFee || 0), 
                  icon: <Award size={18} />, 
                  color: 'from-purple-500 to-purple-600',
                  bgColor: 'bg-purple-50',
                  textColor: 'text-purple-600',
                  change: '+5%'
                },
                { 
                  label: 'Avg. Order Value', 
                  value: summary._count > 0 ? formatCurrency(summary._sum?.totalAmount / summary._count) : 'ETB 0', 
                  icon: <TrendingUp size={18} />, 
                  color: 'from-amber-500 to-orange-500',
                  bgColor: 'bg-amber-50',
                  textColor: 'text-amber-600',
                  change: '+3%'
                },
              ].map((stat, idx) => (
                <div key={stat.label} className="bg-white rounded-2xl p-4 shadow-lg shadow-[#006633]/5 border border-[#006633]/10 hover:shadow-xl hover:shadow-[#006633]/10 transition-all duration-300 hover:-translate-y-1">
                  <div className="flex items-center justify-between">
                    <div className={`w-10 h-10 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center text-white`}>
                      {stat.icon}
                    </div>
                    <div className="flex items-center gap-0.5 text-xs font-semibold text-green-600">
                      <TrendingUp size={12} />
                      {stat.change}
                    </div>
                  </div>
                  <p className="text-xl font-extrabold text-gray-800 mt-2">{stat.value}</p>
                  <p className="text-sm text-gray-500 mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Charts Section */}
            <div className="grid md:grid-cols-2 gap-6 animate-fadeInUp animation-delay-300">
              {/* Orders by Type */}
              <div className="bg-white rounded-2xl shadow-lg shadow-[#006633]/5 border border-[#006633]/10 p-5 hover:shadow-xl hover:shadow-[#006633]/10 transition-all duration-300">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-[#006633]/10 rounded-lg flex items-center justify-center">
                      <PieChart size={16} className="text-[#006633]" />
                    </div>
                    <h2 className="font-bold text-gray-800">Orders by Type</h2>
                  </div>
                </div>
                
                {byType.length > 0 ? (
                  <div className="space-y-4">
                    {byType.map((t) => {
                      const total = byType.reduce((sum, item) => sum + item._count, 0);
                      const percentage = total > 0 ? (t._count / total) * 100 : 0;
                      const isDineIn = t.type === 'DINE_IN';
                      
                      return (
                        <div key={t.type} className="space-y-1.5">
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                              <span className={`w-3 h-3 rounded-full ${isDineIn ? 'bg-purple-500' : 'bg-blue-500'}`}></span>
                              <span className="font-medium text-gray-700">
                                {isDineIn ? '🍽️ Dine-in' : '🚚 Delivery'}
                              </span>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="font-bold text-gray-800">{t._count}</span>
                              <span className="text-xs text-gray-400">{percentage.toFixed(1)}%</span>
                            </div>
                          </div>
                          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-1000 ${
                                isDineIn ? 'bg-gradient-to-r from-purple-500 to-purple-600' : 'bg-gradient-to-r from-blue-500 to-blue-600'
                              }`}
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                          <p className="text-xs text-gray-400">{formatCurrency(t._sum?.totalAmount || 0)}</p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-center text-gray-400 text-sm py-4">No order data available</p>
                )}
              </div>

              {/* Top Items */}
              <div className="bg-white rounded-2xl shadow-lg shadow-[#006633]/5 border border-[#006633]/10 p-5 hover:shadow-xl hover:shadow-[#006633]/10 transition-all duration-300">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-[#006633]/10 rounded-lg flex items-center justify-center">
                      <Utensils size={16} className="text-[#006633]" />
                    </div>
                    <h2 className="font-bold text-gray-800">Top Selling Items</h2>
                  </div>
                  <span className="text-xs text-gray-400">By quantity</span>
                </div>
                
                {topItems.length > 0 ? (
                  <div className="space-y-3 max-h-64 overflow-y-auto pr-2 scrollbar-thin">
                    {topItems.slice(0, 5).map((item, i) => {
                      const maxQuantity = topItems[0]?._sum?.quantity || 1;
                      const percentage = (item._sum?.quantity / maxQuantity) * 100;
                      
                      return (
                        <div key={item.menuItemId} className="group">
                          <div className="flex items-center justify-between text-sm mb-1">
                            <div className="flex items-center gap-3">
                              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                                i === 0 ? 'bg-yellow-400' : 
                                i === 1 ? 'bg-gray-400' : 
                                i === 2 ? 'bg-amber-600' : 'bg-[#006633]/30 text-[#006633]'
                              }`}>
                                {i + 1}
                              </span>
                              <span className="font-medium text-gray-700 group-hover:text-[#006633] transition-colors">
                                {item.menuItem?.name || 'Unknown'}
                              </span>
                            </div>
                            <span className="font-bold text-gray-800">{item._sum?.quantity || 0}</span>
                          </div>
                          <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-[#006633] to-[#004d26] rounded-full transition-all duration-1000"
                              style={{ width: `${Math.min(percentage, 100)}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-center text-gray-400 text-sm py-4">No item sales data available</p>
                )}
              </div>
            </div>

            {/* Daily Sales Trend */}
            {(() => {
              // Group raw byDay rows by date string
              const grouped = {};
              dailySales.forEach((row) => {
                const dateKey = new Date(row.createdAt).toLocaleDateString('en-CA'); // YYYY-MM-DD
                grouped[dateKey] = (grouped[dateKey] || 0) + (row.totalAmount || 0);
              });
              const chartData = Object.entries(grouped).map(([date, total]) => ({ date, total }));
              if (chartData.length === 0) return null;
              return (
              <div className="bg-white rounded-2xl shadow-lg shadow-[#006633]/5 border border-[#006633]/10 p-5 animate-fadeInUp animation-delay-400">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-[#006633]/10 rounded-lg flex items-center justify-center">
                      <TrendingUp size={16} className="text-[#006633]" />
                    </div>
                    <h2 className="font-bold text-gray-800">Daily Sales Trend</h2>
                  </div>
                  <span className="text-xs text-gray-400">Last {chartData.length} days</span>
                </div>
                
                <div className="h-48 flex items-end gap-1">
                  {chartData.map((day, i) => {
                    const max = Math.max(...chartData.map(d => d.total || 0));
                    const height = max > 0 ? (day.total / max) * 100 : 0;
                    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                    const date = new Date(day.date);
                    
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1 group relative">
                        <div 
                          className="w-full bg-gradient-to-t from-[#006633] to-[#004d26] rounded-t-lg transition-all duration-500 group-hover:from-[#004d26] group-hover:to-[#003319]"
                          style={{ height: `${Math.max(height * 0.8, 2)}%` }}
                        >
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs rounded-lg px-2 py-1 whitespace-nowrap pointer-events-none z-10">
                            {formatCurrency(day.total || 0)}
                          </div>
                        </div>
                        <span className="text-[10px] text-gray-400">{dayNames[date.getDay()]}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
              );
            })()}

            {/* Footer */}
            <div className="text-center text-sm text-gray-500 animate-fadeInUp animation-delay-500">
              <span className="bg-white/80 backdrop-blur-sm px-6 py-3 rounded-full border border-[#006633]/10 shadow-sm">
                <Leaf size={14} className="inline mr-1 text-[#006633]" />
                Report generated on {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            </div>
          </>
        )}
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
        .animation-delay-500 {
          animation-delay: 0.5s;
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
          animation: fadeInUp 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
}