import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Plus, Trash2 } from 'lucide-react';
import api from '../../api/axios';
import { addToast } from '../../store/toastSlice';
import { formatDate, formatINR } from '../../utils/format';

export default function AdminCoupons() {
  const dispatch = useDispatch();
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState({
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: 10,
    minOrderAmount: 10000,
    maxDiscountAmount: 5000,
    expiresAt: '2027-12-31',
  });

  const load = () =>
    api
      .get('/coupons')
      .then(({ data }) => setCoupons(data.coupons || []))
      .catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/coupons', form);
      dispatch(addToast({ message: 'Coupon created' }));
      setForm({ ...form, code: '', description: '' });
      load();
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    }
  };

  const remove = async (id) => {
    await api.delete(`/coupons/${id}`);
    dispatch(addToast({ message: 'Coupon removed' }));
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-bold text-charcoal">Coupon Management</h1>

      <form onSubmit={handleCreate} className="bg-white border border-neutral-200 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
        <div>
          <label className="text-xs font-semibold block mb-1">Code *</label>
          <input required className="input-wc uppercase" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="SAVE15" />
        </div>
        <div>
          <label className="text-xs font-semibold block mb-1">Type</label>
          <select className="input-wc" value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })}>
            <option value="percentage">Percentage</option>
            <option value="fixed">Fixed ₹</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold block mb-1">Value *</label>
          <input type="number" required className="input-wc" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })} />
        </div>
        <div>
          <label className="text-xs font-semibold block mb-1">Min Order (₹)</label>
          <input type="number" className="input-wc" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: Number(e.target.value) })} />
        </div>
        <div>
          <label className="text-xs font-semibold block mb-1">Expires</label>
          <input type="date" required className="input-wc" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} />
        </div>
        <button type="submit" className="btn-primary py-2.5"><Plus size={16} /> Add</button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {coupons.map((c) => (
          <div key={c._id} className="bg-white border border-neutral-200 rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-forest bg-forest-soft px-3 py-1 rounded-lg text-sm">{c.code}</span>
              <button onClick={() => remove(c._id)} className="text-red-600 p-1 hover:bg-red-50 rounded"><Trash2 size={15} /></button>
            </div>
            <p className="text-sm font-semibold text-charcoal">
              {c.discountType === 'percentage' ? `${c.discountValue}% OFF` : `${formatINR(c.discountValue)} OFF`}
            </p>
            <p className="text-xs text-charcoal-muted">Min order: {formatINR(c.minOrderAmount)} · Used {c.usedCount}x</p>
            <p className="text-[11px] text-charcoal-light">Expires {formatDate(c.expiresAt)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
