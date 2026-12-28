'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MessageCircle, X } from 'lucide-react';
import { useStore } from './StoreProvider';
import { buildWhatsAppUrl } from '@/lib/format';

export function WhatsAppButton() {
  const { settings } = useStore();
  const [openInfo, setOpenInfo] = useState(false);

  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Hello NATPAVI BOUTIQUE, I would like to enquire about your latest collection, sizes, or placing an order.'
  );

  if (waUrl) {
    return (
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Natpavi Boutique on WhatsApp"
        className="fixed bottom-5 right-5 z-40 flex h-13 w-13 items-center justify-center rounded-full bg-emerald-brand text-gold-champagne border border-gold/60 shadow-luxury transition-all duration-300 hover:scale-105 hover:bg-emerald-deep hover:text-gold"
        style={{ height: 54, width: 54 }}
      >
        <MessageCircle className="h-6 w-6" />
      </a>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {openInfo && (
        <div className="mb-3 w-72 rounded-sm border border-gold/35 bg-ivory p-4 text-ink shadow-luxury">
          <div className="flex items-start justify-between gap-2">
            <h4 className="font-serif text-lg font-medium text-emerald-deep">
              WhatsApp Concierge
            </h4>
            <button
              type="button"
              onClick={() => setOpenInfo(false)}
              aria-label="Close WhatsApp info"
              className="text-ink/50 hover:text-emerald-deep"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-ink/75">
            The official boutique WhatsApp number has not been configured yet.
            No placeholder number is dialed. Administrators can add it anytime in
            Store Settings.
          </p>
          <Link
            href="/admin"
            onClick={() => setOpenInfo(false)}
            className="mt-3 inline-block text-[11px] font-medium uppercase tracking-editorial text-emerald-brand underline underline-offset-4 hover:text-gold-muted"
          >
            Configure in Admin →
          </Link>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpenInfo((prev) => !prev)}
        aria-label="WhatsApp Concierge"
        className="flex items-center justify-center rounded-full bg-emerald-brand text-gold-champagne border border-gold/60 shadow-luxury transition-all duration-300 hover:scale-105 hover:bg-emerald-deep hover:text-gold"
        style={{ height: 54, width: 54 }}
      >
        <MessageCircle className="h-6 w-6" />
      </button>
    </div>
  );
}
