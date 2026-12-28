'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Check, Package, Search } from 'lucide-react';
import {
  formatInr,
  formatShortDate,
  ORDER_STATUS_LABEL,
  ORDER_STATUS_STEPS,
} from '@/lib/format';

interface TrackedOrder {
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  totalInr: number;
  trackingNumber: string;
  createdAt: string;
  updatedAt: string;
  city: string;
  state: string;
  items: Array<{
    name: string;
    size: string;
    color: string;
    quantity: number;
    unitPriceInr: number;
  }>;
}

function TrackOrderInner() {
  const searchParams = useSearchParams();
  const initialNumber = searchParams.get('orderNumber') || '';
  const [orderNumber, setOrderNumber] = useState(initialNumber);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  async function lookup(num: string, mail?: string) {
    if (!num.trim()) return;
    setLoading(true);
    setError('');
    setOrder(null);
    try {
      const url = new URL('/api/orders/track', window.location.origin);
      url.searchParams.set('orderNumber', num.trim());
      if (mail?.trim()) url.searchParams.set('email', mail.trim());
      const res = await fetch(url.toString());
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Order not found.');
      } else {
        setOrder(data.order);
      }
    } catch {
      setError('Unable to check order status right now.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialNumber) lookup(initialNumber);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialNumber]);

  const currentStepIdx = order
    ? ORDER_STATUS_STEPS.indexOf(order.orderStatus as (typeof ORDER_STATUS_STEPS)[number])
    : -1;

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <div className="text-center mb-10">
        <Package className="mx-auto h-9 w-9 text-gold-muted mb-2" />
        <p className="editorial-eyebrow">Concierge Tracking</p>
        <h1 className="mt-1 font-serif text-4xl sm:text-5xl font-medium text-emerald-deep">
          Track Your Order
        </h1>
        <p className="mt-2 text-sm text-ink/65">
          Enter your Natpavi order number (e.g. NTP-2026-1001) to view real-time fulfilment status.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          lookup(orderNumber, email);
        }}
        className="luxury-card p-6 sm:p-8 grid grid-cols-1 gap-4 sm:grid-cols-12"
      >
        <div className="sm:col-span-5">
          <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">
            Order Number *
          </label>
          <input
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="NTP-2026-1001"
            className="luxury-input"
          />
        </div>
        <div className="sm:col-span-4">
          <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">
            Email (Optional)
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="luxury-input"
          />
        </div>
        <div className="sm:col-span-3 flex items-end">
          <button type="submit" disabled={loading} className="btn-luxury-emerald w-full py-2.5">
            <Search className="h-4 w-4" />
            {loading ? '...' : 'Track'}
          </button>
        </div>
      </form>

      {error && (
        <div className="mt-6 rounded-sm border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {order && (
        <div className="mt-8 luxury-card p-6 sm:p-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gold/25 pb-5">
            <div>
              <p className="text-xs uppercase tracking-editorial text-gold-muted">
                Order Reference
              </p>
              <h2 className="font-serif text-3xl text-emerald-deep">
                {order.orderNumber}
              </h2>
              <p className="text-xs text-ink/55">
                Placed {formatShortDate(order.createdAt)} • Delivering to {order.city}, {order.state}
              </p>
            </div>
            <div className="text-right">
              <span className="inline-block rounded-sm bg-emerald-brand px-3 py-1 text-xs uppercase tracking-editorial text-gold-champagne">
                {ORDER_STATUS_LABEL[order.orderStatus] || order.orderStatus}
              </span>
              <p className="mt-2 text-sm font-medium text-emerald-deep">
                Total: {formatInr(order.totalInr)}
              </p>
            </div>
          </div>

          {order.orderStatus !== 'cancelled' && (
            <div className="grid grid-cols-5 gap-2">
              {ORDER_STATUS_STEPS.map((step, idx) => {
                const done = idx <= currentStepIdx;
                return (
                  <div key={step} className="flex flex-col items-center text-center">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-full border text-xs transition-colors ${
                        done
                          ? 'border-gold bg-emerald-brand text-gold'
                          : 'border-emerald-brand/20 bg-cream text-ink/40'
                      }`}
                    >
                      {done ? <Check className="h-4 w-4" /> : idx + 1}
                    </div>
                    <span className="mt-2 text-[10px] sm:text-[11px] font-medium text-emerald-deep leading-tight">
                      {ORDER_STATUS_LABEL[step]}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {order.trackingNumber && (
            <div className="rounded-sm border border-gold/30 bg-cream px-4 py-3 text-xs text-emerald-deep">
              Courier Tracking ID:{' '}
              <span className="font-semibold">{order.trackingNumber}</span>
            </div>
          )}

          <div className="border-t border-gold/20 pt-5 space-y-2 text-xs">
            <h3 className="uppercase tracking-editorial text-ink/60 mb-2">Items</h3>
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between">
                <span>
                  {item.name} ({item.size}, {item.color}) × {item.quantity}
                </span>
                <span className="font-medium text-emerald-deep">
                  {formatInr(item.unitPriceInr * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <div className="bg-ivory min-h-screen">
      <Suspense fallback={<div className="p-16 text-center text-sm">Loading...</div>}>
        <TrackOrderInner />
      </Suspense>
    </div>
  );
}
