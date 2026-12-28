import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getBanners, upsertBanner } from '@/lib/store';
import { bannerSchema } from '@/lib/validation';

export async function GET() {
  return NextResponse.json({ banners: await getBanners() });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
  }
  try {
    const body = await req.json();
    const parsed = bannerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid banner details.' }, { status: 400 });
    }
    const banner = await upsertBanner({ ...parsed.data, id: body.id });
    return NextResponse.json({ banner });
  } catch (err) {
    console.error('POST /api/banners error:', err);
    return NextResponse.json({ error: 'Unable to save banner.' }, { status: 500 });
  }
}
