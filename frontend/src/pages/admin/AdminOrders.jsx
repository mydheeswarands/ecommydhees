import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import api from '../../api/axios';
import { addToast } from '../../store/toastSlice';
import { formatINR, formatDate } from '../../utils/format';

const STATUSES = ['Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];

export default function AdminOrders() {
  const dispatch = useDispatch();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('All');

  const load = () =>
    api
      .get(`/orders/admin/all${filter !== 'All' ? `?status=${encodeURIComponent(filter)}` : ''}`)
      .then(({ data }) => setOrders(data.orders || []))
      .catch(() => {});

  useEffect(() => {
    load();
  }, [filter]);

  const handleStatus = async (id, orderStatus) => {
    try {
      await api.patch(`/orders/${id}/status`, { orderStatus });
      dispatch(addToast({ message: `Order updated to ${orderStatus}` }));
      load();
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-3xl font-bold text-charcoal">Order Management</h1>
        <select className="input-wc w-48" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="All">All Statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-beige-light text-xs text-charcoal-muted uppercase">
              <tr>
                <th className="text-left px-5 py-3">Order</th>
                <th className="text-left px-4 py-3">Customer</th>
                <th className="text-left px-4 py-3">Payment</th>
                <th className="text-left px-4 py-3">Total</th>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-right px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {orders.map((o) => (
                <tr key={o._id}>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-charcoal">{o.orderNumber}</p>
                    <p className="text-[11px] text-charcoal-light">{o.items?.length} item(s)</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-charcoal">{o.user?.name || o.shippingAddress?.fullName}</p>
                    <p className="text-[11px] text-charcoal-light">{o.shippingAddress?.city}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    {o.paymentMethod} · <span className="font-semibold">{o.paymentStatus}</span>
                  </td>
                  <td className="px-4 py-3.5 font-semibold">{formatINR(o.totalAmount)}</td>
                  <td className="px-4 py-3.5 text-xs text-charcoal-light">{formatDate(o.createdAt)}</td>
                  <td className="px-5 py-3.5 text-right">
                    <select
                      value={o.orderStatus}
                      onChange={(e) => handleStatus(o._id, e.target.value)}
                      className="input-wc py-1.5 text-xs w-40 inline-block"
                    >
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
