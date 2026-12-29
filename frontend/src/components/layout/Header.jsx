import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Search,
  User,
  Heart,
  ShoppingCart,
  ChevronDown,
  Menu,
  X,
  LogOut,
  Package,
  LayoutDashboard,
} from 'lucide-react';
import Logo from '../common/Logo';
import api from '../../api/axios';
import { logout } from '../../store/authSlice';
import { resetCartState } from '../../store/cartSlice';
import { resetWishlist } from '../../store/wishlistSlice';
import { formatINR } from '../../utils/format';

export default function Header() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { itemCount } = useSelector((state) => state.cart);
  const { products: wishlistProducts } = useSelector((state) => state.wishlist);

  const [categories, setCategories] = useState([]);
  const [catOpen, setCatOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    api
      .get('/categories')
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const trimmed = searchTerm.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      api
        .get(`/products?search=${encodeURIComponent(trimmed)}&limit=5`)
        .then(({ data }) => setSuggestions(data.products || []))
        .catch(() => setSuggestions([]));
    }, 250);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setShowSuggestions(false);
    setMobileOpen(false);
    navigate(searchTerm.trim() ? `/shop?search=${encodeURIComponent(searchTerm.trim())}` : '/shop');
  };

  const handleLogout = () => {
    dispatch(logout());
    dispatch(resetCartState());
    dispatch(resetWishlist());
    setUserOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium py-1 transition-colors border-b-2 ${
      isActive
        ? 'text-forest border-forest'
        : 'text-charcoal hover:text-forest border-transparent'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-neutral-200/80">
      <div className="container-wc h-[72px] flex items-center justify-between gap-4">
        {/* Mobile menu button + Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-1.5 text-charcoal hover:text-forest"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <Logo />
        </div>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/shop" className={navLinkClass}>
            Shop
          </NavLink>

          {/* Categories Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setCatOpen(true)}
            onMouseLeave={() => setCatOpen(false)}
          >
            <button
              onClick={() => setCatOpen((v) => !v)}
              className="inline-flex items-center gap-1 text-sm font-medium text-charcoal hover:text-forest py-2 transition-colors"
            >
              Categories <ChevronDown size={15} className={`transition-transform ${catOpen ? 'rotate-180' : ''}`} />
            </button>
            {catOpen && (
              <div className="absolute left-0 top-full w-64 bg-white border border-neutral-200 rounded-xl shadow-lg py-2 z-50">
                {categories.map((cat) => (
                  <Link
                    key={cat._id}
                    to={`/shop?category=${cat.slug}`}
                    onClick={() => setCatOpen(false)}
                    className="flex items-center justify-between px-4 py-2 text-sm text-charcoal hover:bg-beige hover:text-forest transition-colors"
                  >
                    <span>{cat.name}</span>
                    <span className="text-xs text-charcoal-light">{cat.productCount || 0}</span>
                  </Link>
                ))}
                <div className="border-t border-neutral-100 mt-1 pt-1 px-4">
                  <Link
                    to="/shop"
                    onClick={() => setCatOpen(false)}
                    className="block py-1.5 text-xs font-semibold text-forest hover:underline"
                  >
                    View All Furniture →
                  </Link>
                </div>
              </div>
            )}
          </div>

          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>

        {/* Search + Icons */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div ref={searchRef} className="relative hidden md:block w-56 xl:w-72">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-light pointer-events-none"
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                placeholder="Search furniture..."
                className="w-full rounded-full bg-beige-light border border-neutral-200/90 pl-10 pr-4 py-2 text-sm text-charcoal placeholder:text-neutral-400 focus:outline-none focus:border-forest focus:bg-white transition-colors"
              />
            </form>

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute right-0 mt-2 w-80 bg-white border border-neutral-200 rounded-xl shadow-lg overflow-hidden z-50">
                {suggestions.map((p) => (
                  <Link
                    key={p._id}
                    to={`/product/${p.slug}`}
                    onClick={() => {
                      setShowSuggestions(false);
                      setSearchTerm('');
                    }}
                    className="flex items-center gap-3 p-2.5 hover:bg-beige transition-colors"
                  >
                    <img
                      src={p.thumbnail || p.images?.[0]}
                      alt={p.name}
                      className="w-12 h-10 object-cover rounded-md bg-beige"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-charcoal truncate">{p.name}</p>
                      <p className="text-xs font-semibold text-forest">{formatINR(p.price)}</p>
                    </div>
                  </Link>
                ))}
                <button
                  onClick={handleSearchSubmit}
                  className="w-full text-center py-2 text-xs font-semibold text-forest bg-beige-light hover:bg-beige border-t border-neutral-100"
                >
                  See all results for "{searchTerm}"
                </button>
              </div>
            )}
          </div>

          {/* Account Menu */}
          <div className="relative">
            <button
              onClick={() => (user ? setUserOpen((v) => !v) : navigate('/login'))}
              className="p-1.5 text-charcoal hover:text-forest transition-colors flex items-center gap-1.5"
              aria-label="Account"
            >
              <User size={21} strokeWidth={1.8} />
            </button>
            {user && userOpen && (
              <div
                onMouseLeave={() => setUserOpen(false)}
                className="absolute right-0 mt-2 w-52 bg-white border border-neutral-200 rounded-xl shadow-lg py-2 z-50"
              >
                <div className="px-4 py-2 border-b border-neutral-100">
                  <p className="text-sm font-semibold text-charcoal truncate">{user.name}</p>
                  <p className="text-xs text-charcoal-light truncate">{user.email}</p>
                </div>
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setUserOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-forest font-medium hover:bg-forest-soft"
                  >
                    <LayoutDashboard size={15} /> Admin Dashboard
                  </Link>
                )}
                <Link
                  to="/account"
                  onClick={() => setUserOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-sm text-charcoal hover:bg-beige"
                >
                  <User size={15} /> My Account
                </Link>
                <Link
                  to="/account?tab=orders"
                  onClick={() => setUserOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-sm text-charcoal hover:bg-beige"
                >
                  <Package size={15} /> Order History
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50 border-t border-neutral-100 mt-1 pt-2"
                >
                  <LogOut size={15} /> Logout
                </button>
              </div>
            )}
          </div>

          {/* Wishlist */}
          <Link
            to="/wishlist"
            className="relative p-1.5 text-charcoal hover:text-forest transition-colors"
            aria-label="Wishlist"
          >
            <Heart size={21} strokeWidth={1.8} />
            {wishlistProducts.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-forest text-white text-[10px] font-bold flex items-center justify-center">
                {wishlistProducts.length}
              </span>
            )}
          </Link>

          {/* Cart */}
          <Link
            to="/cart"
            className="relative p-1.5 text-charcoal hover:text-forest transition-colors"
            aria-label="Shopping Cart"
          >
            <ShoppingCart size={21} strokeWidth={1.8} />
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-forest text-white text-[10px] font-bold flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-neutral-200 bg-white px-4 py-4 space-y-4">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-light" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search furniture..."
              className="w-full rounded-full bg-beige-light border border-neutral-200 pl-10 pr-4 py-2 text-sm"
            />
          </form>
          <nav className="flex flex-col gap-1">
            {[
              { label: 'Home', to: '/' },
              { label: 'Shop All Furniture', to: '/shop' },
              { label: 'About Us', to: '/about' },
              { label: 'Contact Us', to: '/contact' },
              { label: 'Track Order', to: '/track-order' },
              { label: 'FAQs', to: '/faqs' },
              ...(user?.role === 'admin' ? [{ label: 'Admin Dashboard', to: '/admin' }] : []),
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-charcoal hover:bg-beige hover:text-forest"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
