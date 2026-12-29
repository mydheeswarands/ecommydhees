import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Truck,
  ShieldCheck,
  RotateCcw,
  Headphones,
  ChevronLeft,
  ChevronRight,
  Star,
} from 'lucide-react';
import api from '../api/axios';
import ProductCard from '../components/common/ProductCard';
import NewsletterBar from '../components/layout/NewsletterBar';

const defaultHeroSlides = [
  {
    eyebrow: 'PREMIUM FURNITURE',
    title: 'Design Your\nDream Home',
    subtitle: 'Modern, durable and stylish furniture for every corner of your home.',
    image: '/images/hero-living.jpg',
    ctaText: 'Shop Now',
    ctaLink: '/shop',
    secondaryCtaText: 'Explore Collections',
    secondaryCtaLink: '/shop?featured=true',
  },
  {
    eyebrow: 'HANDCRAFTED DINING',
    title: 'Timeless Spaces\nTogether',
    subtitle: 'Solid oak and maple dining ensembles crafted for everyday warmth.',
    image: '/images/about-dining.jpg',
    ctaText: 'Shop Dining',
    ctaLink: '/shop?category=dining-tables',
    secondaryCtaText: 'View All',
    secondaryCtaLink: '/shop',
  },
  {
    eyebrow: 'MODERN BEDROOMS',
    title: 'Rest in Natural\nElegance',
    subtitle: 'Minimalist solid wood beds and wardrobes built to endure.',
    image: '/images/bed-elmwood.jpg',
    ctaText: 'Shop Beds',
    ctaLink: '/shop?category=beds',
    secondaryCtaText: 'Explore All',
    secondaryCtaLink: '/shop',
  },
];

const fallbackCategories = [
  { _id: 'cat-1', name: 'Sofas', slug: 'sofas', image: '/images/sofa-green.jpg' },
  { _id: 'cat-2', name: 'Beds', slug: 'beds', image: '/images/bed-elmwood.jpg' },
  { _id: 'cat-3', name: 'Dining Tables', slug: 'dining-tables', image: '/images/dining-maple4.jpg' },
  { _id: 'cat-4', name: 'Chairs', slug: 'chairs', image: '/images/chair-rivera.jpg' },
  { _id: 'cat-5', name: 'Wardrobes', slug: 'wardrobes', image: '/images/wardrobe-verona.jpg' },
  { _id: 'cat-6', name: 'TV Units', slug: 'tv-units', image: '/images/tvunit-canyon.jpg' },
  { _id: 'cat-7', name: 'Coffee Tables', slug: 'coffee-tables', image: '/images/table-luna.jpg' },
  { _id: 'cat-8', name: 'Office Furniture', slug: 'office-furniture', image: '/images/office-ergo.jpg' },
  { _id: 'cat-9', name: 'Outdoor Furniture', slug: 'outdoor-furniture', image: '/images/outdoor-patio.jpg' },
  { _id: 'cat-10', name: 'Storage Furniture', slug: 'storage-furniture', image: '/images/storage-shelf.jpg' },
];

const fallbackBestSellers = [
  {
    _id: 'best-1',
    name: 'Nova 3-Seater Sofa',
    slug: 'nova-3-seater-sofa',
    price: 44990,
    originalPrice: 59990,
    discountPercent: 25,
    rating: 4.8,
    numReviews: 126,
    stock: 18,
    thumbnail: '/images/sofa-green.jpg',
    images: ['/images/sofa-green.jpg'],
    colors: [{ name: 'Forest Green', hex: '#183D2B' }],
    primaryMaterial: 'Fabric',
  },
  {
    _id: 'best-2',
    name: 'Elmwood King Bed',
    slug: 'elmwood-king-bed',
    price: 62990,
    originalPrice: 79990,
    discountPercent: 21,
    rating: 4.7,
    numReviews: 98,
    stock: 12,
    thumbnail: '/images/bed-elmwood.jpg',
    images: ['/images/bed-elmwood.jpg'],
    colors: [{ name: 'Natural Oak', hex: '#B38B62' }],
    primaryMaterial: 'Wood',
  },
  {
    _id: 'best-3',
    name: 'Maple Dining Set (4 Seater)',
    slug: 'maple-dining-set-4-seater',
    price: 34990,
    originalPrice: 42990,
    discountPercent: 19,
    rating: 4.8,
    numReviews: 72,
    stock: 15,
    thumbnail: '/images/dining-maple4.jpg',
    images: ['/images/dining-maple4.jpg'],
    colors: [{ name: 'Natural Oak', hex: '#B38B62' }],
    primaryMaterial: 'Wood',
  },
  {
    _id: 'best-4',
    name: 'Rivera Lounge Chair',
    slug: 'rivera-lounge-chair',
    price: 18990,
    originalPrice: 24990,
    discountPercent: 24,
    rating: 4.6,
    numReviews: 54,
    stock: 22,
    thumbnail: '/images/chair-rivera.jpg',
    images: ['/images/chair-rivera.jpg'],
    colors: [{ name: 'Warm Beige', hex: '#E8DFD3' }],
    primaryMaterial: 'Fabric',
  },
];

const testimonials = [
  {
    name: 'Priya S.',
    avatar: '/images/avatar-priya.jpg',
    rating: 5,
    quote:
      'The sofa is super comfortable and the quality is excellent. Delivery was also on time. Totally worth it!',
  },
  {
    name: 'Arun K.',
    avatar: '/images/avatar-arun.jpg',
    rating: 5,
    quote:
      'Great collection and very stylish designs. The dining set fits perfectly in my home. Highly recommended!',
  },
  {
    name: 'Meena R.',
    avatar: '/images/avatar-meena.jpg',
    rating: 5,
    quote:
      'Loved the minimal and modern look. The furniture quality is really good and sturdy.',
  },
  {
    name: 'Karthik V.',
    avatar: '/images/avatar-karthik.jpg',
    rating: 5,
    quote:
      'Assembly team was punctual and professional. Our Elmwood King Bed feels truly heirloom-grade.',
  },
];

const shortCategoryLabel = (name) => {
  const map = {
    'Dining Tables': 'Dining',
    'Coffee Tables': 'Tables',
    'Office Furniture': 'Office',
    'Outdoor Furniture': 'Outdoor',
    'Storage Furniture': 'Storage',
  };
  return map[name] || name;
};

export default function HomePage() {
  const [heroSlides, setHeroSlides] = useState(defaultHeroSlides);
  const [slideIdx, setSlideIdx] = useState(0);
  const [categories, setCategories] = useState(fallbackCategories);
  const [bestSellers, setBestSellers] = useState(fallbackBestSellers);
  const [featuredBanner, setFeaturedBanner] = useState({
    eyebrow: 'FEATURED COLLECTION',
    title: 'Modern Living\nCollection',
    subtitle: 'Contemporary designs that bring comfort, style and functionality together.',
    image: '/images/banner-featured.jpg',
    ctaText: 'Explore Collection',
    ctaLink: '/shop?featured=true',
  });
  const [promoBanner, setPromoBanner] = useState({
    eyebrow: 'Limited Time Offer',
    title: 'Up to 40% Off',
    subtitle: 'On Selected Furniture Collections',
    image: '/images/banner-promo.jpg',
    ctaText: 'Shop the Sale',
    ctaLink: '/shop?sort=discount',
  });
  const [reviewOffset, setReviewOffset] = useState(0);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [catRes, bestRes, banRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products?bestSeller=true&limit=4'),
          api.get('/banners'),
        ]);
        if (catRes.data.categories?.length) setCategories(catRes.data.categories);
        if (bestRes.data.products?.length) setBestSellers(bestRes.data.products);

        const allBanners = banRes.data.banners || [];
        const hero = allBanners.filter((b) => b.placement === 'hero');
        const feat = allBanners.find((b) => b.placement === 'featured');
        const promo = allBanners.find((b) => b.placement === 'promo');
        if (hero.length > 0) setHeroSlides(hero);
        if (feat) setFeaturedBanner(feat);
        if (promo) setPromoBanner(promo);
      } catch {
        // Gracefully keep exact reference showcase data until backend/MongoDB is live
      }
    };
    loadHomeData();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % heroSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const activeSlide = heroSlides[slideIdx] || heroSlides[0];
  const visibleReviews = [0, 1, 2].map((i) => testimonials[(reviewOffset + i) % testimonials.length]);

  return (
    <div className="bg-white">
      {/* 1. Hero Banner — exact match to reference */}
      <section className="relative w-full overflow-hidden bg-[#F3EFE9]">
        <div className="relative h-[430px] sm:h-[470px] lg:h-[500px] flex items-center">
          <img
            src={activeSlide.image}
            alt={activeSlide.title}
            className="absolute inset-0 w-full h-full object-cover object-right transition-opacity duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#F3EFE9] via-[#F3EFE9]/88 sm:via-[#F3EFE9]/55 to-transparent" />

          <div className="container-wc relative z-10 w-full">
            <div className="max-w-[460px]">
              {activeSlide.eyebrow && (
                <p className="text-[11px] sm:text-[12px] font-semibold tracking-[0.22em] text-charcoal/80 uppercase mb-2.5">
                  {activeSlide.eyebrow}
                </p>
              )}
              <h1 className="font-serif text-[40px] sm:text-[52px] lg:text-[58px] font-bold text-forest leading-[1.06] tracking-tight whitespace-pre-line">
                {activeSlide.title}
              </h1>
              <p className="mt-4 text-[14px] sm:text-[15px] text-charcoal/85 max-w-[340px] leading-relaxed">
                {activeSlide.subtitle}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to={activeSlide.ctaLink || '/shop'}
                  className="inline-flex items-center justify-center gap-2 bg-forest text-white text-[13.5px] font-semibold px-6 py-2.5 rounded-lg hover:bg-forest-dark transition-colors shadow-sm"
                >
                  {activeSlide.ctaText || 'Shop Now'}
                  <ArrowRight size={15} />
                </Link>
                {activeSlide.secondaryCtaText && (
                  <Link
                    to={activeSlide.secondaryCtaLink || '/shop'}
                    className="inline-flex items-center justify-center bg-[#F6F3EE]/90 border border-charcoal/30 text-charcoal text-[13.5px] font-semibold px-5 py-2.5 rounded-lg hover:bg-white hover:border-forest transition-colors"
                  >
                    {activeSlide.secondaryCtaText}
                  </Link>
                )}
              </div>

              {/* 3 Horizontal Trust Items inside Hero (no top border line) */}
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-charcoal">
                {[
                  { Icon: Truck, title: 'Free Delivery', sub: 'Across India' },
                  { Icon: ShieldCheck, title: '1 Year Warranty', sub: 'On Selected Products' },
                  { Icon: RotateCcw, title: 'Easy Returns', sub: 'Within 7 Days' },
                ].map(({ Icon, title, sub }) => (
                  <div key={title} className="flex items-center gap-2">
                    <Icon size={21} strokeWidth={1.65} className="text-charcoal shrink-0" />
                    <div className="leading-[1.2]">
                      <p className="text-[11.5px] font-bold text-charcoal">{title}</p>
                      <p className="text-[10.5px] text-charcoal/70">{sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 3 Small Circular Pagination Dots (bottom right) */}
          <div className="absolute bottom-5 right-6 sm:right-10 z-10 flex items-center gap-2">
            {heroSlides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setSlideIdx(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-2.5 w-2.5 rounded-full transition-all border border-white/70 ${
                  idx === slideIdx ? 'bg-forest border-forest' : 'bg-white/85 hover:bg-white'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 2. Shop by Category — 10 rounded cards with label inside each card */}
      <section className="container-wc pt-9 pb-10">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-serif text-[24px] sm:text-[26px] font-bold text-charcoal tracking-tight">
            Shop by Category
          </h2>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-charcoal hover:text-forest transition-colors"
          >
            View All Categories <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-3">
          {categories.slice(0, 10).map((cat) => (
            <Link
              key={cat._id}
              to={`/shop?category=${cat.slug}`}
              className="group bg-[#FAF8F4] border border-neutral-200/75 rounded-2xl p-2 pb-2.5 flex flex-col items-center text-center shadow-[0_1px_6px_rgba(0,0,0,0.03)] hover:border-forest/40 hover:shadow-card transition-all duration-300"
            >
              <div className="w-full aspect-[1/0.86] rounded-xl overflow-hidden bg-white">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
              </div>
              <span className="mt-2 text-[11.5px] font-semibold text-charcoal group-hover:text-forest transition-colors leading-tight">
                {shortCategoryLabel(cat.name)}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Best Sellers — 4 crisp product cards */}
      <section className="container-wc pb-10">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-serif text-[24px] sm:text-[26px] font-bold text-charcoal tracking-tight">
            Best Sellers
          </h2>
          <Link
            to="/shop?sort=popular"
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-charcoal hover:text-forest transition-colors"
          >
            View All Products <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {bestSellers.slice(0, 4).map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. Featured Collection Banner — Modern Living Collection */}
      <section className="container-wc pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden bg-[#F5F2EC] border border-neutral-200/70 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
          <div className="lg:col-span-4 px-8 sm:px-10 py-9 lg:py-11 flex flex-col justify-center">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-charcoal-muted uppercase">
              {featuredBanner.eyebrow}
            </p>
            <h2 className="font-serif text-[30px] sm:text-[34px] font-bold text-charcoal leading-[1.12] mt-2 whitespace-pre-line">
              {featuredBanner.title}
            </h2>
            <p className="text-[13.5px] text-charcoal-muted leading-relaxed mt-3 max-w-[270px]">
              {featuredBanner.subtitle}
            </p>
            <div className="mt-6">
              <Link
                to={featuredBanner.ctaLink || '/shop?featured=true'}
                className="inline-flex items-center gap-2 bg-forest text-white text-[13px] font-semibold px-5 py-2.5 rounded-lg hover:bg-forest-dark transition-colors"
              >
                {featuredBanner.ctaText || 'Explore Collection'}
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8 relative min-h-[240px] sm:min-h-[270px] lg:min-h-[285px]">
            <img
              src={featuredBanner.image}
              alt={featuredBanner.title}
              className="w-full h-full object-cover object-center"
            />
            <div className="hidden lg:block absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#F5F2EC] to-transparent pointer-events-none" />
          </div>
        </div>
      </section>

      {/* 5. Promotional Banner — Limited Time Offer | Up to 40% Off */}
      <section className="container-wc pb-10">
        <div className="relative rounded-2xl overflow-hidden min-h-[136px] sm:min-h-[150px] flex items-center bg-[#183D2B] shadow-card">
          <img
            src={promoBanner.image}
            alt={promoBanner.title}
            className="absolute inset-0 w-full h-full object-cover object-left"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#183D2B]/35 to-[#183D2B]/40 pointer-events-none" />

          <div className="relative z-10 w-full px-6 sm:px-10 lg:px-14 py-7 flex flex-col md:flex-row items-center justify-between gap-5">
            {/* Spacer for cognac chair on the left */}
            <div className="hidden md:block md:w-[24%] shrink-0" />

            <div className="text-center md:flex-1">
              <p className="text-[13px] sm:text-[14px] text-white/90 font-medium tracking-wide">
                {promoBanner.eyebrow}
              </p>
              <h2 className="font-serif text-[32px] sm:text-[38px] font-bold text-white leading-[1.1] mt-0.5">
                {promoBanner.title}
              </h2>
              <p className="text-[12.5px] sm:text-[13px] text-white/85 mt-1">
                {promoBanner.subtitle}
              </p>
            </div>

            {/* Subtle vertical divider matching reference */}
            <div className="hidden md:block h-16 w-px bg-white/30 mx-4 shrink-0" />

            <div className="md:w-[22%] flex justify-center md:justify-end shrink-0">
              <Link
                to={promoBanner.ctaLink || '/shop?sort=discount'}
                className="inline-flex items-center gap-2 bg-white text-charcoal font-bold text-[13px] px-6 py-2.5 rounded-lg hover:bg-beige transition-colors shadow-sm whitespace-nowrap"
              >
                {promoBanner.ctaText || 'Shop the Sale'}
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Why Choose WoodCraft? — clean white section */}
      <section className="container-wc pt-1 pb-11">
        <h2 className="font-serif text-[24px] sm:text-[26px] font-bold text-charcoal text-center mb-7">
          Why Choose WoodCraft?
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {[
            { Icon: Truck, title: 'Free Delivery', sub: 'On all orders' },
            { Icon: ShieldCheck, title: 'Quality Assured', sub: 'Premium & durable materials' },
            { Icon: RotateCcw, title: 'Easy Returns', sub: 'Hassle-free within 7 days' },
            { Icon: Headphones, title: 'Dedicated Support', sub: "We're here to help always" },
          ].map(({ Icon, title, sub }) => (
            <div key={title} className="flex items-center gap-3 justify-center">
              <Icon size={28} strokeWidth={1.6} className="text-charcoal shrink-0" />
              <div className="leading-snug">
                <h3 className="text-[13.5px] font-bold text-charcoal">{title}</h3>
                <p className="text-[11.5px] text-charcoal-muted">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. What Our Customers Say */}
      <section className="container-wc pb-9">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-serif text-[24px] sm:text-[26px] font-bold text-charcoal tracking-tight">
            What Our Customers Say
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                setReviewOffset((prev) => (prev - 1 + testimonials.length) % testimonials.length)
              }
              className="h-8 w-8 rounded-full border border-neutral-200 bg-white flex items-center justify-center text-charcoal hover:border-forest hover:text-forest transition-colors"
              aria-label="Previous testimonial"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => setReviewOffset((prev) => (prev + 1) % testimonials.length)}
              className="h-8 w-8 rounded-full border border-neutral-200 bg-white flex items-center justify-center text-charcoal hover:border-forest hover:text-forest transition-colors"
              aria-label="Next testimonial"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {visibleReviews.map((item) => (
            <div
              key={item.name}
              className="bg-white border border-neutral-200/80 rounded-2xl p-5 flex gap-4 items-start shadow-[0_2px_10px_rgba(0,0,0,0.03)]"
            >
              <img
                src={item.avatar}
                alt={item.name}
                className="h-14 w-14 rounded-full object-cover bg-beige shrink-0 border border-neutral-200/70"
              />
              <div className="flex-1 min-w-0">
                <p className="text-[12.5px] text-charcoal leading-[1.5]">“{item.quote}”</p>
                <p className="mt-2.5 text-[12.5px] font-bold text-charcoal">{item.name}</p>
                <div className="flex items-center gap-0.5 mt-1">
                  {Array.from({ length: item.rating }).map((_, i) => (
                    <Star key={i} size={13} className="fill-amber-400 text-amber-400" />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Stay Updated (Newsletter Bar) */}
      <NewsletterBar />
    </div>
  );
}
