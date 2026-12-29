import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { MapPin, Phone, Mail, Clock, Send, MessageCircle, Instagram, Youtube, Facebook, Linkedin, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';
import PageBanner from '../components/common/PageBanner';
import { addToast } from '../store/toastSlice';

const WHATSAPP_NUMBER = '917200436527'; // +91 7200436527

const buildWhatsAppUrl = (form) => {
  const lines = [
    '*New Inquiry — WoodCraft Furniture*',
    '',
    `*Name:* ${form.fullName}`,
    `*Email:* ${form.email}`,
    form.phone ? `*Phone:* ${form.phone}` : null,
    `*Subject:* ${form.subject}`,
    `*Message:* ${form.message}`,
  ].filter((line) => line !== null);

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
};

export default function ContactPage() {
  const dispatch = useDispatch();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [lastWhatsappUrl, setLastWhatsappUrl] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const waUrl = buildWhatsAppUrl(form);
    setLoading(true);

    // Open WhatsApp directly within the user gesture flow so browsers allow the tab
    const win = window.open(waUrl, '_blank', 'noopener,noreferrer');

    try {
      const { data } = await api.post('/content/contact', form);
      dispatch(addToast({ message: data.message || 'Message saved and opened in WhatsApp!' }));
    } catch {
      dispatch(addToast({ message: 'Opening WhatsApp to send your message to our team.' }));
    } finally {
      setLastWhatsappUrl(waUrl);
      setForm({ fullName: '', email: '', phone: '', subject: '', message: '' });
      setLoading(false);
      if (!win) {
        dispatch(addToast({ message: 'Tap "Send on WhatsApp" below if the popup was blocked.', type: 'error' }));
      }
    }
  };

  return (
    <div className="bg-white">
      <PageBanner
        title="Contact Us"
        subtitle="We’re here to help you with your furniture needs. Get in touch with us anytime!"
        breadcrumbs={[{ label: 'Contact Us' }]}
      />

      <section className="container-wc py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left Info Panel */}
          <div className="lg:col-span-3 bg-beige-light border border-neutral-200/80 rounded-2xl p-6 space-y-5">
            {[
              {
                Icon: MapPin,
                title: 'Our Address',
                lines: ['No. 42, MBS Nagar,', 'Hasthampatti, Salem,', 'Tamil Nadu – 636006'],
              },
              { Icon: Phone, title: 'Call / WhatsApp', lines: ['+91 72004 36527'] },
              { Icon: Mail, title: 'Email Us', lines: ['support@woodcraft.in'] },
              {
                Icon: Clock,
                title: 'Business Hours',
                lines: ['Mon – Sat : 9:30 AM – 7:00 PM', 'Sunday : 10:00 AM – 5:00 PM'],
              },
            ].map(({ Icon, title, lines }, i) => (
              <div key={title} className={`flex items-start gap-3 ${i > 0 ? 'pt-4 border-t border-neutral-200/80' : ''}`}>
                <Icon size={20} strokeWidth={1.6} className="text-forest shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-charcoal">{title}</h3>
                  {lines.map((l) => (
                    <p key={l} className="text-xs text-charcoal-muted mt-0.5 leading-relaxed">{l}</p>
                  ))}
                </div>
              </div>
            ))}

            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hi WoodCraft Furniture, I have an inquiry.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1FB858] text-white text-xs font-semibold py-2.5 px-4 rounded-xl transition-colors"
            >
              <MessageCircle size={15} /> Chat on WhatsApp
            </a>

            <div className="pt-4 border-t border-neutral-200/80 flex items-center justify-between">
              <span className="text-xs font-semibold text-charcoal">Follow Us</span>
              <div className="flex items-center gap-2">
                {[Instagram, Youtube, Facebook, Linkedin].map((Icon, idx) => (
                  <a
                    key={idx}
                    href="#social"
                    onClick={(e) => e.preventDefault()}
                    className="h-7 w-7 rounded-md border border-neutral-300 flex items-center justify-center text-charcoal hover:border-forest hover:text-forest transition-colors"
                  >
                    <Icon size={14} />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Center Contact Form */}
          <div className="lg:col-span-6 px-1 sm:px-3">
            <h2 className="font-serif text-3xl font-bold text-charcoal">Send Us a Message</h2>
            <p className="text-sm text-charcoal-muted mt-2 mb-6">
              Have a question, feedback or a custom furniture request? Fill in the form below and it will be sent directly to our team on WhatsApp (+91 72004 36527).
            </p>

            {lastWhatsappUrl && (
              <div className="mb-5 p-4 rounded-xl bg-forest-soft border border-forest/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs text-forest font-medium">
                  <CheckCircle2 size={18} className="shrink-0" />
                  <span>Your inquiry is ready! If WhatsApp didn’t open automatically, tap the button.</span>
                </div>
                <a
                  href={lastWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 bg-[#25D366] hover:bg-[#1FB858] text-white text-xs font-semibold px-4 py-2 rounded-lg shrink-0 transition-colors"
                >
                  <MessageCircle size={14} /> Send on WhatsApp
                </a>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-charcoal block mb-1.5">Full Name *</label>
                  <input
                    required
                    className="input-wc"
                    placeholder="Enter your name"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-charcoal block mb-1.5">Email Address *</label>
                  <input
                    required
                    type="email"
                    className="input-wc"
                    placeholder="Enter your email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-charcoal block mb-1.5">Phone Number</label>
                  <input
                    className="input-wc"
                    placeholder="Enter your phone number"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-charcoal block mb-1.5">Subject *</label>
                  <select
                    required
                    className="input-wc"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  >
                    <option value="">Select a subject</option>
                    <option>Product Inquiry</option>
                    <option>Custom Furniture Order</option>
                    <option>Order Status &amp; Delivery</option>
                    <option>Returns &amp; Warranty</option>
                    <option>Bulk / Corporate Order</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-charcoal block mb-1.5">Message *</label>
                <textarea
                  required
                  rows={5}
                  className="input-wc"
                  placeholder="Write your message here..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
              </div>

              <button type="submit" disabled={loading} className="btn-primary px-8 py-3">
                <Send size={15} />
                {loading ? 'Sending...' : 'Send Message via WhatsApp'}
              </button>
            </form>
          </div>

          {/* Right Showroom Map Card */}
          <div className="lg:col-span-3 bg-beige border border-neutral-200/80 rounded-2xl p-4 space-y-4">
            <div className="relative h-56 rounded-xl overflow-hidden bg-beige border border-neutral-200">
              <iframe
                title="EXCEL ENGINEERING COLLEGE - AUTONOMOUS Location Map"
                src="https://maps.google.com/maps?q=11.4484819,77.7710074+(EXCEL%20ENGINEERING%20COLLEGE)&t=&z=16&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>

            <div className="px-1">
              <h3 className="font-serif text-xl font-bold text-charcoal">Visit Our Store</h3>
              <p className="text-xs text-charcoal-muted mt-1.5 leading-relaxed">
                Experience our furniture in person at our showroom in Salem.
              </p>
              <a
                href="https://www.google.com/maps/place/EXCEL+ENGINEERING+COLLEGE+-+AUTONOMOUS/@11.4484871,77.7684271,17z/data=!4m6!3m5!1s0x3ba95dbd720a5dab:0xad53224540a44024!8m2!3d11.4484819!4d77.7710074!16s%2Fm%2F0x1s_1k?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline w-full mt-4 py-2.5 text-xs"
              >
                <MapPin size={14} /> Get Directions
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
