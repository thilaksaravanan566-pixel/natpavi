'use client';

import { useStore } from './StoreProvider';
import { cn } from '@/lib/format';

export function ToastContainer() {
  const { toasts } = useStore();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 left-5 z-50 flex flex-col gap-2 max-w-xs sm:max-w-sm"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            'rounded-sm border px-4 py-3 text-xs font-medium tracking-wide shadow-luxury animate-fade-up',
            toast.tone === 'gold' &&
              'border-gold/60 bg-emerald-deep text-gold-champagne',
            toast.tone === 'emerald' &&
              'border-emerald-brand/30 bg-ivory text-emerald-deep',
            toast.tone === 'error' &&
              'border-red-300 bg-red-950 text-red-100'
          )}
        >
          {toast.text}
        </div>
      ))}
    </div>
  );
}
