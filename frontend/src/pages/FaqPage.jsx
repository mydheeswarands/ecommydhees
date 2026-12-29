import { useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import PageBanner from '../components/common/PageBanner';
import NewsletterBar from '../components/layout/NewsletterBar';

const faqs = [
  {
    category: 'Shipping & Delivery',
    q: 'Do you offer free delivery across India?',
    a: 'Yes! We offer free delivery on all orders above ₹15,000 across 30+ major Indian cities and towns. Orders below ₹15,000 carry a flat ₹499 shipping charge.',
  },
  {
    category: 'Shipping & Delivery',
    q: 'Is furniture installation included?',
    a: 'Complimentary doorstep assembly is included for all beds, wardrobes, dining sets, and sofas. Our trained WoodCraft technicians handle unboxing, assembly, and packaging removal.',
  },
  {
    category: 'Returns & Warranty',
    q: 'What is your return policy?',
    a: 'We offer hassle-free 7-day returns on eligible unused products in their original packaging. If an item arrives damaged, we arrange a free replacement immediately.',
  },
  {
    category: 'Returns & Warranty',
    q: 'How long is the WoodCraft warranty?',
    a: 'All WoodCraft furniture includes a 1-year warranty against manufacturing defects, structural joints, and finish peeling under normal indoor residential use.',
  },
  {
    category: 'Payments & Orders',
    q: 'Which payment methods do you accept?',
    a: 'We accept UPI (GPay, PhonePe, Paytm), Visa, Mastercard, RuPay debit/credit cards, Net Banking, and Cash on Delivery (COD).',
  },
  {
    category: 'Materials & Care',
    q: 'How should I maintain solid wood furniture?',
    a: 'Wipe with a dry, soft cotton cloth weekly. Keep away from direct harsh sunlight and damp walls, and use coasters beneath hot or wet vessels.',
  },
];

export default function FaqPage() {
  const [query, setQuery] = useState('');
  const [openIdx, setOpenIdx] = useState(0);

  const filtered = faqs.filter(
    (f) =>
      f.q.toLowerCase().includes(query.toLowerCase()) ||
      f.a.toLowerCase().includes(query.toLowerCase()) ||
      f.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="bg-white">
      <PageBanner
        title="Frequently Asked Questions"
        subtitle="Everything you need to know about orders, delivery, warranty, and furniture care."
        breadcrumbs={[{ label: 'FAQs' }]}
      />

      <div className="container-wc py-14 max-w-3xl">
        <div className="relative mb-8">
          <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            className="input-wc pl-11 py-3"
            placeholder="Search questions (e.g. delivery, warranty, UPI)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="space-y-3">
          {filtered.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="border border-neutral-200 rounded-2xl overflow-hidden bg-white">
                <button
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left hover:bg-beige-light/70 transition-colors"
                >
                  <div>
                    <span className="text-[11px] font-semibold text-forest uppercase tracking-wider">
                      {item.category}
                    </span>
                    <h3 className="text-sm sm:text-base font-semibold text-charcoal mt-0.5">{item.q}</h3>
                  </div>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-charcoal-muted transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-1 text-sm text-charcoal-muted leading-relaxed border-t border-neutral-100">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <NewsletterBar />
    </div>
  );
}
