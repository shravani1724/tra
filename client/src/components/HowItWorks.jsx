import { Calendar, Sparkles, Scissors, RotateCcw } from 'lucide-react';

const STEPS = [
  {
    number: '01',
    icon: Calendar,
    title: 'Select Dates & Browse Live Stock',
    description:
      'Choose your event window (3, 5, or 7 days). Our catalog only lets you reserve outfits physically available in our Thane inventory for your exact dates.'
  },
  {
    number: '02',
    icon: Scissors,
    title: 'Thane Studio Trial & Custom Fit',
    description:
      'Visit our Ghodbunder Road boutique for a complimentary fitting. Our in-house tailors adjust blouse margins, hemlines, and latkans without harming the couture.'
  },
  {
    number: '03',
    icon: Sparkles,
    title: 'Celebrate in Designer Couture',
    description:
      'Pick up your freshly sanitized, steam-pressed outfit (or opt for Thane/Mumbai courier delivery) and shine at a fraction of the retail price.'
  },
  {
    number: '04',
    icon: RotateCcw,
    title: 'Hassle-Free Return & Deposit Refund',
    description:
      'Simply return the outfit after your event—dry cleaning is on us! Your refundable security deposit is returned immediately upon inspection.'
  }
];

export default function HowItWorks() {
  return (
    <section className="py-20 bg-ivory-100/80 border-y border-gold-300/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs uppercase tracking-[0.28em] text-gold-600 font-semibold">
            How The Rental Process Works
          </span>
          <h2 className="font-display text-4xl sm:text-5xl font-semibold text-charcoal-900 mt-2">
            From Boutique Trial to Red-Carpet Glow
          </h2>
          <div className="filigree-divider my-4">
            <span className="w-2 h-2 rotate-45 bg-gold-400" />
          </div>
          <p className="text-sm text-charcoal-600">
            Transparent 3-day base pricing, real-time inventory locking, and zero dry-cleaning stress.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="relative rounded-3xl bg-white border border-ivory-200 p-7 shadow-sm hover:border-gold-300 hover:shadow-boutique transition"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-950 text-gold-300 flex items-center justify-center shadow-sm">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-display text-4xl font-semibold text-gold-400/50">
                    {step.number}
                  </span>
                </div>
                <h3 className="font-display text-2xl font-semibold text-charcoal-900 mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-charcoal-600 leading-relaxed">{step.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
