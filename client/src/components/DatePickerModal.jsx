import { useState } from 'react';
import { Calendar, X, CheckCircle2, Info } from 'lucide-react';
import { useRental, getRentalDays } from '../context/RentalContext';

export default function DatePickerModal() {
  const { isDateModalOpen, setIsDateModalOpen, startDate, endDate, setRentalDates, showToast } = useRental();
  const [draftStart, setDraftStart] = useState(startDate);
  const [draftEnd, setDraftEnd] = useState(endDate);
  const [error, setError] = useState('');

  if (!isDateModalOpen) return null;

  const today = new Date().toISOString().slice(0, 10);
  const previewDays = getRentalDays(draftStart, draftEnd);

  const applyPreset = (days) => {
    const base = draftStart && draftStart >= today ? new Date(`${draftStart}T00:00:00Z`) : new Date();
    if (draftStart < today) {
      base.setUTCDate(base.getUTCDate() + 2);
    }
    const end = new Date(base);
    end.setUTCDate(base.getUTCDate() + days - 1);
    setDraftStart(base.toISOString().slice(0, 10));
    setDraftEnd(end.toISOString().slice(0, 10));
    setError('');
  };

  const handleApply = (e) => {
    e.preventDefault();
    if (!draftStart || !draftEnd) {
      setError('Please pick both pickup and return dates.');
      return;
    }
    if (draftStart < today) {
      setError('Pickup date cannot be in the past.');
      return;
    }
    if (draftEnd < draftStart) {
      setError('Return date must be on or after the pickup date.');
      return;
    }
    const days = getRentalDays(draftStart, draftEnd);
    if (days > 30) {
      setError('Maximum online rental duration is 30 days. Contact us on WhatsApp for longer custom rentals.');
      return;
    }
    setRentalDates(draftStart, draftEnd);
    setIsDateModalOpen(false);
    showToast(`Rental window updated: ${draftStart} to ${draftEnd} (${days} days). Inventory refreshed.`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-900/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-3xl bg-ivory-50 border border-gold-300 shadow-2xl overflow-hidden">
        <div className="bg-emerald-950 px-6 py-5 flex items-center justify-between text-ivory-50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-900 text-gold-300">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-2xl font-semibold">Select Rental Dates</h3>
              <p className="text-xs text-ivory-200/80">
                Check real-time availability in our Thane boutique inventory
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsDateModalOpen(false)}
            className="p-1.5 rounded-full hover:bg-emerald-900 text-ivory-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleApply} className="p-6 space-y-5">
          <div className="flex flex-wrap gap-2">
            {[
              { label: '3-Day Standard (Recommended)', days: 3 },
              { label: '5-Day Wedding Window', days: 5 },
              { label: '7-Day Destination Shoot', days: 7 }
            ].map((preset) => (
              <button
                key={preset.days}
                type="button"
                onClick={() => applyPreset(preset.days)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                  previewDays === preset.days
                    ? 'bg-emerald-900 text-ivory-50 border-emerald-900'
                    : 'bg-white text-charcoal-700 border-ivory-300 hover:border-gold-400'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700 mb-1.5">
                Pickup / Event Start Date
              </label>
              <input
                type="date"
                min={today}
                value={draftStart}
                onChange={(e) => {
                  setDraftStart(e.target.value);
                  if (e.target.value > draftEnd) setDraftEnd(e.target.value);
                  setError('');
                }}
                className="w-full rounded-xl border border-ivory-300 bg-white px-3.5 py-2.5 text-sm text-charcoal-900 focus:outline-none focus:border-emerald-900"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700 mb-1.5">
                Return Date
              </label>
              <input
                type="date"
                min={draftStart || today}
                value={draftEnd}
                onChange={(e) => {
                  setDraftEnd(e.target.value);
                  setError('');
                }}
                className="w-full rounded-xl border border-ivory-300 bg-white px-3.5 py-2.5 text-sm text-charcoal-900 focus:outline-none focus:border-emerald-900"
                required
              />
            </div>
          </div>

          <div className="rounded-2xl bg-ivory-100 border border-gold-300/50 p-4 flex items-start gap-3 text-xs text-charcoal-700">
            <Info className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-charcoal-900">
                Selected Window: {previewDays} {previewDays === 1 ? 'Day' : 'Days'}
              </p>
              <p className="mt-0.5">
                Base rental covers up to 3 days (Day 1 pickup, Day 2 event, Day 3 return). Extra days are billed transparently per outfit.
              </p>
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsDateModalOpen(false)}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-charcoal-700 hover:bg-ivory-200 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-900 text-ivory-50 text-xs font-semibold hover:bg-emerald-800 transition shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4 text-gold-300" />
              <span>Apply Dates &amp; Check Inventory</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
