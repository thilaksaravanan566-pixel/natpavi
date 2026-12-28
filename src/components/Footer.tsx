'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Instagram, Mail, MapPin, Phone, Clock, CheckCircle2 } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useStore } from './StoreProvider';
import { buildWhatsAppUrl } from '@/lib/format';

export function Footer() {
  const { settings, isFirebaseActive } = useStore();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [msg, setMsg] = useState('');

  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Hello Natpavi Boutique, I would like assistance with your collection.'
  );

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus('loading');
    setMsg('');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus('error');
        setMsg(data.error || 'Subscription failed.');
      } else {
        setStatus('success');
        setMsg(data.message || 'Welcome to the Natpavi private list.');
        setEmail('');
      }
    } catch {
      setStatus('error');
      setMsg('Unable to subscribe right now.');
    }
  }

  return (
    <footer className="bg-emerald-deep text-ivory border-t border-gold/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" className="inline-block">
              <BrandLogo heightClass="h-24 md:h-28" variant="footer" />
            </Link>
            <p className="font-serif text-lg italic text-gold-champagne">
              {settings.tagline}
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-ivory/75">
              Curated luxury Indian ethnic and contemporary women&apos;s couture crafted
              with timeless grace, luminous textiles, and refined finishing—online
              and at our boutique salon.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={`https://instagram.com/${settings.instagramHandle.replace(/^@/, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/35 text-gold-champagne hover:border-gold hover:bg-gold hover:text-emerald-deep transition-colors"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <Link
                href="/contact"
                aria-label="Email boutique"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/35 text-gold-champagne hover:border-gold hover:bg-gold hover:text-emerald-deep transition-colors"
              >
                <Mail className="h-4 w-4" />
              </Link>
              <Link
                href="/visit-store"
                aria-label="Visit store"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/35 text-gold-champagne hover:border-gold hover:bg-gold hover:text-emerald-deep transition-colors"
              >
                <MapPin className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Shop Links */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-sans font-medium uppercase tracking-luxury text-gold">
              Collections
            </h3>
            <ul className="space-y-2.5 text-sm text-ivory/75">
              <li><Link href="/shop" className="hover:text-gold-champagne transition-colors">Shop All</Link></li>
              <li><Link href="/shop?category=sarees" className="hover:text-gold-champagne transition-colors">Sarees</Link></li>
              <li><Link href="/shop?category=kurtis" className="hover:text-gold-champagne transition-colors">Kurtis</Link></li>
              <li><Link href="/shop?category=salwar-suits" className="hover:text-gold-champagne transition-colors">Salwar Suits</Link></li>
              <li><Link href="/shop?category=western-wear" className="hover:text-gold-champagne transition-colors">Western Wear</Link></li>
              <li><Link href="/shop?category=co-ord-sets" className="hover:text-gold-champagne transition-colors">Co-ord Sets</Link></li>
              <li><Link href="/shop?category=accessories" className="hover:text-gold-champagne transition-colors">Accessories</Link></li>
            </ul>
          </div>

          {/* Client Care */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-sans font-medium uppercase tracking-luxury text-gold">
              Client Care
            </h3>
            <ul className="space-y-2.5 text-sm text-ivory/75">
              <li><Link href="/about" className="hover:text-gold-champagne transition-colors">About Natpavi</Link></li>
              <li><Link href="/visit-store" className="hover:text-gold-champagne transition-colors">Visit Our Store</Link></li>
              <li><Link href="/contact" className="hover:text-gold-champagne transition-colors">Contact Us</Link></li>
              <li><Link href="/track-order" className="hover:text-gold-champagne transition-colors">Track Order</Link></li>
              <li><Link href="/account" className="hover:text-gold-champagne transition-colors">My Account</Link></li>
              <li><Link href="/wishlist" className="hover:text-gold-champagne transition-colors">Wishlist</Link></li>
              <li><Link href="/admin" className="text-gold/80 hover:text-gold transition-colors">Admin Portal</Link></li>
            </ul>
          </div>

          {/* Contact & Newsletter */}
          <div className="lg:col-span-4 space-y-5">
            <h3 className="text-xs font-sans font-medium uppercase tracking-luxury text-gold">
              Boutique &amp; Private List
            </h3>
            <ul className="space-y-2.5 text-xs text-ivory/75 leading-relaxed">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-gold mt-0.5" />
                <span>{settings.boutiqueAddress}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gold" />
                <span>{settings.contactPhone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-gold" />
                <span>{settings.storeHours}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold" />
                <span>{settings.contactEmail}</span>
              </li>
            </ul>

            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-xs uppercase tracking-editorial text-gold hover:text-gold-champagne underline underline-offset-4"
              >
                Chat on WhatsApp →
              </a>
            )}

            <form onSubmit={handleSubscribe} className="pt-2 space-y-2.5">
              <label htmlFor="footer-newsletter" className="block text-[11px] uppercase tracking-editorial text-gold-champagne">
                Join Our Newsletter
              </label>
              <div className="flex gap-2">
                <input
                  id="footer-newsletter"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 rounded-sm border border-gold/30 bg-emerald-brand/40 px-3.5 py-2.5 text-sm text-ivory placeholder:text-ivory/45 focus:border-gold focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="btn-luxury-gold px-5 py-2.5 shrink-0"
                >
                  {status === 'loading' ? '...' : 'Join'}
                </button>
              </div>
              {msg && (
                <p
                  className={`flex items-center gap-1.5 text-xs ${
                    status === 'success' ? 'text-gold-champagne' : 'text-red-300'
                  }`}
                >
                  {status === 'success' && <CheckCircle2 className="h-3.5 w-3.5" />}
                  {msg}
                </p>
              )}
            </form>
          </div>
        </div>

        <div className="gold-hairline my-10" />

        <div className="flex flex-col items-center justify-between gap-4 text-[11px] text-ivory/60 sm:flex-row">
          <p>© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</p>
          <p className="text-center sm:text-right">
            {isFirebaseActive ? (
              <>Connected to Firebase Cloud Firestore &amp; Storage • Manage store via Admin Dashboard</>
            ) : (
              <>
                Local demo mode active • Configure Firebase, Razorpay &amp; boutique details via Admin Dashboard &amp;{' '}
                <code className="text-gold-champagne/80">.env.local</code>
              </>
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
