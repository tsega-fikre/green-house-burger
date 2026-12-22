import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { 
  CheckCircle, 
  Clock, 
  ChefHat, 
  Truck, 
  Package, 
  Leaf, 
  MapPin, 
  Phone, 
  User,
  ArrowLeft,
  Star,
  ShoppingBag,
  Timer,
  Utensils
} from 'lucide-react';
import Navbar from '../../components/Navbar.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import { trackOrder } from '../../lib/socket.js';
import api from '../../lib/api.js';
import { formatCurrency, formatDate } from '../../lib/utils.js';

const DINE_IN_STEPS = [
  { key: 'PENDING', label: 'Order Placed', icon: Clock, color: 'from-gray-400 to-gray-500' },
  { key: 'ACCEPTED', label: 'Waiter Coming', icon: User, color: 'from-blue-400 to-blue-500' },
  { key: 'CONFIRMED', label: 'Sent to Kitchen', icon: ChefHat, color: 'from-purple-400 to-purple-500' },
  { key: 'PREPARING', label: 'Preparing', icon: Utensils, color: 'from-orange-400 to-orange-500' },
  { key: 'READY', label: 'Food Ready', icon: Package, color: 'from-yellow-400 to-yellow-500' },
  { key: 'DELIVERED', label: 'Served', icon: CheckCircle, color: 'from-green-500 to-emerald-500' },
];

const DELIVERY_STEPS = [
  { key: 'PENDING', label: 'Order Placed', icon: Clock, color: 'from-gray-400 to-gray-500' },
  { key: 'WAITING_FOR_PAYMENT_VERIFICATION', label: 'Verifying Payment', icon: Timer, color: 'from-yellow-400 to-amber-500' },
  { key: 'ACCEPTED', label: 'Confirmed', icon: CheckCircle, color: 'from-blue-400 to-blue-500' },
  { key: 'PREPARING', label: 'Preparing', icon: ChefHat, color: 'from-orange-400 to-orange-500' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', icon: Truck, color: 'from-purple-400 to-purple-500' },
  { key: 'DELIVERED', label: 'Delivered', icon: Package, color: 'from-green-500 to-emerald-500' },
];

export default function OrderTrackingPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [currentTime, setCurrentTime] = useState(new Date());

  const { data: order, isLoading } = useQuery({
    queryKey: ['order-track', orderId],
    queryFn: () => api.get(`/orders/track/${orderId}`).then((r) => r.data),
    refetchInterval: 30000,
  });

  useEffect(() => {
    const socket = trackOrder(orderId);
    socket.on('order:status_changed', ({ status }) => {
      queryClient.invalidateQueries({ queryKey: ['order-track', orderId] });
      // Play a subtle notification sound or animation
    });
    return () => socket.off('order:status_changed');
  }, [orderId, queryClient]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (isLoading) return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-white flex items-center justify-center">
      <LoadingSpinner size="lg" />
    </div>
  );
  
  if (!order) return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-white flex items-center justify-center">
      <div className="text-center bg-white rounded-3xl p-12 shadow-2xl shadow-green-100/50 border border-green-100/30">
        <div className="text-6xl mb-4">🌿</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Order Not Found</h2>
        <p className="text-gray-500">We couldn't find your order. Please check the order ID.</p>
        <button onClick={() => navigate('/')} className="mt-6 px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors">
          Go Home
        </button>
      </div>
    </div>
  );

  const steps = order.type === 'DINE_IN' ? DINE_IN_STEPS : DELIVERY_STEPS;
  const currentIdx = steps.findIndex((s) => s.key === order.status);
  const progress = ((currentIdx + 1) / steps.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-white">
      <Navbar />

      <div className="max-w-lg mx-auto px-4 py-6 space-y-4">
        {/* Back Button */}
        <button 
          onClick={() => navigate(-1)} 
          className="flex items-center gap-2 text-green-600 hover:text-green-700 transition-colors group"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span>Back</span>
        </button>

        {/* Header Card */}
        <div className="bg-white rounded-3xl shadow-2xl shadow-green-100/50 border border-green-100/30 p-6 animate-fadeInUp relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-green-100/10 rounded-full blur-3xl"></div>
          
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-semibold text-green-600 bg-green-100 px-3 py-1 rounded-full">
                    {order.type === 'DINE_IN' ? '🍽️ Dine In' : '🚚 Delivery'}
                  </span>
                  <StatusBadge status={order.status} />
                </div>
                <p className="text-xs text-gray-400">Order #{order.orderNumber || orderId?.slice(0, 8).toUpperCase()}</p>
                <p className="text-xs text-gray-400 mt-0.5">{formatDate(order.createdAt)}</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600">
                  {formatCurrency(order.totalAmount)}
                </p>
                <p className="text-xs text-gray-400">Total</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-4 bg-gray-100 rounded-full h-2.5 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${Math.min(progress, 100)}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-gray-400 mt-1.5">
              <span>Order placed</span>
              <span>{Math.round(progress)}%</span>
              <span>Completed</span>
            </div>
          </div>
        </div>

        {/* Progress Tracker */}
        <div className="bg-white rounded-3xl shadow-xl shadow-green-100/50 border border-green-100/30 p-6 animate-fadeInUp animation-delay-100">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl flex items-center justify-center">
              <Timer size={16} className="text-white" />
            </div>
            <h3 className="font-bold text-gray-800">Order Progress</h3>
            <span className="text-xs text-gray-400 ml-auto">
              {currentIdx + 1} of {steps.length}
            </span>
          </div>

          <div className="relative">
            {steps.map((step, idx) => {
              const done = idx <= currentIdx;
              const active = idx === currentIdx;
              const isLast = idx === steps.length - 1;
              const Icon = step.icon;

              return (
                <div key={step.key} className="flex gap-4 group">
                  <div className="flex flex-col items-center">
                    {/* Icon Circle */}
                    <div className={`relative w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-500 ${
                      done 
                        ? `bg-gradient-to-r ${step.color} text-white shadow-lg shadow-green-200` 
                        : 'bg-gray-100 text-gray-400'
                    } ${active ? 'ring-4 ring-green-200 scale-110' : ''}`}>
                      <Icon size={18} className={active ? 'animate-pulse' : ''} />
                      {done && !active && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                          <CheckCircle size={10} className="text-white" />
                        </div>
                      )}
                    </div>
                    {/* Connector Line */}
                    {!isLast && (
                      <div className={`w-0.5 h-12 my-1 transition-all duration-500 ${
                        idx < currentIdx ? 'bg-gradient-to-b from-green-500 to-emerald-500' : 'bg-gray-200'
                      }`} />
                    )}
                  </div>
                  
                  <div className="flex-1 pb-6 pt-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm transition-all duration-300 ${
                        done ? 'font-semibold text-gray-800' : 'text-gray-400'
                      } ${active ? 'text-green-700' : ''}`}>
                        {step.label}
                      </span>
                      {active && (
                        <span className="text-xs bg-green-100 text-green-700 px-2.5 py-0.5 rounded-full animate-pulse font-semibold">
                          Current
                        </span>
                      )}
                      {done && !active && (
                        <CheckCircle size={12} className="text-green-500" />
                      )}
                    </div>
                    {active && (
                      <p className="text-xs text-gray-400 mt-1 animate-fadeInUp">
                        {order.type === 'DINE_IN' 
                          ? 'Your order is being processed by our team' 
                          : 'Your order is on its way to you'}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Order Items */}
        <div className="bg-white rounded-3xl shadow-xl shadow-green-100/50 border border-green-100/30 p-6 animate-fadeInUp animation-delay-200">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl flex items-center justify-center">
              <ShoppingBag size={16} className="text-white" />
            </div>
            <h3 className="font-bold text-gray-800">Your Order</h3>
            <span className="text-xs text-gray-400 ml-auto">{order.orderItems?.length || 0} items</span>
          </div>

          <div className="space-y-3 max-h-48 overflow-y-auto pr-2 scrollbar-thin">
            {order.orderItems?.map((item, idx) => (
              <div 
                key={item.id} 
                className="flex items-center gap-3 p-2 rounded-xl hover:bg-green-50 transition-colors animate-fadeInUp"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                {item.menuItem?.image ? (
                  <img 
                    src={item.menuItem.image} 
                    alt={item.menuItem.name} 
                    className="w-12 h-12 object-cover rounded-xl shadow-sm"
                  />
                ) : (
                  <div className="w-12 h-12 bg-gradient-to-br from-green-100 to-emerald-100 rounded-xl flex items-center justify-center text-2xl">
                    🍔
                  </div>
                )}
                <div className="flex-1">
                  <p className="font-semibold text-gray-800 text-sm">{item.menuItem?.name}</p>
                  <p className="text-xs text-gray-400">× {item.quantity}</p>
                </div>
                <span className="font-bold text-green-700 text-sm">{formatCurrency(item.subtotal)}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-green-100/50 pt-3 mt-3 space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Subtotal</span>
              <span className="font-semibold text-gray-700">{formatCurrency(order.subtotal || 0)}</span>
            </div>
            {order.type === 'DELIVERY' && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Delivery Fee</span>
                <span className="font-semibold text-gray-700">{formatCurrency(order.deliveryFee || 0)}</span>
              </div>
            )}
            {order.type === 'DELIVERY' && order.bookingFee > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Booking Fee</span>
                <span className="font-semibold text-gray-700">{formatCurrency(order.bookingFee || 0)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold pt-1 border-t border-green-100/50">
              <span className="text-gray-800">Total</span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600 text-lg">
                {formatCurrency(order.totalAmount)}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3 animate-fadeInUp animation-delay-300">
          {order.status === 'DELIVERED' && order.type === 'DELIVERY' && (
            <button
              onClick={() => navigate(`/order/${orderId}/confirmed`)}
              className="w-full py-3.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold rounded-2xl transition-all duration-300 shadow-lg shadow-green-200 hover:scale-105 hover:shadow-green-300/50 flex items-center justify-center gap-2"
            >
              <CheckCircle size={20} />
              <span>✅ Confirm Order Received</span>
            </button>
          )}

          {(order.status === 'DELIVERED' || order.status === 'COMPLETED') && !order.rating && (
            <button
              onClick={() => navigate(`/order/${orderId}/rate`)}
              className="w-full py-3.5 bg-gradient-to-r from-yellow-400 to-amber-500 text-white font-bold rounded-2xl transition-all duration-300 shadow-lg shadow-yellow-200 hover:scale-105 hover:shadow-yellow-300/50 flex items-center justify-center gap-2"
            >
              <Star size={20} />
              <span>⭐ Rate Your Experience</span>
            </button>
          )}

          {order.type === 'DINE_IN' && (
            <button
              onClick={() => toast.success('📞 Calling waiter... They will be with you shortly!')}
              className="w-full py-3.5 bg-white text-green-600 font-bold rounded-2xl transition-all duration-300 border-2 border-green-200 hover:bg-green-50 hover:scale-105 flex items-center justify-center gap-2"
            >
              <Phone size={20} />
              <span>📞 Call Waiter</span>
            </button>
          )}

          <button
            onClick={() => navigate('/menu')}
            className="w-full py-3 text-gray-500 font-medium rounded-2xl border-2 border-gray-200 hover:border-green-400 hover:bg-green-50 transition-all duration-200 flex items-center justify-center gap-2 group"
          >
            <Leaf size={16} className="group-hover:rotate-12 transition-transform" />
            <span>🌿 Order More</span>
          </button>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-gray-400 py-4 animate-fadeInUp animation-delay-400">
          <div className="flex items-center justify-center gap-1">
            <Leaf size={12} />
            <span>Green House Burger - Fresh & Sustainable</span>
          </div>
          <p className="mt-1">Powered by Green House 🍔</p>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        .animate-fadeInUp {
          animation: fadeInUp 0.5s ease-out forwards;
          opacity: 0;
        }
        .animate-pulse {
          animation: pulse 2s ease-in-out infinite;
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
        .scrollbar-thin::-webkit-scrollbar {
          width: 4px;
        }
        .scrollbar-thin::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: #10b981;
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