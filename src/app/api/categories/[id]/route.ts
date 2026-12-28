import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { deleteCategory } from '@/lib/store';

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
  }
  const { id } = await context.params;
  if (!(await deleteCategory(id))) {
    return NextResponse.json({ error: 'Category not found.' }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
