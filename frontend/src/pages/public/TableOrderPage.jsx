import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { 
  ShoppingCart, 
  Search, 
  X, 
  User, 
  Phone as PhoneIcon, 
  Coffee,
  Utensils,
  Users,
  Clock,
  Send,
  Bell,
  KeyRound
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Navbar from '../../components/Navbar.jsx';
import MenuCard from '../../components/MenuCard.jsx';
import CartDrawer from '../../components/CartDrawer.jsx';
import api from '../../lib/api.js';
import { useCartStore } from '../../store/cart.store.js';
import { useAuthStore } from '../../store/auth.store.js';
import { formatCurrency } from '../../lib/utils.js';
import { getTableSession } from './TableAuthPage.jsx';

const CALL_REASONS = [
  { emoji: '🍽️', label: 'Ready to Order' },
  { emoji: '💧', label: 'Water please' },
  { emoji: '🍅', label: 'Extra Sauce / Condiments' },
  { emoji: '🧾', label: 'Request Bill' },
  { emoji: '🧻', label: 'Extra Napkins' },
  { emoji: '❓', label: 'Need Assistance' },
];

export default function TableOrderPage() {
  const { qrToken } = useParams();
  const navigate = useNavigate();
  const [cartOpen, setCartOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [specialNotes, setSpecialNotes] = useState('');
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const { user } = useAuthStore();
  const [callWaiterOpen, setCallWaiterOpen] = useState(false);
  const [callReason, setCallReason] = useState(CALL_REASONS[0]);
  const [callLoading, setCallLoading] = useState(false);
  const [callCooldown, setCallCooldown] = useState(false);

  const { items, setOrderContext, clearCart } = useCartStore();
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);

  // Read session – set by TableAuthPage (includes expiry check)
  const tableSession = getTableSession();

  // Fallback: if session is missing but we have a qrToken in URL, fetch directly
  const { data: table, isLoading: tableLoading, error: tableError } = useQuery({
    queryKey: ['table', qrToken],
    queryFn: () => api.get(`/tables/qr/${qrToken}`).then((r) => r.data),
    // use cached session data if available, otherwise fetch
    enabled: !!qrToken,
    initialData: tableSession ? {
      id: tableSession.tableId,
      number: tableSession.tableNumber,
      qrToken: tableSession.qrToken,
      waiterId: tableSession.waiterId,
      waiter: tableSession.waiterId ? { id: tableSession.waiterId, name: tableSession.waiterName } : null,
    } : undefined,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('/categories').then((r) => r.data),
  });

  const { data: menuItems = [], isLoading: menuLoading } = useQuery({
    queryKey: ['menu', activeCategory],
    queryFn: () =>
      api.get(`/menu?available=true${activeCategory !== 'all' ? `&categoryId=${activeCategory}` : ''}`).then((r) => r.data),
  });

  useEffect(() => {
    if (table) {
      setOrderContext('DINE_IN', qrToken, table.number);
    }
  }, [table, qrToken, setOrderContext]);

  const placeMutation = useMutation({
    mutationFn: () =>
      api.post('/orders/dine-in', {
        qrToken,
        items: items.map((i) => ({ menuItemId: i.menuItemId, quantity: i.quantity, notes: i.notes })),
        specialNotes,
        guestName,
        guestPhone,
      }),
    onSuccess: (res) => {
      toast.success('🎉 Order placed! Your waiter will be with you shortly.');
      clearCart();
      navigate(`/order/${res.data.id}/track`);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to place order'),
  });

  const handleCallWaiter = async () => {
    if (callCooldown) {
      toast('⏳ Please wait before calling again', { icon: '⏳' });
      return;
    }
    setCallLoading(true);
    try {
      await api.post('/waiter/call', { qrToken, reason: `${callReason.emoji} ${callReason.label}` });
      toast.success('🔔 Waiter has been notified! They will be with you shortly.');
      setCallWaiterOpen(false);
      // 60-second cooldown to prevent spamming
      setCallCooldown(true);
      setTimeout(() => setCallCooldown(false), 60000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not reach waiter');
    } finally {
      setCallLoading(false);
    }
  };

  const openCheckout = () => {
    // Pre-fill from logged-in user if available
    if (user) {
      if (!guestName) setGuestName(user.name || '');
      if (!guestPhone) setGuestPhone(user.phone || '');
    }
    setCheckoutOpen(true);
  };

  const filteredItems = menuItems.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (tableLoading) return (
    <div className="min-h-screen bg-[#f0f5f0] flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-[#006633] border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-gray-500 mt-4">Loading table information...</p>
      </div>
    </div>
  );

  if (tableError) return (
    <div className="min-h-screen bg-[#f0f5f0] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-12 text-center shadow-2xl shadow-[#006633]/10 border border-[#006633]/20 max-w-md animate-fadeInUp">
        <div className="text-7xl mb-4">❌</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Invalid QR Code</h2>
        <p className="text-gray-500 text-sm mb-6">
          This QR code is not valid. Please scan the QR code on your table.
        </p>
        <button 
          onClick={() => navigate('/')} 
          className="px-6 py-3 bg-[#006633] text-white rounded-xl hover:bg-[#004d26] transition-colors shadow-lg shadow-[#006633]/20"
        >
          Go Home
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f5f0] to-[#e8f0e8]">
      <Navbar />

      {/* Table Welcome Banner */}
      <div className="bg-gradient-to-r from-[#006633] to-[#004d26] text-white py-4 px-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/10 flex-shrink-0">
              <span className="text-2xl font-extrabold text-white">
                {String(table.number).padStart(2, '0')}
              </span>
            </div>
            <div>
              <p className="text-green-200 text-xs font-medium">🌿 Dining at Green House Burger</p>
              <h1 className="text-xl font-extrabold leading-tight">
                Table {String(table.number).padStart(2, '0')}
              </h1>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                {table.tableCode && (
                  <span className="flex items-center gap-1 text-xs bg-white/15 px-2 py-0.5 rounded-lg font-mono font-semibold">
                    <KeyRound size={10} />
                    {table.tableCode}
                  </span>
                )}
                {table.waiter && (
                  <span className="text-xs text-green-200 font-medium">
                    👨‍🍳 {table.waiter.name}
                  </span>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2 self-end sm:self-auto">
            {table.waiter && (
              <button 
                onClick={() => setCallWaiterOpen(true)}
                disabled={callCooldown}
                className={`transition-all px-3 sm:px-4 py-2.5 rounded-xl flex items-center gap-2 backdrop-blur-sm border text-sm font-semibold ${
                  callCooldown 
                    ? 'bg-white/10 border-white/10 opacity-60 cursor-not-allowed' 
                    : 'bg-white/20 hover:bg-white/30 border-white/10 active:scale-95'
                }`}
              >
                <Bell size={16} />
                <span className="hidden xs:inline">
                  {callCooldown ? '✓ Called' : 'Call Waiter'}
                </span>
              </button>
            )}
            <button
              onClick={() => setCartOpen(true)}
              className="relative bg-white text-[#006633] font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95"
            >
              <ShoppingCart size={18} />
              <span className="font-bold">Cart</span>
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold animate-pulse">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Search & Categories */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 mb-6 border border-[#006633]/10 shadow-sm animate-fadeInUp">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#006633]" size={18} />
              <input
                type="text"
                placeholder="Search menu items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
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
              <div className="px-4 py-2 bg-[#006633]/10 text-[#006633] rounded-xl font-semibold flex items-center gap-2">
                <Users size={16} />
                <span className="hidden sm:inline">{menuItems.length} Items</span>
              </div>
            </div>
          </div>
        </div>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-6 scrollbar-hide">
          <button 
            onClick={() => setActiveCategory('all')}
            className={`flex-shrink-0 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 ${
              activeCategory === 'all' 
                ? 'bg-[#006633] text-white shadow-lg shadow-[#006633]/20 scale-105' 
                : 'bg-white text-gray-600 border-2 border-[#006633]/20 hover:border-[#006633] hover:scale-105'
            }`}
          >
            🌿 All
          </button>
          {categories.map((cat) => (
            <button 
              key={cat.id} 
              onClick={() => setActiveCategory(cat.id)}
              className={`flex-shrink-0 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 ${
                activeCategory === cat.id 
                  ? 'bg-[#006633] text-white shadow-lg shadow-[#006633]/20 scale-105' 
                  : 'bg-white text-gray-600 border-2 border-[#006633]/20 hover:border-[#006633] hover:scale-105'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        {menuLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-[#006633] border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-gray-500 mt-4">Loading delicious items...</p>
            </div>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-20 bg-white/50 backdrop-blur-sm rounded-3xl border border-[#006633]/10">
            <div className="text-6xl mb-4">🌱</div>
            <h3 className="text-xl font-bold text-gray-700">No items found</h3>
            <p className="text-gray-400 mt-2">Try adjusting your search or filter</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-24">
            {filteredItems.map((item, index) => (
              <div 
                key={item.id} 
                className="animate-fadeInUp"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <MenuCard item={item} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Floating Order Button */}
      {itemCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t-2 border-[#006633]/20 p-4 z-30 animate-slideUp">
          <div className="max-w-7xl mx-auto">
            <button 
              onClick={openCheckout} 
              className="group relative w-full bg-[#006633] text-white font-bold py-3.5 rounded-2xl text-base flex items-center justify-between px-6 shadow-2xl shadow-[#006633]/20 hover:shadow-[#006633]/30 transition-all duration-300 hover:scale-[1.02]"
            >
              <div className="flex items-center gap-4">
                <span className="bg-white/20 px-3 py-1 rounded-xl font-bold">{itemCount} items</span>
                <span className="hidden sm:inline text-white/80 text-sm">Ready to order</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-white/80 font-medium">Total</span>
                <span className="text-xl font-extrabold">{formatCurrency(total)}</span>
                <span className="bg-white/20 px-3 py-1 rounded-xl text-sm font-bold group-hover:rotate-12 transition-transform">→</span>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {checkoutOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl border border-[#006633]/20 animate-scaleIn max-h-[90vh] overflow-y-auto">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-[#006633] rounded-2xl flex items-center justify-center shadow-lg shadow-[#006633]/20">
                <Utensils size={22} className="text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-gray-800">Confirm Order</h2>
                <p className="text-sm text-gray-500">Table {table.number}</p>
              </div>
            </div>

            {/* Order Summary */}
            <div className="bg-[#f8faf8] rounded-2xl p-4 mb-6 border border-[#006633]/10 max-h-40 overflow-y-auto">
              <div className="space-y-2">
                {items.map((i) => (
                  <div key={i.menuItemId} className="flex justify-between text-sm">
                    <span className="text-gray-700">{i.name} <span className="text-gray-400">× {i.quantity}</span></span>
                    <span className="font-semibold text-gray-800">{formatCurrency(i.price * i.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t-2 border-[#006633]/20 pt-3 mt-3 flex justify-between font-bold">
                <span className="text-gray-800">Total</span>
                <span className="text-[#006633] text-lg">{formatCurrency(total)}</span>
              </div>
            </div>

            {/* Guest Details */}
            <div className="space-y-3 mb-6">
              {user ? (
                <div className="bg-[#f0f5f0] border border-[#006633]/20 rounded-xl p-3 flex items-center gap-3">
                  <div className="w-9 h-9 bg-[#006633] rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {user.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">{user.name}</p>
                    {user.phone && <p className="text-xs text-gray-500">{user.phone}</p>}
                    <p className="text-xs text-[#006633]">✓ Ordering as registered user</p>
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1.5">
                      <User size={14} className="inline mr-1" /> Your Name
                    </label>
                    <input 
                      className="w-full px-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
                      placeholder="Enter your name" 
                      value={guestName} 
                      onChange={(e) => setGuestName(e.target.value)} 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1.5">
                      <PhoneIcon size={14} className="inline mr-1" /> Phone Number
                    </label>
                    <input 
                      className="w-full px-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
                      placeholder="0912345678" 
                      type="tel" 
                      value={guestPhone} 
                      onChange={(e) => setGuestPhone(e.target.value)} 
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1.5">
                  <Coffee size={14} className="inline mr-1" /> Special Notes
                </label>
                <textarea 
                  className="w-full px-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700 resize-none"
                  rows={2} 
                  placeholder="Any special requests or allergies..." 
                  value={specialNotes} 
                  onChange={(e) => setSpecialNotes(e.target.value)} 
                />
              </div>
            </div>

            {/* Info Note */}
            <div className="bg-[#f0f5f0] border border-[#006633]/20 rounded-xl p-3 mb-6">
              <div className="flex items-start gap-2">
                <Clock size={14} className="text-[#006633] mt-0.5 flex-shrink-0" />
                <p className="text-xs text-gray-600">
                  📋 Your order will be sent to your waiter who will come to confirm and answer 
                  any questions before sending it to the kitchen.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setCheckoutOpen(false)} 
                className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-all duration-200"
              >
                Cancel
              </button>
              <button
                onClick={() => placeMutation.mutate()}
                disabled={placeMutation.isPending}
                className={`flex-1 px-6 py-3 bg-[#006633] text-white font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-[#006633]/20 flex items-center justify-center gap-2 ${
                  placeMutation.isPending 
                    ? 'opacity-50 cursor-not-allowed' 
                    : 'hover:scale-105 hover:shadow-[#006633]/30'
                }`}
              >
                {placeMutation.isPending ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    Placing...
                  </span>
                ) : (
                  <>
                    <Send size={18} />
                    <span>Send to Waiter</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <CartDrawer 
        open={cartOpen} 
        onClose={() => setCartOpen(false)} 
        onCheckout={() => { setCartOpen(false); openCheckout(); }} 
      />

      {/* Call Waiter Modal */}
      {callWaiterOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl border border-[#006633]/20 animate-scaleIn overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-[#006633] to-[#004d26] px-6 py-5 text-white text-center">
              <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-white/20">
                <Bell size={26} className="text-white" />
              </div>
              <h2 className="text-xl font-extrabold">Call Waiter</h2>
              <p className="text-green-200 text-xs mt-1">
                {table?.waiter?.name
                  ? `${table.waiter.name} will come to Table ${String(table.number).padStart(2, '0')}`
                  : `Table ${String(table.number).padStart(2, '0')}`}
              </p>
            </div>

            <div className="p-5">
              <p className="text-sm font-semibold text-gray-600 mb-3 text-center">What do you need?</p>
              <div className="grid grid-cols-2 gap-2 mb-5">
                {CALL_REASONS.map((reason) => (
                  <button
                    key={reason.label}
                    onClick={() => setCallReason(reason)}
                    className={`flex items-center gap-2 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200 border-2 text-left ${
                      callReason.label === reason.label
                        ? 'bg-[#006633] text-white border-[#006633] shadow-lg shadow-[#006633]/20'
                        : 'bg-[#f8faf8] text-gray-700 border-transparent hover:border-[#006633]/20'
                    }`}
                  >
                    <span className="text-lg">{reason.emoji}</span>
                    <span className="leading-tight text-xs">{reason.label}</span>
                  </button>
                ))}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setCallWaiterOpen(false)}
                  className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCallWaiter}
                  disabled={callLoading}
                  className="flex-2 px-6 py-3 bg-[#006633] text-white font-bold rounded-xl transition-all shadow-lg shadow-[#006633]/20 hover:scale-105 flex items-center justify-center gap-2 disabled:opacity-50 disabled:hover:scale-100"
                >
                  {callLoading
                    ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    : <><Bell size={16} /> Call Now</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(100%); }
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
        .animate-slideUp {
          animation: slideUp 0.4s ease-out forwards;
        }
        .animate-scaleIn {
          animation: scaleIn 0.3s ease-out forwards;
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
        .animate-pulse {
          animation: pulse 2s ease-in-out infinite;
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