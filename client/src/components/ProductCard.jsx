import { Link } from 'react-router-dom';
import { CalendarCheck, ShoppingBag, Sparkles, ArrowUpRight, AlertCircle } from 'lucide-react';
import { useRental, formatINR, computeRentForProduct } from '../context/RentalContext';

export default function ProductCard({ product }) {
  const { rentalDays, addToBag, startDate, endDate } = useRental();
  const calculatedRent = computeRentForProduct(product, rentalDays, 1);
  const savingsPct =
    product.retail_price > calculatedRent
      ? Math.round(((product.retail_price - calculatedRent) / product.retail_price) * 100)
      : 0;

  return (
    <article className="group bg-white rounded-2xl border border-ivory-200 overflow-hidden shadow-sm hover:shadow-boutique hover:border-gold-300 transition-all duration-300 flex flex-col">
      {/* Image */}
      <Link to={`/product/${product.id}`} className="relative aspect-[3/4] overflow-hidden bg-ivory-100">
        <img
          src={product.image_url}
          alt={product.name}
          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/50 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition" />

        {/* Category & Featured Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
          <span className="px-3 py-1 rounded-full bg-ivory-50/95 backdrop-blur-sm text-[11px] font-semibold tracking-wide text-emerald-900 border border-gold-300/60">
            {product.category}
          </span>
          {product.featured && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-900/90 text-[10px] font-semibold uppercase tracking-wider text-gold-200">
              <Sparkles className="w-3 h-3 text-gold-300" />
              Signature
            </span>
          )}
        </div>

        {/* Availability Badge */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
          {product.in_stock ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/85 text-ivory-50 text-[11px] font-medium backdrop-blur-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              In Inventory ({product.available_qty} left)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-950/90 text-rose-100 text-[11px] font-medium backdrop-blur-sm">
              <AlertCircle className="w-3.5 h-3.5" />
              Booked / Out of Stock
            </span>
          )}

          {savingsPct > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-gold-400 text-charcoal-900 text-[11px] font-bold">
              Save {savingsPct}%
            </span>
          )}
        </div>
      </Link>

      {/* Details */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center justify-between text-[11px] text-charcoal-600 uppercase tracking-wider mb-1">
            <span>{product.color}</span>
            <span>SKU: {product.sku}</span>
          </div>
          <Link to={`/product/${product.id}`}>
            <h3 className="font-display text-xl font-semibold text-charcoal-900 group-hover:text-emerald-900 transition line-clamp-2 leading-snug">
              {product.name}
            </h3>
          </Link>
          <p className="mt-1.5 text-xs text-charcoal-600 line-clamp-2">{product.description}</p>
        </div>

        {/* Sizes */}
        <div className="flex flex-wrap items-center gap-1.5">
          {product.sizes?.slice(0, 4).map((sz) => (
            <span
              key={sz}
              className="px-2 py-0.5 rounded-md bg-ivory-100 border border-ivory-200 text-[11px] font-medium text-charcoal-700"
            >
              {sz}
            </span>
          ))}
        </div>

        {/* Rental Price Display */}
        <div className="pt-3 border-t border-ivory-200 space-y-3">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-[11px] text-charcoal-600">
                Rent for {rentalDays} {rentalDays === 1 ? 'day' : 'days'} ({startDate.slice(5)} to{' '}
                {endDate.slice(5)})
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-bold text-emerald-900">{formatINR(calculatedRent)}</span>
                {product.retail_price > calculatedRent && (
                  <span className="text-xs text-charcoal-600 line-through">
                    MRP {formatINR(product.retail_price)}
                  </span>
                )}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-wider text-charcoal-600">Deposit</div>
              <div className="text-xs font-semibold text-charcoal-800">
                {formatINR(product.security_deposit)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              to={`/product/${product.id}`}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-emerald-900/25 bg-ivory-50 text-emerald-900 text-xs font-semibold hover:border-emerald-900 hover:bg-ivory-100 transition"
            >
              <CalendarCheck className="w-3.5 h-3.5" />
              <span>Details &amp; Dates</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              disabled={!product.in_stock}
              onClick={() => addToBag(product, product.sizes?.[0] || 'Free Size', 1)}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                product.in_stock
                  ? 'bg-emerald-900 text-ivory-50 hover:bg-emerald-800 shadow-sm'
                  : 'bg-ivory-200 text-charcoal-600 cursor-not-allowed'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{product.in_stock ? 'Reserve' : 'Unavailable'}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
