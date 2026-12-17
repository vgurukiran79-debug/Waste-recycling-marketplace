export type CategoryType = 'all' | 'paper' | 'plastic' | 'metal' | 'ewaste';

export type PriceFilterType = 'all' | 'free' | 'paid';

export type SortOption = 'newest' | 'price-asc' | 'name';

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const FIELD_LIMITS = {
  title: { min: 4, max: 120 },
  quantity: { min: 1, max: 60 },
  location: { min: 2, max: 120 },
  price: { min: 1, max: 60 },
  condition: { max: 80 },
  description: { max: 500 },
  contactPerson: { min: 1, max: 80 },
  senderName: { min: 1, max: 80 },
  message: { min: 4, max: 600 },
} as const;

export interface Listing {
  id: string;
  title: string;
  category: 'paper' | 'plastic' | 'metal' | 'ewaste';
  quantity: string;
  location: string;
  price: string;
  description?: string;
  condition?: string;
  contactPerson: string;
  ownerId?: string;
  status?: 'active' | 'archived';
  isDemo: boolean;
  createdAt: number;
}

export interface InquiryFormData {
  senderName: string;
  inquiryType: 'pickup' | 'inspection' | 'pricing';
  message: string;
}

export interface InquiryRecord {
  id: string;
  listingId: string;
  listingTitle: string;
  buyerId: string;
  sellerId: string;
  senderName: string;
  inquiryType: 'pickup' | 'inspection' | 'pricing';
  message: string;
  status: 'pending' | 'acknowledged';
  createdAt: number;
}
