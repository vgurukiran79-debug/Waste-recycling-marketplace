import React, { useState, useMemo } from 'react';
import { Search, X, PlusCircle, RotateCcw } from 'lucide-react';
import { Listing, CategoryType, PriceFilterType, SortOption } from '../types';
import { ListingCard } from './ListingCard';
import { CATEGORY_META } from './CategoryVisual';

interface MarketplaceProps {
  listings: Listing[];
  selectedCategory: CategoryType;
  onSelectCategory: (category: CategoryType) => void;
  onOpenCreate: () => void;
  onContact: (listing: Listing) => void;
  onInspect: (listing: Listing) => void;
  onDeleteListing: (id: string) => void;
  onResetDemoData: () => void;
}

function parsePriceValue(priceStr: string): number {
  const lower = priceStr.toLowerCase();
  if (lower.includes('free')) return 0;
  const numeric = priceStr.replace(/,/g, '').match(/\d+(\.\d+)?/);
  return numeric ? parseFloat(numeric[0]) : Number.MAX_SAFE_INTEGER;
}

export const Marketplace: React.FC<MarketplaceProps> = ({
  listings,
  selectedCategory,
  onSelectCategory,
  onOpenCreate,
  onContact,
  onInspect,
  onDeleteListing,
  onResetDemoData,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [priceFilter, setPriceFilter] = useState<PriceFilterType>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryType, number> = {
      all: listings.length,
      paper: 0,
      plastic: 0,
      metal: 0,
      ewaste: 0,
    };
    for (const item of listings) {
      counts[item.category] += 1;
    }
    return counts;
  }, [listings]);

  const categories: { id: CategoryType; label: string }[] = [
    { id: 'all', label: 'All Materials' },
    { id: 'paper', label: 'Paper & Cardboard' },
    { id: 'plastic', label: 'Plastic' },
    { id: 'metal', label: 'Metal & Aluminium' },
    { id: 'ewaste', label: 'Electronic Waste' },
  ];

  const filteredListings = useMemo(() => {
    let result = listings.filter((item) => {
      const categoryMatch = selectedCategory === 'all' || item.category === selectedCategory;

      const isFree = item.price.toLowerCase().includes('free');
      const priceMatch =
        priceFilter === 'all' ||
        (priceFilter === 'free' && isFree) ||
        (priceFilter === 'paid' && !isFree);

      const query = searchQuery.trim().toLowerCase();
      if (!query) return categoryMatch && priceMatch;

      const titleMatch = item.title.toLowerCase().includes(query);
      const locMatch = item.location.toLowerCase().includes(query);
      const descMatch = (item.description || '').toLowerCase().includes(query);
      const catMatch = item.category.toLowerCase().includes(query);
      const qtyMatch = item.quantity.toLowerCase().includes(query);
      const priceTextMatch = item.price.toLowerCase().includes(query);

      return (
        categoryMatch &&
        priceMatch &&
        (titleMatch || locMatch || descMatch || catMatch || qtyMatch || priceTextMatch)
      );
    });

    if (sortBy === 'name') {
      result = [...result].sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'price-asc') {
      result = [...result].sort((a, b) => parsePriceValue(a.price) - parsePriceValue(b.price));
    } else {
      result = [...result].sort((a, b) => b.createdAt - a.createdAt);
    }

    return result;
  }, [listings, selectedCategory, priceFilter, searchQuery, sortBy]);

  const demoCount = listings.filter((l) => l.isDemo).length;
  const userCount = listings.filter((l) => !l.isDemo).length;
  const hasActiveFilters = Boolean(searchQuery || selectedCategory !== 'all' || priceFilter !== 'all');

  const clearAllFilters = () => {
    setSearchQuery('');
    onSelectCategory('all');
    setPriceFilter('all');
  };

  return (
    <section id="marketplace" className="py-12 bg-white border-y border-emerald-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-emerald-700">
              Material Exchange Feed · Indicative Prices in ₹
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
              Current Recyclable Listings
            </h2>
            <p className="text-sm text-stone-600 max-w-2xl">
              Browse available lots or add recyclable materials. Sample listings are marked as demo data; new listings stay saved in your browser.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onResetDemoData}
              className="inline-flex items-center gap-1.5 py-2 px-3 min-h-[40px] text-xs font-medium text-stone-600 hover:text-stone-900 rounded-xl border border-stone-200 hover:bg-stone-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Reset listings to initial sample demo data"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo Data</span>
            </button>

            <button
              type="button"
              onClick={onOpenCreate}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-semibold text-white bg-gradient-to-r from-[#2D6A4F] to-[#059669] hover:from-[#1B4332] hover:to-[#047857] rounded-xl shadow-xs transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              <span>+ List Waste</span>
            </button>
          </div>
        </div>

        {/* Colorful Filter Bar & Controls */}
        <div className="bg-gradient-to-r from-emerald-50/75 via-[#F8FAF7] to-amber-50/55 p-3.5 sm:p-4 rounded-2xl border border-emerald-200/70 space-y-3.5">
          {/* Category Segmented Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat.id;
              const activeClass =
                cat.id === 'all'
                  ? 'bg-[#2D6A4F] text-white shadow-xs'
                  : CATEGORY_META[cat.id].activeTabClass;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={`px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-xl transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                    isActive
                      ? activeClass
                      : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-100 hover:text-stone-900'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`font-mono-numbers text-[11px] ${
                      isActive ? 'text-white/85' : 'text-stone-400'
                    }`}
                  >
                    ({categoryCounts[cat.id]})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search, Price Filter & Sorting */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-2 border-t border-emerald-200/50">
            <div className="lg:col-span-6 relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                aria-label="Search recyclable listings"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search material, location, or price (e.g. Cardboard, Hostel, ₹110)..."
                className="w-full pl-10 pr-9 py-2 min-h-[40px] text-xs sm:text-sm bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] text-stone-900 placeholder:text-stone-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 p-1 rounded cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="lg:col-span-3 flex items-center bg-white border border-stone-200 rounded-xl p-1 gap-1">
              {([
                { id: 'all', label: 'All Prices' },
                { id: 'free', label: 'Free Pickup' },
                { id: 'paid', label: 'Priced (₹)' },
              ] as const).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPriceFilter(opt.id)}
                  className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    priceFilter === opt.id
                      ? 'bg-emerald-100 text-[#1B4332] font-semibold'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="lg:col-span-3 flex items-center justify-between lg:justify-end gap-2 text-xs">
              <label htmlFor="sortListings" className="text-stone-600 whitespace-nowrap font-medium">
                Sort by:
              </label>
              <select
                id="sortListings"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="flex-1 lg:flex-initial bg-white border border-stone-300 rounded-xl px-3 py-2 min-h-[40px] text-xs font-medium text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
              >
                <option value="newest">Newest listings</option>
                <option value="price-asc">Price: Low to High (₹)</option>
                <option value="name">Alphabetical (A–Z)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Unboxed Status Line */}
        <div className="flex flex-wrap items-center justify-between text-xs text-stone-500 gap-2">
          <div className="flex items-center gap-2">
            <span>
              Showing <strong className="text-stone-800 font-mono-numbers">{filteredListings.length}</strong> of{' '}
              <span className="font-mono-numbers">{listings.length}</span> listings
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {userCount > 0 ? `${userCount} custom + ${demoCount} demo data` : `${demoCount} initial demo listings`}
            </span>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-[#2D6A4F] hover:underline font-semibold cursor-pointer"
            >
              Reset active filters
            </button>
          )}
        </div>

        {/* Listings Grid */}
        {filteredListings.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredListings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                onContact={onContact}
                onInspect={onInspect}
                onDelete={onDeleteListing}
              />
            ))}
          </div>
        ) : (
          <div className="p-10 sm:p-12 text-center bg-[#F8FAF7] rounded-2xl border border-dashed border-stone-300 space-y-3">
            <div className="w-11 h-11 mx-auto rounded-full bg-stone-200/80 flex items-center justify-center text-stone-500">
              <Search className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-base text-stone-800">
              No matching recyclable materials found
            </h3>
            <p className="text-xs sm:text-sm text-stone-500 max-w-md mx-auto">
              {searchQuery
                ? `No listings matched "${searchQuery}". Try broadening your search or clearing active filters.`
                : 'No listings match the selected category and price filter.'}
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-4 py-2 min-h-[40px] text-xs font-semibold text-stone-700 bg-white border border-stone-300 rounded-xl hover:bg-stone-50 cursor-pointer"
              >
                Clear All Filters
              </button>
              <button
                type="button"
                onClick={onOpenCreate}
                className="px-4 py-2 min-h-[40px] text-xs font-semibold text-white bg-[#2D6A4F] hover:bg-[#1B4332] rounded-xl cursor-pointer"
              >
                + List Waste Material
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
