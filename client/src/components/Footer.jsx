import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, MessageCircle, ShieldCheck, Instagram } from 'lucide-react';
import { buildWhatsAppUrl } from '../context/RentalContext';

export default function Footer() {
  const categories = [
    'Bridal Lehengas',
    'Bridesmaid Lehengas',
    'Designer Gowns',
    'Pre-Wedding Dresses',
    'Maternity Gowns',
    'Party Wear',
    'Ethnic Wear',
    'Blazers'
  ];

  return (
    <footer className="bg-emerald-950 text-ivory-100 border-t border-gold-400/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-0.5 rounded-full gold-shimmer-border">
                <img src="/logo.jpg" alt="The Rental Attire" className="w-12 h-12 rounded-full object-cover" />
              </div>
              <div>
                <h3 className="font-display text-xl font-semibold tracking-wider text-white">
                  THE RENTAL ATTIRE
                </h3>
                <p className="text-[11px] uppercase tracking-[0.22em] text-gold-300">
                  Thane’s Luxury Wardrobe
                </p>
              </div>
            </div>
            <p className="text-sm text-ivory-200/80 leading-relaxed">
              Curated designer bridal lehengas, couture gowns, pre-wedding trails, maternity silhouettes, and sharp blazers available on flexible rentals in Thane, Maharashtra.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={buildWhatsAppUrl('Hello The Rental Attire! I would like to book a boutique trial in Thane.')}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold-400 text-charcoal-900 text-xs font-semibold hover:bg-gold-300 transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="p-2 rounded-full border border-gold-400/40 text-gold-300 hover:bg-emerald-900 transition"
              >
                <Instagram className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-display text-lg font-semibold text-gold-300 mb-4">Outfit Collections</h4>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-ivory-200/80">
              {categories.map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/collection?category=${encodeURIComponent(cat)}`}
                    className="hover:text-gold-300 transition"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-display text-lg font-semibold text-gold-300 mb-4">Boutique Guide</h4>
            <ul className="space-y-2.5 text-sm text-ivory-200/80">
              <li>
                <Link to="/about" className="hover:text-gold-300 transition">
                  About Our Thane Studio
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="hover:text-gold-300 transition">
                  How Renting Works &amp; Pricing
                </Link>
              </li>
              <li>
                <Link to="/collection" className="hover:text-gold-300 transition">
                  Live Inventory Catalog
                </Link>
              </li>
              <li>
                <Link to="/reviews" className="hover:text-gold-300 transition">
                  Bride &amp; Client Reviews
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-gold-300 transition">
                  Book a Fitting Appointment
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="inline-flex items-center gap-1.5 text-gold-200 hover:text-white transition">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Admin Inventory Portal</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Thane Address */}
          <div className="space-y-3 text-sm text-ivory-200/85">
            <h4 className="font-display text-lg font-semibold text-gold-300 mb-4">Visit Thane Boutique</h4>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-gold-400 shrink-0 mt-1" />
              <span>
                Shop 14, Courtyard Arcade, Near Hiranandani Estate, Ghodbunder Road, Thane West, Maharashtra 400607
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-gold-400 shrink-0" />
              <span>+91 98200 12345</span>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-gold-400 shrink-0 mt-1" />
              <span>Tue – Sun: 11:00 AM – 8:30 PM (Mondays by Appointment)</span>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-emerald-800/70 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ivory-200/60">
          <p>© {new Date().getFullYear()} The Rental Attire · Thane, Maharashtra. All rights reserved.</p>
          <p>Hygiene-Certified Couture · Transparent Rental Pricing · Instant Deposit Refunds</p>
        </div>
      </div>
    </footer>
  );
}
