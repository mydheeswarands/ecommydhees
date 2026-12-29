import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle2, CreditCard, Smartphone, Landmark, Banknote, Tag, Lock } from 'lucide-react';
import api from '../api/axios';
import PageBanner from '../components/common/PageBanner';
import { resetCartState } from '../store/cartSlice';
import { addToast } from '../store/toastSlice';
import { formatINR } from '../utils/format';

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { items, subtotal } = useSelector((state) => state.cart);

  const defaultAddr = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0] || {};
  const [address, setAddress] = useState({
    fullName: defaultAddr.fullName || user?.name || '',
    phone: defaultAddr.phone || user?.phone || '',
    street: defaultAddr.street || '',
    apartment: defaultAddr.apartment || '',
    city: defaultAddr.city || 'Salem',
    state: defaultAddr.state || 'Tamil Nadu',
    pincode: defaultAddr.pincode || '636006',
  });

  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [upiId, setUpiId] = useState('customer@upi');
  const [notes, setNotes] = useState('');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);

  const [placingOrder, setPlacingOrder] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const discount = appliedCoupon?.discountAmount || 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const shippingFee = discountedSubtotal === 0 ? 0 : discountedSubtotal >= 15000 ? 0 : 499;
  const totalAmount = discountedSubtotal + shippingFee;

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    try {
      const { data } = await api.post('/coupons/validate', {
        code: couponInput.trim(),
        orderAmount: subtotal,
      });
      setAppliedCoupon(data.coupon);
      dispatch(addToast({ message: `Coupon ${data.coupon.code} applied!` }));
    } catch (err) {
      setAppliedCoupon(null);
      dispatch(addToast({ message: err.message, type: 'error' }));
    } finally {
      setCouponLoading(false);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;
    setPlacingOrder(true);
    try {
      const payload = {
        shippingAddress: address,
        paymentMethod,
        couponCode: appliedCoupon?.code || '',
        notes,
        paymentDetails: paymentMethod === 'UPI' ? { upiId } : {},
        items: items.map((i) => ({
          productId: i.product._id,
          quantity: i.quantity,
          selectedColor: i.selectedColor,
          selectedMaterial: i.selectedMaterial,
        })),
      };
      const { data } = await api.post('/orders', payload);
      localStorage.removeItem('woodcraft_guest_cart');
      dispatch(resetCartState());
      setConfirmedOrder(data.order);
      dispatch(addToast({ message: `Order ${data.order.orderNumber} placed successfully!` }));
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    } finally {
      setPlacingOrder(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="container-wc py-20 max-w-2xl text-center">
        <div className="bg-beige-light border border-neutral-200 rounded-3xl p-10 space-y-5">
          <div className="h-16 w-16 rounded-full bg-forest text-white flex items-center justify-center mx-auto">
            <CheckCircle2 size={34} />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">Order Confirmed!</h1>
          <p className="text-sm text-charcoal-muted">
            Thank you for choosing WoodCraft Furniture. Your order has been saved and inventory updated.
          </p>
          <div className="bg-white rounded-2xl border border-neutral-200 p-5 text-sm text-left space-y-2">
            <div className="flex justify-between">
              <span className="text-charcoal-muted">Order Number</span>
              <span className="font-bold text-forest">{confirmedOrder.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-charcoal-muted">Tracking ID</span>
              <span className="font-semibold text-charcoal">{confirmedOrder.trackingNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-charcoal-muted">Payment Method</span>
              <span className="font-medium text-charcoal">
                {confirmedOrder.paymentMethod} ({confirmedOrder.paymentStatus})
              </span>
            </div>
            <div className="flex justify-between border-t border-neutral-100 pt-2">
              <span className="font-semibold text-charcoal">Total Paid</span>
              <span className="font-bold text-lg text-forest">{formatINR(confirmedOrder.totalAmount)}</span>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to={`/track-order?order=${confirmedOrder.orderNumber}`} className="btn-primary">
              Track Order
            </Link>
            <Link to="/account?tab=orders" className="btn-outline">
              View Order History
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-wc py-24 text-center">
        <h2 className="font-serif text-3xl font-bold">Nothing to checkout</h2>
        <Link to="/shop" className="btn-primary mt-6">
          Shop Furniture
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <PageBanner
        title="Checkout"
        subtitle="Complete your delivery and payment details securely."
        breadcrumbs={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]}
      />

      <form onSubmit={handlePlaceOrder} className="container-wc py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Forms */}
          <div className="lg:col-span-7 space-y-6">
            {/* Saved Address Picker */}
            {user?.addresses?.length > 0 && (
              <div className="bg-beige-light/70 border border-neutral-200 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-charcoal mb-3">Saved Addresses</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {user.addresses.map((a) => (
                    <button
                      type="button"
                      key={a._id}
                      onClick={() =>
                        setAddress({
                          fullName: a.fullName,
                          phone: a.phone,
                          street: a.street,
                          apartment: a.apartment || '',
                          city: a.city,
                          state: a.state,
                          pincode: a.pincode,
                        })
                      }
                      className="text-left p-3.5 bg-white border border-neutral-200 rounded-xl hover:border-forest text-xs transition-colors"
                    >
                      <span className="font-semibold text-forest">{a.label}</span>
                      <p className="font-medium text-charcoal mt-1">{a.fullName}</p>
                      <p className="text-charcoal-muted mt-0.5">{a.street}, {a.city} – {a.pincode}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Shipping Address */}
            <div className="bg-white border border-neutral-200 rounded-2xl p-6 space-y-4">
              <h2 className="font-serif text-2xl font-bold text-charcoal">Shipping Address</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold block mb-1">Full Name *</label>
                  <input
                    required
                    className="input-wc"
                    value={address.fullName}
                    onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Phone Number *</label>
                  <input
                    required
                    className="input-wc"
                    value={address.phone}
                    onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Street Address *</label>
                <input
                  required
                  className="input-wc"
                  placeholder="House no., Building, Street"
                  value={address.street}
                  onChange={(e) => setAddress({ ...address, street: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold block mb-1">City *</label>
                  <input
                    required
                    className="input-wc"
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">State *</label>
                  <input
                    required
                    className="input-wc"
                    value={address.state}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Pincode *</label>
                  <input
                    required
                    className="input-wc"
                    value={address.pincode}
                    onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Delivery Notes (Optional)</label>
                <textarea
                  rows={2}
                  className="input-wc"
                  placeholder="Gate code, preferred delivery slot, etc."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white border border-neutral-200 rounded-2xl p-6 space-y-4">
              <h2 className="font-serif text-2xl font-bold text-charcoal">Payment Method</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'UPI', label: 'UPI (GPay / PhonePe)', Icon: Smartphone },
                  { id: 'CARD', label: 'Credit / Debit Card', Icon: CreditCard },
                  { id: 'NETBANKING', label: 'Net Banking', Icon: Landmark },
                  { id: 'COD', label: 'Cash on Delivery', Icon: Banknote },
                ].map(({ id, label, Icon }) => (
                  <button
                    type="button"
                    key={id}
                    onClick={() => setPaymentMethod(id)}
                    className={`flex items-center gap-3 p-4 rounded-xl border text-sm font-medium transition-colors ${
                      paymentMethod === id
                        ? 'border-forest bg-forest-soft text-forest'
                        : 'border-neutral-200 text-charcoal hover:border-forest/50'
                    }`}
                  >
                    <Icon size={18} />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              {paymentMethod === 'UPI' && (
                <div className="pt-2">
                  <label className="text-xs font-semibold block mb-1">UPI ID</label>
                  <input
                    className="input-wc"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@okaxis"
                  />
                </div>
              )}
              {paymentMethod === 'CARD' && (
                <p className="text-xs text-charcoal-muted bg-beige-light rounded-lg p-3">
                  WoodCraft Pay Test Mode: Card payment is verified immediately without charging a real card.
                </p>
              )}
            </div>
          </div>

          {/* Right Order Summary */}
          <aside className="lg:col-span-5 bg-beige-light border border-neutral-200 rounded-2xl p-6 space-y-5 sticky top-24">
            <h2 className="font-serif text-2xl font-bold text-charcoal">Order Summary</h2>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item._id} className="flex items-center gap-3">
                  <img
                    src={item.product?.thumbnail || item.product?.images?.[0]}
                    alt={item.product?.name}
                    className="w-14 h-12 rounded-lg object-cover bg-beige shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-charcoal truncate">{item.product?.name}</p>
                    <p className="text-xs text-charcoal-light">
                      Qty {item.quantity} · {item.selectedColor}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-charcoal">
                    {formatINR((item.product?.price ?? item.price) * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            {/* Coupon */}
            <div className="pt-3 border-t border-neutral-200">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                  <input
                    className="input-wc pl-9 uppercase"
                    placeholder="Coupon code (WOODCRAFT10)"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  disabled={couponLoading}
                  className="btn-outline px-4 py-2 text-xs"
                >
                  Apply
                </button>
              </div>
              {appliedCoupon && (
                <div className="flex items-center justify-between text-xs text-forest font-medium mt-2">
                  <span>✓ {appliedCoupon.code} applied ({appliedCoupon.description})</span>
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedCoupon(null);
                      setCouponInput('');
                    }}
                    className="underline"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-2.5 text-sm border-t border-neutral-200 pt-4">
              <div className="flex justify-between">
                <span className="text-charcoal-muted">Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-forest font-medium">
                  <span>Coupon Discount</span>
                  <span>−{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-charcoal-muted">Delivery</span>
                <span className="text-forest font-medium">
                  {shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between items-baseline border-t border-neutral-200 pt-3">
                <span className="font-bold text-charcoal">Grand Total</span>
                <span className="text-2xl font-bold text-forest">{formatINR(totalAmount)}</span>
              </div>
            </div>

            <button type="submit" disabled={placingOrder} className="btn-primary w-full py-3.5 text-base">
              <Lock size={16} />
              {placingOrder ? 'Processing Order...' : `Place Order · ${formatINR(totalAmount)}`}
            </button>
          </aside>
        </div>
      </form>
    </div>
  );
}
