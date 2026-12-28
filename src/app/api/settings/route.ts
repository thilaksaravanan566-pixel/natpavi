import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getSettings, updateSettings } from '@/lib/store';
import { settingsSchema } from '@/lib/validation';

export async function GET() {
  return NextResponse.json({ settings: await getSettings() });
}

export async function PUT(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
  }
  try {
    const body = await req.json();
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid store settings.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const updated = await updateSettings(parsed.data);
    return NextResponse.json({ settings: updated });
  } catch (err) {
    console.error('PUT /api/settings error:', err);
    return NextResponse.json({ error: 'Unable to update store settings.' }, { status: 500 });
  }
}
