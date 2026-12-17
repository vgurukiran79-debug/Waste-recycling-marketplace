import React from 'react';
import { MapPin, Scale, MessageSquare, Trash2 } from 'lucide-react';
import { Listing } from '../types';
import { CategoryVisual, CATEGORY_META } from './CategoryVisual';

interface ListingCardProps {
  listing: Listing;
  currentUserId?: string;
  onContact: (listing: Listing) => void;
  onInspect: (listing: Listing) => void;
  onDelete?: (listing: Listing) => void;
}

export const ListingCard: React.FC<ListingCardProps> = ({
  listing,
  currentUserId,
  onContact,
  onInspect,
  onDelete,
}) => {
  const meta = CATEGORY_META[listing.category];

  const canDelete = Boolean(
    onDelete &&
      (listing.ownerId
        ? currentUserId && listing.ownerId === currentUserId
        : !listing.isDemo)
  );

  const sourceLabel = listing.isDemo
    ? 'Demo data'
    : listing.ownerId
      ? currentUserId && listing.ownerId === currentUserId
        ? 'Your cloud listing'
        : 'Cloud listing'
      : 'Local listing';

  const formatTime = (ts: number) => {
    const diffHours = Math.round((Date.now() - ts) / (1000 * 60 * 60));
    if (diffHours <= 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.round(diffHours / 24);
    return `${diffDays}d ago`;
  };

  return (
    <article
      className={`group bg-white rounded-2xl border ${meta.colorBorder} shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 flex flex-col overflow-hidden`}
    >
      <div className="h-1 w-full" style={{ backgroundColor: meta.accent }} />

      <button
        type="button"
        onClick={() => onInspect(listing)}
        className="w-full text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#2D6A4F] cursor-pointer"
        aria-label={`View details for ${listing.title}`}
      >
        <CategoryVisual category={listing.category} className="h-40 w-full" />
      </button>

      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs text-stone-500 font-medium truncate">
            <span className={`font-semibold shrink-0 ${meta.colorText}`}>
              {meta.name}
            </span>
            <span aria-hidden="true">·</span>
            <span className={listing.isDemo ? 'text-stone-500 shrink-0' : 'text-[#2D6A4F] font-semibold shrink-0'}>
              {sourceLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-stone-400 truncate">{formatTime(listing.createdAt)}</span>
          </div>

          <h3 className="font-display font-bold text-base text-stone-900 leading-snug">
            <button
              type="button"
              onClick={() => onInspect(listing)}
              className="text-left hover:text-[#2D6A4F] transition-colors line-clamp-1 focus-visible:outline-2 focus-visible:outline-[#2D6A4F] rounded cursor-pointer"
            >
              {listing.title}
            </button>
          </h3>

          <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
            {listing.description || listing.condition || 'Available for local collection or reuse.'}
          </p>
        </div>

        <div className="pt-2.5 border-t border-stone-100 space-y-1.5 text-xs">
          <div className="flex items-center justify-between text-stone-700 gap-2">
            <span className="text-stone-500 flex items-center gap-1.5 shrink-0">
              <Scale className="w-3.5 h-3.5 text-stone-400" />
              <span>Quantity</span>
            </span>
            <span className="font-mono-numbers font-semibold text-stone-900 truncate text-right">
              {listing.quantity}
            </span>
          </div>

          <div className="flex items-center justify-between text-stone-700 gap-2">
            <span className="text-stone-500 flex items-center gap-1.5 shrink-0">
              <MapPin className="w-3.5 h-3.5 text-stone-400" />
              <span>Location</span>
            </span>
            <span className="font-medium text-stone-800 text-right truncate" title={listing.location}>
              {listing.location}
            </span>
          </div>
        </div>

        <div className="pt-3 border-t border-stone-100 flex items-end justify-between gap-2.5">
          <div className="min-w-0">
            <span className="text-[11px] font-medium text-stone-500 block">
              Indicative price
            </span>
            <span className="font-mono-numbers font-bold text-sm sm:text-base text-[#1B4332] block truncate" title={listing.price}>
              {listing.price}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {canDelete && (
              <button
                type="button"
                onClick={() => onDelete?.(listing)}
                className="p-2 min-h-[38px] min-w-[38px] flex items-center justify-center text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                title="Delete listing"
                aria-label={`Delete listing ${listing.title}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onContact(listing)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-semibold text-white bg-gradient-to-r from-[#2D6A4F] to-[#059669] hover:from-[#1B4332] hover:to-[#047857] rounded-lg transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F] cursor-pointer whitespace-nowrap shrink-0"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Contact Seller</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
