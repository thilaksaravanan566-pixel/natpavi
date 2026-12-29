import type { MetadataRoute } from 'next';
import { SEED_CATEGORIES, SEED_PRODUCTS } from '@/lib/seed-data';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://natpavi.in';
  const staticRoutes = [
    '',
    '/shop/',
    '/about/',
    '/contact/',
    '/visit-store/',
    '/track-order/',
    '/wishlist/',
    '/cart/',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : 0.8,
  }));

  const categories = SEED_CATEGORIES.map((cat) => ({
    url: `${baseUrl}/shop/?category=${encodeURIComponent(cat.slug)}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  const products = SEED_PRODUCTS.map((product) => ({
    url: `${baseUrl}/products/${encodeURIComponent(product.slug)}/`,
    lastModified: new Date(product.updatedAt),
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }));

  return [...staticRoutes, ...categories, ...products];
}
