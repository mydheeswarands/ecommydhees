import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowRight } from 'lucide-react';
import { registerUser } from '../store/authSlice';
import { syncGuestCartOnLogin } from '../store/cartSlice';
import { addToast } from '../store/toastSlice';

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await dispatch(registerUser(form));
    if (res.meta.requestStatus === 'fulfilled') {
      await dispatch(syncGuestCartOnLogin());
      dispatch(addToast({ message: 'Account created! Welcome to WoodCraft.' }));
      navigate('/account');
    }
  };

  return (
    <div className="min-h-[75vh] bg-beige/40 flex items-center justify-center px-4 py-14">
      <div className="w-full max-w-4xl bg-white border border-neutral-200 rounded-3xl overflow-hidden shadow-card grid grid-cols-1 md:grid-cols-12">
        <div className="hidden md:block md:col-span-5 relative bg-forest">
          <img
            src="/images/about-dining.jpg"
            alt="WoodCraft dining room"
            className="w-full h-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-forest/55 p-8 flex flex-col justify-end text-white">
            <h2 className="font-serif text-3xl font-bold leading-tight">Crafted for Your Dream Home</h2>
            <p className="text-sm text-white/80 mt-2">
              Create your WoodCraft account for faster checkout and personalized order tracking.
            </p>
          </div>
        </div>

        <div className="md:col-span-7 p-8 sm:p-10">
          <h1 className="font-serif text-3xl font-bold text-charcoal">Create Account</h1>
          <p className="text-sm text-charcoal-muted mt-1.5">
            Already have an account?{' '}
            <Link to="/login" className="text-forest font-semibold hover:underline">
              Sign in
            </Link>
          </p>

          {error && (
            <div className="mt-5 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-semibold block mb-1.5">Full Name *</label>
              <input
                required
                className="input-wc"
                placeholder="Your full name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1.5">Email Address *</label>
              <input
                type="email"
                required
                className="input-wc"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1.5">Phone Number</label>
              <input
                className="input-wc"
                placeholder="+91 98765 43210"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1.5">Password *</label>
              <input
                type="password"
                minLength={6}
                required
                className="input-wc"
                placeholder="At least 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">
              {loading ? 'Creating account...' : 'Register'} <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
