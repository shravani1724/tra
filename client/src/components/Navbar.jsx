import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Calendar,
  ShoppingBag,
  MessageCircle,
  Menu,
  X,
  ChevronDown,
  ShieldCheck
} from 'lucide-react';
import { useRental, buildWhatsAppUrl } from '../context/RentalContext';
import { useAuth } from '../context/AuthContext';

const COLLECTION_CATEGORIES = [
  'Bridal Lehengas',
  'Bridesmaid Lehengas',
  'Designer Gowns',
  'Pre-Wedding Dresses',
  'Maternity Gowns',
  'Party Wear',
  'Ethnic Wear',
  'Blazers',
  'Jewellery'
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collectionMenuOpen, setCollectionMenuOpen] = useState(false);
  const { startDate, endDate, totals, setIsBagOpen, setIsDateModalOpen } = useRental();
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  const whatsappHref = buildWhatsAppUrl(
    `Hello The Rental Attire (Thane)! I would like to inquire about renting an outfit for ${startDate} to ${endDate}.`
  );

  const linkClass = ({ isActive }) =>
    `text-[13px] xl:text-sm font-medium tracking-wide whitespace-nowrap transition py-1 ${
      isActive
        ? 'text-emerald-900 font-semibold border-b-2 border-emerald-900'
        : 'text-charcoal-800 hover:text-emerald-900'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#F5EFE1]/95 backdrop-blur-md border-b border-charcoal-900/15">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-16 sm:h-20">
          {/* Left: Clear Logo & Brand Name */}
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3 shrink-0 group mr-2 lg:mr-8 xl:mr-12">
            <div className="p-0.5 rounded-full border-2 border-gold-500 bg-white shadow-sm shrink-0">
              <img
                src="/logo.jpg"
                alt="The Rental Attire Logo"
                className="w-9 h-9 sm:w-11 sm:h-11 rounded-full object-cover"
              />
            </div>
            <div className="leading-tight whitespace-nowrap">
              <div className="font-display text-base sm:text-xl font-bold tracking-[0.06em] sm:tracking-[0.08em] text-charcoal-900 group-hover:text-emerald-900 transition">
                THE RENTAL ATTIRE
              </div>
              <div className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] sm:tracking-[0.22em] text-emerald-900 font-semibold">
                Thane Boutique
              </div>
            </div>
          </Link>

          {/* Center-Left Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-7">
            <NavLink to="/" end className={linkClass}>
              Home
            </NavLink>
            <NavLink to="/about" className={linkClass}>
              About Us
            </NavLink>

            {/* Outfit Collection Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setCollectionMenuOpen(true)}
              onMouseLeave={() => setCollectionMenuOpen(false)}
            >
              <NavLink
                to="/collection"
                className={({ isActive }) =>
                  `inline-flex items-center gap-1 text-[13px] xl:text-sm font-medium tracking-wide whitespace-nowrap transition py-1 ${
                    isActive
                      ? 'text-emerald-900 font-semibold border-b-2 border-emerald-900'
                      : 'text-charcoal-800 hover:text-emerald-900'
                  }`
                }
              >
                <span>Outfit Collection</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-75" />
              </NavLink>

              {collectionMenuOpen && (
                <div className="absolute left-0 top-full pt-2 w-60 z-50">
                  <div className="rounded-xl bg-[#F5EFE1] border border-charcoal-900/15 shadow-xl py-2">
                    <Link
                      to="/collection"
                      onClick={() => setCollectionMenuOpen(false)}
                      className="block px-4 py-2 text-xs font-bold uppercase tracking-wider text-emerald-900 hover:bg-ivory-200/70"
                    >
                      All Inventory Outfits
                    </Link>
                    <div className="my-1 border-t border-charcoal-900/10" />
                    {COLLECTION_CATEGORIES.map((cat) => (
                      <Link
                        key={cat}
                        to={`/collection?category=${encodeURIComponent(cat)}`}
                        onClick={() => setCollectionMenuOpen(false)}
                        className="block px-4 py-2 text-xs font-medium text-charcoal-800 hover:bg-emerald-900 hover:text-[#F5EFE1] transition"
                      >
                        {cat}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <NavLink to="/pricing" className={linkClass}>
              Pricing &amp; Process
            </NavLink>
            <NavLink to="/reviews" className={linkClass}>
              Reviews
            </NavLink>
            <NavLink to="/contact" className={linkClass}>
              Contact
            </NavLink>
          </nav>

          {/* Generous Space After Contact Before Select Date */}
          <div className="hidden lg:flex flex-1 min-w-[48px]" />

          {/* Right Action Cluster (Image-matched clean framed buttons) */}
          <div className="flex items-center gap-2.5 ml-auto shrink-0">
            <button
              type="button"
              onClick={() => setIsDateModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 border border-charcoal-900/35 bg-transparent text-charcoal-900 text-xs font-semibold hover:border-emerald-900 hover:bg-emerald-900/5 transition whitespace-nowrap"
              title={`Selected dates: ${startDate} to ${endDate}`}
            >
              <Calendar className="w-3.5 h-3.5 text-emerald-900" />
              <span>Select Date</span>
            </button>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 px-4 py-2.5 bg-emerald-900 text-[#F5EFE1] text-xs font-semibold hover:bg-emerald-800 transition whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5 text-gold-300" />
              <span>WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setIsBagOpen(true)}
              className="relative inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-charcoal-900/25 bg-white/70 text-charcoal-900 text-xs font-semibold hover:border-emerald-900 transition whitespace-nowrap"
              aria-label="Open Rental Bag"
            >
              <ShoppingBag className="w-4 h-4 text-emerald-900" />
              <span className="hidden xl:inline">Bag</span>
              {totals.itemCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-emerald-900 text-[#F5EFE1] text-[10px] font-bold">
                  {totals.itemCount}
                </span>
              )}
            </button>

            <Link
              to={isAuthenticated ? '/admin/dashboard' : '/admin/login'}
              className="hidden sm:inline-flex items-center gap-1 px-3 py-2.5 text-xs font-medium text-charcoal-700 hover:text-emerald-900 transition whitespace-nowrap"
              title="Admin Dashboard Login"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-900" />
              <span className="hidden xl:inline">{isAuthenticated ? 'Dashboard' : 'Admin'}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="lg:hidden p-2 border border-charcoal-900/20 text-charcoal-900 hover:bg-ivory-200"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-charcoal-900/15 bg-[#F5EFE1] px-4 py-4 space-y-3 shadow-lg max-h-[82dvh] overflow-y-auto">
          <div className="space-y-1">
            {[
              { to: '/', label: 'Home' },
              { to: '/about', label: 'About Us' },
              { to: '/collection', label: 'Outfit Collection (All)' },
              { to: '/pricing', label: 'Pricing & Process' },
              { to: '/reviews', label: 'Customer Reviews' },
              { to: '/contact', label: 'Contact' },
              {
                to: isAuthenticated ? '/admin/dashboard' : '/admin/login',
                label: isAuthenticated ? 'Admin Dashboard' : 'Admin Login'
              }
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2.5 text-sm font-medium ${
                  location.pathname === item.to
                    ? 'bg-emerald-900 text-[#F5EFE1]'
                    : 'text-charcoal-900 hover:bg-ivory-200'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="pt-2 border-t border-charcoal-900/10">
            <div className="text-[10px] uppercase tracking-wider font-bold text-emerald-900 mb-2 px-1">
              Browse by Category
            </div>
            <div className="flex flex-wrap gap-1.5">
              {COLLECTION_CATEGORIES.map((cat) => (
                <Link
                  key={cat}
                  to={`/collection?category=${encodeURIComponent(cat)}`}
                  onClick={() => setMobileOpen(false)}
                  className="px-2.5 py-1.5 rounded-lg bg-white/80 border border-charcoal-900/15 text-[11px] font-medium text-charcoal-800"
                >
                  {cat}
                </Link>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-charcoal-900/15 flex gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setIsDateModalOpen(true);
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 border border-charcoal-900/35 text-xs font-semibold text-charcoal-900"
            >
              <Calendar className="w-4 h-4 text-emerald-900" />
              <span>Select Date</span>
            </button>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 bg-emerald-900 text-[#F5EFE1] text-xs font-semibold"
            >
              <MessageCircle className="w-4 h-4 text-gold-300" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
