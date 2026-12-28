import { NextRequest, NextResponse } from 'next/server';
import { hashPassword, isHttps, setSessionCookie } from '@/lib/auth';
import { createCustomer, findCustomerByEmail } from '@/lib/store';
import { registerSchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please complete all required fields (password min 8 chars).' },
        { status: 400 }
      );
    }

    const existing = await findCustomerByEmail(parsed.data.email);
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 }
      );
    }

    const customer = await createCustomer({
      fullName: parsed.data.fullName,
      email: parsed.data.email,
      phone: parsed.data.phone,
      passwordHash: hashPassword(parsed.data.password),
    });

    const sessionUser = {
      id: customer.id,
      email: customer.email,
      fullName: customer.fullName,
      phone: customer.phone,
      role: 'customer' as const,
    };
    await setSessionCookie(sessionUser, isHttps(req));

    return NextResponse.json({ user: sessionUser }, { status: 201 });
  } catch (err) {
    console.error('POST /api/auth/register error:', err);
    return NextResponse.json({ error: 'Unable to create account.' }, { status: 500 });
  }
}
