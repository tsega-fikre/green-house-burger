import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import {
  Plus, Pencil, Trash2, UserCheck, UserX, Users, Leaf,
  Mail, Phone, Lock, User, Shield
} from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import api from '../../lib/api.js';

const EMPTY = { name: '', email: '', phone: '', password: '', role: 'WAITER' };

const ROLE_COLORS = {
  WAITER: 'bg-blue-100 text-blue-700',
  KITCHEN: 'bg-orange-100 text-orange-700',
  DRIVER: 'bg-purple-100 text-purple-700',
  ADMIN: 'bg-red-100 text-red-700',
};

export default function AdminStaff() {
  const queryClient = useQueryClient();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [roleFilter, setRoleFilter] = useState('');

  const { data: staff = [], isLoading } = useQuery({
    queryKey: ['admin-staff', roleFilter],
    queryFn: () =>
      api.get(`/admin/staff${roleFilter ? `?role=${roleFilter}` : ''}`).then((r) => r.data),
  });

  const saveMutation = useMutation({
    mutationFn: () =>
      modal === 'create'
        ? api.post('/admin/staff', form)
        : api.put(`/admin/staff/${modal.id}`, form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-staff'] });
      toast.success('Saved!');
      setModal(null);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/staff/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-staff'] });
      toast.success('Deleted');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed'),
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, isActive }) => api.put(`/admin/staff/${id}`, { isActive: !isActive }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-staff'] }),
  });

  const open = (member = null) => {
    setForm(
      member
        ? { name: member.name, email: member.email, phone: member.phone || '', password: '', role: member.role }
        : EMPTY
    );
    setModal(member || 'create');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f5f0] to-[#e8f0e8] p-4 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">

        {/* Header */}
        <div className="bg-white rounded-3xl shadow-2xl shadow-[#006633]/10 border border-[#006633]/20 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-2xl flex items-center justify-center shadow-lg shadow-[#006633]/20">
                <Users className="text-white" size={26} />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-gray-800">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#006633] to-[#004d26]">Staff</span>{' '}
                  Management
                </h1>
                <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                  <Leaf size={13} className="text-[#006633]" />
                  Manage your restaurant team
                </p>
              </div>
            </div>
            <button
              onClick={() => open()}
              className="w-full sm:w-auto bg-[#006633] text-white font-bold px-6 py-3 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-[#006633]/20 hover:scale-105 transition-all"
            >
              <Plus size={18} />
              Add Staff
            </button>
          </div>
        </div>

        {/* Role Filter */}
        <div className="bg-white rounded-2xl p-4 border border-[#006633]/10 shadow-sm flex gap-2 flex-wrap">
          {['', 'WAITER', 'KITCHEN', 'DRIVER', 'ADMIN'].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                roleFilter === r
                  ? 'bg-[#006633] text-white shadow-md shadow-[#006633]/20'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {r || 'All'}
            </button>
          ))}
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="bg-white rounded-3xl p-12 shadow-xl border border-[#006633]/20 flex items-center justify-center">
            <LoadingSpinner size="lg" />
          </div>
        ) : staff.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center shadow-xl border border-[#006633]/20">
            <div className="text-5xl mb-3">👥</div>
            <h3 className="text-lg font-bold text-gray-700">No staff found</h3>
            <p className="text-gray-400 text-sm mt-1">Add a staff member to get started</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-lg border border-[#006633]/10 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#f0f5f0] text-gray-600 text-xs uppercase">
                  <tr>
                    {['Name', 'Email', 'Phone', 'Role', 'Status', 'Actions'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#006633]/5">
                  {staff.map((member) => (
                    <tr key={member.id} className="hover:bg-[#f8faf8] transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900">{member.name}</td>
                      <td className="px-4 py-3 text-gray-500">{member.email}</td>
                      <td className="px-4 py-3 text-gray-500">{member.phone || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${ROLE_COLORS[member.role]}`}>
                          {member.role}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          member.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                        }`}>
                          {member.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <button
                            onClick={() => open(member)}
                            className="p-1.5 hover:bg-[#f0f5f0] rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Pencil size={14} className="text-[#006633]" />
                          </button>
                          <button
                            onClick={() => toggleActiveMutation.mutate({ id: member.id, isActive: member.isActive })}
                            className="p-1.5 hover:bg-[#f0f5f0] rounded-lg transition-colors"
                            title={member.isActive ? 'Deactivate' : 'Activate'}
                          >
                            {member.isActive
                              ? <UserX size={14} className="text-red-500" />
                              : <UserCheck size={14} className="text-green-600" />}
                          </button>
                          <button
                            onClick={() => {
                              if (confirm('Delete this staff member?')) deleteMutation.mutate(member.id);
                            }}
                            className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={14} className="text-red-500" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm p-8 shadow-2xl border border-[#006633]/20">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-2xl flex items-center justify-center shadow-lg shadow-[#006633]/20">
                <Shield className="text-white" size={20} />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-gray-800">
                  {modal === 'create' ? 'Add Staff' : 'Edit Staff'}
                </h2>
                <p className="text-xs text-gray-400">
                  {modal === 'create' ? 'Create a new team member account' : 'Update staff information'}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#006633]/40" />
                <input
                  className="w-full pl-9 pr-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] outline-none text-gray-700"
                  placeholder="Full name *"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#006633]/40" />
                <input
                  className="w-full pl-9 pr-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] outline-none text-gray-700 disabled:opacity-60"
                  type="email"
                  placeholder="Email *"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  disabled={modal !== 'create'}
                />
              </div>
              <div className="relative">
                <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#006633]/40" />
                <input
                  className="w-full pl-9 pr-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] outline-none text-gray-700"
                  placeholder="Phone"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                />
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#006633]/40" />
                <input
                  className="w-full pl-9 pr-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] outline-none text-gray-700"
                  type="password"
                  placeholder={modal === 'create' ? 'Password *' : 'New password (leave blank to keep)'}
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                />
              </div>
              <select
                className="w-full px-4 py-3 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:ring-4 focus:ring-[#006633]/20 focus:border-[#006633] outline-none text-gray-700"
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
              >
                {['WAITER', 'KITCHEN', 'DRIVER', 'ADMIN'].map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setModal(null)}
                className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => saveMutation.mutate()}
                disabled={saveMutation.isPending || !form.name || !form.email || (modal === 'create' && !form.password)}
                className="flex-1 px-6 py-3 bg-[#006633] text-white font-bold rounded-xl transition-all shadow-lg shadow-[#006633]/20 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
              >
                {saveMutation.isPending ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Saving...
                  </span>
                ) : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
