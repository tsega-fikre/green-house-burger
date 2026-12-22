import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Eye, EyeOff, Leaf, Lock, Mail, ArrowRight, Shield, Users } from 'lucide-react';
import { useAuthStore } from '../../store/auth.store.js';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const ROLE_REDIRECTS = { 
    ADMIN: '/admin', 
    WAITER: '/waiter', 
    KITCHEN: '/kitchen', 
    DRIVER: '/driver', 
    CUSTOMER: '/' 
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error('Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`👋 Welcome back, ${user.name}!`);
      navigate(ROLE_REDIRECTS[user.role] || '/', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f5f0] to-[#e8f0e8] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-[#006633]/5 rounded-full blur-3xl"></div>
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-[#006633]/5 rounded-full blur-3xl"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#006633]/3 rounded-full blur-3xl"></div>

      <div className="w-full max-w-md relative animate-fadeInUp">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="relative inline-block">
            <div className="w-20 h-20 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-2xl shadow-[#006633]/20 border border-[#006633]/20">
              <span className="text-white font-extrabold text-2xl">🌿</span>
            </div>
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center text-sm animate-bounce shadow-lg">
              ⭐
            </div>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-800">
            Green House <span className="text-[#006633]">Burger</span>
          </h1>
          <p className="text-gray-500 text-sm mt-1 flex items-center justify-center gap-1">
            <Leaf size={14} className="text-[#006633]" />
            <span>Fresh & Sustainable</span>
          </p>
          <p className="text-gray-400 text-xs mt-2">Sign in to your account</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-3xl shadow-2xl shadow-[#006633]/10 border border-[#006633]/20 p-8 relative overflow-hidden">
          {/* Decorative line */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#006633] via-[#004d26] to-[#006633]"></div>

          {/* Role badges */}
          <div className="flex justify-center gap-2 mb-6">
            <div className="flex items-center gap-1 px-3 py-1 bg-[#f0f5f0] rounded-full border border-[#006633]/10">
              <Users size={12} className="text-[#006633]" />
              <span className="text-xs text-gray-500">Customer</span>
            </div>
            <div className="flex items-center gap-1 px-3 py-1 bg-[#f0f5f0] rounded-full border border-[#006633]/10">
              <Shield size={12} className="text-[#006633]" />
              <span className="text-xs text-gray-500">Staff</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                <Mail size={14} className="inline mr-1.5 text-[#006633]" />
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  className="w-full px-4 py-3 pl-11 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
                  placeholder="email@example.com"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  required
                />
                <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#006633]/40" />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                <Lock size={14} className="inline mr-1.5 text-[#006633]" />
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="w-full px-4 py-3 pl-11 pr-11 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  required
                />
                <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#006633]/40" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 text-[#006633] border-[#006633]/30 rounded focus:ring-[#006633]"
                />
                <span className="text-sm text-gray-600">Remember me</span>
              </label>
              <Link to="/forgot-password" className="text-sm text-[#006633] hover:text-[#004d26] font-medium transition-colors">
                Forgot password?
              </Link>
            </div>

            {/* Submit Button */}
            <button 
              type="submit" 
              disabled={loading} 
              className={`w-full py-3.5 bg-[#006633] text-white font-bold rounded-2xl transition-all duration-300 shadow-lg shadow-[#006633]/20 flex items-center justify-center gap-2 ${
                loading 
                  ? 'opacity-50 cursor-not-allowed' 
                  : 'hover:scale-105 hover:shadow-[#006633]/30'
              }`}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Signing in...
                </span>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#006633]/10"></div>
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-3 bg-white text-gray-400">or continue with</span>
            </div>
          </div>

          {/* Social Login */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: '📧', label: 'Email', color: 'hover:bg-blue-50' },
              { icon: '📱', label: 'Phone', color: 'hover:bg-green-50' },
              { icon: '🔑', label: 'SSO', color: 'hover:bg-purple-50' },
            ].map((social) => (
              <button
                key={social.label}
                className={`py-2.5 rounded-xl border-2 border-[#006633]/10 hover:border-[#006633]/30 transition-all duration-200 ${social.color}`}
                onClick={() => toast.info(`${social.label} login coming soon!`)}
              >
                <span className="text-xl">{social.icon}</span>
                <p className="text-xs text-gray-500 mt-0.5">{social.label}</p>
              </button>
            ))}
          </div>

          {/* Register Link */}
          <p className="text-center text-sm text-gray-500 mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-[#006633] font-semibold hover:text-[#004d26] transition-colors hover:underline">
              Create Account
            </Link>
          </p>

          {/* Demo Credentials */}
          <div className="mt-4 p-3 bg-[#f0f5f0] rounded-xl border border-[#006633]/10">
            <p className="text-xs text-gray-500 text-center">
              <span className="font-semibold text-[#006633]">Demo:</span> customer@greenhouse.com / password123
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-gray-400 mt-6">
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
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        .animate-fadeInUp {
          animation: fadeInUp 0.6s ease-out forwards;
          opacity: 0;
        }
        .animate-bounce {
          animation: bounce 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}