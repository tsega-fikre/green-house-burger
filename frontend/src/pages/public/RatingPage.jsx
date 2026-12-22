import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { 
  Star, 
  Send, 
  ArrowLeft, 
  Leaf, 
  ThumbsUp, 
  Smile, 
  Heart,
  Award,
  MessageCircle
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Navbar from '../../components/Navbar.jsx';
import api from '../../lib/api.js';
import { useAuthStore } from '../../store/auth.store.js';

function StarRating({ value, onChange, label, icon, description }) {
  const [hovered, setHovered] = useState(0);

  return (
    <div className="mb-6 animate-fadeInUp">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xl">{icon}</span>
        <p className="text-sm font-semibold text-gray-700">{label}</p>
      </div>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => onChange(star)}
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            className={`transition-all duration-200 transform ${
              star <= (hovered || value) 
                ? 'scale-110' 
                : 'scale-100'
            }`}
          >
            <Star 
              size={36} 
              className={`transition-all duration-200 ${
                star <= (hovered || value) 
                  ? 'text-yellow-400 fill-yellow-400 drop-shadow-lg' 
                  : 'text-gray-300 fill-gray-300'
              }`}
            />
          </button>
        ))}
      </div>
      {value > 0 && (
        <p className="text-xs text-gray-500 mt-1.5 flex items-center gap-1">
          <Smile size={12} />
          {value === 1 && 'Needs improvement'}
          {value === 2 && 'Okay'}
          {value === 3 && 'Good'}
          {value === 4 && 'Very good'}
          {value === 5 && 'Excellent! 🌟'}
        </p>
      )}
    </div>
  );
}

export default function RatingPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [ratings, setRatings] = useState({ 
    foodRating: 0, 
    waiterRating: 0, 
    restRating: 0,
    deliveryRating: 0
  });
  const [review, setReview] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const { user } = useAuthStore();

  const { data: order, isLoading } = useQuery({
    queryKey: ['order-track', orderId],
    queryFn: () => api.get(`/orders/track/${orderId}`).then((r) => r.data),
  });

  const submitMutation = useMutation({
    mutationFn: () =>
      api.post('/ratings', {
        orderId,
        ...ratings,
        review,
        isAnonymous,
      }),
    onSuccess: () => {
      toast.success('🎉 Thank you for your feedback!');
      navigate('/');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to submit rating'),
  });

  const canSubmit = ratings.foodRating > 0 && ratings.restRating > 0;
  const totalStars = (ratings.foodRating + ratings.waiterRating + ratings.restRating + ratings.deliveryRating) / 4;
  const averageRating = totalStars > 0 ? (totalStars / (ratings.deliveryRating > 0 ? 4 : 3)) : 0;

  if (isLoading) return (
    <div className="min-h-screen bg-[#f0f5f0] flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-[#006633] border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-gray-500 mt-4">Loading your order...</p>
      </div>
    </div>
  );

  // If the order belongs to a registered customer and the current user is NOT that customer, block rating
  if (order?.customerId && user?.id && order.customerId !== user.id) {
    return (
      <div className="min-h-screen bg-[#f0f5f0] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-10 text-center shadow-2xl shadow-[#006633]/10 border border-[#006633]/20 max-w-sm w-full">
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-xl font-extrabold text-gray-800 mb-2">Not Your Order</h2>
          <p className="text-gray-500 text-sm mb-6">You can only rate orders you placed.</p>
          <button onClick={() => navigate('/')} className="px-6 py-3 bg-[#006633] text-white rounded-xl hover:bg-[#004d26] transition-colors font-semibold">
            Go Home
          </button>
        </div>
      </div>
    );
  }

  // Block rating if order already rated
  if (order?.rating) {
    return (
      <div className="min-h-screen bg-[#f0f5f0] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-10 text-center shadow-2xl shadow-[#006633]/10 border border-[#006633]/20 max-w-sm w-full">
          <div className="text-6xl mb-4">⭐</div>
          <h2 className="text-xl font-extrabold text-gray-800 mb-2">Already Rated</h2>
          <p className="text-gray-500 text-sm mb-6">This order has already been rated. Thank you for your feedback!</p>
          <button onClick={() => navigate('/')} className="px-6 py-3 bg-[#006633] text-white rounded-xl hover:bg-[#004d26] transition-colors font-semibold">
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f5f0] to-[#e8f0e8]">
      <Navbar />

      <div className="max-w-lg mx-auto px-4 py-8 animate-fadeInUp">
        {/* Back Button */}
        <button 
          onClick={() => navigate(-1)} 
          className="flex items-center gap-2 text-[#006633] hover:text-[#004d26] transition-colors group mb-6"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span>Back</span>
        </button>

        {/* Main Card */}
        <div className="bg-white rounded-3xl shadow-2xl shadow-[#006633]/10 border border-[#006633]/20 p-8 relative overflow-hidden">
          {/* Decorative elements */}
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-[#006633]/5 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-[#006633]/5 rounded-full blur-3xl"></div>

          {/* Green House Badge */}
          <div className="absolute top-4 right-4 bg-[#006633] text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg shadow-[#006633]/20">
            🌿 Green House
          </div>

          {/* Header */}
          <div className="text-center mb-8 relative">
            <div className="relative inline-block">
              <div className="w-24 h-24 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-full flex items-center justify-center mx-auto mb-4 shadow-xl shadow-[#006633]/20 animate-float">
                <span className="text-5xl">⭐</span>
              </div>
              <div className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center text-sm animate-bounce">
                ✨
              </div>
            </div>
            <h1 className="text-3xl font-extrabold text-gray-800">
              Rate Your <span className="text-[#006633]">Experience</span>
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Order #{order?.orderNumber || orderId?.slice(0, 8).toUpperCase()}
            </p>
            
            {averageRating > 0 && (
              <div className="mt-3 inline-flex items-center gap-2 bg-[#006633]/5 px-4 py-2 rounded-full border border-[#006633]/10">
                <Award size={16} className="text-[#006633]" />
                <span className="text-sm font-semibold text-gray-700">Average: {averageRating.toFixed(1)} ⭐</span>
              </div>
            )}
          </div>

          {/* Rating Sections */}
          <div className="space-y-2">
            <StarRating
              label="Food Quality"
              icon="🍔"
              value={ratings.foodRating}
              onChange={(v) => setRatings((r) => ({ ...r, foodRating: v }))}
            />

            {order?.waiterId && (
              <StarRating
                label="Waiter Service"
                icon="🧑‍🍳"
                value={ratings.waiterRating}
                onChange={(v) => setRatings((r) => ({ ...r, waiterRating: v }))}
              />
            )}

            {order?.type === 'DELIVERY' && (
              <StarRating
                label="Delivery Service"
                icon="🚚"
                value={ratings.deliveryRating}
                onChange={(v) => setRatings((r) => ({ ...r, deliveryRating: v }))}
              />
            )}

            <StarRating
              label="Restaurant Overall"
              icon="🏪"
              value={ratings.restRating}
              onChange={(v) => setRatings((r) => ({ ...r, restRating: v }))}
            />
          </div>

          {/* Review Section */}
          <div className="mt-6 animate-fadeInUp animation-delay-100">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <MessageCircle size={14} className="inline mr-1" /> Leave a Review
            </label>
            <textarea
              className="w-full px-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700 resize-none"
              rows={3}
              placeholder="Share your experience with us..."
              value={review}
              onChange={(e) => setReview(e.target.value)}
            />
            <div className="flex items-center gap-2 mt-2">
              <input
                type="checkbox"
                id="anonymous"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="w-4 h-4 text-[#006633] border-[#006633]/30 rounded focus:ring-[#006633]"
              />
              <label htmlFor="anonymous" className="text-xs text-gray-500">
                Post anonymously
              </label>
            </div>
          </div>

          {/* Submit Button */}
          <button
            onClick={() => submitMutation.mutate()}
            disabled={submitMutation.isPending || !canSubmit}
            className={`w-full py-4 mt-6 bg-[#006633] text-white font-bold rounded-2xl transition-all duration-300 shadow-lg shadow-[#006633]/20 flex items-center justify-center gap-2 ${
              submitMutation.isPending || !canSubmit 
                ? 'opacity-50 cursor-not-allowed' 
                : 'hover:scale-105 hover:shadow-[#006633]/30'
            }`}
          >
            {submitMutation.isPending ? (
              <span className="flex items-center gap-2">
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                Submitting...
              </span>
            ) : (
              <>
                <Send size={20} />
                <span>Submit Rating</span>
                <ThumbsUp size={18} />
              </>
            )}
          </button>

          {/* Skip Option */}
          <button 
            onClick={() => navigate('/')} 
            className="w-full text-center text-sm text-gray-400 mt-3 hover:text-[#006633] transition-colors"
          >
            Skip for now
          </button>

          {/* Thank You Note */}
          <div className="mt-4 p-3 bg-[#f0f5f0] rounded-xl border border-[#006633]/10">
            <div className="flex items-start gap-2">
              <Heart size={14} className="text-[#006633] mt-0.5 flex-shrink-0" />
              <p className="text-xs text-gray-500">
                Your feedback helps us improve. Thank you for being a valued customer at Green House Burger! 🌿
              </p>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="mt-4 grid grid-cols-3 gap-3 animate-fadeInUp animation-delay-200">
          <div className="bg-white rounded-2xl p-3 text-center border border-[#006633]/10 shadow-sm">
            <div className="text-2xl mb-1">🍔</div>
            <p className="text-xs text-gray-500">Fresh Ingredients</p>
          </div>
          <div className="bg-white rounded-2xl p-3 text-center border border-[#006633]/10 shadow-sm">
            <div className="text-2xl mb-1">⭐</div>
            <p className="text-xs text-gray-500">Quality Service</p>
          </div>
          <div className="bg-white rounded-2xl p-3 text-center border border-[#006633]/10 shadow-sm">
            <div className="text-2xl mb-1">🌿</div>
            <p className="text-xs text-gray-500">Sustainable</p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-gray-400 py-4 animate-fadeInUp animation-delay-300">
          <div className="flex items-center justify-center gap-1">
            <Leaf size={12} />
            <span className="font-medium text-[#006633]">Green House Burger</span>
            <span className="text-gray-300">|</span>
            <span>Fresh & Sustainable</span>
          </div>
          <p className="mt-1">🌿 Powered by Green House</p>
        </div>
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
        .animate-fadeInUp {
          animation: fadeInUp 0.6s ease-out forwards;
          opacity: 0;
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        .animate-bounce {
          animation: bounce 2s ease-in-out infinite;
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
        [style*="animation-delay"] {
          opacity: 0;
          animation: fadeInUp 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
}