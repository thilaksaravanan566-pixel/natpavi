import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Instagram, ShieldCheck, Sparkles, Truck, MapPin } from 'lucide-react';
import { getBanners, getCategories, getProducts, getSettings } from '@/lib/store';
import { ProductCard } from '@/components/ProductCard';
import { NewsletterSection } from '@/components/NewsletterSection';

export const dynamic = 'force-dynamic';

const SAMPLE_TESTIMONIALS = [
  {
    quote:
      'The emerald silk drape felt heirloom-worthy the moment it was unboxed. Impeccable zari finish and graceful service.',
    author: 'Sample Client Review — Bridal Styling',
    note: 'Illustrative placeholder review',
  },
  {
    quote:
      'From selecting my Chanderi kurti size to doorstep delivery, every detail felt calm, personal, and deeply refined.',
    author: 'Sample Client Review — Festive Edit',
    note: 'Illustrative placeholder review',
  },
  {
    quote:
      'Finally a boutique that treats ethnic couture and contemporary evening silhouettes with the same quiet sophistication.',
    author: 'Sample Client Review — Evening Couture',
    note: 'Illustrative placeholder review',
  },
];

const EDITORIAL_GALLERY = [
  { src: '/images/editorial/cat-sarees.jpg', alt: 'Emerald silk drape', href: '/shop?category=sarees' },
  { src: '/images/editorial/cat-kurtis.jpg', alt: 'Ivory Chanderi kurti', href: '/shop?category=kurtis' },
  { src: '/images/editorial/prod-saree-champagne.jpg', alt: 'Champagne tissue silk saree', href: '/shop?category=sarees' },
  { src: '/images/editorial/cat-coord-party.jpg', alt: 'Ivory silk co-ord set', href: '/shop?category=co-ord-sets' },
  { src: '/images/editorial/prod-gown-velvet.jpg', alt: 'Emerald evening silk top', href: '/shop?category=tops' },
  { src: '/images/editorial/cat-accessories.jpg', alt: 'Heirloom pearl potli & gold jewelry', href: '/shop?category=accessories' },
];

export default async function HomePage() {
  const [allBanners, categories, allNewArrivals, allBestSellers, settings] =
    await Promise.all([
      getBanners(),
      getCategories(),
      getProducts({ newArrival: true }),
      getProducts({ bestSeller: true }),
      getSettings(),
    ]);

  const banners = allBanners.filter((b) => b.isActive);
  const featuredCategories = categories.filter((c) => c.isFeatured).slice(0, 6);
  const newArrivals = allNewArrivals.slice(0, 4);
  const bestSellers = allBestSellers.slice(0, 4);

  const heroBanner = banners.find((b) => b.placement === 'hero') ?? {
    title: 'Elegance in Every Thread.',
    subtitle: 'அழகில் ஒரு நட்பு, ஆடையில் ஒரு தனித்துவம்!',
    ctaLabel: 'Shop Now',
    ctaHref: '/shop',
    imageUrl: '/images/editorial/hero-editorial.jpg',
  };

  const promoPrimary = banners.find((b) => b.placement === 'promo_primary');
  const promoSecondary = banners.find((b) => b.placement === 'promo_secondary');

  return (
    <div className="bg-ivory">
      {/* 1. LUXURY HERO BANNER */}
      <section className="relative min-h-[76vh] md:min-h-[82vh] w-full overflow-hidden bg-emerald-deep flex items-center">
        <Image
          src={heroBanner.imageUrl}
          alt="NATPAVI BOUTIQUE luxury Indian silk editorial"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-emerald-deep/90 via-emerald-deep/55 to-emerald-deep/15"
        />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-xl space-y-6 animate-fade-up">
            <p className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.28em] text-gold-champagne">
              <span className="inline-block h-px w-8 bg-gold" />
              {settings.brandName}
            </p>
            <h1 className="font-serif text-5xl font-medium leading-[1.05] text-ivory sm:text-6xl lg:text-7xl">
              {heroBanner.title}
            </h1>
            <p className="font-tamil italic max-w-lg border-l-2 border-gold/70 pl-4 text-lg leading-[1.8] tracking-[0.01em] text-gold-champagne/95 sm:text-xl [text-shadow:0_2px_10px_rgba(2,44,34,0.75)]">
              {heroBanner.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-3">
              <Link href={heroBanner.ctaHref} className="btn-luxury-gold px-9 py-3.5">
                {heroBanner.ctaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/visit-store" className="btn-luxury-outline-light px-7 py-3.5">
                Visit Our Store
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Luxury Promise Strip */}
      <section className="bg-emerald-deep text-gold-champagne border-b border-gold/25">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-6 sm:px-6 md:grid-cols-4 lg:px-8">
          {[
            { icon: Sparkles, title: 'Curated Luxury', desc: 'Fine silks & artisanal finishes' },
            { icon: Truck, title: 'Insured Delivery', desc: 'Across India with care' },
            { icon: ShieldCheck, title: 'Secure Payments', desc: 'Razorpay UPI, Cards & COD' },
            { icon: MapPin, title: 'Boutique Salon', desc: 'Personal fittings in-store' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-3">
              <Icon className="h-5 w-5 shrink-0 text-gold" />
              <div>
                <p className="text-xs font-medium uppercase tracking-editorial text-ivory">
                  {title}
                </p>
                <p className="text-[11px] text-gold-champagne/75">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. SHOP BY CATEGORY */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end mb-12">
          <div>
            <p className="editorial-eyebrow">Curated Wardrobe</p>
            <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-emerald-deep">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-editorial text-emerald-brand hover:text-gold-muted transition-colors"
          >
            View All {categories.length} Categories
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
          {featuredCategories.map((category) => (
            <Link
              key={category.id}
              href={`/shop?category=${encodeURIComponent(category.slug)}`}
              className="group relative aspect-[3/4] overflow-hidden rounded-sm border border-gold/20 bg-cream"
            >
              <Image
                src={category.imageUrl}
                alt={category.name}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-deep/85 via-emerald-deep/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                <h3 className="font-serif text-2xl sm:text-3xl font-medium text-ivory">
                  {category.name}
                </h3>
                <p className="mt-1 hidden text-xs text-ivory/80 sm:block line-clamp-1">
                  {category.description}
                </p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-editorial text-gold-champagne group-hover:text-gold transition-colors">
                  Explore
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* All Category Pills */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2.5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${encodeURIComponent(cat.slug)}`}
              className="rounded-sm border border-emerald-brand/15 bg-white px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-emerald-deep transition-colors hover:border-gold hover:bg-emerald-brand hover:text-ivory"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </section>

      {/* 3. NEW ARRIVALS */}
      <section className="bg-cream/80 border-y border-gold/20 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end mb-12">
            <div>
              <p className="editorial-eyebrow">Just Unveiled</p>
              <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-emerald-deep">
                New Arrivals
              </h2>
            </div>
            <Link
              href="/shop?newArrival=true"
              className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-editorial text-emerald-brand hover:text-gold-muted transition-colors"
            >
              Explore New Arrivals
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. PROMOTIONAL BANNER — PRIMARY */}
      {promoPrimary && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-sm border border-gold/30 bg-emerald-deep min-h-[420px] flex items-center">
            <Image
              src={promoPrimary.imageUrl}
              alt={promoPrimary.title}
              fill
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-deep/92 via-emerald-deep/65 to-transparent" />
            <div className="relative z-10 max-w-lg p-8 sm:p-14 space-y-5">
              <p className="editorial-eyebrow text-gold-champagne">Signature Edit</p>
              <h2 className="font-serif text-4xl sm:text-5xl font-medium text-ivory leading-tight">
                {promoPrimary.title}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-ivory/80">
                {promoPrimary.subtitle}
              </p>
              <div className="pt-2">
                <Link href={promoPrimary.ctaHref} className="btn-luxury-gold">
                  {promoPrimary.ctaLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5. BEST SELLERS */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end mb-12">
          <div>
            <p className="editorial-eyebrow">Most Coveted</p>
            <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-emerald-deep">
              Best Sellers
            </h2>
          </div>
          <Link
            href="/shop?bestSeller=true"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-editorial text-emerald-brand hover:text-gold-muted transition-colors"
          >
            Shop All Best Sellers
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. FEATURED COLLECTIONS */}
      <section className="bg-emerald-deep text-ivory py-20 border-y border-gold/25">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="editorial-eyebrow text-gold-champagne">Editorial Houses</p>
            <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-ivory">
              Featured Collections
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                title: 'Handwoven Silk Sarees',
                desc: 'Luminous Kanjeevaram drapes, tissue silks, and antique zari borders.',
                href: '/shop?category=sarees',
                img: '/images/editorial/cat-sarees.jpg',
              },
              {
                title: 'Kurtis & Salwar Suits',
                desc: 'Refined Chanderi kurtis, flowing Anarkalis, and organza dupatta sets.',
                href: '/shop?category=salwar-suits',
                img: '/images/editorial/cat-salwar-suits.jpg',
              },
              {
                title: 'Modern Eveningwear',
                desc: 'Draped silk tops, tailored co-ord sets, and contemporary silhouettes.',
                href: '/shop?category=western-wear',
                img: '/images/editorial/cat-western-dresses.jpg',
              },
            ].map((col) => (
              <Link
                key={col.title}
                href={col.href}
                className="group block overflow-hidden rounded-sm border border-gold/25 bg-emerald-brand/30"
              >
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image
                    src={col.img}
                    alt={col.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-6 space-y-2">
                  <h3 className="font-serif text-2xl font-medium text-gold-champagne">
                    {col.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-ivory/75">{col.desc}</p>
                  <span className="inline-flex items-center gap-1.5 pt-2 text-[11px] uppercase tracking-editorial text-gold">
                    Discover Collection
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. PROMOTIONAL BANNER — PHYSICAL BOUTIQUE */}
      {promoSecondary && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 overflow-hidden rounded-sm border border-gold/25 bg-white shadow-luxury lg:grid-cols-2">
            <div className="relative min-h-[340px] lg:min-h-[440px]">
              <Image
                src={promoSecondary.imageUrl}
                alt={promoSecondary.title}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-top"
              />
            </div>
            <div className="flex flex-col justify-center p-8 sm:p-14 space-y-5 bg-ivory">
              <p className="editorial-eyebrow">In-Store Experience</p>
              <h2 className="font-serif text-4xl sm:text-5xl font-medium text-emerald-deep leading-tight">
                {promoSecondary.title}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-ink/75">
                {promoSecondary.subtitle}
              </p>
              <p className="text-xs text-ink/60">
                {settings.boutiqueAddress} • {settings.storeHours}
              </p>
              <div className="pt-2">
                <Link href={promoSecondary.ctaHref} className="btn-luxury-emerald">
                  {promoSecondary.ctaLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 8. CUSTOMER TESTIMONIALS (clearly labeled placeholders) */}
      <section className="bg-cream border-t border-gold/20 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="editorial-eyebrow">Client Impressions</p>
            <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-emerald-deep">
              Voices of Elegance
            </h2>
            <p className="mt-2 text-xs text-ink/55">
              Illustrative sample reviews shown until verified client stories are added.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {SAMPLE_TESTIMONIALS.map((item) => (
              <blockquote
                key={item.author}
                className="rounded-sm border border-gold/25 bg-white p-8 shadow-card flex flex-col justify-between"
              >
                <p className="font-serif text-xl italic leading-relaxed text-emerald-deep">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <footer className="mt-6 border-t border-gold/20 pt-4">
                  <p className="text-xs font-medium uppercase tracking-editorial text-emerald-brand">
                    {item.author}
                  </p>
                  <p className="mt-0.5 text-[10px] text-ink/45">{item.note}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 9. INSTAGRAM GALLERY */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center mb-10">
          <Instagram className="h-5 w-5 text-gold-muted mb-2" />
          <p className="editorial-eyebrow">{settings.instagramHandle}</p>
          <h2 className="mt-2 font-serif text-4xl font-medium text-emerald-deep">
            Inside the Natpavi Journal
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {EDITORIAL_GALLERY.map((tile) => (
            <Link
              key={tile.src}
              href={tile.href}
              className="group relative aspect-[3/4] overflow-hidden rounded-sm border border-gold/15 bg-cream"
            >
              <Image
                src={tile.src}
                alt={tile.alt}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-emerald-deep/0 transition-colors duration-300 group-hover:bg-emerald-deep/35 flex items-center justify-center">
                <Instagram className="h-6 w-6 text-ivory opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 10. NEWSLETTER */}
      <NewsletterSection />
    </div>
  );
}
