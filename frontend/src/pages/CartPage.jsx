import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, ShieldCheck, Truck } from 'lucide-react';
import { updateCartItemQty, removeFromCart, clearCartAll } from '../store/cartSlice';
import { addToast } from '../store/toastSlice';
import PageBanner from '../components/common/PageBanner';
import { formatINR } from '../utils/format';

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, subtotal, itemCount } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);

  const shippingFee = subtotal === 0 ? 0 : subtotal >= 15000 ? 0 : 499;
  const grandTotal = subtotal + shippingFee;

  const handleQty = async (itemId, nextQty) => {
    const res = await dispatch(updateCartItemQty({ itemId, quantity: nextQty }));
    if (res.meta.requestStatus === 'rejected') {
      dispatch(addToast({ message: res.payload || 'Cannot update quantity', type: 'error' }));
    }
  };

  return (
    <div className="bg-white">
      <PageBanner
        title="Shopping Cart"
        subtitle={`${itemCount} item${itemCount === 1 ? '' : 's'} ready for your home.`}
        breadcrumbs={[{ label: 'Shopping Cart' }]}
      />

      <div className="container-wc py-12">
        {items.length === 0 ? (
          <div className="text-center py-20 bg-beige-light rounded-2xl border border-neutral-200/70">
            <ShoppingBag size={44} className="mx-auto text-neutral-300 mb-4" strokeWidth={1.5} />
            <h2 className="font-serif text-2xl font-bold text-charcoal">Your cart is empty</h2>
            <p className="text-sm text-charcoal-muted mt-2">
              Discover handcrafted furniture built for everyday comfort.
            </p>
            <Link to="/shop" className="btn-primary mt-6">
              Browse Furniture <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Items */}
            <div className="lg:col-span-8 space-y-4">
              {items.map((item) => {
                const p = item.product || {};
                const unitPrice = p.price ?? item.price ?? 0;
                return (
                  <div
                    key={item._id}
                    className="flex flex-col sm:flex-row gap-5 bg-white border border-neutral-200/80 rounded-2xl p-4"
                  >
                    <Link
                      to={`/product/${p.slug}`}
                      className="w-full sm:w-32 h-28 rounded-xl overflow-hidden bg-beige shrink-0"
                    >
                      <img
                        src={p.thumbnail || p.images?.[0]}
                        alt={p.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 flex flex-col justify-between gap-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Link
                            to={`/product/${p.slug}`}
                            className="font-semibold text-base text-charcoal hover:text-forest transition-colors"
                          >
                            {p.name}
                          </Link>
                          <div className="flex flex-wrap gap-3 text-xs text-charcoal-muted mt-1">
                            {item.selectedColor && <span>Color: {item.selectedColor}</span>}
                            {item.selectedMaterial && <span>Material: {item.selectedMaterial}</span>}
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            dispatch(removeFromCart(item._id));
                            dispatch(addToast({ message: 'Item removed from cart' }));
                          }}
                          className="text-neutral-400 hover:text-red-600 p-1"
                          aria-label="Remove item"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="inline-flex items-center border border-neutral-300 rounded-lg">
                          <button
                            onClick={() => handleQty(item._id, item.quantity - 1)}
                            className="px-2.5 py-1.5 hover:bg-beige"
                            aria-label="Decrease"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="px-3.5 text-sm font-semibold">{item.quantity}</span>
                          <button
                            onClick={() => handleQty(item._id, item.quantity + 1)}
                            className="px-2.5 py-1.5 hover:bg-beige"
                            aria-label="Increase"
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="text-lg font-bold text-charcoal">
                            {formatINR(unitPrice * item.quantity)}
                          </p>
                          <p className="text-xs text-charcoal-light">{formatINR(unitPrice)} each</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              <div className="flex items-center justify-between pt-2">
                <Link to="/shop" className="text-sm font-medium text-forest hover:underline">
                  ← Continue Shopping
                </Link>
                <button
                  onClick={() => {
                    dispatch(clearCartAll());
                    dispatch(addToast({ message: 'Cart cleared' }));
                  }}
                  className="text-sm text-charcoal-muted hover:text-red-600"
                >
                  Clear Cart
                </button>
              </div>
            </div>

            {/* Order Summary */}
            <aside className="lg:col-span-4 bg-beige-light border border-neutral-200/80 rounded-2xl p-6 space-y-5 sticky top-24">
              <h2 className="font-serif text-2xl font-bold text-charcoal">Order Summary</h2>
              <div className="space-y-3 text-sm border-b border-neutral-200 pb-4">
                <div className="flex justify-between">
                  <span className="text-charcoal-muted">Subtotal ({itemCount} items)</span>
                  <span className="font-medium text-charcoal">{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-charcoal-muted">Delivery Fee</span>
                  <span className="font-medium text-forest">
                    {shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}
                  </span>
                </div>
                {shippingFee > 0 && (
                  <p className="text-xs text-charcoal-light">
                    Add {formatINR(15000 - subtotal)} more for free delivery!
                  </p>
                )}
              </div>

              <div className="flex justify-between items-baseline">
                <span className="font-semibold text-charcoal">Total Amount</span>
                <span className="text-2xl font-bold text-forest">{formatINR(grandTotal)}</span>
              </div>
              <p className="text-[11px] text-charcoal-light -mt-3">Inclusive of all applicable taxes</p>

              <button
                onClick={() => (user ? navigate('/checkout') : navigate('/login', { state: { from: '/checkout' } }))}
                className="btn-primary w-full py-3.5"
              >
                Proceed to Checkout <ArrowRight size={16} />
              </button>

              <div className="pt-2 space-y-2 text-xs text-charcoal-muted">
                <p className="flex items-center gap-2"><Truck size={15} className="text-forest" /> Free doorstep assembly on major furniture</p>
                <p className="flex items-center gap-2"><ShieldCheck size={15} className="text-forest" /> 100% secure checkout &amp; 7-day returns</p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
