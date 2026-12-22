import { useEffect, useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { 
  LogOut, 
  Camera, 
  MapPin, 
  Phone, 
  User, 
  Package, 
  Truck,
  Clock,
  CheckCircle,
  AlertCircle,
  Leaf,
  Menu,
  X,
  ChevronRight,
  Home,
  History,
  DollarSign,
  Navigation
} from 'lucide-react';
import { useAuthStore } from '../../store/auth.store.js';
import { connectSocket } from '../../lib/socket.js';
import StatusBadge from '../../components/StatusBadge.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import api from '../../lib/api.js';
import { formatCurrency, formatDate } from '../../lib/utils.js';

export default function DriverDashboard() {
  const { user, logout } = useAuthStore();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('active');
  const [photoModal, setPhotoModal] = useState(null);
  const [capturedPhoto, setCapturedPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const { data: deliveries = [], isLoading } = useQuery({
    queryKey: ['driver-deliveries'],
    queryFn: () => api.get('/driver/deliveries').then((r) => r.data),
    refetchInterval: 15000,
  });

  const { data: history = [] } = useQuery({
    queryKey: ['driver-history'],
    queryFn: () => api.get('/driver/history').then((r) => r.data),
    enabled: activeTab === 'history',
  });

  useEffect(() => {
    const socket = connectSocket('DRIVER', user.id);
    socket.on('order:assigned', ({ message }) => {
      toast(`📦 ${message}`, { duration: 6000 });
      queryClient.invalidateQueries({ queryKey: ['driver-deliveries'] });
    });
    return () => socket.off('order:assigned');
  }, [user.id, queryClient]);

  const startMutation = useMutation({
    mutationFn: (id) => api.post(`/driver/deliveries/${id}/start`),
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['driver-deliveries'] }); 
      toast.success('🚚 Delivery started! Head to the customer.'); 
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to start delivery'),
  });

  const deliverMutation = useMutation({
    mutationFn: ({ orderId, photo }) => {
      const fd = new FormData();
      fd.append('photo', photo);
      return api.post(`/driver/deliveries/${orderId}/delivered`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['driver-deliveries'] });
      toast.success('✅ Delivery completed successfully!');
      closeCamera();
      setPhotoModal(null);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to complete delivery'),
  });

  const openCamera = async (orderId) => {
    setPhotoModal(orderId);
    setCapturedPhoto(null);
    setPhotoPreview(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      streamRef.current = stream;
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 100);
    } catch {
      toast.error('Camera access denied. Please allow camera permissions.');
      setPhotoModal(null);
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      const file = new File([blob], `delivery-${Date.now()}.jpg`, { type: 'image/jpeg' });
      setCapturedPhoto(file);
      setPhotoPreview(URL.createObjectURL(blob));
      closeCamera(false);
    }, 'image/jpeg', 0.9);
  };

  const closeCamera = (resetModal = true) => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (resetModal) { 
      setPhotoModal(null); 
      setCapturedPhoto(null); 
      setPhotoPreview(null); 
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('👋 Logged out successfully');
  };

  const activeDeliveries = deliveries.filter(d => d.status !== 'DELIVERED' && d.status !== 'COMPLETED');
  const completedCount = deliveries.filter(d => d.status === 'DELIVERED' || d.status === 'COMPLETED').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f5f0] to-[#e8f0e8]">
      {/* Mobile Sidebar Overlay */}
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
              <Truck className="text-white" size={20} />
            </div>
            <div>
              <p className="font-extrabold text-base sm:text-lg leading-tight tracking-tight">Green House</p>
              <p className="text-green-300 text-[10px] sm:text-xs font-medium">Driver Panel</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 sm:p-4 space-y-0.5 overflow-y-auto scrollbar-thin">
          <button
            onClick={() => { setActiveTab('active'); if (isMobile) setSidebarOpen(false); }}
            className={`w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
              activeTab === 'active' 
                ? 'bg-white/20 text-white shadow-lg shadow-black/10 scale-[1.02]' 
                : 'text-green-100/70 hover:bg-white/10 hover:text-white hover:scale-[1.02]'
            }`}
          >
            <Package size={18} className="flex-shrink-0" />
            <span className="flex-1 text-left text-sm sm:text-base">Active Deliveries</span>
            {activeDeliveries.length > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {activeDeliveries.length}
              </span>
            )}
          </button>
          
          <button
            onClick={() => { setActiveTab('history'); if (isMobile) setSidebarOpen(false); }}
            className={`w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
              activeTab === 'history' 
                ? 'bg-white/20 text-white shadow-lg shadow-black/10 scale-[1.02]' 
                : 'text-green-100/70 hover:bg-white/10 hover:text-white hover:scale-[1.02]'
            }`}
          >
            <History size={18} className="flex-shrink-0" />
            <span className="flex-1 text-left text-sm sm:text-base">History</span>
            {completedCount > 0 && (
              <span className="bg-green-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {completedCount}
              </span>
            )}
          </button>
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
              <p className="text-sm font-semibold truncate">{user?.name || 'Driver'}</p>
              <p className="text-[10px] sm:text-xs text-green-300 truncate">{user?.email || 'driver@greenhouse.com'}</p>
            </div>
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

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="bg-white/80 backdrop-blur-sm border-b border-[#006633]/10 px-3 sm:px-4 md:px-6 py-3 sm:py-4 flex items-center justify-between shadow-sm sticky top-0 z-30">
          <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
            <button 
              onClick={() => setSidebarOpen(true)} 
              className="md:hidden p-1.5 sm:p-2 hover:bg-[#f0f5f0] rounded-xl transition-colors"
            >
              <Menu size={20} className="text-[#006633]" />
            </button>
            
            <div>
              <h2 className="text-base sm:text-lg md:text-xl font-bold text-gray-800 flex items-center gap-2">
                <span className="text-[#006633]">
                  {activeTab === 'active' ? 'Active Deliveries' : 'Delivery History'}
                </span>
                {activeTab === 'active' && activeDeliveries.length > 0 && (
                  <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded-full">
                    {activeDeliveries.length}
                  </span>
                )}
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 hidden sm:block">
                Welcome back, <span className="text-[#006633] font-medium">{user?.name?.split(' ')[0] || 'Driver'}</span> 🚚
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden md:flex items-center gap-2 text-sm text-gray-500">
              <Clock size={16} className="text-[#006633]" />
              <span>{new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div className="md:hidden w-8 h-8 sm:w-9 sm:h-9 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-xl flex items-center justify-center shadow-lg shadow-[#006633]/20">
              <span className="text-white font-bold text-sm">
                {user?.name?.[0]?.toUpperCase() || 'D'}
              </span>
            </div>
          </div>
        </header>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 p-3 sm:p-4 md:p-6 pb-0">
          {[
            { label: 'Active Deliveries', value: activeDeliveries.length, icon: <Package size={14} />, color: 'from-blue-500 to-blue-600' },
            { label: 'Completed Today', value: completedCount, icon: <CheckCircle size={14} />, color: 'from-green-500 to-emerald-500' },
            { label: 'Total Earnings', value: formatCurrency(deliveries.reduce((sum, d) => sum + (d.bookingFee || 0), 0)), icon: <DollarSign size={14} />, color: 'from-[#006633] to-[#004d26]' },
            { label: 'Total Deliveries', value: deliveries.length, icon: <Truck size={14} />, color: 'from-purple-500 to-purple-600' },
          ].map((stat, idx) => (
            <div key={stat.label} className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-lg shadow-[#006633]/5 border border-[#006633]/10">
              <div className="flex items-center justify-between">
                <div className={`w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 bg-gradient-to-br ${stat.color} rounded-lg sm:rounded-xl flex items-center justify-center text-white`}>
                  {stat.icon}
                </div>
                <span className="text-lg sm:text-xl md:text-2xl font-extrabold text-gray-800">{stat.value}</span>
              </div>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Main Content */}
        <div className="flex-1 p-3 sm:p-4 md:p-6">
          {isLoading ? (
            <div className="bg-white rounded-2xl sm:rounded-3xl p-8 sm:p-12 shadow-xl shadow-[#006633]/10 border border-[#006633]/20 flex items-center justify-center">
              <LoadingSpinner className="py-20" size="lg" />
            </div>
          ) : (activeTab === 'active' ? activeDeliveries : history).length === 0 ? (
            <div className="bg-white rounded-2xl sm:rounded-3xl p-8 sm:p-12 text-center shadow-xl shadow-[#006633]/10 border border-[#006633]/20">
              <div className="text-5xl sm:text-6xl mb-4">
                {activeTab === 'active' ? '🚚' : '📦'}
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-700">
                No {activeTab === 'active' ? 'active deliveries' : 'delivery history'}
              </h3>
              <p className="text-sm sm:text-base text-gray-400 mt-2">
                {activeTab === 'active' 
                  ? 'You have no active deliveries at the moment. Check back later!' 
                  : 'Your completed deliveries will appear here.'}
              </p>
              {activeTab === 'active' && (
                <div className="mt-4 p-3 bg-[#f0f5f0] rounded-xl border border-[#006633]/10 inline-block">
                  <span className="text-sm text-gray-500">🟢 Online & Ready for orders</span>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3 sm:space-y-4">
              {(activeTab === 'active' ? activeDeliveries : history).map((order, index) => (
                <div 
                  key={order.id} 
                  className="bg-white rounded-xl sm:rounded-2xl shadow-lg shadow-[#006633]/5 border border-[#006633]/10 p-4 sm:p-5 hover:shadow-xl hover:shadow-[#006633]/10 transition-all duration-300 hover:-translate-y-1"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {/* Header */}
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-800 text-sm sm:text-base">Order #{order.orderNumber}</span>
                        {order.type === 'DELIVERY' && (
                          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">🚚 Delivery</span>
                        )}
                      </div>
                      <p className="text-xs text-gray-400">{formatDate(order.createdAt)}</p>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>

                  {/* Customer Details */}
                  <div className="bg-[#f8faf8] rounded-xl p-3 sm:p-4 mb-3 space-y-2 text-sm border border-[#006633]/5">
                    <div className="flex items-center gap-2">
                      <User size={14} className="text-[#006633] flex-shrink-0" />
                      <span className="text-gray-700 truncate">{order.guestName || 'Customer'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone size={14} className="text-[#006633] flex-shrink-0" />
                      <a href={`tel:${order.guestPhone}`} className="text-[#006633] hover:underline truncate">
                        {order.guestPhone || 'No phone'}
                      </a>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin size={14} className="text-[#006633] mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700 text-sm">{order.guestAddress || 'No address'}</span>
                    </div>
                    {/* Navigate button if GPS coords are available */}
                    {order.guestLat && order.guestLng && (
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${order.guestLat},${order.guestLng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-semibold mt-1 hover:underline"
                      >
                        🧭 Navigate with GPS
                      </a>
                    )}
                  </div>

                  {/* Order Items */}
                  <div className="space-y-1 mb-3">
                    {order.orderItems?.slice(0, 3).map((item) => (
                      <div key={item.id} className="flex justify-between text-sm text-gray-700">
                        <span>{item.menuItem?.name} <span className="text-gray-400">× {item.quantity}</span></span>
                      </div>
                    ))}
                    {order.orderItems?.length > 3 && (
                      <p className="text-xs text-gray-400">+{order.orderItems.length - 3} more items</p>
                    )}
                    <div className="flex justify-between text-sm font-bold pt-2 border-t border-[#006633]/10">
                      <span className="text-gray-600">Booking fee paid</span>
                      <span className="text-[#006633]">{formatCurrency(order.bookingFee)}</span>
                    </div>
                    <div className="flex justify-between text-sm font-bold text-red-600">
                      <span>Collect from customer</span>
                      <span>{formatCurrency(order.totalAmount - (order.bookingFee || 0))}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  {order.status === 'READY' && (
                    <button 
                      onClick={() => startMutation.mutate(order.id)} 
                      className="w-full bg-[#006633] hover:bg-[#004d26] text-white font-bold py-3 rounded-xl transition-all duration-200 shadow-lg shadow-[#006633]/20 hover:shadow-[#006633]/30 flex items-center justify-center gap-2"
                    >
                      <Navigation size={18} />
                      Start Delivery
                    </button>
                  )}
                  {order.status === 'OUT_FOR_DELIVERY' && (
                    <button 
                      onClick={() => openCamera(order.id)} 
                      className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold py-3 rounded-xl transition-all duration-200 shadow-lg shadow-green-200 flex items-center justify-center gap-2"
                    >
                      <Camera size={18} />
                      Take Delivery Photo
                    </button>
                  )}
                  {order.status === 'DELIVERED' && (
                    <div className="w-full bg-green-100 text-green-700 font-bold py-3 rounded-xl flex items-center justify-center gap-2">
                      <CheckCircle size={18} />
                      Delivered ✓
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Camera Modal */}
      {photoModal && (
        <div className="fixed inset-0 bg-black z-50 flex flex-col animate-fadeIn">
          <div className="flex items-center justify-between p-4 text-white bg-black/80">
            <div className="flex items-center gap-2">
              <Camera size={20} />
              <p className="font-bold">Take Delivery Photo</p>
            </div>
            <button onClick={() => closeCamera()} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
              <X size={20} />
            </button>
          </div>

          {photoPreview ? (
            <div className="flex-1 flex flex-col items-center justify-center p-4 bg-black">
              <img src={photoPreview} alt="Preview" className="max-h-[60vh] rounded-2xl object-contain" />
              <p className="text-white/80 text-sm mt-4 mb-6 text-center">
                📸 Photo captured. Submit to mark as delivered.
              </p>
              <div className="flex gap-3 w-full max-w-sm">
                <button 
                  onClick={() => { 
                    setPhotoPreview(null); 
                    setCapturedPhoto(null); 
                    openCamera(photoModal); 
                  }} 
                  className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 rounded-xl transition-colors"
                >
                  Retake
                </button>
                <button
                  onClick={() => deliverMutation.mutate({ orderId: photoModal, photo: capturedPhoto })}
                  disabled={deliverMutation.isPending}
                  className="flex-1 bg-[#006633] hover:bg-[#004d26] text-white font-semibold py-3 rounded-xl transition-colors shadow-lg shadow-[#006633]/20 flex items-center justify-center gap-2"
                >
                  {deliverMutation.isPending ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      Submitting...
                    </span>
                  ) : (
                    <>
                      <CheckCircle size={18} />
                      Delivered!
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <>
              <video ref={videoRef} autoPlay playsInline className="flex-1 object-cover w-full" />
              <div className="p-6 bg-black/80 flex justify-center gap-6">
                <button 
                  onClick={capturePhoto}
                  className="w-16 h-16 bg-white rounded-full border-4 border-[#006633] flex items-center justify-center hover:scale-110 transition-transform shadow-xl"
                >
                  <Camera size={28} className="text-[#006633]" />
                </button>
              </div>
              <p className="text-white/60 text-xs text-center pb-4">Tap the camera button to capture delivery proof</p>
            </>
          )}
        </div>
      )}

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
        [style*="animation-delay"] {
          opacity: 0;
          animation: fadeIn 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
}