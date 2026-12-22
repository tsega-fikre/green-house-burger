import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { 
  Star, 
  Filter, 
  Search, 
  X, 
  Award, 
  ThumbsUp, 
  ThumbsDown,
  User,
  Calendar,
  Leaf,
  Utensils,
  Users,
  TrendingUp,
  MessageCircle
} from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import api from '../../lib/api.js';
import { formatDate } from '../../lib/utils.js';

function Stars({ count, size = 'sm' }) {
  const sizeMap = { sm: 'text-sm', md: 'text-base', lg: 'text-xl' };
  return (
    <span className={`${sizeMap[size]} text-yellow-400`}>
      {'★'.repeat(Math.round(count || 0))}
      {'☆'.repeat(5 - Math.round(count || 0))}
    </span>
  );
}

function RatingBadge({ rating, label }) {
  const getColor = (rating) => {
    if (rating >= 4.5) return 'from-green-500 to-emerald-500';
    if (rating >= 3.5) return 'from-yellow-400 to-amber-500';
    if (rating >= 2.5) return 'from-orange-400 to-orange-500';
    return 'from-red-400 to-red-500';
  };

  return (
    <div className="text-center p-4 bg-white rounded-2xl shadow-lg shadow-[#006633]/5 border border-[#006633]/10 hover:shadow-xl hover:shadow-[#006633]/10 transition-all duration-300 hover:-translate-y-1">
      <div className={`w-16 h-16 mx-auto bg-gradient-to-br ${getColor(rating)} rounded-2xl flex items-center justify-center shadow-lg mb-2`}>
        <span className="text-2xl font-extrabold text-white">{rating?.toFixed(1) || '—'}</span>
      </div>
      <Stars count={rating} size="md" />
      <p className="text-sm font-medium text-gray-600 mt-1.5">{label}</p>
    </div>
  );
}

export default function AdminRatings() {
  const [searchTerm, setSearchTerm] = useState('');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-ratings'],
    queryFn: () => api.get('/ratings?limit=100').then((r) => r.data),
  });

  if (isLoading) return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f5f0] to-[#e8f0e8] flex items-center justify-center p-6">
      <LoadingSpinner className="py-20" size="lg" />
    </div>
  );

  const avg = data?.averages;
  const ratings = data?.ratings || [];

  // Filter ratings
  const filteredRatings = ratings.filter(r => {
    const matchesSearch = r.customer?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.review?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.order?.orderNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const avgRating = (r.foodRating + r.restRating + (r.waiterRating || 0)) / (r.waiterRating ? 3 : 2);
    const matchesRating = ratingFilter === 'all' ||
      (ratingFilter === 'high' && avgRating >= 4) ||
      (ratingFilter === 'medium' && avgRating >= 3 && avgRating < 4) ||
      (ratingFilter === 'low' && avgRating < 3);
    
    return matchesSearch && matchesRating;
  });

  // Sort ratings
  const sortedRatings = [...filteredRatings].sort((a, b) => {
    if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
    if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
    if (sortBy === 'highest') {
      const aAvg = (a.foodRating + a.restRating + (a.waiterRating || 0)) / (a.waiterRating ? 3 : 2);
      const bAvg = (b.foodRating + b.restRating + (b.waiterRating || 0)) / (b.waiterRating ? 3 : 2);
      return bAvg - aAvg;
    }
    if (sortBy === 'lowest') {
      const aAvg = (a.foodRating + a.restRating + (a.waiterRating || 0)) / (a.waiterRating ? 3 : 2);
      const bAvg = (b.foodRating + b.restRating + (b.waiterRating || 0)) / (b.waiterRating ? 3 : 2);
      return aAvg - bAvg;
    }
    return 0;
  });

  const totalRatings = ratings.length;
  const averageOverall = avg?.restRating || 0;
  const withReviewCount = ratings.filter(r => r.review).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f5f0] to-[#e8f0e8] p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-3xl shadow-2xl shadow-[#006633]/10 border border-[#006633]/20 p-6 animate-fadeInUp">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-2xl flex items-center justify-center shadow-lg shadow-[#006633]/20">
                <Star className="text-white" size={28} />
              </div>
              <div>
                <h1 className="text-3xl font-extrabold text-gray-800 flex items-center gap-2">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#006633] to-[#004d26]">Ratings</span> & Reviews
                </h1>
                <p className="text-gray-500 text-sm flex items-center gap-2">
                  <Leaf size={14} className="text-[#006633]" />
                  See what customers are saying about Green House Burger
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="bg-[#f0f5f0] text-[#006633] font-bold px-4 py-2 rounded-xl text-sm flex items-center gap-2">
                <ThumbsUp size={16} />
                {totalRatings} Reviews
              </span>
            </div>
          </div>
        </div>

        {/* Average Ratings */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-fadeInUp animation-delay-100">
          <div className="col-span-2 md:col-span-1 bg-white rounded-2xl p-5 shadow-lg shadow-[#006633]/5 border border-[#006633]/10 flex flex-col items-center justify-center">
            <div className="text-4xl font-extrabold text-[#006633]">{averageOverall?.toFixed(1) || '—'}</div>
            <Stars count={averageOverall} size="lg" />
            <p className="text-sm text-gray-500 mt-1">Overall Rating</p>
            <p className="text-xs text-gray-400 mt-0.5">{totalRatings} reviews</p>
          </div>
          <RatingBadge rating={avg?.foodRating} label="Food Quality" />
          <RatingBadge rating={avg?.waiterRating} label="Waiter Service" />
          <RatingBadge rating={avg?.restRating} label="Restaurant Overall" />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-fadeInUp animation-delay-200">
          {[
            { label: 'With Reviews', value: withReviewCount, icon: <MessageCircle size={18} />, color: 'from-blue-500 to-indigo-500' },
            { label: '5-Star Ratings', value: ratings.filter(r => r.restRating === 5).length, icon: <Star size={18} />, color: 'from-yellow-400 to-amber-500' },
            { label: 'Dine-in Reviews', value: ratings.filter(r => r.order?.type === 'DINE_IN').length, icon: <Utensils size={18} />, color: 'from-purple-500 to-purple-600' },
            { label: 'Delivery Reviews', value: ratings.filter(r => r.order?.type === 'DELIVERY').length, icon: <Users size={18} />, color: 'from-blue-500 to-blue-600' },
          ].map((stat, idx) => (
            <div key={stat.label} className="bg-white rounded-2xl p-4 shadow-lg shadow-[#006633]/5 border border-[#006633]/10">
              <div className="flex items-center justify-between">
                <div className={`w-10 h-10 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center text-white`}>
                  {stat.icon}
                </div>
                <span className="text-2xl font-extrabold text-gray-800">{stat.value}</span>
              </div>
              <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Search & Filters */}
        <div className="bg-white rounded-2xl p-4 border border-[#006633]/10 shadow-sm animate-fadeInUp animation-delay-300">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#006633]" size={18} />
              <input
                type="text"
                placeholder="Search by customer name, review text, or order #..."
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
            
            <div className="flex flex-wrap gap-2">
              <select 
                className="px-4 py-2.5 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] outline-none text-gray-700 text-sm"
                value={ratingFilter}
                onChange={(e) => setRatingFilter(e.target.value)}
              >
                <option value="all">All Ratings</option>
                <option value="high">⭐ 4-5 Stars</option>
                <option value="medium">⭐ 3-4 Stars</option>
                <option value="low">⭐ 1-2 Stars</option>
              </select>

              <select 
                className="px-4 py-2.5 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] outline-none text-gray-700 text-sm"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="highest">Highest Rated</option>
                <option value="lowest">Lowest Rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Reviews List */}
        {sortedRatings.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center shadow-xl shadow-[#006633]/10 border border-[#006633]/20 animate-fadeInUp animation-delay-400">
            <div className="text-6xl mb-4">💬</div>
            <h3 className="text-xl font-bold text-gray-700">No reviews found</h3>
            <p className="text-gray-400 mt-2">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="space-y-4 animate-fadeInUp animation-delay-400">
            {sortedRatings.map((r, index) => {
              const avgRating = (r.foodRating + r.restRating + (r.waiterRating || 0)) / (r.waiterRating ? 3 : 2);
              
              return (
                <div 
                  key={r.id} 
                  className="bg-white rounded-2xl shadow-lg shadow-[#006633]/5 border border-[#006633]/10 p-5 hover:shadow-xl hover:shadow-[#006633]/10 transition-all duration-300 hover:-translate-y-1"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-12 h-12 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0 shadow-lg shadow-[#006633]/20">
                        {r.customer?.name?.[0]?.toUpperCase() || 'G'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center flex-wrap gap-2">
                          <span className="font-bold text-gray-800">{r.customer?.name || 'Anonymous'}</span>
                          <span className="text-xs text-gray-400">•</span>
                          <span className="text-xs text-gray-400 flex items-center gap-1">
                            <Calendar size={12} />
                            {formatDate(r.createdAt)}
                          </span>
                          {r.order?.type && (
                            <>
                              <span className="text-xs text-gray-400">•</span>
                              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                                r.order.type === 'DINE_IN' 
                                  ? 'bg-purple-100 text-purple-700' 
                                  : 'bg-blue-100 text-blue-700'
                              }`}>
                                {r.order.type === 'DINE_IN' ? '🍽️ Dine-in' : '🚚 Delivery'}
                              </span>
                            </>
                          )}
                          {r.order?.orderNumber && (
                            <span className="text-xs text-gray-400 font-mono">#{r.order.orderNumber}</span>
                          )}
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-3 mt-2">
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-medium text-gray-500">Food:</span>
                            <Stars count={r.foodRating} />
                          </div>
                          {r.waiterRating && (
                            <div className="flex items-center gap-1">
                              <span className="text-xs font-medium text-gray-500">Waiter:</span>
                              <Stars count={r.waiterRating} />
                            </div>
                          )}
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-medium text-gray-500">Overall:</span>
                            <Stars count={r.restRating} />
                          </div>
                          <div className="flex items-center gap-1 ml-auto">
                            <div className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                              avgRating >= 4.5 ? 'bg-green-100 text-green-700' :
                              avgRating >= 3.5 ? 'bg-yellow-100 text-yellow-700' :
                              avgRating >= 2.5 ? 'bg-orange-100 text-orange-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {avgRating.toFixed(1)} ⭐
                            </div>
                          </div>
                        </div>
                        
                        {r.review && (
                          <div className="mt-3 p-3 bg-[#f8faf8] rounded-xl border border-[#006633]/5">
                            <p className="text-sm text-gray-600 leading-relaxed">"{r.review}"</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Footer Stats */}
        {sortedRatings.length > 0 && (
          <div className="text-center text-sm text-gray-500 animate-fadeInUp animation-delay-500">
            <span className="bg-white/80 backdrop-blur-sm px-6 py-3 rounded-full border border-[#006633]/10 shadow-sm">
              <Leaf size={14} className="inline mr-1 text-[#006633]" />
              Showing <span className="font-bold text-[#006633]">{sortedRatings.length}</span> of {ratings.length} reviews
            </span>
          </div>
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
        [style*="animation-delay"] {
          opacity: 0;
          animation: fadeInUp 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
}