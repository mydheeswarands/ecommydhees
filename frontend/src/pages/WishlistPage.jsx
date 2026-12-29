import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Heart, ArrowRight } from 'lucide-react';
import PageBanner from '../components/common/PageBanner';
import ProductCard from '../components/common/ProductCard';

export default function WishlistPage() {
  const { products } = useSelector((state) => state.wishlist);

  return (
    <div className="bg-white">
      <PageBanner
        title="My Wishlist"
        subtitle={`${products.length} saved furniture piece${products.length === 1 ? '' : 's'}.`}
        breadcrumbs={[{ label: 'Wishlist' }]}
      />

      <div className="container-wc py-12">
        {products.length === 0 ? (
          <div className="text-center py-20 bg-beige-light rounded-2xl border border-neutral-200/70">
            <Heart size={44} className="mx-auto text-neutral-300 mb-4" strokeWidth={1.5} />
            <h2 className="font-serif text-2xl font-bold text-charcoal">Your wishlist is empty</h2>
            <p className="text-sm text-charcoal-muted mt-2">
              Tap the heart icon on any piece to save your favorite designs.
            </p>
            <Link to="/shop" className="btn-primary mt-6">
              Explore Furniture <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
