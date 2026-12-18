import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  OAuthProvider,
  User,
  getAuth,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  CorporateInquiry,
  OrderRecord,
  UserProfile,
} from '../types/store';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const appleProvider = new OAuthProvider('apple.com');
appleProvider.addScope('email');
appleProvider.addScope('name');

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

function clampString(val: string | null | undefined, max: number, fallback = ''): string {
  const clean = (val ?? '').trim();
  if (!clean) return fallback;
  return clean.slice(0, max);
}

function normalizeProvider(
  user: User
): 'google.com' | 'apple.com' | 'password' | 'emailLink' | 'unknown' {
  const providerId = user.providerData?.[0]?.providerId;
  if (
    providerId === 'google.com' ||
    providerId === 'apple.com' ||
    providerId === 'password' ||
    providerId === 'emailLink'
  ) {
    return providerId;
  }
  return 'unknown';
}

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

/**
 * Ensures the signed-in, verified user has a profile document in /users/{uid}
 * and returns the synced UserProfile.
 */
export async function syncUserProfileDoc(
  user: User,
  preferredProfile?: Partial<UserProfile>
): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  const docRef = doc(db, 'users', user.uid);
  const currentYear = String(new Date().getFullYear());
  const defaultName = clampString(
    preferredProfile?.name || user.displayName || user.email?.split('@')[0],
    120,
    'Guest'
  );
  const email = clampString(preferredProfile?.email || user.email, 180, 'guest@example.com');
  const city = clampString(preferredProfile?.city, 80, 'Gurugram');
  const authProvider = normalizeProvider(user);

  try {
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      const payload = {
        uid: user.uid,
        name: defaultName,
        email,
        city,
        memberSince: currentYear,
        authProvider,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(docRef, payload);
      return {
        name: defaultName,
        email,
        city,
        memberSince: currentYear,
      };
    }

    const data = snap.data();
    return {
      name: clampString(data.name, 120, defaultName),
      email: clampString(data.email, 180, email),
      city: clampString(data.city, 80, city),
      memberSince: clampString(data.memberSince, 10, currentYear),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateUserProfileDoc(
  user: User,
  next: UserProfile
): Promise<void> {
  const path = `users/${user.uid}`;
  const docRef = doc(db, 'users', user.uid);
  try {
    await updateDoc(docRef, {
      name: clampString(next.name, 120, 'Guest'),
      email: clampString(next.email, 180, user.email || 'guest@example.com'),
      city: clampString(next.city, 80, 'Gurugram'),
      authProvider: normalizeProvider(user),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function loadUserOrders(uid: string): Promise<OrderRecord[]> {
  const path = `users/${uid}/orders`;
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        createdAt: toIsoString(data.createdAt),
        customerName: String(data.customerName || ''),
        email: String(data.email || ''),
        phone: String(data.phone || ''),
        address: String(data.address || ''),
        city: String(data.city || ''),
        pincode: String(data.pincode || ''),
        paymentMethod: (data.paymentMethod as OrderRecord['paymentMethod']) || 'UPI',
        items: Array.isArray(data.items) ? data.items : [],
        subtotal: Number(data.subtotal || 0),
        shipping: Number(data.shipping || 0),
        total: Number(data.total || 0),
        treesPlanted: Number(data.treesPlanted || 0),
        status: String(data.status || 'Preparing Shipment'),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createUserOrderDoc(uid: string, order: OrderRecord): Promise<void> {
  const path = `users/${uid}/orders/${order.id}`;
  const compactItems = order.items.slice(0, 30).map((item) => ({
    id: clampString(item.id, 128, 'item'),
    name: clampString(item.name, 160, 'Gift Item'),
    subtitle: clampString(item.subtitle, 200, ''),
    price: Number(item.price || 0),
    quantity: Math.max(1, Number(item.quantity || 1)),
    type: item.type,
    image: clampString(item.image, 500, ''),
    treesPlanted: Math.max(0, Number(item.treesPlanted || 1)),
  }));

  const digitsOnlyPin = order.pincode.replace(/\D/g, '');
  const safePin =
    digitsOnlyPin.length >= 4 && digitsOnlyPin.length <= 10 ? digitsOnlyPin : '122001';

  try {
    await setDoc(doc(db, 'users', uid, 'orders', order.id), {
      id: clampString(order.id, 64),
      userId: uid,
      customerName: clampString(order.customerName, 120, 'Guest'),
      email: clampString(order.email, 180, 'guest@example.com'),
      phone: clampString(order.phone, 24, '+910000000000'),
      address: clampString(order.address, 300, 'Address provided'),
      city: clampString(order.city, 80, 'Gurugram'),
      pincode: safePin,
      paymentMethod: order.paymentMethod,
      items: compactItems,
      subtotal: Number(order.subtotal || 0),
      shipping: Number(order.shipping || 0),
      total: Number(order.total || 0),
      treesPlanted: Math.min(500, Math.max(0, Number(order.treesPlanted || 0))),
      status: 'Preparing Shipment',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function loadUserInquiries(uid: string): Promise<CorporateInquiry[]> {
  const path = `users/${uid}/inquiries`;
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      orderBy('submittedAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        submittedAt: toIsoString(data.submittedAt),
        name: String(data.name || ''),
        company: String(data.company || ''),
        email: String(data.email || ''),
        quantity: String(data.quantity || ''),
        occasion: String(data.occasion || ''),
        notes: String(data.notes || ''),
        shortlistedProducts: Array.isArray(data.shortlistedProducts)
          ? data.shortlistedProducts.map(String)
          : [],
        giftOfChoicePortal: Boolean(data.giftOfChoicePortal),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createUserInquiryDoc(
  uid: string,
  inquiry: CorporateInquiry
): Promise<void> {
  const path = `users/${uid}/inquiries/${inquiry.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'inquiries', inquiry.id), {
      id: clampString(inquiry.id, 64),
      userId: uid,
      name: clampString(inquiry.name, 120, 'Contact'),
      company: clampString(inquiry.company, 160, 'Company'),
      email: clampString(inquiry.email, 180, 'contact@example.com'),
      quantity: clampString(inquiry.quantity, 40, '50+'),
      occasion: clampString(inquiry.occasion, 120, 'Corporate Gifting'),
      notes: clampString(inquiry.notes, 1000, ''),
      shortlistedProducts: (inquiry.shortlistedProducts || []).slice(0, 25).map(String),
      giftOfChoicePortal: Boolean(inquiry.giftOfChoicePortal),
      submittedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
