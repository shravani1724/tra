import { Link } from 'react-router-dom';
import { Sparkles, ShieldCheck, Scissors, HeartHandshake, MapPin, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../context/RentalContext';
import HowItWorks from '../components/HowItWorks';

export default function AboutPage() {
  return (
    <div>
      {/* Header Banner */}
      <section className="bg-emerald-950 text-ivory-50 py-20 border-b border-gold-400/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <span className="text-xs uppercase tracking-[0.28em] text-gold-300 font-semibold">
            Our Story · Thane, Maharashtra
          </span>
          <h1 className="font-display text-5xl sm:text-6xl font-semibold">
            Curated Couture, Thoughtfully Shared
          </h1>
          <div className="filigree-divider">
            <span className="w-2 h-2 rotate-45 bg-gold-400" />
          </div>
          <p className="text-base sm:text-lg text-ivory-200/85 max-w-3xl mx-auto leading-relaxed">
            Born in Thane West, <strong>The Rental Attire</strong> empowers women across Thane and Mumbai to step into museum-grade bridal lehengas, red-carpet designer gowns, pre-wedding trails, maternity silhouettes, and bespoke blazers—without spending lakhs on one-time wear.
          </p>
        </div>
      </section>

      {/* Studio Story + Image */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="relative">
            <div className="rounded-3xl overflow-hidden border-2 border-gold-300 shadow-boutique">
              <img
                src="/images/hero-boutique.jpg"
                alt="The Rental Attire Thane Boutique"
                className="w-full h-[440px] object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -right-4 sm:right-6 bg-white rounded-2xl border border-gold-300 p-4 shadow-xl flex items-center gap-3">
              <img src="/logo.jpg" alt="Crest" className="w-12 h-12 rounded-full object-cover" />
              <div>
                <div className="font-display text-lg font-semibold text-charcoal-900">
                  Thane’s Trusted Studio
                </div>
                <div className="text-xs text-emerald-900 font-medium">
                  Near Hiranandani Estate, Ghodbunder Rd
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <span className="text-xs uppercase tracking-[0.25em] text-gold-600 font-semibold">
              Why Women Choose Us
            </span>
            <h2 className="font-display text-4xl font-semibold text-charcoal-900">
              Boutique Craftsmanship Meets Smart Wardrobe Economics
            </h2>
            <p className="text-sm sm:text-base text-charcoal-700 leading-relaxed">
              Every piece at The Rental Attire is hand-picked for intricate craftsmanship, rich fabric fall, and timeless photography appeal. Rather than letting a ₹1.4 Lakh bridal lehenga sit boxed in a cupboard after one ceremony, our circular luxury model lets you wear bespoke artistry fresh from our studio.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {[
                {
                  icon: ShieldCheck,
                  title: '7-Step Hygiene Sanitization',
                  text: 'Medical-grade steam sterilization & luxury dry-cleaning after every single rental.'
                },
                {
                  icon: Scissors,
                  title: 'In-House Custom Alterations',
                  text: 'Our Thane master tailors fit blouses & hemlines to your measurements safely.'
                },
                {
                  icon: Sparkles,
                  title: 'Verified Real Inventory',
                  text: 'What you see online is physically in our Thane racks—no surprise cancellations.'
                },
                {
                  icon: HeartHandshake,
                  title: 'Transparent Security Deposit',
                  text: 'Zero hidden fees; deposits are refunded promptly on outfit return.'
                }
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="p-4 rounded-2xl bg-white border border-ivory-200 space-y-1.5">
                    <Icon className="w-5 h-5 text-emerald-900" />
                    <h3 className="font-display text-xl font-semibold text-charcoal-900">{item.title}</h3>
                    <p className="text-xs text-charcoal-600 leading-relaxed">{item.text}</p>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3 pt-4">
              <Link
                to="/collection"
                className="px-6 py-3 rounded-full bg-emerald-900 text-ivory-50 text-xs font-semibold hover:bg-emerald-800 transition"
              >
                Explore Our Inventory
              </Link>
              <a
                href={buildWhatsAppUrl('Hello! I visited your About page and want to book a trial in Thane.')}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-emerald-900 text-emerald-900 text-xs font-semibold hover:bg-ivory-100 transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Book Studio Visit on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <HowItWorks />

      {/* Location Callout */}
      <section className="py-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="rounded-3xl bg-emerald-950 text-ivory-50 p-10 border border-gold-400/40 space-y-4">
          <MapPin className="w-8 h-8 text-gold-300 mx-auto" />
          <h3 className="font-display text-3xl font-semibold">Visit Our Thane West Atelier</h3>
          <p className="text-sm text-ivory-200/85 max-w-xl mx-auto">
            Shop 14, Courtyard Arcade, Near Hiranandani Estate, Ghodbunder Road, Thane West, Maharashtra 400607 · Open Tuesday–Sunday, 11 AM to 8:30 PM.
          </p>
          <div className="pt-2">
            <Link
              to="/contact"
              className="inline-block px-7 py-3 rounded-full bg-gold-400 text-charcoal-900 text-xs font-bold hover:bg-gold-300 transition"
            >
              Directions &amp; Trial Booking
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
