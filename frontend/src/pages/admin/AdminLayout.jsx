import { useState } from 'react';
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Boxes,
  ShoppingBag,
  Users,
  MessageSquare,
  Tag,
  Image as ImageIcon,
  BarChart3,
  UserCog,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Plus,
} from 'lucide-react';
import Logo from '../../components/common/Logo';
import ToastContainer from '../../components/common/Toast';
import { logout } from '../../store/authSlice';
import { resetCartState } from '../../store/cartSlice';
import { resetWishlist } from '../../store/wishlistSlice';

const navItems = [
  { to: '/admin', label: 'Overview', Icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', Icon: Package },
  { to: '/admin/categories', label: 'Categories', Icon: FolderTree },
  { to: '/admin/inventory', label: 'Inventory', Icon: Boxes },
  { to: '/admin/orders', label: 'Orders', Icon: ShoppingBag },
  { to: '/admin/customers', label: 'Customers', Icon: Users },
  { to: '/admin/reviews', label: 'Reviews', Icon: MessageSquare },
  { to: '/admin/coupons', label: 'Coupons', Icon: Tag },
  { to: '/admin/banners', label: 'Banners', Icon: ImageIcon },
  { to: '/admin/reports', label: 'Sales Reports', Icon: BarChart3 },
  { to: '/admin/profile', label: 'Admin Profile', Icon: UserCog },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    dispatch(resetCartState());
    dispatch(resetWishlist());
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-forest text-white">
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <Logo light />
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-white/80 hover:text-white"
        >
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map(({ to, label, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white text-forest shadow-sm'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon size={17} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-2">
        <Link
          to="/"
          className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-white/80 hover:bg-white/10 hover:text-white"
        >
          <ExternalLink size={15} /> View Storefront
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-red-200 hover:bg-red-500/20"
        >
          <LogOut size={15} /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-beige-light">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-64 max-w-[80vw] h-full">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-neutral-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 text-charcoal hover:text-forest"
            >
              <Menu size={22} />
            </button>
            <span className="text-sm font-semibold text-charcoal">WoodCraft Admin Panel</span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/products?add=1"
              className="btn-primary py-2 px-3.5 text-xs rounded-lg"
            >
              <Plus size={15} /> Add Item
            </Link>
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold text-charcoal">{user?.name}</p>
              <p className="text-[11px] text-charcoal-light">Administrator</p>
            </div>
            <div className="h-9 w-9 rounded-full bg-forest text-white flex items-center justify-center font-serif font-bold text-sm">
              {user?.name?.[0] || 'A'}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
      <ToastContainer />
    </div>
  );
}
