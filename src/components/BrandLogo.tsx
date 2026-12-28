'use client';

import { useState } from 'react';
import { cn } from '@/lib/format';

interface BrandLogoProps {
  /** Height class controlling display size while strictly preserving natural aspect ratio */
  heightClass?: string;
  /** Width class controlling display size with automatic proportional height (omits w-auto) */
  widthClass?: string;
  className?: string;
  variant?: 'header' | 'footer' | 'hero';
}

/**
 * Displays the official uploaded Natpavi Boutique logo verbatim from
 * `/images/natpavi-logo.png`. Preserves original aspect ratio, colours,
 * and proportions with zero cropping, distortion, or recreation.
 */
export function BrandLogo({
  heightClass = 'h-12 md:h-14',
  widthClass,
  className,
  variant = 'header',
}: BrandLogoProps) {
  const [imageFailed, setImageFailed] = useState(false);

  if (imageFailed) {
    return (
      <span
        className={cn(
          'inline-flex flex-col leading-none select-none',
          variant === 'footer' ? 'items-start' : 'items-center',
          className
        )}
      >
        <span
          className={cn(
            'font-serif font-medium uppercase tracking-[0.26em] text-gold-champagne',
            variant === 'footer' ? 'text-2xl md:text-3xl' : 'text-lg sm:text-xl md:text-2xl'
          )}
        >
          NATPAVI
        </span>
        <span className="mt-1 text-[9px] uppercase tracking-[0.38em] text-gold/80">
          Boutique
        </span>
      </span>
    );
  }

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src="/images/natpavi-logo.png"
      alt="NATPAVI BOUTIQUE"
      onError={() => setImageFailed(true)}
      className={cn(
        'block object-contain select-none',
        !widthClass?.includes('max-w-none') && 'max-w-full',
        widthClass ? `${widthClass} h-auto` : cn('w-auto', heightClass),
        className
      )}
    />
  );
}
