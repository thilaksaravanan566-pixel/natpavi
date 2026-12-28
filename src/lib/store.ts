import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import {
  Banner,
  Category,
  ContactMessage,
  CustomerRecord,
  NewsletterSubscriber,
  Order,
  Product,
  ProductQueryParams,
  StoreDatabase,
  StoreSettings,
} from '@/types';
import {
  createSeedDatabase,
  SEED_BANNERS,
  SEED_CATEGORIES,
  SEED_PRODUCTS,
  SEED_SETTINGS,
} from './seed-data';
import { getDiscountPercent, getEffectivePrice, slugify } from './format';
import { getFirestoreDb, isFirebaseConfigured } from './firebase/admin';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'store.json');

const COLLECTIONS = {
  categories: 'categories',
  products: 'products',
  banners: 'banners',
  settings: 'settings',
  orders: 'orders',
  customers: 'customers',
  newsletter: 'newsletter',
  contacts: 'contacts',
  counters: 'counters',
} as const;

let firestoreSeedPromise: Promise<void> | null = null;

// ---------------------------------------------------------------------------
// Shared Filtering, Sorting & Helpers
// ---------------------------------------------------------------------------

function filterAndSortProducts(items: Product[], params: ProductQueryParams = {}): Product[] {
  let result = [...items];

  if (params.search && params.search.trim()) {
    const q = params.search.toLowerCase().trim();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.fabricDetails.toLowerCase().includes(q)
    );
  }

  if (params.category && params.category !== 'all') {
    const cat = params.category.toLowerCase();
    if (cat === 'western-wear') {
      const westernSlugs = new Set(['western-wear', 'tops', 'co-ord-sets']);
      result = result.filter((p) => westernSlugs.has(p.categorySlug));
    } else {
      result = result.filter((p) => p.categorySlug === cat);
    }
  }

  if (params.newArrival) result = result.filter((p) => p.isNewArrival);
  if (params.bestSeller) result = result.filter((p) => p.isBestSeller);
  if (params.featured) result = result.filter((p) => p.isFeatured);

  if (typeof params.minPrice === 'number' && !Number.isNaN(params.minPrice)) {
    result = result.filter(
      (p) => getEffectivePrice(p.priceInr, p.discountPriceInr) >= params.minPrice!
    );
  }
  if (typeof params.maxPrice === 'number' && !Number.isNaN(params.maxPrice)) {
    result = result.filter(
      (p) => getEffectivePrice(p.priceInr, p.discountPriceInr) <= params.maxPrice!
    );
  }

  if (params.size && params.size !== 'all') {
    result = result.filter((p) => p.sizes.includes(params.size!));
  }

  if (params.color && params.color !== 'all') {
    const colorLower = params.color.toLowerCase();
    result = result.filter((p) => p.colors.some((c) => c.toLowerCase() === colorLower));
  }

  switch (params.sort) {
    case 'price_asc':
      result.sort(
        (a, b) =>
          getEffectivePrice(a.priceInr, a.discountPriceInr) -
          getEffectivePrice(b.priceInr, b.discountPriceInr)
      );
      break;
    case 'price_desc':
      result.sort(
        (a, b) =>
          getEffectivePrice(b.priceInr, b.discountPriceInr) -
          getEffectivePrice(a.priceInr, a.discountPriceInr)
      );
      break;
    case 'newest':
      result.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      break;
    case 'discount':
      result.sort(
        (a, b) =>
          getDiscountPercent(b.priceInr, b.discountPriceInr) -
          getDiscountPercent(a.priceInr, a.discountPriceInr)
      );
      break;
    case 'featured':
    default:
      result.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
      break;
  }

  return result;
}

function generateUniqueSlug(rawSlug: string, existingSlugs: Set<string>): string {
  const base = slugify(rawSlug) || 'item';
  let candidate = base;
  let counter = 1;
  while (existingSlugs.has(candidate)) {
    counter += 1;
    candidate = `${base}-${counter}`;
  }
  return candidate;
}

function extractFilterOptions(products: Product[]): { sizes: string[]; colors: string[] } {
  const sizesSet = new Set<string>();
  const colorsSet = new Set<string>();
  for (const p of products) {
    p.sizes.forEach((s) => sizesSet.add(s));
    p.colors.forEach((c) => colorsSet.add(c));
  }
  return {
    sizes: Array.from(sizesSet),
    colors: Array.from(colorsSet),
  };
}

// ---------------------------------------------------------------------------
// Local JSON Store Fallback (when Firebase is not configured)
// ---------------------------------------------------------------------------

function ensureDbFile(): StoreDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedDatabase();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as StoreDatabase;
    const seed = createSeedDatabase();
    return {
      categories: parsed.categories ?? seed.categories,
      products: parsed.products ?? seed.products,
      banners: parsed.banners ?? seed.banners,
      settings: { ...seed.settings, ...(parsed.settings ?? {}) },
      orders: parsed.orders ?? [],
      customers: parsed.customers ?? [],
      newsletter: parsed.newsletter ?? [],
      contacts: parsed.contacts ?? [],
    };
  } catch {
    const seed = createSeedDatabase();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
}

function writeDb(db: StoreDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${DB_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

// ---------------------------------------------------------------------------
// Cloud Firestore Seeding & Helpers
// ---------------------------------------------------------------------------

async function ensureFirestoreSeeded(): Promise<void> {
  if (firestoreSeedPromise) {
    return firestoreSeedPromise;
  }
  firestoreSeedPromise = (async () => {
    const db = getFirestoreDb();
    const settingsRef = db.collection(COLLECTIONS.settings).doc('store');
    const settingsSnap = await settingsRef.get();
    if (settingsSnap.exists) return;

    const batch = db.batch();
    batch.set(settingsRef, SEED_SETTINGS);

    const existingCats = await db.collection(COLLECTIONS.categories).limit(1).get();
    if (existingCats.empty) {
      for (const cat of SEED_CATEGORIES) {
        batch.set(db.collection(COLLECTIONS.categories).doc(cat.id), cat);
      }
    }

    const existingProds = await db.collection(COLLECTIONS.products).limit(1).get();
    if (existingProds.empty) {
      for (const prod of SEED_PRODUCTS) {
        batch.set(db.collection(COLLECTIONS.products).doc(prod.id), prod);
      }
    }

    const existingBanners = await db.collection(COLLECTIONS.banners).limit(1).get();
    if (existingBanners.empty) {
      for (const banner of SEED_BANNERS) {
        batch.set(db.collection(COLLECTIONS.banners).doc(banner.id), banner);
      }
    }

    await batch.commit();
  })().catch((err) => {
    firestoreSeedPromise = null;
    throw err;
  });
  return firestoreSeedPromise;
}

async function fetchCollection<T>(name: string): Promise<T[]> {
  await ensureFirestoreSeeded();
  const snap = await getFirestoreDb().collection(name).get();
  return snap.docs.map((doc) => doc.data() as T);
}

// ---------------------------------------------------------------------------
// Public Store API (Async — Firestore when configured, local JSON otherwise)
// ---------------------------------------------------------------------------

export async function getStoreDatabase(): Promise<StoreDatabase> {
  if (!isFirebaseConfigured()) {
    return ensureDbFile();
  }
  const [categories, products, banners, settings, orders, customers, newsletter, contacts] =
    await Promise.all([
      getCategories(),
      getProducts(),
      getBanners(),
      getSettings(),
      getOrders(),
      getCustomers(),
      getNewsletterSubscribers(),
      getContactMessages(),
    ]);
  return { categories, products, banners, settings, orders, customers, newsletter, contacts };
}

export async function getSettings(): Promise<StoreSettings> {
  if (!isFirebaseConfigured()) {
    return ensureDbFile().settings;
  }
  await ensureFirestoreSeeded();
  const snap = await getFirestoreDb().collection(COLLECTIONS.settings).doc('store').get();
  if (!snap.exists) return { ...SEED_SETTINGS };
  return { ...SEED_SETTINGS, ...(snap.data() as Partial<StoreSettings>) };
}

export async function updateSettings(next: StoreSettings): Promise<StoreSettings> {
  if (!isFirebaseConfigured()) {
    const db = ensureDbFile();
    db.settings = { ...next };
    writeDb(db);
    return db.settings;
  }
  await ensureFirestoreSeeded();
  const cleaned = { ...next };
  await getFirestoreDb().collection(COLLECTIONS.settings).doc('store').set(cleaned);
  return cleaned;
}

export async function getCategories(): Promise<Category[]> {
  if (!isFirebaseConfigured()) {
    return [...ensureDbFile().categories].sort((a, b) => a.displayOrder - b.displayOrder);
  }
  const items = await fetchCollection<Category>(COLLECTIONS.categories);
  return items.sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function createCategory(
  input: Omit<Category, 'id' | 'slug'> & { slug?: string }
): Promise<Category> {
  const existing = await getCategories();
  const uniqueSlug = generateUniqueSlug(
    input.slug || input.name,
    new Set(existing.map((c) => c.slug))
  );
  const cat: Category = {
    id: `cat-${crypto.randomUUID().slice(0, 8)}`,
    name: input.name.trim(),
    slug: uniqueSlug,
    description: input.description.trim(),
    imageUrl: input.imageUrl,
    displayOrder: input.displayOrder,
    isFeatured: input.isFeatured,
  };

  if (!isFirebaseConfigured()) {
    const db = ensureDbFile();
    db.categories.push(cat);
    writeDb(db);
    return cat;
  }

  await ensureFirestoreSeeded();
  await getFirestoreDb().collection(COLLECTIONS.categories).doc(cat.id).set(cat);
  return cat;
}

export async function deleteCategory(id: string): Promise<boolean> {
  if (!isFirebaseConfigured()) {
    const db = ensureDbFile();
    const idx = db.categories.findIndex((c) => c.id === id);
    if (idx === -1) return false;
    db.categories.splice(idx, 1);
    writeDb(db);
    return true;
  }
  await ensureFirestoreSeeded();
  const ref = getFirestoreDb().collection(COLLECTIONS.categories).doc(id);
  const snap = await ref.get();
  if (!snap.exists) return false;
  await ref.delete();
  return true;
}

export async function getBanners(): Promise<Banner[]> {
  if (!isFirebaseConfigured()) {
    return [...ensureDbFile().banners].sort((a, b) => a.displayOrder - b.displayOrder);
  }
  const items = await fetchCollection<Banner>(COLLECTIONS.banners);
  return items.sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function upsertBanner(
  input: Omit<Banner, 'id'> & { id?: string }
): Promise<Banner> {
  if (!isFirebaseConfigured()) {
    const db = ensureDbFile();
    if (input.id) {
      const idx = db.banners.findIndex((b) => b.id === input.id);
      if (idx !== -1) {
        db.banners[idx] = { ...db.banners[idx], ...input, id: input.id };
        writeDb(db);
        return db.banners[idx];
      }
    }
    const created: Banner = {
      ...input,
      id: `banner-${crypto.randomUUID().slice(0, 8)}`,
    };
    db.banners.push(created);
    writeDb(db);
    return created;
  }

  await ensureFirestoreSeeded();
  const col = getFirestoreDb().collection(COLLECTIONS.banners);
  if (input.id) {
    const ref = col.doc(input.id);
    const snap = await ref.get();
    if (snap.exists) {
      const updated = { ...(snap.data() as Banner), ...input, id: input.id };
      await ref.set(updated);
      return updated;
    }
  }
  const created: Banner = {
    ...input,
    id: input.id || `banner-${crypto.randomUUID().slice(0, 8)}`,
  };
  await col.doc(created.id).set(created);
  return created;
}

export async function deleteBanner(id: string): Promise<boolean> {
  if (!isFirebaseConfigured()) {
    const db = ensureDbFile();
    const idx = db.banners.findIndex((b) => b.id === id);
    if (idx === -1) return false;
    db.banners.splice(idx, 1);
    writeDb(db);
    return true;
  }
  await ensureFirestoreSeeded();
  const ref = getFirestoreDb().collection(COLLECTIONS.banners).doc(id);
  const snap = await ref.get();
  if (!snap.exists) return false;
  await ref.delete();
  return true;
}

export async function getProducts(params: ProductQueryParams = {}): Promise<Product[]> {
  if (!isFirebaseConfigured()) {
    return filterAndSortProducts(ensureDbFile().products, params);
  }
  const items = await fetchCollection<Product>(COLLECTIONS.products);
  return filterAndSortProducts(items, params);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!isFirebaseConfigured()) {
    return ensureDbFile().products.find((p) => p.slug === slug) ?? null;
  }
  await ensureFirestoreSeeded();
  const snap = await getFirestoreDb()
    .collection(COLLECTIONS.products)
    .where('slug', '==', slug)
    .limit(1)
    .get();
  return snap.empty ? null : (snap.docs[0].data() as Product);
}

export async function getProductById(id: string): Promise<Product | null> {
  if (!isFirebaseConfigured()) {
    return ensureDbFile().products.find((p) => p.id === id) ?? null;
  }
  await ensureFirestoreSeeded();
  const snap = await getFirestoreDb().collection(COLLECTIONS.products).doc(id).get();
  return snap.exists ? (snap.data() as Product) : null;
}

export async function createProduct(
  input: Omit<Product, 'id' | 'slug' | 'categoryName' | 'createdAt' | 'updatedAt' | 'isDemo'> & {
    slug?: string;
    isDemo?: boolean;
  }
): Promise<Product> {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  const category = categories.find((c) => c.slug === input.categorySlug);
  const uniqueSlug = generateUniqueSlug(
    input.slug || input.name,
    new Set(products.map((p) => p.slug))
  );
  const timestamp = new Date().toISOString();
  const product: Product = {
    ...input,
    id: `prod-${crypto.randomUUID().slice(0, 8)}`,
    slug: uniqueSlug,
    categoryName: category?.name ?? input.categorySlug,
    isDemo: input.isDemo ?? false,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  if (!isFirebaseConfigured()) {
    const db = ensureDbFile();
    db.products.unshift(product);
    writeDb(db);
    return product;
  }

  await ensureFirestoreSeeded();
  await getFirestoreDb().collection(COLLECTIONS.products).doc(product.id).set(product);
  return product;
}

export async function updateProduct(
  id: string,
  updates: Partial<Omit<Product, 'id' | 'createdAt'>>
): Promise<Product | null> {
  if (!isFirebaseConfigured()) {
    const db = ensureDbFile();
    const idx = db.products.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    const existing = db.products[idx];
    const categorySlug = updates.categorySlug ?? existing.categorySlug;
    const category = db.categories.find((c) => c.slug === categorySlug);
    const next: Product = {
      ...existing,
      ...updates,
      categorySlug,
      categoryName: category?.name ?? existing.categoryName,
      updatedAt: new Date().toISOString(),
    };
    db.products[idx] = next;
    writeDb(db);
    return next;
  }

  await ensureFirestoreSeeded();
  const ref = getFirestoreDb().collection(COLLECTIONS.products).doc(id);
  const snap = await ref.get();
  if (!snap.exists) return null;
  const existing = snap.data() as Product;
  const categorySlug = updates.categorySlug ?? existing.categorySlug;
  const categories = await getCategories();
  const category = categories.find((c) => c.slug === categorySlug);
  const next: Product = {
    ...existing,
    ...updates,
    categorySlug,
    categoryName: category?.name ?? existing.categoryName,
    updatedAt: new Date().toISOString(),
  };
  await ref.set(next);
  return next;
}

export async function deleteProduct(id: string): Promise<boolean> {
  if (!isFirebaseConfigured()) {
    const db = ensureDbFile();
    const idx = db.products.findIndex((p) => p.id === id);
    if (idx === -1) return false;
    db.products.splice(idx, 1);
    writeDb(db);
    return true;
  }
  await ensureFirestoreSeeded();
  const ref = getFirestoreDb().collection(COLLECTIONS.products).doc(id);
  const snap = await ref.get();
  if (!snap.exists) return false;
  await ref.delete();
  return true;
}

export async function getAllFilterOptions(): Promise<{ sizes: string[]; colors: string[] }> {
  const products = await getProducts();
  return extractFilterOptions(products);
}

export async function getOrders(): Promise<Order[]> {
  if (!isFirebaseConfigured()) {
    return [...ensureDbFile().orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const items = await fetchCollection<Order>(COLLECTIONS.orders);
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getOrderByNumber(orderNumber: string): Promise<Order | null> {
  if (!isFirebaseConfigured()) {
    return (
      ensureDbFile().orders.find(
        (o) => o.orderNumber.toLowerCase() === orderNumber.toLowerCase()
      ) ?? null
    );
  }
  await ensureFirestoreSeeded();
  const normalized = orderNumber.trim().toUpperCase();
  const snap = await getFirestoreDb()
    .collection(COLLECTIONS.orders)
    .where('orderNumber', '==', normalized)
    .limit(1)
    .get();
  return snap.empty ? null : (snap.docs[0].data() as Order);
}

export async function getOrdersByCustomer(email: string, customerId?: string): Promise<Order[]> {
  const lower = email.toLowerCase();
  const orders = await getOrders();
  return orders.filter(
    (o) =>
      o.customerEmail.toLowerCase() === lower ||
      (customerId && o.customerId === customerId)
  );
}

export async function createOrder(
  orderInput: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt'>
): Promise<Order> {
  if (!isFirebaseConfigured()) {
    const db = ensureDbFile();
    const timestamp = new Date().toISOString();
    const orderNumber = `NTP-${new Date().getFullYear()}-${String(db.orders.length + 1001)}`;
    const order: Order = {
      ...orderInput,
      id: `ord-${crypto.randomUUID().slice(0, 8)}`,
      orderNumber,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    db.orders.unshift(order);

    for (const item of order.items) {
      const pIdx = db.products.findIndex((p) => p.id === item.productId);
      if (pIdx !== -1) {
        db.products[pIdx].stockQuantity = Math.max(
          0,
          db.products[pIdx].stockQuantity - item.quantity
        );
        db.products[pIdx].updatedAt = timestamp;
      }
    }

    writeDb(db);
    return order;
  }

  await ensureFirestoreSeeded();
  const db = getFirestoreDb();
  const counterRef = db.collection(COLLECTIONS.counters).doc('orders');

  return db.runTransaction(async (tx) => {
    const timestamp = new Date().toISOString();
    const counterSnap = await tx.get(counterRef);
    const productRefs = orderInput.items.map((item) =>
      db.collection(COLLECTIONS.products).doc(item.productId)
    );
    const productSnaps = await Promise.all(productRefs.map((ref) => tx.get(ref)));

    const currentSeq = counterSnap.exists ? Number(counterSnap.data()?.seq || 0) : 0;
    const nextSeq = currentSeq + 1;
    const orderNumber = `NTP-${new Date().getFullYear()}-${String(1000 + nextSeq)}`;
    const orderId = `ord-${crypto.randomUUID().slice(0, 8)}`;

    const order: Order = {
      ...orderInput,
      id: orderId,
      orderNumber,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    // Perform all writes after reads
    tx.set(counterRef, { seq: nextSeq });
    productSnaps.forEach((snap, idx) => {
      if (snap.exists) {
        const currentStock = Number((snap.data() as Product).stockQuantity || 0);
        const requestedQty = orderInput.items[idx].quantity;
        tx.update(snap.ref, {
          stockQuantity: Math.max(0, currentStock - requestedQty),
          updatedAt: timestamp,
        });
      }
    });
    tx.set(db.collection(COLLECTIONS.orders).doc(orderId), order);

    return order;
  });
}

export async function updateOrder(
  id: string,
  updates: Partial<
    Pick<
      Order,
      'orderStatus' | 'paymentStatus' | 'trackingNumber' | 'razorpayPaymentId' | 'razorpayOrderId'
    >
  >
): Promise<Order | null> {
  if (!isFirebaseConfigured()) {
    const db = ensureDbFile();
    const idx = db.orders.findIndex((o) => o.id === id);
    if (idx === -1) return null;
    db.orders[idx] = {
      ...db.orders[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    writeDb(db);
    return db.orders[idx];
  }

  await ensureFirestoreSeeded();
  const ref = getFirestoreDb().collection(COLLECTIONS.orders).doc(id);
  const snap = await ref.get();
  if (!snap.exists) return null;
  const next: Order = {
    ...(snap.data() as Order),
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  await ref.set(next);
  return next;
}

export async function getCustomers(): Promise<CustomerRecord[]> {
  if (!isFirebaseConfigured()) {
    return [...ensureDbFile().customers].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const items = await fetchCollection<CustomerRecord>(COLLECTIONS.customers);
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function findCustomerByEmail(email: string): Promise<CustomerRecord | null> {
  const lower = email.toLowerCase().trim();
  if (!isFirebaseConfigured()) {
    return ensureDbFile().customers.find((c) => c.email.toLowerCase() === lower) ?? null;
  }
  await ensureFirestoreSeeded();
  const snap = await getFirestoreDb()
    .collection(COLLECTIONS.customers)
    .where('email', '==', lower)
    .limit(1)
    .get();
  return snap.empty ? null : (snap.docs[0].data() as CustomerRecord);
}

export async function createCustomer(input: {
  fullName: string;
  email: string;
  phone: string;
  passwordHash: string;
}): Promise<CustomerRecord> {
  const record: CustomerRecord = {
    id: `cust-${crypto.randomUUID().slice(0, 8)}`,
    fullName: input.fullName.trim(),
    email: input.email.toLowerCase().trim(),
    phone: input.phone.trim(),
    role: 'customer',
    passwordHash: input.passwordHash,
    createdAt: new Date().toISOString(),
  };

  if (!isFirebaseConfigured()) {
    const db = ensureDbFile();
    db.customers.push(record);
    writeDb(db);
    return record;
  }

  await ensureFirestoreSeeded();
  await getFirestoreDb().collection(COLLECTIONS.customers).doc(record.id).set(record);
  return record;
}

export async function addNewsletterSubscriber(email: string): Promise<NewsletterSubscriber> {
  const lower = email.toLowerCase().trim();

  if (!isFirebaseConfigured()) {
    const db = ensureDbFile();
    const existing = db.newsletter.find((n) => n.email === lower);
    if (existing) return existing;
    const sub: NewsletterSubscriber = {
      id: `sub-${crypto.randomUUID().slice(0, 8)}`,
      email: lower,
      createdAt: new Date().toISOString(),
    };
    db.newsletter.push(sub);
    writeDb(db);
    return sub;
  }

  await ensureFirestoreSeeded();
  const col = getFirestoreDb().collection(COLLECTIONS.newsletter);
  const existing = await col.where('email', '==', lower).limit(1).get();
  if (!existing.empty) return existing.docs[0].data() as NewsletterSubscriber;

  const sub: NewsletterSubscriber = {
    id: `sub-${crypto.randomUUID().slice(0, 8)}`,
    email: lower,
    createdAt: new Date().toISOString(),
  };
  await col.doc(sub.id).set(sub);
  return sub;
}

export async function getNewsletterSubscribers(): Promise<NewsletterSubscriber[]> {
  if (!isFirebaseConfigured()) {
    return ensureDbFile().newsletter;
  }
  return fetchCollection<NewsletterSubscriber>(COLLECTIONS.newsletter);
}

export async function addContactMessage(
  input: Omit<ContactMessage, 'id' | 'createdAt'>
): Promise<ContactMessage> {
  const msg: ContactMessage = {
    ...input,
    id: `msg-${crypto.randomUUID().slice(0, 8)}`,
    createdAt: new Date().toISOString(),
  };

  if (!isFirebaseConfigured()) {
    const db = ensureDbFile();
    db.contacts.unshift(msg);
    writeDb(db);
    return msg;
  }

  await ensureFirestoreSeeded();
  await getFirestoreDb().collection(COLLECTIONS.contacts).doc(msg.id).set(msg);
  return msg;
}

export async function getContactMessages(): Promise<ContactMessage[]> {
  if (!isFirebaseConfigured()) {
    return ensureDbFile().contacts;
  }
  const items = await fetchCollection<ContactMessage>(COLLECTIONS.contacts);
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
