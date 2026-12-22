import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  ToggleLeft, 
  ToggleRight, 
  Search, 
  X, 
  Utensils,
  Filter,
  Grid3X3,
  List,
  Image,
  DollarSign,
  Tag,
  AlertCircle,
  CheckCircle,
  Leaf
} from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import api from '../../lib/api.js';
import { formatCurrency } from '../../lib/utils.js';

const EMPTY = { name: '', description: '', price: '', categoryId: '', isAvailable: true };

export default function AdminMenu() {
  const queryClient = useQueryClient();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['admin-menu'],
    queryFn: () => api.get('/menu').then((r) => r.data),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('/categories').then((r) => r.data),
  });

  const saveMutation = useMutation({
    mutationFn: () => {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (imageFile) fd.append('image', imageFile);
      return modal === 'create'
        ? api.post('/menu', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        : api.put(`/menu/${modal.id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    },
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['admin-menu'] }); 
      toast.success('✅ Menu item saved successfully!'); 
      closeModal(); 
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to save item'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/menu/${id}`),
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['admin-menu'] }); 
      toast.success('🗑️ Menu item deleted'); 
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete'),
  });

  const toggleMutation = useMutation({
    mutationFn: (id) => api.patch(`/menu/${id}/toggle`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-menu'] });
      toast.success('Availability toggled');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to toggle'),
  });

  const openCreate = () => { 
    setForm(EMPTY); 
    setImageFile(null); 
    setImagePreview(null); 
    setModal('create'); 
  };

  const openEdit = (item) => {
    setForm({ 
      name: item.name, 
      description: item.description || '', 
      price: item.price, 
      categoryId: item.categoryId, 
      isAvailable: item.isAvailable 
    });
    setImageFile(null);
    setImagePreview(item.image);
    setModal(item);
  };

  const closeModal = () => { 
    setModal(null); 
    setForm(EMPTY); 
    setImageFile(null); 
    setImagePreview(null); 
  };

  const handleImageChange = (e) => {
    const f = e.target.files[0];
    if (f) { 
      setImageFile(f); 
      setImagePreview(URL.createObjectURL(f)); 
    }
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || item.categoryId === categoryFilter;
    const matchesAvailability = availabilityFilter === 'all' || 
      (availabilityFilter === 'available' && item.isAvailable) ||
      (availabilityFilter === 'unavailable' && !item.isAvailable);
    return matchesSearch && matchesCategory && matchesAvailability;
  });

  const totalItems = items.length;
  const availableItems = items.filter(i => i.isAvailable).length;
  const unavailableItems = items.filter(i => !i.isAvailable).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f5f0] to-[#e8f0e8] p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-3xl shadow-2xl shadow-[#006633]/10 border border-[#006633]/20 p-6 animate-fadeInUp">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-2xl flex items-center justify-center shadow-lg shadow-[#006633]/20">
                <Utensils className="text-white" size={28} />
              </div>
              <div>
                <h1 className="text-3xl font-extrabold text-gray-800 flex items-center gap-2">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#006633] to-[#004d26]">Menu</span> Items
                </h1>
                <p className="text-gray-500 text-sm flex items-center gap-2">
                  <Leaf size={14} className="text-[#006633]" />
                  Manage your restaurant menu
                </p>
              </div>
            </div>
            <button 
              onClick={openCreate} 
              className="group relative bg-[#006633] text-white font-bold px-6 py-3 rounded-2xl flex items-center gap-2 shadow-lg shadow-[#006633]/20 hover:shadow-[#006633]/30 transition-all duration-300 hover:scale-105"
            >
              <Plus size={18} className="group-hover:rotate-90 transition-transform duration-300" />
              <span>Add Menu Item</span>
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-fadeInUp animation-delay-100">
          {[
            { label: 'Total Items', value: totalItems, icon: <Utensils size={18} />, color: 'from-[#006633] to-[#004d26]' },
            { label: 'Available', value: availableItems, icon: <CheckCircle size={18} />, color: 'from-green-500 to-emerald-500' },
            { label: 'Unavailable', value: unavailableItems, icon: <AlertCircle size={18} />, color: 'from-gray-500 to-gray-600' },
            { label: 'Categories', value: categories.length, icon: <Grid3X3 size={18} />, color: 'from-blue-500 to-indigo-500' },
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
        <div className="bg-white rounded-2xl p-4 border border-[#006633]/10 shadow-sm animate-fadeInUp animation-delay-200">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#006633]" size={18} />
              <input
                type="text"
                placeholder="Search menu items..."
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
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">All Categories</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>

              <select 
                className="px-4 py-2.5 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] outline-none text-gray-700 text-sm"
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="available">Available</option>
                <option value="unavailable">Unavailable</option>
              </select>

              <div className="flex gap-1">
                <button 
                  onClick={() => setViewMode('grid')}
                  className={`p-2.5 rounded-xl transition-all duration-200 ${
                    viewMode === 'grid' 
                      ? 'bg-[#006633] text-white shadow-lg shadow-[#006633]/20' 
                      : 'bg-[#f8faf8] text-gray-500 hover:bg-[#f0f5f0] border-2 border-[#006633]/20'
                  }`}
                >
                  <Grid3X3 size={18} />
                </button>
                <button 
                  onClick={() => setViewMode('list')}
                  className={`p-2.5 rounded-xl transition-all duration-200 ${
                    viewMode === 'list' 
                      ? 'bg-[#006633] text-white shadow-lg shadow-[#006633]/20' 
                      : 'bg-[#f8faf8] text-gray-500 hover:bg-[#f0f5f0] border-2 border-[#006633]/20'
                  }`}
                >
                  <List size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Menu Grid/List */}
        {isLoading ? (
          <div className="bg-white rounded-3xl p-12 shadow-xl shadow-[#006633]/10 border border-[#006633]/20 flex items-center justify-center">
            <LoadingSpinner className="py-20" size="lg" />
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center shadow-xl shadow-[#006633]/10 border border-[#006633]/20">
            <div className="text-6xl mb-4">🍽️</div>
            <h3 className="text-xl font-bold text-gray-700">No menu items found</h3>
            <p className="text-gray-400 mt-2">Try adjusting your search or add a new item</p>
            <button 
              onClick={openCreate} 
              className="mt-4 px-6 py-2 bg-[#006633] text-white rounded-xl hover:bg-[#004d26] transition-colors"
            >
              <Plus size={16} className="inline mr-1" /> Add Menu Item
            </button>
          </div>
        ) : (
          <div className={`grid ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'} gap-4 animate-fadeInUp animation-delay-300`}>
            {filteredItems.map((item, index) => (
              <div 
                key={item.id} 
                className={`bg-white rounded-2xl shadow-lg shadow-[#006633]/5 border border-[#006633]/10 hover:shadow-xl hover:shadow-[#006633]/10 transition-all duration-300 ${
                  viewMode === 'list' ? 'flex' : ''
                } ${!item.isAvailable ? 'opacity-70' : ''}`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {/* Image */}
                <div className={`${viewMode === 'list' ? 'w-48 flex-shrink-0' : 'w-full'} relative overflow-hidden rounded-t-2xl ${viewMode === 'list' ? 'rounded-r-none rounded-l-2xl' : ''}`}>
                  {item.image ? (
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className={`${viewMode === 'list' ? 'h-full w-full object-cover' : 'w-full h-48 object-cover'} hover:scale-105 transition-transform duration-500`}
                    />
                  ) : (
                    <div className={`${viewMode === 'list' ? 'h-full' : 'h-48'} bg-gradient-to-br from-[#f0f5f0] to-[#e8f0e8] flex items-center justify-center text-6xl`}>
                      🍔
                    </div>
                  )}
                  {!item.isAvailable && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <span className="bg-red-500 text-white font-bold px-4 py-2 rounded-xl text-sm">Unavailable</span>
                    </div>
                  )}
                  {item.isAvailable && (
                    <div className="absolute top-3 right-3 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                      Available
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className={`p-4 flex-1 ${viewMode === 'list' ? 'flex flex-col justify-between' : ''}`}>
                  <div>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-800 text-lg truncate">{item.name}</h3>
                        <p className="text-xs text-gray-400">{item.category?.name || 'Uncategorized'}</p>
                      </div>
                      <div className="flex items-center gap-1 ml-2">
                        <button 
                          onClick={() => openEdit(item)} 
                          className="p-1.5 hover:bg-[#f0f5f0] rounded-lg transition-all hover:scale-110"
                          title="Edit"
                        >
                          <Pencil size={16} className="text-[#006633]" />
                        </button>
                        <button 
                          onClick={() => { 
                            if (confirm(`Delete "${item.name}"?`)) 
                              deleteMutation.mutate(item.id); 
                          }} 
                          className="p-1.5 hover:bg-red-50 rounded-lg transition-all hover:scale-110"
                          title="Delete"
                        >
                          <Trash2 size={16} className="text-red-400 hover:text-red-600" />
                        </button>
                        <button 
                          onClick={() => toggleMutation.mutate(item.id)} 
                          className="p-1.5 hover:bg-[#f0f5f0] rounded-lg transition-all hover:scale-110"
                          title={item.isAvailable ? 'Mark as Unavailable' : 'Mark as Available'}
                        >
                          {item.isAvailable ? (
                            <ToggleRight size={20} className="text-[#006633]" />
                          ) : (
                            <ToggleLeft size={20} className="text-gray-400" />
                          )}
                        </button>
                      </div>
                    </div>
                    
                    {item.description && (
                      <p className="text-sm text-gray-500 mt-1 line-clamp-2">{item.description}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#006633]/10">
                    <span className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#006633] to-[#004d26]">
                      {formatCurrency(item.price)}
                    </span>
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <span>ID: #{item.id?.slice(0, 6)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Results Count */}
        {filteredItems.length > 0 && (
          <div className="text-center text-sm text-gray-500 animate-fadeInUp animation-delay-400">
            <span className="bg-white/80 backdrop-blur-sm px-6 py-3 rounded-full border border-[#006633]/10 shadow-sm">
              <Leaf size={14} className="inline mr-1 text-[#006633]" />
              Showing <span className="font-bold text-[#006633]">{filteredItems.length}</span> of {items.length} menu items
            </span>
          </div>
        )}

        {/* Modal */}
        {modal !== null && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl border border-[#006633]/20 animate-scaleIn max-h-[90vh] overflow-y-auto">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-2xl flex items-center justify-center shadow-lg shadow-[#006633]/20">
                  {modal === 'create' ? (
                    <Plus className="text-white" size={22} />
                  ) : (
                    <Pencil className="text-white" size={22} />
                  )}
                </div>
                <h2 className="text-2xl font-extrabold text-gray-800">
                  {modal === 'create' ? 'Add Menu Item' : `Edit ${modal.name}`}
                </h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1.5">
                    <Tag size={14} className="inline mr-1" /> Item Name <span className="text-red-500">*</span>
                  </label>
                  <input 
                    className="w-full px-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
                    placeholder="e.g., Green House Special Burger" 
                    value={form.name} 
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} 
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1.5">
                    Description
                  </label>
                  <textarea 
                    className="w-full px-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700 resize-none"
                    rows={2} 
                    placeholder="Describe your delicious item..." 
                    value={form.description} 
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} 
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1.5">
                    <DollarSign size={14} className="inline mr-1" /> Price <span className="text-red-500">*</span>
                  </label>
                  <input 
                    className="w-full px-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
                    type="number" 
                    placeholder="500" 
                    value={form.price} 
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} 
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1.5">
                    <Grid3X3 size={14} className="inline mr-1" /> Category <span className="text-red-500">*</span>
                  </label>
                  <select 
                    className="w-full px-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
                    value={form.categoryId} 
                    onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-600 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={form.isAvailable} 
                      onChange={(e) => setForm((f) => ({ ...f, isAvailable: e.target.checked }))} 
                      className="w-4 h-4 text-[#006633] border-[#006633]/30 rounded focus:ring-[#006633]"
                    />
                    Available for ordering
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1.5">
                    <Image size={14} className="inline mr-1" /> Item Image
                  </label>
                  {imagePreview && (
                    <div className="mb-2">
                      <img src={imagePreview} alt="Preview" className="w-24 h-24 object-cover rounded-xl border border-[#006633]/20" />
                    </div>
                  )}
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="w-full px-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-[#006633] file:text-white file:font-semibold hover:file:bg-[#004d26] transition-colors cursor-pointer"
                    onChange={handleImageChange} 
                  />
                  {imageFile && (
                    <p className="text-xs text-[#006633] mt-1.5 flex items-center gap-1">
                      <CheckCircle size={12} />
                      {imageFile.name} selected
                    </p>
                  )}
                </div>
              </div>

              <div className="flex gap-3 mt-8">
                <button 
                  onClick={closeModal} 
                  className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-all duration-200"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => saveMutation.mutate()} 
                  disabled={saveMutation.isPending || !form.name || !form.price || !form.categoryId} 
                  className={`flex-1 px-6 py-3 bg-[#006633] text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-[#006633]/20 ${
                    saveMutation.isPending || !form.name || !form.price || !form.categoryId 
                      ? 'opacity-50 cursor-not-allowed' 
                      : 'hover:scale-105 hover:shadow-[#006633]/30'
                  }`}
                >
                  {saveMutation.isPending ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      Saving...
                    </span>
                  ) : (
                    'Save Item'
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fadeInUp {
          animation: fadeInUp 0.5s ease-out forwards;
          opacity: 0;
        }
        .animate-scaleIn {
          animation: scaleIn 0.3s ease-out forwards;
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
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
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        [style*="animation-delay"] {
          opacity: 0;
          animation: fadeInUp 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
}