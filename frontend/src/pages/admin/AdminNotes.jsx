import { useState, useEffect, useRef } from 'react';
import { toast } from 'react-hot-toast';
import { BookOpen, Upload, Trash2, RefreshCw, FileText, X } from 'lucide-react';
import api from '../../utils/api';

const CATEGORIES = ['HTML', 'CSS', 'JS', 'Python', 'GIT', 'GITHUB'];
const TYPES = ['note', 'cheatsheet'];

export default function AdminNotes() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState({});
  const [uploading, setUploading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const fileRef = useRef();
  const [form, setForm] = useState({ title: '', description: '', category: 'HTML', type: 'note' });
  const [file, setFile] = useState(null);

  useEffect(() => { fetchNotes(); }, []);

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/notes');
      setNotes(data.notes);
    } catch { toast.error('Failed to load notes.'); }
    finally { setLoading(false); }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return toast.error('Please select a file.');
    setUploading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      fd.append('file', file);
      const { data } = await api.post('/admin/notes', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setNotes(prev => [data.note, ...prev]);
      toast.success('Note uploaded!');
      setForm({ title: '', description: '', category: 'HTML', type: 'note' });
      setFile(null);
      if (fileRef.current) fileRef.current.value = '';
      setShowForm(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed.');
    } finally { setUploading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this note?')) return;
    setDeleting(d => ({ ...d, [id]: true }));
    try {
      await api.delete(`/admin/notes/${id}`);
      setNotes(prev => prev.filter(n => n._id !== id));
      toast.success('Note deleted.');
    } catch { toast.error('Delete failed.'); }
    finally { setDeleting(d => ({ ...d, [id]: false })); }
  };

  const formatSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-2">
        <h1 className="section-title mb-0">Manage Notes</h1>
        <div className="flex items-center gap-2">
          <button onClick={fetchNotes} className="p-2 rounded-lg hover:bg-white/5 text-gray-500 hover:text-gray-300">
            <RefreshCw className="w-4 h-4" />
          </button>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2 text-sm">
            {showForm ? <X className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
            {showForm ? 'Cancel' : 'Upload Note'}
          </button>
        </div>
      </div>
      <p className="section-sub">Upload and manage notes and cheatsheets</p>

      {/* Upload form */}
      {showForm && (
        <div className="card mb-6 animate-slide-up">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Upload className="w-4 h-4 text-primary-400" /> Upload New Note
          </h2>
          <form onSubmit={handleUpload} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Title</label>
                <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. CSS Flexbox Guide" className="input-field" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Category</label>
                  <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                    className="input-field">
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Type</label>
                  <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
                    className="input-field capitalize">
                    {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Description</label>
              <textarea rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Short description of this resource..." className="input-field resize-none" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">File (PDF, DOCX, PPTX, TXT, MD, ZIP — max 20MB)</label>
              <input ref={fileRef} type="file" accept=".pdf,.docx,.pptx,.txt,.md,.zip"
                onChange={e => setFile(e.target.files[0])}
                className="input-field file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-primary-500/20 file:text-primary-400 file:text-sm cursor-pointer" required />
              {file && <p className="text-xs text-gray-500 mt-1">{file.name} ({formatSize(file.size)})</p>}
            </div>
            <button type="submit" disabled={uploading} className="btn-primary flex items-center gap-2">
              {uploading ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <><Upload className="w-4 h-4" /> Upload</>}
            </button>
          </form>
        </div>
      )}

      {/* Notes list */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : notes.length === 0 ? (
        <div className="text-center py-16 text-gray-600">
          <BookOpen className="w-10 h-10 mx-auto mb-2 opacity-30" />
          <p>No notes uploaded yet.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {notes.map(note => (
            <div key={note._id} className="card hover:border-white/15 transition-all duration-200 animate-fade-in">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span className={`badge capitalize ${note.type === 'cheatsheet' ? 'bg-violet-500/20 text-violet-400 border-violet-500/30' : 'bg-primary-500/20 text-primary-400 border-primary-500/30'}`}>{note.type}</span>
                  <span className="badge bg-dark-600 text-gray-400 border-white/10">{note.category}</span>
                </div>
                <button onClick={() => handleDelete(note._id)} disabled={deleting[note._id]}
                  className="p-1.5 rounded-lg text-gray-600 hover:text-red-400 hover:bg-red-500/10 transition-colors flex-shrink-0">
                  {deleting[note._id] ? <div className="w-3.5 h-3.5 border border-red-400/40 border-t-red-400 rounded-full animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                </button>
              </div>
              <h3 className="font-semibold text-white mb-1">{note.title}</h3>
              <p className="text-gray-500 text-sm mb-3 line-clamp-2">{note.description}</p>
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <FileText className="w-3.5 h-3.5" />
                <span className="truncate">{note.fileName}</span>
                {note.fileSize && <span className="flex-shrink-0">· {formatSize(note.fileSize)}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
