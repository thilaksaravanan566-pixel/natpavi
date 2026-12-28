'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  BarChart3,
  Edit3,
  FolderKanban,
  Image as ImageIcon,
  LogOut,
  Package,
  Plus,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { useStore } from './StoreProvider';
import { formatInr, formatShortDate, ORDER_STATUS_LABEL } from '@/lib/format';
import { Banner, Category, ContactMessage, NewsletterSubscriber, Order, Product, StoreSettings } from '@/types';

interface AdminOverview {
  metrics: {
    totalRevenueInr: number;
    totalOrders: number;
    totalProducts: number;
    totalCategories: number;
    totalCustomers: number;
    lowStockCount: number;
    newsletterCount: number;
  };
  revenueByCategory: Record<string, number>;
  products: Product[];
  categories: Category[];
  orders: Order[];
  customers: Array<{
    id: string;
    fullName: string;
    email: string;
    phone: string;
    role: string;
    createdAt: string;
  }>;
  banners: Banner[];
  settings: StoreSettings;
  newsletter: NewsletterSubscriber[];
  contacts: ContactMessage[];
}

type TabKey =
  | 'overview'
  | 'products'
  | 'categories'
  | 'orders'
  | 'customers'
  | 'banners'
  | 'settings';

const EMPTY_PRODUCT_FORM = {
  id: '',
  name: '',
  description: '',
  priceInr: '',
  discountPriceInr: '',
  categorySlug: 'sarees',
  images: '/images/editorial/cat-sarees.jpg',
  sizes: 'XS, S, M, L, XL',
  colors: 'Emerald, Gold',
  fabricDetails: '',
  stockQuantity: '10',
  sku: '',
  isFeatured: false,
  isNewArrival: true,
  isBestSeller: false,
};

export function AdminDashboardClient() {
  const { user, setUser, setSettings, showToast } = useStore();
  const [tab, setTab] = useState<TabKey>('overview');
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(false);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Product modal/form state
  const [showProductForm, setShowProductForm] = useState(false);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [uploading, setUploading] = useState(false);

  // Category form state
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catImg, setCatImg] = useState('/images/editorial/cat-sarees.jpg');

  // Settings form state
  const [settingsForm, setSettingsForm] = useState<StoreSettings | null>(null);

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/overview', { cache: 'no-store' });
      if (res.ok) {
        const json = (await res.json()) as AdminOverview;
        setData(json);
        setSettingsForm(json.settings);
      } else {
        setData(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchOverview();
    }
  }, [user, fetchOverview]);

  async function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const json = await res.json();
      if (!res.ok) {
        setLoginError(json.error || 'Invalid credentials.');
      } else if (json.user?.role !== 'admin') {
        setLoginError('This account does not have administrator privileges.');
      } else {
        setUser(json.user);
        showToast('Signed in to Natpavi Admin', 'gold');
        setLoginPassword('');
      }
    } catch {
      setLoginError('Network error while signing in.');
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setData(null);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || 'Upload failed', 'error');
      } else {
        const current = productForm.images
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        setProductForm((prev) => ({
          ...prev,
          images: [...current, json.url].join(', '),
        }));
        showToast('Image uploaded successfully', 'gold');
      }
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      name: productForm.name,
      description: productForm.description,
      priceInr: Number(productForm.priceInr),
      discountPriceInr: productForm.discountPriceInr ? Number(productForm.discountPriceInr) : null,
      categorySlug: productForm.categorySlug,
      images: productForm.images.split(',').map((s) => s.trim()).filter(Boolean),
      sizes: productForm.sizes.split(',').map((s) => s.trim()).filter(Boolean),
      colors: productForm.colors.split(',').map((s) => s.trim()).filter(Boolean),
      fabricDetails: productForm.fabricDetails,
      stockQuantity: Number(productForm.stockQuantity),
      sku: productForm.sku,
      isFeatured: productForm.isFeatured,
      isNewArrival: productForm.isNewArrival,
      isBestSeller: productForm.isBestSeller,
    };

    const url = productForm.id ? `/api/products/${productForm.id}` : '/api/products';
    const method = productForm.id ? 'PATCH' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      showToast(json.error || 'Failed to save product', 'error');
      return;
    }
    showToast(productForm.id ? 'Product updated' : 'Product created', 'gold');
    setShowProductForm(false);
    setProductForm(EMPTY_PRODUCT_FORM);
    fetchOverview();
  }

  async function handleDeleteProduct(id: string) {
    if (!confirm('Delete this product permanently?')) return;
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('Product deleted', 'emerald');
      fetchOverview();
    }
  }

  async function handleQuickStock(product: Product, stockQuantity: number) {
    const res = await fetch(`/api/products/${product.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stockQuantity: Math.max(0, stockQuantity) }),
    });
    if (res.ok) {
      showToast(`Updated stock for ${product.sku}`, 'gold');
      fetchOverview();
    }
  }

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: catName,
        description: catDesc,
        imageUrl: catImg,
        displayOrder: (data?.categories.length ?? 7) + 1,
        isFeatured: false,
      }),
    });
    if (res.ok) {
      showToast('Category added', 'gold');
      setCatName('');
      setCatDesc('');
      fetchOverview();
    } else {
      const json = await res.json();
      showToast(json.error || 'Failed to add category', 'error');
    }
  }

  async function handleDeleteCategory(id: string) {
    if (!confirm('Remove this category?')) return;
    const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('Category removed', 'emerald');
      fetchOverview();
    }
  }

  async function handleUpdateOrder(
    orderId: string,
    orderStatus: string,
    trackingNumber?: string
  ) {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderStatus, trackingNumber }),
    });
    if (res.ok) {
      showToast('Order status updated', 'gold');
      fetchOverview();
    }
  }

  async function handleUpdateBanner(banner: Banner) {
    const res = await fetch('/api/banners', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(banner),
    });
    if (res.ok) {
      showToast(`Banner "${banner.title}" saved`, 'gold');
      fetchOverview();
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settingsForm) return;
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settingsForm),
    });
    const json = await res.json();
    if (res.ok) {
      if (json.settings) setSettings(json.settings);
      showToast('Store settings saved', 'gold');
      fetchOverview();
    } else {
      showToast(json.error || 'Could not save settings', 'error');
    }
  }

  // Unauthorized / Admin Login Gate
  if (!user || user.role !== 'admin') {
    return (
      <div className="bg-ivory min-h-[75vh] py-16 px-4">
        <div className="mx-auto max-w-md luxury-card p-8 sm:p-10">
          <div className="text-center mb-8">
            <ShieldCheck className="mx-auto h-10 w-10 text-gold-muted mb-2" />
            <p className="editorial-eyebrow">Restricted Access</p>
            <h1 className="mt-1 font-serif text-4xl font-medium text-emerald-deep">
              Admin Sign In
            </h1>
            <p className="mt-2 text-xs text-ink/60">
              Authorized boutique administrators only. Configure <code className="bg-cream px-1 rounded">ADMIN_EMAIL</code> and <code className="bg-cream px-1 rounded">ADMIN_PASSWORD</code> in <code className="bg-cream px-1 rounded">.env.local</code> for production.
            </p>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-editorial text-ink/70 mb-1">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="luxury-input"
                placeholder="admin@natpaviboutique.example"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-editorial text-ink/70 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="luxury-input"
                placeholder="Enter administrator password"
              />
            </div>

            {loginError && (
              <p className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                {loginError}
              </p>
            )}

            <button type="submit" disabled={loggingIn} className="btn-luxury-emerald w-full py-3.5">
              {loggingIn ? 'Verifying...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <p className="mt-6 text-center text-[11px] text-ink/50">
            <Link href="/" className="underline underline-offset-4 hover:text-emerald-brand">
              ← Return to Storefront
            </Link>
          </p>
        </div>
      </div>
    );
  }

  const tabs: Array<{ key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { key: 'overview', label: 'Sales Reports', icon: BarChart3 },
    { key: 'products', label: 'Products & Inventory', icon: Package },
    { key: 'categories', label: 'Categories', icon: FolderKanban },
    { key: 'orders', label: 'Orders', icon: ShoppingBag },
    { key: 'customers', label: 'Customers & Leads', icon: Users },
    { key: 'banners', label: 'Banners', icon: ImageIcon },
    { key: 'settings', label: 'Store & WhatsApp', icon: Settings },
  ];

  const categoryRevenueEntries = Object.entries(data?.revenueByCategory || {}).sort(
    (a, b) => b[1] - a[1]
  );
  const maxCategoryRev = Math.max(1, ...categoryRevenueEntries.map(([, v]) => v));

  return (
    <div className="bg-cream/60 min-h-screen">
      {/* Top Bar */}
      <div className="bg-emerald-deep text-ivory border-b border-gold/30">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-6 w-6 text-gold" />
            <div>
              <h1 className="font-serif text-2xl sm:text-3xl font-medium leading-none">
                Natpavi Admin Console
              </h1>
              <p className="mt-1 text-[11px] text-gold-champagne/80">{user.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/" className="btn-luxury-outline-light py-2 px-4 text-[10px]">
              View Storefront
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-sm border border-gold/30 px-4 py-2 text-[10px] uppercase tracking-editorial text-gold-champagne hover:bg-gold hover:text-emerald-deep transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-6 border-b border-gold/25">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-sm px-4 py-2.5 text-xs uppercase tracking-editorial transition-colors ${
                tab === key
                  ? 'bg-emerald-brand text-ivory border border-gold/40'
                  : 'bg-white text-emerald-deep border border-emerald-brand/15 hover:border-gold'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>

        {loading && !data ? (
          <p className="py-12 text-center text-sm text-ink/60">Loading boutique data...</p>
        ) : !data ? null : (
          <>
            {/* TAB: OVERVIEW & SALES REPORTS */}
            {tab === 'overview' && (
              <div className="space-y-8">
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                  {[
                    { label: 'Gross Revenue', value: formatInr(data.metrics.totalRevenueInr) },
                    { label: 'Total Orders', value: String(data.metrics.totalOrders) },
                    { label: 'Active Products', value: String(data.metrics.totalProducts) },
                    { label: 'Low Stock (≤5)', value: String(data.metrics.lowStockCount) },
                  ].map((kpi) => (
                    <div key={kpi.label} className="luxury-card p-6">
                      <p className="text-[11px] uppercase tracking-editorial text-gold-muted">
                        {kpi.label}
                      </p>
                      <p className="mt-2 font-serif text-3xl sm:text-4xl font-medium text-emerald-deep">
                        {kpi.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <div className="luxury-card p-6 space-y-5">
                    <h2 className="font-serif text-2xl text-emerald-deep">
                      Revenue by Category
                    </h2>
                    {categoryRevenueEntries.length === 0 ? (
                      <p className="text-sm text-ink/60">
                        No completed orders yet. Revenue breakdown will populate automatically as orders are placed.
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {categoryRevenueEntries.map(([cat, rev]) => (
                          <div key={cat} className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="font-medium text-emerald-deep">{cat}</span>
                              <span className="text-ink/70">{formatInr(rev)}</span>
                            </div>
                            <div className="h-2.5 w-full rounded-full bg-cream overflow-hidden">
                              <div
                                className="h-full bg-emerald-brand border-r-2 border-gold"
                                style={{ width: `${Math.max(4, Math.round((rev / maxCategoryRev) * 100))}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="luxury-card p-6 space-y-4">
                    <h2 className="font-serif text-2xl text-emerald-deep">
                      Store Readiness Checklist
                    </h2>
                    <ul className="space-y-3 text-xs text-ink/80">
                      <li className="flex justify-between border-b border-gold/15 pb-2">
                        <span>WhatsApp Ordering Number</span>
                        <span className={data.settings.whatsappNumber ? 'text-emerald-brand font-medium' : 'text-gold-muted'}>
                          {data.settings.whatsappNumber ? 'Configured' : 'Not set'}
                        </span>
                      </li>
                      <li className="flex justify-between border-b border-gold/15 pb-2">
                        <span>Cash on Delivery (COD)</span>
                        <span className="font-medium text-emerald-brand">
                          {data.settings.codEnabled ? 'Enabled' : 'Disabled'}
                        </span>
                      </li>
                      <li className="flex justify-between border-b border-gold/15 pb-2">
                        <span>Categories Configured</span>
                        <span className="font-medium text-emerald-deep">{data.metrics.totalCategories}</span>
                      </li>
                      <li className="flex justify-between border-b border-gold/15 pb-2">
                        <span>Newsletter Subscribers</span>
                        <span className="font-medium text-emerald-deep">{data.metrics.newsletterCount}</span>
                      </li>
                      <li className="flex justify-between">
                        <span>Official Logo Path</span>
                        <code className="text-[10px] bg-cream px-1.5 py-0.5 rounded">public/images/natpavi-logo.png</code>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: PRODUCTS & INVENTORY */}
            {tab === 'products' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className="font-serif text-3xl text-emerald-deep">
                    Products &amp; Inventory ({data.products.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setProductForm({
                        ...EMPTY_PRODUCT_FORM,
                        categorySlug: data.categories[0]?.slug || 'sarees',
                      });
                      setShowProductForm(true);
                    }}
                    className="btn-luxury-emerald py-2.5 px-5"
                  >
                    <Plus className="h-4 w-4" />
                    Add Product
                  </button>
                </div>

                {showProductForm && (
                  <form
                    onSubmit={handleSaveProduct}
                    className="luxury-card p-6 sm:p-8 space-y-5 border-gold/40"
                  >
                    <div className="flex items-center justify-between border-b border-gold/20 pb-3">
                      <h3 className="font-serif text-2xl text-emerald-deep">
                        {productForm.id ? 'Edit Product' : 'Add New Product'}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowProductForm(false)}
                        className="text-xs uppercase tracking-editorial text-ink/55 hover:text-emerald-deep"
                      >
                        Cancel
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">Product Name *</label>
                        <input required value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} className="luxury-input" />
                      </div>
                      <div>
                        <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">SKU *</label>
                        <input required value={productForm.sku} onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })} className="luxury-input" placeholder="NTP-SAR-101" />
                      </div>
                      <div>
                        <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">Category *</label>
                        <select value={productForm.categorySlug} onChange={(e) => setProductForm({ ...productForm, categorySlug: e.target.value })} className="luxury-input">
                          {data.categories.map((c) => (
                            <option key={c.id} value={c.slug}>{c.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">Price (INR) *</label>
                        <input required type="number" min={1} value={productForm.priceInr} onChange={(e) => setProductForm({ ...productForm, priceInr: e.target.value })} className="luxury-input" />
                      </div>
                      <div>
                        <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">Discount Price (INR)</label>
                        <input type="number" min={0} value={productForm.discountPriceInr} onChange={(e) => setProductForm({ ...productForm, discountPriceInr: e.target.value })} className="luxury-input" placeholder="Optional" />
                      </div>
                      <div>
                        <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">Stock Qty *</label>
                        <input required type="number" min={0} value={productForm.stockQuantity} onChange={(e) => setProductForm({ ...productForm, stockQuantity: e.target.value })} className="luxury-input" />
                      </div>
                      <div>
                        <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">Sizes (comma separated) *</label>
                        <input required value={productForm.sizes} onChange={(e) => setProductForm({ ...productForm, sizes: e.target.value })} className="luxury-input" />
                      </div>
                      <div>
                        <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">Colours (comma separated) *</label>
                        <input required value={productForm.colors} onChange={(e) => setProductForm({ ...productForm, colors: e.target.value })} className="luxury-input" />
                      </div>
                      <div className="sm:col-span-2 lg:col-span-3">
                        <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">Image URLs (comma separated) or Upload *</label>
                        <div className="flex flex-wrap gap-2">
                          <input required value={productForm.images} onChange={(e) => setProductForm({ ...productForm, images: e.target.value })} className="luxury-input flex-1" />
                          <label className="btn-luxury-outline cursor-pointer py-2 px-4 text-[10px]">
                            <Upload className="h-3.5 w-3.5" />
                            {uploading ? 'Uploading...' : 'Upload Image'}
                            <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                          </label>
                        </div>
                      </div>
                      <div className="sm:col-span-2 lg:col-span-3">
                        <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">Fabric Details *</label>
                        <input required value={productForm.fabricDetails} onChange={(e) => setProductForm({ ...productForm, fabricDetails: e.target.value })} className="luxury-input" placeholder="Pure mulberry silk, dry clean only..." />
                      </div>
                      <div className="sm:col-span-2 lg:col-span-3">
                        <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">Description *</label>
                        <textarea required rows={3} value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} className="luxury-input" />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-6 text-xs text-emerald-deep">
                      <label className="flex items-center gap-2"><input type="checkbox" checked={productForm.isFeatured} onChange={(e) => setProductForm({ ...productForm, isFeatured: e.target.checked })} className="accent-emerald-brand" /> Featured</label>
                      <label className="flex items-center gap-2"><input type="checkbox" checked={productForm.isNewArrival} onChange={(e) => setProductForm({ ...productForm, isNewArrival: e.target.checked })} className="accent-emerald-brand" /> New Arrival</label>
                      <label className="flex items-center gap-2"><input type="checkbox" checked={productForm.isBestSeller} onChange={(e) => setProductForm({ ...productForm, isBestSeller: e.target.checked })} className="accent-emerald-brand" /> Best Seller</label>
                    </div>

                    <button type="submit" className="btn-luxury-emerald px-8 py-3">
                      {productForm.id ? 'Update Product' : 'Save Product'}
                    </button>
                  </form>
                )}

                <div className="luxury-card overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-emerald-deep text-gold-champagne uppercase tracking-editorial text-[10px]">
                      <tr>
                        <th className="p-4">Product</th>
                        <th className="p-4">SKU</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">Price</th>
                        <th className="p-4">Stock</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gold/15">
                      {data.products.map((p) => (
                        <tr key={p.id} className="hover:bg-cream/50">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-sm bg-cream border border-gold/20">
                                <Image src={p.images[0] || '/images/editorial/cat-sarees.jpg'} alt={p.name} fill sizes="40px" className="object-cover" />
                              </div>
                              <div>
                                <p className="font-medium text-emerald-deep">{p.name}</p>
                                {p.isDemo && <span className="text-[10px] text-gold-muted">Demo Item</span>}
                              </div>
                            </div>
                          </td>
                          <td className="p-4 text-ink/70">{p.sku}</td>
                          <td className="p-4 text-ink/75">{p.categoryName}</td>
                          <td className="p-4 font-medium text-emerald-deep">
                            {formatInr(p.discountPriceInr || p.priceInr)}
                          </td>
                          <td className="p-4">
                            <input
                              type="number"
                              min={0}
                              defaultValue={p.stockQuantity}
                              onBlur={(e) => {
                                const val = Number(e.target.value);
                                if (val !== p.stockQuantity) handleQuickStock(p, val);
                              }}
                              className="w-16 rounded-sm border border-emerald-brand/20 px-2 py-1 text-xs"
                            />
                          </td>
                          <td className="p-4 text-right space-x-2 whitespace-nowrap">
                            <button
                              type="button"
                              aria-label="Edit product"
                              onClick={() => {
                                setProductForm({
                                  id: p.id,
                                  name: p.name,
                                  description: p.description,
                                  priceInr: String(p.priceInr),
                                  discountPriceInr: p.discountPriceInr ? String(p.discountPriceInr) : '',
                                  categorySlug: p.categorySlug,
                                  images: p.images.join(', '),
                                  sizes: p.sizes.join(', '),
                                  colors: p.colors.join(', '),
                                  fabricDetails: p.fabricDetails,
                                  stockQuantity: String(p.stockQuantity),
                                  sku: p.sku,
                                  isFeatured: p.isFeatured,
                                  isNewArrival: p.isNewArrival,
                                  isBestSeller: p.isBestSeller,
                                });
                                setShowProductForm(true);
                              }}
                              className="inline-flex rounded-sm border border-emerald-brand/20 p-1.5 text-emerald-brand hover:border-gold"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label="Delete product"
                              onClick={() => handleDeleteProduct(p.id)}
                              className="inline-flex rounded-sm border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB: CATEGORIES */}
            {tab === 'categories' && (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <form onSubmit={handleAddCategory} className="lg:col-span-4 luxury-card p-6 space-y-4 h-fit">
                  <h2 className="font-serif text-2xl text-emerald-deep">Add Category</h2>
                  <div>
                    <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">Name *</label>
                    <input required value={catName} onChange={(e) => setCatName(e.target.value)} className="luxury-input" placeholder="e.g. Festive Dupattas" />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">Description</label>
                    <textarea rows={2} value={catDesc} onChange={(e) => setCatDesc(e.target.value)} className="luxury-input" />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">Cover Image Path</label>
                    <input value={catImg} onChange={(e) => setCatImg(e.target.value)} className="luxury-input" />
                  </div>
                  <button type="submit" className="btn-luxury-emerald w-full">
                    <Plus className="h-4 w-4" />
                    Add Category
                  </button>
                </form>

                <div className="lg:col-span-8 luxury-card divide-y divide-gold/15">
                  {data.categories.map((cat) => (
                    <div key={cat.id} className="flex items-center justify-between gap-4 p-4">
                      <div>
                        <p className="font-serif text-xl text-emerald-deep">{cat.name}</p>
                        <p className="text-xs text-ink/55">/{cat.slug} • {cat.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat.id)}
                        className="rounded-sm border border-red-200 p-2 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: ORDERS */}
            {tab === 'orders' && (
              <div className="luxury-card overflow-x-auto">
                {data.orders.length === 0 ? (
                  <p className="p-12 text-center text-sm text-ink/60">
                    No customer orders yet. Place a test order from the storefront checkout to manage fulfilment here.
                  </p>
                ) : (
                  <table className="w-full text-left text-xs">
                    <thead className="bg-emerald-deep text-gold-champagne uppercase tracking-editorial text-[10px]">
                      <tr>
                        <th className="p-4">Order</th>
                        <th className="p-4">Customer</th>
                        <th className="p-4">Payment</th>
                        <th className="p-4">Total</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Tracking</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gold/15">
                      {data.orders.map((order) => (
                        <tr key={order.id}>
                          <td className="p-4">
                            <p className="font-semibold text-emerald-deep">{order.orderNumber}</p>
                            <p className="text-[10px] text-ink/50">{formatShortDate(order.createdAt)}</p>
                          </td>
                          <td className="p-4">
                            <p className="font-medium">{order.customerName}</p>
                            <p className="text-[11px] text-ink/60">{order.customerEmail}</p>
                          </td>
                          <td className="p-4 uppercase text-[10px]">
                            {order.paymentMethod} • {order.paymentStatus}
                          </td>
                          <td className="p-4 font-semibold text-emerald-deep">{formatInr(order.totalInr)}</td>
                          <td className="p-4">
                            <select
                              value={order.orderStatus}
                              onChange={(e) => handleUpdateOrder(order.id, e.target.value, order.trackingNumber)}
                              className="rounded-sm border border-emerald-brand/25 px-2 py-1 text-xs"
                            >
                              {Object.keys(ORDER_STATUS_LABEL).map((st) => (
                                <option key={st} value={st}>{ORDER_STATUS_LABEL[st]}</option>
                              ))}
                            </select>
                          </td>
                          <td className="p-4">
                            <input
                              defaultValue={order.trackingNumber || ''}
                              placeholder="AWB / Courier ID"
                              onBlur={(e) =>
                                handleUpdateOrder(order.id, order.orderStatus, e.target.value)
                              }
                              className="w-36 rounded-sm border border-emerald-brand/20 px-2 py-1 text-xs"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {/* TAB: CUSTOMERS */}
            {tab === 'customers' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="luxury-card p-6 space-y-4">
                  <h2 className="font-serif text-2xl text-emerald-deep">
                    Registered Customers ({data.customers.length})
                  </h2>
                  {data.customers.length === 0 ? (
                    <p className="text-xs text-ink/60">No registered customers yet.</p>
                  ) : (
                    <div className="divide-y divide-gold/15 text-xs">
                      {data.customers.map((c) => (
                        <div key={c.id} className="py-3 flex justify-between">
                          <div>
                            <p className="font-medium text-emerald-deep">{c.fullName}</p>
                            <p className="text-ink/60">{c.email} • {c.phone}</p>
                          </div>
                          <span className="text-[10px] text-ink/45">{formatShortDate(c.createdAt)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-6">
                  <div className="luxury-card p-6 space-y-3">
                    <h2 className="font-serif text-2xl text-emerald-deep">
                      Newsletter ({data.newsletter.length})
                    </h2>
                    {data.newsletter.length === 0 ? (
                      <p className="text-xs text-ink/60">No subscribers yet.</p>
                    ) : (
                      <ul className="space-y-1.5 text-xs text-ink/75">
                        {data.newsletter.map((n) => (
                          <li key={n.id}>{n.email}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="luxury-card p-6 space-y-3">
                    <h2 className="font-serif text-2xl text-emerald-deep">
                      Enquiries ({data.contacts.length})
                    </h2>
                    {data.contacts.length === 0 ? (
                      <p className="text-xs text-ink/60">No contact messages yet.</p>
                    ) : (
                      <div className="divide-y divide-gold/15 text-xs">
                        {data.contacts.map((m) => (
                          <div key={m.id} className="py-2.5">
                            <p className="font-medium text-emerald-deep">{m.name} — {m.subject}</p>
                            <p className="text-ink/60">{m.email}</p>
                            <p className="mt-1 text-ink/80">{m.message}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: BANNERS */}
            {tab === 'banners' && (
              <div className="space-y-5">
                {data.banners.map((banner) => (
                  <BannerEditor key={banner.id} banner={banner} onSave={handleUpdateBanner} />
                ))}
              </div>
            )}

            {/* TAB: SETTINGS */}
            {tab === 'settings' && settingsForm && (
              <form onSubmit={handleSaveSettings} className="luxury-card p-6 sm:p-8 space-y-6 max-w-3xl">
                <h2 className="font-serif text-3xl text-emerald-deep border-b border-gold/20 pb-3">
                  Store Details &amp; WhatsApp Configuration
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">Brand Name</label>
                    <input value={settingsForm.brandName} onChange={(e) => setSettingsForm({ ...settingsForm, brandName: e.target.value })} className="luxury-input" />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">Tagline</label>
                    <input value={settingsForm.tagline} onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })} className="luxury-input" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">Announcement Bar Text</label>
                    <input value={settingsForm.announcementText} onChange={(e) => setSettingsForm({ ...settingsForm, announcementText: e.target.value })} className="luxury-input" />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">WhatsApp Number (digits w/ country code)</label>
                    <input value={settingsForm.whatsappNumber} onChange={(e) => setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })} className="luxury-input" placeholder="e.g. 91XXXXXXXXXX" />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">Instagram Handle</label>
                    <input value={settingsForm.instagramHandle} onChange={(e) => setSettingsForm({ ...settingsForm, instagramHandle: e.target.value })} className="luxury-input" />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">Contact Email</label>
                    <input type="email" value={settingsForm.contactEmail} onChange={(e) => setSettingsForm({ ...settingsForm, contactEmail: e.target.value })} className="luxury-input" />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">Boutique Contact Phone</label>
                    <input value={settingsForm.contactPhone} onChange={(e) => setSettingsForm({ ...settingsForm, contactPhone: e.target.value })} className="luxury-input" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">Physical Boutique Address</label>
                    <input value={settingsForm.boutiqueAddress} onChange={(e) => setSettingsForm({ ...settingsForm, boutiqueAddress: e.target.value })} className="luxury-input" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">Opening Hours</label>
                    <input value={settingsForm.storeHours} onChange={(e) => setSettingsForm({ ...settingsForm, storeHours: e.target.value })} className="luxury-input" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">Google Maps Embed URL</label>
                    <input value={settingsForm.mapsEmbedUrl} onChange={(e) => setSettingsForm({ ...settingsForm, mapsEmbedUrl: e.target.value })} className="luxury-input" placeholder="https://www.google.com/maps/embed?..." />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">Free Shipping Threshold (INR)</label>
                    <input type="number" value={settingsForm.freeShippingThresholdInr} onChange={(e) => setSettingsForm({ ...settingsForm, freeShippingThresholdInr: Number(e.target.value) })} className="luxury-input" />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-editorial text-ink/65 mb-1">Flat Shipping Fee (INR)</label>
                    <input type="number" value={settingsForm.flatShippingFeeInr} onChange={(e) => setSettingsForm({ ...settingsForm, flatShippingFeeInr: Number(e.target.value) })} className="luxury-input" />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs text-emerald-deep">
                  <input type="checkbox" checked={settingsForm.codEnabled} onChange={(e) => setSettingsForm({ ...settingsForm, codEnabled: e.target.checked })} className="accent-emerald-brand" />
                  Enable Cash on Delivery (COD) option at checkout
                </label>
                <button type="submit" className="btn-luxury-emerald px-8 py-3">
                  Save Store Settings
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function BannerEditor({
  banner,
  onSave,
}: {
  banner: Banner;
  onSave: (b: Banner) => void;
}) {
  const [draft, setDraft] = useState(banner);
  return (
    <div className="luxury-card p-6 grid grid-cols-1 gap-4 md:grid-cols-12 items-center">
      <div className="relative h-28 md:col-span-3 overflow-hidden rounded-sm bg-cream border border-gold/20">
        <Image src={draft.imageUrl} alt={draft.title} fill sizes="240px" className="object-cover" />
      </div>
      <div className="md:col-span-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="luxury-input" placeholder="Headline" />
        <input value={draft.ctaLabel} onChange={(e) => setDraft({ ...draft, ctaLabel: e.target.value })} className="luxury-input" placeholder="Button Label" />
        <input value={draft.subtitle} onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })} className="luxury-input sm:col-span-2" placeholder="Subtitle" />
        <input value={draft.imageUrl} onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })} className="luxury-input" placeholder="Image URL" />
        <input value={draft.ctaHref} onChange={(e) => setDraft({ ...draft, ctaHref: e.target.value })} className="luxury-input" placeholder="/shop" />
      </div>
      <div className="md:col-span-2 flex flex-col gap-2">
        <span className="text-[10px] uppercase tracking-editorial text-gold-muted">{draft.placement}</span>
        <button type="button" onClick={() => onSave(draft)} className="btn-luxury-emerald py-2 px-4 text-[10px]">
          Save Banner
        </button>
      </div>
    </div>
  );
}
