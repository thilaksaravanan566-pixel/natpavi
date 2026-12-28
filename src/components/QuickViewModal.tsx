'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { X, ShoppingBag, Heart, MessageCircle } from 'lucide-react';
import { useStore } from './StoreProvider';
import {
  buildWhatsAppUrl,
  cn,
  COLOR_SWATCH_MAP,
  formatInr,
  getDiscountPercent,
  getEffectivePrice,
} from '@/lib/format';

export function QuickViewModal() {
  const {
    quickViewProduct: product,
    setQuickViewProduct,
    addToCart,
    toggleWishlist,
    isWishlisted,
    settings,
  } = useStore();

  const [size, setSize] = useState('');
  const [color, setColor] = useState('');

  useEffect(() => {
    if (product) {
      setSize(product.sizes[0] || 'Free Size');
      setColor(product.colors[0] || 'Emerald');
    }
  }, [product]);

  if (!product) return null;

  const effectivePrice = getEffectivePrice(product.priceInr, product.discountPriceInr);
  const discountPct = getDiscountPercent(product.priceInr, product.discountPriceInr);
  const wished = isWishlisted(product.id);
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello NATPAVI BOUTIQUE, I would like to enquire about "${product.name}" (SKU: ${product.sku}), size ${size}, colour ${color}.`
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-emerald-deep/70 backdrop-blur-xs"
        onClick={() => setQuickViewProduct(null)}
      />
      <div className="relative z-10 grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-sm border border-gold/40 bg-ivory shadow-2xl md:grid-cols-2 max-h-[90vh]">
        <button
          type="button"
          aria-label="Close quick view"
          onClick={() => setQuickViewProduct(null)}
          className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-ivory/90 text-emerald-deep hover:bg-emerald-deep hover:text-gold transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative aspect-[3/4] md:aspect-auto md:min-h-[460px] bg-cream">
          <Image
            src={product.images[0] || '/images/editorial/cat-sarees.jpg'}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, 400px"
            className="object-cover object-top"
          />
        </div>

        <div className="flex flex-col justify-between overflow-y-auto p-6 sm:p-8">
          <div className="space-y-4">
            <div>
              <p className="editorial-eyebrow">{product.categoryName}</p>
              <h2 className="mt-1 font-serif text-3xl font-medium text-emerald-deep leading-tight">
                {product.name}
              </h2>
              <p className="mt-1 text-[11px] text-ink/50">SKU: {product.sku}</p>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="text-xl font-medium text-emerald-deep">
                {formatInr(effectivePrice)}
              </span>
              {discountPct > 0 && (
                <>
                  <span className="text-sm text-ink/45 line-through">
                    {formatInr(product.priceInr)}
                  </span>
                  <span className="rounded-sm bg-gold/25 px-2 py-0.5 text-[10px] font-medium uppercase text-emerald-deep">
                    Save {discountPct}%
                  </span>
                </>
              )}
            </div>

            <p className="text-sm leading-relaxed text-ink/75">
              {product.description}
            </p>

            {/* Colors */}
            <div>
              <p className="text-xs uppercase tracking-editorial text-ink/60 mb-2">
                Colour: <span className="text-emerald-deep font-medium">{color}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={cn(
                      'inline-flex items-center gap-2 rounded-sm border px-3 py-1.5 text-xs transition-colors',
                      color === c
                        ? 'border-emerald-brand bg-emerald-soft text-emerald-deep'
                        : 'border-emerald-brand/15 bg-white text-ink/75 hover:border-gold'
                    )}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-ink/20"
                      style={{ backgroundColor: COLOR_SWATCH_MAP[c] || '#064E3B' }}
                    />
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Sizes */}
            <div>
              <p className="text-xs uppercase tracking-editorial text-ink/60 mb-2">
                Size: <span className="text-emerald-deep font-medium">{size}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    className={cn(
                      'min-w-[44px] rounded-sm border px-3 py-1.5 text-xs transition-colors',
                      size === s
                        ? 'border-emerald-brand bg-emerald-brand text-ivory'
                        : 'border-emerald-brand/20 bg-white text-ink/80 hover:border-gold'
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-2.5 pt-4 border-t border-gold/20">
            <div className="flex gap-2">
              <button
                type="button"
                disabled={product.stockQuantity <= 0}
                onClick={() => {
                  addToCart(product, size, color, 1);
                  setQuickViewProduct(null);
                }}
                className="btn-luxury-emerald flex-1"
              >
                <ShoppingBag className="h-4 w-4" />
                {product.stockQuantity > 0 ? 'Add to Bag' : 'Out of Stock'}
              </button>
              <button
                type="button"
                aria-label="Toggle wishlist"
                onClick={() => toggleWishlist(product.id, product.name)}
                className={cn(
                  'rounded-sm border px-4 transition-colors',
                  wished
                    ? 'border-gold bg-emerald-deep text-gold'
                    : 'border-emerald-brand/25 text-emerald-deep hover:border-gold'
                )}
              >
                <Heart className={cn('h-4 w-4', wished && 'fill-gold')} />
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1 text-xs">
              <Link
                href={`/products/${product.slug}`}
                onClick={() => setQuickViewProduct(null)}
                className="text-emerald-brand underline underline-offset-4 hover:text-gold-muted"
              >
                View Full Details →
              </Link>
              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-emerald-brand hover:text-gold-muted"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Ask on WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
