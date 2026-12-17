/**
 * Dirty Dozen Security Specification Matrix for Waste Recycling Marketplace.
 * Documents adversarial payloads and expected PERMISSION_DENIED invariants
 * enforced by firestore.rules.
 */

export interface SecurityTestCase {
  id: string;
  collectionPath: string;
  operation: 'create' | 'update' | 'get' | 'list';
  actor: {
    uid: string | null;
    emailVerified: boolean;
  };
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
  pillar: string;
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 'dd-01-identity-spoofing',
    collectionPath: 'listings/listing_spoof',
    operation: 'create',
    actor: { uid: 'user_a', emailVerified: true },
    payload: {
      title: 'Cardboard Bales',
      category: 'paper',
      quantity: '50 kg',
      location: 'North Depot',
      price: '₹500',
      contactPerson: 'User A',
      ownerId: 'user_b',
      isDemo: false,
      status: 'active',
    },
    expectedResult: 'PERMISSION_DENIED',
    pillar: 'Validation Blueprint (Identity Integrity)',
  },
  {
    id: 'dd-02-shadow-field',
    collectionPath: 'listings/listing_shadow',
    operation: 'create',
    actor: { uid: 'user_a', emailVerified: true },
    payload: {
      title: 'Cardboard Bales',
      category: 'paper',
      quantity: '50 kg',
      location: 'North Depot',
      price: '₹500',
      contactPerson: 'User A',
      ownerId: 'user_a',
      isDemo: false,
      status: 'active',
      isVerified: true,
    },
    expectedResult: 'PERMISSION_DENIED',
    pillar: 'Shadow Update Test (hasOnly)',
  },
  {
    id: 'dd-03-unverified-email',
    collectionPath: 'listings/listing_unverified',
    operation: 'create',
    actor: { uid: 'user_a', emailVerified: false },
    payload: {
      title: 'HDPE Jugs',
      category: 'plastic',
      quantity: '20 kg',
      location: 'South Bay',
      price: '₹400',
      contactPerson: 'User A',
      ownerId: 'user_a',
      isDemo: false,
      status: 'active',
    },
    expectedResult: 'PERMISSION_DENIED',
    pillar: 'Email Spoofing Test (email_verified)',
  },
  {
    id: 'dd-04-id-poisoning',
    collectionPath: `listings/${'x'.repeat(200)}`,
    operation: 'create',
    actor: { uid: 'user_a', emailVerified: true },
    expectedResult: 'PERMISSION_DENIED',
    pillar: 'Path Variable Hardening (isValidId)',
  },
  {
    id: 'dd-05-oversized-string',
    collectionPath: 'listings/listing_huge',
    operation: 'create',
    actor: { uid: 'user_a', emailVerified: true },
    payload: {
      title: 'A'.repeat(200),
      category: 'metal',
      quantity: '10 kg',
      location: 'Workshop',
      price: '₹1,100',
      contactPerson: 'User A',
      ownerId: 'user_a',
      isDemo: false,
      status: 'active',
    },
    expectedResult: 'PERMISSION_DENIED',
    pillar: 'Denial of Wallet Guard (size bounds)',
  },
  {
    id: 'dd-06-forged-timestamp',
    collectionPath: 'listings/listing_time',
    operation: 'create',
    actor: { uid: 'user_a', emailVerified: true },
    payload: {
      title: 'Aluminium Cans',
      category: 'metal',
      quantity: '15 kg',
      location: 'Depot 2',
      price: '₹1,650',
      contactPerson: 'User A',
      ownerId: 'user_a',
      isDemo: false,
      status: 'active',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expectedResult: 'PERMISSION_DENIED',
    pillar: 'Temporal Integrity (request.time)',
  },
  {
    id: 'dd-07-immutable-owner-update',
    collectionPath: 'listings/listing_1',
    operation: 'update',
    actor: { uid: 'user_a', emailVerified: true },
    payload: {
      ownerId: 'user_b',
    },
    expectedResult: 'PERMISSION_DENIED',
    pillar: 'Immortal Field Rule (affectedKeys)',
  },
  {
    id: 'dd-08-terminal-state-regression',
    collectionPath: 'listings/listing_archived',
    operation: 'update',
    actor: { uid: 'user_a', emailVerified: true },
    payload: {
      status: 'active',
    },
    expectedResult: 'PERMISSION_DENIED',
    pillar: 'Terminal State Locking',
  },
  {
    id: 'dd-09-orphaned-inquiry',
    collectionPath: 'inquiries/inq_orphan',
    operation: 'create',
    actor: { uid: 'user_b', emailVerified: true },
    payload: {
      listingId: 'non_existent_listing',
      listingTitle: 'Ghost Listing',
      buyerId: 'user_b',
      sellerId: 'user_a',
      senderName: 'User B',
      inquiryType: 'pickup',
      message: 'Can I pick this up tomorrow?',
      status: 'pending',
    },
    expectedResult: 'PERMISSION_DENIED',
    pillar: 'Global Consistency Invariant (exists/get)',
  },
  {
    id: 'dd-10-seller-mismatch-inquiry',
    collectionPath: 'inquiries/inq_mismatch',
    operation: 'create',
    actor: { uid: 'user_b', emailVerified: true },
    payload: {
      listingId: 'listing_1',
      listingTitle: 'Cardboard Bales',
      buyerId: 'user_b',
      sellerId: 'user_c_wrong',
      senderName: 'User B',
      inquiryType: 'pickup',
      message: 'Can I pick this up tomorrow?',
      status: 'pending',
    },
    expectedResult: 'PERMISSION_DENIED',
    pillar: 'Relational Sync (get listing.ownerId)',
  },
  {
    id: 'dd-11-buyer-ack-inquiry',
    collectionPath: 'inquiries/inq_1',
    operation: 'update',
    actor: { uid: 'user_b', emailVerified: true },
    payload: {
      status: 'acknowledged',
    },
    expectedResult: 'PERMISSION_DENIED',
    pillar: 'Tiered Identity Logic (Seller-only ack)',
  },
  {
    id: 'dd-12-pii-blanket-read',
    collectionPath: 'users/user_b',
    operation: 'get',
    actor: { uid: 'user_a', emailVerified: true },
    expectedResult: 'PERMISSION_DENIED',
    pillar: 'PII Isolation (Owner-only profile read)',
  },
];
