import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, CheckCircle2, Truck, Package, Home } from 'lucide-react';
import api from '../api/axios';
import PageBanner from '../components/common/PageBanner';
import { formatINR, formatDate } from '../utils/format';

const STEPS = [
  { key: 'Confirmed', label: 'Order Confirmed', Icon: CheckCircle2 },
  { key: 'Processing', label: 'Quality Check & Packed', Icon: Package },
  { key: 'Shipped', label: 'In Transit', Icon: Truck },
  { key: 'Delivered', label: 'Delivered & Installed', Icon: Home },
];

export default function OrderTrackingPage() {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('order') || '';
  const [query, setQuery] = useState(initialQuery);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const track = async (value) => {
    if (!value.trim()) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/orders/track/${encodeURIComponent(value.trim())}`);
      setOrder(data.order);
    } catch (err) {
      setOrder(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) track(initialQuery);
  }, [initialQuery]);

  const currentStepIndex = order
    ? Math.max(
        0,
        STEPS.findIndex((s) => s.key === order.orderStatus)
      )
    : -1;

  return (
    <div className="bg-white">
      <PageBanner
        title="Track Your Order"
        subtitle="Enter your WoodCraft order number or tracking ID for live status updates."
        breadcrumbs={[{ label: 'Track Order' }]}
      />

      <div className="container-wc py-14 max-w-3xl">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            track(query);
          }}
          className="flex flex-col sm:flex-row gap-3 mb-8"
        >
          <div className="relative flex-1">
            <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              className="input-wc pl-11 py-3"
              placeholder="e.g. WC-261225-7742"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary px-8 py-3">
            {loading ? 'Searching...' : 'Track'}
          </button>
        </form>

        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 text-center">
            {error}
          </div>
        )}

        {order && (
          <div className="bg-beige-light border border-neutral-200 rounded-2xl p-6 sm:p-8 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-5">
              <div>
                <p className="text-xs text-charcoal-light uppercase tracking-wider">Order Number</p>
                <h2 className="font-serif text-2xl font-bold text-charcoal">{order.orderNumber}</h2>
                <p className="text-xs text-charcoal-muted mt-1">
                  Tracking ID: <strong>{order.trackingNumber}</strong> · Destination: {order.shippingAddress?.city}
                </p>
              </div>
              <span className="bg-forest text-white text-xs font-semibold px-4 py-1.5 rounded-full">
                {order.orderStatus}
              </span>
            </div>

            {/* Stepper */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {STEPS.map(({ key, label, Icon }, idx) => {
                const done = idx <= currentStepIndex;
                return (
                  <div
                    key={key}
                    className={`p-4 rounded-xl border text-center ${
                      done ? 'bg-forest-soft border-forest text-forest' : 'bg-white border-neutral-200 text-neutral-400'
                    }`}
                  >
                    <Icon size={22} className="mx-auto mb-2" />
                    <p className="text-xs font-semibold">{label}</p>
                  </div>
                );
              })}
            </div>

            {/* History */}
            <div>
              <h3 className="text-sm font-bold text-charcoal mb-3">Shipment Timeline</h3>
              <div className="space-y-3 border-l-2 border-forest/30 pl-4">
                {(order.statusHistory || []).map((ev, i) => (
                  <div key={i}>
                    <p className="text-sm font-semibold text-charcoal">{ev.status}</p>
                    <p className="text-xs text-charcoal-muted">{ev.message}</p>
                    <p className="text-[11px] text-charcoal-light">{formatDate(ev.timestamp)}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-neutral-200 pt-4 flex justify-between text-sm">
              <span className="text-charcoal-muted">{order.items?.length} item(s)</span>
              <span className="font-bold text-forest text-lg">{formatINR(order.totalAmount)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
