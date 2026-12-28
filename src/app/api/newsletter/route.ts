import { NextRequest, NextResponse } from 'next/server';
import { addNewsletterSubscriber } from '@/lib/store';
import { newsletterSchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    await addNewsletterSubscriber(parsed.data.email);
    return NextResponse.json({
      subscribed: true,
      message: 'Welcome to the Natpavi private list.',
    });
  } catch (err) {
    console.error('POST /api/newsletter error:', err);
    return NextResponse.json({ error: 'Subscription failed.' }, { status: 500 });
  }
}
