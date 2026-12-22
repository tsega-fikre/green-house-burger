import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { 
  Save, 
  Building2, 
  Phone, 
  MapPin, 
  Image, 
  Truck, 
  DollarSign, 
  CreditCard,
  Smartphone,
  Banknote,
  Globe,
  Clock,
  Shield,
  Leaf,
  CheckCircle,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import api from '../../lib/api.js';

export default function AdminSettings() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    name: '', 
    phone: '', 
    address: '',
    deliveryFee: '', 
    bookingFeeType: 'fixed', 
    bookingFeeValue: '',
    mobileMoneyNumber: '', 
    bankAccount: '', 
    bankName: '',
    openingTime: '',
    closingTime: '',
    daysOpen: []
  });
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [activeSection, setActiveSection] = useState('restaurant');

  const { data: settings, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: () => api.get('/settings').then((r) => r.data),
  });

  useEffect(() => {
    if (settings) {
      setForm({
        name: settings.name || '',
        phone: settings.phone || '',
        address: settings.address || '',
        deliveryFee: settings.deliveryFee || '',
        bookingFeeType: settings.bookingFeeType || 'fixed',
        bookingFeeValue: settings.bookingFeeValue || '',
        mobileMoneyNumber: settings.mobileMoneyNumber || '',
        bankAccount: settings.bankAccount || '',
        bankName: settings.bankName || '',
        openingTime: settings.openingTime || '10:00',
        closingTime: settings.closingTime || '22:00',
        daysOpen: settings.daysOpen || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      });
      if (settings.logo) setLogoPreview(settings.logo);
    }
  }, [settings]);

  const saveMutation = useMutation({
    mutationFn: () => {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (Array.isArray(v)) {
          fd.append(k, JSON.stringify(v));
        } else {
          fd.append(k, v);
        }
      });
      if (logoFile) fd.append('logo', logoFile);
      return api.put('/settings', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast.success('✅ Settings saved successfully!');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to save settings'),
  });

  const handleLogoChange = (e) => {
    const f = e.target.files[0];
    if (f) { 
      setLogoFile(f); 
      setLogoPreview(URL.createObjectURL(f)); 
    }
  };

  const toggleDay = (day) => {
    setForm(f => ({
      ...f,
      daysOpen: f.daysOpen.includes(day) 
        ? f.daysOpen.filter(d => d !== day)
        : [...f.daysOpen, day]
    }));
  };

  const sections = [
    { id: 'restaurant', label: 'Restaurant Info', icon: <Building2 size={16} /> },
    { id: 'delivery', label: 'Delivery & Fees', icon: <Truck size={16} /> },
    { id: 'payment', label: 'Payment Details', icon: <CreditCard size={16} /> },
    { id: 'hours', label: 'Hours & Days', icon: <Clock size={16} /> },
  ];

  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  if (isLoading) return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f5f0] to-[#e8f0e8] flex items-center justify-center p-6">
      <LoadingSpinner className="py-20" size="lg" />
    </div>
  );

  const Section = ({ title, icon, children }) => (
    <div className="bg-white rounded-2xl shadow-lg shadow-[#006633]/5 border border-[#006633]/10 p-6 hover:shadow-xl hover:shadow-[#006633]/10 transition-all duration-300">
      <div className="flex items-center gap-2 mb-5 pb-3 border-b border-[#006633]/10">
        <div className="w-8 h-8 bg-[#006633]/10 rounded-lg flex items-center justify-center">
          {icon}
        </div>
        <h2 className="font-bold text-lg text-gray-800">{title}</h2>
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );

  const Field = ({ label, description, children }) => (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-1.5">{label}</label>
      {children}
      {description && <p className="text-xs text-gray-400 mt-1">{description}</p>}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f5f0] to-[#e8f0e8] p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-3xl shadow-2xl shadow-[#006633]/10 border border-[#006633]/20 p-6 animate-fadeInUp">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-2xl flex items-center justify-center shadow-lg shadow-[#006633]/20">
                <Shield className="text-white" size={28} />
              </div>
              <div>
                <h1 className="text-3xl font-extrabold text-gray-800 flex items-center gap-2">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#006633] to-[#004d26]">Settings</span>
                </h1>
                <p className="text-gray-500 text-sm flex items-center gap-2">
                  <Leaf size={14} className="text-[#006633]" />
                  Manage your restaurant configuration
                </p>
              </div>
            </div>
            <button 
              onClick={() => saveMutation.mutate()} 
              disabled={saveMutation.isPending} 
              className="group relative bg-[#006633] text-white font-bold px-6 py-3 rounded-2xl flex items-center gap-2 shadow-lg shadow-[#006633]/20 hover:shadow-[#006633]/30 transition-all duration-300 hover:scale-105"
            >
              {saveMutation.isPending ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Saving...
                </span>
              ) : (
                <>
                  <Save size={18} className="group-hover:rotate-12 transition-transform" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="bg-white rounded-2xl p-2 border border-[#006633]/10 shadow-sm animate-fadeInUp animation-delay-100">
          <div className="flex flex-wrap gap-1">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                  activeSection === section.id
                    ? 'bg-[#006633] text-white shadow-lg shadow-[#006633]/20'
                    : 'text-gray-600 hover:bg-[#f0f5f0]'
                }`}
              >
                {section.icon}
                {section.label}
              </button>
            ))}
          </div>
        </div>

        {/* Settings Content */}
        <div className="space-y-6 animate-fadeInUp animation-delay-200">
          {/* Restaurant Info */}
          {activeSection === 'restaurant' && (
            <Section title="Restaurant Information" icon={<Building2 size={20} className="text-[#006633]" />}>
              <Field label="Restaurant Name">
                <input 
                  className="w-full px-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
                  value={form.name} 
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} 
                  placeholder="Green House Burger"
                />
              </Field>

              <Field label="Phone Number">
                <div className="relative">
                  <Phone size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#006633]/40" />
                  <input 
                    className="w-full pl-10 pr-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
                    value={form.phone} 
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} 
                    placeholder="+251 912 345 678"
                  />
                </div>
              </Field>

              <Field label="Address">
                <div className="relative">
                  <MapPin size={18} className="absolute left-3 top-3.5 text-[#006633]/40" />
                  <textarea 
                    className="w-full pl-10 pr-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700 resize-none"
                    rows={2} 
                    value={form.address} 
                    onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} 
                    placeholder="Bole, Addis Ababa, Ethiopia"
                  />
                </div>
              </Field>

              <Field label="Restaurant Logo">
                <div className="flex items-center gap-4">
                  {logoPreview && (
                    <img src={logoPreview} alt="Logo" className="w-20 h-20 object-contain rounded-xl border border-[#006633]/20 bg-white p-2" />
                  )}
                  <div className="flex-1">
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="w-full px-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-[#006633] file:text-white file:font-semibold hover:file:bg-[#004d26] transition-colors cursor-pointer"
                      onChange={handleLogoChange} 
                    />
                    {logoFile && (
                      <p className="text-xs text-[#006633] mt-1.5 flex items-center gap-1">
                        <CheckCircle size={12} />
                        {logoFile.name} selected
                      </p>
                    )}
                  </div>
                </div>
              </Field>
            </Section>
          )}

          {/* Delivery & Fees */}
          {activeSection === 'delivery' && (
            <Section title="Delivery & Fees" icon={<Truck size={20} className="text-[#006633]" />}>
              <Field label="Delivery Fee (ETB)" description="Amount charged for delivery orders">
                <div className="relative">
                  <DollarSign size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#006633]/40" />
                  <input 
                    className="w-full pl-10 pr-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
                    type="number" 
                    value={form.deliveryFee} 
                    onChange={(e) => setForm((f) => ({ ...f, deliveryFee: e.target.value }))} 
                    placeholder="50"
                  />
                </div>
              </Field>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Booking Fee Type" description="How the booking fee is calculated">
                  <select 
                    className="w-full px-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
                    value={form.bookingFeeType} 
                    onChange={(e) => setForm((f) => ({ ...f, bookingFeeType: e.target.value }))}
                  >
                    <option value="fixed">Fixed Amount</option>
                    <option value="percentage">Percentage of Order</option>
                  </select>
                </Field>

                <Field label={`Booking Fee ${form.bookingFeeType === 'percentage' ? '(%)' : '(ETB)'}`}>
                  <div className="relative">
                    <DollarSign size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#006633]/40" />
                    <input 
                      className="w-full pl-10 pr-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
                      type="number" 
                      value={form.bookingFeeValue} 
                      onChange={(e) => setForm((f) => ({ ...f, bookingFeeValue: e.target.value }))} 
                      placeholder={form.bookingFeeType === 'percentage' ? '10' : '100'}
                    />
                  </div>
                </Field>
              </div>

              <div className="bg-[#f0f5f0] rounded-xl p-4 border border-[#006633]/10">
                <div className="flex items-start gap-2">
                  <AlertCircle size={16} className="text-[#006633] mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-gray-600">
                    {form.bookingFeeType === 'percentage' 
                      ? 'Customers will pay this percentage of their order total as a booking fee to confirm delivery orders.'
                      : 'Customers will pay this fixed amount as a booking fee to confirm delivery orders.'}
                  </p>
                </div>
              </div>
            </Section>
          )}

          {/* Payment Details */}
          {activeSection === 'payment' && (
            <Section title="Payment Details" icon={<CreditCard size={20} className="text-[#006633]" />}>
              <Field label="Mobile Money Number" description="Displayed to customers for payment">
                <div className="relative">
                  <Smartphone size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#006633]/40" />
                  <input 
                    className="w-full pl-10 pr-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
                    placeholder="0911 234 567" 
                    value={form.mobileMoneyNumber} 
                    onChange={(e) => setForm((f) => ({ ...f, mobileMoneyNumber: e.target.value }))} 
                  />
                </div>
              </Field>

              <Field label="Bank Name">
                <div className="relative">
                  <Building2 size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#006633]/40" />
                  <input 
                    className="w-full pl-10 pr-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
                    placeholder="Commercial Bank of Ethiopia" 
                    value={form.bankName} 
                    onChange={(e) => setForm((f) => ({ ...f, bankName: e.target.value }))} 
                  />
                </div>
              </Field>

              <Field label="Bank Account Number">
                <div className="relative">
                  <Banknote size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#006633]/40" />
                  <input 
                    className="w-full pl-10 pr-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
                    placeholder="1000123456789" 
                    value={form.bankAccount} 
                    onChange={(e) => setForm((f) => ({ ...f, bankAccount: e.target.value }))} 
                  />
                </div>
              </Field>

              <div className="bg-[#f0f5f0] rounded-xl p-4 border border-[#006633]/10">
                <div className="flex items-start gap-2">
                  <Shield size={16} className="text-[#006633] mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-gray-600">
                    These payment details will be shown to customers when they need to pay for their orders.
                    Customers can copy these details to make payments.
                  </p>
                </div>
              </div>
            </Section>
          )}

          {/* Hours & Days */}
          {activeSection === 'hours' && (
            <Section title="Operating Hours" icon={<Clock size={20} className="text-[#006633]" />}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Opening Time">
                  <input 
                    type="time" 
                    className="w-full px-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
                    value={form.openingTime} 
                    onChange={(e) => setForm((f) => ({ ...f, openingTime: e.target.value }))} 
                  />
                </Field>

                <Field label="Closing Time">
                  <input 
                    type="time" 
                    className="w-full px-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
                    value={form.closingTime} 
                    onChange={(e) => setForm((f) => ({ ...f, closingTime: e.target.value }))} 
                  />
                </Field>
              </div>

              <Field label="Days Open" description="Select which days your restaurant is open">
                <div className="flex flex-wrap gap-2">
                  {daysOfWeek.map((day) => (
                    <button
                      key={day}
                      onClick={() => toggleDay(day)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                        form.daysOpen.includes(day)
                          ? 'bg-[#006633] text-white shadow-lg shadow-[#006633]/20'
                          : 'bg-[#f8faf8] text-gray-600 border-2 border-[#006633]/20 hover:border-[#006633]'
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </Field>

              <div className="bg-[#f0f5f0] rounded-xl p-4 border border-[#006633]/10">
                <div className="flex items-start gap-2">
                  <Clock size={16} className="text-[#006633] mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-gray-600">
                    Your restaurant is open on {form.daysOpen.length} days: {form.daysOpen.join(', ')} from {form.openingTime} to {form.closingTime}
                  </p>
                </div>
              </div>
            </Section>
          )}
        </div>

        {/* Save Footer */}
        <div className="bg-white rounded-2xl p-4 border border-[#006633]/10 shadow-sm animate-fadeInUp animation-delay-300">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Leaf size={14} className="text-[#006633]" />
              <span>All settings are saved automatically when you click Save Changes</span>
            </div>
            <button 
              onClick={() => saveMutation.mutate()} 
              disabled={saveMutation.isPending} 
              className="w-full sm:w-auto px-8 py-3 bg-[#006633] text-white font-bold rounded-2xl shadow-lg shadow-[#006633]/20 hover:shadow-[#006633]/30 transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2"
            >
              {saveMutation.isPending ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Saving...
                </span>
              ) : (
                <>
                  <Save size={18} />
                  <span>Save All Changes</span>
                </>
              )}
            </button>
          </div>
        </div>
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
        [style*="animation-delay"] {
          opacity: 0;
          animation: fadeInUp 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
}