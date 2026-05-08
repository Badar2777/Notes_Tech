import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  BookOpen, Download, Eye, FileText, Filter,
  CheckCircle, Clock, XCircle, ExternalLink
} from 'lucide-react';
import api from '../../utils/api';

const CATEGORIES = ['All', 'HTML', 'CSS', 'JS', 'Python', 'GIT', 'GITHUB'];
const TYPES = ['All', 'note', 'cheatsheet'];

const statusConfig = {
  null: { label: 'Request Download', icon: Download, cls: 'btn-primary text-xs px-3 py-1.5' },
  pending: { label: 'Pending Approval', icon: Clock, cls: 'badge badge-pending cursor-default' },
  approved: { label: 'Download', icon: Download, cls: 'btn-success text-xs px-3 py-1.5' },
  denied: { label: 'Request Denied', icon: XCircle, cls: 'badge badge-denied cursor-default' },
};

export default function Notes() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [type, setType] = useState(searchParams.get('type') || 'All');
  const [viewingNote, setViewingNote] = useState(null);
  const [requesting, setRequesting] = useState({});

  useEffect(() => {
    fetchNotes();
  }, [category, type]);

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const params = {};
      if (category !== 'All') params.category = category;
      if (type !== 'All') params.type = type;
      const { data } = await api.get('/notes', { params });
      setNotes(data.notes);
    } catch {
      toast.error('Failed to load notes.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestDownload = async (note) => {
    setRequesting(r => ({ ...r, [note._id]: true }));
    try {
      await api.post(`/notes/${note._id}/request-download`);
      toast.success('Download request submitted!');
      setNotes(prev => prev.map(n =>
        n._id === note._id ? { ...n, downloadStatus: 'pending' } : n
      ));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Request failed.');
    } finally {
      setRequesting(r => ({ ...r, [note._id]: false }));
    }
  };

  const handleDownload = async (note) => {
    try {
      const res = await api.get(`/notes/${note._id}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = note.fileName;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error('Download failed. Access may have been revoked.');
    }
  };

  const handleView = (note) => setViewingNote(note);

  const formatSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="section-title">Notes & Cheatsheets</h1>
      <p className="section-sub">Browse available resources by category</p>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="flex items-center gap-2 bg-dark-800 border border-white/10 rounded-xl p-1">
          {CATEGORIES.map(c => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                category === c ? 'bg-primary-500 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 bg-dark-800 border border-white/10 rounded-xl p-1">
          {TYPES.map(t => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all duration-200 ${
                type === t ? 'bg-violet-500 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Notes grid */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : notes.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No notes found for the selected filters.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {notes.map(note => {
            const status = note.downloadStatus;
            const cfg = statusConfig[status] || statusConfig[null];
            const Icon = cfg.icon;
            return (
              <div key={note._id} className="card hover:border-white/15 transition-all duration-200 animate-fade-in">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`badge ${note.type === 'cheatsheet' ? 'bg-violet-500/20 text-violet-400 border-violet-500/30' : 'bg-primary-500/20 text-primary-400 border-primary-500/30'} capitalize`}>
                      {note.type}
                    </span>
                    <span className="badge bg-dark-600 text-gray-400 border-white/10">{note.category}</span>
                  </div>
                  {note.fileSize && <span className="text-xs text-gray-600">{formatSize(note.fileSize)}</span>}
                </div>

                <h3 className="font-semibold text-white mb-1">{note.title}</h3>
                <p className="text-gray-500 text-sm mb-4 line-clamp-2">{note.description}</p>

                <div className="flex items-center gap-2 flex-wrap">
                  {note.type === 'cheatsheet' && (
                    <button
                      onClick={() => handleView(note)}
                      className="flex items-center gap-1.5 text-xs bg-dark-600 border border-white/10 text-gray-300 px-3 py-1.5 rounded-lg hover:bg-dark-500 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                  )}

                  {status === 'approved' ? (
                    <button onClick={() => handleDownload(note)} className="flex items-center gap-1.5 btn-success text-xs px-3 py-1.5">
                      <Download className="w-3.5 h-3.5" /> Download
                    </button>
                  ) : status === 'pending' ? (
                    <span className="badge-pending flex items-center gap-1.5">
                      <Clock className="w-3 h-3" /> Pending Approval
                    </span>
                  ) : status === 'denied' ? (
                    <span className="badge-denied flex items-center gap-1.5">
                      <XCircle className="w-3 h-3" /> Request Denied
                    </span>
                  ) : (
                    <button
                      onClick={() => handleRequestDownload(note)}
                      disabled={requesting[note._id]}
                      className="flex items-center gap-1.5 btn-primary text-xs px-3 py-1.5"
                    >
                      {requesting[note._id]
                        ? <div className="w-3 h-3 border border-white/40 border-t-white rounded-full animate-spin" />
                        : <Download className="w-3.5 h-3.5" />}
                      Request Download
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* View modal (cheatsheet inline) */}
      {viewingNote && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setViewingNote(null)}>
          <div className="bg-dark-800 border border-white/10 rounded-2xl w-full max-w-4xl h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <div>
                <h3 className="font-semibold text-white">{viewingNote.title}</h3>
                <p className="text-xs text-gray-500">{viewingNote.category} cheatsheet</p>
              </div>
              <button onClick={() => setViewingNote(null)} className="text-gray-500 hover:text-white transition-colors text-xl leading-none">✕</button>
            </div>
            <div className="flex-1 rounded-b-2xl overflow-hidden">
              <iframe
                src={`${import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api')}/notes/${viewingNote._id}/view`}
                className="w-full h-full"
                title={viewingNote.title}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
