import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import api from '../../api/axios';
import { addToast } from '../../store/toastSlice';
import { formatINR, formatDate } from '../../utils/format';

export default function AdminCustomers() {
  const dispatch = useDispatch();
  const [customers, setCustomers] = useState([]);

  const load = () =>
    api
      .get('/admin/customers')
      .then(({ data }) => setCustomers(data.customers || []))
      .catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const toggleStatus = async (id) => {
    try {
      await api.patch(`/admin/customers/${id}/toggle`);
      dispatch(addToast({ message: 'Customer status updated' }));
      load();
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-bold text-charcoal">Customer Management</h1>
      <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-beige-light text-xs text-charcoal-muted uppercase">
              <tr>
                <th className="text-left px-5 py-3">Customer</th>
                <th className="text-left px-4 py-3">Phone</th>
                <th className="text-left px-4 py-3">Orders</th>
                <th className="text-left px-4 py-3">Total Spent</th>
                <th className="text-left px-4 py-3">Joined</th>
                <th className="text-right px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {customers.map((c) => (
                <tr key={c._id}>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-charcoal">{c.name}</p>
                    <p className="text-xs text-charcoal-light">{c.email}</p>
                  </td>
                  <td className="px-4 py-3.5 text-charcoal-muted">{c.phone || '—'}</td>
                  <td className="px-4 py-3.5">{c.orderCount}</td>
                  <td className="px-4 py-3.5 font-semibold">{formatINR(c.totalSpent)}</td>
                  <td className="px-4 py-3.5 text-xs text-charcoal-light">{formatDate(c.createdAt)}</td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => toggleStatus(c._id)}
                      className={`text-xs font-semibold px-3 py-1 rounded-full ${
                        c.isActive ? 'bg-forest-soft text-forest' : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Disabled'}
                    </button>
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
