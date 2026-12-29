import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateProfile } from '../../store/authSlice';
import { addToast } from '../../store/toastSlice';

export default function AdminProfile() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    currentPassword: '',
    newPassword: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await dispatch(updateProfile(form));
    if (res.meta.requestStatus === 'fulfilled') {
      dispatch(addToast({ message: 'Admin profile updated' }));
      setForm((f) => ({ ...f, currentPassword: '', newPassword: '' }));
    } else {
      dispatch(addToast({ message: res.payload || 'Update failed', type: 'error' }));
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="font-serif text-3xl font-bold text-charcoal">Admin Profile</h1>
      <form onSubmit={handleSubmit} className="bg-white border border-neutral-200 rounded-2xl p-6 space-y-4">
        <div>
          <label className="text-xs font-semibold block mb-1">Full Name</label>
          <input className="input-wc" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label className="text-xs font-semibold block mb-1">Email</label>
          <input className="input-wc bg-beige-light" value={user?.email || ''} disabled />
        </div>
        <div>
          <label className="text-xs font-semibold block mb-1">Phone</label>
          <input className="input-wc" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        <div className="pt-3 border-t border-neutral-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input type="password" className="input-wc" placeholder="Current Password" value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} />
          <input type="password" className="input-wc" placeholder="New Password" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} />
        </div>
        <button type="submit" className="btn-primary">Update Profile</button>
      </form>
    </div>
  );
}
