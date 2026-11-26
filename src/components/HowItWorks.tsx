import React from 'react';
import { UploadCloud, MessageCircle, Truck, Check, ArrowRight } from 'lucide-react';

interface HowItWorksProps {
  onOpenCreate: () => void;
}

export const HowItWorks: React.FC<HowItWorksProps> = ({ onOpenCreate }) => {
  const steps = [
    {
      number: '01',
      title: 'List recyclable materials.',
      subtitle: 'Inventory & Specification',
      description:
        'Specify material stream (paper, plastic, metal, or e-waste), available quantity, campus pickup point, and an indicative asking price in ₹ or free pickup.',
      icon: UploadCloud,
      actionText: 'Open listing form',
      action: onOpenCreate,
      theme: {
        card: 'bg-gradient-to-b from-emerald-50/60 to-white border-emerald-200/80 hover:border-emerald-300',
        number: 'text-emerald-700',
        iconBox: 'bg-emerald-100 text-emerald-700',
        check: 'text-emerald-600',
        link: 'text-emerald-800 hover:text-emerald-950',
      },
      highlights: [
        'Document material cleanliness and baling status',
        'Set indicative ₹ rates or offer free community pickup',
        'State campus depot or workshop location',
      ],
    },
    {
      number: '02',
      title: 'Connect with interested recyclers.',
      subtitle: 'Direct Inquiries & Matching',
      description:
        'Local recyclers, student makerspaces, and scrap collectors browse active lots by category and submit direct pickup inquiries.',
      icon: MessageCircle,
      actionText: 'Browse marketplace',
      action: () => {
        document.getElementById('marketplace')?.scrollIntoView({ behavior: 'smooth' });
      },
      theme: {
        card: 'bg-gradient-to-b from-sky-50/60 to-white border-sky-200/80 hover:border-sky-300',
        number: 'text-sky-700',
        iconBox: 'bg-sky-100 text-sky-700',
        check: 'text-sky-600',
        link: 'text-sky-800 hover:text-sky-950',
      },
      highlights: [
        'Safe communication without exposing phone numbers',
        'Confirm material grade & lot volume upfront',
        'Connect waste generators with circular reusers',
      ],
    },
    {
      number: '03',
      title: 'Arrange collection or delivery.',
      subtitle: 'Circular Handoff',
      description:
        'Coordinate a scheduled handoff at campus logistics hubs, hostel bays, or local collection depots to keep clean recyclables out of landfills.',
      icon: Truck,
      actionText: 'Review material streams',
      action: () => {
        document.getElementById('top')?.scrollIntoView({ behavior: 'smooth' });
      },
      theme: {
        card: 'bg-gradient-to-b from-amber-50/60 to-white border-amber-200/80 hover:border-amber-300',
        number: 'text-amber-700',
        iconBox: 'bg-amber-100 text-amber-700',
        check: 'text-amber-600',
        link: 'text-amber-800 hover:text-amber-950',
      },
      highlights: [
        'Convenient local drop-off or depot pickup',
        'Divert clean secondary resources into reuse cycles',
        'Keep valuable materials circulating sustainably',
      ],
    },
  ];

  return (
    <section
      id="how-it-works"
      className="py-12 sm:py-16 bg-gradient-to-b from-[#F8FAF7] via-emerald-50/35 to-[#F8FAF7]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Heading */}
        <div className="max-w-2xl">
          <div className="text-xs font-semibold text-emerald-700">
            Three-Step Exchange Workflow
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight mt-1">
            How It Works
          </h2>
          <p className="text-sm text-stone-600 mt-1.5 leading-relaxed">
            A practical, closed-loop exchange model designed to connect localized waste generators with recyclers and reusers.
          </p>
        </div>

        {/* 3 Colorful Step Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((step, idx) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className={`rounded-2xl p-6 border hover:shadow-sm transition-all duration-150 flex flex-col justify-between ${step.theme.card}`}
              >
                <div className="space-y-4">
                  {/* Step Header */}
                  <div className="flex items-center justify-between">
                    <span className={`font-mono-numbers text-2xl font-extrabold ${step.theme.number}`}>
                      {step.number}
                    </span>
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${step.theme.iconBox}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Step Title & Subtitle */}
                  <div>
                    <span className="text-xs font-medium text-stone-500 block">
                      {step.subtitle}
                    </span>
                    <h3 className="font-display font-bold text-lg text-stone-900 mt-0.5">
                      {step.title}
                    </h3>
                  </div>

                  {/* Step Description */}
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                    {step.description}
                  </p>

                  {/* Highlights Bullet List */}
                  <div className="pt-3 border-t border-stone-200/60 space-y-2">
                    {step.highlights.map((h, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-stone-700">
                        <Check className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${step.theme.check}`} />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Card Action Link */}
                <div className="pt-4 mt-5 border-t border-stone-200/60 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={step.action}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer group py-1 focus-visible:outline-2 focus-visible:outline-[#2D6A4F] rounded ${step.theme.link}`}
                  >
                    <span>{step.actionText}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </button>
                  <span className="text-[11px] font-mono-numbers text-stone-400">
                    Step {idx + 1} of 3
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
