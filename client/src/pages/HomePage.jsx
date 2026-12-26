import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Sparkles,
  ShieldCheck,
  MessageCircle,
  Star,
  MapPin
} from 'lucide-react';
import { api } from '../api/client';
import { useRental, buildWhatsAppUrl } from '../context/RentalContext';
import ProductCard from '../components/ProductCard';
import HowItWorks from '../components/HowItWorks';

const CATEGORY_CARDS = [
  {
    name: 'Bridal Lehengas',
    subtitle: 'Hand-embroidered Zardozi & Velvet',
    image: '/images/bridal-lehenga.jpg'
  },
  {
    name: 'Bridesmaid Lehengas',
    subtitle: 'Pastel Sequins & Sangeet Swirl',
    image: '/images/bridesmaid-lehenga.jpg'
  },
  {
    name: 'Designer Gowns',
    subtitle: 'Couture Reception & Gala Silhouettes',
    image: '/images/designer-gown.jpg'
  },
  {
    name: 'Pre-Wedding Dresses',
    subtitle: 'Dramatic Trails & Destination Looks',
    image: '/images/pre-wedding-dress.jpg'
  },
  {
    name: 'Maternity Gowns',
    subtitle: 'Soft Chiffon Photoshoot Drapes',
    image: '/images/maternity-gown.jpg'
  },
  {
    name: 'Party Wear',
    subtitle: 'Pre-Draped Cocktail Saree Gowns',
    image: '/images/party-wear.jpg'
  },
  {
    name: 'Ethnic Wear',
    subtitle: 'Banarasi Anarkalis & Festive Suits',
    image: '/images/ethnic-wear.jpg'
  },
  {
    name: 'Blazers',
    subtitle: 'Tailored Luxury Power Suits',
    image: '/images/blazer.jpg'
  }
];

export default function HomePage() {
  const { startDate, endDate, rentalDays, setIsDateModalOpen } = useRental();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.getProducts({ featured: 'true', startDate, endDate }),
      api.getReviews()
    ])
      .then(([prodRes, revRes]) => {
        setFeaturedProducts(prodRes.products.slice(0, 6));
        setReviews(revRes.reviews.slice(0, 3));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [startDate, endDate]);

  return (
    <div>
      {/* Editorial Hero */}
      <section className="relative overflow-hidden bg-emerald-950 text-ivory-50">
        <div className="absolute inset-0">
          <img
            src="/images/hero-boutique.jpg"
            alt="The Rental Attire Boutique Studio"
            className="w-full h-full object-cover object-center opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-950 via-emerald-950/85 to-emerald-950/35" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full border border-gold-400/50 bg-emerald-900/70 backdrop-blur-sm text-[11px] sm:text-xs font-medium tracking-wider text-gold-200">
                <MapPin className="w-3.5 h-3.5 text-gold-400 shrink-0" />
                <span>Thane, Maharashtra · Women’s Couture Rental Boutique</span>
              </div>

              <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-semibold leading-[1.06] text-white">
                Wear Royalty.
                <span className="block text-gold-300 italic font-normal mt-1">
                  Rent Without Compromise.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-ivory-200/90 max-w-xl leading-relaxed">
                From heritage emerald bridal lehengas and flowing pre-wedding trails to maternity photoshoot gowns and tailored blazers—curate your dream celebration wardrobe in Thane at 10–15% of retail price.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/collection"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gold-400 text-charcoal-900 text-sm font-bold hover:bg-gold-300 transition shadow-gold"
                >
                  <span>Explore Outfit Collection</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  type="button"
                  onClick={() => setIsDateModalOpen(true)}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-gold-300/60 bg-emerald-900/60 backdrop-blur-sm text-ivory-50 text-sm font-semibold hover:bg-emerald-900 transition"
                >
                  <Calendar className="w-4 h-4 text-gold-300" />
                  <span>
                    Dates: {startDate} – {endDate} ({rentalDays}d)
                  </span>
                </button>

                <a
                  href={buildWhatsAppUrl(
                    'Hello The Rental Attire (Thane)! I would like to book a boutique trial.'
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-ivory-200/30 text-ivory-100 text-sm font-medium hover:border-gold-300 hover:text-gold-200 transition"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-300" />
                  <span>WhatsApp Trial</span>
                </a>
              </div>

              {/* Trust Badges */}
              <div className="pt-6 grid grid-cols-3 gap-3 sm:gap-4 max-w-lg border-t border-emerald-800/70 text-[11px] sm:text-xs">
                <div>
                  <div className="font-display text-xl sm:text-2xl font-bold text-gold-300">8+</div>
                  <div className="text-ivory-200/75">Signature Categories</div>
                </div>
                <div>
                  <div className="font-display text-xl sm:text-2xl font-bold text-gold-300">Up to 88%</div>
                  <div className="text-ivory-200/75">Savings vs Buying</div>
                </div>
                <div>
                  <div className="font-display text-xl sm:text-2xl font-bold text-gold-300">100%</div>
                  <div className="text-ivory-200/75">Live Inventory Checked</div>
                </div>
              </div>
            </div>

            {/* Right Framed Crest Card */}
            <div className="lg:col-span-5 hidden lg:flex justify-end">
              <div className="relative w-full max-w-sm rounded-3xl p-6 bg-ivory-50/95 text-charcoal-900 shadow-2xl border-2 border-gold-300">
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="p-1 rounded-full gold-shimmer-border shadow-gold">
                    <img
                      src="/logo.jpg"
                      alt="The Rental Attire Crest"
                      className="w-28 h-28 rounded-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.28em] text-emerald-900 font-semibold">
                      Thane West Studio
                    </div>
                    <h2 className="font-display text-3xl font-semibold text-charcoal-900 mt-1">
                      The Rental Attire
                    </h2>
                    <p className="text-xs text-charcoal-600 mt-1">
                      Wedding Lehengas · Designer Gowns · Dresses · Jewellery
                    </p>
                  </div>
                  <div className="w-full pt-3 border-t border-ivory-200 space-y-2 text-xs text-left">
                    <div className="flex items-center gap-2 text-emerald-900 font-medium">
                      <ShieldCheck className="w-4 h-4 text-gold-500 shrink-0" />
                      <span>Customers checkout strictly from live boutique stock</span>
                    </div>
                    <div className="flex items-center gap-2 text-emerald-900 font-medium">
                      <Sparkles className="w-4 h-4 text-gold-500 shrink-0" />
                      <span>Custom fitting &amp; steam-clean included</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/collection')}
                    className="w-full py-3 rounded-xl bg-emerald-900 text-ivory-50 text-xs font-semibold hover:bg-emerald-800 transition"
                  >
                    View Live Available Inventory
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8 Core Categories Showcase */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-xs uppercase tracking-[0.28em] text-gold-600 font-semibold">
              Curated Wardrobe Categories
            </span>
            <h2 className="font-display text-4xl sm:text-5xl font-semibold text-charcoal-900 mt-2">
              Every Celebration, Tailored
            </h2>
          </div>
          <Link
            to="/collection"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-900 hover:text-gold-600 transition"
          >
            <span>Browse Complete Collection</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {CATEGORY_CARDS.map((cat) => (
            <Link
              key={cat.name}
              to={`/collection?category=${encodeURIComponent(cat.name)}`}
              className="group relative aspect-[3/4] rounded-2xl overflow-hidden border border-ivory-200 shadow-sm hover:shadow-boutique hover:border-gold-400 transition-all"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/85 via-charcoal-900/20 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-4 text-white">
                <h3 className="font-display text-xl sm:text-2xl font-semibold leading-tight group-hover:text-gold-300 transition">
                  {cat.name}
                </h3>
                <p className="text-[11px] text-ivory-200/85 mt-0.5">{cat.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Inventory */}
      <section className="py-16 bg-white border-y border-ivory-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs uppercase tracking-[0.28em] text-gold-600 font-semibold">
                Live Boutique Inventory ({startDate} → {endDate})
              </span>
              <h2 className="font-display text-4xl sm:text-5xl font-semibold text-charcoal-900 mt-2">
                Signature Designer Arrivals
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setIsDateModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-gold-400 bg-ivory-50 text-xs font-semibold text-emerald-900 hover:bg-ivory-100 transition self-start"
            >
              <Calendar className="w-4 h-4 text-gold-600" />
              <span>Change Rental Dates</span>
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-[460px] rounded-2xl bg-ivory-100 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Link
              to="/collection"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-emerald-900 text-ivory-50 text-sm font-semibold hover:bg-emerald-800 transition shadow-boutique"
            >
              <span>View All Available Outfits</span>
              <ArrowRight className="w-4 h-4 text-gold-300" />
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <HowItWorks />

      {/* Customer Reviews Preview */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-xs uppercase tracking-[0.28em] text-gold-600 font-semibold">
              Verified Thane &amp; Mumbai Clients
            </span>
            <h2 className="font-display text-4xl sm:text-5xl font-semibold text-charcoal-900 mt-2">
              Loved by Brides &amp; Stylists
            </h2>
          </div>
          <Link
            to="/reviews"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-900 hover:text-gold-600"
          >
            <span>Read All Reviews &amp; Leave Yours</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="rounded-3xl bg-white border border-ivory-200 p-7 shadow-sm flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-1 text-gold-400">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-gold-400" />
                  ))}
                </div>
                <p className="text-sm text-charcoal-700 leading-relaxed italic">“{rev.comment}”</p>
              </div>
              <div className="pt-4 border-t border-ivory-200">
                <div className="font-display text-lg font-semibold text-charcoal-900">
                  {rev.customer_name}
                </div>
                <div className="text-xs text-emerald-900 font-medium">{rev.outfit_rented}</div>
                <div className="text-[11px] text-charcoal-600">{rev.location}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
