'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import { Product } from '@/types';
import { useStore } from './StoreProvider';
import { cn, formatInr, getDiscountPercent, getEffectivePrice } from '@/lib/format';

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isWishlisted, setQuickViewProduct } = useStore();
  const effectivePrice = getEffectivePrice(product.priceInr, product.discountPriceInr);
  const discountPct = getDiscountPercent(product.priceInr, product.discountPriceInr);
  const wished = isWishlisted(product.id);

  return (
    <article className="group flex flex-col">
      {/* Image Frame */}
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-cream border border-gold/20">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <Image
            src={product.images[0] || '/images/editorial/cat-sarees.jpg'}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
        </Link>

        {/* Top-left Badges */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col gap-1.5">
          {discountPct > 0 && (
            <span className="rounded-sm bg-emerald-deep/92 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-gold-champagne border border-gold/30">
              {discountPct}% Off
            </span>
          )}
          {product.isNewArrival && (
            <span className="rounded-sm bg-gold px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-deep">
              New
            </span>
          )}
          {product.isDemo && (
            <span className="rounded-sm bg-ivory/90 px-2 py-0.5 text-[9px] font-medium uppercase tracking-wider text-emerald-deep border border-emerald-brand/15">
              Demo
            </span>
          )}
        </div>

        {/* Wishlist Icon */}
        <button
          type="button"
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          onClick={() => toggleWishlist(product.id, product.name)}
          className={cn(
            'absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300',
            wished
              ? 'border-gold bg-emerald-deep text-gold'
              : 'border-ivory/70 bg-ivory/85 text-emerald-deep hover:border-gold hover:bg-emerald-deep hover:text-gold'
          )}
        >
          <Heart className={cn('h-4 w-4', wished && 'fill-gold')} />
        </button>

        {/* Hover Actions Bar */}
        <div className="absolute inset-x-2.5 bottom-2.5 flex gap-2 opacity-100 sm:translate-y-2 sm:opacity-0 transition-all duration-300 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
          <button
            type="button"
            onClick={() =>
              addToCart(
                product,
                product.sizes[0] || 'Free Size',
                product.colors[0] || 'Emerald',
                1
              )
            }
            disabled={product.stockQuantity <= 0}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-sm bg-emerald-deep/95 py-2.5 text-[10px] font-medium uppercase tracking-editorial text-ivory border border-gold/40 hover:bg-gold hover:text-emerald-deep transition-colors disabled:opacity-50"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {product.stockQuantity > 0 ? 'Add to Bag' : 'Sold Out'}
          </button>
          <button
            type="button"
            aria-label={`Quick view ${product.name}`}
            onClick={() => setQuickViewProduct(product)}
            className="flex items-center justify-center rounded-sm bg-ivory/95 px-3 text-emerald-deep border border-gold/40 hover:bg-emerald-deep hover:text-gold transition-colors"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Details */}
      <div className="pt-3.5 space-y-1">
        <p className="text-[10px] uppercase tracking-editorial text-gold-muted">
          {product.categoryName}
        </p>
        <Link
          href={`/products/${product.slug}`}
          className="block font-serif text-lg font-medium leading-snug text-emerald-deep hover:text-gold-muted transition-colors line-clamp-1"
        >
          {product.name}
        </Link>
        <div className="flex items-baseline gap-2.5 pt-0.5">
          <span className="text-sm font-medium text-ink">
            {formatInr(effectivePrice)}
          </span>
          {discountPct > 0 && (
            <span className="text-xs text-ink/45 line-through">
              {formatInr(product.priceInr)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
