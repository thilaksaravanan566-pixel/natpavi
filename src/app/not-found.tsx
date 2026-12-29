import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function NotFound() {
  return (
    <section className="flex min-h-[70vh] flex-col items-center justify-center bg-ivory px-4 py-20 text-center">
      <p className="editorial-eyebrow">Page Not Found</p>
      <h1 className="mt-3 font-serif text-7xl font-medium text-emerald-deep sm:text-8xl">
        404
      </h1>
      <div className="gold-hairline my-6 w-24" />
      <p className="max-w-md text-sm leading-relaxed text-ink/75">
        The creation or page you are looking for may have moved or is no longer
        available. Explore our latest curated collections instead.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <Link href="/shop" className="btn-luxury-emerald">
          Shop All Collections
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link href="/" className="btn-luxury-outline">
          Return Home
        </Link>
      </div>
    </section>
  );
}
