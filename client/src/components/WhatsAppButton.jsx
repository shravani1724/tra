import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../context/RentalContext';

export default function WhatsAppButton() {
  const href = buildWhatsAppUrl(
    'Hello The Rental Attire (Thane)! I would like styling assistance and outfit availability.'
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with The Rental Attire on WhatsApp"
      className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-emerald-900 text-ivory-50 border border-gold-400/60 shadow-2xl hover:bg-emerald-800 hover:scale-105 transition-all"
    >
      <MessageCircle className="w-5 h-5 text-gold-300" />
      <span className="hidden sm:inline text-xs font-semibold tracking-wide">
        WhatsApp Stylist
      </span>
    </a>
  );
}
