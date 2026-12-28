import type { Metadata } from 'next';
import Link from 'next/link';
import { Clock, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react';
import { getSettings } from '@/lib/store';
import { buildWhatsAppUrl } from '@/lib/format';

export const metadata: Metadata = {
  title: 'Visit Our Store',
  description:
    'Plan your visit to the NATPAVI BOUTIQUE flagship store for personalized styling and bridal fittings.',
};

export const dynamic = 'force-dynamic';

export default async function VisitStorePage() {
  const settings = await getSettings();
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Hello NATPAVI BOUTIQUE, I would like to book an in-store styling visit.'
  );

  const hasRealAddress = Boolean(
    settings.boutiqueAddress && !settings.boutiqueAddress.includes('Placeholder')
  );

  const directionsHref =
    settings.mapsDirectionsUrl ||
    (hasRealAddress
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          settings.boutiqueAddress
        )}`
      : '');

  const mapsEmbedSrc =
    settings.mapsEmbedUrl ||
    (hasRealAddress
      ? `https://maps.google.com/maps?q=${encodeURIComponent(
          settings.boutiqueAddress
        )}&output=embed`
      : '');

  return (
    <div className="bg-ivory min-h-screen">
      <section className="bg-emerald-deep py-16 text-center text-ivory border-b border-gold/25">
        <div className="mx-auto max-w-2xl px-4 space-y-3">
          <p className="editorial-eyebrow text-gold-champagne">Physical Salon</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium">
            Visit Our Store
          </h1>
          <p className="text-sm text-ivory/75">
            Experience our silks, zari embroidery, and personalized bridal fittings in person.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <div className="luxury-card p-8 space-y-6">
            <h2 className="font-serif text-3xl text-emerald-deep">
              {settings.brandName}
            </h2>
            <p className="text-xs italic font-serif text-gold-muted text-lg">
              {settings.tagline}
            </p>

            <ul className="space-y-5 text-sm text-ink/80">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 shrink-0 text-gold-muted mt-0.5" />
                <div>
                  <p className="text-[11px] uppercase tracking-editorial text-emerald-deep font-medium">
                    Boutique Address
                  </p>
                  <p className="mt-1">{settings.boutiqueAddress}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="h-5 w-5 shrink-0 text-gold-muted mt-0.5" />
                <div>
                  <p className="text-[11px] uppercase tracking-editorial text-emerald-deep font-medium">
                    Store Opening Hours
                  </p>
                  <p className="mt-1">{settings.storeHours}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="h-5 w-5 shrink-0 text-gold-muted mt-0.5" />
                <div>
                  <p className="text-[11px] uppercase tracking-editorial text-emerald-deep font-medium">
                    Contact Number
                  </p>
                  <p className="mt-1">{settings.contactPhone}</p>
                </div>
              </li>
            </ul>

            <div className="space-y-3 pt-2">
              {directionsHref ? (
                <a
                  href={directionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-luxury-emerald w-full"
                >
                  <Navigation className="h-4 w-4" />
                  Get Directions
                </a>
              ) : (
                <Link href="/admin" className="btn-luxury-outline w-full">
                  <Navigation className="h-4 w-4" />
                  Set Store Address in Admin
                </Link>
              )}

              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-luxury-outline w-full"
                >
                  <MessageCircle className="h-4 w-4" />
                  Book Visit on WhatsApp
                </a>
              ) : (
                <Link href="/contact" className="btn-luxury-outline w-full">
                  <MessageCircle className="h-4 w-4" />
                  Enquire About Appointments
                </Link>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="luxury-card overflow-hidden h-full min-h-[420px] flex flex-col">
            {mapsEmbedSrc ? (
              <iframe
                title="NATPAVI BOUTIQUE Google Maps Location"
                src={mapsEmbedSrc}
                className="w-full flex-1 min-h-[420px] border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center bg-cream p-10 text-center">
                <MapPin className="h-12 w-12 text-gold-muted mb-4" />
                <h3 className="font-serif text-3xl text-emerald-deep">
                  Google Maps Integration Ready
                </h3>
                <p className="mt-3 max-w-md text-sm text-ink/70">
                  No real boutique location has been set yet. Once you have your official boutique address and Google Maps embed URL, add them inside{' '}
                  <strong className="text-emerald-deep">Admin Dashboard → Store Settings</strong>{' '}
                  (or <code className="text-xs bg-white px-1.5 py-0.5 border border-gold/25 rounded-sm">.env.local</code>) and the interactive map will appear here immediately.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
