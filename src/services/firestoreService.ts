import { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { FIELD_LIMITS, InquiryFormData, InquiryRecord, Listing } from '../types';

function clampString(val: string, max: number): string {
  return val.trim().slice(0, max);
}

function toMillis(ts: unknown): number {
  if (ts instanceof Timestamp) {
    return ts.toMillis();
  }
  if (typeof ts === 'number') {
    return ts;
  }
  return Date.now();
}

export async function ensureUserProfile(user: User): Promise<{ demoSeeded: boolean }> {
  const path = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data();
      return { demoSeeded: Boolean(data.demoSeeded) };
    }

    const displayName = clampString(
      user.displayName || user.email?.split('@')[0] || 'Community Member',
      80
    );

    const payload: Record<string, unknown> = {
      uid: user.uid,
      displayName,
      demoSeeded: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (user.email) {
      payload.email = clampString(user.email, 160);
    }

    await setDoc(userRef, payload);
    return { demoSeeded: false };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeActiveListings(
  onData: (listings: Listing[]) => void,
  onFatalError?: (err: Error) => void
): () => void {
  const path = 'listings';
  const q = query(
    collection(db, path),
    where('status', '==', 'active'),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: Listing[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          title: String(d.title ?? ''),
          category: d.category as Listing['category'],
          quantity: String(d.quantity ?? ''),
          location: String(d.location ?? ''),
          price: String(d.price ?? ''),
          condition: typeof d.condition === 'string' ? d.condition : undefined,
          description: typeof d.description === 'string' ? d.description : undefined,
          contactPerson: String(d.contactPerson ?? 'Community Contributor'),
          ownerId: typeof d.ownerId === 'string' ? d.ownerId : undefined,
          status: d.status === 'archived' ? 'archived' : 'active',
          isDemo: Boolean(d.isDemo),
          createdAt: toMillis(d.createdAt),
        };
      });
      items.sort((a, b) => b.createdAt - a.createdAt);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrappedErr) {
        if (onFatalError && wrappedErr instanceof Error) {
          onFatalError(wrappedErr);
        }
      }
    }
  );
}

export interface CreateListingPayload {
  title: string;
  category: 'paper' | 'plastic' | 'metal' | 'ewaste';
  quantity: string;
  location: string;
  price: string;
  condition?: string;
  description?: string;
}

export async function createFirestoreListing(
  input: CreateListingPayload,
  user: User
): Promise<string> {
  const path = 'listings';
  const contactPerson = clampString(
    user.displayName || user.email?.split('@')[0] || 'Community Contributor',
    FIELD_LIMITS.contactPerson.max
  );

  const docData: Record<string, unknown> = {
    title: clampString(input.title, FIELD_LIMITS.title.max),
    category: input.category,
    quantity: clampString(input.quantity, FIELD_LIMITS.quantity.max),
    location: clampString(input.location, FIELD_LIMITS.location.max),
    price: clampString(input.price, FIELD_LIMITS.price.max),
    contactPerson,
    ownerId: user.uid,
    isDemo: false,
    status: 'active',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (input.condition && input.condition.trim()) {
    docData.condition = clampString(input.condition, FIELD_LIMITS.condition.max);
  }
  if (input.description && input.description.trim()) {
    docData.description = clampString(input.description, FIELD_LIMITS.description.max);
  }

  try {
    const docRef = await addDoc(collection(db, path), docData);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteFirestoreListing(listingId: string): Promise<void> {
  const path = `listings/${listingId}`;
  try {
    await deleteDoc(doc(db, 'listings', listingId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedDemoListingsToCloud(
  user: User,
  demoListings: Listing[]
): Promise<void> {
  const batch = writeBatch(db);
  const cappedDemo = demoListings.slice(0, 8);

  for (const item of cappedDemo) {
    const newRef = doc(collection(db, 'listings'));
    const payload: Record<string, unknown> = {
      title: clampString(item.title, FIELD_LIMITS.title.max),
      category: item.category,
      quantity: clampString(item.quantity, FIELD_LIMITS.quantity.max),
      location: clampString(item.location, FIELD_LIMITS.location.max),
      price: clampString(item.price, FIELD_LIMITS.price.max),
      contactPerson: clampString(item.contactPerson, FIELD_LIMITS.contactPerson.max),
      ownerId: user.uid,
      isDemo: true,
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (item.condition) {
      payload.condition = clampString(item.condition, FIELD_LIMITS.condition.max);
    }
    if (item.description) {
      payload.description = clampString(item.description, FIELD_LIMITS.description.max);
    }
    batch.set(newRef, payload);
  }

  const userRef = doc(db, 'users', user.uid);
  batch.update(userRef, {
    demoSeeded: true,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'listings');
  }
}

export async function createFirestoreInquiry(
  listing: Listing,
  formData: InquiryFormData,
  user: User
): Promise<string> {
  if (!listing.ownerId) {
    throw new Error('This sample listing is local-only and does not have a cloud owner.');
  }

  const path = 'inquiries';
  const senderName = clampString(
    formData.senderName || user.displayName || user.email?.split('@')[0] || 'Interested Recycler',
    FIELD_LIMITS.senderName.max
  );

  const payload = {
    listingId: listing.id,
    listingTitle: clampString(listing.title, FIELD_LIMITS.title.max),
    buyerId: user.uid,
    sellerId: listing.ownerId,
    senderName,
    inquiryType: formData.inquiryType,
    message: clampString(formData.message, FIELD_LIMITS.message.max),
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, path), payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeUserInquiries(
  uid: string,
  onSent: (items: InquiryRecord[]) => void,
  onReceived: (items: InquiryRecord[]) => void,
  onFatalError?: (err: Error) => void
): () => void {
  const path = 'inquiries';

  const mapDoc = (docSnap: any): InquiryRecord => {
    const d = docSnap.data();
    return {
      id: docSnap.id,
      listingId: String(d.listingId ?? ''),
      listingTitle: String(d.listingTitle ?? ''),
      buyerId: String(d.buyerId ?? ''),
      sellerId: String(d.sellerId ?? ''),
      senderName: String(d.senderName ?? ''),
      inquiryType: d.inquiryType as InquiryRecord['inquiryType'],
      message: String(d.message ?? ''),
      status: d.status === 'acknowledged' ? 'acknowledged' : 'pending',
      createdAt: toMillis(d.createdAt),
    };
  };

  const sentQuery = query(
    collection(db, path),
    where('buyerId', '==', uid),
    limit(30)
  );
  const receivedQuery = query(
    collection(db, path),
    where('sellerId', '==', uid),
    limit(30)
  );

  const unsubSent = onSnapshot(
    sentQuery,
    (snap) => {
      const items = snap.docs.map(mapDoc).sort((a, b) => b.createdAt - a.createdAt);
      onSent(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrappedErr) {
        if (onFatalError && wrappedErr instanceof Error) {
          onFatalError(wrappedErr);
        }
      }
    }
  );

  const unsubReceived = onSnapshot(
    receivedQuery,
    (snap) => {
      const items = snap.docs.map(mapDoc).sort((a, b) => b.createdAt - a.createdAt);
      onReceived(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrappedErr) {
        if (onFatalError && wrappedErr instanceof Error) {
          onFatalError(wrappedErr);
        }
      }
    }
  );

  return () => {
    unsubSent();
    unsubReceived();
  };
}

export async function acknowledgeFirestoreInquiry(inquiryId: string): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), {
      status: 'acknowledged',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
