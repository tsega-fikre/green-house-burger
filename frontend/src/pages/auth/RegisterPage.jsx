import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { 
  User, 
  Mail, 
  Phone, 
  Lock, 
  Eye, 
  EyeOff, 
  Leaf, 
  ArrowRight, 
  Shield, 
  Users,
  CheckCircle,
  AlertCircle,
  Heart,
  Coffee,
  Utensils
} from 'lucide-react';
import { useAuthStore } from '../../store/auth.store.js';

export default function RegisterPage() {
  const [form, setForm] = useState({ 
    name: '', 
    email: '', 
    phone: '', 
    password: '', 
    confirmPassword: '' 
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptMarketing, setAcceptMarketing] = useState(false);
  const { register } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!form.name || !form.email || !form.password) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    
    if (!acceptTerms) {
      toast.error('Please accept the terms and conditions');
      return;
    }

    setLoading(true);
    try {
      await register(form.name, form.email, form.phone, form.password);
      toast.success('🎉 Account created successfully! Welcome to Green House Burger!');
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength = (password) => {
    if (!password) return { score: 0, label: 'Enter password', color: 'text-gray-400', bar: 'w-0' };
    if (password.length < 6) return { score: 1, label: 'Weak', color: 'text-red-500', bar: 'w-1/3 bg-red-500' };
    if (password.length < 10) return { score: 2, label: 'Medium', color: 'text-yellow-500', bar: 'w-2/3 bg-yellow-500' };
    if (password.length >= 10 && /[A-Z]/.test(password) && /[0-9]/.test(password)) {
      return { score: 3, label: 'Strong', color: 'text-green-600', bar: 'w-full bg-green-600' };
    }
    return { score: 2, label: 'Medium', color: 'text-yellow-500', bar: 'w-2/3 bg-yellow-500' };
  };

  const strength = passwordStrength(form.password);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f5f0] to-[#e8f0e8] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-[#006633]/5 rounded-full blur-3xl"></div>
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-[#006633]/5 rounded-full blur-3xl"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#006633]/3 rounded-full blur-3xl"></div>

      <div className="w-full max-w-md relative animate-fadeInUp">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="relative inline-block">
            <div className="w-20 h-20 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-2xl shadow-[#006633]/20 border border-[#006633]/20">
              <span className="text-white font-extrabold text-3xl">🌿</span>
            </div>
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center text-sm animate-bounce shadow-lg">
              ✨
            </div>
            <div className="absolute -bottom-1 -left-1 w-6 h-6 bg-green-400 rounded-full flex items-center justify-center text-xs animate-pulse shadow-lg">
              🍔
            </div>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-800">
            Join <span className="text-[#006633]">Green House</span>
          </h1>
          <p className="text-gray-500 text-sm mt-1 flex items-center justify-center gap-1">
            <Leaf size={14} className="text-[#006633]" />
            <span>Fresh & Sustainable Dining</span>
          </p>
          <p className="text-gray-400 text-xs mt-2">Create your account to start ordering</p>
        </div>

        {/* Register Card */}
        <div className="bg-white rounded-3xl shadow-2xl shadow-[#006633]/10 border border-[#006633]/20 p-8 relative overflow-hidden">
          {/* Decorative line */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#006633] via-[#004d26] to-[#006633]"></div>

          {/* Benefits Badges */}
          <div className="flex justify-center gap-2 mb-6 flex-wrap">
            <div className="flex items-center gap-1 px-3 py-1.5 bg-[#f0f5f0] rounded-full border border-[#006633]/10">
              <Coffee size={12} className="text-[#006633]" />
              <span className="text-xs text-gray-600">Fresh Food</span>
            </div>
            <div className="flex items-center gap-1 px-3 py-1.5 bg-[#f0f5f0] rounded-full border border-[#006633]/10">
              <Utensils size={12} className="text-[#006633]" />
              <span className="text-xs text-gray-600">Quality Taste</span>
            </div>
            <div className="flex items-center gap-1 px-3 py-1.5 bg-[#f0f5f0] rounded-full border border-[#006633]/10">
              <Heart size={12} className="text-[#006633]" />
              <span className="text-xs text-gray-600">Love & Care</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                <User size={14} className="inline mr-1.5 text-[#006633]" />
                Full Name <span className="text-red-500">*</span>
              </label>
              <div className="relative group">
                <input
                  type="text"
                  className="w-full px-4 py-3 pl-11 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700 group-hover:border-[#006633]/40"
                  placeholder="John Doe"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  required
                />
                <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#006633]/40 group-hover:text-[#006633] transition-colors" />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                <Mail size={14} className="inline mr-1.5 text-[#006633]" />
                Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative group">
                <input
                  type="email"
                  className="w-full px-4 py-3 pl-11 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700 group-hover:border-[#006633]/40"
                  placeholder="email@example.com"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  required
                />
                <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#006633]/40 group-hover:text-[#006633] transition-colors" />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                <Phone size={14} className="inline mr-1.5 text-[#006633]" />
                Phone Number
              </label>
              <div className="relative group">
                <input
                  type="tel"
                  className="w-full px-4 py-3 pl-11 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700 group-hover:border-[#006633]/40"
                  placeholder="0911 234 567"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                />
                <Phone size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#006633]/40 group-hover:text-[#006633] transition-colors" />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                <Lock size={14} className="inline mr-1.5 text-[#006633]" />
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative group">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="w-full px-4 py-3 pl-11 pr-11 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700 group-hover:border-[#006633]/40"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  required
                  minLength={6}
                />
                <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#006633]/40 group-hover:text-[#006633] transition-colors" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              
              {/* Password Strength */}
              {form.password && (
                <div className="mt-2">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div className={`h-full transition-all duration-500 ${strength.bar}`}></div>
                    </div>
                    <span className={`text-xs font-medium ${strength.color}`}>
                      {strength.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 mt-1">
                    {strength.score === 1 && (
                      <p className="text-xs text-red-400 flex items-center gap-1">
                        <AlertCircle size={12} />
                        Use 6+ characters for a stronger password
                      </p>
                    )}
                    {strength.score === 2 && (
                      <p className="text-xs text-yellow-500 flex items-center gap-1">
                        <AlertCircle size={12} />
                        Add uppercase and numbers for stronger password
                      </p>
                    )}
                    {strength.score === 3 && (
                      <p className="text-xs text-green-600 flex items-center gap-1">
                        <CheckCircle size={12} />
                        Great password!
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                <Lock size={14} className="inline mr-1.5 text-[#006633]" />
                Confirm Password <span className="text-red-500">*</span>
              </label>
              <div className="relative group">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="w-full px-4 py-3 pl-11 pr-11 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700 group-hover:border-[#006633]/40"
                  placeholder="••••••••"
                  value={form.confirmPassword}
                  onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))}
                  required
                />
                <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#006633]/40 group-hover:text-[#006633] transition-colors" />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {form.confirmPassword && form.password !== form.confirmPassword && (
                <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1 animate-fadeIn">
                  <AlertCircle size={12} />
                  Passwords do not match
                </p>
              )}
              {form.confirmPassword && form.password === form.confirmPassword && form.password.length >= 6 && (
                <p className="text-xs text-green-600 mt-1.5 flex items-center gap-1 animate-fadeIn">
                  <CheckCircle size={12} />
                  Passwords match
                </p>
              )}
            </div>

            {/* Terms & Marketing */}
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <input
                  type="checkbox"
                  id="terms"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="w-4 h-4 mt-0.5 text-[#006633] border-[#006633]/30 rounded focus:ring-[#006633]"
                />
                <label htmlFor="terms" className="text-xs text-gray-500 leading-relaxed">
                  I agree to the{' '}
                  <Link to="/terms" className="text-[#006633] font-medium hover:underline">
                    Terms of Service
                  </Link>
                  {' '}and{' '}
                  <Link to="/privacy" className="text-[#006633] font-medium hover:underline">
                    Privacy Policy
                  </Link>
                  {' '}<span className="text-red-500">*</span>
                </label>
              </div>
              
              <div className="flex items-start gap-2">
                <input
                  type="checkbox"
                  id="marketing"
                  checked={acceptMarketing}
                  onChange={(e) => setAcceptMarketing(e.target.checked)}
                  className="w-4 h-4 mt-0.5 text-[#006633] border-[#006633]/30 rounded focus:ring-[#006633]"
                />
                <label htmlFor="marketing" className="text-xs text-gray-400 leading-relaxed">
                  I want to receive exclusive offers and updates via email
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <button 
              type="submit" 
              disabled={loading} 
              className={`w-full py-3.5 bg-[#006633] text-white font-bold rounded-2xl transition-all duration-300 shadow-lg shadow-[#006633]/20 flex items-center justify-center gap-2 ${
                loading 
                  ? 'opacity-50 cursor-not-allowed' 
                  : 'hover:scale-105 hover:shadow-[#006633]/30 active:scale-95'
              }`}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Creating account...
                </span>
              ) : (
                <>
                  <span>Create Account</span>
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
              <span className="px-3 bg-white text-gray-400">Already a member?</span>
            </div>
          </div>

          {/* Login Link */}
          <Link to="/login" className="block text-center text-sm text-gray-500 hover:text-[#006633] transition-colors group">
            <span className="font-medium">Sign In to your account</span>
            <ArrowRight size={14} className="inline ml-1 group-hover:translate-x-1 transition-transform" />
          </Link>

          {/* Trust Badge */}
          <div className="mt-4 p-3 bg-[#f0f5f0] rounded-xl border border-[#006633]/10 flex items-center justify-center gap-2">
            <Shield size={14} className="text-[#006633]" />
            <p className="text-xs text-gray-500">
              Your information is <span className="font-semibold text-[#006633]">100% secure</span>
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
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-5px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
        .animate-fadeInUp {
          animation: fadeInUp 0.6s ease-out forwards;
          opacity: 0;
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
          opacity: 0;
        }
        .animate-bounce {
          animation: bounce 2s ease-in-out infinite;
        }
        .animate-pulse {
          animation: pulse 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}