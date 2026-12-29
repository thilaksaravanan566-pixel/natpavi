import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { SEED_PRODUCTS } from '@/lib/seed-data';
import { getEffectivePrice } from '@/lib/format';
import { ProductDetailClient } from '@/components/ProductDetailClient';
import { ProductCard } from '@/components/ProductCard';

export function generateStaticParams() {
  return SEED_PRODUCTS.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = SEED_PRODUCTS.find((p) => p.slug === slug);
  if (!product) return { title: 'Product Not Found' };
  return {
    title: product.name,
    description: product.description.slice(0, 155),
    openGraph: {
      title: `${product.name} | NATPAVI BOUTIQUE`,
      description: product.description.slice(0, 155),
      images: product.images[0] ? [{ url: product.images[0] }] : [],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = SEED_PRODUCTS.find((p) => p.slug === slug);
  if (!product) notFound();

  const related = SEED_PRODUCTS.filter(
    (p) => p.categorySlug === product.categorySlug && p.id !== product.id
  ).slice(0, 4);

  const fallbackRelated =
    related.length >= 4
      ? related
      : [
          ...related,
          ...SEED_PRODUCTS.filter(
            (p) => p.id !== product.id && !related.some((r) => r.id === p.id)
          ).slice(0, 4 - related.length),
        ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    sku: product.sku,
    image: product.images,
    brand: {
      '@type': 'Brand',
      name: 'NATPAVI BOUTIQUE',
    },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: getEffectivePrice(product.priceInr, product.discountPriceInr),
      availability:
        product.stockQuantity > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <div className="bg-ivory min-h-screen py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-ink/60">
          <Link href="/" className="hover:text-emerald-brand">Home</Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-emerald-brand">Shop</Link>
          <span>/</span>
          <Link
            href={`/shop?category=${encodeURIComponent(product.categorySlug)}`}
            className="hover:text-emerald-brand"
          >
            {product.categoryName}
          </Link>
          <span>/</span>
          <span className="text-emerald-deep truncate max-w-[200px]">{product.name}</span>
        </nav>

        <ProductDetailClient product={product} />

        {fallbackRelated.length > 0 && (
          <section className="mt-24 border-t border-gold/25 pt-16">
            <div className="mb-10 flex items-end justify-between">
              <div>
                <p className="editorial-eyebrow">You May Also Love</p>
                <h2 className="mt-1 font-serif text-3xl sm:text-4xl font-medium text-emerald-deep">
                  Complete the Look
                </h2>
              </div>
              <Link
                href="/shop"
                className="text-xs uppercase tracking-editorial text-emerald-brand hover:text-gold-muted"
              >
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
              {fallbackRelated.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
