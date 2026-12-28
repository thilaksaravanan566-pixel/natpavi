'use client';

import { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useStore } from '@/components/StoreProvider';
import { buildWhatsAppUrl } from '@/lib/format';

export default function ContactPage() {
  const { settings } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Styling & Sizing Enquiry');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Hello NATPAVI BOUTIQUE, I have an enquiry regarding your collection.'
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('loading');
    setFeedback('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus('error');
        setFeedback(data.error || 'Could not send message.');
      } else {
        setStatus('success');
        setFeedback(data.message);
        setName('');
        setEmail('');
        setPhone('');
        setMessage('');
      }
    } catch {
      setStatus('error');
      setFeedback('Unable to send message right now.');
    }
  }

  return (
    <div className="bg-ivory min-h-screen">
      <section className="bg-emerald-deep py-16 text-center text-ivory border-b border-gold/25">
        <div className="mx-auto max-w-2xl px-4">
          <p className="editorial-eyebrow text-gold-champagne">Client Concierge</p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-medium">
            Contact Us
          </h1>
          <p className="mt-3 text-sm text-ivory/75">
            Reach out for bespoke sizing guidance, bridal consultations, or order assistance.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <div className="luxury-card p-8 space-y-6 bg-cream/60">
            <h2 className="font-serif text-3xl text-emerald-deep">Boutique Details</h2>
            <ul className="space-y-4 text-sm text-ink/80">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 shrink-0 text-gold-muted mt-0.5" />
                <div>
                  <p className="text-xs uppercase tracking-editorial text-emerald-deep font-medium">Address</p>
                  <p className="mt-0.5">{settings.boutiqueAddress}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="h-5 w-5 shrink-0 text-gold-muted mt-0.5" />
                <div>
                  <p className="text-xs uppercase tracking-editorial text-emerald-deep font-medium">Phone</p>
                  <p className="mt-0.5">{settings.contactPhone}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="h-5 w-5 shrink-0 text-gold-muted mt-0.5" />
                <div>
                  <p className="text-xs uppercase tracking-editorial text-emerald-deep font-medium">Email</p>
                  <p className="mt-0.5">{settings.contactEmail}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="h-5 w-5 shrink-0 text-gold-muted mt-0.5" />
                <div>
                  <p className="text-xs uppercase tracking-editorial text-emerald-deep font-medium">Opening Hours</p>
                  <p className="mt-0.5">{settings.storeHours}</p>
                </div>
              </li>
            </ul>

            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-luxury-emerald w-full"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
              </a>
            )}
          </div>
        </div>

        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="luxury-card p-8 sm:p-10 space-y-5">
            <h2 className="font-serif text-3xl text-emerald-deep">Send a Note</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs uppercase tracking-editorial text-ink/70 mb-1.5">
                  Full Name *
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-editorial text-ink/70 mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-editorial text-ink/70 mb-1.5">
                  Phone (Optional)
                </label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-editorial text-ink/70 mb-1.5">
                  Subject
                </label>
                <input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="luxury-input"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-editorial text-ink/70 mb-1.5">
                Message *
              </label>
              <textarea
                required
                rows={5}
                minLength={10}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="luxury-input"
                placeholder="Tell us about the occasion, piece, or sizing question..."
              />
            </div>

            {feedback && (
              <p
                className={`flex items-center gap-2 rounded-sm border px-4 py-3 text-xs ${
                  status === 'success'
                    ? 'border-gold/40 bg-emerald-soft text-emerald-deep'
                    : 'border-red-200 bg-red-50 text-red-800'
                }`}
              >
                {status === 'success' && <CheckCircle2 className="h-4 w-4 text-emerald-brand" />}
                {feedback}
              </p>
            )}

            <button type="submit" disabled={status === 'loading'} className="btn-luxury-emerald px-10 py-3.5">
              {status === 'loading' ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
