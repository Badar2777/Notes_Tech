import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { BookOpen, HelpCircle, Code, FileCode, GitBranch, GitFork, Globe, Braces } from 'lucide-react';

const categories = [
  { name: 'HTML', icon: Globe, color: 'from-orange-500 to-red-500', desc: 'Structure & semantics' },
  { name: 'CSS', icon: FileCode, color: 'from-blue-500 to-cyan-500', desc: 'Styling & layouts' },
  { name: 'JS', icon: Braces, color: 'from-yellow-500 to-amber-500', desc: 'JavaScript fundamentals' },
  { name: 'Python', icon: Code, color: 'from-green-500 to-emerald-500', desc: 'Python programming' },
  { name: 'GIT', icon: GitBranch, color: 'from-rose-500 to-pink-500', desc: 'Version control' },
  { name: 'GITHUB', icon: GitFork, color: 'from-gray-500 to-slate-500', desc: 'Collaboration & repos' },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="max-w-5xl mx-auto">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-500/20 to-violet-500/20 border border-primary-500/20 p-6 sm:p-8 mb-8">
        <div className="absolute -top-10 -right-10 w-48 h-48 bg-primary-500/20 rounded-full blur-2xl" />
        <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-violet-500/15 rounded-full blur-2xl" />
        <div className="relative">
          <p className="text-primary-400 font-medium text-sm mb-1">Welcome back 👋</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">{user?.name}</h1>
          <p className="text-gray-400">Reg No: <span className="text-gray-300 font-medium">{user?.registrationNumber}</span></p>
          <div className="flex flex-wrap gap-3 mt-4">
            <Link to="/dashboard/notes" className="btn-primary text-sm px-4 py-2">
              Browse Notes
            </Link>
            <Link to="/dashboard/helpdesk" className="btn-secondary text-sm px-4 py-2">
              Get Help
            </Link>
          </div>
        </div>
      </div>

      {/* Categories */}
      <h2 className="section-title">Learning Categories</h2>
      <p className="section-sub">Explore notes and cheatsheets by topic</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
        {categories.map(({ name, icon: Icon, color, desc }) => (
          <Link
            key={name}
            to={`/dashboard/notes?category=${name}`}
            className="card group hover:border-white/20 hover:scale-[1.02] transition-all duration-200 cursor-pointer"
          >
            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-200`}>
              <Icon className="w-5 h-5 text-white" />
            </div>
            <p className="font-semibold text-white text-sm">{name}</p>
            <p className="text-gray-500 text-xs mt-0.5">{desc}</p>
          </Link>
        ))}
      </div>

      {/* Quick links */}
      <div className="grid sm:grid-cols-2 gap-4">
        <Link to="/dashboard/notes?type=cheatsheet" className="card group hover:border-primary-500/30 transition-all duration-200">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary-500/20 flex items-center justify-center group-hover:bg-primary-500/30 transition-colors">
              <BookOpen className="w-6 h-6 text-primary-400" />
            </div>
            <div>
              <p className="font-semibold text-white">Cheatsheets</p>
              <p className="text-gray-500 text-sm">View inline in browser</p>
            </div>
          </div>
        </Link>
        <Link to="/dashboard/helpdesk" className="card group hover:border-violet-500/30 transition-all duration-200">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-violet-500/20 flex items-center justify-center group-hover:bg-violet-500/30 transition-colors">
              <HelpCircle className="w-6 h-6 text-violet-400" />
            </div>
            <div>
              <p className="font-semibold text-white">Help Desk</p>
              <p className="text-gray-500 text-sm">Ask the admin anything</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
