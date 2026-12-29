import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { addToCart } from '../../store/cartSlice';
import { toggleWishlist } from '../../store/wishlistSlice';
import { addToast } from '../../store/toastSlice';
import { formatINR, getDiscountPercent } from '../../utils/format';

export default function ProductCard({ product, view = 'grid', fullWidthButton = false }) {
  const dispatch = useDispatch();
  const wishlistProducts = useSelector((state) => state.wishlist.products);
  const isWishlisted = wishlistProducts.some((p) => p._id === product._id);
  const discount = product.discountPercent || getDiscountPercent(product.price, product.originalPrice);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock < 1) {
      dispatch(addToast({ message: 'Out of stock', type: 'error' }));
      return;
    }
    const res = await dispatch(addToCart({ product, quantity: 1 }));
    if (res.meta.requestStatus === 'fulfilled') {
      dispatch(addToast({ message: `Added ${product.name} to cart` }));
    } else {
      dispatch(addToast({ message: res.payload || 'Could not add to cart', type: 'error' }));
    }
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = await dispatch(toggleWishlist(product));
    if (res.meta.requestStatus === 'fulfilled') {
      dispatch(
        addToast({
          message: res.payload.added
            ? `Saved ${product.name} to wishlist`
            : `Removed ${product.name} from wishlist`,
        })
      );
    }
  };

  if (view === 'list') {
    return (
      <Link
        to={`/product/${product.slug}`}
        className="group flex flex-col sm:flex-row gap-5 bg-white border border-neutral-200/80 rounded-2xl p-4 hover:shadow-card-hover transition-all duration-300"
      >
        <div className="relative w-full sm:w-60 h-48 rounded-xl overflow-hidden bg-[#F7F4EE] shrink-0">
          <img
            src={product.thumbnail || product.images?.[0]}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <button
            onClick={handleWishlist}
            aria-label="Toggle wishlist"
            className="absolute top-3 right-3 h-8 w-8 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-sm transition-colors"
          >
            <Heart
              size={16}
              className={isWishlisted ? 'fill-forest text-forest' : 'text-charcoal hover:text-forest'}
            />
          </button>
        </div>
        <div className="flex-1 flex flex-col justify-between py-1">
          <div>
            <p className="text-xs font-medium text-wood uppercase tracking-wider mb-1">
              {product.category?.name || 'Furniture'}
            </p>
            <h3 className="text-lg font-semibold text-charcoal group-hover:text-forest transition-colors">
              {product.name}
            </h3>
            <div className="flex items-center gap-1.5 mt-1.5 text-xs">
              <Star size={14} className="fill-amber-400 text-amber-400" />
              <span className="font-semibold text-charcoal">{Number(product.rating || 4.7).toFixed(1)}</span>
              <span className="text-charcoal-light">({product.numReviews || 0} reviews)</span>
            </div>
            <p className="mt-2.5 text-sm text-charcoal-muted line-clamp-2">
              {product.shortDescription || product.description}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-neutral-100">
            <div className="flex items-center gap-2.5">
              <span className="text-xl font-bold text-charcoal">{formatINR(product.price)}</span>
              {product.originalPrice > product.price && (
                <span className="text-sm text-neutral-400 line-through">
                  {formatINR(product.originalPrice)}
                </span>
              )}
              {discount > 0 && (
                <span className="bg-forest text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-md">
                  {discount}% OFF
                </span>
              )}
            </div>
            <button
              onClick={handleAddToCart}
              disabled={product.stock < 1}
              className="inline-flex items-center gap-2 border border-charcoal/25 hover:border-forest hover:bg-forest hover:text-white text-charcoal text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              <ShoppingCart size={15} />
              {product.stock < 1 ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/product/${product.slug}`}
      className="group bg-white border border-neutral-200/80 rounded-2xl p-2.5 flex flex-col shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:shadow-card-hover hover:border-neutral-300/90 transition-all duration-300"
    >
      <div className="relative aspect-[16/11] w-full rounded-xl overflow-hidden bg-[#F5F2EC]">
        <img
          src={product.thumbnail || product.images?.[0]}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <button
          onClick={handleWishlist}
          aria-label="Toggle wishlist"
          className="absolute top-2.5 right-2.5 h-8 w-8 rounded-full bg-white/85 hover:bg-white flex items-center justify-center shadow-sm transition-colors"
        >
          <Heart
            size={15}
            strokeWidth={1.9}
            className={isWishlisted ? 'fill-forest text-forest' : 'text-charcoal hover:text-forest'}
          />
        </button>
        {product.stock < 1 && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
            <span className="bg-charcoal text-white text-xs font-semibold px-3 py-1 rounded-full">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col px-1.5 pt-3 pb-1">
        <h3 className="text-[14.5px] font-bold text-charcoal line-clamp-1 group-hover:text-forest transition-colors">
          {product.name}
        </h3>

        <div className="flex items-center gap-1 mt-1 text-[11.5px]">
          <Star size={12.5} className="fill-amber-400 text-amber-400" />
          <span className="font-semibold text-charcoal">{Number(product.rating || 4.7).toFixed(1)}</span>
          <span className="text-charcoal-light">({product.numReviews || 0})</span>
        </div>

        <div className="flex items-center justify-between gap-2 mt-1.5">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-[16px] font-extrabold text-charcoal">{formatINR(product.price)}</span>
            {product.originalPrice > product.price && (
              <span className="text-[11.5px] text-neutral-400 line-through">
                {formatINR(product.originalPrice)}
              </span>
            )}
          </div>
          {discount > 0 && (
            <span className="bg-forest text-white text-[10px] font-bold px-2 py-0.5 rounded-[5px] shrink-0 tracking-wide">
              {discount}% OFF
            </span>
          )}
        </div>

        <div className={`mt-3 pt-0.5 flex ${fullWidthButton ? 'justify-stretch' : 'justify-end'}`}>
          <button
            onClick={handleAddToCart}
            disabled={product.stock < 1}
            className={`${
              fullWidthButton ? 'w-full' : ''
            } inline-flex items-center justify-center gap-1.5 border border-charcoal/25 bg-white text-charcoal text-[11.5px] font-semibold px-3.5 py-1.5 rounded-lg hover:bg-forest hover:text-white hover:border-forest transition-colors duration-200 disabled:opacity-50`}
          >
            <ShoppingCart size={13} strokeWidth={1.9} />
            {product.stock < 1 ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </Link>
  );
}
