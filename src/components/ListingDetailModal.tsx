import React, { useEffect } from 'react';
import { X, MapPin, Scale, MessageSquare, User, ShieldCheck, Clock, Trash2 } from 'lucide-react';
import { Listing } from '../types';
import { CategoryVisual, CATEGORY_META } from './CategoryVisual';

interface ListingDetailModalProps {
  listing: Listing | null;
  currentUserId?: string;
  isOpen: boolean;
  onClose: () => void;
  onContact: (listing: Listing) => void;
  onDelete?: (listing: Listing) => void;
}

export const ListingDetailModal: React.FC<ListingDetailModalProps> = ({
  listing,
  currentUserId,
  isOpen,
  onClose,
  onContact,
  onDelete,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !listing) return null;

  const meta = CATEGORY_META[listing.category];
  const canDelete = Boolean(
    onDelete &&
      (listing.ownerId
        ? currentUserId && listing.ownerId === currentUserId
        : !listing.isDemo)
  );

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-white rounded-2xl shadow-xl border border-stone-200 overflow-hidden my-8 animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative">
          <CategoryVisual category={listing.category} className="h-44 w-full rounded-t-2xl" />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 p-2 bg-white/95 hover:bg-white text-stone-700 hover:text-stone-900 rounded-lg shadow-sm border border-stone-200/80 transition-colors cursor-pointer"
            aria-label="Close listing details"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 font-medium">
              <span className={`font-semibold ${meta.colorText}`}>{meta.name}</span>
              <span aria-hidden="true">·</span>
              <span>{listing.isDemo ? 'Demo data' : listing.ownerId ? 'Cloud listing' : 'Local listing'}</span>
              <span aria-hidden="true">·</span>
              <span>Posted {formatDate(listing.createdAt)}</span>
            </div>

            <h2 id="detail-modal-title" className="font-display font-bold text-xl text-stone-900 leading-snug">
              {listing.title}
            </h2>
          </div>

          <p className="text-sm text-stone-600 leading-relaxed">
            {listing.description || 'Clean recyclable material available for local pickup or reuse.'}
          </p>

          <div className="bg-[#F8FAF7] rounded-xl border border-stone-200/80 divide-y divide-stone-200/70 text-xs sm:text-sm">
            <div className="flex items-center justify-between px-4 py-2.5 gap-4">
              <span className="text-stone-500 flex items-center gap-2">
                <Scale className="w-4 h-4 text-stone-400" />
                <span>Quantity</span>
              </span>
              <span className="font-mono-numbers font-semibold text-stone-900 text-right">
                {listing.quantity}
              </span>
            </div>

            <div className="flex items-center justify-between px-4 py-2.5 gap-4">
              <span className="text-stone-500 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-stone-400" />
                <span>Location</span>
              </span>
              <span className="font-medium text-stone-900 text-right">
                {listing.location}
              </span>
            </div>

            {listing.condition && (
              <div className="flex items-center justify-between px-4 py-2.5 gap-4">
                <span className="text-stone-500 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-stone-400" />
                  <span>Condition</span>
                </span>
                <span className="font-medium text-stone-800 text-right">
                  {listing.condition}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between px-4 py-2.5 gap-4">
              <span className="text-stone-500 flex items-center gap-2">
                <User className="w-4 h-4 text-stone-400" />
                <span>Listed by</span>
              </span>
              <span className="font-medium text-stone-800 text-right">
                {listing.contactPerson}
              </span>
            </div>

            <div className="flex items-center justify-between px-4 py-2.5 gap-4">
              <span className="text-stone-500 flex items-center gap-2">
                <Clock className="w-4 h-4 text-stone-400" />
                <span>Indicative Price</span>
              </span>
              <span className="font-mono-numbers font-bold text-base text-[#1B4332] text-right">
                {listing.price}
              </span>
            </div>
          </div>

          <div className="pt-1 flex items-center justify-between gap-3">
            {canDelete ? (
              <button
                type="button"
                onClick={() => {
                  onDelete?.(listing);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete Listing</span>
              </button>
            ) : (
              <span className="text-xs text-stone-400">
                {listing.isDemo ? 'Sample demo record' : 'Read-only listing'}
              </span>
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-medium text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-xl transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onContact(listing);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2D6A4F] hover:bg-[#1B4332] rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Contact Seller</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
