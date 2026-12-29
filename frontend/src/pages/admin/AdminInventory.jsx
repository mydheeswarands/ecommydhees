import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Save } from 'lucide-react';
import api from '../../api/axios';
import { addToast } from '../../store/toastSlice';

export default function AdminInventory() {
  const dispatch = useDispatch();
  const [products, setProducts] = useState([]);
  const [drafts, setDrafts] = useState({});

  const load = () =>
    api
      .get('/products?limit=50')
      .then(({ data }) => {
        setProducts(data.products || []);
        const map = {};
        (data.products || []).forEach((p) => (map[p._id] = p.stock));
        setDrafts(map);
      })
      .catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const updateStock = async (id) => {
    try {
      await api.patch(`/products/${id}/stock`, { stock: Number(drafts[id]) });
      dispatch(addToast({ message: 'Stock updated' }));
      load();
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-charcoal">Inventory Management</h1>
        <p className="text-sm text-charcoal-muted">Adjust stock quantities. Orders automatically decrement inventory.</p>
      </div>

      <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-beige-light text-xs text-charcoal-muted uppercase">
              <tr>
                <th className="text-left px-5 py-3">Product</th>
                <th className="text-left px-4 py-3">SKU</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-left px-4 py-3">Stock Qty</th>
                <th className="text-right px-5 py-3">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {products.map((p) => (
                <tr key={p._id}>
                  <td className="px-5 py-3 font-medium text-charcoal">{p.name}</td>
                  <td className="px-4 py-3 text-xs text-charcoal-light">{p.sku}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                      p.stock === 0 ? 'bg-red-50 text-red-700' : p.stock <= 5 ? 'bg-amber-50 text-amber-800' : 'bg-forest-soft text-forest'
                    }`}>
                      {p.stock === 0 ? 'Out of Stock' : p.stock <= 5 ? 'Low Stock' : 'In Stock'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      min={0}
                      className="input-wc w-24 py-1.5"
                      value={drafts[p._id] ?? p.stock}
                      onChange={(e) => setDrafts({ ...drafts, [p._id]: e.target.value })}
                    />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button onClick={() => updateStock(p._id)} className="btn-outline py-1.5 px-3 text-xs">
                      <Save size={14} /> Save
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
