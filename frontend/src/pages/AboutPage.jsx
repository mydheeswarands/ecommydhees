import { Users, LayoutGrid, Truck, ShieldCheck, Target, Eye, Gem, Leaf, Wrench, Award, Armchair, CheckCircle2 } from 'lucide-react';
import PageBanner from '../components/common/PageBanner';
import NewsletterBar from '../components/layout/NewsletterBar';

export default function AboutPage() {
  return (
    <div className="bg-white">
      <PageBanner
        title="About WoodCraft"
        subtitle="Crafting beautiful, durable and functional furniture for modern living."
        breadcrumbs={[{ label: 'About Us' }]}
      />

      {/* Our Story */}
      <section className="container-wc py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <img
              src="/images/about-dining.jpg"
              alt="WoodCraft modern dining room"
              className="w-full h-[340px] sm:h-[380px] object-cover rounded-2xl shadow-card"
            />
          </div>
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold tracking-[0.2em] text-forest uppercase">OUR STORY</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal leading-tight">
              Crafting Homes Since 2018
            </h2>
            <p className="text-sm sm:text-[15px] text-charcoal-muted leading-relaxed">
              WoodCraft started with a simple idea – to bring high-quality, stylish and affordable furniture to every home. What began as a small workshop has grown into a trusted furniture brand, loved by thousands of customers across India.
            </p>
            <p className="text-sm sm:text-[15px] text-charcoal-muted leading-relaxed">
              We believe furniture is more than just a utility, it’s a part of your story, your comfort and the space where life happens.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="container-wc pb-12">
        <div className="bg-beige rounded-2xl px-6 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { Icon: Users, value: '50,000+', label: 'Happy Customers' },
            { Icon: LayoutGrid, value: '1,000+', label: 'Furniture Designs' },
            { Icon: Truck, value: '30+', label: 'Cities Served' },
            { Icon: ShieldCheck, value: '5+ Years', label: 'Of Trusted Service' },
          ].map(({ Icon, value, label }, idx) => (
            <div
              key={label}
              className={`flex items-center gap-4 justify-center ${
                idx > 0 ? 'lg:border-l lg:border-charcoal/10' : ''
              }`}
            >
              <Icon size={28} strokeWidth={1.5} className="text-forest shrink-0" />
              <div>
                <p className="font-serif text-2xl font-bold text-charcoal leading-tight">{value}</p>
                <p className="text-xs text-charcoal-muted mt-0.5">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Mission, Vision, Values */}
      <section className="container-wc pb-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-forest-soft/70 border border-neutral-200/70 rounded-2xl p-7">
            <div className="flex items-center gap-3 mb-3">
              <Target size={26} strokeWidth={1.6} className="text-forest" />
              <h3 className="font-serif text-xl font-bold text-charcoal">Our Mission</h3>
            </div>
            <p className="text-sm text-charcoal-muted leading-relaxed">
              To deliver high-quality, comfortable and stylish furniture that makes every home a better place to live.
            </p>
          </div>

          <div className="bg-beige-light border border-neutral-200/70 rounded-2xl p-7">
            <div className="flex items-center gap-3 mb-3">
              <Eye size={26} strokeWidth={1.6} className="text-wood" />
              <h3 className="font-serif text-xl font-bold text-charcoal">Our Vision</h3>
            </div>
            <p className="text-sm text-charcoal-muted leading-relaxed">
              To be a leading furniture brand in India, known for design, quality and customer satisfaction.
            </p>
          </div>

          <div className="bg-beige-light border border-neutral-200/70 rounded-2xl p-7">
            <div className="flex items-center gap-3 mb-3">
              <Gem size={26} strokeWidth={1.6} className="text-forest" />
              <h3 className="font-serif text-xl font-bold text-charcoal">Our Values</h3>
            </div>
            <ul className="space-y-2 text-sm text-charcoal-muted">
              <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-forest" /> Quality in every detail</li>
              <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-forest" /> Customer-first approach</li>
              <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-forest" /> Sustainable and responsible practices</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Craftsmanship */}
      <section className="container-wc pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <img
              src="/images/about-craftsman.jpg"
              alt="Skilled WoodCraft craftsman sanding wood"
              className="w-full h-[320px] sm:h-[360px] object-cover rounded-2xl shadow-card"
            />
          </div>
          <div className="lg:col-span-6 space-y-5">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-forest uppercase">OUR CRAFTSMANSHIP</p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal mt-1.5">
                People, Craft and Quality
              </h2>
              <p className="text-sm sm:text-[15px] text-charcoal-muted leading-relaxed mt-3">
                Behind every WoodCraft product is a team of skilled craftsmen, designers and quality experts who are passionate about creating long-lasting furniture.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
              {[
                { Icon: Leaf, label: 'Premium Materials' },
                { Icon: Wrench, label: 'Expert Craftsmanship' },
                { Icon: Award, label: 'Long-Lasting Durability' },
                { Icon: Armchair, label: 'Modern & Timeless Designs' },
              ].map(({ Icon, label }) => (
                <div key={label} className="text-center p-3 rounded-xl bg-beige-light border border-neutral-200/60">
                  <Icon size={22} strokeWidth={1.6} className="text-forest mx-auto mb-2" />
                  <p className="text-xs font-medium text-charcoal leading-snug">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <NewsletterBar />
    </div>
  );
}
