import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { createProduct, getProducts } from '@/lib/store';
import { productSchema } from '@/lib/validation';
import { ProductQueryParams } from '@/types';

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const params: ProductQueryParams = {
      search: sp.get('search') ?? undefined,
      category: sp.get('category') ?? undefined,
      minPrice: sp.get('minPrice') ? Number(sp.get('minPrice')) : undefined,
      maxPrice: sp.get('maxPrice') ? Number(sp.get('maxPrice')) : undefined,
      size: sp.get('size') ?? undefined,
      color: sp.get('color') ?? undefined,
      sort: (sp.get('sort') as ProductQueryParams['sort']) ?? 'featured',
      newArrival: sp.get('newArrival') === 'true',
      bestSeller: sp.get('bestSeller') === 'true',
      featured: sp.get('featured') === 'true',
    };
    const products = await getProducts(params);
    return NextResponse.json({ products });
  } catch (err) {
    console.error('GET /api/products error:', err);
    return NextResponse.json({ error: 'Unable to load products.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid product details.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const created = await createProduct({
      ...parsed.data,
      discountPriceInr: parsed.data.discountPriceInr ?? null,
      isDemo: false,
    });
    return NextResponse.json({ product: created }, { status: 201 });
  } catch (err) {
    console.error('POST /api/products error:', err);
    return NextResponse.json({ error: 'Unable to create product.' }, { status: 500 });
  }
}
