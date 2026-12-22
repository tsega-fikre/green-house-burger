import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Search, 
  X, 
  Grid3X3, 
  FolderTree,
  Image,
  SortAsc,
  CheckCircle,
  AlertCircle,
  Leaf
} from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import api from '../../lib/api.js';

export default function AdminCategories() {
  const queryClient = useQueryClient();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: '', sortOrder: 0 });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: () => api.get('/categories/all').then((r) => r.data),
  });

  const saveMutation = useMutation({
    mutationFn: () => {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('sortOrder', form.sortOrder);
      if (imageFile) fd.append('image', imageFile);
      return modal === 'create'
        ? api.post('/categories', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        : api.put(`/categories/${modal.id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    },
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] }); 
      toast.success('✅ Category saved successfully!'); 
      setModal(null); 
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to save category'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/categories/${id}`),
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] }); 
      toast.success('🗑️ Category deleted successfully'); 
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Cannot delete category with items'),
  });

  const open = (cat = null) => {
    setForm(cat ? { name: cat.name, sortOrder: cat.sortOrder } : { name: '', sortOrder: 0 });
    setImageFile(null);
    setImagePreview(cat?.image || null);
    setModal(cat || 'create');
  };

  const closeModal = () => {
    setModal(null);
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

  const filteredCategories = categories.filter(cat => {
    const matchesSearch = cat.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && cat.isActive) ||
      (statusFilter === 'inactive' && !cat.isActive);
    return matchesSearch && matchesStatus;
  });

  const totalItems = filteredCategories.reduce((sum, cat) => sum + (cat._count?.menuItems || 0), 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f5f0] to-[#e8f0e8] p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-3xl shadow-2xl shadow-[#006633]/10 border border-[#006633]/20 p-6 animate-fadeInUp">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-2xl flex items-center justify-center shadow-lg shadow-[#006633]/20">
                <FolderTree className="text-white" size={28} />
              </div>
              <div>
                <h1 className="text-3xl font-extrabold text-gray-800 flex items-center gap-2">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#006633] to-[#004d26]">Menu</span> Categories
                </h1>
                <p className="text-gray-500 text-sm flex items-center gap-2">
                  <Leaf size={14} className="text-[#006633]" />
                  Manage your restaurant categories
                </p>
              </div>
            </div>
            <button 
              onClick={() => open()} 
              className="group relative bg-[#006633] text-white font-bold px-6 py-3 rounded-2xl flex items-center gap-2 shadow-lg shadow-[#006633]/20 hover:shadow-[#006633]/30 transition-all duration-300 hover:scale-105"
            >
              <Plus size={18} className="group-hover:rotate-90 transition-transform duration-300" />
              <span>Add Category</span>
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-ping"></span>
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-fadeInUp animation-delay-100">
          {[
            { label: 'Total Categories', value: categories.length, icon: <FolderTree size={18} />, color: 'from-[#006633] to-[#004d26]' },
            { label: 'Active', value: categories.filter(c => c.isActive).length, icon: <CheckCircle size={18} />, color: 'from-green-500 to-emerald-500' },
            { label: 'Inactive', value: categories.filter(c => !c.isActive).length, icon: <AlertCircle size={18} />, color: 'from-gray-500 to-gray-600' },
            { label: 'Total Items', value: totalItems, icon: <Grid3X3 size={18} />, color: 'from-blue-500 to-indigo-500' },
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
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#006633]" size={18} />
              <input
                type="text"
                placeholder="Search categories..."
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
            <div className="flex gap-2">
              {['all', 'active', 'inactive'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setStatusFilter(filter)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    statusFilter === filter
                      ? 'bg-[#006633] text-white shadow-lg shadow-[#006633]/20'
                      : 'bg-[#f8faf8] text-gray-600 border-2 border-[#006633]/20 hover:border-[#006633]'
                  }`}
                >
                  {filter.charAt(0).toUpperCase() + filter.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Categories Table */}
        {isLoading ? (
          <div className="bg-white rounded-3xl p-12 shadow-xl shadow-[#006633]/10 border border-[#006633]/20 flex items-center justify-center">
            <LoadingSpinner className="py-20" size="lg" />
          </div>
        ) : (
          <div className="bg-white rounded-3xl shadow-xl shadow-[#006633]/10 border border-[#006633]/20 overflow-hidden animate-fadeInUp animation-delay-300">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-[#f0f5f0] to-[#e8f0e8] border-b-2 border-[#006633]/10">
                    <th className="px-6 py-4 text-left text-xs font-semibold text-[#006633] uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <FolderTree size={14} />
                        Category
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-[#006633] uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <SortAsc size={14} />
                        Sort Order
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-[#006633] uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <Grid3X3 size={14} />
                        Items
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-[#006633] uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <CheckCircle size={14} />
                        Status
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-[#006633] uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#006633]/5">
                  {filteredCategories.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <span className="text-6xl">🌿</span>
                          <p className="text-gray-500 font-medium">No categories found</p>
                          <p className="text-sm text-gray-400">Try adjusting your search or add a new category</p>
                          <button 
                            onClick={() => open()} 
                            className="mt-2 px-6 py-2 bg-[#006633] text-white rounded-xl hover:bg-[#004d26] transition-colors"
                          >
                            <Plus size={16} className="inline mr-1" /> Add Category
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredCategories.map((cat, index) => (
                      <tr 
                        key={cat.id} 
                        className="hover:bg-[#f8faf8] transition-all duration-200 group"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            {cat.image ? (
                              <img src={cat.image} alt={cat.name} className="w-10 h-10 rounded-xl object-cover border border-[#006633]/10" />
                            ) : (
                              <div className="w-10 h-10 bg-gradient-to-br from-[#006633]/10 to-[#004d26]/10 rounded-xl flex items-center justify-center text-lg">
                                📁
                              </div>
                            )}
                            <span className="font-semibold text-gray-800">{cat.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center justify-center w-10 h-8 bg-[#f0f5f0] text-[#006633] rounded-lg text-sm font-bold border border-[#006633]/10">
                            #{cat.sortOrder}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="w-8 h-8 bg-[#006633]/10 rounded-full flex items-center justify-center text-[#006633] font-bold text-sm">
                              {cat._count?.menuItems || 0}
                            </span>
                            <span className="text-sm text-gray-500">items</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${cat.isActive ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              cat.isActive 
                                ? 'bg-green-100 text-green-700' 
                                : 'bg-gray-100 text-gray-500'
                            }`}>
                              {cat.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1">
                            <button 
                              onClick={() => open(cat)} 
                              className="p-2 rounded-xl hover:bg-[#f0f5f0] transition-all duration-200 group-hover:scale-105"
                              title="Edit"
                            >
                              <Pencil size={16} className="text-[#006633]" />
                            </button>
                            <button 
                              onClick={() => { 
                                if (confirm(`Delete "${cat.name}" category? This will also delete all items in this category.`)) 
                                  deleteMutation.mutate(cat.id); 
                              }} 
                              className="p-2 rounded-xl hover:bg-red-50 transition-all duration-200 group-hover:scale-105"
                              title="Delete"
                            >
                              <Trash2 size={16} className="text-red-400 hover:text-red-600" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {/* Table Footer */}
            <div className="px-6 py-4 bg-[#f0f5f0] border-t border-[#006633]/10 flex justify-between items-center">
              <span className="text-sm text-gray-500">
                Showing {filteredCategories.length} of {categories.length} categories
              </span>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <Leaf size={12} className="text-[#006633]" />
                <span>Green House Burger</span>
              </div>
            </div>
          </div>
        )}

        {/* Modal */}
        {modal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl border border-[#006633]/20 animate-scaleIn">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-2xl flex items-center justify-center shadow-lg shadow-[#006633]/20">
                  {modal === 'create' ? (
                    <Plus className="text-white" size={22} />
                  ) : (
                    <Pencil className="text-white" size={22} />
                  )}
                </div>
                <h2 className="text-2xl font-extrabold text-gray-800">
                  {modal === 'create' ? 'New Category' : `Edit ${modal.name}`}
                </h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1.5">
                    Category Name <span className="text-red-500">*</span>
                  </label>
                  <input 
                    className="w-full px-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
                    placeholder="e.g., Burgers, Pizza, Drinks..." 
                    value={form.name} 
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} 
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1.5">
                    <SortAsc size={14} className="inline mr-1" /> Sort Order
                  </label>
                  <input 
                    className="w-full px-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] transition-all duration-200 outline-none text-gray-700"
                    type="number" 
                    placeholder="0" 
                    value={form.sortOrder} 
                    onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))} 
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1.5">
                    <Image size={14} className="inline mr-1" /> Category Image
                  </label>
                  <div className="relative">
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
                  </div>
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
                  disabled={saveMutation.isPending || !form.name} 
                  className={`flex-1 px-6 py-3 bg-[#006633] text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-[#006633]/20 ${
                    saveMutation.isPending || !form.name 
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
                    'Save Category'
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
        tr {
          animation: fadeInUp 0.3s ease-out forwards;
          opacity: 0;
        }
      `}</style>
    </div>
  );
}