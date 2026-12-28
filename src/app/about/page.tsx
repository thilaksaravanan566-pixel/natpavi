import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Discover the philosophy, craftsmanship, and timeless elegance behind NATPAVI BOUTIQUE.',
};

export default function AboutPage() {
  return (
    <div className="bg-ivory">
      <section className="relative bg-emerald-deep py-24 text-center text-ivory overflow-hidden border-b border-gold/30">
        <div className="mx-auto max-w-3xl px-4 space-y-5">
          <p className="editorial-eyebrow text-gold-champagne">Our Story</p>
          <h1 className="font-serif text-5xl sm:text-6xl font-medium">
            Elegance in Every Thread.
          </h1>
          <p className="text-base leading-relaxed text-ivory/80 font-light">
            Born from a reverence for fine Indian textiles and modern femininity, NATPAVI BOUTIQUE unites heirloom weaves with contemporary silhouettes crafted to endure beyond passing seasons.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-center">
          <div className="relative aspect-[4/5] overflow-hidden rounded-sm border border-gold/25 bg-cream shadow-luxury">
            <Image
              src="/images/editorial/cat-kurtis.jpg"
              alt="NATPAVI BOUTIQUE craftsmanship"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-top"
            />
          </div>
          <div className="space-y-6">
            <p className="editorial-eyebrow">The Philosophy</p>
            <h2 className="font-serif text-4xl font-medium text-emerald-deep leading-tight">
              Grace that transforms every moment
            </h2>
            <p className="text-sm leading-relaxed text-ink/80">
              Like the delicate golden butterfly woven into our emblem, Natpavi celebrates quiet transformation—the confidence a woman carries when she wears garments chosen with intention, proportion, and artistry.
            </p>
            <p className="text-sm leading-relaxed text-ink/80">
              From handwoven Kanjeevaram and tissue silk sarees to refined Chanderi kurtis, regal Anarkali salwar suits, and tailored silk co-ord sets, every piece is curated for both our online patrons and guests visiting our physical boutique salon.
            </p>
            <div className="gold-hairline my-6" />
            <div className="grid grid-cols-2 gap-6">
              <div>
                <Sparkles className="h-5 w-5 text-gold-muted mb-2" />
                <h3 className="font-serif text-xl text-emerald-deep">Artisanal Textiles</h3>
                <p className="mt-1 text-xs text-ink/65">
                  Focus on natural silks, zari craftsmanship, and tactile finishes.
                </p>
              </div>
              <div>
                <Sparkles className="h-5 w-5 text-gold-muted mb-2" />
                <h3 className="font-serif text-xl text-emerald-deep">Personal Styling</h3>
                <p className="mt-1 text-xs text-ink/65">
                  Attentive guidance online, via WhatsApp, and in-store.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-4 pt-4">
              <Link href="/shop" className="btn-luxury-emerald">
                Explore Collection
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/visit-store" className="btn-luxury-outline">
                Visit Our Store
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
