import React, { useState } from 'react';
import { ArrowDown, PlusCircle, ArrowRight } from 'lucide-react';
import { CategoryVisual } from './CategoryVisual';
import { CategoryType, Listing } from '../types';

interface HeroProps {
  listings: Listing[];
  onOpenCreate: () => void;
  onSelectCategory: (category: CategoryType) => void;
}

export const Hero: React.FC<HeroProps> = ({
  listings,
  onOpenCreate,
  onSelectCategory,
}) => {
  const [activeTab, setActiveTab] = useState<'paper' | 'plastic' | 'metal' | 'ewaste'>('plastic');

  const streamInfo = {
    paper: {
      name: 'Paper & Cardboard',
      tag: 'Baled Cartons & Office Bond',
      volume: 'Clean & dry bundles',
      rateRange: '₹12 – ₹18 / kg (or free)',
      typicalUse: 'Pulp recovery & eco-packaging',
    },
    plastic: {
      name: 'Plastic Polymers',
      tag: 'HDPE, PET & Polypropylene',
      volume: 'Sorted & rinsed containers',
      rateRange: '₹22 – ₹30 / kg',
      typicalUse: 'Shredding flake & extrusion',
    },
    metal: {
      name: 'Metal & Aluminium',
      tag: 'Aluminium Cans, Copper & Brass',
      volume: 'Scrap & compacted metals',
      rateRange: '₹110 – ₹520 / kg',
      typicalUse: 'Foundry remelt & fabrication',
    },
    ewaste: {
      name: 'Electronic Waste',
      tag: 'Circuit Boards & Lab Hardware',
      volume: 'Drives removed, clean lots',
      rateRange: '₹200 – ₹2,800 / lot',
      typicalUse: 'Component reuse & metal recovery',
    },
  };

  const getCategoryCount = (cat: 'paper' | 'plastic' | 'metal' | 'ewaste') =>
    listings.filter((item) => item.category === cat).length;

  const handleExploreCategory = (cat: CategoryType) => {
    onSelectCategory(cat);
    const marketplaceEl = document.getElementById('marketplace');
    if (marketplaceEl) {
      marketplaceEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="top" className="relative pt-8 pb-10 sm:pt-12 sm:pb-14 overflow-hidden">
      {/* Subtle ecological background ambient gradient */}
      <div className="absolute inset-0 pointer-events-none -z-10 bg-radial-[at_top_right] from-[#D8F3DC]/45 via-transparent to-transparent" />
      <div className="absolute top-1/2 left-0 w-96 h-96 -translate-x-1/2 -translate-y-1/2 bg-[#52B788]/10 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Headlines & Call to Actions */}
          <div className="lg:col-span-7 space-y-6">
            {/* College PBL context line - unboxed metadata */}
            <div className="flex items-center gap-2 text-xs font-semibold text-[#2D6A4F]">
              <span>College PBL Project</span>
              <span aria-hidden="true" className="text-stone-400">·</span>
              <span className="text-stone-500 font-medium">Resource Circularity Initiative</span>
            </div>

            {/* Exact Requested Headline */}
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-stone-900 leading-[1.08] text-balance">
              Turn Waste Into <span className="text-[#2D6A4F]">Worth.</span>
            </h1>

            {/* Exact Requested Description */}
            <p className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-xl text-pretty">
              Connect recyclable waste with people who can reuse, collect or recycle it.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="pt-1 flex flex-wrap items-center gap-3.5">
              <a
                href="#marketplace"
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold text-white bg-[#2D6A4F] hover:bg-[#1B4332] active:bg-[#153427] rounded-xl shadow-xs hover:shadow-sm transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Explore Materials</span>
                <ArrowDown className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={onOpenCreate}
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold text-[#1B4332] bg-[#E8F5E9] hover:bg-[#D8EEDC] active:bg-[#C8E6CD] border border-[#2D6A4F]/25 rounded-xl transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4 text-[#2D6A4F]" />
                <span>+ List Waste</span>
              </button>
            </div>

            {/* Interactive Stream Quick-Links */}
            <div className="pt-5 border-t border-stone-200/80">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                {(['paper', 'plastic', 'metal', 'ewaste'] as const).map((cat, idx) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleExploreCategory(cat)}
                    className="group text-left p-2.5 -ml-2.5 rounded-lg hover:bg-[#E8F5E9]/70 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#2D6A4F] cursor-pointer"
                  >
                    <span className="text-stone-500 block font-mono-numbers">
                      0{idx + 1} · {getCategoryCount(cat)} lots
                    </span>
                    <span className="font-semibold text-stone-800 group-hover:text-[#1B4332] transition-colors inline-flex items-center gap-1 mt-0.5">
                      <span>{streamInfo[cat].name}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Recycling Material Visual Showcase */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 space-y-4">
              {/* Card Header & Stream Switcher */}
              <div className="flex items-center justify-between gap-2 flex-wrap sm:flex-nowrap">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[#2D6A4F]">
                    Material Stream Preview
                  </div>
                  <div className="font-display text-base font-bold text-stone-900 truncate">
                    {streamInfo[activeTab].name}
                  </div>
                </div>

                <div
                  role="tablist"
                  aria-label="Preview recyclable material streams"
                  className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg text-xs font-medium shrink-0"
                >
                  {(['plastic', 'paper', 'metal', 'ewaste'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === cat}
                      onClick={() => setActiveTab(cat)}
                      className={`px-2.5 py-1.5 rounded-md transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                        activeTab === cat
                          ? 'bg-white text-stone-900 shadow-2xs font-semibold'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      {cat === 'ewaste' ? 'E-Waste' : cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Graphical Visual Illustration */}
              <div className="relative group rounded-xl overflow-hidden border border-stone-200/80">
                <CategoryVisual category={activeTab} className="h-44 sm:h-48 w-full" />
                <button
                  type="button"
                  onClick={() => handleExploreCategory(activeTab)}
                  className="absolute inset-0 bg-[#1B4332]/0 group-hover:bg-[#1B4332]/10 transition-colors flex items-end justify-end p-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2D6A4F]"
                  aria-label={`View ${streamInfo[activeTab].name} listings in marketplace`}
                >
                  <span className="text-xs font-semibold bg-white/95 text-stone-900 px-3 py-1.5 rounded-lg shadow-sm opacity-0 group-hover:opacity-100 transition-opacity duration-150 inline-flex items-center gap-1">
                    <span>Explore {getCategoryCount(activeTab)} listings</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#2D6A4F]" />
                  </span>
                </button>
              </div>

              {/* Stream Details Preview */}
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between py-1.5 border-b border-stone-100 gap-3">
                  <span className="text-stone-500 shrink-0">Classification</span>
                  <span className="font-medium text-stone-800 text-right">{streamInfo[activeTab].tag}</span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-stone-100 gap-3">
                  <span className="text-stone-500 shrink-0">Indicative Demo Rate</span>
                  <span className="font-mono-numbers font-semibold text-[#1B4332] text-right">
                    {streamInfo[activeTab].rateRange}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5 gap-3">
                  <span className="text-stone-500 shrink-0">Common Recovery Use</span>
                  <span className="font-medium text-stone-700 text-right">{streamInfo[activeTab].typicalUse}</span>
                </div>
              </div>

              {/* Mini Action footer */}
              <button
                type="button"
                onClick={() => handleExploreCategory(activeTab)}
                className="w-full py-2.5 px-4 min-h-[40px] text-xs font-semibold text-[#1B4332] bg-[#F1F8F3] hover:bg-[#E2F2E6] border border-[#2D6A4F]/20 rounded-xl transition-colors duration-150 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Filter Marketplace for {streamInfo[activeTab].name}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
