import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { loginUser } from '../store/authSlice';
import { syncGuestCartOnLogin } from '../store/cartSlice';
import { fetchWishlist } from '../store/wishlistSlice';
import { addToast } from '../store/toastSlice';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ email: '', password: '' });

  const from = location.state?.from || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await dispatch(loginUser(form));
    if (res.meta.requestStatus === 'fulfilled') {
      await dispatch(syncGuestCartOnLogin());
      dispatch(fetchWishlist());
      dispatch(addToast({ message: `Welcome back, ${res.payload.user.name}!` }));
      navigate(res.payload.user.role === 'admin' && from === '/' ? '/admin' : from, { replace: true });
    }
  };

  return (
    <div className="min-h-[75vh] bg-beige/40 flex items-center justify-center px-4 py-14">
      <div className="w-full max-w-4xl bg-white border border-neutral-200 rounded-3xl overflow-hidden shadow-card grid grid-cols-1 md:grid-cols-12">
        <div className="hidden md:block md:col-span-5 relative bg-forest">
          <img
            src="/images/banner-featured.jpg"
            alt="WoodCraft interior"
            className="w-full h-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-forest/55 p-8 flex flex-col justify-end text-white">
            <h2 className="font-serif text-3xl font-bold leading-tight">Welcome Back to WoodCraft</h2>
            <p className="text-sm text-white/80 mt-2">
              Manage your orders, wishlist, saved addresses, or sign in as Administrator to manage products and inventory.
            </p>
          </div>
        </div>

        <div className="md:col-span-7 p-8 sm:p-10">
          <h1 className="font-serif text-3xl font-bold text-charcoal">Sign In</h1>
          <p className="text-sm text-charcoal-muted mt-1.5">
            New here?{' '}
            <Link to="/register" className="text-forest font-semibold hover:underline">
              Create an account
            </Link>
          </p>

          {error && (
            <div className="mt-5 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-semibold text-charcoal block mb-1.5">
                Username or Email Address
              </label>
              <input
                type="text"
                required
                className="input-wc"
                placeholder="admin or admin@woodcraft.in"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-charcoal block mb-1.5">Password</label>
              <input
                type="password"
                required
                className="input-wc"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">
              {loading ? 'Signing in...' : 'Sign In'} <ArrowRight size={16} />
            </button>
          </form>

          {/* Admin & Customer Quick Fill */}
          <div className="mt-6 pt-5 border-t border-neutral-100 space-y-2.5">
            <p className="text-[11px] uppercase tracking-wider text-charcoal-light font-semibold">
              Demo Credentials (Click to Autofill)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setForm({ email: 'admin', password: 'Admin@123' })}
                className="text-left p-3 rounded-xl border border-forest/30 bg-forest-soft/50 hover:border-forest text-xs transition-colors"
              >
                <p className="font-bold text-forest flex items-center gap-1.5">
                  <ShieldCheck size={14} /> Admin Dashboard
                </p>
                <p className="text-charcoal mt-1">Username: <strong>admin</strong></p>
                <p className="text-charcoal-muted">Email: admin@woodcraft.in</p>
                <p className="text-charcoal-muted">Password: <strong>Admin@123</strong></p>
              </button>
              <button
                type="button"
                onClick={() => setForm({ email: 'priya@example.com', password: 'Customer@123' })}
                className="text-left p-3 rounded-xl border border-neutral-200 hover:border-forest text-xs transition-colors"
              >
                <p className="font-bold text-charcoal">Customer Account</p>
                <p className="text-charcoal-muted mt-1">Email: priya@example.com</p>
                <p className="text-charcoal-muted">Password: <strong>Customer@123</strong></p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
