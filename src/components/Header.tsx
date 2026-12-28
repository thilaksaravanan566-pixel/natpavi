'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useStore } from './StoreProvider';
import { cn } from '@/lib/format';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Shop All', href: '/shop' },
  { label: 'Western Wear', href: '/shop?category=western-wear' },
  { label: 'Sarees', href: '/shop?category=sarees' },
  { label: 'Kurtis', href: '/shop?category=kurtis' },
  { label: 'Salwar Suits', href: '/shop?category=salwar-suits' },
  { label: 'Co-ord Sets', href: '/shop?category=co-ord-sets' },
  { label: 'New Arrivals', href: '/shop?newArrival=true' },
  { label: 'About Us', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

export function Header() {
  const { settings, cartCount, wishlistIds, user, setIsCartOpen } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      router.push(`/shop?search=${encodeURIComponent(q)}`);
    } else {
      router.push('/shop');
    }
    setSearchOpen(false);
    setSearchQuery('');
  }

  return (
    <header
      className={cn(
        'sticky top-0 z-40 w-full header-silk-surface border-b border-gold/30 transition-all duration-300',
        scrolled && 'header-silk-surface-scrolled shadow-[0_14px_38px_-12px_rgba(2,44,34,0.72)]'
      )}
    >
      {/* Announcement Bar */}
      <div className="bg-emerald-deep/30 border-b border-gold/25 px-3 py-1 text-center text-[10px] sm:text-[11px] tracking-[0.15em] text-gold-champagne">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-4">
          <span className="truncate [text-shadow:0_1px_4px_rgba(2,44,34,0.85)]">
            {settings.announcementText}
          </span>
          <Link
            href="/visit-store"
            className="hidden shrink-0 items-center gap-1 border-l border-gold/35 pl-4 text-gold-champagne hover:text-gold transition-colors [text-shadow:0_1px_4px_rgba(2,44,34,0.85)] sm:inline-flex"
          >
            <MapPin className="h-3 w-3" />
            Visit Boutique
          </Link>
        </div>
      </div>

      {/* Main Header */}
      <div className="text-gold-champagne transition-all duration-300">
        <div className="mx-auto max-w-7xl px-2 sm:px-6 lg:px-8">
          <div
            className={cn(
              'grid grid-cols-[1fr_auto_1fr] items-center gap-1 sm:gap-4 transition-all duration-300',
              scrolled ? 'py-0.5' : 'py-0.5 sm:py-1'
            )}
          >
            {/* Left: Mobile Menu + Search */}
            <div className="flex items-center justify-self-start gap-px sm:gap-2">
              <button
                type="button"
                aria-label="Open navigation menu"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-sm p-1.5 sm:p-2 text-gold-champagne hover:bg-emerald-deep/45 hover:text-gold transition-colors [filter:drop-shadow(0_1px_3px_rgba(2,44,34,0.85))] lg:hidden"
              >
                <Menu className="h-[19px] w-[19px] sm:h-5 sm:w-5" />
              </button>
              <button
                type="button"
                aria-label="Search boutique catalog"
                onClick={() => setSearchOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-sm p-1.5 sm:p-2 text-gold-champagne hover:bg-emerald-deep/45 hover:text-gold transition-colors [filter:drop-shadow(0_1px_3px_rgba(2,44,34,0.85))]"
              >
                <Search className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" />
                <span className="hidden text-[11px] font-medium uppercase tracking-editorial md:inline">
                  Search
                </span>
              </button>
            </div>

            {/* Center: Official Brand Logo */}
            <Link
              href="/"
              aria-label="NATPAVI BOUTIQUE Home"
              className={cn(
                'relative flex shrink-0 items-center justify-center justify-self-center p-0 leading-none transition-all duration-300 hover:opacity-95',
                scrolled
                  ? 'h-[67px] w-[100px] min-[375px]:h-[71px] min-[375px]:w-[106px] sm:h-[79px] sm:w-[118px] lg:h-[84px] lg:w-[126px]'
                  : 'h-[77px] w-[116px] min-[375px]:h-[84px] min-[375px]:w-[126px] sm:h-[96px] sm:w-[144px] md:h-[104px] md:w-[156px] lg:h-[112px] lg:w-[168px]'
              )}
            >
              <BrandLogo
                widthClass={cn(
                  'pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 max-w-none transition-all duration-300',
                  scrolled
                    ? 'w-[108px] min-[375px]:w-[114px] sm:w-[126px] lg:w-[135px]'
                    : 'w-[124px] min-[375px]:w-[135px] sm:w-[159px] md:w-[171px] lg:w-[184px]'
                )}
                variant="header"
              />
            </Link>

            {/* Right: Actions */}
            <div className="flex items-center justify-end justify-self-end gap-px sm:gap-2.5">
              {user?.role === 'admin' && (
                <Link
                  href="/admin"
                  className="hidden items-center gap-1 rounded-sm border border-gold/45 bg-emerald-deep/45 px-2.5 py-1 text-[10px] uppercase tracking-editorial text-gold-champagne hover:bg-gold hover:text-emerald-deep transition-colors lg:inline-flex"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin
                </Link>
              )}

              <Link
                href={user ? '/account' : '/account'}
                aria-label="Account"
                className="rounded-sm p-1.5 sm:p-2 text-gold-champagne hover:bg-emerald-deep/45 hover:text-gold transition-colors [filter:drop-shadow(0_1px_3px_rgba(2,44,34,0.85))]"
              >
                <User className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" />
              </Link>

              <Link
                href="/wishlist"
                aria-label="Wishlist"
                className="relative rounded-sm p-1.5 sm:p-2 text-gold-champagne hover:bg-emerald-deep/45 hover:text-gold transition-colors [filter:drop-shadow(0_1px_3px_rgba(2,44,34,0.85))]"
              >
                <Heart className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" />
                {wishlistIds.length > 0 && (
                  <span className="absolute right-0 top-0 sm:right-0.5 sm:top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-emerald-deep">
                    {wishlistIds.length}
                  </span>
                )}
              </Link>

              <button
                type="button"
                aria-label="Open shopping bag"
                onClick={() => setIsCartOpen(true)}
                className="relative rounded-sm p-1.5 sm:p-2 text-gold-champagne hover:bg-emerald-deep/45 hover:text-gold transition-colors [filter:drop-shadow(0_1px_3px_rgba(2,44,34,0.85))]"
              >
                <ShoppingBag className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" />
                {cartCount > 0 && (
                  <span className="absolute right-0 top-0 sm:right-0.5 sm:top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-emerald-deep">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Navigation Row */}
        <nav
          aria-label="Primary navigation"
          className="hidden border-t border-gold/20 bg-emerald-deep/30 lg:block"
        >
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-6 px-6 py-1.5 xl:gap-7">
            {NAV_LINKS.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname === item.href.split('?')[0] && !item.href.includes('?');
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(
                    'whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.16em] transition-colors [text-shadow:0_1px_4px_rgba(2,44,34,0.9)]',
                    isActive
                      ? 'text-gold border-b border-gold/75 pb-0.5'
                      : 'text-gold-champagne hover:text-gold'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-gold/25 bg-emerald-deep/75 backdrop-blur-sm px-4 py-4">
            <form
              onSubmit={handleSearchSubmit}
              className="mx-auto flex max-w-2xl items-center gap-2"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-champagne/80" />
                <input
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search sarees, kurtis, salwar suits, co-ord sets, SKU..."
                  className="w-full rounded-sm border border-gold/45 bg-emerald-deep/60 py-2.5 pl-10 pr-4 text-sm text-ivory placeholder:text-gold-champagne/55 focus:border-gold focus:outline-none"
                />
              </div>
              <button type="submit" className="btn-luxury-gold py-2.5 px-5">
                Search
              </button>
              <button
                type="button"
                aria-label="Close search"
                onClick={() => setSearchOpen(false)}
                className="p-2 text-gold-champagne hover:text-gold"
              >
                <X className="h-5 w-5" />
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-emerald-deep/75 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative flex w-full max-w-xs flex-col header-silk-surface text-gold-champagne shadow-2xl border-r border-gold/30">
            <div className="flex items-center justify-between border-b border-gold/25 bg-emerald-deep/35 px-4 py-3">
              <BrandLogo widthClass="w-[150px]" variant="footer" />
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-gold-champagne hover:text-gold"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-5 py-5 space-y-1">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block border-b border-gold/15 py-3 text-xs uppercase tracking-editorial text-gold-champagne hover:text-gold transition-colors [text-shadow:0_1px_4px_rgba(2,44,34,0.85)]"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/visit-store"
                onClick={() => setMobileMenuOpen(false)}
                className="block border-b border-gold/15 py-3 text-xs uppercase tracking-editorial text-gold-champagne hover:text-gold transition-colors [text-shadow:0_1px_4px_rgba(2,44,34,0.85)]"
              >
                Visit Our Store
              </Link>
              <Link
                href="/track-order"
                onClick={() => setMobileMenuOpen(false)}
                className="block border-b border-gold/15 py-3 text-xs uppercase tracking-editorial text-gold-champagne/90 hover:text-gold transition-colors [text-shadow:0_1px_4px_rgba(2,44,34,0.85)]"
              >
                Track Order
              </Link>
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-3 text-xs uppercase tracking-editorial text-gold hover:text-gold-champagne transition-colors [text-shadow:0_1px_4px_rgba(2,44,34,0.85)]"
              >
                Admin Dashboard
              </Link>
            </nav>
            <div className="border-t border-gold/25 bg-emerald-deep/35 px-5 py-4 text-xs text-gold-champagne/85">
              {settings.tagline}
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
