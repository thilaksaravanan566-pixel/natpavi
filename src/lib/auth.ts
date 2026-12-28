import crypto from 'crypto';
import { cookies } from 'next/headers';
import { SessionUser } from '@/types';

const COOKIE_NAME = 'natpavi_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    'natpavi-local-dev-secret-change-in-production-min-32'
  );
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

interface SignedPayload {
  user: SessionUser;
  exp: number;
}

export function signSessionToken(user: SessionUser): string {
  const payload: SignedPayload = {
    user,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const data = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(data)
    .digest('base64url');
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionUser | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  if (!data || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(data)
    .digest('base64url');

  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as SignedPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    if (!parsed.user?.id || !parsed.user?.email || !parsed.user?.role) return null;
    return parsed.user;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(COOKIE_NAME)?.value;
  return verifySessionToken(raw);
}

export async function setSessionCookie(
  user: SessionUser,
  isHttpsRequest = false
): Promise<void> {
  const cookieStore = await cookies();
  const token = signSessionToken(user);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || '';
  const shouldSecure =
    isHttpsRequest ||
    (process.env.NODE_ENV === 'production' && siteUrl.startsWith('https://'));

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: shouldSecure,
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function isHttps(req: Request): boolean {
  const proto = req.headers.get('x-forwarded-proto');
  if (proto) return proto.split(',')[0].trim() === 'https';
  return req.url.startsWith('https://');
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export function getAdminEnvCredentials(): { email: string; password: string } {
  return {
    email: (process.env.ADMIN_EMAIL || 'admin@natpaviboutique.example').toLowerCase(),
    password: process.env.ADMIN_PASSWORD || 'NatpaviAdminDemo2026!',
  };
}
