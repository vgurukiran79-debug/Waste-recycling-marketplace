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
      highlights: [
        'Convenient local drop-off or depot pickup',
        'Divert clean secondary resources into reuse cycles',
        'Practical sustainability model for academic campuses',
      ],
    },
  ];

  return (
    <section id="how-it-works" className="py-12 sm:py-16 bg-[#F8FAF7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Heading */}
        <div className="max-w-2xl">
          <div className="text-xs font-semibold text-[#2D6A4F]">
            Three-Step Exchange Workflow
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight mt-1">
            How It Works
          </h2>
          <p className="text-sm text-stone-600 mt-1.5 leading-relaxed">
            A practical, closed-loop exchange model designed to connect localized waste generators with recyclers and reusers.
          </p>
        </div>

        {/* 3 Step Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((step, idx) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className="bg-white rounded-2xl p-6 border border-stone-200/90 hover:border-[#2D6A4F]/35 hover:shadow-sm transition-all duration-150 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* Step Header */}
                  <div className="flex items-center justify-between">
                    <span className="font-mono-numbers text-2xl font-extrabold text-[#2D6A4F]">
                      {step.number}
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#E8F5E9] text-[#2D6A4F] flex items-center justify-center">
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
                  <div className="pt-3 border-t border-stone-100 space-y-2">
                    {step.highlights.map((h, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-stone-700">
                        <Check className="w-3.5 h-3.5 text-[#2D6A4F] shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Card Action Link */}
                <div className="pt-4 mt-5 border-t border-stone-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={step.action}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2D6A4F] hover:text-[#1B4332] cursor-pointer group py-1 focus-visible:outline-2 focus-visible:outline-[#2D6A4F] rounded"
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

        {/* PBL Academic Context Note Card */}
        <div
          id="pbl-details"
          className="bg-[#EBF5EE] rounded-2xl p-5 sm:p-6 border border-[#2D6A4F]/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <div className="text-xs font-bold text-[#2D6A4F]">
              College Project-Based Learning (PBL) Scope
            </div>
            <p className="text-xs sm:text-sm text-stone-700 max-w-3xl leading-relaxed">
              This prototype models localized recyclable material exchange within educational campuses and neighborhoods. New listings persist locally in your browser without external servers, logins, or payment gateways.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCreate}
            className="px-4 py-2.5 min-h-[40px] text-xs font-semibold text-white bg-[#2D6A4F] hover:bg-[#1B4332] rounded-xl shadow-2xs whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            Test Listing Flow
          </button>
        </div>
      </div>
    </section>
  );
};
