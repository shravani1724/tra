import { useState } from 'react';
import { MapPin, Phone, Clock, MessageCircle, Send, CheckCircle2 } from 'lucide-react';
import { api } from '../api/client';
import { buildWhatsAppUrl, useRental } from '../context/RentalContext';

export default function ContactPage() {
  const { showToast } = useRental();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    occasion: 'Bridal Lehenga Trial',
    preferred_date: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.createInquiry(form);
      setSubmitted(true);
      showToast('Appointment request received! Our Thane stylists will contact you shortly.');
    } catch (err) {
      showToast(err.message || 'Failed to send inquiry.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-xs uppercase tracking-[0.28em] text-gold-600 font-semibold">
          Contact &amp; WhatsApp Concierge
        </span>
        <h1 className="font-display text-5xl font-semibold text-charcoal-900">
          Book Your Thane Boutique Trial
        </h1>
        <p className="text-sm text-charcoal-600">
          Have a wedding, sangeet, pre-wedding shoot, or maternity session coming up? Visit our Thane West studio or connect instantly on WhatsApp.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Info & WhatsApp Quick Actions */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl bg-emerald-950 text-ivory-50 p-8 border border-gold-400/40 space-y-6">
            <h2 className="font-display text-3xl font-semibold text-gold-300">
              The Rental Attire · Thane
            </h2>

            <div className="space-y-4 text-sm text-ivory-200/90">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">Boutique Address</div>
                  <div>
                    Shop 14, Courtyard Arcade, Near Hiranandani Estate, Ghodbunder Road, Thane West, Maharashtra 400607
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">Phone &amp; WhatsApp</div>
                  <div>+91 98200 12345</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">Studio Hours</div>
                  <div>Tuesday – Sunday: 11:00 AM – 8:30 PM</div>
                  <div className="text-xs text-gold-200">Monday: Private Bridal Appointments Only</div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-emerald-800 space-y-2.5">
              <div className="text-xs uppercase tracking-wider text-gold-300 font-semibold">
                Instant WhatsApp Shortcuts
              </div>
              <a
                href={buildWhatsAppUrl('Hello The Rental Attire! I want to book a Bridal Lehenga trial in Thane.')}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gold-400 text-charcoal-900 text-xs font-bold hover:bg-gold-300 transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp for Bridal &amp; Bridesmaid Trials</span>
              </a>
              <a
                href={buildWhatsAppUrl('Hello! I need availability for Pre-Wedding / Maternity Gowns.')}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl border border-gold-300/50 text-ivory-100 text-xs font-semibold hover:bg-emerald-900 transition"
              >
                <MessageCircle className="w-4 h-4 text-emerald-300" />
                <span>WhatsApp for Pre-Wedding &amp; Maternity Gowns</span>
              </a>
            </div>
          </div>
        </div>

        {/* Appointment Inquiry Form */}
        <div className="lg:col-span-7">
          <div className="rounded-3xl bg-white border border-ivory-200 p-8 shadow-boutique">
            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-800 mx-auto" />
                <h3 className="font-display text-3xl font-semibold text-charcoal-900">
                  Inquiry Sent Successfully!
                </h3>
                <p className="text-sm text-charcoal-600 max-w-md mx-auto">
                  Thank you, <strong>{form.name}</strong>. Our Thane boutique stylist will call or WhatsApp you at <strong>{form.phone}</strong> shortly.
                </p>
                <div className="pt-2 flex justify-center gap-3">
                  <a
                    href={buildWhatsAppUrl(
                      `Hi! I just submitted an inquiry on The Rental Attire website for ${form.occasion} (${form.preferred_date || 'flexible dates'}). Name: ${form.name}.`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-emerald-900 text-ivory-50 text-xs font-semibold"
                  >
                    <MessageCircle className="w-4 h-4 text-gold-300" />
                    <span>Also Send on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setForm({
                        name: '',
                        phone: '',
                        email: '',
                        occasion: 'Bridal Lehenga Trial',
                        preferred_date: '',
                        message: ''
                      });
                    }}
                    className="px-5 py-3 rounded-full border border-ivory-300 text-xs font-semibold"
                  >
                    New Inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="font-display text-3xl font-semibold text-charcoal-900 mb-2">
                  Schedule a Private Fitting or Ask Us Anything
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g. Ananya Patil"
                      className="w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91 98..."
                      className="w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                      Occasion / Outfit Type
                    </label>
                    <select
                      value={form.occasion}
                      onChange={(e) => setForm({ ...form, occasion: e.target.value })}
                      className="w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-900"
                    >
                      <option>Bridal Lehenga Trial</option>
                      <option>Bridesmaid Group Fitting</option>
                      <option>Designer Gown / Reception</option>
                      <option>Pre-Wedding Shoot Dresses</option>
                      <option>Maternity Shoot Gown</option>
                      <option>Party Wear / Ethnic / Blazer</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                      Preferred Event / Trial Date
                    </label>
                    <input
                      type="date"
                      value={form.preferred_date}
                      onChange={(e) => setForm({ ...form, preferred_date: e.target.value })}
                      className="w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                    Message / Outfit Preferences *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Share your preferred colors, size, or outfits you'd like to try at our Thane studio..."
                    className="w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-900"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-emerald-900 text-ivory-50 text-sm font-semibold hover:bg-emerald-800 transition"
                >
                  <Send className="w-4 h-4 text-gold-300" />
                  <span>{loading ? 'Sending...' : 'Send Trial & Styling Request'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
