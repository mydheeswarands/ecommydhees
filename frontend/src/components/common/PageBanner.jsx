import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function PageBanner({ title, subtitle, breadcrumbs = [] }) {
  return (
    <section className="relative w-full overflow-hidden bg-[#F3EFE9] border-b border-neutral-100">
      <img
        src="/images/banner-subpage.jpg"
        alt={title}
        className="w-full h-[185px] sm:h-[210px] lg:h-[228px] object-cover object-right"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#F3EFE9] via-[#F3EFE9]/82 to-transparent" />
      <div className="absolute inset-0 flex items-center">
        <div className="container-wc w-full">
          {breadcrumbs.length > 0 && (
            <nav className="flex items-center gap-1.5 text-[12px] text-charcoal/80 mb-2">
              <Link to="/" className="hover:text-forest transition-colors">
                Home
              </Link>
              {breadcrumbs.map((crumb, idx) => (
                <span key={idx} className="inline-flex items-center gap-1.5">
                  <ChevronRight size={13} className="text-charcoal/50" />
                  {crumb.to ? (
                    <Link to={crumb.to} className="hover:text-forest transition-colors">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="text-charcoal font-medium">{crumb.label}</span>
                  )}
                </span>
              ))}
            </nav>
          )}
          <h1 className="font-serif text-[32px] sm:text-[38px] lg:text-[44px] font-bold text-charcoal tracking-tight leading-[1.1]">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-2 text-[13.5px] sm:text-[14.5px] text-charcoal/80 max-w-md leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
