import React, { useState, useEffect } from 'react';
import { X, Send, CheckCircle2, MessageSquare, MapPin, Scale, Info, User as UserIcon, LogIn } from 'lucide-react';
import { User } from 'firebase/auth';
import { FIELD_LIMITS, InquiryFormData, Listing } from '../types';
import { CATEGORY_META } from './CategoryVisual';

interface ContactModalProps {
  listing: Listing | null;
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onSignIn: () => Promise<void>;
  onSendInquiry: (listing: Listing, formData: InquiryFormData) => Promise<void>;
}

export const ContactModal: React.FC<ContactModalProps> = ({
  listing,
  isOpen,
  onClose,
  user,
  onSignIn,
  onSendInquiry,
}) => {
  const [inquirerName, setInquirerName] = useState('');
  const [inquiryType, setInquiryType] = useState<'pickup' | 'inspection' | 'pricing'>('pickup');
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (listing) {
      setSentSuccess(false);
      setError('');
      setIsSending(false);
      if (user?.displayName && !inquirerName) {
        setInquirerName(user.displayName);
      }
      if (inquiryType === 'pickup') {
        setMessage(
          `Hello ${listing.contactPerson}, I am interested in collecting the ${listing.quantity} of ${listing.title}. What days and hours are convenient for pickup at ${listing.location}?`
        );
      } else if (inquiryType === 'inspection') {
        setMessage(
          `Hello ${listing.contactPerson}, could we inspect the condition of ${listing.title} prior to arranging transport?`
        );
      } else {
        setMessage(
          `Hello ${listing.contactPerson}, regarding the indicative asking price of ${listing.price} for ${listing.title}, would you be open to confirming pickup for the full lot?`
        );
      }
    }
  }, [listing, inquiryType, user]);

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
  const isCloudListing = Boolean(listing.ownerId);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedMessage = message.trim();
    if (trimmedMessage.length < FIELD_LIMITS.message.min) {
      setError(`Please enter at least ${FIELD_LIMITS.message.min} characters for your message.`);
      return;
    }

    setError('');
    setIsSending(true);
    try {
      await onSendInquiry(listing, {
        senderName: inquirerName.trim() || user?.displayName || 'Interested Recycler',
        inquiryType,
        message: trimmedMessage,
      });
      setSentSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to send inquiry. Please try again.'
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-white rounded-2xl shadow-xl border border-stone-200 overflow-hidden my-8 animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-200/90 flex items-center justify-between bg-[#F8FAF7]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#E8F5E9] flex items-center justify-center text-[#2D6A4F]">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <h2 id="contact-modal-title" className="font-display font-bold text-lg text-stone-900">
                Contact Seller
              </h2>
              <p className="text-xs text-stone-500">
                {isCloudListing ? 'Cloud inquiry for ' : 'Demo inquiry for '}
                {meta.name}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-200/50 rounded-lg transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Listing Context Box */}
        <div className="px-6 pt-4 pb-3 bg-stone-50/70 border-b border-stone-100">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-stone-500">
              <span className="font-semibold text-[#2D6A4F]">{meta.name}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <UserIcon className="w-3 h-3 text-stone-400" />
                {listing.contactPerson}
              </span>
            </div>
            <div className="font-display font-bold text-base text-stone-900">
              {listing.title}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-600 pt-0.5">
              <span className="flex items-center gap-1 font-mono-numbers">
                <Scale className="w-3.5 h-3.5 text-stone-400" />
                {listing.quantity}
              </span>
              <span className="flex items-center gap-1 truncate max-w-[220px]">
                <MapPin className="w-3.5 h-3.5 text-stone-400" />
                {listing.location}
              </span>
              <span className="font-mono-numbers font-bold text-[#1B4332]">
                {listing.price}
              </span>
            </div>
          </div>

          <div className="mt-3 py-2 px-3 bg-white rounded-xl border border-stone-200/80 text-[11px] text-stone-600 flex items-start gap-2">
            <Info className="w-4 h-4 text-[#2D6A4F] shrink-0 mt-0.5" />
            <span>
              {isCloudListing && user ? (
                <>
                  <strong>Firebase Synced:</strong> This inquiry is saved securely to Firestore so both you and the seller can track it in <em>My Inquiries</em> without exposing phone numbers.
                </>
              ) : (
                <>
                  <strong>Privacy Note:</strong> Inquiries stay inside this hub without exposing personal phone numbers or private emails.
                </>
              )}
            </span>
          </div>
        </div>

        {/* Success Confirmation View */}
        {sentSuccess ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-emerald-100 flex items-center justify-center text-[#2D6A4F]">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h3 className="font-display font-bold text-lg text-stone-900">
                {isCloudListing && user ? 'Inquiry Saved to Firestore' : 'Inquiry Registered'}
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 max-w-sm mx-auto leading-relaxed">
                Your inquiry for <strong>{listing.title}</strong> ({listing.price}) has been logged for <em>{listing.contactPerson}</em> at <em>{listing.location}</em>.
              </p>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 min-h-[40px] text-sm font-semibold text-white bg-[#2D6A4F] hover:bg-[#1B4332] rounded-xl transition-colors cursor-pointer"
              >
                Return to Marketplace
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSend} className="p-6 space-y-4">
            {isCloudListing && !user && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between gap-3">
                <span>Sign in with Google to send this inquiry to the cloud seller.</span>
                <button
                  type="button"
                  onClick={() => void onSignIn()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#2D6A4F] hover:bg-[#1B4332] text-white font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign in</span>
                </button>
              </div>
            )}

            {error && (
              <p className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-200">
                {error}
              </p>
            )}

            <div>
              <label htmlFor="inquirerName" className="block text-xs font-semibold text-stone-800 mb-1">
                Your Name / Group <span className="text-stone-400 font-normal">(Optional)</span>
              </label>
              <input
                id="inquirerName"
                type="text"
                maxLength={FIELD_LIMITS.senderName.max}
                value={inquirerName}
                onChange={(e) => setInquirerName(e.target.value)}
                placeholder="e.g. Aarav (Campus Eco Club)"
                className="w-full px-3 py-2 min-h-[40px] text-sm bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] text-stone-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-800 mb-1.5">
                Inquiry Purpose
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'pickup', label: 'Schedule Pickup' },
                    { id: 'inspection', label: 'Inspect Quality' },
                    { id: 'pricing', label: 'Price / Lot Offer' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setInquiryType(item.id)}
                    className={`py-2 px-2 min-h-[38px] text-xs font-medium rounded-xl border transition-colors text-center cursor-pointer ${
                      inquiryType === item.id
                        ? 'bg-[#E8F5E9] border-[#2D6A4F] text-[#1B4332] font-semibold'
                        : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="contactMessage" className="block text-xs font-semibold text-stone-800 mb-1">
                Message to Seller <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="contactMessage"
                rows={3}
                maxLength={FIELD_LIMITS.message.max}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] text-stone-900 leading-relaxed"
                required
              />
            </div>

            <div className="pt-3 border-t border-stone-200 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={isSending}
                className="px-4 py-2 min-h-[40px] text-sm font-medium text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSending || (isCloudListing && !user)}
                className="inline-flex items-center gap-2 px-5 py-2 min-h-[40px] text-sm font-semibold text-white bg-[#2D6A4F] hover:bg-[#1B4332] active:bg-[#153427] disabled:opacity-60 rounded-xl shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F] cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>
                  {isSending
                    ? 'Sending...'
                    : isCloudListing && user
                      ? 'Send Cloud Inquiry'
                      : 'Send Demo Inquiry'}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
