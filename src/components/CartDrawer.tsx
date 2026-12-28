'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Minus, Plus, ShoppingBag, Trash2, X, MessageCircle } from 'lucide-react';
import { useStore } from './StoreProvider';
import { buildWhatsAppUrl, formatInr } from '@/lib/format';

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotalInr,
    cartShippingInr,
    cartTotalInr,
    settings,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  if (!isCartOpen) return null;

  const remainingForFreeShipping = Math.max(
    0,
    settings.freeShippingThresholdInr - cartSubtotalInr
  );

  const progressPct =
    settings.freeShippingThresholdInr > 0
      ? Math.min(100, Math.round((cartSubtotalInr / settings.freeShippingThresholdInr) * 100))
      : 100;

  const orderSummaryText = [
    'Hello NATPAVI BOUTIQUE, I would like to place an order:',
    ...cart.map(
      (i) =>
        `• ${i.name} (${i.size}, ${i.color}) × ${i.quantity} — ${formatInr(
          i.unitPriceInr * i.quantity
        )}`
    ),
    `Total: ${formatInr(cartTotalInr)}`,
  ].join('\n');

  const waOrderUrl = buildWhatsAppUrl(settings.whatsappNumber, orderSummaryText);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-emerald-deep/60 backdrop-blur-xs"
        onClick={() => setIsCartOpen(false)}
      />
      <aside className="relative flex h-full w-full max-w-md flex-col bg-ivory text-ink shadow-2xl border-l border-gold/30">
        {/* Header */}
        <div className="flex items-center justify-between bg-emerald-deep px-6 py-4 text-ivory border-b border-gold/25">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-gold" />
            <h2 className="font-serif text-xl font-medium">
              Your Bag ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close shopping bag"
            onClick={() => setIsCartOpen(false)}
            className="rounded-sm p-1.5 text-gold-champagne hover:text-gold"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free shipping progress */}
        {cart.length > 0 && (
          <div className="border-b border-emerald-brand/10 bg-cream px-6 py-3">
            <p className="text-xs text-emerald-deep">
              {remainingForFreeShipping === 0
                ? 'You have unlocked complimentary insured shipping.'
                : `Add ${formatInr(remainingForFreeShipping)} more for complimentary shipping.`}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-emerald-brand/10">
              <div
                className="h-full bg-gold transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="h-10 w-10 text-gold/70 mb-4" />
              <p className="font-serif text-2xl text-emerald-deep">Your bag is empty</p>
              <p className="mt-2 text-sm text-ink/65 max-w-xs">
                Explore handwoven sarees, tailored kurtis, and evening couture curated for every celebration.
              </p>
              <Link
                href="/shop"
                onClick={() => setIsCartOpen(false)}
                className="btn-luxury-emerald mt-6"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={`${item.productId}-${item.size}-${item.color}`}
                className="flex gap-4 border-b border-emerald-brand/10 pb-5"
              >
                <Link
                  href={`/products/${item.slug}`}
                  onClick={() => setIsCartOpen(false)}
                  className="relative h-24 w-20 shrink-0 overflow-hidden rounded-sm bg-cream border border-gold/20"
                >
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </Link>
                <div className="flex flex-1 flex-col justify-between min-w-0">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={() => setIsCartOpen(false)}
                        className="font-serif text-base font-medium leading-tight text-emerald-deep hover:text-gold-muted line-clamp-2"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() =>
                          removeFromCart(item.productId, item.size, item.color)
                        }
                        className="text-ink/40 hover:text-red-700 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-ink/60">
                      {item.size} • {item.color}
                    </p>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-sm border border-emerald-brand/20 bg-white">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() =>
                          updateCartQuantity(
                            item.productId,
                            item.size,
                            item.color,
                            item.quantity - 1
                          )
                        }
                        className="p-1.5 text-emerald-deep hover:bg-cream"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="px-3 text-xs font-medium">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() =>
                          updateCartQuantity(
                            item.productId,
                            item.size,
                            item.color,
                            item.quantity + 1
                          )
                        }
                        className="p-1.5 text-emerald-deep hover:bg-cream"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <span className="text-sm font-medium text-emerald-deep">
                      {formatInr(item.unitPriceInr * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t border-gold/25 bg-cream px-6 py-5 space-y-3">
            <div className="flex justify-between text-xs text-ink/70">
              <span>Subtotal</span>
              <span>{formatInr(cartSubtotalInr)}</span>
            </div>
            <div className="flex justify-between text-xs text-ink/70">
              <span>Shipping</span>
              <span>{cartShippingInr === 0 ? 'Complimentary' : formatInr(cartShippingInr)}</span>
            </div>
            <div className="flex justify-between border-t border-emerald-brand/10 pt-2.5 text-base font-medium text-emerald-deep">
              <span className="font-serif text-lg">Estimated Total</span>
              <span>{formatInr(cartTotalInr)}</span>
            </div>

            <Link
              href="/checkout"
              onClick={() => setIsCartOpen(false)}
              className="btn-luxury-emerald w-full"
            >
              Proceed to Checkout
            </Link>

            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/cart"
                onClick={() => setIsCartOpen(false)}
                className="btn-luxury-outline px-3 py-2 text-[10px]"
              >
                View Full Bag
              </Link>
              {waOrderUrl ? (
                <a
                  href={waOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-luxury-outline px-3 py-2 text-[10px]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
              ) : (
                <Link
                  href="/contact"
                  onClick={() => setIsCartOpen(false)}
                  className="btn-luxury-outline px-3 py-2 text-[10px]"
                >
                  Enquire
                </Link>
              )}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
