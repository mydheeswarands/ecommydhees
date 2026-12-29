import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Plus, Pencil, Trash2, X, Search, Upload, Cloud, Loader2 } from 'lucide-react';
import api from '../../api/axios';
import { addToast } from '../../store/toastSlice';
import { formatINR } from '../../utils/format';

const QUICK_IMAGES = [
  { label: 'Green Sofa', url: '/images/sofa-green.jpg' },
  { label: 'Atlas Sofa', url: '/images/sofa-atlas.jpg' },
  { label: 'Cream Sofa', url: '/images/sofa-cream.jpg' },
  { label: 'King Bed', url: '/images/bed-elmwood.jpg' },
  { label: 'Storage Bed', url: '/images/bed-haven.jpg' },
  { label: 'Dining 4S', url: '/images/dining-maple4.jpg' },
  { label: 'Dining 6S', url: '/images/dining-maple6.jpg' },
  { label: 'Lounge Chair', url: '/images/chair-rivera.jpg' },
  { label: 'Wardrobe', url: '/images/wardrobe-verona.jpg' },
  { label: 'TV Unit', url: '/images/tvunit-canyon.jpg' },
  { label: 'Coffee Table', url: '/images/table-luna.jpg' },
  { label: 'Office Chair', url: '/images/office-ergo.jpg' },
  { label: 'Bookshelf', url: '/images/storage-shelf.jpg' },
];

const COLOR_PRESETS = [
  { name: 'Forest Green', hex: '#183D2B' },
  { name: 'Warm Beige', hex: '#E8DFD3' },
  { name: 'Natural Oak', hex: '#B38B62' },
  { name: 'Walnut Brown', hex: '#7A5233' },
  { name: 'Stone Grey', hex: '#9A9D9B' },
  { name: 'Matte Black', hex: '#242424' },
];

const emptyForm = {
  name: '',
  sku: '',
  category: '',
  price: '',
  originalPrice: '',
  stock: 15,
  primaryMaterial: 'Wood',
  colorName: 'Forest Green',
  warranty: '1 Year Warranty',
  deliveryDays: '3 – 5 Business Days',
  shortDescription: '',
  description: '',
  imageUrl: '/images/sofa-green.jpg',
  isBestSeller: false,
  isNewArrival: true,
  isFeatured: false,
};

export default function AdminProducts() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [cloudinaryStatus, setCloudinaryStatus] = useState({ checked: false, configured: false, cloudName: null });

  useEffect(() => {
    api
      .get('/upload/status')
      .then(({ data }) => setCloudinaryStatus({ checked: true, configured: data.configured, cloudName: data.cloudName }))
      .catch(() => setCloudinaryStatus({ checked: true, configured: false, cloudName: null }));
  }, []);

  const load = async () => {
    const [pRes, cRes] = await Promise.all([
      api.get(`/products?limit=50&includeInactive=true${search ? `&search=${encodeURIComponent(search)}` : ''}`),
      api.get('/categories?all=true'),
    ]);
    setProducts(pRes.data.products || []);
    setCategories(cRes.data.categories || []);
    return cRes.data.categories || [];
  };

  useEffect(() => {
    load()
      .then((cats) => {
        if (searchParams.get('add') === '1' && !modalOpen) {
          setEditingId(null);
          setForm({ ...emptyForm, category: cats[0]?._id || '' });
          setModalOpen(true);
          searchParams.delete('add');
          setSearchParams(searchParams, { replace: true });
        }
      })
      .catch(() => {});
  }, [search]);

  useEffect(() => {
    if (searchParams.get('add') === '1' && categories.length > 0 && !modalOpen) {
      setEditingId(null);
      setForm({ ...emptyForm, category: categories[0]?._id || '' });
      setModalOpen(true);
      searchParams.delete('add');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, categories]);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...emptyForm, category: categories[0]?._id || '' });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      sku: p.sku,
      category: p.category?._id || p.category,
      price: p.price,
      originalPrice: p.originalPrice,
      stock: p.stock,
      primaryMaterial: p.primaryMaterial || 'Wood',
      colorName: p.colors?.[0]?.name || 'Forest Green',
      warranty: p.warranty || '1 Year Warranty',
      deliveryDays: p.deliveryDays || '3 – 5 Business Days',
      shortDescription: p.shortDescription || '',
      description: p.description || '',
      imageUrl: p.thumbnail || p.images?.[0] || '/images/sofa-green.jpg',
      isBestSeller: p.isBestSeller,
      isNewArrival: p.isNewArrival,
      isFeatured: p.isFeatured,
    });
    setModalOpen(true);
  };

  const handleImageFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      dispatch(addToast({ message: 'Image must be under 5 MB', type: 'error' }));
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      fd.append('folder', 'woodcraft-furniture/products');
      const { data } = await api.post('/upload', fd);
      setForm((prev) => ({ ...prev, imageUrl: data.url }));
      setCloudinaryStatus((prev) => ({ ...prev, checked: true, configured: true }));
      dispatch(addToast({ message: 'Uploaded to Cloudinary!' }));
    } catch (err) {
      dispatch(addToast({ message: err.message || 'Cloudinary upload failed', type: 'error' }));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const chosenColor = COLOR_PRESETS.find((c) => c.name === form.colorName) || COLOR_PRESETS[0];
    const payload = {
      name: form.name.trim(),
      sku: form.sku?.trim() || undefined,
      category: form.category,
      price: Number(form.price),
      originalPrice: Number(form.originalPrice || form.price),
      stock: Number(form.stock),
      primaryMaterial: form.primaryMaterial,
      materials: [form.primaryMaterial],
      colors: [chosenColor],
      warranty: form.warranty,
      deliveryDays: form.deliveryDays,
      shortDescription: form.shortDescription,
      description: form.description || form.shortDescription || form.name,
      images: [form.imageUrl],
      thumbnail: form.imageUrl,
      isBestSeller: form.isBestSeller,
      isNewArrival: form.isNewArrival,
      isFeatured: form.isFeatured,
    };

    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        dispatch(addToast({ message: 'Product updated successfully' }));
      } else {
        await api.post('/products', payload);
        dispatch(addToast({ message: `"${payload.name}" added to store!` }));
      }
      setModalOpen(false);
      load();
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await api.delete(`/products/${id}`);
      dispatch(addToast({ message: 'Product deleted' }));
      load();
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-charcoal">Product Management</h1>
          <p className="text-sm text-charcoal-muted">{products.length} furniture items in live MongoDB catalog</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <Plus size={16} /> Add New Item
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
        <input
          className="input-wc pl-10"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-beige-light text-xs text-charcoal-muted uppercase">
              <tr>
                <th className="text-left px-5 py-3">Product</th>
                <th className="text-left px-4 py-3">Category</th>
                <th className="text-left px-4 py-3">Price</th>
                <th className="text-left px-4 py-3">Stock</th>
                <th className="text-left px-4 py-3">Tags</th>
                <th className="text-right px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {products.map((p) => (
                <tr key={p._id} className="hover:bg-beige-light/40">
                  <td className="px-5 py-3 flex items-center gap-3">
                    <img
                      src={p.thumbnail || p.images?.[0]}
                      alt={p.name}
                      className="w-12 h-10 rounded-lg object-cover bg-beige shrink-0"
                    />
                    <div>
                      <p className="font-semibold text-charcoal">{p.name}</p>
                      <p className="text-[11px] text-charcoal-light">{p.sku}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-charcoal-muted">{p.category?.name || '—'}</td>
                  <td className="px-4 py-3">
                    <span className="font-semibold">{formatINR(p.price)}</span>
                    {p.originalPrice > p.price && (
                      <span className="text-xs text-neutral-400 line-through ml-1.5">
                        {formatINR(p.originalPrice)}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                        p.stock <= 5 ? 'bg-amber-50 text-amber-800' : 'bg-forest-soft text-forest'
                      }`}
                    >
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3 space-x-1">
                    {p.isBestSeller && <span className="text-[10px] bg-beige px-2 py-0.5 rounded font-medium">Best</span>}
                    {p.isNewArrival && <span className="text-[10px] bg-forest-soft text-forest px-2 py-0.5 rounded font-medium">New</span>}
                    {p.isFeatured && <span className="text-[10px] bg-amber-50 text-amber-800 px-2 py-0.5 rounded font-medium">Featured</span>}
                  </td>
                  <td className="px-5 py-3 text-right whitespace-nowrap">
                    <button onClick={() => openEdit(p)} className="p-1.5 text-forest hover:bg-forest-soft rounded-lg mr-1" title="Edit">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => handleDelete(p._id, p.name)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg" title="Delete">
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <div>
                <h2 className="font-serif text-2xl font-bold">
                  {editingId ? 'Edit Furniture Item' : 'Add New Furniture Item'}
                </h2>
                <p className="text-xs text-charcoal-muted">Saved directly to MongoDB and shown live in Shop.</p>
              </div>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 hover:bg-beige rounded-lg">
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold block mb-1">Product Name *</label>
                <input
                  required
                  className="input-wc"
                  placeholder="e.g. Teakwood Accent Chair"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Category *</label>
                <select
                  required
                  className="input-wc"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Selling Price (₹) *</label>
                <input
                  type="number"
                  required
                  min={1}
                  className="input-wc"
                  placeholder="18990"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Original MRP (₹)</label>
                <input
                  type="number"
                  min={0}
                  className="input-wc"
                  placeholder="24990"
                  value={form.originalPrice}
                  onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Stock Quantity *</label>
                <input
                  type="number"
                  required
                  min={0}
                  className="input-wc"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">SKU (Optional, auto-generated)</label>
                <input
                  className="input-wc"
                  placeholder="WC-CHR-010"
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Primary Material</label>
                <select
                  className="input-wc"
                  value={form.primaryMaterial}
                  onChange={(e) => setForm({ ...form, primaryMaterial: e.target.value })}
                >
                  {['Wood', 'Engineered Wood', 'Metal', 'Fabric', 'Leather', 'Velvet'].map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Color Finish</label>
                <select
                  className="input-wc"
                  value={form.colorName}
                  onChange={(e) => setForm({ ...form, colorName: e.target.value })}
                >
                  {COLOR_PRESETS.map((c) => (
                    <option key={c.name} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Image Upload (Cloudinary) / URL / Quick Picker */}
            <div className="bg-beige-light border border-neutral-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-charcoal flex items-center gap-1.5">
                  <Cloud size={14} className="text-forest" /> Cloudinary Image Upload
                </span>
                {cloudinaryStatus.checked && (
                  <span
                    className={`text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full ${
                      cloudinaryStatus.configured
                        ? 'bg-forest-soft text-forest'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {cloudinaryStatus.configured
                      ? `Connected${cloudinaryStatus.cloudName ? ` (${cloudinaryStatus.cloudName})` : ''}`
                      : 'Add keys in backend/.env'}
                  </span>
                )}
              </div>

              <div className="flex items-start gap-4">
                <div className="relative w-24 h-20 rounded-lg overflow-hidden bg-white border border-neutral-200 shrink-0">
                  <img
                    src={form.imageUrl || '/images/sofa-green.jpg'}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  {uploading && (
                    <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                      <Loader2 size={20} className="animate-spin text-forest" />
                    </div>
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <input
                    required
                    className="input-wc bg-white py-2 text-xs"
                    placeholder="https://res.cloudinary.com/... or /images/sofa-green.jpg"
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  />
                  <label
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold text-forest cursor-pointer hover:underline ${
                      uploading ? 'opacity-60 pointer-events-none' : ''
                    }`}
                  >
                    <Upload size={13} />
                    {uploading ? 'Uploading to Cloudinary...' : 'Upload Image to Cloudinary (max 5 MB)'}
                    <input type="file" accept="image/*" onChange={handleImageFile} className="hidden" />
                  </label>
                </div>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-charcoal-muted mb-1.5">Or pick a built-in photo:</p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_IMAGES.map((img) => (
                    <button
                      type="button"
                      key={img.url}
                      onClick={() => setForm({ ...form, imageUrl: img.url })}
                      className={`text-[11px] px-2 py-1 rounded-md border transition-colors ${
                        form.imageUrl === img.url
                          ? 'bg-forest text-white border-forest'
                          : 'bg-white border-neutral-200 text-charcoal hover:border-forest'
                      }`}
                    >
                      {img.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1">Short Description</label>
              <input
                className="input-wc"
                placeholder="One-line highlight shown on cards and product summary"
                value={form.shortDescription}
                onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Full Description *</label>
              <textarea
                rows={3}
                required
                className="input-wc"
                placeholder="Describe materials, comfort, finish, and care details..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="flex flex-wrap gap-5 text-xs font-medium">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="accent-forest"
                  checked={form.isBestSeller}
                  onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })}
                />
                Best Seller (Homepage)
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="accent-forest"
                  checked={form.isNewArrival}
                  onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })}
                />
                New Arrival
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="accent-forest"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                />
                Featured Collection
              </label>
            </div>
            <div className="flex justify-end gap-3 pt-3 border-t border-neutral-100">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Item to Store'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
