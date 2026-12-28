'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Minus, Plus, ShoppingBag, Trash2, MessageCircle, ArrowRight } from 'lucide-react';
import { useStore } from '@/components/StoreProvider';
import { buildWhatsAppUrl, formatInr } from '@/lib/format';

export default function CartPage() {
  const {
    cart,
    cartSubtotalInr,
    cartShippingInr,
    cartTotalInr,
    settings,
    updateCartQuantity,
    removeFromCart,
    clearCart,
  } = useStore();

  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    [
      'Hello NATPAVI BOUTIQUE, I would like to order the following items:',
      ...cart.map(
        (i) =>
          `• ${i.name} (${i.size}, ${i.color}) × ${i.quantity} — ${formatInr(
            i.unitPriceInr * i.quantity
          )}`
      ),
      `Total: ${formatInr(cartTotalInr)}`,
    ].join('\n')
  );

  return (
    <div className="bg-ivory min-h-screen py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-gold/25 pb-6 mb-10 flex items-end justify-between">
          <div>
            <p className="editorial-eyebrow">Your Selection</p>
            <h1 className="mt-1 font-serif text-4xl sm:text-5xl font-medium text-emerald-deep">
              Shopping Bag
            </h1>
          </div>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs uppercase tracking-editorial text-ink/55 hover:text-red-700"
            >
              Clear Bag
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="luxury-card p-16 text-center">
            <ShoppingBag className="mx-auto h-12 w-12 text-gold/75 mb-4" />
            <h2 className="font-serif text-3xl text-emerald-deep">
              Your shopping bag is empty
            </h2>
            <p className="mt-2 text-sm text-ink/65">
              Discover our curated collection of silks, kurtis, salwar suits, and tailored co-ord sets.
            </p>
            <Link href="/shop" className="btn-luxury-emerald mt-8">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-5">
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.color}`}
                  className="luxury-card flex gap-5 p-4 sm:p-5"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    className="relative h-32 w-24 shrink-0 overflow-hidden rounded-sm bg-cream border border-gold/15"
                  >
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      sizes="96px"
                      className="object-cover object-top"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Link
                          href={`/products/${item.slug}`}
                          className="font-serif text-xl font-medium text-emerald-deep hover:text-gold-muted"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-1 text-xs text-ink/60">
                          Size: {item.size} &nbsp;•&nbsp; Colour: {item.color}
                        </p>
                        <p className="mt-0.5 text-[11px] text-ink/45">SKU: {item.sku}</p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() =>
                          removeFromCart(item.productId, item.size, item.color)
                        }
                        className="text-ink/40 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex items-center rounded-sm border border-emerald-brand/20 bg-ivory">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(
                              item.productId,
                              item.size,
                              item.color,
                              item.quantity - 1
                            )
                          }
                          className="p-2 text-emerald-deep hover:bg-cream"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-4 text-sm font-medium">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(
                              item.productId,
                              item.size,
                              item.color,
                              item.quantity + 1
                            )
                          }
                          className="p-2 text-emerald-deep hover:bg-cream"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-base font-medium text-emerald-deep">
                          {formatInr(item.unitPriceInr * item.quantity)}
                        </p>
                        <p className="text-[11px] text-ink/50">
                          {formatInr(item.unitPriceInr)} each
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <aside className="lg:col-span-4">
              <div className="luxury-card p-6 sm:p-7 space-y-5 sticky top-32 bg-cream/60">
                <h2 className="font-serif text-2xl font-medium text-emerald-deep border-b border-gold/25 pb-3">
                  Order Summary
                </h2>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-ink/75">
                    <span>Subtotal</span>
                    <span>{formatInr(cartSubtotalInr)}</span>
                  </div>
                  <div className="flex justify-between text-ink/75">
                    <span>Insured Shipping</span>
                    <span>
                      {cartShippingInr === 0 ? 'Complimentary' : formatInr(cartShippingInr)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-gold/25 pt-3 text-lg font-medium text-emerald-deep">
                    <span className="font-serif text-xl">Total</span>
                    <span>{formatInr(cartTotalInr)}</span>
                  </div>
                </div>

                <Link href="/checkout" className="btn-luxury-emerald w-full py-3.5">
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-luxury-outline w-full py-3"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Order via WhatsApp
                  </a>
                )}
                <Link
                  href="/shop"
                  className="block text-center text-xs uppercase tracking-editorial text-emerald-brand hover:text-gold-muted pt-1"
                >
                  Continue Shopping
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
