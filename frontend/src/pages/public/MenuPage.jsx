import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ShoppingCart, Search, X, Grid, List, Filter, Utensils, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar.jsx';
import MenuCard from '../../components/MenuCard.jsx';
import CartDrawer from '../../components/CartDrawer.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import api from '../../lib/api.js';
import { useCartStore } from '../../store/cart.store.js';
import { useTranslateMap } from '../../hooks/useTranslate.js';

export default function MenuPage() {
  const [cartOpen, setCartOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const items = useCartStore((s) => s.items);
  const orderType = useCartStore((s) => s.orderType);
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);

  const canOrder = orderType === 'DINE_IN';

  const t = useTranslateMap({
    title:        'Our Menu',
    subtitle:     'Fresh, healthy & delicious options',
    cartBtn:      'Cart',
    browseOnly:   'Browse only',
    orderNow:     'Order Now',
    browsingMsg:  "You're browsing the menu",
    browsingHint: 'To place an order, scan your table QR code or start a delivery order from the home page.',
    startOrdering:'Start Ordering',
    searchPlaceholder: 'Search menu items...',
    allCategory:  'All',
    noItems:      'No items found',
    noItemsSub:   'Try adjusting your search or filter',
    showing:      'Showing',
    deliciousItems: 'delicious items',
    browseMode:   'Browse mode',
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('/categories').then((r) => r.data),
  });

  const { data: menuItems = [], isLoading } = useQuery({
    queryKey: ['menu', activeCategory],
    queryFn: () =>
      api.get(`/menu?available=true${activeCategory !== 'all' ? `&categoryId=${activeCategory}` : ''}`)
        .then((r) => r.data),
  });

  const filteredItems = menuItems.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-white">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl shadow-green-100/50 p-6 mb-6 border border-green-100/30 animate-fadeInUp">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-green-600 to-emerald-700 rounded-2xl flex items-center justify-center shadow-lg shadow-green-200">
                <Utensils className="text-white" size={28} />
              </div>
              <div>
                <h1 className="text-3xl font-extrabold text-gray-800 flex items-center gap-2">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600">Our</span> {t.title}
                </h1>
                <p className="text-gray-500 text-sm">🌿 {t.subtitle}</p>
              </div>
            </div>

            {/* Cart button — only shown when ordering is active */}
            {canOrder ? (
              <button
                onClick={() => setCartOpen(true)}
                className="relative group bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold px-6 py-3 rounded-2xl flex items-center gap-2 shadow-lg shadow-green-200 hover:shadow-green-300/50 transition-all duration-300 hover:scale-105"
              >
                <ShoppingCart size={18} className="group-hover:rotate-12 transition-transform" />
                <span>{t.cartBtn}</span>
                {itemCount > 0 && (
                  <span className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold animate-pulse">
                    {itemCount}
                  </span>
                )}
              </button>
            ) : (
              <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-2.5">
                <Eye size={16} className="text-amber-500 flex-shrink-0" />
                <span className="text-amber-700 text-sm font-medium">{t.browseOnly}</span>
                <Link
                  to="/"
                  className="ml-2 text-xs bg-amber-500 text-white px-3 py-1 rounded-xl font-semibold hover:bg-amber-600 transition-colors"
                >
                  {t.orderNow}
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Browse-only banner */}
        {!canOrder && (
          <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 mb-6 flex flex-col sm:flex-row items-start sm:items-center gap-3 animate-fadeInUp animation-delay-100">
            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <Eye size={20} className="text-amber-500" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-amber-800 text-sm">{t.browsingMsg}</p>
              <p className="text-amber-600 text-xs mt-0.5">{t.browsingHint}</p>
            </div>
            <Link
              to="/"
              className="flex-shrink-0 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm rounded-xl transition-colors shadow-md"
            >
              🍽️ {t.startOrdering}
            </Link>
          </div>
        )}
        {/* Search & Filters */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 mb-6 border border-green-100/50 shadow-sm animate-fadeInUp animation-delay-100">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-green-400" size={18} />
              <input
                type="text"
                placeholder={t.searchPlaceholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-green-50/50 border-2 border-green-200/50 rounded-xl focus:ring-4 focus:ring-green-200 focus:border-green-400 transition-all duration-200 outline-none text-gray-700"
              />
              {searchTerm && (
                <button 
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X size={18} />
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => setViewMode('grid')}
                className={`p-2.5 rounded-xl transition-all duration-200 ${
                  viewMode === 'grid' 
                    ? 'bg-green-600 text-white shadow-lg shadow-green-200' 
                    : 'bg-white text-gray-500 hover:bg-green-50 border border-green-200/50'
                }`}
              >
                <Grid size={18} />
              </button>
              <button 
                onClick={() => setViewMode('list')}
                className={`p-2.5 rounded-xl transition-all duration-200 ${
                  viewMode === 'list' 
                    ? 'bg-green-600 text-white shadow-lg shadow-green-200' 
                    : 'bg-white text-gray-500 hover:bg-green-50 border border-green-200/50'
                }`}
              >
                <List size={18} />
              </button>
              <button className="p-2.5 bg-white text-gray-500 rounded-xl hover:bg-green-50 transition-colors border border-green-200/50">
                <Filter size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-6 scrollbar-hide">
          <button 
            onClick={() => setActiveCategory('all')}
            className={`flex-shrink-0 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 ${
              activeCategory === 'all' 
                ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg shadow-green-200 scale-105' 
                : 'bg-white text-gray-600 border-2 border-green-200/50 hover:border-green-400 hover:scale-105'
            }`}
          >
            🌿 {t.allCategory}
          </button>
          {categories.map((cat) => (
            <button 
              key={cat.id} 
              onClick={() => setActiveCategory(cat.id)}
              className={`flex-shrink-0 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 ${
                activeCategory === cat.id 
                  ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg shadow-green-200 scale-105' 
                  : 'bg-white text-gray-600 border-2 border-green-200/50 hover:border-green-400 hover:scale-105'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <LoadingSpinner className="py-20" size="lg" />
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-20 bg-white/50 backdrop-blur-sm rounded-3xl border border-green-100/30">
            <div className="text-6xl mb-4">🌱</div>
            <h3 className="text-xl font-bold text-gray-700">{t.noItems}</h3>
            <p className="text-gray-400 mt-2">{t.noItemsSub}</p>
          </div>
        ) : (
          <div className={`grid ${
            viewMode === 'grid' 
              ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4' 
              : 'grid-cols-1'
          } gap-4 pb-10`}>
            {filteredItems.map((item, index) => (
              <div 
                key={item.id} 
                className="animate-fadeInUp"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <MenuCard item={item} viewMode={viewMode} canOrder={canOrder} context="TABLE" />
              </div>
            ))}
          </div>
        )}

        {/* Stats */}
        {filteredItems.length > 0 && (
          <div className="mt-8 text-center text-sm text-gray-500 animate-fadeInUp animation-delay-200">
            <span className="bg-white/80 backdrop-blur-sm px-6 py-3 rounded-full border border-green-100/50">
              🌿 {t.showing} <span className="font-bold text-green-700">{filteredItems.length}</span> {t.deliciousItems}
              {!canOrder && <span className="text-amber-500 ml-2">• {t.browseMode}</span>}
            </span>
          </div>
        )}
      </div>

      {canOrder && (
        <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} onCheckout={() => setCartOpen(false)} />
      )}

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
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        [style*="animation-delay"] {
          opacity: 0;
          animation: fadeInUp 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
}