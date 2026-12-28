import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getAllFilterOptions, getCategories, getProducts } from '@/lib/store';
import { ShopCatalog } from '@/components/ShopCatalog';

export const metadata: Metadata = {
  title: 'Shop All Collections',
  description:
    'Browse luxury Kanjeevaram sarees, embroidered kurtis, salwar suits, tops, co-ord sets, and accessories at NATPAVI BOUTIQUE.',
};

export const dynamic = 'force-dynamic';

export default async function ShopPage() {
  const [products, categories, { sizes, colors }] = await Promise.all([
    getProducts(),
    getCategories(),
    getAllFilterOptions(),
  ]);

  return (
    <div className="bg-ivory min-h-screen">
      <section className="bg-emerald-deep py-14 text-center text-ivory border-b border-gold/25">
        <div className="mx-auto max-w-3xl px-4 space-y-4">
          <h1 className="font-sans text-2xl sm:text-3xl font-semibold tracking-wide text-gold-champagne">
            Elegance in Every Thread
          </h1>
          <p className="text-sm sm:text-base text-ivory/90">
            Discover beautiful styles, timeless sarees and elegant outfits made for every occasion.
          </p>
          <p className="pt-1 text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-gold">
            STYLE &bull; GRACE &bull; ELEGANCE
          </p>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-ink/60">
            Loading collection...
          </div>
        }
      >
        <ShopCatalog
          initialProducts={products}
          categories={categories}
          availableSizes={sizes}
          availableColors={colors}
        />
      </Suspense>
    </div>
  );
}
