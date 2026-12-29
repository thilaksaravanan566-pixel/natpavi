'use client';

import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  User as FirebaseUser,
} from 'firebase/auth';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  Banner,
  Category,
  ContactMessage,
  CustomerRecord,
  NewsletterSubscriber,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  SessionUser,
  ShippingAddress,
  StoreSettings,
} from '@/types';
import {
  SEED_BANNERS,
  SEED_CATEGORIES,
  SEED_PRODUCTS,
  SEED_SETTINGS,
} from './seed-data';
import { getEffectivePrice, slugify } from './format';
import {
  getFirebaseClientAuth,
  getFirebaseClientDb,
  getFirebaseClientStorage,
  isFirebaseClientConfigured,
} from './firebase/client';

export interface TrackingSummary {
  orderNumber: string;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  totalInr: number;
  trackingNumber: string;
  createdAt: string;
  updatedAt: string;
  city: string;
  state: string;
  itemCount: number;
}

const COLS = {
  products: 'products',
  categories: 'categories',
  banners: 'banners',
  settings: 'settings',
  profiles: 'profiles',
  orders: 'orders',
  tracking: 'order_tracking',
  newsletter: 'newsletter_subscribers',
  contacts: 'contact_messages',
} as const;

export function isLiveSparkMode(): boolean {
  return isFirebaseClientConfigured();
}

function makeId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${rand}`;
}

function makeOrderNumber(): string {
  const year = new Date().getFullYear();
  const suffix = String(Math.floor(100000 + Math.random() * 900000));
  return `NTP-${year}-${suffix}`;
}

// ---------- AUTH (Firebase Email/Password Auth) ----------

async function buildSessionUser(fbUser: FirebaseUser): Promise<SessionUser> {
  const db = getFirebaseClientDb();
  let role: 'customer' | 'admin' = 'customer';
  let fullName = fbUser.displayName || fbUser.email?.split('@')[0] || 'Client';
  let phone = '';

  if (db) {
    try {
      const snap = await getDoc(doc(db, COLS.profiles, fbUser.uid));
      if (snap.exists()) {
        const data = snap.data() as Partial<CustomerRecord>;
        if (data.role === 'admin') role = 'admin';
        if (data.fullName) fullName = data.fullName;
        if (data.phone) phone = data.phone;
      }
    } catch {
      // Keep default customer role if profile doc isn't accessible yet
    }
  }

  return {
    id: fbUser.uid,
    email: fbUser.email || '',
    fullName,
    phone,
    role,
  };
}

export function subscribeToAuth(cb: (user: SessionUser | null) => void): () => void {
  const auth = getFirebaseClientAuth();
  if (!auth) {
    cb(null);
    return () => {};
  }
  return onAuthStateChanged(auth, async (fbUser) => {
    if (!fbUser) {
      cb(null);
      return;
    }
    const session = await buildSessionUser(fbUser);
    cb(session);
  });
}

export async function loginWithEmail(
  email: string,
  password: string
): Promise<SessionUser> {
  const auth = getFirebaseClientAuth();
  if (!auth) {
    throw new Error(
      'Firebase Authentication is not configured yet. Add NEXT_PUBLIC_FIREBASE_* keys to .env.local.'
    );
  }
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return buildSessionUser(cred.user);
}

export async function registerWithEmail(input: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}): Promise<SessionUser> {
  const auth = getFirebaseClientAuth();
  const db = getFirebaseClientDb();
  if (!auth || !db) {
    throw new Error(
      'Firebase Authentication is not configured yet. Add NEXT_PUBLIC_FIREBASE_* keys to .env.local.'
    );
  }
  const cred = await createUserWithEmailAndPassword(
    auth,
    input.email.trim(),
    input.password
  );
  await updateProfile(cred.user, { displayName: input.fullName.trim() });

  const profile: CustomerRecord = {
    id: cred.user.uid,
    fullName: input.fullName.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
    role: 'customer',
    createdAt: new Date().toISOString(),
  };
  await setDoc(doc(db, COLS.profiles, cred.user.uid), profile);

  return {
    id: profile.id,
    email: profile.email,
    fullName: profile.fullName,
    phone: profile.phone,
    role: 'customer',
  };
}

export async function logoutUser(): Promise<void> {
  const auth = getFirebaseClientAuth();
  if (auth) await signOut(auth);
}

// ---------- PUBLIC READS (Firestore with Seed fallback) ----------

export async function fetchStoreSettings(): Promise<StoreSettings> {
  const db = getFirebaseClientDb();
  if (!db) return SEED_SETTINGS;
  try {
    const snap = await getDoc(doc(db, COLS.settings, 'store'));
    if (!snap.exists()) return SEED_SETTINGS;
    return { ...SEED_SETTINGS, ...(snap.data() as Partial<StoreSettings>) };
  } catch {
    return SEED_SETTINGS;
  }
}

export async function fetchCategories(): Promise<Category[]> {
  const db = getFirebaseClientDb();
  if (!db) return SEED_CATEGORIES;
  try {
    const snap = await getDocs(
      query(collection(db, COLS.categories), orderBy('displayOrder', 'asc'))
    );
    if (snap.empty) return SEED_CATEGORIES;
    return snap.docs.map((d) => d.data() as Category);
  } catch {
    return SEED_CATEGORIES;
  }
}

export async function fetchProducts(): Promise<Product[]> {
  const db = getFirebaseClientDb();
  if (!db) return SEED_PRODUCTS;
  try {
    const snap = await getDocs(collection(db, COLS.products));
    if (snap.empty) return SEED_PRODUCTS;
    const list = snap.docs.map((d) => d.data() as Product);
    return list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  } catch {
    return SEED_PRODUCTS;
  }
}

export async function fetchBanners(): Promise<Banner[]> {
  const db = getFirebaseClientDb();
  if (!db) return SEED_BANNERS;
  try {
    const snap = await getDocs(
      query(collection(db, COLS.banners), orderBy('displayOrder', 'asc'))
    );
    if (snap.empty) return SEED_BANNERS;
    return snap.docs.map((d) => d.data() as Banner);
  } catch {
    return SEED_BANNERS;
  }
}

// ---------- PUBLIC WRITES (Checkout, Tracking, Newsletter, Contact) ----------

export async function submitOrder(input: {
  customerId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
  notes?: string;
  items: OrderItem[];
  settings: StoreSettings;
}): Promise<Order> {
  const db = getFirebaseClientDb();
  const now = new Date().toISOString();
  const orderNumber = makeOrderNumber();
  const id = makeId('ord');

  const subtotalInr = input.items.reduce(
    (sum, item) => sum + item.unitPriceInr * item.quantity,
    0
  );
  const shippingInr =
    subtotalInr >= input.settings.freeShippingThresholdInr
      ? 0
      : input.settings.flatShippingFeeInr;
  const totalInr = subtotalInr + shippingInr;

  const order: Order = {
    id,
    orderNumber,
    customerId: input.customerId,
    customerName: input.customerName.trim(),
    customerEmail: input.customerEmail.trim().toLowerCase(),
    customerPhone: input.customerPhone.trim(),
    shippingAddress: {
      line1: input.shippingAddress.line1.trim(),
      line2: input.shippingAddress.line2?.trim() || '',
      city: input.shippingAddress.city.trim(),
      state: input.shippingAddress.state.trim(),
      pincode: input.shippingAddress.pincode.trim(),
      country: 'India',
    },
    items: input.items,
    subtotalInr,
    shippingInr,
    totalInr,
    paymentMethod: input.paymentMethod,
    paymentStatus: input.paymentMethod === 'cod' ? 'cod_pending' : 'pending',
    orderStatus: input.paymentMethod === 'cod' ? 'confirmed' : 'placed',
    trackingNumber: '',
    notes: input.notes?.trim() || '',
    isDemoOrder: !db,
    createdAt: now,
    updatedAt: now,
  };

  if (!db) {
    throw new Error(
      'Live order storage is not connected yet. You can complete this order directly via WhatsApp or enable Firebase config.'
    );
  }

  await setDoc(doc(db, COLS.orders, id), order);

  // Non-PII public tracking summary doc keyed by orderNumber
  const tracking: TrackingSummary = {
    orderNumber: order.orderNumber,
    orderStatus: order.orderStatus,
    paymentStatus: order.paymentStatus,
    paymentMethod: order.paymentMethod,
    totalInr: order.totalInr,
    trackingNumber: '',
    createdAt: now,
    updatedAt: now,
    city: order.shippingAddress.city,
    state: order.shippingAddress.state,
    itemCount: order.items.reduce((sum, i) => sum + i.quantity, 0),
  };
  await setDoc(doc(db, COLS.tracking, order.orderNumber), tracking);

  return order;
}

export async function lookupOrderTracking(
  orderNumber: string
): Promise<TrackingSummary | null> {
  const db = getFirebaseClientDb();
  if (!db) return null;
  const normalized = orderNumber.trim().toUpperCase();
  const snap = await getDoc(doc(db, COLS.tracking, normalized));
  if (!snap.exists()) return null;
  return snap.data() as TrackingSummary;
}

export async function fetchMyOrders(userId: string): Promise<Order[]> {
  const db = getFirebaseClientDb();
  if (!db) return [];
  const snap = await getDocs(
    query(collection(db, COLS.orders), where('customerId', '==', userId))
  );
  return snap.docs
    .map((d) => d.data() as Order)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function subscribeNewsletter(email: string): Promise<void> {
  const db = getFirebaseClientDb();
  if (!db) {
    throw new Error('Newsletter storage is not configured yet.');
  }
  const clean = email.trim().toLowerCase();
  const id = makeId('sub');
  const record: NewsletterSubscriber = {
    id,
    email: clean,
    createdAt: new Date().toISOString(),
  };
  await setDoc(doc(db, COLS.newsletter, id), record);
}

export async function submitContactMessage(input: {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}): Promise<void> {
  const db = getFirebaseClientDb();
  if (!db) {
    throw new Error('Contact storage is not configured yet. Please reach us via WhatsApp or phone.');
  }
  const id = makeId('msg');
  const record: ContactMessage = {
    id,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
    subject: input.subject.trim() || 'Boutique Enquiry',
    message: input.message.trim(),
    createdAt: new Date().toISOString(),
  };
  await setDoc(doc(db, COLS.contacts, id), record);
}

// ---------- ADMIN CRUD (Protected by firestore.rules isAdmin()) ----------

export async function fetchAdminOverview() {
  const db = getFirebaseClientDb();
  if (!db) {
    throw new Error('Firebase is not configured yet.');
  }
  const [prodSnap, catSnap, ordSnap, custSnap, banSnap, newsSnap, msgSnap, setSnap] =
    await Promise.all([
      getDocs(collection(db, COLS.products)),
      getDocs(query(collection(db, COLS.categories), orderBy('displayOrder', 'asc'))),
      getDocs(collection(db, COLS.orders)),
      getDocs(collection(db, COLS.profiles)),
      getDocs(query(collection(db, COLS.banners), orderBy('displayOrder', 'asc'))),
      getDocs(collection(db, COLS.newsletter)),
      getDocs(collection(db, COLS.contacts)),
      getDoc(doc(db, COLS.settings, 'store')),
    ]);

  const products = prodSnap.empty
    ? SEED_PRODUCTS
    : prodSnap.docs
        .map((d) => d.data() as Product)
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  const categories = catSnap.empty
    ? SEED_CATEGORIES
    : catSnap.docs.map((d) => d.data() as Category);
  const orders = ordSnap.docs
    .map((d) => d.data() as Order)
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  const customers = custSnap.docs.map((d) => d.data() as CustomerRecord);
  const banners = banSnap.empty
    ? SEED_BANNERS
    : banSnap.docs.map((d) => d.data() as Banner);
  const settings: StoreSettings = setSnap.exists()
    ? { ...SEED_SETTINGS, ...(setSnap.data() as Partial<StoreSettings>) }
    : SEED_SETTINGS;
  const newsletter = newsSnap.docs.map((d) => d.data() as NewsletterSubscriber);
  const contacts = msgSnap.docs
    .map((d) => d.data() as ContactMessage)
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

  const validOrders = orders.filter((o) => o.orderStatus !== 'cancelled');
  const totalRevenueInr = validOrders.reduce((sum, o) => sum + o.totalInr, 0);
  const lowStockCount = products.filter((p) => p.stockQuantity <= 5).length;

  const revenueByCategory: Record<string, number> = {};
  for (const ord of validOrders) {
    for (const item of ord.items) {
      const prod = products.find((p) => p.id === item.productId);
      const key = prod?.categoryName ?? 'Other';
      revenueByCategory[key] =
        (revenueByCategory[key] ?? 0) +
        getEffectivePrice(item.unitPriceInr, null) * item.quantity;
    }
  }

  return {
    metrics: {
      totalRevenueInr,
      totalOrders: orders.length,
      totalProducts: products.length,
      totalCategories: categories.length,
      totalCustomers: customers.length,
      lowStockCount,
      newsletterCount: newsletter.length,
    },
    revenueByCategory,
    products,
    categories,
    orders,
    customers,
    banners,
    settings,
    newsletter,
    contacts,
  };
}

export async function adminSaveProduct(
  input: Omit<Product, 'id' | 'slug' | 'categoryName' | 'createdAt' | 'updatedAt' | 'isDemo'> & {
    id?: string;
    isDemo?: boolean;
  },
  categories: Category[]
): Promise<Product> {
  const db = getFirebaseClientDb();
  if (!db) throw new Error('Firebase is not configured.');
  const now = new Date().toISOString();
  const id = input.id || makeId('prod');
  const category = categories.find((c) => c.slug === input.categorySlug);
  const product: Product = {
    id,
    name: input.name.trim(),
    slug: slugify(input.name),
    description: input.description.trim(),
    priceInr: Number(input.priceInr),
    discountPriceInr: input.discountPriceInr ? Number(input.discountPriceInr) : null,
    categorySlug: input.categorySlug,
    categoryName: category?.name ?? input.categorySlug,
    images: input.images,
    sizes: input.sizes,
    colors: input.colors,
    fabricDetails: input.fabricDetails.trim(),
    stockQuantity: Number(input.stockQuantity),
    sku: input.sku.trim(),
    isFeatured: input.isFeatured,
    isNewArrival: input.isNewArrival,
    isBestSeller: input.isBestSeller,
    isDemo: input.isDemo ?? false,
    createdAt: now,
    updatedAt: now,
  };
  await setDoc(doc(db, COLS.products, id), product, { merge: true });
  return product;
}

export async function adminUpdateStock(productId: string, stockQuantity: number): Promise<void> {
  const db = getFirebaseClientDb();
  if (!db) throw new Error('Firebase is not configured.');
  await updateDoc(doc(db, COLS.products, productId), {
    stockQuantity: Math.max(0, stockQuantity),
    updatedAt: new Date().toISOString(),
  });
}

export async function adminDeleteProduct(productId: string): Promise<void> {
  const db = getFirebaseClientDb();
  if (!db) throw new Error('Firebase is not configured.');
  await deleteDoc(doc(db, COLS.products, productId));
}

export async function adminSaveCategory(input: Omit<Category, 'id' | 'slug'>): Promise<Category> {
  const db = getFirebaseClientDb();
  if (!db) throw new Error('Firebase is not configured.');
  const id = makeId('cat');
  const cat: Category = {
    ...input,
    id,
    slug: slugify(input.name),
  };
  await setDoc(doc(db, COLS.categories, id), cat);
  return cat;
}

export async function adminDeleteCategory(id: string): Promise<void> {
  const db = getFirebaseClientDb();
  if (!db) throw new Error('Firebase is not configured.');
  await deleteDoc(doc(db, COLS.categories, id));
}

export async function adminUpdateOrder(
  order: Order,
  orderStatus: OrderStatus,
  trackingNumber?: string,
  paymentStatus?: PaymentStatus
): Promise<void> {
  const db = getFirebaseClientDb();
  if (!db) throw new Error('Firebase is not configured.');
  const now = new Date().toISOString();
  const nextTracking = trackingNumber ?? order.trackingNumber ?? '';
  const nextPayment = paymentStatus ?? order.paymentStatus;

  await updateDoc(doc(db, COLS.orders, order.id), {
    orderStatus,
    trackingNumber: nextTracking,
    paymentStatus: nextPayment,
    updatedAt: now,
  });

  await setDoc(
    doc(db, COLS.tracking, order.orderNumber),
    {
      orderNumber: order.orderNumber,
      orderStatus,
      paymentStatus: nextPayment,
      paymentMethod: order.paymentMethod,
      totalInr: order.totalInr,
      trackingNumber: nextTracking,
      createdAt: order.createdAt,
      updatedAt: now,
      city: order.shippingAddress.city,
      state: order.shippingAddress.state,
      itemCount: order.items.reduce((sum, i) => sum + i.quantity, 0),
    } satisfies TrackingSummary,
    { merge: true }
  );
}

export async function adminSaveBanner(banner: Banner): Promise<void> {
  const db = getFirebaseClientDb();
  if (!db) throw new Error('Firebase is not configured.');
  await setDoc(doc(db, COLS.banners, banner.id), banner, { merge: true });
}

export async function adminSaveSettings(settings: StoreSettings): Promise<void> {
  const db = getFirebaseClientDb();
  if (!db) throw new Error('Firebase is not configured.');
  await setDoc(doc(db, COLS.settings, 'store'), settings, { merge: true });
}

export async function adminSeedInitialCatalog(): Promise<void> {
  const db = getFirebaseClientDb();
  if (!db) throw new Error('Firebase is not configured.');
  await Promise.all([
    ...SEED_CATEGORIES.map((c) => setDoc(doc(db, COLS.categories, c.id), c, { merge: true })),
    ...SEED_PRODUCTS.map((p) => setDoc(doc(db, COLS.products, p.id), p, { merge: true })),
    ...SEED_BANNERS.map((b) => setDoc(doc(db, COLS.banners, b.id), b, { merge: true })),
    setDoc(doc(db, COLS.settings, 'store'), SEED_SETTINGS, { merge: true }),
  ]);
}

export async function adminUploadImage(file: File): Promise<string> {
  const storage = getFirebaseClientStorage();
  if (!storage) {
    throw new Error(
      'Firebase Storage is not configured. Paste a hosted HTTPS image URL or local /images/... path instead.'
    );
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
  const storageRef = ref(storage, `uploads/natpavi-${Date.now()}-${safeName}`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}
