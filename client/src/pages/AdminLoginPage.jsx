import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, User, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminLoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(username, password);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid admin name or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[78vh] flex items-center justify-center px-4 py-16 bg-ivory-100/70">
      <div className="w-full max-w-md rounded-3xl bg-white border border-gold-300 shadow-boutique overflow-hidden">
        <div className="bg-emerald-950 px-8 py-7 text-center text-ivory-50 space-y-2">
          <div className="w-16 h-16 mx-auto p-0.5 rounded-full gold-shimmer-border">
            <img src="/logo.jpg" alt="Logo" className="w-full h-full rounded-full object-cover" />
          </div>
          <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.26em] text-gold-300 font-semibold pt-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Boutique Staff Portal</span>
          </div>
          <h1 className="font-display text-3xl font-semibold">Admin Login</h1>
          <p className="text-xs text-ivory-200/80">
            Sign in with your admin name &amp; password to manage inventory and bookings.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700 mb-1.5">
              Admin Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-charcoal-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter admin name (e.g. admin)"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-ivory-300 text-sm focus:outline-none focus:border-emerald-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-charcoal-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-ivory-300 text-sm focus:outline-none focus:border-emerald-900"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-emerald-900 text-ivory-50 text-sm font-semibold hover:bg-emerald-800 transition shadow-sm disabled:opacity-60"
          >
            {loading ? 'Signing In...' : 'Access Boutique Dashboard'}
          </button>

          <div className="rounded-xl bg-ivory-100 border border-ivory-200 p-3 text-[11px] text-charcoal-700 text-center">
            Default Thane Boutique Credentials: Name <code className="font-bold">admin</code> · Password{' '}
            <code className="font-bold">TRA@2026</code>
          </div>
        </form>
      </div>
    </div>
  );
}
