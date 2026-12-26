import { useEffect, useState } from 'react';
import { Star, CheckCircle2, MessageSquareHeart } from 'lucide-react';
import { api } from '../api/client';
import { useRental } from '../context/RentalContext';

const CATEGORIES = [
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

export default function ReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(5.0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [form, setForm] = useState({
    customer_name: '',
    location: 'Thane West, Maharashtra',
    outfit_rented: '',
    category: 'Bridal Lehengas',
    rating: 5,
    comment: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useRental();

  const loadReviews = () => {
    api
      .getReviews()
      .then((res) => {
        setReviews(res.reviews);
        setAverageRating(res.averageRating);
        setTotalReviews(res.totalReviews);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.createReview(form);
      setForm({
        customer_name: '',
        location: 'Thane West, Maharashtra',
        outfit_rented: '',
        category: 'Bridal Lehengas',
        rating: 5,
        comment: ''
      });
      loadReviews();
      showToast('Thank you! Your review has been published.');
    } catch (err) {
      showToast(err.message || 'Could not submit review.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-xs uppercase tracking-[0.28em] text-gold-600 font-semibold">
          Customer Reviews
        </span>
        <h1 className="font-display text-5xl font-semibold text-charcoal-900">
          Real Stories from Our Thane Boutique
        </h1>
        <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-emerald-950 text-ivory-50 text-sm">
          <div className="flex items-center gap-1 text-gold-300">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star key={s} className="w-4 h-4 fill-gold-400 text-gold-400" />
            ))}
          </div>
          <span className="font-bold">{averageRating} / 5.0</span>
          <span className="text-ivory-200/75">({totalReviews} verified client stories)</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Reviews Grid */}
        <div className="lg:col-span-7 space-y-5">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="rounded-3xl bg-white border border-ivory-200 p-7 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-gold-400 text-gold-400" />
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-ivory-100 px-2.5 py-1 rounded-full">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Verified Rental
                </span>
              </div>
              <p className="text-sm sm:text-base text-charcoal-800 leading-relaxed italic">
                “{rev.comment}”
              </p>
              <div className="pt-3 border-t border-ivory-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-display text-lg font-semibold text-charcoal-900">
                    {rev.customer_name}
                  </span>
                  <span className="text-charcoal-600"> · {rev.location}</span>
                </div>
                <span className="px-3 py-1 rounded-full bg-ivory-100 text-emerald-900 font-medium">
                  {rev.outfit_rented}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Review Submission Form */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 rounded-3xl bg-white border border-gold-300/70 p-7 shadow-boutique space-y-5">
            <div className="flex items-center gap-2.5">
              <MessageSquareHeart className="w-5 h-5 text-emerald-900" />
              <h2 className="font-display text-3xl font-semibold text-charcoal-900">
                Leave a Review
              </h2>
            </div>
            <p className="text-xs text-charcoal-600">
              Rented from The Rental Attire in Thane? Share how your outfit looked and fit!
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="Your Full Name *"
                value={form.customer_name}
                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                required
                className="w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-900"
              />
              <input
                type="text"
                placeholder="Area / City (e.g. Pokhran Road, Thane)"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-900"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="rounded-xl border border-ivory-300 px-3 py-2.5 text-sm focus:outline-none focus:border-emerald-900"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={form.rating}
                  onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                  className="rounded-xl border border-ivory-300 px-3 py-2.5 text-sm focus:outline-none focus:border-emerald-900"
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r} Stars
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                placeholder="Outfit Rented (e.g. Emerald Bridal Lehenga)"
                value={form.outfit_rented}
                onChange={(e) => setForm({ ...form, outfit_rented: e.target.value })}
                className="w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-900"
              />
              <textarea
                rows={4}
                placeholder="Tell future brides & shoppers about your experience *"
                value={form.comment}
                onChange={(e) => setForm({ ...form, comment: e.target.value })}
                required
                className="w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-900"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-emerald-900 text-ivory-50 text-sm font-semibold hover:bg-emerald-800 transition"
              >
                {submitting ? 'Publishing...' : 'Publish Review'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
