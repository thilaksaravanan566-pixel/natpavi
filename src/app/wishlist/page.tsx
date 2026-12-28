'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useStore } from '@/components/StoreProvider';
import { ProductCard } from '@/components/ProductCard';
import { Product } from '@/types';

export default function WishlistPage() {
  const { wishlistIds } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((data) => {
        setProducts(data.products || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="bg-ivory min-h-screen py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-gold/25 pb-6 mb-10">
          <p className="editorial-eyebrow">Saved Treasures</p>
          <h1 className="mt-1 font-serif text-4xl sm:text-5xl font-medium text-emerald-deep">
            Your Wishlist ({savedProducts.length})
          </h1>
        </div>

        {loading ? (
          <p className="text-sm text-ink/60 py-10">Loading saved pieces...</p>
        ) : savedProducts.length === 0 ? (
          <div className="luxury-card p-16 text-center">
            <Heart className="mx-auto h-12 w-12 text-gold/75 mb-4" />
            <h2 className="font-serif text-3xl text-emerald-deep">
              No favourites saved yet
            </h2>
            <p className="mt-2 text-sm text-ink/65">
              Tap the heart icon on any saree, kurti, salwar suit, or co-ord set to curate your personal wishlist.
            </p>
            <Link href="/shop" className="btn-luxury-emerald mt-8">
              Explore Collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {savedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
