export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getEffectivePrice(priceInr: number, discountPriceInr: number | null): number {
  if (discountPriceInr !== null && discountPriceInr > 0 && discountPriceInr < priceInr) {
    return discountPriceInr;
  }
  return priceInr;
}

export function getDiscountPercent(priceInr: number, discountPriceInr: number | null): number {
  if (discountPriceInr === null || discountPriceInr <= 0 || discountPriceInr >= priceInr) {
    return 0;
  }
  return Math.round(((priceInr - discountPriceInr) / priceInr) * 100);
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function sanitizeWhatsappNumber(raw: string): string {
  return raw.replace(/\D/g, '');
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string | null {
  const digits = sanitizeWhatsappNumber(whatsappNumber);
  if (digits.length < 8) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export const COLOR_SWATCH_MAP: Record<string, string> = {
  Emerald: '#064E3B',
  'Deep Green': '#022C22',
  Gold: '#D4AF37',
  Champagne: '#E8D5A3',
  Ivory: '#F8F4E8',
  Pearl: '#F3EFE4',
  Maroon: '#5E1A24',
  Ruby: '#7B1E2E',
  Obsidian: '#1D1F1E',
  Sage: '#7B9483',
  Rose: '#C99B9A',
  Bronze: '#8E6D3B',
  Teal: '#0F5257',
  Navy: '#1C2E4A',
  Plum: '#4B2840',
  Sand: '#D7C4A3',
};

export const ORDER_STATUS_STEPS = [
  'placed',
  'confirmed',
  'packed',
  'shipped',
  'delivered',
] as const;

export const ORDER_STATUS_LABEL: Record<string, string> = {
  placed: 'Order Placed',
  confirmed: 'Confirmed',
  packed: 'Packed with Care',
  shipped: 'Dispatched',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};
