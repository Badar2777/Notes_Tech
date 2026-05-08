import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { MessageSquare, Send, ChevronDown, ChevronUp, RefreshCw } from 'lucide-react';
import api from '../../utils/api';

export default function AdminHelp() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState({});
  const [responses, setResponses] = useState({});
  const [sending, setSending] = useState({});
  const [filter, setFilter] = useState('open');

  useEffect(() => { fetchRequests(); }, []);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/help-requests');
      setRequests(data.requests);
    } catch { toast.error('Failed to load help requests.'); }
    finally { setLoading(false); }
  };

  const sendResponse = async (id) => {
    const text = responses[id]?.trim();
    if (!text) return toast.error('Response cannot be empty.');
    setSending(s => ({ ...s, [id]: true }));
    try {
      const { data } = await api.patch(`/admin/help-requests/${id}/respond`, { adminResponse: text });
      setRequests(prev => prev.map(r => r._id === id ? data.helpReq : r));
      setResponses(r => ({ ...r, [id]: '' }));
      setExpanded(e => ({ ...e, [id]: false }));
      toast.success('Response sent!');
    } catch { toast.error('Failed to send response.'); }
    finally { setSending(s => ({ ...s, [id]: false })); }
  };

  const filtered = requests.filter(r => filter === 'all' || r.status === filter);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-2">
        <h1 className="section-title mb-0">Help Requests</h1>
        <button onClick={fetchRequests} className="p-2 rounded-lg hover:bg-white/5 text-gray-500 hover:text-gray-300">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
      <p className="section-sub">View and respond to user questions</p>

      <div className="flex gap-2 mb-6 bg-dark-800 border border-white/10 rounded-xl p-1 w-fit">
        {['all', 'open', 'answered'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${filter === f ? 'bg-primary-500 text-white' : 'text-gray-400 hover:text-white'}`}>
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
          <MessageSquare className="w-10 h-10 mx-auto mb-2 opacity-30" />
          <p>No help requests found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(req => {
            const isOpen = expanded[req._id];
            return (
              <div key={req._id} className="card animate-fade-in">
                <div className="flex items-start justify-between gap-3 cursor-pointer"
                  onClick={() => setExpanded(e => ({ ...e, [req._id]: !e[req._id] }))}>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`badge ${req.status === 'answered' ? 'badge-answered' : 'badge-open'}`}>{req.status}</span>
                    </div>
                    <p className="font-semibold text-white">{req.topic}</p>
                    <p className="text-sm text-gray-500 mt-0.5">{req.user?.name} · <span className="font-mono text-xs">{req.user?.registrationNumber}</span></p>
                  </div>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-gray-500 flex-shrink-0 mt-1" /> : <ChevronDown className="w-4 h-4 text-gray-500 flex-shrink-0 mt-1" />}
                </div>

                {isOpen && (
                  <div className="mt-4 space-y-4 animate-fade-in">
                    <div className="bg-dark-700/60 rounded-xl p-4">
                      <p className="text-xs text-gray-500 mb-2">User's Question</p>
                      <p className="text-gray-300 text-sm">{req.description}</p>
                    </div>
                    {req.adminResponse && (
                      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
                        <p className="text-xs text-emerald-400 mb-2">Your Previous Response</p>
                        <p className="text-gray-300 text-sm">{req.adminResponse}</p>
                      </div>
                    )}
                    {req.status !== 'answered' && (
                      <div>
                        <textarea rows={3} value={responses[req._id] || ''}
                          onChange={e => setResponses(r => ({ ...r, [req._id]: e.target.value }))}
                          placeholder="Type your answer here..." className="input-field resize-none mb-3" />
                        <button onClick={() => sendResponse(req._id)} disabled={sending[req._id]} className="btn-primary flex items-center gap-2 text-sm">
                          {sending[req._id] ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <><Send className="w-4 h-4" /> Send Response</>}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
