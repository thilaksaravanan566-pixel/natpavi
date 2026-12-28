import { NextRequest, NextResponse } from 'next/server';
import { getOrderByNumber } from '@/lib/store';

export async function GET(req: NextRequest) {
  const orderNumber = req.nextUrl.searchParams.get('orderNumber')?.trim();
  const email = req.nextUrl.searchParams.get('email')?.trim().toLowerCase();

  if (!orderNumber) {
    return NextResponse.json({ error: 'Please provide an order number.' }, { status: 400 });
  }

  const order = await getOrderByNumber(orderNumber);
  if (!order) {
    return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  }

  if (email && order.customerEmail.toLowerCase() !== email) {
    return NextResponse.json(
      { error: 'Order number and email do not match.' },
      { status: 404 }
    );
  }

  // Return safe tracking summary without exposing unnecessary PII when queried without email match
  return NextResponse.json({
    order: {
      orderNumber: order.orderNumber,
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      totalInr: order.totalInr,
      trackingNumber: order.trackingNumber || '',
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      items: order.items,
      city: order.shippingAddress.city,
      state: order.shippingAddress.state,
    },
  });
}
