import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
  ShoppingCart, Truck, Search, X, Grid, List,
  Filter, CheckCircle, ChevronRight
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Navbar from '../../components/Navbar.jsx';
import MenuCard from '../../components/MenuCard.jsx';
import CartDrawer from '../../components/CartDrawer.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import LocationPicker from '../../components/LocationPicker.jsx';
import api from '../../lib/api.js';
import { useCartStore } from '../../store/cart.store.js';
import { formatCurrency } from '../../lib/utils.js';
import { useTranslateMap } from '../../hooks/useTranslate.js';

export default function DeliveryOrderPage() {
  const navigate = useNavigate();
  const [cartOpen, setCartOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [form, setForm] = useState({ guestName: '', guestPhone: '', guestAddress: '', guestLat: null, guestLng: null, specialNotes: '' });

  const t = useTranslateMap({
    title:          'Delivery Order',
    subtitle:       'Browse menu and order to your doorstep',
    cart:           'Cart',
    searchPlaceholder: 'Search menu items...',
    allCategory:    'All',
    noItems:        'No items found',
    noItemsSub:     'Try adjusting your search or filter',
    showing:        'Showing',
    itemsAvailable: 'items available for delivery',
    checkout:       'Checkout',
    deliveryDetails:'Delivery Details',
    yourName:       'Your name',
    phoneNumber:    'Phone number',
    specialNotes:   'Special notes (optional)',
    subtotal:       'Subtotal',
    deliveryFee:    'Delivery fee',
    total:          'Total',
    paymentNote:    "Payment: You'll pay a booking fee of",
    paymentNote2:   'via Mobile Money to confirm. Remaining balance paid on delivery.',
    back:           'Back',
    placeOrder:     'Place Order',
    placing:        'Placing...',
  });

  const { items, setOrderContext, clearCart } = useCartStore();
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);

  // Delivery page always allows ordering
  const canOrder = true;

  useEffect(() => { setOrderContext('DELIVERY'); }, []);

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('/categories').then((r) => r.data),
  });

  const { data: menuItems = [], isLoading } = useQuery({
    queryKey: ['menu', activeCategory],
    queryFn: () =>
      api.get(`/menu?available=true${activeCategory !== 'all' ? `&categoryId=${activeCategory}` : ''}`).then((r) => r.data),
  });

  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: () => api.get('/settings').then((r) => r.data),
  });

  const deliveryFee = settings?.deliveryFee || 50;
  const bookingFee = settings?.bookingFeeType === 'percentage'
    ? (total * settings.bookingFeeValue) / 100
    : settings?.bookingFeeValue || 100;

  const filteredItems = menuItems.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const placeMutation = useMutation({
    mutationFn: () =>
      api.post('/orders/delivery', {
        items: items.map((i) => ({ menuItemId: i.menuItemId, quantity: i.quantity, notes: i.notes })),
        guestName: form.guestName,
        guestPhone: form.guestPhone,
        guestAddress: form.guestAddress,
        guestLat: form.guestLat,
        guestLng: form.guestLng,
        specialNotes: form.specialNotes,
      }),
    onSuccess: (res) => {
      toast.success('Order placed! Please complete your payment.');
      clearCart();
      navigate(`/order/${res.data.id}/payment`);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to place order'),
  });

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const valid = form.guestName && form.guestPhone && form.guestAddress;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-white">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-6">

        {/* Header — matches MenuPage */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl shadow-green-100/50 p-6 mb-6 border border-green-100/30 animate-fadeInUp">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-green-600 to-emerald-700 rounded-2xl flex items-center justify-center shadow-lg shadow-green-200">
                <Truck className="text-white" size={28} />
              </div>
              <div>
                <h1 className="text-3xl font-extrabold text-gray-800 flex items-center gap-2">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600">Delivery</span> {t.title}
                </h1>
                <p className="text-gray-500 text-sm">🚴 {t.subtitle}</p>
              </div>
            </div>

            {/* Cart button */}
            <button
              onClick={() => setCartOpen(true)}
              className="relative group bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold px-6 py-3 rounded-2xl flex items-center gap-2 shadow-lg shadow-green-200 hover:shadow-green-300/50 transition-all duration-300 hover:scale-105"
            >
              <ShoppingCart size={18} className="group-hover:rotate-12 transition-transform" />
              <span>{t.cart}</span>
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold animate-pulse">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Search & Filters — matches MenuPage */}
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
                className={`p-2.5 rounded-xl transition-all duration-200 ${viewMode === 'grid' ? 'bg-green-600 text-white shadow-lg shadow-green-200' : 'bg-white text-gray-500 hover:bg-green-50 border border-green-200/50'}`}
              >
                <Grid size={18} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2.5 rounded-xl transition-all duration-200 ${viewMode === 'list' ? 'bg-green-600 text-white shadow-lg shadow-green-200' : 'bg-white text-gray-500 hover:bg-green-50 border border-green-200/50'}`}
              >
                <List size={18} />
              </button>
              <button className="p-2.5 bg-white text-gray-500 rounded-xl hover:bg-green-50 transition-colors border border-green-200/50">
                <Filter size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Categories — matches MenuPage */}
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

        {/* Menu Grid — matches MenuPage */}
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
          <div className={`grid ${viewMode === 'grid' ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4' : 'grid-cols-1'} gap-4 pb-28`}>
            {filteredItems.map((item, index) => (
              <div key={item.id} className="animate-fadeInUp" style={{ animationDelay: `${index * 50}ms` }}>
                <MenuCard item={item} viewMode={viewMode} canOrder={canOrder} context="DELIVERY" />
              </div>
            ))}
          </div>
        )}

        {/* Stats */}
        {filteredItems.length > 0 && (
          <div className="mt-8 text-center text-sm text-gray-500 animate-fadeInUp animation-delay-200">
            <span className="bg-white/80 backdrop-blur-sm px-6 py-3 rounded-full border border-green-100/50">
              🚴 Showing <span className="font-bold text-green-700">{filteredItems.length}</span> items available for delivery
            </span>
          </div>
        )}
      </div>

      {/* Sticky checkout bar */}
      {itemCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-sm border-t border-green-100 p-4 z-30 shadow-2xl shadow-green-100">
          <div className="max-w-7xl mx-auto">
            <button
              onClick={() => setCheckoutOpen(true)}
              className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold py-4 rounded-2xl flex items-center justify-between px-6 shadow-lg shadow-green-200 hover:shadow-green-300/50 hover:scale-[1.01] transition-all duration-200"
            >
              <span className="flex items-center gap-2">
                <ShoppingCart size={18} />
                {itemCount} item{itemCount > 1 ? 's' : ''}
              </span>
              <span className="flex items-center gap-2">
                Checkout • {formatCurrency(total + deliveryFee)}
                <ChevronRight size={18} />
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Checkout modal */}
      {checkoutOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-green-600 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
                <Truck size={18} className="text-white" />
              </div>
              <h2 className="text-xl font-extrabold text-gray-800">Delivery Details</h2>
            </div>

            <div className="space-y-3 mb-5">
              <input
                className="w-full px-4 py-3 border-2 border-green-200/50 rounded-xl focus:ring-4 focus:ring-green-200 focus:border-green-400 outline-none transition-all text-gray-700"
                name="guestName" placeholder="Your name *" value={form.guestName} onChange={handleChange}
              />
              <input
                className="w-full px-4 py-3 border-2 border-green-200/50 rounded-xl focus:ring-4 focus:ring-green-200 focus:border-green-400 outline-none transition-all text-gray-700"
                name="guestPhone" placeholder="Phone number *" type="tel" value={form.guestPhone} onChange={handleChange}
              />
              <div className="relative">
                <LocationPicker
                  value={form.guestAddress}
                  onChange={(address, coords) =>
                    setForm((f) => ({
                      ...f,
                      guestAddress: address,
                      guestLat: coords?.lat ?? f.guestLat,
                      guestLng: coords?.lng ?? f.guestLng,
                    }))
                  }
                />
              </div>
              <textarea
                className="w-full px-4 py-3 border-2 border-green-200/50 rounded-xl focus:ring-4 focus:ring-green-200 focus:border-green-400 outline-none transition-all text-gray-700 resize-none"
                name="specialNotes" rows={2} placeholder="Special notes (optional)" value={form.specialNotes} onChange={handleChange}
              />
            </div>

            {/* Order summary */}
            <div className="bg-green-50/50 rounded-2xl p-4 mb-4 space-y-2 border border-green-100">
              {items.map((i) => (
                <div key={i.menuItemId} className="flex justify-between text-sm text-gray-700">
                  <span>{i.name} × {i.quantity}</span>
                  <span className="font-semibold">{formatCurrency(i.price * i.quantity)}</span>
                </div>
              ))}
              <div className="border-t border-green-200 pt-2 space-y-1 text-sm">
                <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>{formatCurrency(total)}</span></div>
                <div className="flex justify-between text-gray-600"><span>Delivery fee</span><span>{formatCurrency(deliveryFee)}</span></div>
                <div className="flex justify-between font-extrabold text-base text-[#006633]"><span>Total</span><span>{formatCurrency(total + deliveryFee)}</span></div>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-5 text-xs text-amber-800">
              <strong>Payment:</strong> You'll pay a booking fee of <strong>{formatCurrency(bookingFee)}</strong> via Mobile Money to confirm. Remaining balance paid on delivery.
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setCheckoutOpen(false)}
                className="flex-1 py-3 rounded-xl border-2 border-green-200 text-gray-700 font-semibold hover:bg-green-50 transition-colors"
              >
                Back
              </button>
              <button
                onClick={() => placeMutation.mutate()}
                disabled={placeMutation.isPending || !valid}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold shadow-lg shadow-green-200 hover:shadow-green-300/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {placeMutation.isPending ? 'Placing...' : (
                  <><CheckCircle size={16} /> Place Order</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} onCheckout={() => { setCartOpen(false); setCheckoutOpen(true); }} />

      <style jsx>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeInUp {
          animation: fadeInUp 0.5s ease-out forwards;
          opacity: 0;
        }
        .animation-delay-100 { animation-delay: 0.1s; opacity: 0; }
        .animation-delay-200 { animation-delay: 0.2s; opacity: 0; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        [style*="animation-delay"] {
          opacity: 0;
          animation: fadeInUp 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
