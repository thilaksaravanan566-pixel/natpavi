import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import {
  getBanners,
  getCategories,
  getContactMessages,
  getCustomers,
  getNewsletterSubscribers,
  getOrders,
  getProducts,
  getSettings,
} from '@/lib/store';

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
  }

  const [
    products,
    categories,
    orders,
    allCustomers,
    banners,
    settings,
    newsletter,
    contacts,
  ] = await Promise.all([
    getProducts(),
    getCategories(),
    getOrders(),
    getCustomers(),
    getBanners(),
    getSettings(),
    getNewsletterSubscribers(),
    getContactMessages(),
  ]);
  const customers = allCustomers.map((c) => ({
    id: c.id,
    fullName: c.fullName,
    email: c.email,
    phone: c.phone,
    role: c.role,
    createdAt: c.createdAt,
  }));

  const validOrders = orders.filter((o) => o.orderStatus !== 'cancelled');
  const totalRevenueInr = validOrders.reduce((sum, o) => sum + o.totalInr, 0);
  const lowStockProducts = products.filter((p) => p.stockQuantity <= 5);

  const revenueByCategory: Record<string, number> = {};
  for (const order of validOrders) {
    for (const item of order.items) {
      const prod = products.find((p) => p.id === item.productId);
      const key = prod?.categoryName ?? 'Other';
      revenueByCategory[key] = (revenueByCategory[key] ?? 0) + item.unitPriceInr * item.quantity;
    }
  }

  return NextResponse.json({
    metrics: {
      totalRevenueInr,
      totalOrders: orders.length,
      totalProducts: products.length,
      totalCategories: categories.length,
      totalCustomers: customers.length,
      lowStockCount: lowStockProducts.length,
      newsletterCount: newsletter.length,
    },
    revenueByCategory,
    products,
    categories,
    orders,
    customers,
    banners,
    settings,
    newsletter,
    contacts,
  });
}
