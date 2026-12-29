import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Plus, Trash2, Upload, Loader2 } from 'lucide-react';
import api from '../../api/axios';
import { addToast } from '../../store/toastSlice';

export default function AdminCategories() {
  const dispatch = useDispatch();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', description: '', image: '/images/sofa-green.jpg' });
  const [uploading, setUploading] = useState(false);

  const load = () =>
    api
      .get('/categories?all=true')
      .then(({ data }) => setCategories(data.categories || []))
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
      fd.append('folder', 'woodcraft-furniture/categories');
      const { data } = await api.post('/upload', fd);
      setForm((prev) => ({ ...prev, image: data.url }));
      dispatch(addToast({ message: 'Category image uploaded to Cloudinary!' }));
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
      await api.post('/categories', form);
      setForm({ name: '', description: '', image: '/images/sofa-green.jpg' });
      dispatch(addToast({ message: 'Category added' }));
      load();
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    try {
      await api.delete(`/categories/${id}`);
      dispatch(addToast({ message: 'Category deleted' }));
      load();
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-bold text-charcoal">Category Management</h1>

      <form onSubmit={handleCreate} className="bg-white border border-neutral-200 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div>
          <label className="text-xs font-semibold block mb-1">Category Name *</label>
          <input required className="input-wc" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Bookshelves" />
        </div>
        <div>
          <label className="text-xs font-semibold block mb-1">Description</label>
          <input className="input-wc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-semibold">Image URL</label>
            <label className="text-[11px] font-semibold text-forest cursor-pointer inline-flex items-center gap-1 hover:underline">
              {uploading ? <Loader2 size={11} className="animate-spin" /> : <Upload size={11} />}
              {uploading ? 'Uploading...' : 'Upload'}
              <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
            </label>
          </div>
          <input className="input-wc" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
        </div>
        <button type="submit" className="btn-primary py-2.5"><Plus size={16} /> Add Category</button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <div key={cat._id} className="bg-white border border-neutral-200 rounded-2xl p-4 flex items-center gap-4">
            <img src={cat.image} alt={cat.name} className="w-16 h-16 rounded-xl object-cover bg-beige shrink-0" />
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-charcoal">{cat.name}</h3>
              <p className="text-xs text-charcoal-light">{cat.productCount || 0} products</p>
            </div>
            <button onClick={() => handleDelete(cat._id, cat.name)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
