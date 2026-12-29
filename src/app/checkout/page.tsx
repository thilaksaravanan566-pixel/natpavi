'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Truck,
  Banknote,
  MessageCircle,
  ExternalLink,
} from 'lucide-react';
import { useStore } from '@/components/StoreProvider';
import { buildWhatsAppUrl, formatInr } from '@/lib/format';
import { submitOrder } from '@/lib/spark-store';
import { Order } from '@/types';

export default function CheckoutPage() {
  const {
    cart,
    cartSubtotalInr,
    cartShippingInr,
    cartTotalInr,
    settings,
    user,
    clearCart,
    showToast,
  } = useStore();

  const [customerName, setCustomerName] = useState(user?.fullName || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'razorpay'>('cod');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const hasRazorpayLink = Boolean(
    settings.razorpayPaymentLink && settings.razorpayPaymentLink.startsWith('https://')
  );

  const orderSummaryMessage = (order?: Order | null) =>
    [
      order
        ? `Hello NATPAVI BOUTIQUE, I have placed order ${order.orderNumber}:`
        : 'Hello NATPAVI BOUTIQUE, I would like to place an order:',
      ...(order ? order.items : cart).map(
        (i) =>
          `• ${i.name} (${i.size}, ${i.color}) × ${i.quantity} — ${formatInr(
            i.unitPriceInr * i.quantity
          )}`
      ),
      `Total: ${formatInr(order ? order.totalInr : cartTotalInr)}`,
      customerName ? `Name: ${customerName}` : '',
      city ? `City: ${city}, ${stateName} ${pincode}` : '',
      order ? `Payment: ${order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Razorpay Payment Link'}` : '',
    ]
      .filter(Boolean)
      .join('\n');

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (cart.length === 0) return;

    setSubmitting(true);
    setError('');

    try {
      const createdOrder = await submitOrder({
        customerId: user?.id ?? null,
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress: { line1, line2, city, state: stateName, pincode, country: 'India' },
        paymentMethod,
        notes,
        settings,
        items: cart.map((i) => ({
          productId: i.productId,
          name: i.name,
          slug: i.slug,
          imageUrl: i.imageUrl,
          sku: i.sku,
          size: i.size,
          color: i.color,
          quantity: i.quantity,
          unitPriceInr: i.unitPriceInr,
        })),
      });

      clearCart();
      setConfirmedOrder(createdOrder);
      showToast(`Order ${createdOrder.orderNumber} recorded!`, 'gold');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save order right now.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmedOrder) {
    const waConfirmUrl = buildWhatsAppUrl(
      settings.whatsappNumber,
      orderSummaryMessage(confirmedOrder)
    );

    return (
      <div className="bg-ivory min-h-screen py-16">
        <div className="mx-auto max-w-2xl px-4">
          <div className="luxury-card p-8 sm:p-12 text-center space-y-5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-soft border border-gold/40">
              <CheckCircle2 className="h-8 w-8 text-emerald-brand" />
            </div>
            <p className="editorial-eyebrow">Thank You for Choosing Natpavi</p>
            <h1 className="font-serif text-4xl font-medium text-emerald-deep">
              Order Received
            </h1>
            <p className="text-sm text-ink/75">
              Your order reference is{' '}
              <span className="font-semibold text-emerald-deep">
                {confirmedOrder.orderNumber}
              </span>
              .
            </p>

            {confirmedOrder.paymentMethod === 'razorpay' && hasRazorpayLink && (
              <div className="rounded-sm border border-gold/50 bg-gold-pale/50 p-5 text-center space-y-3">
                <p className="text-xs text-emerald-deep">
                  Complete your online payment securely via our official **Razorpay Hosted Payment Link** (UPI, Cards, Net Banking &amp; Wallets). Reference your order number{' '}
                  <strong>{confirmedOrder.orderNumber}</strong> during payment.
                </p>
                <a
                  href={settings.razorpayPaymentLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-luxury-emerald inline-flex"
                >
                  Pay {formatInr(confirmedOrder.totalInr)} via Razorpay
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            )}

            {confirmedOrder.paymentMethod === 'razorpay' && !hasRazorpayLink && (
              <div className="rounded-sm border border-gold/50 bg-gold-pale/50 p-4 text-left text-xs text-emerald-deep">
                Your order is saved as <strong>Pending Payment</strong>. Our concierge will share your official Razorpay payment link via WhatsApp/email—or add the hosted link in <strong>Admin → Store &amp; WhatsApp</strong>.
              </div>
            )}

            <div className="rounded-sm border border-gold/20 bg-cream p-5 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-ink/60">Payment Method</span>
                <span className="font-medium uppercase text-emerald-deep">
                  {confirmedOrder.paymentMethod === 'cod'
                    ? 'Cash on Delivery'
                    : 'Razorpay Payment Link'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink/60">Payment Status</span>
                <span className="font-medium uppercase text-emerald-deep">
                  {confirmedOrder.paymentStatus}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink/60">Order Total</span>
                <span className="font-medium text-emerald-deep">
                  {formatInr(confirmedOrder.totalInr)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink/60">Delivery City</span>
                <span className="text-emerald-deep">
                  {confirmedOrder.shippingAddress.city}, {confirmedOrder.shippingAddress.state}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
              {waConfirmUrl && (
                <a
                  href={waConfirmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-luxury-gold"
                >
                  <MessageCircle className="h-4 w-4" />
                  Confirm on WhatsApp
                </a>
              )}
              <Link
                href={`/track-order/?orderNumber=${encodeURIComponent(confirmedOrder.orderNumber)}`}
                className="btn-luxury-emerald"
              >
                Track This Order
              </Link>
              <Link href="/shop" className="btn-luxury-outline">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const directWaUrl = buildWhatsAppUrl(settings.whatsappNumber, orderSummaryMessage(null));

  return (
    <div className="bg-ivory min-h-screen py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-gold/25 pb-6 mb-10">
          <p className="editorial-eyebrow">Secure Checkout</p>
          <h1 className="mt-1 font-serif text-4xl sm:text-5xl font-medium text-emerald-deep">
            Complete Your Order
          </h1>
          <p className="mt-2 text-xs text-ink/60">
            Choose Cash on Delivery, WhatsApp Order Confirmation, or our official Razorpay Hosted Payment Link. No card details are ever stored on our website.
          </p>
        </div>

        {cart.length === 0 ? (
          <div className="luxury-card p-14 text-center">
            <p className="font-serif text-3xl text-emerald-deep">Your bag is empty</p>
            <Link href="/shop" className="btn-luxury-emerald mt-6">
              Browse Collection
            </Link>
          </div>
        ) : (
          <form onSubmit={handleCheckout} className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-8">
              <div className="luxury-card p-6 sm:p-8 space-y-5">
                <h2 className="font-serif text-2xl font-medium text-emerald-deep border-b border-gold/20 pb-3">
                  Contact Information
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="block text-xs uppercase tracking-editorial text-ink/70 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="luxury-input"
                      placeholder="Your full name"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-editorial text-ink/70 mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="luxury-input"
                      placeholder="you@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-editorial text-ink/70 mb-1.5">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="luxury-input"
                      placeholder="10-digit mobile number"
                    />
                  </div>
                </div>
              </div>

              <div className="luxury-card p-6 sm:p-8 space-y-5">
                <h2 className="font-serif text-2xl font-medium text-emerald-deep border-b border-gold/20 pb-3">
                  Delivery Address (India)
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="block text-xs uppercase tracking-editorial text-ink/70 mb-1.5">
                      Address Line 1 *
                    </label>
                    <input
                      required
                      value={line1}
                      onChange={(e) => setLine1(e.target.value)}
                      className="luxury-input"
                      placeholder="House / Apartment, Street name"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs uppercase tracking-editorial text-ink/70 mb-1.5">
                      Apartment / Landmark (Optional)
                    </label>
                    <input
                      value={line2}
                      onChange={(e) => setLine2(e.target.value)}
                      className="luxury-input"
                      placeholder="Area or nearby landmark"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-editorial text-ink/70 mb-1.5">
                      City *
                    </label>
                    <input
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="luxury-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-editorial text-ink/70 mb-1.5">
                      State *
                    </label>
                    <input
                      required
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="luxury-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-editorial text-ink/70 mb-1.5">
                      PIN Code *
                    </label>
                    <input
                      required
                      pattern="\d{6}"
                      maxLength={6}
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className="luxury-input"
                      placeholder="6-digit PIN"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-editorial text-ink/70 mb-1.5">
                      Order Notes (Optional)
                    </label>
                    <input
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="luxury-input"
                      placeholder="Gift wrap / styling note"
                    />
                  </div>
                </div>
              </div>

              <div className="luxury-card p-6 sm:p-8 space-y-4">
                <h2 className="font-serif text-2xl font-medium text-emerald-deep border-b border-gold/20 pb-3">
                  Payment Method
                </h2>

                {settings.codEnabled && (
                  <label className="flex items-start gap-3.5 rounded-sm border border-emerald-brand/25 p-4 cursor-pointer hover:border-gold transition-colors">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="mt-1 accent-emerald-brand"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 font-medium text-sm text-emerald-deep">
                        <Banknote className="h-4 w-4 text-gold-muted" />
                        Cash on Delivery (COD)
                      </div>
                      <p className="mt-1 text-xs text-ink/65">
                        Pay comfortably when your order arrives at your doorstep.
                      </p>
                    </div>
                  </label>
                )}

                <label className="flex items-start gap-3.5 rounded-sm border border-emerald-brand/25 p-4 cursor-pointer hover:border-gold transition-colors">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'razorpay'}
                    onChange={() => setPaymentMethod('razorpay')}
                    className="mt-1 accent-emerald-brand"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 font-medium text-sm text-emerald-deep">
                      <CreditCard className="h-4 w-4 text-gold-muted" />
                      Razorpay Hosted Payment Link (UPI / Cards / Net Banking)
                    </div>
                    <p className="mt-1 text-xs text-ink/65">
                      After placing your order, pay safely on Razorpay&apos;s official hosted page. Payment is confirmed by our boutique team—no secret keys touch the browser.
                    </p>
                  </div>
                </label>

                {error && (
                  <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
                    {error}
                  </div>
                )}
              </div>
            </div>

            <aside className="lg:col-span-5">
              <div className="luxury-card p-6 sm:p-8 bg-cream/70 space-y-5 sticky top-32">
                <h2 className="font-serif text-2xl font-medium text-emerald-deep border-b border-gold/25 pb-3">
                  Your Order ({cart.reduce((s, i) => s + i.quantity, 0)})
                </h2>
                <div className="max-h-72 overflow-y-auto space-y-4 pr-1">
                  {cart.map((item) => (
                    <div
                      key={`${item.productId}-${item.size}-${item.color}`}
                      className="flex gap-3"
                    >
                      <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-sm bg-cream border border-gold/20">
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          fill
                          sizes="48px"
                          className="object-cover object-top"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-emerald-deep truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-ink/55">
                          {item.size} • {item.color} × {item.quantity}
                        </p>
                      </div>
                      <span className="text-xs font-medium text-emerald-deep">
                        {formatInr(item.unitPriceInr * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5 border-t border-gold/25 pt-4 text-sm">
                  <div className="flex justify-between text-ink/70">
                    <span>Subtotal</span>
                    <span>{formatInr(cartSubtotalInr)}</span>
                  </div>
                  <div className="flex justify-between text-ink/70">
                    <span>Shipping</span>
                    <span>
                      {cartShippingInr === 0 ? 'Complimentary' : formatInr(cartShippingInr)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-gold/25 pt-3 text-lg font-medium text-emerald-deep">
                    <span className="font-serif text-2xl">Total</span>
                    <span>{formatInr(cartTotalInr)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-luxury-emerald w-full py-4"
                >
                  {submitting
                    ? 'Saving Order...'
                    : paymentMethod === 'cod'
                    ? `Place COD Order • ${formatInr(cartTotalInr)}`
                    : `Place Order & Pay via Razorpay • ${formatInr(cartTotalInr)}`}
                </button>

                {directWaUrl && (
                  <a
                    href={directWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-luxury-outline w-full py-3"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Order Directly on WhatsApp
                  </a>
                )}

                <div className="flex items-center justify-between gap-2 pt-2 text-[11px] text-ink/60">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-gold-muted" />
                    Firestore-backed orders
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Truck className="h-3.5 w-3.5 text-gold-muted" />
                    Insured transit
                  </span>
                </div>
              </div>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}
