'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { LogOut, Package, ShieldCheck, User } from 'lucide-react';
import { useStore } from '@/components/StoreProvider';
import { formatInr, formatShortDate, ORDER_STATUS_LABEL } from '@/lib/format';
import { Order } from '@/types';

export default function AccountPage() {
  const { user, setUser, showToast } = useStore();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!user) return;
    fetch('/api/orders', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((data) => setOrders(data.orders || []));
  }, [user]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        mode === 'login' ? { email, password } : { fullName, email, phone, password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
      } else {
        setUser(data.user);
        showToast(`Welcome, ${data.user.fullName}`, 'gold');
        setPassword('');
      }
    } catch {
      setError('Unable to reach server.');
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setOrders([]);
    showToast('Signed out successfully', 'emerald');
  }

  if (user) {
    return (
      <div className="bg-ivory min-h-screen py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gold/25 pb-6">
            <div>
              <p className="editorial-eyebrow">My Natpavi Account</p>
              <h1 className="mt-1 font-serif text-4xl font-medium text-emerald-deep">
                Welcome, {user.fullName}
              </h1>
              <p className="mt-1 text-xs text-ink/60">{user.email}</p>
            </div>
            <div className="flex items-center gap-3">
              {user.role === 'admin' && (
                <Link href="/admin" className="btn-luxury-gold py-2.5 px-5">
                  <ShieldCheck className="h-4 w-4" />
                  Admin Dashboard
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="btn-luxury-outline py-2.5 px-5"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </div>

          <section className="space-y-4">
            <h2 className="font-serif text-3xl text-emerald-deep">Order History</h2>
            {orders.length === 0 ? (
              <div className="luxury-card p-12 text-center">
                <Package className="mx-auto h-10 w-10 text-gold/70 mb-3" />
                <p className="font-serif text-2xl text-emerald-deep">No orders yet</p>
                <p className="mt-1 text-sm text-ink/65">
                  Explore our latest arrivals and place your first order.
                </p>
                <Link href="/shop" className="btn-luxury-emerald mt-6">
                  Shop Collection
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order.id} className="luxury-card p-6 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gold/15 pb-3">
                      <div>
                        <p className="text-sm font-semibold text-emerald-deep">
                          {order.orderNumber}
                        </p>
                        <p className="text-xs text-ink/55">
                          Placed on {formatShortDate(order.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="rounded-sm bg-emerald-soft px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-emerald-deep">
                          {ORDER_STATUS_LABEL[order.orderStatus] || order.orderStatus}
                        </span>
                        <span className="text-sm font-semibold text-emerald-deep">
                          {formatInr(order.totalInr)}
                        </span>
                      </div>
                    </div>
                    <div className="text-xs text-ink/75 space-y-1">
                      {order.items.map((item, idx) => (
                        <p key={`${item.productId}-${idx}`}>
                          {item.name} ({item.size}, {item.color}) × {item.quantity}
                        </p>
                      ))}
                    </div>
                    <div className="pt-1">
                      <Link
                        href={`/track-order?orderNumber=${encodeURIComponent(order.orderNumber)}`}
                        className="text-xs font-medium uppercase tracking-editorial text-emerald-brand hover:text-gold-muted"
                      >
                        Track Delivery →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-ivory min-h-screen py-14 sm:py-20">
      <div className="mx-auto max-w-md px-4">
        <div className="luxury-card p-8 sm:p-10">
          <div className="text-center mb-8">
            <User className="mx-auto h-9 w-9 text-gold-muted mb-2" />
            <p className="editorial-eyebrow">Client Access</p>
            <h1 className="mt-1 font-serif text-4xl font-medium text-emerald-deep">
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </h1>
          </div>

          <div className="grid grid-cols-2 mb-6 rounded-sm border border-gold/25 bg-cream p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 text-xs uppercase tracking-editorial rounded-sm transition-colors ${
                mode === 'login' ? 'bg-emerald-brand text-ivory' : 'text-emerald-deep'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 text-xs uppercase tracking-editorial rounded-sm transition-colors ${
                mode === 'register' ? 'bg-emerald-brand text-ivory' : 'text-emerald-deep'
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs uppercase tracking-editorial text-ink/70 mb-1">
                    Full Name
                  </label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="luxury-input"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-editorial text-ink/70 mb-1">
                    Phone Number
                  </label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="luxury-input"
                  />
                </div>
              </>
            )}
            <div>
              <label className="block text-xs uppercase tracking-editorial text-ink/70 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="luxury-input"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-editorial text-ink/70 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                minLength={mode === 'register' ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="luxury-input"
              />
            </div>

            {error && (
              <p className="rounded-sm bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-luxury-emerald w-full py-3.5"
            >
              {loading
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-ink/55">
            Boutique staff?{' '}
            <Link href="/admin" className="text-emerald-brand underline underline-offset-4">
              Go to Admin Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
