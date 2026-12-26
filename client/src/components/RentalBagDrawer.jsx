import { useState } from 'react';
import {
  X,
  Trash2,
  Calendar,
  ShieldCheck,
  ShoppingBag,
  MessageCircle,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import {
  useRental,
  formatINR,
  computeRentForProduct,
  buildWhatsAppUrl
} from '../context/RentalContext';
import { api } from '../api/client';

export default function RentalBagDrawer() {
  const {
    bag,
    isBagOpen,
    setIsBagOpen,
    removeFromBag,
    clearBag,
    startDate,
    endDate,
    rentalDays,
    totals,
    setIsDateModalOpen,
    showToast
  } = useRental();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [city, setCity] = useState('Thane West, Maharashtra');
  const [deliveryMode, setDeliveryMode] = useState('Boutique Pickup (Thane)');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  if (!isBagOpen) return null;

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (bag.length === 0) return;
    setSubmitting(true);
    setError('');
    try {
      const payload = {
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_email: customerEmail,
        city,
        start_date: startDate,
        end_date: endDate,
        delivery_mode: deliveryMode,
        notes,
        items: bag.map((item) => ({
          product_id: item.product_id,
          size: item.size,
          quantity: item.quantity
        }))
      };
      const res = await api.createBooking(payload);
      setConfirmedBooking(res.booking);
      clearBag();
      showToast(`Reservation ${res.booking.booking_code} confirmed from inventory!`);
    } catch (err) {
      setError(err.message || 'Unable to complete checkout.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappConfirmUrl = confirmedBooking
    ? buildWhatsAppUrl(
        `Hello The Rental Attire (Thane)! My reservation ${confirmedBooking.booking_code} is confirmed for ${confirmedBooking.start_date} to ${confirmedBooking.end_date}. Name: ${confirmedBooking.customer_name}, Phone: ${confirmedBooking.customer_phone}. Total Payable: ${formatINR(confirmedBooking.total_payable)}.`
      )
    : buildWhatsAppUrl(
        `Hello The Rental Attire! I'd like to reserve ${bag
          .map((i) => `${i.product.name} (${i.size})`)
          .join(', ')} for ${startDate} to ${endDate}.`
      );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-charcoal-900/60 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-ivory-50 h-[100dvh] flex flex-col shadow-2xl border-l border-gold-300/60">
        {/* Header */}
        <div className="bg-emerald-950 text-ivory-50 px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShoppingBag className="w-5 h-5 text-gold-300" />
            <div>
              <h3 className="font-display text-2xl font-semibold">Your Rental Bag</h3>
              <p className="text-xs text-ivory-200/80">
                Inventory-verified checkout · Thane Boutique
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsBagOpen(false);
              setConfirmedBooking(null);
            }}
            className="p-1.5 rounded-full hover:bg-emerald-900 text-ivory-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Date Summary Bar */}
          <div className="rounded-2xl bg-ivory-100 border border-gold-300/60 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Calendar className="w-4 h-4 text-emerald-900" />
              <div className="text-xs">
                <div className="font-semibold text-charcoal-900">
                  {startDate} → {endDate} ({rentalDays} {rentalDays === 1 ? 'day' : 'days'})
                </div>
                <div className="text-charcoal-600">All items checked against live boutique stock</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsDateModalOpen(true)}
              className="text-xs font-semibold text-emerald-900 underline underline-offset-2"
            >
              Edit
            </button>
          </div>

          {confirmedBooking ? (
            <div className="rounded-3xl bg-white border border-emerald-800/30 p-6 space-y-4 shadow-boutique">
              <div className="flex items-center gap-3 text-emerald-900">
                <CheckCircle2 className="w-8 h-8 text-emerald-700" />
                <div>
                  <div className="text-xs uppercase tracking-wider text-gold-600 font-semibold">
                    Inventory Reserved
                  </div>
                  <h4 className="font-display text-2xl font-semibold">
                    Booking #{confirmedBooking.booking_code}
                  </h4>
                </div>
              </div>
              <p className="text-sm text-charcoal-700">
                Thank you, <strong>{confirmedBooking.customer_name}</strong>! Your selected outfits are locked in our Thane boutique inventory for{' '}
                <strong>
                  {confirmedBooking.start_date} to {confirmedBooking.end_date}
                </strong>
                .
              </p>
              <div className="rounded-2xl bg-ivory-100 p-4 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span>Rental Amount ({confirmedBooking.rental_days} days)</span>
                  <span className="font-semibold">{formatINR(confirmedBooking.subtotal_rent)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Refundable Security Deposit</span>
                  <span className="font-semibold">{formatINR(confirmedBooking.total_deposit)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-ivory-300 text-sm font-bold text-emerald-900">
                  <span>Total at Pickup / Confirmation</span>
                  <span>{formatINR(confirmedBooking.total_payable)}</span>
                </div>
              </div>

              <a
                href={whatsappConfirmUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-900 text-ivory-50 text-sm font-semibold hover:bg-emerald-800 transition"
              >
                <MessageCircle className="w-4 h-4 text-gold-300" />
                <span>Send Booking Slip on WhatsApp</span>
              </a>
            </div>
          ) : bag.length === 0 ? (
            <div className="text-center py-14 space-y-3">
              <ShoppingBag className="w-12 h-12 mx-auto text-gold-500/60" />
              <h4 className="font-display text-2xl text-charcoal-900">Your rental bag is empty</h4>
              <p className="text-sm text-charcoal-600 max-w-xs mx-auto">
                Customers can only checkout outfits currently available in our Thane boutique inventory. Browse our collection to reserve your look.
              </p>
            </div>
          ) : (
            <>
              {/* Bag Items */}
              <div className="space-y-3">
                {bag.map((item) => {
                  const rent = computeRentForProduct(item.product, rentalDays, item.quantity);
                  return (
                    <div
                      key={`${item.product_id}-${item.size}`}
                      className="flex gap-3.5 p-3.5 rounded-2xl bg-white border border-ivory-200"
                    >
                      <img
                        src={item.product.image_url}
                        alt={item.product.name}
                        className="w-20 h-24 rounded-xl object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h5 className="font-display text-lg font-semibold text-charcoal-900 leading-tight">
                            {item.product.name}
                          </h5>
                          <button
                            type="button"
                            onClick={() => removeFromBag(item.product_id, item.size)}
                            className="p-1 text-charcoal-600 hover:text-rose-600"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="text-xs text-charcoal-600 mt-1">
                          Size: <span className="font-semibold text-charcoal-800">{item.size}</span> · Qty:{' '}
                          {item.quantity}
                        </div>
                        <div className="mt-2 flex items-center justify-between text-xs">
                          <span className="font-bold text-emerald-900">Rent: {formatINR(rent)}</span>
                          <span className="text-charcoal-600">
                            Deposit: {formatINR(item.product.security_deposit * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Price Summary */}
              <div className="rounded-2xl bg-white border border-ivory-200 p-4 space-y-2 text-xs">
                <div className="flex justify-between text-charcoal-700">
                  <span>Rental Subtotal ({rentalDays} days)</span>
                  <span className="font-semibold">{formatINR(totals.subtotalRent)}</span>
                </div>
                <div className="flex justify-between text-charcoal-700">
                  <span>Refundable Security Deposit</span>
                  <span className="font-semibold">{formatINR(totals.totalDeposit)}</span>
                </div>
                {totals.totalSavings > 0 && (
                  <div className="flex justify-between text-emerald-800 font-medium">
                    <span>Estimated Savings vs Buying Retail</span>
                    <span>{formatINR(totals.totalSavings)} saved</span>
                  </div>
                )}
                <div className="pt-2 border-t border-ivory-200 flex justify-between text-sm font-bold text-emerald-900">
                  <span>Total Payable</span>
                  <span>{formatINR(totals.totalPayable)}</span>
                </div>
              </div>

              {/* Checkout Form */}
              <form onSubmit={handleCheckout} className="space-y-3.5 pt-2">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-900">
                  <ShieldCheck className="w-4 h-4 text-gold-500" />
                  <span>Complete Inventory Reservation</span>
                </div>

                {error && (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Full Name *"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                    className="rounded-xl border border-ivory-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-900"
                  />
                  <input
                    type="tel"
                    placeholder="WhatsApp / Mobile Number *"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    required
                    className="rounded-xl border border-ivory-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-900"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="email"
                    placeholder="Email (optional)"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="rounded-xl border border-ivory-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-900"
                  />
                  <select
                    value={deliveryMode}
                    onChange={(e) => setDeliveryMode(e.target.value)}
                    className="rounded-xl border border-ivory-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-900"
                  >
                    <option value="Boutique Pickup (Thane)">Boutique Pickup &amp; Fitting (Thane)</option>
                    <option value="Thane / Mumbai Courier">Thane / Mumbai Doorstep Delivery</option>
                  </select>
                </div>

                <input
                  type="text"
                  placeholder="Area / City (e.g. Hiranandani Estate, Thane)"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-ivory-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-900"
                />

                <textarea
                  rows={2}
                  placeholder="Fitting notes, blouse measurements, or event time (optional)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-ivory-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-900"
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-xl bg-emerald-900 text-ivory-50 text-sm font-semibold hover:bg-emerald-800 transition shadow-boutique disabled:opacity-60"
                >
                  {submitting ? 'Verifying Live Inventory...' : `Confirm Checkout · ${formatINR(totals.totalPayable)}`}
                </button>

                <a
                  href={whatsappConfirmUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl border border-emerald-900/30 bg-white text-emerald-900 text-xs font-semibold hover:bg-ivory-100 transition"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-700" />
                  <span>Or Send Selected Looks Directly on WhatsApp</span>
                </a>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
