import { Link } from 'react-router-dom';
import { Calendar, Check, MessageCircle, ArrowRight } from 'lucide-react';
import HowItWorks from '../components/HowItWorks';
import { useRental, buildWhatsAppUrl } from '../context/RentalContext';

const PRICING_TIERS = [
  { category: 'Bridal Lehengas', range: '₹6,500 – ₹12,000', deposit: '₹7,000 – ₹10,000', retail: '₹95,000 – ₹2,20,000' },
  { category: 'Bridesmaid Lehengas', range: '₹2,500 – ₹4,500', deposit: '₹3,000', retail: '₹30,000 – ₹55,000' },
  { category: 'Designer Gowns', range: '₹3,500 – ₹6,500', deposit: '₹4,000 – ₹5,000', retail: '₹45,000 – ₹90,000' },
  { category: 'Pre-Wedding Dresses', range: '₹3,000 – ₹5,500', deposit: '₹3,500 – ₹4,500', retail: '₹38,000 – ₹75,000' },
  { category: 'Maternity Gowns', range: '₹1,800 – ₹3,200', deposit: '₹2,000 – ₹2,500', retail: '₹18,000 – ₹32,000' },
  { category: 'Party Wear', range: '₹2,200 – ₹4,000', deposit: '₹2,500 – ₹3,500', retail: '₹25,000 – ₹48,000' },
  { category: 'Ethnic Wear', range: '₹2,000 – ₹3,800', deposit: '₹2,500', retail: '₹22,000 – ₹42,000' },
  { category: 'Blazers', range: '₹1,800 – ₹3,000', deposit: '₹2,000', retail: '₹20,000 – ₹35,000' },
  { category: 'Jewellery Add-Ons', range: '₹1,000 – ₹2,500', deposit: '₹1,500 – ₹2,500', retail: '₹15,000 – ₹35,000' }
];

export default function PricingPage() {
  const { setIsDateModalOpen } = useRental();

  return (
    <div>
      <section className="bg-emerald-950 text-ivory-50 py-16 border-b border-gold-400/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <span className="text-xs uppercase tracking-[0.28em] text-gold-300 font-semibold">
            Transparent Rental Pricing &amp; Process
          </span>
          <h1 className="font-display text-5xl font-semibold">
            How Renting Works &amp; Rental Price Guide
          </h1>
          <p className="text-sm sm:text-base text-ivory-200/85 max-w-2xl mx-auto">
            Standard rentals cover a 3-day celebration window (Pickup Day, Event Day, Return Day). Need extra days for an outstation wedding? Add extra days transparently at checkout.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setIsDateModalOpen(true)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gold-400 text-charcoal-900 text-xs font-bold hover:bg-gold-300 transition"
            >
              <Calendar className="w-4 h-4" />
              <span>Select Your Rental Dates</span>
            </button>
            <Link
              to="/collection"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-gold-300/60 text-ivory-50 text-xs font-semibold hover:bg-emerald-900 transition"
            >
              <span>Browse Live Inventory</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      <HowItWorks />

      {/* Category Price Table */}
      <section className="py-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center">
          <h2 className="font-display text-4xl font-semibold text-charcoal-900">
            3-Day Rental Price Guide
          </h2>
          <p className="text-sm text-charcoal-600 mt-1">
            Includes complimentary custom fitting in Thane &amp; post-rental dry cleaning.
          </p>
        </div>

        {/* Mobile Card View */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.category}
              className="rounded-2xl border border-ivory-200 bg-white p-5 shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-2xl font-semibold text-charcoal-900">
                  {tier.category}
                </h3>
                <Link
                  to={`/collection?category=${encodeURIComponent(
                    tier.category === 'Jewellery Add-Ons' ? 'Jewellery' : tier.category
                  )}`}
                  className="text-xs font-semibold text-emerald-900 underline underline-offset-2 shrink-0"
                >
                  View →
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-ivory-200">
                <div>
                  <div className="text-charcoal-600">3-Day Rental</div>
                  <div className="font-bold text-emerald-900 text-sm">{tier.range}</div>
                </div>
                <div>
                  <div className="text-charcoal-600">Deposit</div>
                  <div className="font-semibold text-charcoal-800">{tier.deposit}</div>
                </div>
                <div className="col-span-2 text-charcoal-600">
                  Retail Value: <span className="line-through">{tier.retail}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto rounded-3xl border border-ivory-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-emerald-950 text-gold-200 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Outfit Category</th>
                <th className="px-6 py-4">3-Day Rental Price</th>
                <th className="px-6 py-4">Refundable Deposit</th>
                <th className="px-6 py-4">Retail Value</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200">
              {PRICING_TIERS.map((tier) => (
                <tr key={tier.category} className="hover:bg-ivory-50 transition">
                  <td className="px-6 py-4 font-display text-xl font-semibold text-charcoal-900">
                    {tier.category}
                  </td>
                  <td className="px-6 py-4 font-bold text-emerald-900">{tier.range}</td>
                  <td className="px-6 py-4 text-charcoal-700">{tier.deposit}</td>
                  <td className="px-6 py-4 text-charcoal-600 line-through">{tier.retail}</td>
                  <td className="px-6 py-4 text-right">
                    <Link
                      to={`/collection?category=${encodeURIComponent(
                        tier.category === 'Jewellery Add-Ons' ? 'Jewellery' : tier.category
                      )}`}
                      className="text-xs font-semibold text-emerald-900 hover:text-gold-600 underline underline-offset-2"
                    >
                      View Outfits →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Policies */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          <div className="rounded-3xl bg-white border border-ivory-200 p-7 space-y-3">
            <h3 className="font-display text-2xl font-semibold text-charcoal-900">
              What’s Included in Every Rental
            </h3>
            <ul className="space-y-2.5 text-sm text-charcoal-700">
              {[
                'Complimentary in-boutique size alteration at our Thane West studio',
                'Sanitized garment bag, matching dupatta pinning & hanger',
                'Full luxury dry-cleaning & steam pressing after return',
                'Real-time inventory lock so your outfit is guaranteed on your date'
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-800 shrink-0 mt-1" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl bg-emerald-950 text-ivory-50 p-7 space-y-4 border border-gold-400/40">
            <h3 className="font-display text-2xl font-semibold text-gold-300">
              Need Group Bridesmaid or Outstation Pricing?
            </h3>
            <p className="text-sm text-ivory-200/85 leading-relaxed">
              Planning coordinated bridesmaid lehengas or a destination pre-wedding shoot? Chat with our Thane stylists for custom multi-day and group packages.
            </p>
            <a
              href={buildWhatsAppUrl(
                'Hello The Rental Attire! I want to inquire about multi-day / bridesmaid group rental pricing.'
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gold-400 text-charcoal-900 text-xs font-bold hover:bg-gold-300 transition"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Ask Stylist on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
