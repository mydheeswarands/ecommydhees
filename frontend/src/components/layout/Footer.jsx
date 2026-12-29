import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Instagram, Youtube, Facebook, Linkedin } from 'lucide-react';
import Logo from '../common/Logo';

export default function Footer() {
  return (
    <footer className="bg-forest text-white">
      <div className="container-wc py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-0">
          {/* Brand Column */}
          <div className="lg:pr-8 space-y-4">
            <Logo light />
            <p className="text-[12.5px] text-white/80 leading-relaxed max-w-[230px]">
              Modern furniture for modern homes. Explore premium designs crafted for comfort and style.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {[
                { Icon: Instagram, label: 'Instagram' },
                { Icon: Youtube, label: 'YouTube' },
                { Icon: Facebook, label: 'Facebook' },
                { Icon: Linkedin, label: 'LinkedIn' },
              ].map(({ Icon, label }) => (
                <a
                  key={label}
                  href="#social"
                  onClick={(e) => e.preventDefault()}
                  aria-label={label}
                  className="h-7 w-7 rounded-full border border-white/30 flex items-center justify-center text-white/85 hover:bg-white hover:text-forest transition-colors"
                >
                  <Icon size={13} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:px-8 lg:border-l lg:border-white/15">
            <h4 className="font-semibold text-[13.5px] tracking-wide mb-3.5 text-white">Quick Links</h4>
            <ul className="space-y-2 text-[12.5px] text-white/80">
              <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link to="/shop" className="hover:text-white transition-colors">Shop</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact</Link></li>
              <li><Link to="/faqs" className="hover:text-white transition-colors">FAQs</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div className="lg:px-8 lg:border-l lg:border-white/15">
            <h4 className="font-semibold text-[13.5px] tracking-wide mb-3.5 text-white">Categories</h4>
            <ul className="space-y-2 text-[12.5px] text-white/80">
              <li><Link to="/shop?category=sofas" className="hover:text-white transition-colors">Sofas</Link></li>
              <li><Link to="/shop?category=beds" className="hover:text-white transition-colors">Beds</Link></li>
              <li><Link to="/shop?category=dining-tables" className="hover:text-white transition-colors">Dining</Link></li>
              <li><Link to="/shop?category=wardrobes" className="hover:text-white transition-colors">Wardrobes</Link></li>
              <li><Link to="/shop?category=office-furniture" className="hover:text-white transition-colors">Office Furniture</Link></li>
            </ul>
          </div>

          {/* Customer Care */}
          <div className="lg:px-8 lg:border-l lg:border-white/15">
            <h4 className="font-semibold text-[13.5px] tracking-wide mb-3.5 text-white">Customer Care</h4>
            <ul className="space-y-2 text-[12.5px] text-white/80">
              <li><Link to="/account" className="hover:text-white transition-colors">My Account</Link></li>
              <li><Link to="/track-order" className="hover:text-white transition-colors">Track Order</Link></li>
              <li><Link to="/faqs" className="hover:text-white transition-colors">Returns &amp; Refunds</Link></li>
              <li><Link to="/faqs" className="hover:text-white transition-colors">Shipping Policy</Link></li>
              <li><Link to="/faqs" className="hover:text-white transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>

          {/* Contact Us */}
          <div className="lg:pl-8 lg:border-l lg:border-white/15">
            <h4 className="font-semibold text-[13.5px] tracking-wide mb-3.5 text-white">Contact Us</h4>
            <ul className="space-y-2.5 text-[12.5px] text-white/80">
              <li className="flex items-center gap-2.5">
                <Phone size={14} className="shrink-0 text-white/90" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={14} className="shrink-0 text-white/90" />
                <span>support@woodcraft.in</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin size={14} className="shrink-0 text-white/90 mt-0.5" />
                <span>Salem, Tamil Nadu – 636006</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Legal & Payment Badges Bar */}
      <div className="border-t border-white/15 bg-[#123022]">
        <div className="container-wc py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[11.5px] text-white/75">© 2026 WoodCraft Furniture. All Rights Reserved.</p>
          <div className="flex items-center gap-2">
            {/* VISA */}
            <span className="bg-white rounded-[4px] px-2.5 h-6 inline-flex items-center justify-center text-[11px] font-black italic tracking-tight text-[#1A1F71]">
              VISA
            </span>
            {/* Mastercard */}
            <span className="bg-white rounded-[4px] px-2 h-6 inline-flex items-center justify-center">
              <span className="w-3.5 h-3.5 rounded-full bg-[#EB001B] inline-block" />
              <span className="w-3.5 h-3.5 rounded-full bg-[#F79E1B]/95 inline-block -ml-1.5" />
            </span>
            {/* UPI */}
            <span className="bg-white rounded-[4px] px-2 h-6 inline-flex items-center justify-center text-[10px] font-extrabold tracking-tight text-[#4B4B4B]">
              UPI<span className="text-[#097939] ml-0.5">▸</span>
            </span>
            {/* RuPay */}
            <span className="bg-white rounded-[4px] px-2 h-6 inline-flex items-center justify-center text-[10px] font-extrabold italic text-[#184B93]">
              Ru<span className="text-[#E67E22]">Pay</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
