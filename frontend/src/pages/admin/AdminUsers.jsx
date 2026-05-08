import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { Users, Check, Ban, Search } from 'lucide-react';
import api from '../../utils/api';

const statusBadge = {
  unverified: 'badge-unverified',
  pending: 'badge-pending',
  approved: 'badge-approved',
  suspended: 'badge-suspended',
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [updating, setUpdating] = useState({});

  useEffect(() => {
    api.get('/admin/users')
      .then(({ data }) => setUsers(data.users))
      .catch(() => toast.error('Failed to load users.'))
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (userId, status) => {
    setUpdating(u => ({ ...u, [userId]: true }));
    try {
      const { data } = await api.patch(`/admin/users/${userId}/status`, { status });
      setUsers(prev => prev.map(u => u._id === userId ? data.user : u));
      toast.success(`User ${status}.`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed.');
    } finally {
      setUpdating(u => ({ ...u, [userId]: false }));
    }
  };

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.registrationNumber.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="section-title">User Management</h1>
      <p className="section-sub">Approve, suspend or review registered users</p>

      {/* Search */}
      <div className="relative mb-6 max-w-sm">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          placeholder="Search by name, email, reg number..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="input-field pl-10"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-600">
          <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
          <p>No users found.</p>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/8">
                  <th className="text-left px-5 py-3.5 table-head">Name</th>
                  <th className="text-left px-5 py-3.5 table-head hidden sm:table-cell">Reg. Number</th>
                  <th className="text-left px-5 py-3.5 table-head hidden md:table-cell">Email</th>
                  <th className="text-left px-5 py-3.5 table-head">Status</th>
                  <th className="text-left px-5 py-3.5 table-head">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map(user => (
                  <tr key={user._id} className="hover:bg-white/3 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-violet-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-gray-200 text-sm font-medium">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 hidden sm:table-cell">
                      <span className="text-gray-400 text-sm font-mono">{user.registrationNumber}</span>
                    </td>
                    <td className="px-5 py-4 hidden md:table-cell">
                      <span className="text-gray-500 text-sm">{user.email}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`badge ${statusBadge[user.status] || 'badge-pending'}`}>{user.status}</span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        {user.status !== 'approved' && (
                          <button
                            onClick={() => updateStatus(user._id, 'approved')}
                            disabled={updating[user._id]}
                            className="btn-success flex items-center gap-1.5 text-xs"
                          >
                            {updating[user._id] ? <div className="w-3 h-3 border border-emerald-400/40 border-t-emerald-400 rounded-full animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                            Approve
                          </button>
                        )}
                        {user.status !== 'suspended' && (
                          <button
                            onClick={() => updateStatus(user._id, 'suspended')}
                            disabled={updating[user._id]}
                            className="btn-danger flex items-center gap-1.5 text-xs"
                          >
                            <Ban className="w-3.5 h-3.5" /> Suspend
                          </button>
                        )}
                        {user.status === 'suspended' && (
                          <button
                            onClick={() => updateStatus(user._id, 'approved')}
                            disabled={updating[user._id]}
                            className="btn-success flex items-center gap-1.5 text-xs"
                          >
                            <Check className="w-3.5 h-3.5" /> Reinstate
                          </button>
                        )}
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
  );
}
