import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Truck } from 'lucide-react';
import api from '../../api/axios';

const defaultMessages = [
  { title: 'Free Delivery Across India  |  Up to 40% Off on Select Collections', ctaLink: '/shop' },
  { title: 'Use code WOODCRAFT10 for an extra 10% off your first order', ctaLink: '/shop' },
  { title: '1-Year Craftsmanship Warranty & Easy 7-Day Returns', ctaLink: '/faqs' },
];

export default function AnnouncementBar() {
  const [messages, setMessages] = useState(defaultMessages);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    api
      .get('/banners?placement=announcement')
      .then(({ data }) => {
        if (data.banners?.length > 0) setMessages(data.banners);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setIdx((prev) => (prev + 1) % messages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [messages.length]);

  const current = messages[idx] || messages[0];

  return (
    <div className="bg-forest text-white text-xs sm:text-[12.5px] py-2">
      <div className="container-wc flex items-center justify-between gap-2">
        <button
          onClick={() => setIdx((prev) => (prev - 1 + messages.length) % messages.length)}
          className="text-white/75 hover:text-white transition-colors p-0.5"
          aria-label="Previous announcement"
        >
          <ChevronLeft size={15} />
        </button>

        <Link
          to={current.ctaLink || '/shop'}
          className="flex items-center justify-center gap-2 font-medium tracking-wide truncate hover:underline underline-offset-2"
        >
          <Truck size={14} className="shrink-0 opacity-90" />
          <span className="truncate">{current.title}</span>
          <ChevronRight size={13} className="shrink-0 opacity-80" />
        </Link>

        <button
          onClick={() => setIdx((prev) => (prev + 1) % messages.length)}
          className="text-white/75 hover:text-white transition-colors p-0.5"
          aria-label="Next announcement"
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}
