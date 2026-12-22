import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Truck, QrCode, Star, ChevronRight, Phone, MapPin, Award, ThumbsUp, Utensils, X } from 'lucide-react';
import Navbar from '../../components/Navbar.jsx';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api.js';
import { formatCurrency } from '../../lib/utils.js';
import { useTranslateMap } from '../../hooks/useTranslate.js';

export default function HomePage() {
  const navigate = useNavigate();
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [tableCodeInput, setTableCodeInput] = useState('');
  const [tableCodeError, setTableCodeError] = useState('');
  const [tableCodeLoading, setTableCodeLoading] = useState(false);

  const t = useTranslateMap({
    badge:        'Fresh & Delicious',
    heroTitle1:   'Fresh Burgers',
    heroTitle2:   'Made Daily',
    heroSub:      'Delicious burgers made with fresh ingredients and love. Order delivery or dine in with our QR table system for a seamless experience.',
    btnDelivery:  'Order Delivery',
    btnQr:        'Scan Table QR',
    customers:    '1k+ happy customers',
    whyTitle:     'Why Choose',
    whyUs:        'Us',
    whySub:       'Experience the difference with our commitment to quality, speed, and taste',
    feat1Title:   'Fresh Ingredients',
    feat1Desc:    'We use only the highest quality, fresh ingredients sourced locally.',
    feat2Title:   'Fast Delivery',
    feat2Desc:    'Quick delivery to your doorstep with live tracking and hot meals.',
    feat3Title:   'Best Taste',
    feat3Desc:    'The best burgers in town, crafted with passion and expertise.',
    popularTitle: 'Popular',
    popularSub:   'Our most loved items, freshly made daily',
    viewAll:      'View All',
    popular:      'POPULAR',
    years:        'Years of Excellence',
    happyCust:    'Happy Customers',
    dailyOrders:  'Daily Orders',
    avgRating:    'Average Rating',
    ctaTitle:     'Ready to',
    ctaOrder:     'Order',
    ctaSub:       'Experience the best burgers in town. Order now for delivery or dine in with our QR table system.',
    orderNow:     'Order Now',
    dineIn:       'Dine In',
    quickLinks:   'Quick Links',
    menu:         'Menu',
    delivery:     'Delivery',
    aboutUs:      'About Us',
    contact:      'Contact',
    hours:        'Hours',
    monFri:       'Mon - Fri: 10am - 10pm',
    satSun:       'Sat - Sun: 11am - 11pm',
    rights:       'All rights reserved. Made with ❤️',
  });
  const { data: menuItems } = useQuery({
    queryKey: ['popular-menu'],
    queryFn: () => api.get('/menu?available=true').then((r) => r.data.slice(0, 4)),
  });

  const handleTableCodeSubmit = async (e) => {
    e.preventDefault();
    const code = tableCodeInput.trim().toUpperCase();
    if (!code || code.length < 4) {
      setTableCodeError('Please enter a 4-character table code');
      return;
    }
    setTableCodeLoading(true);
    setTableCodeError('');
    try {
      const { data: table } = await api.get(`/tables/code/${code}`);
      sessionStorage.setItem('tableSession', JSON.stringify({
        qrToken: table.qrToken,
        tableNumber: table.number,
        tableId: table.id,
        waiterId: table.waiterId,
        waiterName: table.waiter?.name,
        method: 'code',
      }));
      setOrderModalOpen(false);
      navigate(`/table/${table.qrToken}/order`);
    } catch (err) {
      setTableCodeError(err.response?.data?.message || 'Invalid table code');
    } finally {
      setTableCodeLoading(false);
    }
  };

  const features = [
    { icon: '🥬', title: t.feat1Title, desc: t.feat1Desc, color: 'from-green-400 to-emerald-500' },
    { icon: '🚀', title: t.feat2Title, desc: t.feat2Desc, color: 'from-blue-400 to-indigo-500'  },
    { icon: '⭐', title: t.feat3Title, desc: t.feat3Desc, color: 'from-yellow-400 to-amber-500'  },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#006633] via-[#00552a] to-[#004d26] text-white">
        {/* Animated background shapes */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-green-400/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-emerald-400/10 rounded-full blur-3xl animate-pulse animation-delay-1000"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-green-500/5 rounded-full blur-2xl"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 py-20 md:py-28 flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 space-y-6 animate-fadeInUp">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium border border-white/10">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              Fresh & Delicious
            </div>
            
            <h1 className="text-5xl md:text-7xl font-extrabold leading-tight">
              Fresh Burgers
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-300 via-emerald-200 to-green-300 animate-gradient">
                Made Daily
              </span>
            </h1>
            
            <p className="text-green-100 text-lg md:text-xl max-w-lg leading-relaxed">
              Delicious burgers made with fresh ingredients and love. 
              Order delivery or dine in with our QR table system for a seamless experience.
            </p>

            <div className="flex flex-wrap gap-4 pt-4">
              <button 
                onClick={() => setOrderModalOpen(true)}
                className="group bg-white text-[#006633] font-bold px-8 py-4 rounded-2xl hover:bg-green-50 transition-all duration-300 flex items-center gap-3 shadow-xl hover:shadow-2xl hover:scale-105"
              >
                <Utensils size={20} className="group-hover:rotate-12 transition-transform" />
                <span>Order Now</span>
                <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <Link 
                to="/menu" 
                className="group border-2 border-white text-white font-bold px-8 py-4 rounded-2xl hover:bg-white/10 transition-all duration-300 flex items-center gap-3 hover:scale-105"
              >
                <QrCode size={20} className="group-hover:rotate-12 transition-transform" />
                <span>View Menu</span>
              </Link>
            </div>

            {/* Trust indicators */}
            <div className="flex items-center gap-8 pt-6">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-green-300 to-emerald-400 border-2 border-white flex items-center justify-center text-xs font-bold text-[#006633]">
                      {String.fromCharCode(64 + i)}
                    </div>
                  ))}
                </div>
                <span className="text-sm text-green-100">1k+ happy customers</span>
              </div>
              <div className="flex items-center gap-1 text-green-300">
                <Star size={18} fill="currentColor" />
                <Star size={18} fill="currentColor" />
                <Star size={18} fill="currentColor" />
                <Star size={18} fill="currentColor" />
                <Star size={18} fill="currentColor" />
                <span className="text-sm text-green-100 ml-1">4.9</span>
              </div>
            </div>
          </div>

          <div className="flex-1 flex justify-center relative">
            <div className="relative">
              {/* Animated floating burger */}
              <div className="w-80 h-80 md:w-96 md:h-96 bg-gradient-to-br from-green-400/20 to-emerald-400/20 rounded-full flex items-center justify-center animate-float">
                <div className="relative">
                  <span className="text-9xl md:text-[12rem] select-none">🍔</span>
                  <div className="absolute -top-4 -right-4 w-16 h-16 bg-green-400 rounded-full flex items-center justify-center text-2xl animate-bounce shadow-lg">
                    ⭐
                  </div>
                </div>
              </div>
              {/* Decorative rings */}
              <div className="absolute -top-10 -left-10 w-full h-full border-4 border-white/10 rounded-full animate-spin-slow"></div>
              <div className="absolute -bottom-10 -right-10 w-full h-full border-4 border-white/10 rounded-full animate-spin-slow animation-delay-1000"></div>
            </div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="relative">
          <svg className="absolute bottom-0 left-0 w-full" viewBox="0 0 1440 120" xmlns="http://www.w3.org/2000/svg">
            <path d="M0,64L80,69.3C160,75,320,85,480,80C640,75,800,53,960,48C1120,43,1280,53,1360,58.7L1440,64L1440,120L1360,120C1280,120,1120,120,960,120C800,120,640,120,480,120C320,120,160,120,80,120L0,120Z" fill="#f0faf4"/>
          </svg>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-16 bg-gradient-to-br from-green-50/80 to-emerald-50/80">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12 animate-fadeInUp">
            <h2 className="text-4xl font-extrabold text-gray-800 mb-3">
              Why Choose <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#006633] to-emerald-600">Us</span>
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              Experience the difference with our commitment to quality, speed, and taste
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={feature.title} 
                className="group bg-white rounded-3xl p-8 text-center shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-green-100/30 animate-fadeInUp"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className={`w-20 h-20 mx-auto bg-gradient-to-br ${feature.color} rounded-2xl flex items-center justify-center text-4xl mb-5 shadow-lg group-hover:scale-110 group-hover:rotate-6 transition-all duration-300`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">{feature.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{feature.desc}</p>
                <div className="mt-4 w-12 h-1 bg-gradient-to-r from-[#006633] to-emerald-500 rounded-full mx-auto group-hover:w-20 transition-all duration-300"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Menu Section */}
      {menuItems?.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center justify-between mb-10 animate-fadeInUp">
              <div>
                <h2 className="text-4xl font-extrabold text-gray-800">
                  🔥 Popular <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#006633] to-emerald-600">Burgers</span>
                </h2>
                <p className="text-gray-500 mt-1">Our most loved items, freshly made daily</p>
              </div>
              <Link 
                to="/menu" 
                className="group flex items-center gap-2 text-[#006633] font-semibold hover:text-[#004d26] transition-colors"
              >
                <span>View All</span>
                <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {menuItems.map((item, index) => (
                <div 
                  key={item.id} 
                  className="group bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-green-100/30 animate-fadeInUp"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="relative h-48 overflow-hidden">
                    {item.image ? (
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center text-6xl">
                        🍔
                      </div>
                    )}
                    <div className="absolute top-3 right-3 bg-gradient-to-r from-[#006633] to-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                      POPULAR
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </div>
                  
                  <div className="p-4">
                    <h3 className="font-bold text-gray-800 text-lg truncate">{item.name}</h3>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#006633] to-emerald-600">
                        {formatCurrency(item.price)}
                      </span>
                      <button className="w-10 h-10 bg-gradient-to-r from-[#006633] to-emerald-600 rounded-xl text-white font-bold hover:scale-110 transition-transform duration-200 shadow-lg shadow-green-200 flex items-center justify-center">
                        <span className="text-lg">+</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Stats Section */}
      <section className="py-16 bg-gradient-to-br from-[#006633] via-[#00552a] to-[#004d26] text-white relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-green-400/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-emerald-400/10 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { number: '5+', label: 'Years of Excellence', icon: <Award className="w-8 h-8 mx-auto mb-3" /> },
              { number: '1,234', label: 'Happy Customers', icon: <ThumbsUp className="w-8 h-8 mx-auto mb-3" /> },
              { number: '500+', label: 'Daily Orders', icon: <Truck className="w-8 h-8 mx-auto mb-3" /> },
              { number: '4.9', label: 'Average Rating', icon: <Star className="w-8 h-8 mx-auto mb-3 fill-current" /> },
            ].map((stat, index) => (
              <div 
                key={stat.label} 
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/10 animate-fadeInUp"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {stat.icon}
                <div className="text-4xl font-extrabold">{stat.number}</div>
                <div className="text-green-100 text-sm mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-3xl p-12 border border-green-200/30 animate-fadeInUp">
            <div className="text-6xl mb-4">🍔</div>
            <h2 className="text-3xl font-extrabold text-gray-800 mb-3">
              Ready to <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#006633] to-emerald-600">Order</span>?
            </h2>
            <p className="text-gray-600 max-w-lg mx-auto mb-8">
              Experience the best burgers in town. Order now for delivery or dine in with our QR table system.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <button 
                onClick={() => setOrderModalOpen(true)}
                className="group bg-gradient-to-r from-[#006633] to-emerald-600 text-white font-bold px-8 py-4 rounded-2xl flex items-center gap-3 shadow-xl shadow-green-200 hover:shadow-2xl transition-all duration-300 hover:scale-105"
              >
                <Utensils size={20} />
                <span>Order Now</span>
                <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <Link 
                to="/menu" 
                className="group border-2 border-green-200 text-gray-700 font-bold px-8 py-4 rounded-2xl hover:bg-green-50 transition-all duration-300 hover:scale-105 flex items-center gap-3"
              >
                <QrCode size={20} />
                <span>Browse Menu</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gradient-to-br from-gray-900 to-gray-800 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-3xl">🍔</span>
                <span className="text-2xl font-extrabold text-white">Green House Burger</span>
              </div>
              <p className="text-sm text-gray-400">Fresh burgers made daily with love and the finest ingredients.</p>
            </div>
            
            <div>
              <h4 className="font-semibold text-white mb-3">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/menu" className="hover:text-green-400 transition-colors">Menu</Link></li>
                <li><Link to="/delivery" className="hover:text-green-400 transition-colors">Delivery</Link></li>
                <li><Link to="/about" className="hover:text-green-400 transition-colors">About Us</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-white mb-3">Contact</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li className="flex items-center gap-2"><Phone size={14} /> +251 912 345 678</li>
                <li className="flex items-center gap-2"><MapPin size={14} /> Bole, Addis Ababa</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-white mb-3">Hours</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Mon - Fri: 10am - 10pm</li>
                <li>Sat - Sun: 11am - 11pm</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-700 pt-6 text-center text-sm text-gray-500">
            <p>© {new Date().getFullYear()} Green House Burger. All rights reserved. Made with ❤️</p>
          </div>
        </div>
      </footer>

      {/* Order Now Modal */}
      {orderModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl border border-green-100 animate-scaleIn relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#006633] via-emerald-500 to-[#006633]" />

            {/* Header */}
            <div className="flex items-center justify-between px-6 pt-6 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-gray-800">How would you like to order?</h2>
                <p className="text-xs text-gray-400 mt-0.5">Choose your ordering method</p>
              </div>
              <button
                onClick={() => { setOrderModalOpen(false); setTableCodeError(''); setTableCodeInput(''); }}
                className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-xl flex items-center justify-center transition-colors flex-shrink-0"
              >
                <X size={16} className="text-gray-500" />
              </button>
            </div>

            <div className="px-6 pb-6 space-y-3">
              {/* ── Dine In ── */}
              <div className="border-2 border-[#006633]/15 hover:border-[#006633]/30 rounded-2xl p-4 transition-colors">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-11 h-11 bg-[#006633] rounded-xl flex items-center justify-center shadow-lg shadow-[#006633]/20 flex-shrink-0">
                    <Utensils size={20} className="text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800 text-base">🍽️ Dine In</h3>
                    <div className="flex flex-wrap gap-x-3 mt-0.5">
                      <span className="text-xs text-gray-400">• Scan Table QR</span>
                      <span className="text-xs text-gray-400">• Enter Table Code</span>
                    </div>
                  </div>
                </div>

                <form onSubmit={handleTableCodeSubmit} className="flex gap-2">
                  <input
                    type="text"
                    maxLength={7}
                    className="flex-1 px-3 py-2.5 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:border-[#006633] outline-none text-center text-lg font-bold tracking-widest uppercase text-[#006633] focus:ring-2 focus:ring-[#006633]/10"
                    placeholder="GH-T02"
                    value={tableCodeInput}
                    onChange={(e) => { setTableCodeInput(e.target.value.toUpperCase()); setTableCodeError(''); }}
                  />
                  <button
                    type="submit"
                    disabled={tableCodeLoading || !tableCodeInput.trim()}
                    className="px-4 py-2.5 bg-[#006633] text-white rounded-xl font-bold hover:bg-[#004d26] transition-colors shadow-lg shadow-[#006633]/20 disabled:opacity-50"
                  >
                    {tableCodeLoading
                      ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin block" />
                      : <ChevronRight size={20} />}
                  </button>
                </form>
                {tableCodeError && (
                  <p className="text-xs text-red-500 mt-1.5">{tableCodeError}</p>
                )}
                <p className="text-xs text-gray-400 mt-2 text-center">
                  Or scan the QR code on your table with your camera
                </p>
              </div>

              {/* ── Divider ── */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-100" />
                </div>
                <div className="relative flex justify-center">
                  <span className="px-3 bg-white text-gray-300 text-xs">or</span>
                </div>
              </div>

              {/* ── Delivery ── */}
              <Link
                to="/delivery"
                onClick={() => setOrderModalOpen(false)}
                className="group flex items-center gap-3 border-2 border-blue-100 hover:border-blue-300 rounded-2xl p-4 transition-all duration-200 hover:bg-blue-50"
              >
                <div className="w-11 h-11 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200 flex-shrink-0">
                  <Truck size={20} className="text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-800 text-base">🚴 Delivery</h3>
                  <span className="text-xs text-gray-400">• Deliver to your location</span>
                </div>
                <ChevronRight size={16} className="text-gray-300 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
              </Link>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.92); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-scaleIn {
          animation: scaleIn 0.25s ease-out forwards;
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-fadeInUp {
          animation: fadeInUp 0.6s ease-out forwards;
          opacity: 0;
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        .animate-spin-slow {
          animation: spin-slow 20s linear infinite;
        }
        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 3s ease infinite;
        }        .animation-delay-1000 {
          animation-delay: 1s;
        }
        .animation-delay-100 {
          animation-delay: 0.1s;
          opacity: 0;
        }
        .animation-delay-150 {
          animation-delay: 0.15s;
          opacity: 0;
        }
        section {
          position: relative;
          z-index: 1;
        }
        [style*="animation-delay"] {
          opacity: 0;
          animation: fadeInUp 0.6s ease-out forwards;
        }
      `}</style>
    </div>
  );
}