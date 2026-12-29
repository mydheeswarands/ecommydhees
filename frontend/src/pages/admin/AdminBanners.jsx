import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Plus, Trash2, Upload, Loader2 } from 'lucide-react';
import api from '../../api/axios';
import { addToast } from '../../store/toastSlice';

export default function AdminBanners() {
  const dispatch = useDispatch();
  const [banners, setBanners] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    eyebrow: '',
    image: '/images/hero-living.jpg',
    placement: 'hero',
    ctaText: 'Shop Now',
    ctaLink: '/shop',
  });

  const load = () =>
    api
      .get('/banners?all=true')
      .then(({ data }) => setBanners(data.banners || []))
      .catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      fd.append('folder', 'woodcraft-furniture/banners');
      const { data } = await api.post('/upload', fd);
      setForm((prev) => ({ ...prev, image: data.url }));
      dispatch(addToast({ message: 'Banner uploaded to Cloudinary!' }));
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/banners', form);
      dispatch(addToast({ message: 'Banner added' }));
      setForm({ ...form, title: '', subtitle: '' });
      load();
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    }
  };

  const remove = async (id) => {
    await api.delete(`/banners/${id}`);
    dispatch(addToast({ message: 'Banner deleted' }));
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-bold text-charcoal">Banner Management</h1>
      <form onSubmit={handleCreate} className="bg-white border border-neutral-200 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <input required className="input-wc" placeholder="Banner Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <input className="input-wc" placeholder="Subtitle" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
        <select className="input-wc" value={form.placement} onChange={(e) => setForm({ ...form, placement: e.target.value })}>
          <option value="hero">Hero Banner</option>
          <option value="featured">Featured Collection</option>
          <option value="promo">Promotional Banner</option>
          <option value="announcement">Announcement Bar</option>
        </select>
        <div className="flex gap-2">
          <input required={form.placement !== 'announcement'} className="input-wc flex-1" placeholder="Image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
          <label className="btn-outline px-3 py-2 text-xs cursor-pointer shrink-0">
            {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
            <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          </label>
        </div>
        <input className="input-wc" placeholder="CTA Link (/shop)" value={form.ctaLink} onChange={(e) => setForm({ ...form, ctaLink: e.target.value })} />
        <button type="submit" className="btn-primary py-2.5"><Plus size={16} /> Add Banner</button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {banners.map((b) => (
          <div key={b._id} className="bg-white border border-neutral-200 rounded-2xl overflow-hidden flex">
            {b.placement !== 'announcement' && (
              <img src={b.image} alt={b.title} className="w-32 object-cover bg-beige shrink-0" />
            )}
            <div className="p-4 flex-1 flex justify-between items-start gap-2">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-forest bg-forest-soft px-2 py-0.5 rounded">{b.placement}</span>
                <h3 className="text-sm font-semibold text-charcoal mt-1.5">{b.title}</h3>
                {b.subtitle && <p className="text-xs text-charcoal-muted mt-0.5 line-clamp-2">{b.subtitle}</p>}
              </div>
              <button onClick={() => remove(b._id)} className="text-red-600 p-1.5 hover:bg-red-50 rounded-lg shrink-0">
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
