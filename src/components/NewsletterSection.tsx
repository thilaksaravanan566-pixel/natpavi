'use client';

import { useState } from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';

export function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus('loading');
    setMessage('');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus('error');
        setMessage(data.error || 'Could not subscribe.');
      } else {
        setStatus('success');
        setMessage(data.message || 'You are now on the Natpavi private list.');
        setEmail('');
      }
    } catch {
      setStatus('error');
      setMessage('Unable to subscribe right now. Please try again.');
    }
  }

  return (
    <section className="relative overflow-hidden bg-cream border-t border-gold/25 py-20">
      <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
        <div className="inline-flex items-center gap-2 text-gold-muted mb-3">
          <Sparkles className="h-3.5 w-3.5" />
          <span className="editorial-eyebrow">The Private List</span>
        </div>
        <h2 className="font-serif text-4xl sm:text-5xl font-medium text-emerald-deep">
          Letters from Natpavi
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-ink/70">
          Receive early access to seasonal silk releases, bridal trunk shows, and
          private boutique styling invitations.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center"
        >
          <input
            type="email"
            required
            aria-label="Email address for newsletter"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email address"
            className="luxury-input sm:max-w-sm bg-white py-3"
          />
          <button
            type="submit"
            disabled={status === 'loading'}
            className="btn-luxury-emerald shrink-0 py-3 px-8"
          >
            {status === 'loading' ? 'Subscribing...' : 'Subscribe'}
          </button>
        </form>

        {message && (
          <p
            className={`mt-4 inline-flex items-center gap-1.5 text-xs ${
              status === 'success' ? 'text-emerald-brand font-medium' : 'text-red-700'
            }`}
          >
            {status === 'success' && <CheckCircle2 className="h-4 w-4 text-gold-muted" />}
            {message}
          </p>
        )}
      </div>
    </section>
  );
}
