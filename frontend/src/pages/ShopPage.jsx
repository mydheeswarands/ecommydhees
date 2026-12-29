import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  LayoutGrid,
  List,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  X,
  Star,
} from 'lucide-react';
import api from '../api/axios';
import PageBanner from '../components/common/PageBanner';
import ProductCard from '../components/common/ProductCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { FALLBACK_PRODUCTS, FALLBACK_FACETS } from '../data/fallbackCatalog';
import { formatINR } from '../utils/format';

const MATERIAL_OPTIONS = ['Wood', 'Engineered Wood', 'Metal', 'Fabric', 'Leather'];
const COLOR_OPTIONS = [
  { name: 'Green', hex: '#183D2B' },
  { name: 'Beige', hex: '#DFD2BE' },
  { name: 'Brown', hex: '#7A5233' },
  { name: 'Grey', hex: '#9A9D9B' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Black', hex: '#1F1F1F' },
];

const PRICE_MIN = 5000;
const PRICE_MAX = 100000;

function shortCatName(name) {
  if (name === 'Dining Tables') return 'Dining';
  if (name === 'Coffee Tables') return 'Tables';
  if (name === 'Office Furniture') return 'Office';
  if (name === 'Outdoor Furniture') return 'Outdoor';
  if (name === 'Storage Furniture') return 'Storage';
  return name;
}

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState(FALLBACK_PRODUCTS.slice(0, 12));
  const [facets, setFacets] = useState(FALLBACK_FACETS);
  const [total, setTotal] = useState(FALLBACK_PRODUCTS.length);
  const [pages, setPages] = useState(Math.max(1, Math.ceil(FALLBACK_PRODUCTS.length / 12)));
  const [loading, setLoading] = useState(false);

  const [showAllCats, setShowAllCats] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [viewMode, setViewMode] = useState('grid');

  // Read filters from URL params
  const selectedCats = searchParams.get('category') ? searchParams.get('category').split(',') : [];
  const selectedMats = searchParams.get('material') ? searchParams.get('material').split(',') : [];
  const selectedColors = searchParams.get('color') ? searchParams.get('color').split(',') : [];
  const minRating = searchParams.get('rating') || '';
  const minPrice = Number(searchParams.get('minPrice') || PRICE_MIN);
  const maxPrice = Number(searchParams.get('maxPrice') || PRICE_MAX);
  const sort = searchParams.get('sort') || 'popular';
  const search = searchParams.get('search') || '';
  const page = Number(searchParams.get('page') || 1);
  const featured = searchParams.get('featured') || '';

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (v === '' || v === null || v === undefined || (Array.isArray(v) && v.length === 0)) {
        next.delete(k);
      } else {
        next.set(k, Array.isArray(v) ? v.join(',') : String(v));
      }
    });
    if (!('page' in updates)) next.set('page', '1');
    setSearchParams(next);
  };

  const toggleMulti = (key, value, current) => {
    const updated = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    updateParams({ [key]: updated });
  };

  const clearAllFilters = () => {
    setSearchParams({});
  };

  useEffect(() => {
    api
      .get('/products/facets')
      .then(({ data }) => {
        if (data?.categories?.length) setFacets(data);
      })
      .catch(() => {
        // Keep exact fallback facets when DB is offline
      });
  }, []);

  const filterFallback = useCallback(() => {
    let list = [...FALLBACK_PRODUCTS];
    if (selectedCats.length) {
      list = list.filter((p) => selectedCats.includes(p.category?.slug));
    }
    if (selectedMats.length) {
      list = list.filter(
        (p) =>
          selectedMats.includes(p.primaryMaterial) ||
          (p.materials || []).some((m) => selectedMats.includes(m))
      );
    }
    if (selectedColors.length) {
      list = list.filter((p) =>
        (p.colors || []).some((c) => selectedColors.some((sc) => c.name.toLowerCase().includes(sc.toLowerCase())))
      );
    }
    if (minRating) {
      list = list.filter((p) => p.rating >= Number(minRating));
    }
    if (minPrice > PRICE_MIN) {
      list = list.filter((p) => p.price >= minPrice);
    }
    if (maxPrice < PRICE_MAX) {
      list = list.filter((p) => p.price <= maxPrice);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.shortDescription || '').toLowerCase().includes(q) ||
          (p.primaryMaterial || '').toLowerCase().includes(q) ||
          (p.category?.name || '').toLowerCase().includes(q)
      );
    }
    if (featured === 'true') {
      list = list.filter((p) => p.isFeatured);
    }

    switch (sort) {
      case 'price_asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
      case 'discount':
        list.sort((a, b) => (b.discountPercent || 0) - (a.discountPercent || 0));
        break;
      case 'newest':
        list.reverse();
        break;
      default:
        list.sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0));
    }

    const totalCount = list.length;
    const totalPages = Math.max(1, Math.ceil(totalCount / 12));
    const slice = list.slice((page - 1) * 12, page * 12);
    setProducts(slice);
    setTotal(totalCount);
    setPages(totalPages);
  }, [searchParams.toString()]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCats.length) params.set('category', selectedCats.join(','));
      if (selectedMats.length) params.set('material', selectedMats.join(','));
      if (selectedColors.length) params.set('color', selectedColors.join(','));
      if (minRating) params.set('rating', minRating);
      if (minPrice > PRICE_MIN) params.set('minPrice', minPrice);
      if (maxPrice < PRICE_MAX) params.set('maxPrice', maxPrice);
      if (sort) params.set('sort', sort);
      if (search) params.set('search', search);
      if (featured) params.set('featured', featured);
      params.set('page', page);
      params.set('limit', 12);

      const { data } = await api.get(`/products?${params.toString()}`);
      if (Array.isArray(data?.products)) {
        setProducts(data.products);
        setTotal(data.total || 0);
        setPages(data.pages || 1);
      } else {
        filterFallback();
      }
    } catch {
      filterFallback();
    } finally {
      setLoading(false);
    }
  }, [searchParams.toString(), filterFallback]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const visibleCats = showAllCats ? facets.categories : facets.categories.slice(0, 6);
  const startIdx = total === 0 ? 0 : (page - 1) * 12 + 1;
  const endIdx = Math.min(page * 12, total);

  const minPercent = ((minPrice - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100;
  const maxPercent = ((maxPrice - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100;

  const FilterSidebar = () => (
    <div className="space-y-5">
      {/* Categories */}
      <div>
        <h3 className="text-[14px] font-bold text-charcoal mb-2.5 pb-1.5 border-b border-neutral-200/90">
          Categories
        </h3>
        <div className="space-y-2">
          {visibleCats.map((cat) => (
            <label
              key={cat._id}
              className="flex items-center justify-between text-[13px] cursor-pointer group"
            >
              <span className="flex items-center gap-2 text-charcoal group-hover:text-forest">
                <input
                  type="checkbox"
                  checked={selectedCats.includes(cat.slug)}
                  onChange={() => toggleMulti('category', cat.slug, selectedCats)}
                  className="rounded border-neutral-300 text-forest accent-forest h-3.5 w-3.5"
                />
                <span>{shortCatName(cat.name)}</span>
              </span>
              <span className="text-[11.5px] text-charcoal/70">({cat.count || 0})</span>
            </label>
          ))}
        </div>
        {facets.categories.length > 6 && (
          <button
            type="button"
            onClick={() => setShowAllCats((v) => !v)}
            className="mt-2.5 text-[12px] font-semibold text-charcoal hover:text-forest transition-colors"
          >
            {showAllCats ? '− Show Less' : '+ Show More'}
          </button>
        )}
      </div>

      {/* Dual-Thumb Price Range */}
      <div>
        <h3 className="text-[14px] font-bold text-charcoal mb-3 pb-1.5 border-b border-neutral-200/90">
          Price Range
        </h3>
        <div className="relative h-5 flex items-center mt-2">
          {/* Base Track */}
          <div className="absolute w-full h-1 bg-neutral-200 rounded-full" />
          {/* Active Track */}
          <div
            className="absolute h-1 bg-forest rounded-full"
            style={{
              left: `${minPercent}%`,
              right: `${100 - maxPercent}%`,
            }}
          />
          <input
            type="range"
            min={PRICE_MIN}
            max={PRICE_MAX}
            step={1000}
            value={minPrice}
            onChange={(e) => {
              const val = Math.min(Number(e.target.value), maxPrice - 5000);
              updateParams({ minPrice: val === PRICE_MIN ? '' : val });
            }}
            aria-label="Minimum price"
            className="wc-range-dual absolute w-full pointer-events-none appearance-none bg-transparent z-20"
          />
          <input
            type="range"
            min={PRICE_MIN}
            max={PRICE_MAX}
            step={1000}
            value={maxPrice}
            onChange={(e) => {
              const val = Math.max(Number(e.target.value), minPrice + 5000);
              updateParams({ maxPrice: val === PRICE_MAX ? '' : val });
            }}
            aria-label="Maximum price"
            className="wc-range-dual absolute w-full pointer-events-none appearance-none bg-transparent z-20"
          />
        </div>
        <p className="text-[12px] font-semibold text-charcoal mt-2">
          {formatINR(minPrice)} – {formatINR(maxPrice)}
        </p>
      </div>

      {/* Material */}
      <div>
        <h3 className="text-[14px] font-bold text-charcoal mb-2.5 pb-1.5 border-b border-neutral-200/90">
          Material
        </h3>
        <div className="space-y-2">
          {MATERIAL_OPTIONS.map((mat) => (
            <label key={mat} className="flex items-center justify-between text-[13px] cursor-pointer group">
              <span className="flex items-center gap-2 text-charcoal group-hover:text-forest">
                <input
                  type="checkbox"
                  checked={selectedMats.includes(mat)}
                  onChange={() => toggleMulti('material', mat, selectedMats)}
                  className="rounded border-neutral-300 accent-forest h-3.5 w-3.5"
                />
                <span>{mat}</span>
              </span>
              <span className="text-[11.5px] text-charcoal/70">({facets.materials[mat] || 0})</span>
            </label>
          ))}
        </div>
      </div>

      {/* Color */}
      <div>
        <h3 className="text-[14px] font-bold text-charcoal mb-2.5 pb-1.5 border-b border-neutral-200/90">
          Color
        </h3>
        <div className="space-y-2">
          {COLOR_OPTIONS.map((col) => {
            const active = selectedColors.includes(col.name);
            return (
              <button
                type="button"
                key={col.name}
                onClick={() => toggleMulti('color', col.name, selectedColors)}
                className={`w-full flex items-center justify-between text-[13px] py-0.5 transition-colors ${
                  active ? 'text-forest font-semibold' : 'text-charcoal hover:text-forest'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span
                    className={`h-4 w-4 rounded-full border shrink-0 ${
                      active
                        ? 'ring-2 ring-forest ring-offset-1 border-forest'
                        : col.name === 'White'
                        ? 'border-neutral-300'
                        : 'border-transparent'
                    }`}
                    style={{ backgroundColor: col.hex }}
                  />
                  <span>{col.name}</span>
                </span>
                <span className="text-[11.5px] text-charcoal/70">({facets.colors[col.name] || 0})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Rating */}
      <div>
        <h3 className="text-[14px] font-bold text-charcoal mb-2.5 pb-1.5 border-b border-neutral-200/90">
          Rating
        </h3>
        <div className="space-y-1.5">
          {[4, 3, 2, 1].map((r) => (
            <button
              type="button"
              key={r}
              onClick={() => updateParams({ rating: minRating === String(r) ? '' : String(r) })}
              className={`w-full flex items-center justify-between text-[11.5px] py-1 px-1 rounded-lg transition-colors ${
                minRating === String(r) ? 'bg-forest-soft text-forest font-semibold' : 'hover:bg-beige'
              }`}
            >
              <span className="flex items-center gap-0.5">
                {[1, 2, 3, 4].map((s) => (
                  <Star
                    key={s}
                    size={12.5}
                    className={
                      s <= r ? 'fill-amber-400 text-amber-400' : 'fill-neutral-200 text-neutral-200'
                    }
                  />
                ))}
                <span className="ml-1 text-charcoal">&amp; Above</span>
              </span>
              <span className="text-charcoal/70">({facets.ratings[r] || 0})</span>
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={clearAllFilters}
        className="w-full inline-flex items-center justify-center gap-1.5 border border-neutral-300 bg-white rounded-lg py-2 text-[12.5px] font-semibold text-charcoal hover:border-forest hover:text-forest transition-colors"
      >
        <RotateCcw size={13} /> Clear Filters
      </button>
    </div>
  );

  // Build pagination items cleanly
  const pageItems = [];
  if (pages <= 6) {
    for (let i = 1; i <= pages; i++) pageItems.push(i);
  } else {
    pageItems.push(1, 2, 3, 4, 5, '...', pages);
  }

  return (
    <div className="bg-white">
      <PageBanner
        title={search ? `Search: "${search}"` : featured ? 'Featured Collection' : 'Shop Furniture'}
        subtitle="Explore our wide range of premium furniture for every space in your home."
        breadcrumbs={[{ label: 'Shop' }]}
      />

      <div className="container-wc py-7 pb-12">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-[228px] xl:w-[238px] shrink-0">
            <div className="bg-[#FAF9F6] border border-neutral-200/80 rounded-2xl p-4 sm:p-5 sticky top-24">
              <FilterSidebar />
            </div>
          </aside>

          {/* Main Product Area */}
          <div className="flex-1 min-w-0 w-full">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden inline-flex items-center gap-2 border border-neutral-300 rounded-lg px-3.5 py-2 text-xs font-semibold"
                >
                  <SlidersHorizontal size={14} /> Filters
                </button>
                <p className="text-[13px] text-charcoal">
                  Showing <span className="font-semibold">{startIdx}</span> –{' '}
                  <span className="font-semibold">{endIdx}</span> of{' '}
                  <span className="font-semibold">{total}</span> products
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <label className="text-[13px] text-charcoal flex items-center gap-2">
                  <span className="text-charcoal-muted">Sort By:</span>
                  <select
                    value={sort}
                    onChange={(e) => updateParams({ sort: e.target.value })}
                    className="border border-neutral-200 rounded-lg px-3 py-1.5 text-[13px] font-medium text-charcoal bg-white focus:outline-none focus:border-forest"
                  >
                    <option value="popular">Popularity</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="rating">Customer Rating</option>
                    <option value="newest">New Arrivals</option>
                    <option value="discount">Biggest Discount</option>
                  </select>
                </label>

                <div className="hidden sm:flex items-center gap-1 border border-neutral-200 rounded-lg p-0.5 bg-white">
                  <button
                    onClick={() => setViewMode('grid')}
                    aria-label="Grid view"
                    className={`p-1.5 rounded-md transition-colors ${
                      viewMode === 'grid'
                        ? 'bg-forest text-white'
                        : 'text-charcoal-muted hover:text-charcoal'
                    }`}
                  >
                    <LayoutGrid size={16} />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    aria-label="List view"
                    className={`p-1.5 rounded-md transition-colors ${
                      viewMode === 'list'
                        ? 'bg-forest text-white'
                        : 'text-charcoal-muted hover:text-charcoal'
                    }`}
                  >
                    <List size={16} />
                  </button>
                </div>
              </div>
            </div>

            {loading ? (
              <LoadingSpinner label="Finding furniture..." />
            ) : products.length === 0 ? (
              <div className="text-center py-20 bg-beige-light/60 rounded-2xl border border-neutral-200/70">
                <h3 className="font-serif text-2xl font-bold text-charcoal">No matching furniture found</h3>
                <p className="text-sm text-charcoal-muted mt-2">
                  Try adjusting your search or clearing selected filters.
                </p>
                <button onClick={clearAllFilters} className="btn-primary mt-6">
                  Clear All Filters
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} fullWidthButton />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} view="list" />
                ))}
              </div>
            )}

            {/* Pagination */}
            {pages > 1 && (
              <div className="flex items-center justify-center gap-1.5 mt-9">
                <button
                  disabled={page <= 1}
                  onClick={() => updateParams({ page: page - 1 })}
                  className="h-8 w-8 rounded-full border border-neutral-200 flex items-center justify-center text-charcoal disabled:opacity-40 hover:border-forest"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={15} />
                </button>
                {pageItems.map((item, idx) =>
                  item === '...' ? (
                    <span key={`dots-${idx}`} className="px-1.5 text-sm text-charcoal-light">
                      …
                    </span>
                  ) : (
                    <button
                      key={item}
                      onClick={() => updateParams({ page: item })}
                      className={`h-8 w-8 rounded-lg text-[13px] font-semibold transition-colors ${
                        page === item
                          ? 'bg-forest text-white'
                          : 'text-charcoal hover:bg-beige'
                      }`}
                    >
                      {item}
                    </button>
                  )
                )}
                <button
                  disabled={page >= pages}
                  onClick={() => updateParams({ page: page + 1 })}
                  className="h-8 w-8 rounded-full border border-neutral-200 flex items-center justify-center text-charcoal disabled:opacity-40 hover:border-forest"
                  aria-label="Next page"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative bg-white w-80 max-w-[85vw] h-full overflow-y-auto p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-xl font-bold">Filters</h2>
              <button onClick={() => setMobileFiltersOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <FilterSidebar />
          </div>
        </div>
      )}
    </div>
  );
}
