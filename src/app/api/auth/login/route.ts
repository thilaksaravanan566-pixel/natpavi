import { NextRequest, NextResponse } from 'next/server';
import {
  getAdminEnvCredentials,
  isHttps,
  setSessionCookie,
  verifyPassword,
} from '@/lib/auth';
import { findCustomerByEmail } from '@/lib/store';
import { loginSchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Please enter valid credentials.' }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase().trim();
    const password = parsed.data.password;

    // 1. Check authorized admin credentials (from env in production, demo default locally)
    const adminCreds = getAdminEnvCredentials();
    if (email === adminCreds.email && password === adminCreds.password) {
      const adminUser = {
        id: 'admin-owner',
        email: adminCreds.email,
        fullName: 'Natpavi Boutique Admin',
        phone: '',
        role: 'admin' as const,
      };
      await setSessionCookie(adminUser, isHttps(req));
      return NextResponse.json({ user: adminUser });
    }

    // 2. Check registered customer accounts
    const customer = await findCustomerByEmail(email);
    if (customer && customer.passwordHash && verifyPassword(password, customer.passwordHash)) {
      const sessionUser = {
        id: customer.id,
        email: customer.email,
        fullName: customer.fullName,
        phone: customer.phone,
        role: customer.role,
      };
      await setSessionCookie(sessionUser, isHttps(req));
      return NextResponse.json({ user: sessionUser });
    }

    return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
  } catch (err) {
    console.error('POST /api/auth/login error:', err);
    return NextResponse.json({ error: 'Sign-in failed.' }, { status: 500 });
  }
}
