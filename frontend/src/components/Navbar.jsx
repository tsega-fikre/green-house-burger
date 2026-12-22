import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  ShoppingCart, 
  User, 
  Menu, 
  X, 
  LogOut, 
  Leaf, 
  Home, 
  Utensils, 
  Truck,
  LayoutDashboard,
  ChevronDown,
  Settings,
  Globe,
  Table2
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '../store/auth.store.js';
import { useCartStore } from '../store/cart.store.js';
import { useLanguageStore, LANGUAGES } from '../store/language.store.js';
import { getTableSession } from '../pages/public/TableAuthPage.jsx';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { user, logout } = useAuthStore();
  const items = useCartStore((s) => s.items);
  const navigate = useNavigate();
  const location = useLocation();
  const userMenuRef = useRef(null);
  const langMenuRef = useRef(null);
  const { lang, setLang } = useLanguageStore();
  const currentLang = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];

  const itemCount = items.reduce((s, i) => s + i.quantity, 0);

  // Detect if user is currently in a table session
  const tableSession = getTableSession();
  const isTableRoute = location.pathname.includes('/table/');
  const inTableContext = !!(tableSession || isTableRoute);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close user menu on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
      if (langMenuRef.current && !langMenuRef.current.contains(event.target)) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
    navigate('/');
  };

  // When in table context: show "Your Table" link, hide Delivery
  // When not in table context: show normal nav
  const navLinks = inTableContext
    ? [
        { to: '/', label: 'Home', icon: <Home size={16} /> },
        {
          to: tableSession ? `/table/${tableSession.qrToken}/order` : location.pathname,
          label: `Table ${tableSession?.tableNumber ?? ''}`,
          icon: <Table2 size={16} />,
        },
      ]
    : [
        { to: '/', label: 'Home', icon: <Home size={16} /> },
        { to: '/menu', label: 'Menu', icon: <Utensils size={16} /> },
        { to: '/delivery', label: 'Delivery', icon: <Truck size={16} /> },
      ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className={`
      bg-white border-b border-[#006633]/10 sticky top-0 z-50 transition-all duration-300
      ${isScrolled ? 'shadow-lg shadow-[#006633]/5' : 'shadow-sm'}
    `}>
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6">
        <div className="flex items-center justify-between h-14 sm:h-16 md:h-[72px]">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 sm:gap-3 group flex-shrink-0">
            <div className="relative">
              <div className="w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg shadow-[#006633]/20 group-hover:scale-105 transition-transform duration-300">
                <Leaf className="text-white" size={18} />
              </div>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse border-2 border-white"></div>
            </div>
            <div className="hidden sm:block">
              <p className="font-extrabold text-[#006633] text-sm sm:text-base leading-tight tracking-tight">
                Green House
              </p>
              <p className="text-gray-400 text-[8px] sm:text-[10px] leading-tight tracking-widest font-medium">
                BURGER • FRESH & SUSTAINABLE
              </p>
            </div>
            <div className="sm:hidden">
              <p className="font-extrabold text-[#006633] text-xs leading-tight">GH</p>
              <p className="text-gray-400 text-[6px] leading-tight tracking-widest">BURGER</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`
                  px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 flex items-center gap-2
                  ${isActive(link.to) 
                    ? 'bg-[#006633] text-white shadow-lg shadow-[#006633]/20' 
                    : 'text-gray-600 hover:bg-[#f0f5f0] hover:text-[#006633]'
                  }
                `}
              >
                {link.icon}
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Language Switcher */}
            <div className="relative" ref={langMenuRef}>
              <button
                onClick={() => setLangMenuOpen(!langMenuOpen)}
                className="flex items-center gap-1 p-2 hover:bg-[#f0f5f0] rounded-xl transition-all duration-200 text-gray-600 hover:text-[#006633]"
                title="Change language"
              >
                <Globe size={16} />
                <span className="text-xs font-bold hidden sm:inline">{currentLang.label}</span>
                <ChevronDown size={12} className={`transition-transform duration-200 ${langMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {langMenuOpen && (
                <div className="absolute right-0 mt-2 w-40 bg-white rounded-xl shadow-2xl border border-[#006633]/10 py-1 z-50 animate-slideDown">
                  {LANGUAGES.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => { setLang(l.code); setLangMenuOpen(false); }}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                        lang === l.code
                          ? 'bg-[#f0f5f0] text-[#006633] font-bold'
                          : 'text-gray-700 hover:bg-[#f0f5f0]'
                      }`}
                    >
                      <span className="text-base">{l.flag}</span>
                      <div className="text-left">
                        <div className="font-semibold">{l.label}</div>
                        <div className="text-[10px] text-gray-400">{l.name}</div>
                      </div>
                      {lang === l.code && <span className="ml-auto text-[#006633] text-xs">✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Cart Button */}
            <Link 
              to={inTableContext && tableSession ? `/table/${tableSession.qrToken}/order` : '/menu'}
              className="relative p-2 hover:bg-[#f0f5f0] rounded-xl transition-all duration-200 group"
            >
              <ShoppingCart size={20} className="text-gray-600 group-hover:text-[#006633] transition-colors" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[20px] h-5 bg-gradient-to-r from-[#006633] to-[#004d26] text-white text-[10px] rounded-full flex items-center justify-center font-bold px-1.5 shadow-lg shadow-[#006633]/20 animate-pulse">
                  {itemCount > 99 ? '99+' : itemCount}
                </span>
              )}
            </Link>

            {/* User Menu */}
            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-1.5 sm:gap-2 p-1.5 sm:p-2 hover:bg-[#f0f5f0] rounded-xl transition-all duration-200 group"
                >
                  <div className="w-8 h-8 sm:w-9 sm:h-9 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-xl flex items-center justify-center shadow-lg shadow-[#006633]/20 group-hover:scale-105 transition-transform">
                    <span className="text-white font-bold text-xs sm:text-sm">
                      {user.name?.[0]?.toUpperCase() || 'U'}
                    </span>
                  </div>
                  <span className="hidden sm:inline text-sm font-medium text-gray-700 max-w-[80px] truncate">
                    {user.name?.split(' ')[0] || 'User'}
                  </span>
                  <ChevronDown size={16} className={`text-gray-400 transition-transform duration-200 ${userMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Menu */}
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 sm:w-64 bg-white rounded-xl shadow-2xl border border-[#006633]/10 py-1.5 animate-slideDown z-50">
                    {/* User Info */}
                    <div className="px-4 py-3 border-b border-[#006633]/10">
                      <p className="font-semibold text-gray-800 text-sm">{user.name}</p>
                      <p className="text-xs text-gray-400 truncate">{user.email}</p>
                      <span className="inline-block mt-1.5 px-2 py-0.5 bg-[#f0f5f0] text-[#006633] text-[10px] font-semibold rounded-full">
                        {user.role || 'Customer'}
                      </span>
                    </div>

                    {/* Navigation Links */}
                    <div className="py-1">
                      {user.role !== 'CUSTOMER' && (
                        <Link
                          to={`/${user.role.toLowerCase()}`}
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-[#f0f5f0] transition-colors"
                        >
                          <LayoutDashboard size={16} className="text-[#006633]" />
                          Dashboard
                        </Link>
                      )}
                      <Link
                        to="/profile"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-[#f0f5f0] transition-colors"
                      >
                        <User size={16} className="text-[#006633]" />
                        Profile
                      </Link>
                      <Link
                        to="/settings"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-[#f0f5f0] transition-colors"
                      >
                        <Settings size={16} className="text-[#006633]" />
                        Settings
                      </Link>
                    </div>

                    {/* Divider */}
                    <div className="border-t border-[#006633]/10 my-1"></div>

                    {/* Logout */}
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors w-full"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link 
                to="/login" 
                className="bg-[#006633] hover:bg-[#004d26] text-white font-bold px-4 sm:px-5 py-2 rounded-xl transition-all duration-200 shadow-lg shadow-[#006633]/20 hover:shadow-[#006633]/30 text-sm flex items-center gap-2"
              >
                <User size={16} />
                <span className="hidden sm:inline">Login</span>
              </Link>
            )}

            {/* Mobile Menu Button */}
            <button 
              className="md:hidden p-2 hover:bg-[#f0f5f0] rounded-xl transition-all duration-200"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X size={20} className="text-gray-600" />
              ) : (
                <Menu size={20} className="text-gray-600" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-3 border-t border-[#006633]/10 space-y-1 animate-slideDown">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                  ${isActive(link.to) 
                    ? 'bg-[#006633] text-white shadow-lg shadow-[#006633]/20' 
                    : 'text-gray-600 hover:bg-[#f0f5f0] hover:text-[#006633]'
                  }
                `}
              >
                {link.icon}
                {link.label}
              </Link>
            ))}

            {/* Mobile User Actions */}
            {user ? (
              <>
                <div className="border-t border-[#006633]/10 my-2"></div>
                <div className="px-4 py-2">
                  <p className="font-semibold text-gray-800 text-sm">{user.name}</p>
                  <p className="text-xs text-gray-400 truncate">{user.email}</p>
                </div>
                {user.role !== 'CUSTOMER' && (
                  <Link
                    to={`/${user.role.toLowerCase()}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-600 hover:bg-[#f0f5f0] hover:text-[#006633] transition-all duration-200"
                  >
                    <LayoutDashboard size={16} />
                    Dashboard
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-all duration-200 w-full"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <div className="border-t border-[#006633]/10 my-2"></div>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium bg-[#006633] text-white hover:bg-[#004d26] transition-all duration-200"
                >
                  <User size={16} />
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-600 hover:bg-[#f0f5f0] transition-all duration-200"
                >
                  Create Account
                </Link>
              </>
            )}

            {/* Brand Footer */}
            <div className="border-t border-[#006633]/10 mt-2 pt-3">
              <p className="text-[10px] text-gray-400 text-center flex items-center justify-center gap-1">
                <Leaf size={10} className="text-[#006633]" />
                <span className="text-[#006633] font-medium">Green House Burger</span>
                <span className="text-gray-300">•</span>
                <span>Fresh & Sustainable</span>
              </p>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slideDown {
          animation: slideDown 0.3s ease-out forwards;
        }
      `}</style>
    </nav>
  );
}