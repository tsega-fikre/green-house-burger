import { useParams, useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { CheckCircle, Leaf, Truck, Star, ArrowLeft, Package, MapPin, Phone } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../lib/api.js';
import Navbar from '../../components/Navbar.jsx';
import { formatCurrency } from '../../lib/utils.js';

export default function OrderConfirmationPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const { data: order, isLoading } = useQuery({
    queryKey: ['order-confirm', orderId],
    queryFn: () => api.get(`/orders/track/${orderId}`).then((r) => r.data),
  });

  const confirmMutation = useMutation({
    mutationFn: () => api.post(`/orders/${orderId}/confirm-delivery`),
    onSuccess: () => {
      toast.success('🎉 Thank you! Please rate your experience.');
      navigate(`/order/${orderId}/rate`);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to confirm'),
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-white">
      <Navbar />

      <div className="max-w-lg mx-auto px-4 py-12 animate-fadeInUp">
        {/* Back button */}
        <button
          onClick={() => navigate(`/order/${orderId}/track`)}
          className="flex items-center gap-2 text-green-600 hover:text-green-700 transition-colors mb-6 group"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span>Back to Tracking</span>
        </button>

        {/* Main Card */}
        <div className="bg-white rounded-3xl shadow-2xl shadow-green-100/50 border border-green-100/30 p-8 relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-green-100/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-emerald-100/20 rounded-full blur-3xl"></div>

          <div className="absolute top-4 right-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg shadow-green-200">
            🌿 Green House
          </div>

          {/* Icon */}
          <div className="relative mb-6">
            <div className="w-24 h-24 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-xl shadow-green-200 animate-float">
              <CheckCircle size={48} className="text-white" />
            </div>
            <div className="absolute top-0 right-1/3 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center text-sm animate-bounce shadow-lg">
              ✨
            </div>
          </div>

          <h1 className="text-3xl font-extrabold text-center text-gray-800 mb-2">
            Order <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600">Delivered!</span>
          </h1>
          <p className="text-center text-gray-500 text-sm mb-2">
            Order #{order?.orderNumber || orderId?.slice(0, 8).toUpperCase()}
          </p>
          <div className="w-20 h-1 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full mx-auto mb-6"></div>

          <p className="text-gray-600 text-center leading-relaxed mb-6">
            Did you receive your order? Please confirm so the driver can complete the delivery.
          </p>

          {/* Delivery Information — real data */}
          {!isLoading && order && (
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-5 mb-6 border border-green-200/50">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Package size={18} className="text-white" />
                </div>
                <div className="flex-1 space-y-1.5">
                  <p className="font-semibold text-gray-800">Delivery Information</p>
                  {order.guestAddress && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin size={14} className="text-green-600 flex-shrink-0" />
                      <span>{order.guestAddress}</span>
                    </div>
                  )}
                  {order.driver && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Truck size={14} className="text-green-600 flex-shrink-0" />
                      <span>Driver: {order.driver.name}</span>
                      {order.driver.phone && (
                        <a href={`tel:${order.driver.phone}`} className="ml-1 flex items-center gap-1 text-green-700 font-medium">
                          <Phone size={12} />
                          {order.driver.phone}
                        </a>
                      )}
                    </div>
                  )}
                  <div className="flex items-center justify-between text-sm font-semibold text-gray-800 pt-1 border-t border-green-200/50">
                    <span>Total Paid</span>
                    <span className="text-green-700">{formatCurrency(order.totalAmount)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Payment Reminder */}
          <div className="bg-gradient-to-br from-yellow-50 to-amber-50 border-2 border-yellow-200/50 rounded-2xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-yellow-500 rounded-xl flex items-center justify-center flex-shrink-0">
                <span className="text-white text-lg">💰</span>
              </div>
              <div>
                <p className="font-semibold text-amber-800">Payment Reminder</p>
                <p className="text-amber-700/80 text-sm mt-1">
                  Please pay any remaining balance directly to the driver upon receiving your order.
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <button
              onClick={() => confirmMutation.mutate()}
              disabled={confirmMutation.isPending}
              className={`w-full py-3.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold rounded-2xl transition-all duration-300 shadow-lg shadow-green-200 flex items-center justify-center gap-2 ${
                confirmMutation.isPending
                  ? 'opacity-50 cursor-not-allowed'
                  : 'hover:scale-105 hover:shadow-green-300/50'
              }`}
            >
              {confirmMutation.isPending ? (
                <span className="flex items-center gap-2">
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Confirming...
                </span>
              ) : (
                <>
                  <CheckCircle size={20} />
                  <span>✅ Yes, I Received My Order</span>
                </>
              )}
            </button>

            <button
              onClick={() => navigate(`/order/${orderId}/track`)}
              className="w-full py-3 text-gray-600 font-medium rounded-2xl border-2 border-gray-200 hover:border-green-400 hover:bg-green-50 transition-all duration-200 flex items-center justify-center gap-2 group"
            >
              <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
              <span>Back to Tracking</span>
            </button>
          </div>

          <div className="mt-6 text-center">
            <p className="text-xs text-gray-400 flex items-center justify-center gap-1">
              <Leaf size={12} />
              <span>Green House Burger - Fresh & Sustainable</span>
            </p>
          </div>
        </div>

        {/* Order Summary Mini Card — real data */}
        {order && (
          <div className="mt-4 bg-white/80 backdrop-blur-sm rounded-2xl p-4 border border-green-100/30 shadow-sm animate-fadeInUp animation-delay-100">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-green-100 rounded-xl flex items-center justify-center text-sm">🍔</div>
                <div>
                  <p className="font-semibold text-gray-800">Order #{order.orderNumber}</p>
                  <p className="text-gray-400 text-xs">
                    {order.orderItems?.length || 0} items • {formatCurrency(order.totalAmount)}
                  </p>
                </div>
              </div>
              <Star size={14} className="text-yellow-400 fill-current" />
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        .animate-fadeInUp { animation: fadeInUp 0.6s ease-out forwards; opacity: 0; }
        .animate-float { animation: float 3s ease-in-out infinite; }
        .animate-bounce { animation: bounce 2s ease-in-out infinite; }
        .animation-delay-100 { animation-delay: 0.1s; opacity: 0; }
        [style*="animation-delay"] { opacity: 0; animation: fadeInUp 0.5s ease-out forwards; }
      `}</style>
    </div>
  );
}
