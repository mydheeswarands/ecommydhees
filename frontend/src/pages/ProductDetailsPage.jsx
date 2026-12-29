import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ChevronRight,
  Star,
  Heart,
  ShoppingCart,
  Minus,
  Plus,
  Truck,
  ShieldCheck,
  RotateCcw,
  CreditCard,
  MapPin,
  Check,
  Maximize2,
  X,
} from 'lucide-react';
import api from '../api/axios';
import { addToCart } from '../store/cartSlice';
import { toggleWishlist } from '../store/wishlistSlice';
import { addToast } from '../store/toastSlice';
import ProductCard from '../components/common/ProductCard';
import RatingStars from '../components/common/RatingStars';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { formatINR, formatDate, getDiscountPercent } from '../utils/format';

export default function ProductDetailsPage() {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const wishlistProducts = useSelector((state) => state.wishlist.products);

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeImage, setActiveImage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedMaterial, setSelectedMaterial] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');

  const [pincode, setPincode] = useState('636006');
  const [deliveryLabel, setDeliveryLabel] = useState('Salem – 636006');
  const [editingPin, setEditingPin] = useState(false);

  // Review form
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    api
      .get(`/products/${slug}`)
      .then(({ data }) => {
        setProduct(data.product);
        setRelated(data.related || []);
        setActiveImage(0);
        setQuantity(1);
        setSelectedColor(data.product.colors?.[0]?.name || '');
        setSelectedMaterial(data.product.materials?.[0] || data.product.primaryMaterial || '');
        return api.get(`/reviews/product/${data.product._id}`);
      })
      .then((revRes) => {
        if (revRes?.data?.reviews) setReviews(revRes.data.reviews);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <LoadingSpinner label="Loading furniture details..." />;
  if (!product) {
    return (
      <div className="container-wc py-24 text-center">
        <h2 className="font-serif text-3xl font-bold text-charcoal">Product Not Found</h2>
        <Link to="/shop" className="btn-primary mt-6">
          Back to Shop
        </Link>
      </div>
    );
  }

  const images = product.images?.length ? product.images : [product.thumbnail];
  const selectedColorObj = product.colors?.find((c) => c.name === selectedColor);
  const displayImage = selectedColorObj?.image && images[activeImage] === selectedColorObj.image
    ? selectedColorObj.image
    : images[activeImage];
  const discount = product.discountPercent || getDiscountPercent(product.price, product.originalPrice);
  const isWishlisted = wishlistProducts.some((p) => p._id === product._id);

  const handleSelectColor = (colorObj) => {
    setSelectedColor(colorObj.name);
    if (colorObj.image) {
      const idx = images.findIndex((img) => img === colorObj.image);
      if (idx >= 0) {
        setActiveImage(idx);
      }
    }
  };

  const handleSelectThumbnail = (idx) => {
    setActiveImage(idx);
    const matchedColor = product.colors?.find((c) => c.image && c.image === images[idx]);
    if (matchedColor) {
      setSelectedColor(matchedColor.name);
    }
  };

  const handleAddToCart = async () => {
    if (product.stock < 1) return;
    const res = await dispatch(
      addToCart({ product, quantity, selectedColor, selectedMaterial })
    );
    if (res.meta.requestStatus === 'fulfilled') {
      dispatch(addToast({ message: `Added ${quantity} × ${product.name} to cart` }));
    } else {
      dispatch(addToast({ message: res.payload || 'Could not add to cart', type: 'error' }));
    }
  };

  const handleToggleWishlist = async () => {
    const res = await dispatch(toggleWishlist(product));
    if (res.meta.requestStatus === 'fulfilled') {
      dispatch(
        addToast({
          message: res.payload.added ? 'Saved to wishlist' : 'Removed from wishlist',
        })
      );
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      dispatch(addToast({ message: 'Please log in to submit a review', type: 'error' }));
      return;
    }
    setSubmittingReview(true);
    try {
      const { data } = await api.post(`/reviews/product/${product._id}`, reviewForm);
      setReviews((prev) => {
        const filtered = prev.filter((r) => r.user !== user._id);
        return [data.review, ...filtered];
      });
      setReviewForm({ rating: 5, title: '', comment: '' });
      dispatch(addToast({ message: 'Thank you for your review!' }));
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="bg-white">
      <div className="container-wc py-6 sm:py-8">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-1.5 text-xs text-charcoal-muted mb-6">
          <Link to="/" className="hover:text-forest">Home</Link>
          <ChevronRight size={13} />
          <Link to="/shop" className="hover:text-forest">Shop</Link>
          <ChevronRight size={13} />
          {product.category && (
            <>
              <Link to={`/shop?category=${product.category.slug}`} className="hover:text-forest">
                {product.category.name}
              </Link>
              <ChevronRight size={13} />
            </>
          )}
          <span className="text-charcoal font-medium">{product.name}</span>
        </nav>

        {/* Main 3-column layout matching reference image 3 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Gallery */}
          <div className="lg:col-span-6 flex flex-col-reverse sm:flex-row gap-3.5">
            {images.length > 1 && (
              <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-y-auto no-scrollbar sm:w-20 shrink-0">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => handleSelectThumbnail(i)}
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-all bg-beige ${
                      i === activeImage ? 'border-forest' : 'border-neutral-200 hover:border-neutral-400'
                    }`}
                  >
                    <img src={img} alt={`${product.name} ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            <div className="relative flex-1 aspect-[4/3] sm:aspect-[5/4] rounded-2xl overflow-hidden bg-beige border border-neutral-100">
              <img
                src={displayImage}
                alt={`${product.name} - ${selectedColor}`}
                className="w-full h-full object-cover transition-all duration-300"
              />
              {selectedColor && (
                <span className="absolute bottom-3.5 left-3.5 inline-flex items-center gap-2 bg-white/92 backdrop-blur-sm text-charcoal text-xs font-semibold px-3 py-1.5 rounded-full shadow-sm border border-neutral-200/70">
                  {selectedColorObj?.hex && (
                    <span
                      className="h-3 w-3 rounded-full border border-neutral-300"
                      style={{ backgroundColor: selectedColorObj.hex }}
                    />
                  )}
                  Color: {selectedColor}
                </span>
              )}
              <button
                onClick={() => setLightboxOpen(true)}
                aria-label="Zoom image"
                className="absolute top-3.5 right-3.5 h-9 w-9 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-sm text-charcoal"
              >
                <Maximize2 size={16} />
              </button>
            </div>
          </div>

          {/* Info Column */}
          <div className="lg:col-span-4 space-y-5">
            <div>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">{product.name}</h1>
              <div className="flex items-center gap-2.5 mt-2 text-xs text-charcoal-muted">
                <span className="inline-flex items-center gap-1 font-semibold text-charcoal">
                  <Star size={14} className="fill-amber-400 text-amber-400" />
                  {Number(product.rating || 4.8).toFixed(1)}
                </span>
                <span>({product.numReviews || reviews.length} Reviews)</span>
                <span className="text-neutral-300">|</span>
                <span>{product.soldCount || 120}+ Sold</span>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-3xl font-bold text-charcoal">{formatINR(product.price)}</span>
                {product.originalPrice > product.price && (
                  <span className="text-base text-neutral-400 line-through">
                    {formatINR(product.originalPrice)}
                  </span>
                )}
                {discount > 0 && (
                  <span className="bg-forest text-white text-xs font-semibold px-2.5 py-1 rounded-md">
                    {discount}% OFF
                  </span>
                )}
              </div>
              <p className="text-xs text-charcoal-light mt-1">Inclusive of all taxes</p>
            </div>

            <p className="text-sm text-charcoal-muted leading-relaxed">
              {product.shortDescription || product.description}
            </p>

            {/* Color Swatches */}
            {product.colors?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-charcoal mb-2">
                  Color: <span className="font-normal text-charcoal-muted">{selectedColor}</span>
                </p>
                <div className="flex items-center gap-2.5">
                  {product.colors.map((c) => (
                    <button
                      key={c.name}
                      onClick={() => handleSelectColor(c)}
                      title={c.name}
                      className={`h-8 w-8 rounded-lg border transition-all ${
                        selectedColor === c.name
                          ? 'ring-2 ring-forest ring-offset-2 border-forest'
                          : 'border-neutral-300 hover:scale-105'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Material Pills */}
            {product.materials?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-charcoal mb-2">
                  Material: <span className="font-normal text-charcoal-muted">{selectedMaterial}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.materials.map((mat) => (
                    <button
                      key={mat}
                      onClick={() => setSelectedMaterial(mat)}
                      className={`px-4 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        selectedMaterial === mat
                          ? 'border-forest bg-forest-soft text-forest'
                          : 'border-neutral-200 text-charcoal hover:border-forest'
                      }`}
                    >
                      {mat}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold text-charcoal">Quantity:</span>
              <div className="inline-flex items-center border border-neutral-300 rounded-lg">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-2 text-charcoal hover:bg-beige transition-colors"
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span className="px-4 text-sm font-semibold">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(product.stock || 10, q + 1))}
                  className="px-3 py-2 text-charcoal hover:bg-beige transition-colors"
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>
              <span className="text-xs text-charcoal-light">
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
              </span>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                onClick={handleAddToCart}
                disabled={product.stock < 1}
                className="btn-primary py-3.5"
              >
                <ShoppingCart size={17} />
                {product.stock < 1 ? 'Out of Stock' : 'Add to Cart'}
              </button>
              <button
                onClick={handleToggleWishlist}
                className={`btn-outline py-3.5 ${
                  isWishlisted ? 'border-forest text-forest bg-forest-soft' : ''
                }`}
              >
                <Heart size={17} className={isWishlisted ? 'fill-forest text-forest' : ''} />
                {isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}
              </button>
            </div>

            {/* Pincode & Delivery */}
            <div className="space-y-2.5 pt-2">
              <div className="flex items-center justify-between text-xs text-charcoal">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={14} className="text-forest" />
                  Delivery to <strong>{deliveryLabel}</strong>
                </span>
                <button
                  onClick={() => setEditingPin((v) => !v)}
                  className="text-forest underline font-medium"
                >
                  Change
                </button>
              </div>
              {editingPin && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (/^\d{6}$/.test(pincode)) {
                      setDeliveryLabel(`PIN ${pincode}`);
                      setEditingPin(false);
                      dispatch(addToast({ message: `Delivery available to ${pincode}` }));
                    } else {
                      dispatch(addToast({ message: 'Enter a valid 6-digit pincode', type: 'error' }));
                    }
                  }}
                  className="flex gap-2"
                >
                  <input
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="Enter 6-digit pincode"
                    className="input-wc py-1.5 text-xs"
                  />
                  <button type="submit" className="btn-primary py-1.5 px-4 text-xs">
                    Check
                  </button>
                </form>
              )}
              <div className="flex items-center gap-2.5 bg-forest-soft text-forest text-xs font-medium px-3.5 py-2.5 rounded-lg">
                <Truck size={15} />
                <span>Estimated Delivery: <strong>{product.deliveryDays || '3 – 5 Business Days'}</strong></span>
              </div>
            </div>
          </div>

          {/* Right Trust Rail */}
          <div className="lg:col-span-2 bg-beige-light border border-neutral-200/70 rounded-2xl p-5 space-y-5">
            {[
              { Icon: Truck, title: 'Free Delivery', sub: 'Across India' },
              { Icon: ShieldCheck, title: product.warranty || '1 Year Warranty', sub: 'On manufacturing defects' },
              { Icon: RotateCcw, title: 'Easy Returns', sub: 'Within 7 days' },
              { Icon: CreditCard, title: 'Secure Payment', sub: '100% safe & secure' },
            ].map(({ Icon, title, sub }, idx) => (
              <div
                key={title}
                className={`flex items-start gap-3 ${idx > 0 ? 'pt-4 border-t border-neutral-200/70' : ''}`}
              >
                <Icon size={20} strokeWidth={1.6} className="text-forest shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-charcoal">{title}</p>
                  <p className="text-[11px] text-charcoal-muted mt-0.5">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-14 border-t border-neutral-200">
          <div className="flex gap-7 overflow-x-auto no-scrollbar border-b border-neutral-200">
            {[
              { id: 'description', label: 'Description' },
              { id: 'specifications', label: 'Specifications' },
              { id: 'reviews', label: `Reviews (${reviews.length})` },
              { id: 'faqs', label: 'FAQs' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-forest text-forest'
                    : 'border-transparent text-charcoal-muted hover:text-charcoal'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="py-8">
            {activeTab === 'description' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div>
                  <p className="text-sm text-charcoal-muted leading-relaxed">{product.description}</p>
                  {product.features?.length > 0 && (
                    <ul className="mt-5 space-y-2.5">
                      {product.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-2.5 text-sm text-charcoal">
                          <Check size={16} className="text-forest shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="bg-beige-light border border-neutral-200/70 rounded-2xl p-6">
                  <h4 className="text-sm font-semibold text-charcoal mb-4">Product Dimensions</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: 'Width', value: product.dimensions?.width || '—' },
                      { label: 'Depth', value: product.dimensions?.depth || '—' },
                      { label: 'Height', value: product.dimensions?.height || '—' },
                      { label: 'Weight', value: product.dimensions?.weight || '—' },
                    ].map((d) => (
                      <div key={d.label} className="bg-white rounded-xl p-3.5 border border-neutral-200/60">
                        <p className="text-[11px] uppercase tracking-wider text-charcoal-light">{d.label}</p>
                        <p className="text-base font-bold text-forest mt-1">{d.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'specifications' && (
              <div className="max-w-2xl border border-neutral-200 rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <tbody>
                    <tr className="border-b border-neutral-200 bg-beige-light/60">
                      <td className="px-4 py-3 font-medium text-charcoal-muted w-48">SKU</td>
                      <td className="px-4 py-3 text-charcoal font-medium">{product.sku}</td>
                    </tr>
                    <tr className="border-b border-neutral-200">
                      <td className="px-4 py-3 font-medium text-charcoal-muted">Primary Material</td>
                      <td className="px-4 py-3 text-charcoal">{product.primaryMaterial}</td>
                    </tr>
                    {(product.specifications || []).map((spec, idx) => (
                      <tr
                        key={spec.label}
                        className={`border-b border-neutral-200 last:border-0 ${idx % 2 === 0 ? 'bg-beige-light/60' : ''}`}
                      >
                        <td className="px-4 py-3 font-medium text-charcoal-muted">{spec.label}</td>
                        <td className="px-4 py-3 text-charcoal">{spec.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-7 space-y-4">
                  {reviews.length === 0 ? (
                    <p className="text-sm text-charcoal-muted">No reviews yet. Be the first to review this piece!</p>
                  ) : (
                    reviews.map((rev) => (
                      <div key={rev._id} className="border border-neutral-200/80 rounded-xl p-5 bg-beige-light/40">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-charcoal">{rev.userName}</p>
                            <RatingStars rating={rev.rating} size={13} />
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-charcoal-light">{formatDate(rev.createdAt)}</p>
                            {rev.isVerifiedPurchase && (
                              <span className="inline-block text-[10px] font-semibold text-forest bg-forest-soft px-2 py-0.5 rounded mt-1">
                                Verified Purchase
                              </span>
                            )}
                          </div>
                        </div>
                        {rev.title && <h4 className="text-sm font-semibold text-charcoal mt-3">{rev.title}</h4>}
                        <p className="text-sm text-charcoal-muted mt-1.5 leading-relaxed">{rev.comment}</p>
                      </div>
                    ))
                  )}
                </div>

                <div className="lg:col-span-5">
                  <form
                    onSubmit={handleReviewSubmit}
                    className="bg-beige-light border border-neutral-200/80 rounded-2xl p-6 space-y-4"
                  >
                    <h3 className="font-serif text-xl font-bold text-charcoal">Write a Review</h3>
                    <div>
                      <label className="text-xs font-semibold text-charcoal block mb-1.5">Your Rating</label>
                      <div className="flex gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            type="button"
                            key={star}
                            onClick={() => setReviewForm((f) => ({ ...f, rating: star }))}
                          >
                            <Star
                              size={22}
                              className={
                                star <= reviewForm.rating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'fill-neutral-200 text-neutral-300'
                              }
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-charcoal block mb-1.5">Headline</label>
                      <input
                        className="input-wc"
                        placeholder="Summarize your experience"
                        value={reviewForm.title}
                        onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-charcoal block mb-1.5">Review *</label>
                      <textarea
                        rows={4}
                        required
                        className="input-wc"
                        placeholder="Share what you love about this furniture..."
                        value={reviewForm.comment}
                        onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                      />
                    </div>
                    <button type="submit" disabled={submittingReview} className="btn-primary w-full">
                      {submittingReview ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </form>
                </div>
              </div>
            )}

            {activeTab === 'faqs' && (
              <div className="max-w-2xl space-y-3">
                {(product.faqs || []).map((faq) => (
                  <div key={faq.question} className="border border-neutral-200 rounded-xl p-5 bg-beige-light/40">
                    <h4 className="text-sm font-semibold text-charcoal">{faq.question}</h4>
                    <p className="text-sm text-charcoal-muted mt-1.5 leading-relaxed">{faq.answer}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* You May Also Like */}
        {related.length > 0 && (
          <section className="mt-8 pt-10 border-t border-neutral-200 pb-8">
            <div className="flex items-end justify-between mb-6">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">You May Also Like</h2>
              <Link to="/shop" className="text-sm font-medium text-charcoal hover:text-forest">
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {related.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-5 right-5 text-white/80 hover:text-white"
            aria-label="Close zoom"
          >
            <X size={28} />
          </button>
          <img
            src={images[activeImage]}
            alt={product.name}
            className="max-h-[88vh] max-w-[92vw] rounded-xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
