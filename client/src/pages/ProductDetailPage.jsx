import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  ShoppingBag,
  MessageCircle,
  AlertCircle,
  Info
} from 'lucide-react';
import { api } from '../api/client';
import {
  useRental,
  formatINR,
  getRentalDays,
  computeRentForProduct,
  buildWhatsAppUrl
} from '../context/RentalContext';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { startDate, endDate, setRentalDates, addToBag } = useRental();

  const [product, setProduct] = useState(null);
  const [upcomingBookings, setUpcomingBookings] = useState([]);
  const [selectedSize, setSelectedSize] = useState('');
  const [localStart, setLocalStart] = useState(startDate);
  const [localEnd, setLocalEnd] = useState(endDate);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    setLocalStart(startDate);
    setLocalEnd(endDate);
  }, [startDate, endDate]);

  useEffect(() => {
    setLoading(true);
    api
      .getProduct(id, { startDate: localStart, endDate: localEnd })
      .then((res) => {
        setProduct(res.product);
        setUpcomingBookings(res.upcomingBookings || []);
        setSelectedSize((prev) =>
          prev && res.product.sizes?.includes(prev) ? prev : res.product.sizes?.[0] || 'Free Size'
        );
        setError('');
      })
      .catch((err) => setError(err.message || 'Outfit not found'))
      .finally(() => setLoading(false));
  }, [id, localStart, localEnd]);

  const handleDateUpdate = (newStart, newEnd) => {
    setLocalStart(newStart);
    if (newEnd < newStart) {
      setLocalEnd(newStart);
      setRentalDates(newStart, newStart);
    } else {
      setLocalEnd(newEnd);
      setRentalDates(newStart, newEnd);
    }
  };

  if (loading && !product) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="h-[520px] rounded-3xl bg-ivory-100 animate-pulse" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-display text-4xl text-charcoal-900">Outfit Not Found</h2>
        <p className="text-sm text-charcoal-600">{error || 'This item is no longer in our catalog.'}</p>
        <Link
          to="/collection"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-emerald-900 text-ivory-50 text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Collection</span>
        </Link>
      </div>
    );
  }

  const days = getRentalDays(localStart, localEnd);
  const extraDays = Math.max(0, days - 3);
  const calculatedRent = computeRentForProduct(product, days, 1);
  const totalWithDeposit = calculatedRent + Number(product.security_deposit || 0);

  const whatsappUrl = buildWhatsAppUrl(
    `Hello The Rental Attire (Thane)! I'm interested in "${product.name}" (SKU: ${product.sku}, Size: ${selectedSize}) for ${localStart} to ${localEnd} (${days} days). Rent: ${formatINR(calculatedRent)}.`
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/collection"
        className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-900 hover:text-gold-600 mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Outfit Collection</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Image */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 rounded-3xl overflow-hidden border border-gold-300/60 bg-white shadow-boutique">
            <div className="aspect-[3/4] relative">
              <img
                src={product.image_url}
                alt={product.name}
                className="w-full h-full object-cover object-top"
              />
              <span className="absolute top-4 left-4 px-3.5 py-1.5 rounded-full bg-ivory-50/95 text-xs font-semibold text-emerald-900 border border-gold-300">
                {product.category}
              </span>
            </div>
          </div>
        </div>

        {/* Right Details, Price & Date Selection */}
        <div className="lg:col-span-7 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-charcoal-600 uppercase tracking-wider mb-2">
              <span>SKU: {product.sku}</span>
              <span>•</span>
              <span>{product.color}</span>
              <span>•</span>
              <span>{product.fabric}</span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-charcoal-900 leading-tight">
              {product.name}
            </h1>
            <p className="mt-4 text-sm sm:text-base text-charcoal-700 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Rental Price Breakdown Card */}
          <div className="rounded-3xl bg-white border border-gold-300/60 p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-ivory-200 pb-4">
              <div>
                <div className="text-xs uppercase tracking-wider text-gold-600 font-semibold">
                  Rental Price Display ({days} {days === 1 ? 'Day' : 'Days'})
                </div>
                <div className="flex items-baseline gap-3 mt-1">
                  <span className="text-3xl font-bold text-emerald-900">
                    {formatINR(calculatedRent)}
                  </span>
                  {product.retail_price > calculatedRent && (
                    <span className="text-sm text-charcoal-600 line-through">
                      Retail Value {formatINR(product.retail_price)}
                    </span>
                  )}
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs text-charcoal-600">Refundable Deposit</div>
                <div className="text-lg font-bold text-charcoal-900">
                  {formatINR(product.security_deposit)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl bg-ivory-50 p-3 border border-ivory-200">
                <div className="text-charcoal-600">Base 3-Day Rent</div>
                <div className="font-bold text-charcoal-900 text-sm mt-0.5">
                  {formatINR(product.rental_price)}
                </div>
              </div>
              <div className="rounded-xl bg-ivory-50 p-3 border border-ivory-200">
                <div className="text-charcoal-600">Extra Day Rate</div>
                <div className="font-bold text-charcoal-900 text-sm mt-0.5">
                  {formatINR(product.extra_day_price)} / day {extraDays > 0 ? `(×${extraDays})` : ''}
                </div>
              </div>
              <div className="rounded-xl bg-emerald-950 text-ivory-50 p-3">
                <div className="text-gold-300">Total Payable</div>
                <div className="font-bold text-sm mt-0.5">{formatINR(totalWithDeposit)}</div>
              </div>
            </div>
          </div>

          {/* Size Selection */}
          <div className="space-y-2.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-800">
              Select Available Size (Custom Fit Adjustments Included in Thane)
            </label>
            <div className="flex flex-wrap gap-2.5">
              {product.sizes?.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(sz)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold border transition ${
                    selectedSize === sz
                      ? 'bg-emerald-900 text-ivory-50 border-emerald-900 shadow-sm'
                      : 'bg-white text-charcoal-800 border-ivory-300 hover:border-gold-400'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Rental Date Selection */}
          <div className="rounded-3xl bg-ivory-100 border border-gold-300/60 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-emerald-900" />
                <h3 className="font-display text-2xl font-semibold text-charcoal-900">
                  Rental Date Selection
                </h3>
              </div>
              {product.in_stock ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-900 text-ivory-50 text-xs font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-gold-300" />
                  Available ({product.available_qty} in stock)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-900 text-rose-50 text-xs font-semibold">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Booked for these dates
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-charcoal-700 mb-1">
                  Pickup Date
                </label>
                <input
                  type="date"
                  min={today}
                  value={localStart}
                  onChange={(e) => handleDateUpdate(e.target.value, localEnd)}
                  className="w-full rounded-xl border border-ivory-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-charcoal-700 mb-1">
                  Return Date
                </label>
                <input
                  type="date"
                  min={localStart || today}
                  value={localEnd}
                  onChange={(e) => handleDateUpdate(localStart, e.target.value)}
                  className="w-full rounded-xl border border-ivory-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-900"
                />
              </div>
            </div>

            {upcomingBookings.length > 0 && (
              <div className="flex items-start gap-2 text-xs text-charcoal-700 bg-white/80 rounded-xl p-3 border border-ivory-200">
                <Info className="w-4 h-4 text-gold-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Upcoming Reserved Windows: </span>
                  {upcomingBookings.map((b, i) => (
                    <span key={i}>
                      {b.start_date} to {b.end_date}
                      {i < upcomingBookings.length - 1 ? ', ' : ''}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3.5">
            <button
              type="button"
              disabled={!product.in_stock}
              onClick={() => addToBag(product, selectedSize, 1)}
              className={`flex-1 inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl text-sm font-bold transition ${
                product.in_stock
                  ? 'bg-emerald-900 text-ivory-50 hover:bg-emerald-800 shadow-boutique'
                  : 'bg-ivory-200 text-charcoal-600 cursor-not-allowed'
              }`}
            >
              <ShoppingBag className="w-4 h-4 text-gold-300" />
              <span>
                {product.in_stock
                  ? `Reserve from Inventory · ${formatINR(calculatedRent)}`
                  : 'Unavailable for Selected Dates'}
              </span>
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl border-2 border-emerald-900 text-emerald-900 text-sm font-semibold hover:bg-ivory-100 transition"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Book Trial via WhatsApp</span>
            </a>
          </div>

          {/* Care & Guarantee */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs">
            <div className="p-4 rounded-2xl bg-white border border-ivory-200 flex items-start gap-3">
              <Sparkles className="w-4 h-4 text-gold-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-charcoal-900">Care &amp; Fitting Promise</div>
                <p className="text-charcoal-600 mt-0.5">{product.care_instructions}</p>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-ivory-200 flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-charcoal-900">Inventory-Only Guarantee</div>
                <p className="text-charcoal-600 mt-0.5">
                  Reserved exclusively from physical Thane boutique stock ({product.stock_qty} piece(s) owned).
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
