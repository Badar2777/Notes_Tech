import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Auth pages
import SignUp from './pages/auth/SignUp';
import VerifyOTP from './pages/auth/VerifyOTP';
import Login from './pages/auth/Login';
import PendingApproval from './pages/auth/PendingApproval';

// User dashboard
import DashboardLayout from './layouts/DashboardLayout';
import Home from './pages/dashboard/Home';
import Notes from './pages/dashboard/Notes';
import HelpDesk from './pages/dashboard/HelpDesk';

// Admin panel
import AdminLayout from './layouts/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminDownloads from './pages/admin/AdminDownloads';
import AdminHelp from './pages/admin/AdminHelp';
import AdminNotes from './pages/admin/AdminNotes';

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center min-h-screen"><div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  if (!adminOnly && user.role === 'admin') return <Navigate to="/admin" replace />;
  return children;
}

function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Auth */}
      <Route path="/signup" element={<GuestRoute><SignUp /></GuestRoute>} />
      <Route path="/verify-otp" element={<GuestRoute><VerifyOTP /></GuestRoute>} />
      <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
      <Route path="/pending" element={<PendingApproval />} />

      {/* User Dashboard */}
      <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route index element={<Home />} />
        <Route path="notes" element={<Notes />} />
        <Route path="helpdesk" element={<HelpDesk />} />
      </Route>

      {/* Admin Panel */}
      <Route path="/admin" element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="notes" element={<AdminNotes />} />
        <Route path="downloads" element={<AdminDownloads />} />
        <Route path="help" element={<AdminHelp />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: '#1e1e3f', color: '#e2e8f0', border: '1px solid rgba(255,255,255,0.1)' },
            success: { iconTheme: { primary: '#10b981', secondary: '#1e1e3f' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#1e1e3f' } },
          }}
        />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
