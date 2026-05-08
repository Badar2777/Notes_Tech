import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { FileDown, Check, X, RefreshCw } from 'lucide-react';
import api from '../../utils/api';

export default function AdminDownloads() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState({});
  const [filter, setFilter] = useState('all');

  useEffect(() => { fetchRequests(); }, []);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/download-requests');
      setRequests(data.requests);
    } catch { toast.error('Failed to load requests.'); }
    finally { setLoading(false); }
  };

  const updateRequest = async (id, status) => {
    setUpdating(u => ({ ...u, [id]: true }));
    try {
      await api.patch(`/admin/download-requests/${id}`, { status });
      setRequests(prev => prev.map(r => r._id === id ? { ...r, status } : r));
      toast.success(`Request ${status}.`);
    } catch { toast.error('Update failed.'); }
    finally { setUpdating(u => ({ ...u, [id]: false })); }
  };

  const filtered = requests.filter(r => filter === 'all' || r.status === filter);

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-2">
        <h1 className="section-title mb-0">Download Requests</h1>
        <button onClick={fetchRequests} className="p-2 rounded-lg hover:bg-white/5 text-gray-500 hover:text-gray-300">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
      <p className="section-sub">Approve or deny user file download access</p>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 bg-dark-800 border border-white/10 rounded-xl p-1 w-fit">
        {['all', 'pending', 'approved', 'denied'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
              filter === f ? 'bg-primary-500 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-600">
          <FileDown className="w-10 h-10 mx-auto mb-2 opacity-30" />
          <p>No download requests found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(req => (
            <div key={req._id} className="card flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`badge ${
                    req.status === 'pending' ? 'badge-pending' :
                    req.status === 'approved' ? 'badge-approved' : 'badge-denied'
                  }`}>{req.status}</span>
                  <span className="badge bg-dark-600 border-white/10 text-gray-400">{req.category}</span>
                </div>
                <p className="font-medium text-white truncate">{req.fileName}</p>
                <p className="text-sm text-gray-500 mt-0.5">
                  {req.user?.name} · <span className="font-mono">{req.user?.registrationNumber}</span>
                </p>
                <p className="text-xs text-gray-600 mt-1">{new Date(req.createdAt).toLocaleString()}</p>
              </div>

              {req.status === 'pending' && (
                <div className="flex gap-2 flex-shrink-0">
                  <button
                    onClick={() => updateRequest(req._id, 'approved')}
                    disabled={updating[req._id]}
                    className="btn-success flex items-center gap-1.5 text-xs"
                  >
                    {updating[req._id] ? <div className="w-3 h-3 border border-emerald-400/40 border-t-emerald-400 rounded-full animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                    Approve
                  </button>
                  <button
                    onClick={() => updateRequest(req._id, 'denied')}
                    disabled={updating[req._id]}
                    className="btn-danger flex items-center gap-1.5 text-xs"
                  >
                    <X className="w-3.5 h-3.5" /> Deny
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
