import { useState, useEffect } from 'react';
import { Routes, Route, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  UtensilsCrossed, 
  Grid3X3, 
  Table, 
  Users, 
  Truck, 
  ShoppingBag, 
  BarChart2, 
  Star, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Leaf,
  ChevronRight,
  Bell,
  UserCircle,
  Home,
  ChevronDown
} from 'lucide-react';
import { useAuthStore } from '../../store/auth.store.js';

import AdminHome from './AdminHome.jsx';
import AdminOrders from './AdminOrders.jsx';
import AdminMenu from './AdminMenu.jsx';
import AdminCategories from './AdminCategories.jsx';
import AdminTables from './AdminTables.jsx';
import AdminStaff from './AdminStaff.jsx';
import AdminReports from './AdminReports.jsx';
import AdminRatings from './AdminRatings.jsx';
import AdminSettings from './AdminSettings.jsx';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/menu', label: 'Menu', icon: UtensilsCrossed },
  { to: '/admin/categories', label: 'Categories', icon: Grid3X3 },
  { to: '/admin/tables', label: 'Tables', icon: Table },
  { to: '/admin/staff', label: 'Staff', icon: Users },
  { to: '/admin/reports', label: 'Reports', icon: BarChart2 },
  { to: '/admin/ratings', label: 'Reviews', icon: Star },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminDashboard() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications] = useState(3);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Close sidebar on route change (mobile)
  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [location, isMobile]);

  const handleLogout = () => { 
    logout(); 
    navigate('/login'); 
  };

  const getPageTitle = () => {
    const currentNav = NAV.find(item => 
      item.to === location.pathname || 
      (item.end && location.pathname === '/admin')
    );
    return currentNav?.label || 'Dashboard';
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-[#f0f5f0] to-[#e8f0e8]">
      {/* Sidebar Overlay (mobile) */}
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
              <Leaf className="text-white" size={20} />
            </div>
            <div>
              <p className="font-extrabold text-base sm:text-lg leading-tight tracking-tight">Green House</p>
              <p className="text-green-300 text-[10px] sm:text-xs font-medium">Admin Panel</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 sm:p-4 space-y-0.5 overflow-y-auto scrollbar-thin">
          {NAV.map((item) => {
            const Icon = item.icon;
            const isActive = item.end 
              ? location.pathname === '/admin'
              : location.pathname.startsWith(item.to);
            
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => {
                  if (isMobile) setSidebarOpen(false);
                }}
                className={`
                  flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl text-sm font-medium transition-all duration-200 group
                  ${isActive 
                    ? 'bg-white/20 text-white shadow-lg shadow-black/10 scale-[1.02]' 
                    : 'text-green-100/70 hover:bg-white/10 hover:text-white hover:scale-[1.02]'
                  }
                `}
              >
                <Icon size={18} className="flex-shrink-0" />
                <span className="flex-1 text-sm sm:text-base">{item.label}</span>
                {isActive && (
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
                )}
                <ChevronRight size={14} className={`opacity-0 transition-all duration-200 ${isActive ? 'opacity-100 translate-x-0' : '-translate-x-2'}`} />
              </NavLink>
            );
          })}
        </nav>

        {/* User Profile */}
        <div className="p-3 sm:p-4 border-t border-white/10 flex-shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-white/20 to-white/10 rounded-xl flex items-center justify-center border border-white/10 flex-shrink-0">
              <span className="text-base sm:text-lg font-bold text-white">
                {user?.name?.[0]?.toUpperCase() || 'G'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{user?.name || 'Admin'}</p>
              <p className="text-[10px] sm:text-xs text-green-300 truncate">{user?.email || 'admin@greenhouse.com'}</p>
            </div>
            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-400 rounded-full animate-pulse flex-shrink-0"></div>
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

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar - Responsive */}
        <header className="bg-white/80 backdrop-blur-sm border-b border-[#006633]/10 px-3 sm:px-4 md:px-6 py-3 sm:py-4 flex items-center justify-between shadow-sm sticky top-0 z-30">
          <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
            {/* Mobile Menu Button */}
            <button 
              onClick={() => setSidebarOpen(true)} 
              className="md:hidden p-1.5 sm:p-2 hover:bg-[#f0f5f0] rounded-xl transition-colors"
            >
              <Menu size={20} className="text-[#006633]" />
            </button>
            
            {/* Page Title */}
            <div>
              <h2 className="text-base sm:text-lg md:text-xl font-bold text-gray-800">
                <span className="text-[#006633]">{getPageTitle()}</span>
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 hidden sm:block">
                Welcome back, <span className="text-[#006633] font-medium">{user?.name?.split(' ')[0] || 'Admin'}</span> 👋
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Notification Bell */}
            <button className="relative p-1.5 sm:p-2 hover:bg-[#f0f5f0] rounded-xl transition-colors">
              <Bell size={18} className="text-gray-600" />
              {notifications > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 sm:w-5 sm:h-5 bg-red-500 text-white text-[8px] sm:text-[10px] rounded-full flex items-center justify-center font-bold animate-pulse">
                  {notifications}
                </span>
              )}
            </button>

            {/* User Avatar (mobile) */}
            <div className="md:hidden w-8 h-8 sm:w-9 sm:h-9 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-xl flex items-center justify-center shadow-lg shadow-[#006633]/20">
              <UserCircle size={18} className="text-white" />
            </div>

            {/* User Menu (desktop) */}
            <div className="hidden md:flex items-center gap-2 relative">
              <button 
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 p-1.5 hover:bg-[#f0f5f0] rounded-xl transition-colors"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-xl flex items-center justify-center shadow-lg shadow-[#006633]/20">
                  <span className="text-white font-bold text-sm">
                    {user?.name?.[0]?.toUpperCase() || 'A'}
                  </span>
                </div>
                <ChevronDown size={16} className="text-gray-400" />
              </button>
              
              {userMenuOpen && (
                <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-xl shadow-2xl border border-[#006633]/10 py-1 animate-fadeIn z-50">
                  <div className="px-4 py-3 border-b border-[#006633]/10">
                    <p className="font-semibold text-gray-800 text-sm">{user?.name}</p>
                    <p className="text-xs text-gray-400">{user?.email}</p>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                  >
                    <LogOut size={14} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-3 sm:p-4 md:p-6 overflow-auto">
          <Routes>
            <Route index element={<AdminHome />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="menu" element={<AdminMenu />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="tables" element={<AdminTables />} />
            <Route path="staff" element={<AdminStaff />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="ratings" element={<AdminRatings />} />
            <Route path="settings" element={<AdminSettings />} />
          </Routes>
        </main>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
        .animate-slideIn {
          animation: slideIn 0.2s ease-out forwards;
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
        .scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background: rgba(255,255,255,0.3);
        }
      `}</style>
    </div>
  );
}