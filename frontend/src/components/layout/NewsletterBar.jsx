import { useState } from 'react';
import { Mail, ArrowRight } from 'lucide-react';
import { useDispatch } from 'react-redux';
import api from '../../api/axios';
import { addToast } from '../../store/toastSlice';

export default function NewsletterBar() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      const { data } = await api.post('/content/newsletter', { email });
      dispatch(addToast({ message: data.message || 'Subscribed successfully!' }));
      setEmail('');
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="container-wc pb-10 pt-2">
      <div className="relative overflow-hidden rounded-2xl bg-[#F2EEE8] border border-neutral-200/70">
        {/* Left botanical foliage accent matching reference image */}
        <img
          src="/images/leaf-accent.jpg"
          alt=""
          aria-hidden="true"
          className="hidden sm:block absolute left-0 top-0 h-full w-32 md:w-36 object-cover object-center opacity-90 pointer-events-none select-none"
          style={{
            WebkitMaskImage: 'linear-gradient(to right, black 45%, transparent 100%)',
            maskImage: 'linear-gradient(to right, black 45%, transparent 100%)',
          }}
        />

        <div className="relative z-10 px-5 sm:px-8 lg:pl-36 lg:pr-10 py-6 sm:py-7 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex h-12 w-12 rounded-xl bg-white/85 border border-neutral-200/70 items-center justify-center text-charcoal shrink-0">
              <Mail size={23} strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-xl sm:text-[22px] font-bold text-charcoal leading-tight">
                Stay Updated
              </h3>
              <p className="text-xs sm:text-[13px] text-charcoal-muted mt-0.5 max-w-sm leading-snug">
                Subscribe to our newsletter and get exclusive offers, new arrivals and design inspiration.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto">
            <div className="relative flex-1 lg:w-72 xl:w-80">
              <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-muted" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full bg-white border border-neutral-200/90 rounded-lg pl-10 pr-4 py-2.5 text-sm text-charcoal placeholder:text-charcoal-muted/80 focus:outline-none focus:border-forest"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary whitespace-nowrap py-2.5 px-6 rounded-lg text-sm font-semibold"
            >
              {loading ? 'Subscribing...' : 'Subscribe'}
              <ArrowRight size={15} />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
