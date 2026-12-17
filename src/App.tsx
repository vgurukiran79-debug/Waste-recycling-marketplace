/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Marketplace } from './components/Marketplace';
import { HowItWorks } from './components/HowItWorks';
import { Footer } from './components/Footer';
import { CreateListingModal } from './components/CreateListingModal';
import { ContactModal } from './components/ContactModal';
import { ListingDetailModal } from './components/ListingDetailModal';
import { InquiriesModal } from './components/InquiriesModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Listing, CategoryType, InquiryFormData, InquiryRecord } from './types';
import { INITIAL_LISTINGS } from './data/initialListings';
import { auth, googleProvider } from './firebase';
import {
  acknowledgeFirestoreInquiry,
  createFirestoreInquiry,
  createFirestoreListing,
  CreateListingPayload,
  deleteFirestoreListing,
  ensureUserProfile,
  seedDemoListingsToCloud,
  subscribeActiveListings,
  subscribeUserInquiries,
} from './services/firestoreService';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

const STORAGE_KEY = 'waste_recycling_marketplace_v2';
const LEGACY_STORAGE_KEY = 'waste_recycling_marketplace_v1';

function MarketplaceApp() {
  const [localListings, setLocalListings] = useState<Listing[]>(() => {
    try {
      const savedV2 = localStorage.getItem(STORAGE_KEY);
      if (savedV2) {
        const parsed = JSON.parse(savedV2);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }

      const savedV1 = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (savedV1) {
        const parsedV1 = JSON.parse(savedV1);
        if (Array.isArray(parsedV1)) {
          const customListings = parsedV1.filter(
            (item: Listing) => item && !item.isDemo
          );
          if (customListings.length > 0) {
            return [...customListings, ...INITIAL_LISTINGS];
          }
        }
      }
    } catch (e) {
      console.warn('Failed to parse saved listings from localStorage', e);
    }
    return INITIAL_LISTINGS;
  });

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [demoSeeded, setDemoSeeded] = useState(false);
  const [cloudListings, setCloudListings] = useState<Listing[]>([]);
  const [sentInquiries, setSentInquiries] = useState<InquiryRecord[]>([]);
  const [receivedInquiries, setReceivedInquiries] = useState<InquiryRecord[]>([]);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<CategoryType>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isInquiriesOpen, setIsInquiriesOpen] = useState(false);
  const [contactingListing, setContactingListing] = useState<Listing | null>(null);
  const [inspectingListing, setInspectingListing] = useState<Listing | null>(null);
  const [toast, setToast] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  // Sync local fallback listings with localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(localListings));
    } catch (e) {
      console.warn('Failed to save listings to localStorage', e);
    }
  }, [localListings]);

  // Auth Readiness Gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (nextUser) {
        try {
          const profile = await ensureUserProfile(nextUser);
          setDemoSeeded(profile.demoSeeded);
        } catch (err) {
          if (err instanceof Error) {
            setFatalError(err);
          }
        }
      } else {
        setCloudListings([]);
        setSentInquiries([]);
        setReceivedInquiries([]);
        setDemoSeeded(false);
      }
    });

    return unsubscribe;
  }, []);

  // Live Firestore subscriptions strictly gated on authReady && user
  useEffect(() => {
    if (!authReady || !user) return;

    const unsubListings = subscribeActiveListings(
      (items) => setCloudListings(items),
      (err) => setFatalError(err)
    );

    const unsubInquiries = subscribeUserInquiries(
      user.uid,
      (sent) => setSentInquiries(sent),
      (received) => setReceivedInquiries(received),
      (err) => setFatalError(err)
    );

    return () => {
      unsubListings();
      unsubInquiries();
    };
  }, [authReady, user]);

  // Toast auto-hide
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const activeListings = useMemo(() => {
    if (user && cloudListings.length > 0) {
      return cloudListings;
    }
    return localListings;
  }, [user, cloudListings, localListings]);

  const pendingInquiriesCount = useMemo(
    () => receivedInquiries.filter((inq) => inq.status === 'pending').length,
    [receivedInquiries]
  );

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      setToast({ text: 'Signed in with Google. Connected to Firebase!', type: 'success' });
    } catch (err) {
      const msg =
        err instanceof Error && err.message.includes('popup-closed-by-user')
          ? 'Google sign-in popup was closed.'
          : 'Could not complete Google sign-in. Please allow popups and try again.';
      setToast({ text: msg, type: 'error' });
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setToast({ text: 'Signed out cleanly.', type: 'success' });
    } catch {
      setToast({ text: 'Failed to sign out. Please try again.', type: 'error' });
    }
  };

  const handleCreateListing = async (payload: CreateListingPayload) => {
    if (user) {
      await createFirestoreListing(payload, user);
      setToast({
        text: `"${payload.title}" was published to Firebase Firestore!`,
        type: 'success',
      });
    } else {
      const localItem: Listing = {
        id: `user-${Date.now()}`,
        title: payload.title,
        category: payload.category,
        quantity: payload.quantity,
        location: payload.location,
        price: payload.price,
        condition: payload.condition,
        description: payload.description,
        contactPerson: 'Community Contributor',
        isDemo: false,
        createdAt: Date.now(),
      };
      setLocalListings((prev) => [localItem, ...prev]);
      setToast({
        text: `"${payload.title}" saved locally in your browser.`,
        type: 'success',
      });
    }

    if (selectedCategory !== 'all' && selectedCategory !== payload.category) {
      setSelectedCategory('all');
    }
  };

  const handleDeleteListing = async (listing: Listing) => {
    if (listing.ownerId && user) {
      await deleteFirestoreListing(listing.id);
      setToast({ text: 'Listing deleted from Firebase Firestore.', type: 'success' });
    } else {
      setLocalListings((prev) => prev.filter((item) => item.id !== listing.id));
      setToast({ text: 'Listing removed from your browser storage.', type: 'success' });
    }
  };

  const handleSeedDemoToCloud = async () => {
    if (!user) return;
    await seedDemoListingsToCloud(user, INITIAL_LISTINGS);
    setDemoSeeded(true);
    setToast({ text: 'Imported sample demo lots into your Firebase Firestore!', type: 'success' });
  };

  const handleSendInquiry = async (listing: Listing, formData: InquiryFormData) => {
    if (listing.ownerId && user) {
      await createFirestoreInquiry(listing, formData, user);
      setToast({ text: 'Inquiry saved to Firebase Firestore!', type: 'success' });
    } else {
      setToast({ text: `Demo inquiry logged for "${listing.title}".`, type: 'success' });
    }
  };

  const handleAcknowledgeInquiry = async (inquiryId: string) => {
    await acknowledgeFirestoreInquiry(inquiryId);
    setToast({ text: 'Inquiry marked as acknowledged.', type: 'success' });
  };

  const handleResetDemoData = () => {
    setLocalListings(INITIAL_LISTINGS);
    setSelectedCategory('all');
    setToast({ text: 'Reset local marketplace to initial demo listings.', type: 'success' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF7] text-stone-800">
      <Header onOpenCreate={() => setIsCreateModalOpen(true)} />

      <main className="flex-1">
        <Hero
          listings={activeListings}
          onOpenCreate={() => setIsCreateModalOpen(true)}
          onSelectCategory={(cat) => setSelectedCategory(cat)}
        />

        <Marketplace
          listings={activeListings}
          user={user}
          authReady={authReady}
          demoSeeded={demoSeeded}
          hasCloudListings={cloudListings.length > 0}
          pendingInquiriesCount={pendingInquiriesCount}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onOpenCreate={() => setIsCreateModalOpen(true)}
          onOpenInquiries={() => setIsInquiriesOpen(true)}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          onSeedDemoToCloud={handleSeedDemoToCloud}
          onContact={(item) => setContactingListing(item)}
          onInspect={(item) => setInspectingListing(item)}
          onDeleteListing={handleDeleteListing}
          onResetDemoData={handleResetDemoData}
        />

        <HowItWorks onOpenCreate={() => setIsCreateModalOpen(true)} />
      </main>

      <Footer />

      <CreateListingModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        user={user}
        onSignIn={handleSignIn}
        onCreateListing={handleCreateListing}
      />

      <ListingDetailModal
        listing={inspectingListing}
        currentUserId={user?.uid}
        isOpen={!!inspectingListing}
        onClose={() => setInspectingListing(null)}
        onContact={(item) => setContactingListing(item)}
        onDelete={handleDeleteListing}
      />

      <ContactModal
        listing={contactingListing}
        isOpen={!!contactingListing}
        onClose={() => setContactingListing(null)}
        user={user}
        onSignIn={handleSignIn}
        onSendInquiry={handleSendInquiry}
      />

      <InquiriesModal
        isOpen={isInquiriesOpen}
        onClose={() => setIsInquiriesOpen(false)}
        sentInquiries={sentInquiries}
        receivedInquiries={receivedInquiries}
        onAcknowledge={handleAcknowledgeInquiry}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 bg-stone-900 text-white rounded-xl shadow-lg text-xs sm:text-sm animate-toast-enter max-w-md"
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span className="flex-1">{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="p-1 text-stone-400 hover:text-white rounded transition-colors cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MarketplaceApp />
    </ErrorBoundary>
  );
}
