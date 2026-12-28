import { NextRequest, NextResponse } from 'next/server';
import { getRazorpayClient, isRazorpayConfigured, isRazorpayTestMode } from '@/lib/razorpay';
import { getOrders, updateOrder } from '@/lib/store';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { orderId?: string };
    if (!body.orderId) {
      return NextResponse.json({ error: 'Order ID is required.' }, { status: 400 });
    }

    const order = (await getOrders()).find((o) => o.id === body.orderId);
    if (!order) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    }

    const razorpay = getRazorpayClient();
    if (!razorpay || !isRazorpayConfigured()) {
      return NextResponse.json({
        configured: false,
        testMode: true,
        message:
          'Razorpay test keys are not configured yet. Set NEXT_PUBLIC_RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local to enable live/test Razorpay checkout.',
        amountPaise: order.totalInr * 100,
        currency: 'INR',
        orderNumber: order.orderNumber,
      });
    }

    const rzpOrder = await razorpay.orders.create({
      amount: order.totalInr * 100,
      currency: 'INR',
      receipt: order.orderNumber,
      notes: {
        storeOrderId: order.id,
        storeOrderNumber: order.orderNumber,
      },
    });

    await updateOrder(order.id, { razorpayOrderId: rzpOrder.id });

    return NextResponse.json({
      configured: true,
      testMode: isRazorpayTestMode(),
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      razorpayOrderId: rzpOrder.id,
      amountPaise: rzpOrder.amount,
      currency: rzpOrder.currency,
      orderNumber: order.orderNumber,
    });
  } catch (err) {
    console.error('POST /api/razorpay/create-order error:', err);
    return NextResponse.json({ error: 'Could not initialize Razorpay payment.' }, { status: 500 });
  }
}
