import { z } from 'zod';

export const productSchema = z.object({
  name: z.string().min(2).max(160),
  slug: z.string().min(2).max(160).optional(),
  description: z.string().min(5).max(2500),
  priceInr: z.coerce.number().int().min(1).max(10_000_000),
  discountPriceInr: z
    .union([z.coerce.number().int().min(0).max(10_000_000), z.null(), z.literal('')])
    .transform((v) => (v === '' || v === 0 ? null : v)),
  categorySlug: z.string().min(1),
  images: z.array(z.string().min(1)).min(1),
  sizes: z.array(z.string().min(1)).min(1),
  colors: z.array(z.string().min(1)).min(1),
  fabricDetails: z.string().min(2).max(800),
  stockQuantity: z.coerce.number().int().min(0).max(100_000),
  sku: z.string().min(2).max(60),
  isFeatured: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
});

export const categorySchema = z.object({
  name: z.string().min(2).max(80),
  slug: z.string().min(2).max(80).optional(),
  description: z.string().max(400).default(''),
  imageUrl: z.string().min(1).default('/images/editorial/cat-sarees.jpg'),
  displayOrder: z.coerce.number().int().min(0).max(999).default(100),
  isFeatured: z.boolean().default(false),
});

export const bannerSchema = z.object({
  title: z.string().min(2).max(160),
  subtitle: z.string().max(400).default(''),
  ctaLabel: z.string().min(1).max(50).default('Shop Now'),
  ctaHref: z.string().min(1).max(240).default('/shop'),
  imageUrl: z.string().min(1),
  placement: z.enum(['hero', 'promo_primary', 'promo_secondary', 'announcement']),
  isActive: z.boolean().default(true),
  displayOrder: z.coerce.number().int().min(0).max(99).default(0),
});

export const settingsSchema = z.object({
  brandName: z.string().min(2).max(100),
  tagline: z.string().min(2).max(160),
  announcementText: z.string().max(240),
  whatsappNumber: z.string().max(24),
  contactEmail: z.string().email(),
  contactPhone: z.string().max(100),
  boutiqueAddress: z.string().max(400),
  storeHours: z.string().max(240),
  mapsEmbedUrl: z.string().max(800),
  mapsDirectionsUrl: z.string().max(800),
  instagramHandle: z.string().max(80),
  codEnabled: z.boolean(),
  freeShippingThresholdInr: z.coerce.number().int().min(0).max(1_000_000),
  flatShippingFeeInr: z.coerce.number().int().min(0).max(50_000),
});

export const checkoutSchema = z.object({
  customerName: z.string().min(2).max(120),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(8).max(20),
  shippingAddress: z.object({
    line1: z.string().min(4).max(200),
    line2: z.string().max(200).optional().default(''),
    city: z.string().min(2).max(80),
    state: z.string().min(2).max(80),
    pincode: z.string().regex(/^\d{6}$/, 'Enter a valid 6-digit Indian PIN code'),
    country: z.string().default('India'),
  }),
  paymentMethod: z.enum(['razorpay', 'cod']),
  notes: z.string().max(500).optional().default(''),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        size: z.string().min(1),
        color: z.string().min(1),
        quantity: z.coerce.number().int().min(1).max(25),
      })
    )
    .min(1),
});

export const orderStatusUpdateSchema = z.object({
  orderStatus: z.enum(['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled']),
  paymentStatus: z.enum(['pending', 'paid', 'failed', 'cod_pending']).optional(),
  trackingNumber: z.string().max(120).optional(),
});

export const registerSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().min(8).max(20),
  password: z.string().min(8).max(120),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const newsletterSchema = z.object({
  email: z.string().email(),
});

export const contactSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().max(24).optional().default(''),
  subject: z.string().max(160).optional().default('Boutique Enquiry'),
  message: z.string().min(10).max(2000),
});
