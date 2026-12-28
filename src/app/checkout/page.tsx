'use client';

import { useState } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import Image from 'next/image';
import {
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Truck,
  Banknote,
  AlertCircle,
} from 'lucide-react';
import { useStore } from '@/components/StoreProvider';
import { formatInr } from '@/lib/format';
import { Order } from '@/types';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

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
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>(
    'razorpay'
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [testModeNotice, setTestModeNotice] = useState('');

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (cart.length === 0) return;

    setSubmitting(true);
    setError('');
    setTestModeNotice('');

    try {
      const orderRes = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress: { line1, line2, city, state: stateName, pincode, country: 'India' },
          paymentMethod,
          notes,
          items: cart.map((i) => ({
            productId: i.productId,
            size: i.size,
            color: i.color,
            quantity: i.quantity,
          })),
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        setError(orderData.error || 'Could not place order.');
        setSubmitting(false);
        return;
      }

      const createdOrder: Order = orderData.order;

      if (paymentMethod === 'cod') {
        clearCart();
        setConfirmedOrder(createdOrder);
        showToast(`Order ${createdOrder.orderNumber} confirmed!`, 'gold');
        setSubmitting(false);
        return;
      }

      // Razorpay Flow (Test Mode until real keys configured)
      const rzpRes = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: createdOrder.id }),
      });
      const rzpData = await rzpRes.json();

      if (!rzpRes.ok) {
        setError(rzpData.error || 'Unable to initialize Razorpay checkout.');
        setSubmitting(false);
        return;
      }

      if (!rzpData.configured || !window.Razorpay) {
        setTestModeNotice(
          rzpData.message ||
            'Razorpay test keys are not configured yet. Your demo order has been recorded with Pending Payment status so you can test order tracking and admin management.'
        );
        clearCart();
        setConfirmedOrder(createdOrder);
        setSubmitting(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: rzpData.keyId,
        amount: rzpData.amountPaise,
        currency: rzpData.currency,
        name: settings.brandName,
        description: `Order ${createdOrder.orderNumber}`,
        order_id: rzpData.razorpayOrderId,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
        },
        theme: { color: '#064E3B' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch('/api/razorpay/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId: createdOrder.id,
              ...response,
            }),
          });
          const verifyData = await verifyRes.json();
          if (verifyRes.ok && verifyData.verified) {
            clearCart();
            setConfirmedOrder(verifyData.order);
            showToast('Payment verified & order confirmed!', 'gold');
          } else {
            setError(verifyData.error || 'Payment verification failed.');
          }
          setSubmitting(false);
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
            showToast('Payment window closed before completion.', 'error');
          },
        },
      });
      rzp.open();
    } catch {
      setError('A network error occurred during checkout.');
      setSubmitting(false);
    }
  }

  if (confirmedOrder) {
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

            {testModeNotice && (
              <div className="rounded-sm border border-gold/50 bg-gold-pale/50 p-4 text-left text-xs text-emerald-deep flex gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 text-gold-muted mt-0.5" />
                <span>{testModeNotice}</span>
              </div>
            )}

            <div className="rounded-sm border border-gold/20 bg-cream p-5 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-ink/60">Payment Method</span>
                <span className="font-medium uppercase text-emerald-deep">
                  {confirmedOrder.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Razorpay'}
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
              <Link
                href={`/track-order?orderNumber=${encodeURIComponent(confirmedOrder.orderNumber)}`}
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

  return (
    <div className="bg-ivory min-h-screen py-12 sm:py-16">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-gold/25 pb-6 mb-10">
          <p className="editorial-eyebrow">Secure Checkout</p>
          <h1 className="mt-1 font-serif text-4xl sm:text-5xl font-medium text-emerald-deep">
            Complete Your Order
          </h1>
          <p className="mt-2 text-xs text-ink/60">
            Payments are processed securely via Razorpay (UPI, Credit/Debit Cards, Net Banking, Wallets). Card details are never stored on our servers.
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
              {/* Contact */}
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

              {/* Address */}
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

              {/* Payment Method */}
              <div className="luxury-card p-6 sm:p-8 space-y-4">
                <h2 className="font-serif text-2xl font-medium text-emerald-deep border-b border-gold/20 pb-3">
                  Payment Method
                </h2>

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
                      Razorpay Secure Checkout (Test Mode)
                    </div>
                    <p className="mt-1 text-xs text-ink/65">
                      UPI, Credit &amp; Debit Cards, Net Banking, and supported Indian wallets. Verified securely server-side.
                    </p>
                  </div>
                </label>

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

                {error && (
                  <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
                    {error}
                  </div>
                )}
              </div>
            </div>

            {/* Order Summary */}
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
                    ? 'Processing Order...'
                    : paymentMethod === 'cod'
                    ? `Place COD Order • ${formatInr(cartTotalInr)}`
                    : `Pay with Razorpay • ${formatInr(cartTotalInr)}`}
                </button>

                <div className="flex items-center justify-between gap-2 pt-2 text-[11px] text-ink/60">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-gold-muted" />
                    Server-verified totals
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
