import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import {
  createOrder,
  getOrders,
  getOrdersByCustomer,
  getProductById,
  getSettings,
} from '@/lib/store';
import { getEffectivePrice } from '@/lib/format';
import { checkoutSchema } from '@/lib/validation';
import { OrderItem } from '@/types';

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  const orders =
    user.role === 'admin'
      ? await getOrders()
      : await getOrdersByCustomer(user.email, user.id);
  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please verify your checkout details.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const settings = await getSettings();
    if (parsed.data.paymentMethod === 'cod' && !settings.codEnabled) {
      return NextResponse.json(
        { error: 'Cash on Delivery is currently disabled.' },
        { status: 400 }
      );
    }

    const user = await getSessionUser();

    // Compute authoritative prices strictly on the server
    const items: OrderItem[] = [];
    let subtotalInr = 0;
    for (const line of parsed.data.items) {
      const product = await getProductById(line.productId);
      if (!product) {
        return NextResponse.json(
          { error: `Selected product is no longer available.` },
          { status: 400 }
        );
      }
      if (product.stockQuantity < line.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${product.name}. Only ${product.stockQuantity} remaining.` },
          { status: 400 }
        );
      }
      const unitPriceInr = getEffectivePrice(product.priceInr, product.discountPriceInr);
      subtotalInr += unitPriceInr * line.quantity;
      items.push({
        productId: product.id,
        name: product.name,
        slug: product.slug,
        imageUrl: product.images[0] || '/images/editorial/cat-sarees.jpg',
        sku: product.sku,
        size: line.size,
        color: line.color,
        quantity: line.quantity,
        unitPriceInr,
      });
    }

    const shippingInr =
      subtotalInr >= settings.freeShippingThresholdInr ? 0 : settings.flatShippingFeeInr;
    const totalInr = subtotalInr + shippingInr;

    const order = await createOrder({
      customerId: user?.id ?? null,
      customerName: parsed.data.customerName,
      customerEmail: parsed.data.customerEmail,
      customerPhone: parsed.data.customerPhone,
      shippingAddress: parsed.data.shippingAddress,
      items,
      subtotalInr,
      shippingInr,
      totalInr,
      paymentMethod: parsed.data.paymentMethod,
      paymentStatus: parsed.data.paymentMethod === 'cod' ? 'cod_pending' : 'pending',
      orderStatus: parsed.data.paymentMethod === 'cod' ? 'confirmed' : 'placed',
      notes: parsed.data.notes,
      isDemoOrder: true,
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    console.error('POST /api/orders error:', err);
    return NextResponse.json({ error: 'Could not place order.' }, { status: 500 });
  }
}
