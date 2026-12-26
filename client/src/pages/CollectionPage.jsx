import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Calendar, SlidersHorizontal, CheckCircle2 } from 'lucide-react';
import { api } from '../api/client';
import { useRental } from '../context/RentalContext';
import ProductCard from '../components/ProductCard';

const ALL_CATEGORIES = [
  'All',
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

export default function CollectionPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'All';

  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [search, setSearch] = useState('');
  const [availableOnly, setAvailableOnly] = useState(true);
  const [sortBy, setSortBy] = useState('featured');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const { startDate, endDate, rentalDays, setIsDateModalOpen } = useRental();

  useEffect(() => {
    const paramCat = searchParams.get('category') || 'All';
    setSelectedCategory(paramCat);
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    api
      .getProducts({
        category: selectedCategory,
        search,
        startDate,
        endDate,
        availableOnly: availableOnly ? 'true' : 'false'
      })
      .then((res) => setProducts(res.products))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [selectedCategory, search, startDate, endDate, availableOnly]);

  const sortedProducts = useMemo(() => {
    const list = [...products];
    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.rental_price - b.rental_price);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.rental_price - a.rental_price);
    }
    return list;
  }, [products, sortBy]);

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    if (cat === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams, { replace: true });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Header & Date Banner */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-ivory-200 pb-8">
        <div>
          <span className="text-xs uppercase tracking-[0.28em] text-gold-600 font-semibold">
            Thane Boutique Live Catalog
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-charcoal-900 mt-1">
            {selectedCategory === 'All' ? 'Outfit Collection & Inventory' : selectedCategory}
          </h1>
          <p className="text-sm text-charcoal-600 mt-2 max-w-2xl">
            Every outfit shown reflects real-time availability in our Thane boutique inventory. Customers can only reserve and checkout garments currently in stock for their chosen dates.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsDateModalOpen(true)}
          className="inline-flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-emerald-950 text-ivory-50 border border-gold-400/50 hover:bg-emerald-900 transition shadow-boutique shrink-0"
        >
          <Calendar className="w-5 h-5 text-gold-300" />
          <div className="text-left text-xs">
            <div className="text-gold-300 font-semibold uppercase tracking-wider">Selected Rental Dates</div>
            <div className="font-semibold text-sm">
              {startDate} → {endDate} ({rentalDays} {rentalDays === 1 ? 'day' : 'days'})
            </div>
          </div>
        </button>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {ALL_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => handleCategoryChange(cat)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition border ${
              selectedCategory === cat
                ? 'bg-emerald-900 text-ivory-50 border-emerald-900 shadow-sm'
                : 'bg-white text-charcoal-700 border-ivory-300 hover:border-gold-400 hover:text-emerald-900'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Search, Stock Filter & Sort Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-ivory-200 shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-charcoal-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search bridal lehenga, emerald gown, blazer, color..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-ivory-50 border border-ivory-200 text-sm focus:outline-none focus:border-emerald-900"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-ivory-50 border border-ivory-200 text-xs font-medium text-charcoal-800 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => setAvailableOnly(e.target.checked)}
              className="accent-emerald-900 w-4 h-4"
            />
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-800" />
            <span>In-Stock for Selected Dates Only</span>
          </label>

          <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-ivory-50 border border-ivory-200 text-xs">
            <SlidersHorizontal className="w-3.5 h-3.5 text-charcoal-600" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent font-medium text-charcoal-800 focus:outline-none"
            >
              <option value="featured">Sort: Boutique Curated</option>
              <option value="price-asc">Rental Price: Low to High</option>
              <option value="price-desc">Rental Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-[460px] rounded-2xl bg-ivory-100 animate-pulse" />
          ))}
        </div>
      ) : sortedProducts.length === 0 ? (
        <div className="rounded-3xl bg-white border border-ivory-200 p-14 text-center space-y-3">
          <h3 className="font-display text-3xl text-charcoal-900">No Matching Outfits Available</h3>
          <p className="text-sm text-charcoal-600 max-w-md mx-auto">
            No items matched your filters or all pieces in this category are booked for {startDate} to {endDate}. Try clearing filters or selecting different rental dates.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSearch('');
                handleCategoryChange('All');
                setAvailableOnly(false);
              }}
              className="px-5 py-2.5 rounded-full bg-emerald-900 text-ivory-50 text-xs font-semibold"
            >
              Show Full Catalog
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {sortedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
