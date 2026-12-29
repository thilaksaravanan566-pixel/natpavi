export type UserRole = 'customer' | 'admin';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  displayOrder: number;
  isFeatured: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  priceInr: number;
  discountPriceInr: number | null;
  categorySlug: string;
  categoryName: string;
  images: string[];
  sizes: string[];
  colors: string[];
  fabricDetails: string;
  stockQuantity: number;
  sku: string;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string;
  placement: 'hero' | 'promo_primary' | 'promo_secondary' | 'announcement';
  isActive: boolean;
  displayOrder: number;
}

export interface StoreSettings {
  brandName: string;
  tagline: string;
  announcementText: string;
  whatsappNumber: string;
  contactEmail: string;
  contactPhone: string;
  boutiqueAddress: string;
  storeHours: string;
  mapsEmbedUrl: string;
  mapsDirectionsUrl: string;
  instagramHandle: string;
  codEnabled: boolean;
  razorpayPaymentLink?: string;
  freeShippingThresholdInr: number;
  flatShippingFeeInr: number;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  imageUrl: string;
  unitPriceInr: number;
  originalPriceInr: number;
  size: string;
  color: string;
  quantity: number;
  sku: string;
  maxStock: number;
}

export interface ShippingAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  slug: string;
  imageUrl: string;
  sku: string;
  size: string;
  color: string;
  quantity: number;
  unitPriceInr: number;
}

export type PaymentMethod = 'razorpay' | 'cod';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'cod_pending';
export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: ShippingAddress;
  items: OrderItem[];
  subtotalInr: number;
  shippingInr: number;
  totalInr: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  trackingNumber?: string;
  notes?: string;
  isDemoOrder?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  passwordHash?: string;
  createdAt: string;
}

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: UserRole;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface StoreDatabase {
  categories: Category[];
  products: Product[];
  banners: Banner[];
  settings: StoreSettings;
  orders: Order[];
  customers: CustomerRecord[];
  newsletter: NewsletterSubscriber[];
  contacts: ContactMessage[];
}

export interface ProductQueryParams {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  size?: string;
  color?: string;
  sort?: 'featured' | 'newest' | 'price_asc' | 'price_desc' | 'discount';
  newArrival?: boolean;
  bestSeller?: boolean;
  featured?: boolean;
}
