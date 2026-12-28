import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { deleteBanner } from '@/lib/store';

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
  }
  const { id } = await context.params;
  if (!(await deleteBanner(id))) {
    return NextResponse.json({ error: 'Banner not found.' }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
