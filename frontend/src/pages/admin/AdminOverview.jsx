import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IndianRupee, ShoppingBag, Package, Users, AlertTriangle, ArrowRight, Plus } from 'lucide-react';
import api from '../../api/axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatINR, formatDate } from '../../utils/format';

export default function AdminOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/overview')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading dashboard metrics..." />;
  const stats = data?.stats || {};

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-bold text-charcoal">Dashboard Overview</h1>
          <p className="text-sm text-charcoal-muted mt-1">Real-time snapshot of WoodCraft Furniture operations.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/admin/products?add=1" className="btn-primary py-2.5 px-5 text-xs">
            <Plus size={15} /> Add New Item
          </Link>
          <Link to="/admin/products" className="btn-outline py-2.5 px-4 text-xs">
            Manage Products <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {[
          { label: 'Total Revenue', value: formatINR(stats.totalRevenue), Icon: IndianRupee, tone: 'bg-forest text-white' },
          { label: 'Total Orders', value: stats.totalOrders || 0, Icon: ShoppingBag, tone: 'bg-white text-charcoal' },
          { label: 'Active Products', value: stats.totalProducts || 0, Icon: Package, tone: 'bg-white text-charcoal' },
          { label: 'Customers', value: stats.totalCustomers || 0, Icon: Users, tone: 'bg-white text-charcoal' },
        ].map(({ label, value, Icon, tone }) => (
          <div key={label} className={`rounded-2xl border border-neutral-200 p-6 flex items-center justify-between ${tone}`}>
            <div>
              <p className={`text-xs font-medium ${tone.includes('bg-forest') ? 'text-white/75' : 'text-charcoal-muted'}`}>
                {label}
              </p>
              <p className="font-serif text-2xl sm:text-3xl font-bold mt-1.5">{value}</p>
            </div>
            <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${tone.includes('bg-forest') ? 'bg-white/15' : 'bg-forest-soft text-forest'}`}>
              <Icon size={20} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-8 bg-white border border-neutral-200 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold text-charcoal">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs font-semibold text-forest hover:underline">
              View All →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-beige-light text-xs text-charcoal-muted uppercase">
                <tr>
                  <th className="text-left px-6 py-3">Order ID</th>
                  <th className="text-left px-4 py-3">Customer</th>
                  <th className="text-left px-4 py-3">Date</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-right px-6 py-3">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {(data?.recentOrders || []).map((o) => (
                  <tr key={o._id} className="hover:bg-beige-light/40">
                    <td className="px-6 py-3.5 font-semibold text-charcoal">{o.orderNumber}</td>
                    <td className="px-4 py-3.5 text-charcoal-muted">{o.user?.name || 'Customer'}</td>
                    <td className="px-4 py-3.5 text-xs text-charcoal-light">{formatDate(o.createdAt)}</td>
                    <td className="px-4 py-3.5">
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-forest-soft text-forest">
                        {o.orderStatus}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right font-semibold">{formatINR(o.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="lg:col-span-4 bg-white border border-neutral-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold text-charcoal flex items-center gap-2">
              <AlertTriangle size={19} className="text-amber-600" /> Low Stock
            </h2>
            <Link to="/admin/inventory" className="text-xs font-semibold text-forest hover:underline">
              Restock →
            </Link>
          </div>
          {(data?.lowStockProducts || []).length === 0 ? (
            <p className="text-sm text-charcoal-muted py-6 text-center">All products are well stocked!</p>
          ) : (
            <div className="space-y-3">
              {data.lowStockProducts.map((p) => (
                <div key={p._id} className="flex items-center gap-3 p-2.5 rounded-xl bg-amber-50/60 border border-amber-200/70">
                  <img src={p.thumbnail || p.images?.[0]} alt={p.name} className="w-11 h-10 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-charcoal truncate">{p.name}</p>
                    <p className="text-[11px] text-amber-800 font-medium">{p.stock} left in stock</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
