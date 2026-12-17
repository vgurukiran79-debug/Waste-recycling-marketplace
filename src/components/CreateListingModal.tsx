import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, AlertCircle, PlusCircle, Package, LogIn } from 'lucide-react';
import { User } from 'firebase/auth';
import { FIELD_LIMITS } from '../types';
import { CreateListingPayload } from '../services/firestoreService';

interface CreateListingModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onSignIn: () => Promise<void>;
  onCreateListing: (payload: CreateListingPayload) => Promise<void>;
}

const PRICE_PRESETS = ['Free / Pickup Only', '₹250 total', '₹500 total', '₹25 / kg'];

export const CreateListingModal: React.FC<CreateListingModalProps> = ({
  isOpen,
  onClose,
  user,
  onSignIn,
  onCreateListing,
}) => {
  const [materialType, setMaterialType] = useState<'paper' | 'plastic' | 'metal' | 'ewaste'>('paper');
  const [title, setTitle] = useState('');
  const [quantity, setQuantity] = useState('');
  const [location, setLocation] = useState('');
  const [price, setPrice] = useState('');
  const [condition, setCondition] = useState('');
  const [description, setDescription] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setErrors({});
      setSubmitError('');
      setIsSubmitting(false);
      setSubmittedSuccess(false);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const normalizeRupeePrice = (raw: string) => {
    const trimmed = raw.trim();
    if (/^\d+(\.\d+)?$/.test(trimmed)) {
      const formatted = Number(trimmed).toLocaleString('en-IN');
      return `₹${formatted}`;
    }
    return trimmed;
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    const t = title.trim();
    const q = quantity.trim();
    const l = location.trim();
    const p = price.trim();

    if (!t) {
      newErrors.title = 'Title / material summary is required.';
    } else if (t.length < FIELD_LIMITS.title.min) {
      newErrors.title = `Title must be at least ${FIELD_LIMITS.title.min} characters.`;
    } else if (t.length > FIELD_LIMITS.title.max) {
      newErrors.title = `Title must be under ${FIELD_LIMITS.title.max} characters.`;
    }

    if (!q) {
      newErrors.quantity = 'Quantity is required (e.g. 50 kg, 20 boxes).';
    } else if (q.length > FIELD_LIMITS.quantity.max) {
      newErrors.quantity = `Quantity must be under ${FIELD_LIMITS.quantity.max} characters.`;
    }

    if (!l) {
      newErrors.location = 'Location or collection point is required.';
    } else if (l.length < FIELD_LIMITS.location.min) {
      newErrors.location = `Location must be at least ${FIELD_LIMITS.location.min} characters.`;
    } else if (l.length > FIELD_LIMITS.location.max) {
      newErrors.location = `Location must be under ${FIELD_LIMITS.location.max} characters.`;
    }

    if (!p) {
      newErrors.price = 'Indicative asking price is required (e.g. ₹500 total, ₹20 / kg, or Free).';
    } else if (p.length > FIELD_LIMITS.price.max) {
      newErrors.price = `Price must be under ${FIELD_LIMITS.price.max} characters.`;
    }

    if (condition.trim().length > FIELD_LIMITS.condition.max) {
      newErrors.condition = `Condition must be under ${FIELD_LIMITS.condition.max} characters.`;
    }

    if (description.trim().length > FIELD_LIMITS.description.max) {
      newErrors.description = `Description must be under ${FIELD_LIMITS.description.max} characters.`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onCreateListing({
        title: title.trim(),
        category: materialType,
        quantity: quantity.trim(),
        location: location.trim(),
        price: normalizeRupeePrice(price),
        condition: condition.trim() || undefined,
        description: description.trim() || undefined,
      });

      setSubmittedSuccess(true);
      setTitle('');
      setQuantity('');
      setLocation('');
      setPrice('');
      setCondition('');
      setDescription('');

      setTimeout(() => {
        onClose();
        setSubmittedSuccess(false);
      }, 1200);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to save listing. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-white rounded-2xl shadow-xl border border-stone-200 overflow-hidden my-8 animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-stone-200/90 flex items-center justify-between bg-[#F8FAF7]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#E8F5E9] flex items-center justify-center text-[#2D6A4F]">
              <Package className="w-4 h-4" />
            </div>
            <div>
              <h2 id="modal-title" className="font-display font-bold text-lg text-stone-900">
                List Recyclable Waste
              </h2>
              <p className="text-xs text-stone-500">
                {user
                  ? 'Published directly to Firebase Firestore'
                  : 'Saved locally (or sign in with Google to publish to Cloud)'}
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

        {/* Success Confirmation View */}
        {submittedSuccess ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-emerald-100 flex items-center justify-center text-[#2D6A4F]">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display font-bold text-lg text-stone-900">
                Listing Created Successfully
              </h3>
              <p className="text-xs text-stone-600 max-w-xs mx-auto">
                {user
                  ? 'Saved to Firebase Firestore and synced live on the marketplace.'
                  : 'Saved to your browser storage. Sign in with Google anytime to sync to Firebase.'}
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {!user && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between gap-3">
                <span>Sign in with Google to publish to Firebase Firestore across devices.</span>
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

            {(Object.keys(errors).length > 0 || submitError) && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{submitError || 'Please complete the required fields highlighted below.'}</span>
              </div>
            )}

            {/* Material Category Selection */}
            <div>
              <label htmlFor="materialType" className="block text-xs font-semibold text-stone-800 mb-1">
                Material Type <span className="text-rose-500">*</span>
              </label>
              <select
                id="materialType"
                value={materialType}
                onChange={(e) => setMaterialType(e.target.value as 'paper' | 'plastic' | 'metal' | 'ewaste')}
                className="w-full px-3 py-2 min-h-[40px] text-sm bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] text-stone-800"
              >
                <option value="paper">Paper & Cardboard</option>
                <option value="plastic">Plastic</option>
                <option value="metal">Metal & Aluminium</option>
                <option value="ewaste">Electronic Waste</option>
              </select>
            </div>

            {/* Title */}
            <div>
              <label htmlFor="listingTitle" className="block text-xs font-semibold text-stone-800 mb-1">
                Listing Title <span className="text-rose-500">*</span>
              </label>
              <input
                id="listingTitle"
                type="text"
                maxLength={FIELD_LIMITS.title.max}
                value={title}
                aria-invalid={Boolean(errors.title)}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
                }}
                placeholder="e.g. Clean Flattened Corrugated Cardboard Bales"
                className={`w-full px-3 py-2 min-h-[40px] text-sm bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] text-stone-900 ${
                  errors.title ? 'border-rose-300 ring-1 ring-rose-200' : 'border-stone-300'
                }`}
              />
              {errors.title && (
                <p className="mt-1 text-xs text-rose-600">{errors.title}</p>
              )}
            </div>

            {/* Quantity and Price Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="quantity" className="block text-xs font-semibold text-stone-800 mb-1">
                  Quantity <span className="text-rose-500">*</span>
                </label>
                <input
                  id="quantity"
                  type="text"
                  maxLength={FIELD_LIMITS.quantity.max}
                  value={quantity}
                  aria-invalid={Boolean(errors.quantity)}
                  onChange={(e) => {
                    setQuantity(e.target.value);
                    if (errors.quantity) setErrors((prev) => ({ ...prev, quantity: '' }));
                  }}
                  placeholder="e.g. 50 kg or 30 boxes"
                  className={`w-full px-3 py-2 min-h-[40px] text-sm bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] text-stone-900 ${
                    errors.quantity ? 'border-rose-300 ring-1 ring-rose-200' : 'border-stone-300'
                  }`}
                />
                {errors.quantity && (
                  <p className="mt-1 text-xs text-rose-600">{errors.quantity}</p>
                )}
              </div>

              <div>
                <label htmlFor="price" className="block text-xs font-semibold text-stone-800 mb-1">
                  Asking Price (₹) <span className="text-rose-500">*</span>
                </label>
                <input
                  id="price"
                  type="text"
                  maxLength={FIELD_LIMITS.price.max}
                  value={price}
                  aria-invalid={Boolean(errors.price)}
                  onChange={(e) => {
                    setPrice(e.target.value);
                    if (errors.price) setErrors((prev) => ({ ...prev, price: '' }));
                  }}
                  placeholder="e.g. ₹500 total, ₹20 / kg, or Free"
                  className={`w-full px-3 py-2 min-h-[40px] text-sm bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] text-stone-900 ${
                    errors.price ? 'border-rose-300 ring-1 ring-rose-200' : 'border-stone-300'
                  }`}
                />
                {errors.price && (
                  <p className="mt-1 text-xs text-rose-600">{errors.price}</p>
                )}
              </div>
            </div>

            {/* Quick Rupee Price Presets */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-stone-500 mr-1">Quick fill:</span>
              {PRICE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setPrice(preset);
                    if (errors.price) setErrors((prev) => ({ ...prev, price: '' }));
                  }}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border transition-colors cursor-pointer ${
                    price === preset
                      ? 'bg-[#E8F5E9] border-[#2D6A4F]/40 text-[#1B4332] font-semibold'
                      : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            {/* Location */}
            <div>
              <label htmlFor="location" className="block text-xs font-semibold text-stone-800 mb-1">
                Location / Campus Depot <span className="text-rose-500">*</span>
              </label>
              <input
                id="location"
                type="text"
                maxLength={FIELD_LIMITS.location.max}
                value={location}
                aria-invalid={Boolean(errors.location)}
                onChange={(e) => {
                  setLocation(e.target.value);
                  if (errors.location) setErrors((prev) => ({ ...prev, location: '' }));
                }}
                placeholder="e.g. North Campus Logistics Bay 2"
                className={`w-full px-3 py-2 min-h-[40px] text-sm bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] text-stone-900 ${
                  errors.location ? 'border-rose-300 ring-1 ring-rose-200' : 'border-stone-300'
                }`}
              />
              {errors.location && (
                <p className="mt-1 text-xs text-rose-600">{errors.location}</p>
              )}
            </div>

            {/* Material Condition (Optional) */}
            <div>
              <label htmlFor="condition" className="block text-xs font-semibold text-stone-800 mb-1">
                Material Condition <span className="text-stone-400 font-normal">(Optional)</span>
              </label>
              <input
                id="condition"
                type="text"
                maxLength={FIELD_LIMITS.condition.max}
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                placeholder="e.g. Clean & Dry, Rinsed, Baled"
                className="w-full px-3 py-2 min-h-[40px] text-sm bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] text-stone-900"
              />
            </div>

            {/* Optional Description */}
            <div>
              <label htmlFor="description" className="block text-xs font-semibold text-stone-800 mb-1">
                Description / Pickup Notes <span className="text-stone-400 font-normal">(Optional)</span>
              </label>
              <textarea
                id="description"
                rows={2}
                maxLength={FIELD_LIMITS.description.max}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Access hours, sorting notes, or loading instructions..."
                className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] text-stone-900"
              />
            </div>

            {/* Footer Form Actions */}
            <div className="pt-3 border-t border-stone-200 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 min-h-[40px] text-sm font-medium text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-5 py-2 min-h-[40px] text-sm font-semibold text-white bg-[#2D6A4F] hover:bg-[#1B4332] active:bg-[#153427] disabled:opacity-60 rounded-xl shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F] cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>{isSubmitting ? 'Saving...' : user ? 'Publish to Cloud' : 'Save Listing'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
