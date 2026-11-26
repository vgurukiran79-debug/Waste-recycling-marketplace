import React, { useState } from 'react';
import { ArrowDown, PlusCircle, ArrowRight } from 'lucide-react';
import { CategoryVisual, CATEGORY_META } from './CategoryVisual';
import { CategoryType, Listing } from '../types';
import heroWorkshopImg from '../assets/images/hero_recycling_center_1795715998152.jpg';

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
  const [activeTab, setActiveTab] = useState<'all' | 'paper' | 'plastic' | 'metal' | 'ewaste'>('all');
  const [heroImgError, setHeroImgError] = useState(false);

  const streamInfo = {
    all: {
      name: 'Sorting & Material Hub',
      tag: 'Paper, Plastic, Metal & E-Waste',
      rateRange: 'Free – ₹2,800 / lot',
      typicalUse: 'Local reuse, upcycling & recovery',
      ctaLabel: 'Explore All Active Listings',
    },
    paper: {
      name: 'Paper & Cardboard',
      tag: 'Baled Cartons & Office Bond',
      rateRange: '₹12 – ₹18 / kg (or free)',
      typicalUse: 'Pulp recovery & eco-packaging',
      ctaLabel: 'Filter for Paper & Cardboard',
    },
    plastic: {
      name: 'Plastic Polymers',
      tag: 'HDPE, PET & Polypropylene',
      rateRange: '₹22 – ₹30 / kg',
      typicalUse: 'Shredding flake & extrusion',
      ctaLabel: 'Filter for Plastic',
    },
    metal: {
      name: 'Metal & Aluminium',
      tag: 'Aluminium Cans, Copper & Brass',
      rateRange: '₹110 – ₹520 / kg',
      typicalUse: 'Foundry remelt & fabrication',
      ctaLabel: 'Filter for Metal & Aluminium',
    },
    ewaste: {
      name: 'Electronic Waste',
      tag: 'Circuit Boards & Lab Hardware',
      rateRange: '₹200 – ₹2,800 / lot',
      typicalUse: 'Component reuse & metal recovery',
      ctaLabel: 'Filter for Electronic Waste',
    },
  };

  const streamCardStyles = {
    paper: 'bg-amber-50/90 hover:bg-amber-100/80 border-amber-200/80 text-amber-900',
    plastic: 'bg-emerald-50/90 hover:bg-emerald-100/80 border-emerald-200/80 text-emerald-900',
    metal: 'bg-sky-50/90 hover:bg-sky-100/80 border-sky-200/80 text-sky-900',
    ewaste: 'bg-indigo-50/90 hover:bg-indigo-100/80 border-indigo-200/80 text-indigo-900',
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
    <section
      id="top"
      className="relative pt-8 pb-12 sm:pt-12 sm:pb-14 overflow-hidden bg-gradient-to-br from-emerald-50/90 via-[#F8FAF7] to-amber-50/60"
    >
      {/* Colorful ambient accents */}
      <div className="absolute top-0 right-0 w-[30rem] h-[30rem] -translate-y-1/3 translate-x-1/4 bg-emerald-300/20 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-0 left-0 w-[26rem] h-[26rem] translate-y-1/3 -translate-x-1/4 bg-amber-200/25 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Headlines & CTAs */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#2D6A4F]">
              <span>Circular Material Exchange</span>
              <span aria-hidden="true" className="text-stone-400">·</span>
              <span className="text-emerald-700">Local Reuse & Recovery</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-stone-900 leading-[1.08] text-balance">
              Turn Waste Into{' '}
              <span className="bg-gradient-to-r from-[#1B4332] via-[#2D6A4F] to-[#059669] bg-clip-text text-transparent">
                Worth.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-xl text-pretty">
              Connect recyclable waste with people who can reuse, collect or recycle it.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="pt-1 flex flex-wrap items-center gap-3.5">
              <a
                href="#marketplace"
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold text-white bg-gradient-to-r from-[#2D6A4F] to-[#059669] hover:from-[#1B4332] hover:to-[#047857] rounded-xl shadow-sm hover:shadow-md transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Explore Materials</span>
                <ArrowDown className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={onOpenCreate}
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold text-[#1B4332] bg-white hover:bg-emerald-50 border border-emerald-300 rounded-xl shadow-2xs transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4 text-[#059669]" />
                <span>+ List Waste</span>
              </button>
            </div>

            {/* Colorful Stream Quick-Links */}
            <div id="streams" className="pt-4 border-t border-stone-200/80">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                {(['paper', 'plastic', 'metal', 'ewaste'] as const).map((cat, idx) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleExploreCategory(cat)}
                    className={`group text-left p-2.5 rounded-xl border transition-all duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-[#2D6A4F] cursor-pointer ${streamCardStyles[cat]}`}
                  >
                    <span className="opacity-75 block font-mono-numbers text-[11px]">
                      0{idx + 1} · {getCategoryCount(cat)} lots
                    </span>
                    <span className="font-semibold block mt-0.5 truncate">
                      {CATEGORY_META[cat].shortName}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Realistic Recycling Visual Showcase */}
          <div className="lg:col-span-6">
            <div className="bg-white rounded-2xl border border-emerald-200/80 shadow-md p-4 sm:p-5 space-y-4">
              {/* Card Header & Stream Switcher */}
              <div className="flex items-center justify-between gap-2 flex-wrap sm:flex-nowrap">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-emerald-700">
                    Material Stream Preview
                  </div>
                  <div className="font-display text-base font-bold text-stone-900 truncate">
                    {streamInfo[activeTab].name}
                  </div>
                </div>

                <div
                  role="tablist"
                  aria-label="Preview recyclable material streams"
                  className="flex items-center gap-1 p-1 bg-stone-100 rounded-xl text-xs font-medium shrink-0 overflow-x-auto max-w-full"
                >
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'paper', label: 'Paper' },
                      { id: 'plastic', label: 'Plastic' },
                      { id: 'metal', label: 'Metal' },
                      { id: 'ewaste', label: 'E-Waste' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-2.5 py-1.5 rounded-lg transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                        activeTab === tab.id
                          ? tab.id === 'all'
                            ? 'bg-[#2D6A4F] text-white shadow-2xs font-semibold'
                            : CATEGORY_META[tab.id].activeTabClass
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Realistic Photography Frame */}
              <div className="relative group rounded-xl overflow-hidden border border-stone-200/80 bg-stone-100 h-56 sm:h-64">
                {activeTab === 'all' ? (
                  !heroImgError ? (
                    <img
                      src={heroWorkshopImg}
                      alt="Bright eco-friendly recycling sorting facility with cardboard bales, PET/HDPE plastic bins, and aluminium cans"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgError(true)}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-emerald-100 via-teal-50 to-amber-50 flex items-center justify-center p-6 text-center">
                      <span className="font-display font-bold text-emerald-900 text-base">
                        Recycling & Material Recovery Center
                      </span>
                    </div>
                  )
                ) : (
                  <CategoryVisual category={activeTab} className="h-full w-full" />
                )}

                <button
                  type="button"
                  onClick={() => handleExploreCategory(activeTab)}
                  className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex items-end justify-between p-3.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2D6A4F]"
                  aria-label={`View ${streamInfo[activeTab].name} listings in marketplace`}
                >
                  <span className="text-xs font-medium text-white/95">
                    {streamInfo[activeTab].tag}
                  </span>
                  <span className="text-xs font-semibold bg-white text-stone-900 px-3 py-1.5 rounded-lg shadow-sm inline-flex items-center gap-1">
                    <span>
                      {activeTab === 'all'
                        ? `Browse ${listings.length} lots`
                        : `Explore ${getCategoryCount(activeTab)} lots`}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#2D6A4F]" />
                  </span>
                </button>
              </div>

              {/* Stream Details Preview */}
              <div className="grid grid-cols-2 gap-3 text-xs bg-[#F8FAF7] rounded-xl p-3 border border-stone-200/70">
                <div>
                  <span className="text-stone-500 block">Indicative Demo Rate</span>
                  <span className="font-mono-numbers font-bold text-[#1B4332] text-sm mt-0.5 block">
                    {streamInfo[activeTab].rateRange}
                  </span>
                </div>
                <div>
                  <span className="text-stone-500 block">Recovery Lifecycle</span>
                  <span className="font-semibold text-stone-800 mt-0.5 block truncate" title={streamInfo[activeTab].typicalUse}>
                    {streamInfo[activeTab].typicalUse}
                  </span>
                </div>
              </div>

              {/* Mini Action footer */}
              <button
                type="button"
                onClick={() => handleExploreCategory(activeTab)}
                className="w-full py-2.5 px-4 min-h-[40px] text-xs font-semibold text-[#1B4332] bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition-colors duration-150 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>{streamInfo[activeTab].ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
