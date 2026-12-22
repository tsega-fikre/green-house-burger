import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { 
  Upload, 
  CheckCircle, 
  Copy, 
  ArrowLeft, 
  CreditCard, 
  Smartphone, 
  Banknote,
  AlertCircle,
  Shield,
  Clock,
  Leaf,
  Phone,
  Mail
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Navbar from '../../components/Navbar.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import api from '../../lib/api.js';
import { formatCurrency } from '../../lib/utils.js';

export default function PaymentProofPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ paymentMethod: 'Mobile Money', transactionId: '' });
  const [receipt, setReceipt] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => api.get(`/orders/track/${orderId}`).then((r) => r.data),
  });

  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: () => api.get('/settings').then((r) => r.data),
  });

  const submitMutation = useMutation({
    mutationFn: () => {
      const fd = new FormData();
      fd.append('paymentMethod', form.paymentMethod);
      fd.append('transactionId', form.transactionId);
      if (receipt) fd.append('receipt', receipt);
      return api.post(`/orders/${orderId}/payment-proof`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: () => {
      toast.success('✅ Payment submitted! Admin will verify and confirm your order.');
      navigate(`/order/${orderId}/track`);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Submission failed'),
  });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setReceipt(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const copyNumber = (num) => {
    navigator.clipboard.writeText(num);
    toast.success('📋 Copied to clipboard!');
  };

  if (isLoading) return (
    <div className="min-h-screen bg-[#f0f5f0] flex items-center justify-center">
      <LoadingSpinner size="lg" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f0f5f0]">
      <Navbar />

      <div className="max-w-lg mx-auto px-4 py-8 animate-fadeInUp">
        {/* Back Button */}
        <button 
          onClick={() => navigate(-1)} 
          className="flex items-center gap-2 text-[#006633] hover:text-[#004d26] transition-colors group mb-6"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span>Back to Order</span>
        </button>

        {/* Main Card */}
        <div className="bg-white rounded-3xl shadow-2xl shadow-[#006633]/10 border border-[#006633]/20 p-6 relative overflow-hidden">
          {/* Decorative elements */}
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-[#006633]/5 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-[#006633]/5 rounded-full blur-3xl"></div>

          {/* Green House Badge */}
          <div className="absolute top-4 right-4 bg-[#006633] text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg shadow-[#006633]/20">
            🌿 Green House
          </div>

          {/* Header */}
          <div className="flex items-center gap-4 mb-6 relative">
            <div className="w-14 h-14 bg-[#006633] rounded-2xl flex items-center justify-center shadow-lg shadow-[#006633]/20">
              <CreditCard size={28} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-gray-800">Pay Booking Fee</h1>
              <p className="text-sm text-gray-500">Order #{order?.orderNumber || orderId?.slice(0, 8).toUpperCase()}</p>
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-gradient-to-br from-[#006633]/5 to-[#006633]/10 rounded-2xl p-5 mb-6 border border-[#006633]/20">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-600">Order Total</span>
              <span className="font-semibold text-gray-800">{formatCurrency(order?.totalAmount)}</span>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-[#006633]/20">
              <div>
                <span className="text-sm font-bold text-[#006633]">Booking Fee (Pay Now)</span>
                <p className="text-xs text-gray-400 mt-0.5">Confirm your delivery order</p>
              </div>
              <span className="text-2xl font-extrabold text-[#006633]">{formatCurrency(order?.bookingFee)}</span>
            </div>
            <div className="mt-2 flex items-center gap-1 text-xs text-gray-400">
              <AlertCircle size={12} />
              <span>Remaining balance paid upon delivery</span>
            </div>
          </div>

          {/* Payment Details */}
          <div className="bg-[#f8faf8] rounded-2xl p-5 mb-6 border border-[#006633]/10">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-6 h-6 bg-[#006633] rounded-lg flex items-center justify-center">
                <Shield size={14} className="text-white" />
              </div>
              <h3 className="font-bold text-gray-800 text-sm">Restaurant Payment Details</h3>
            </div>

            {settings?.mobileMoneyNumber && (
              <div className="flex items-center justify-between p-3 bg-white rounded-xl mb-2 border border-[#006633]/10 hover:border-[#006633]/30 transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#006633]/10 rounded-xl flex items-center justify-center">
                    <Smartphone size={18} className="text-[#006633]" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Mobile Money</p>
                    <p className="font-bold text-gray-800 text-sm">{settings.mobileMoneyNumber}</p>
                  </div>
                </div>
                <button 
                  onClick={() => copyNumber(settings.mobileMoneyNumber)} 
                  className="p-2 hover:bg-[#006633]/10 rounded-lg transition-colors group-hover:scale-110"
                >
                  <Copy size={16} className="text-[#006633]" />
                </button>
              </div>
            )}

            {settings?.bankAccount && (
              <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-[#006633]/10 hover:border-[#006633]/30 transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#006633]/10 rounded-xl flex items-center justify-center">
                    <Banknote size={18} className="text-[#006633]" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">{settings.bankName || 'Bank Account'}</p>
                    <p className="font-bold text-gray-800 text-sm">{settings.bankAccount}</p>
                  </div>
                </div>
                <button 
                  onClick={() => copyNumber(settings.bankAccount)} 
                  className="p-2 hover:bg-[#006633]/10 rounded-lg transition-colors group-hover:scale-110"
                >
                  <Copy size={16} className="text-[#006633]" />
                </button>
              </div>
            )}

            {!settings?.mobileMoneyNumber && !settings?.bankAccount && (
              <p className="text-sm text-gray-500 text-center py-2">
                📞 Contact restaurant for payment details
              </p>
            )}
          </div>

          {/* Form */}
          <div className="space-y-4 relative">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                <CreditCard size={14} className="inline mr-1" /> Payment Method <span className="text-red-500">*</span>
              </label>
              <select 
                className="w-full px-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
                value={form.paymentMethod} 
                onChange={(e) => setForm((f) => ({ ...f, paymentMethod: e.target.value }))}
              >
                <option>Mobile Money</option>
                <option>Bank Transfer</option>
                <option>TeleBirr</option>
                <option>CBE Birr</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                <Clock size={14} className="inline mr-1" /> Transaction ID / Reference <span className="text-red-500">*</span>
              </label>
              <input
                className="w-full px-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
                placeholder="e.g. 1234567890123"
                value={form.transactionId}
                onChange={(e) => setForm((f) => ({ ...f, transactionId: e.target.value }))}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                <Upload size={14} className="inline mr-1" /> Receipt Screenshot
              </label>
              <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-[#006633]/30 rounded-xl cursor-pointer hover:border-[#006633] hover:bg-[#006633]/5 transition-all duration-200 group">
                {previewUrl ? (
                  <img src={previewUrl} alt="Receipt" className="h-full object-contain rounded-xl" />
                ) : (
                  <div className="text-center">
                    <div className="w-12 h-12 bg-[#006633]/10 rounded-full flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
                      <Upload size={24} className="text-[#006633]" />
                    </div>
                    <p className="text-sm text-gray-500">Click to upload receipt</p>
                    <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 5MB</p>
                  </div>
                )}
                <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
              </label>
              {receipt && (
                <p className="text-xs text-[#006633] mt-1.5 flex items-center gap-1">
                  <CheckCircle size={12} />
                  {receipt.name} uploaded
                </p>
              )}
            </div>

            <button
              onClick={() => submitMutation.mutate()}
              disabled={submitMutation.isPending || !form.transactionId}
              className={`w-full py-3.5 bg-[#006633] text-white font-bold rounded-2xl transition-all duration-300 shadow-lg shadow-[#006633]/20 flex items-center justify-center gap-2 ${
                submitMutation.isPending || !form.transactionId 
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
                  <Shield size={20} />
                  <span>Submit for Verification</span>
                </>
              )}
            </button>
          </div>

          {/* Security Note */}
          <div className="mt-4 p-3 bg-[#f0f5f0] rounded-xl border border-[#006633]/10">
            <div className="flex items-start gap-2">
              <Shield size={14} className="text-[#006633] mt-0.5 flex-shrink-0" />
              <p className="text-xs text-gray-500">
                Your payment is secure. Our team will verify your payment within 15-30 minutes.
                You'll receive a notification once confirmed.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-gray-400 py-4 animate-fadeInUp animation-delay-100">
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
        .animate-fadeInUp {
          animation: fadeInUp 0.6s ease-out forwards;
          opacity: 0;
        }
        .animation-delay-100 {
          animation-delay: 0.1s;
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