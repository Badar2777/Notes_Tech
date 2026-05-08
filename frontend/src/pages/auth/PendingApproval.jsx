import { Link } from 'react-router-dom';
import { Clock, CheckCircle, Mail } from 'lucide-react';

export default function PendingApproval() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-lg text-center animate-slide-up">
        {/* Icon */}
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-500 to-orange-500 shadow-xl shadow-amber-500/30 mb-6">
          <Clock className="w-10 h-10 text-white" />
        </div>

        <h1 className="text-3xl font-bold text-white mb-3">Awaiting Admin Approval</h1>
        <p className="text-gray-400 leading-relaxed mb-8">
          Your email has been verified successfully! Your account is now in the review queue.
          An admin will approve your account shortly. You'll receive an email notification once approved.
        </p>

        {/* Steps */}
        <div className="card text-left mb-6">
          <h3 className="font-semibold text-white mb-4">Account Setup Progress</h3>
          <div className="space-y-3">
            {[
              { label: 'Account Created', done: true },
              { label: 'Email Verified', done: true },
              { label: 'Admin Approval', done: false, active: true },
              { label: 'Access Dashboard', done: false },
            ].map(({ label, done, active }) => (
              <div key={label} className="flex items-center gap-3">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                  done ? 'bg-emerald-500' : active ? 'bg-amber-500 animate-pulse-slow' : 'bg-dark-500 border border-white/10'
                }`}>
                  {done && <CheckCircle className="w-4 h-4 text-white" />}
                  {active && <div className="w-2 h-2 bg-white rounded-full" />}
                </div>
                <span className={`text-sm ${done ? 'text-emerald-400' : active ? 'text-amber-400 font-medium' : 'text-gray-600'}`}>
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 justify-center text-gray-500 text-sm mb-6">
          <Mail className="w-4 h-4" />
          <span>You'll receive an email when your account is approved</span>
        </div>

        <Link to="/login" className="btn-secondary inline-flex items-center gap-2">
          Back to Login
        </Link>
      </div>
    </div>
  );
}
