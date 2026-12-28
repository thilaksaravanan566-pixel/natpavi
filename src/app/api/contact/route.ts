import { NextRequest, NextResponse } from 'next/server';
import { addContactMessage } from '@/lib/store';
import { contactSchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please complete all fields (message min 10 characters).' },
        { status: 400 }
      );
    }
    await addContactMessage(parsed.data);
    return NextResponse.json({
      received: true,
      message: 'Thank you for reaching out. Our boutique concierge will respond shortly.',
    });
  } catch (err) {
    console.error('POST /api/contact error:', err);
    return NextResponse.json({ error: 'Could not send message.' }, { status: 500 });
  }
}
