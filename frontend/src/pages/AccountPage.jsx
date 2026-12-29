import { useEffect, useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { User, Package, MapPin, LogOut, Trash2, Plus } from 'lucide-react';
import api from '../api/axios';
import PageBanner from '../components/common/PageBanner';
import { logout, updateProfile, setUserAddresses } from '../store/authSlice';
import { resetCartState } from '../store/cartSlice';
import { resetWishlist } from '../store/wishlistSlice';
import { addToast } from '../store/toastSlice';
import { formatINR, formatDate } from '../utils/format';

export default function AccountPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'profile';
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    currentPassword: '',
    newPassword: '',
  });
  const [orders, setOrders] = useState([]);
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: false,
  });
  const [showAddrForm, setShowAddrForm] = useState(false);

  useEffect(() => {
    if (activeTab === 'orders') {
      api
        .get('/orders/my-orders')
        .then(({ data }) => setOrders(data.orders || []))
        .catch(() => {});
    }
  }, [activeTab]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    const res = await dispatch(updateProfile(profileForm));
    if (res.meta.requestStatus === 'fulfilled') {
      dispatch(addToast({ message: 'Profile updated successfully' }));
      setProfileForm((f) => ({ ...f, currentPassword: '', newPassword: '' }));
    } else {
      dispatch(addToast({ message: res.payload || 'Update failed', type: 'error' }));
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/users/addresses', addrForm);
      dispatch(setUserAddresses(data.addresses));
      setShowAddrForm(false);
      setAddrForm({ label: 'Home', fullName: user?.name || '', phone: '', street: '', city: '', state: '', pincode: '', isDefault: false });
      dispatch(addToast({ message: 'Address saved' }));
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      const { data } = await api.delete(`/users/addresses/${id}`);
      dispatch(setUserAddresses(data.addresses));
      dispatch(addToast({ message: 'Address removed' }));
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    dispatch(resetCartState());
    dispatch(resetWishlist());
    navigate('/');
  };

  const statusColor = (status) => {
    if (status === 'Delivered') return 'bg-forest-soft text-forest';
    if (status === 'Cancelled') return 'bg-red-50 text-red-700';
    return 'bg-amber-50 text-amber-800';
  };

  return (
    <div className="bg-white">
      <PageBanner
        title="My Account"
        subtitle={`Hello, ${user?.name || 'Guest'}. Manage your profile, addresses, and orders.`}
        breadcrumbs={[{ label: 'My Account' }]}
      />

      <div className="container-wc py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar */}
          <aside className="lg:col-span-3 bg-beige-light border border-neutral-200 rounded-2xl p-4 space-y-1">
            {[
              { id: 'profile', label: 'Profile Settings', Icon: User },
              { id: 'orders', label: 'Order History', Icon: Package },
              { id: 'addresses', label: 'Saved Addresses', Icon: MapPin },
            ].map(({ id, label, Icon }) => (
              <button
                key={id}
                onClick={() => setSearchParams({ tab: id })}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  activeTab === id ? 'bg-forest text-white' : 'text-charcoal hover:bg-beige'
                }`}
              >
                <Icon size={17} /> {label}
              </button>
            ))}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors mt-2"
            >
              <LogOut size={17} /> Logout
            </button>
          </aside>

          {/* Main Content */}
          <div className="lg:col-span-9">
            {activeTab === 'profile' && (
              <form
                onSubmit={handleProfileSave}
                className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 space-y-5 max-w-2xl"
              >
                <h2 className="font-serif text-2xl font-bold text-charcoal">Profile Settings</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold block mb-1.5">Full Name</label>
                    <input
                      className="input-wc"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1.5">Phone</label>
                    <input
                      className="input-wc"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1.5">Email Address</label>
                  <input className="input-wc bg-beige-light" value={user?.email || ''} disabled />
                </div>

                <div className="pt-4 border-t border-neutral-100 space-y-4">
                  <h3 className="text-sm font-bold text-charcoal">Change Password (Optional)</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="password"
                      className="input-wc"
                      placeholder="Current password"
                      value={profileForm.currentPassword}
                      onChange={(e) => setProfileForm({ ...profileForm, currentPassword: e.target.value })}
                    />
                    <input
                      type="password"
                      className="input-wc"
                      placeholder="New password"
                      value={profileForm.newPassword}
                      onChange={(e) => setProfileForm({ ...profileForm, newPassword: e.target.value })}
                    />
                  </div>
                </div>

                <button type="submit" className="btn-primary">
                  Save Changes
                </button>
              </form>
            )}

            {activeTab === 'orders' && (
              <div className="space-y-4">
                <h2 className="font-serif text-2xl font-bold text-charcoal mb-2">Order History</h2>
                {orders.length === 0 ? (
                  <div className="bg-beige-light border border-neutral-200 rounded-2xl p-12 text-center">
                    <Package size={36} className="mx-auto text-neutral-300 mb-3" />
                    <p className="text-sm text-charcoal-muted">You haven’t placed any orders yet.</p>
                    <Link to="/shop" className="btn-primary mt-5">
                      Start Shopping
                    </Link>
                  </div>
                ) : (
                  orders.map((order) => (
                    <div
                      key={order._id}
                      className="bg-white border border-neutral-200 rounded-2xl p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3">
                        <div>
                          <p className="text-sm font-bold text-charcoal">{order.orderNumber}</p>
                          <p className="text-xs text-charcoal-light">Placed on {formatDate(order.createdAt)}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`text-xs font-semibold px-3 py-1 rounded-full ${statusColor(order.orderStatus)}`}>
                            {order.orderStatus}
                          </span>
                          <Link
                            to={`/track-order?order=${order.orderNumber}`}
                            className="text-xs font-semibold text-forest hover:underline"
                          >
                            Track Order →
                          </Link>
                        </div>
                      </div>
                      <div className="space-y-2.5">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-3">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-14 h-12 rounded-lg object-cover bg-beige"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-charcoal truncate">{item.name}</p>
                              <p className="text-xs text-charcoal-light">
                                Qty {item.quantity} · {formatINR(item.price)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="flex justify-between items-center text-sm pt-2 border-t border-neutral-100">
                        <span className="text-charcoal-muted">
                          Payment: <strong>{order.paymentMethod}</strong> ({order.paymentStatus})
                        </span>
                        <span className="font-bold text-forest text-base">
                          Total: {formatINR(order.totalAmount)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'addresses' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl font-bold text-charcoal">Saved Addresses</h2>
                  <button
                    onClick={() => setShowAddrForm((v) => !v)}
                    className="btn-primary py-2 px-4 text-xs"
                  >
                    <Plus size={15} /> Add Address
                  </button>
                </div>

                {showAddrForm && (
                  <form
                    onSubmit={handleAddAddress}
                    className="bg-beige-light border border-neutral-200 rounded-2xl p-6 space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        className="input-wc"
                        placeholder="Label (Home / Office)"
                        value={addrForm.label}
                        onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                      />
                      <input
                        required
                        className="input-wc"
                        placeholder="Full Name *"
                        value={addrForm.fullName}
                        onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                      />
                      <input
                        required
                        className="input-wc"
                        placeholder="Phone *"
                        value={addrForm.phone}
                        onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                      />
                    </div>
                    <input
                      required
                      className="input-wc"
                      placeholder="Street Address *"
                      value={addrForm.street}
                      onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })}
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        required
                        className="input-wc"
                        placeholder="City *"
                        value={addrForm.city}
                        onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                      />
                      <input
                        required
                        className="input-wc"
                        placeholder="State *"
                        value={addrForm.state}
                        onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                      />
                      <input
                        required
                        className="input-wc"
                        placeholder="Pincode *"
                        value={addrForm.pincode}
                        onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 text-xs font-medium">
                        <input
                          type="checkbox"
                          className="accent-forest"
                          checked={addrForm.isDefault}
                          onChange={(e) => setAddrForm({ ...addrForm, isDefault: e.target.checked })}
                        />
                        Set as default address
                      </label>
                      <button type="submit" className="btn-primary py-2 px-5 text-xs">
                        Save Address
                      </button>
                    </div>
                  </form>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(user?.addresses || []).map((addr) => (
                    <div
                      key={addr._id}
                      className="bg-white border border-neutral-200 rounded-2xl p-5 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-forest bg-forest-soft px-2.5 py-0.5 rounded">
                            {addr.label}
                          </span>
                          {addr.isDefault && (
                            <span className="text-[11px] text-charcoal-light">Default</span>
                          )}
                        </div>
                        <p className="font-semibold text-sm text-charcoal">{addr.fullName}</p>
                        <p className="text-xs text-charcoal-muted mt-1 leading-relaxed">
                          {addr.street}, {addr.city}, {addr.state} – {addr.pincode}
                        </p>
                        <p className="text-xs text-charcoal-muted mt-1">Phone: {addr.phone}</p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-neutral-100 flex justify-end">
                        <button
                          onClick={() => handleDeleteAddress(addr._id)}
                          className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline"
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
