import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { HelpCircle, Send, MessageSquare, Clock, CheckCircle } from 'lucide-react';
import api from '../../utils/api';

export default function HelpDesk() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ topic: '', description: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { fetchRequests(); }, []);

  const fetchRequests = async () => {
    try {
      const { data } = await api.get('/help');
      setRequests(data.requests);
    } catch {
      toast.error('Failed to load help requests.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.topic.trim() || !form.description.trim())
      return toast.error('Please fill all fields.');
    setSubmitting(true);
    try {
      const { data } = await api.post('/help', form);
      toast.success('Help request submitted!');
      setRequests(prev => [data.request, ...prev]);
      setForm({ topic: '', description: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="section-title">Help Desk</h1>
      <p className="section-sub">Submit your questions and get answers from the admin</p>

      {/* Submit form */}
      <div className="card mb-8">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-xl bg-violet-500/20 flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-violet-400" />
          </div>
          <h2 className="font-semibold text-white">Submit a New Request</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Topic</label>
            <input
              id="help-topic"
              type="text"
              placeholder="e.g. CSS Flexbox, Git rebase..."
              value={form.topic}
              onChange={e => setForm({ ...form, topic: e.target.value })}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Description</label>
            <textarea
              id="help-description"
              rows={4}
              placeholder="Describe your question or issue in detail..."
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="input-field resize-none"
              required
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary flex items-center gap-2">
            {submitting
              ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              : <><Send className="w-4 h-4" /> Submit Request</>}
          </button>
        </form>
      </div>

      {/* Previous requests */}
      <h2 className="font-semibold text-white mb-4">Your Requests</h2>
      {loading ? (
        <div className="flex items-center justify-center h-32">
          <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : requests.length === 0 ? (
        <div className="text-center py-12 text-gray-600">
          <HelpCircle className="w-10 h-10 mx-auto mb-2 opacity-30" />
          <p>No help requests yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map(req => (
            <div key={req._id} className="card animate-fade-in">
              <div className="flex items-start justify-between gap-3 mb-3">
                <h3 className="font-semibold text-white">{req.topic}</h3>
                <span className={`badge flex-shrink-0 ${req.status === 'answered' ? 'badge-approved' : 'badge-open'}`}>
                  {req.status === 'answered' ? <CheckCircle className="w-3 h-3 mr-1" /> : <Clock className="w-3 h-3 mr-1" />}
                  {req.status}
                </span>
              </div>

              <p className="text-gray-400 text-sm mb-4">{req.description}</p>

              {req.status === 'answered' && req.adminResponse && (
                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
                  <p className="text-xs font-semibold text-emerald-400 mb-2 flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5" /> Admin Response
                  </p>
                  <p className="text-gray-300 text-sm">{req.adminResponse}</p>
                  {req.respondedAt && (
                    <p className="text-xs text-gray-600 mt-2">
                      {new Date(req.respondedAt).toLocaleString()}
                    </p>
                  )}
                </div>
              )}

              <p className="text-xs text-gray-600 mt-3">
                Submitted {new Date(req.createdAt).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
