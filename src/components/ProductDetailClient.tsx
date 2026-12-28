'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { Product } from '@/types';
import { useStore } from './StoreProvider';
import {
  buildWhatsAppUrl,
  cn,
  COLOR_SWATCH_MAP,
  formatInr,
  getDiscountPercent,
  getEffectivePrice,
} from '@/lib/format';

export function ProductDetailClient({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isWishlisted, settings } = useStore();
  const [selectedImage, setSelectedImage] = useState(0);
  const [size, setSize] = useState(product.sizes[0] || 'Free Size');
  const [color, setColor] = useState(product.colors[0] || 'Emerald');
  const [qty, setQty] = useState(1);

  const effectivePrice = getEffectivePrice(product.priceInr, product.discountPriceInr);
  const discountPct = getDiscountPercent(product.priceInr, product.discountPriceInr);
  const wished = isWishlisted(product.id);

  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello NATPAVI BOUTIQUE, I would like to enquire / order:\n• ${product.name}\n• SKU: ${product.sku}\n• Size: ${size}\n• Colour: ${color}\n• Qty: ${qty}\n• Price: ${formatInr(effectivePrice * qty)}`
  );

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
      {/* Gallery */}
      <div className="lg:col-span-7 space-y-4">
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm border border-gold/25 bg-cream">
          <Image
            src={product.images[selectedImage] || product.images[0]}
            alt={product.name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 58vw"
            className="object-cover object-top"
          />
          {product.isDemo && (
            <span className="absolute left-4 top-4 rounded-sm bg-ivory/92 px-3 py-1 text-[10px] font-medium uppercase tracking-editorial text-emerald-deep border border-emerald-brand/15">
              Demo Catalog Item
            </span>
          )}
        </div>
        {product.images.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {product.images.map((img, idx) => (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => setSelectedImage(idx)}
                className={cn(
                  'relative h-24 w-20 shrink-0 overflow-hidden rounded-sm border transition-all',
                  selectedImage === idx
                    ? 'border-gold ring-2 ring-gold/40'
                    : 'border-emerald-brand/15 opacity-75 hover:opacity-100'
                )}
              >
                <Image
                  src={img}
                  alt={`${product.name} view ${idx + 1}`}
                  fill
                  sizes="80px"
                  className="object-cover object-top"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Info Panel */}
      <div className="lg:col-span-5">
        <div className="sticky top-32 space-y-6">
          <div className="space-y-2 border-b border-gold/20 pb-5">
            <Link
              href={`/shop?category=${encodeURIComponent(product.categorySlug)}`}
              className="editorial-eyebrow hover:text-emerald-brand"
            >
              {product.categoryName}
            </Link>
            <h1 className="font-serif text-4xl sm:text-5xl font-medium text-emerald-deep leading-tight">
              {product.name}
            </h1>
            <p className="text-xs text-ink/50">SKU: {product.sku}</p>

            <div className="flex items-baseline gap-3 pt-2">
              <span className="text-2xl font-medium text-emerald-deep">
                {formatInr(effectivePrice)}
              </span>
              {discountPct > 0 && (
                <>
                  <span className="text-base text-ink/45 line-through">
                    {formatInr(product.priceInr)}
                  </span>
                  <span className="rounded-sm bg-gold/25 px-2.5 py-0.5 text-[11px] font-medium uppercase text-emerald-deep">
                    Save {discountPct}%
                  </span>
                </>
              )}
            </div>
            <p className="text-[11px] text-ink/55">Inclusive of all taxes • Free shipping above {formatInr(settings.freeShippingThresholdInr)}</p>
          </div>

          <p className="text-sm leading-relaxed text-ink/80">{product.description}</p>

          {/* Colour */}
          <div>
            <p className="text-xs uppercase tracking-editorial text-ink/60 mb-2.5">
              Colour: <span className="font-medium text-emerald-deep">{color}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {product.colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-sm border px-3.5 py-2 text-xs transition-colors',
                    color === c
                      ? 'border-emerald-brand bg-emerald-soft text-emerald-deep font-medium'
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

          {/* Size */}
          <div>
            <p className="text-xs uppercase tracking-editorial text-ink/60 mb-2.5">
              Size: <span className="font-medium text-emerald-deep">{size}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  className={cn(
                    'min-w-[48px] rounded-sm border px-3.5 py-2 text-xs transition-colors',
                    size === s
                      ? 'border-emerald-brand bg-emerald-brand text-ivory font-medium'
                      : 'border-emerald-brand/20 bg-white text-ink/80 hover:border-gold'
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity & Stock */}
          <div className="flex items-center gap-5">
            <div className="inline-flex items-center rounded-sm border border-emerald-brand/25 bg-white">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-3 text-emerald-deep hover:bg-cream"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="px-4 text-sm font-medium">{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(Math.max(1, product.stockQuantity), q + 1))}
                className="p-3 text-emerald-deep hover:bg-cream"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <span
              className={cn(
                'text-xs font-medium',
                product.stockQuantity > 5
                  ? 'text-emerald-brand'
                  : product.stockQuantity > 0
                  ? 'text-gold-muted'
                  : 'text-red-700'
              )}
            >
              {product.stockQuantity > 5
                ? `In stock (${product.stockQuantity} available)`
                : product.stockQuantity > 0
                ? `Only ${product.stockQuantity} left in stock`
                : 'Currently sold out'}
            </span>
          </div>

          {/* Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex gap-3">
              <button
                type="button"
                disabled={product.stockQuantity <= 0}
                onClick={() => addToCart(product, size, color, qty)}
                className="btn-luxury-emerald flex-1 py-4"
              >
                <ShoppingBag className="h-4 w-4" />
                {product.stockQuantity > 0 ? 'Add to Shopping Bag' : 'Out of Stock'}
              </button>
              <button
                type="button"
                aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
                onClick={() => toggleWishlist(product.id, product.name)}
                className={cn(
                  'rounded-sm border px-4 transition-colors',
                  wished
                    ? 'border-gold bg-emerald-deep text-gold'
                    : 'border-emerald-brand/25 text-emerald-deep hover:border-gold'
                )}
              >
                <Heart className={cn('h-5 w-5', wished && 'fill-gold')} />
              </button>
            </div>

            {waUrl ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-luxury-outline w-full py-3.5"
              >
                <MessageCircle className="h-4 w-4" />
                Enquire or Order on WhatsApp
              </a>
            ) : (
              <Link href="/contact" className="btn-luxury-outline w-full py-3.5">
                <MessageCircle className="h-4 w-4" />
                Ask Boutique Stylist About Size
              </Link>
            )}
          </div>

          {/* Fabric & Care */}
          <div className="rounded-sm border border-gold/25 bg-cream p-5 space-y-3">
            <h2 className="font-serif text-xl font-medium text-emerald-deep">
              Fabric &amp; Craftsmanship
            </h2>
            <p className="text-xs leading-relaxed text-ink/75">
              {product.fabricDetails}
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gold/20 text-[11px] text-emerald-deep">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-gold-muted" />
                Insured Pan-India Shipping
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-gold-muted" />
                Verified Razorpay &amp; COD
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
