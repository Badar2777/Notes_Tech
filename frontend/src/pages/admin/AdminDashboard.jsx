import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { Users, FileDown, MessageSquare, BookOpen, TrendingUp, Clock } from 'lucide-react';
import api from '../../utils/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats')
      .then(({ data }) => setStats(data))
      .catch(() => toast.error('Failed to load stats.'))
      .finally(() => setLoading(false));
  }, []);

  const cards = stats ? [
    { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'from-primary-500 to-violet-500' },
    { label: 'Pending Approval', value: stats.pendingUsers, icon: Clock, color: 'from-amber-500 to-orange-500' },
    { label: 'Approved Users', value: stats.approvedUsers, icon: TrendingUp, color: 'from-emerald-500 to-green-500' },
    { label: 'Total Notes', value: stats.totalNotes, icon: BookOpen, color: 'from-blue-500 to-cyan-500' },
    { label: 'Open Help Requests', value: stats.openHelp, icon: MessageSquare, color: 'from-rose-500 to-pink-500' },
    { label: 'Pending Downloads', value: stats.pendingDownloads, icon: FileDown, color: 'from-violet-500 to-purple-500' },
  ] : [];

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="section-title">Admin Dashboard</h1>
      <p className="section-sub">Overview of portal activity</p>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {cards.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="card animate-fade-in">
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-3 shadow-lg`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <p className="text-3xl font-bold text-white">{value}</p>
              <p className="text-gray-500 text-sm mt-1">{label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="card mt-8">
        <h2 className="font-semibold text-white mb-3">Quick Actions</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { href: '/admin/users', label: 'Review Pending Users', color: 'border-amber-500/30 hover:bg-amber-500/10 text-amber-400' },
            { href: '/admin/downloads', label: 'Approve Downloads', color: 'border-violet-500/30 hover:bg-violet-500/10 text-violet-400' },
            { href: '/admin/help', label: 'Answer Help Requests', color: 'border-blue-500/30 hover:bg-blue-500/10 text-blue-400' },
          ].map(({ href, label, color }) => (
            <a key={href} href={href} className={`border rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 text-center ${color}`}>
              {label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
