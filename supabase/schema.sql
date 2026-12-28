-- ============================================================================
-- NATPAVI BOUTIQUE — Supabase PostgreSQL Schema & Row-Level Security (RLS)
-- Run this SQL in your Supabase SQL Editor when enabling live database mode.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Profiles (extends auth.users with role & contact metadata)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  phone text not null default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));

-- 2. Categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  image_url text not null default '',
  display_order int not null default 0,
  is_featured boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;

create policy "Public read categories" on public.categories
  for select using (true);

create policy "Admins manage categories" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

-- 3. Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  price_inr int not null check (price_inr >= 0),
  discount_price_inr int check (discount_price_inr is null or discount_price_inr >= 0),
  category_id uuid references public.categories(id) on delete set null,
  images text[] not null default '{}',
  sizes text[] not null default '{}',
  colors text[] not null default '{}',
  fabric_details text not null default '',
  stock_quantity int not null default 0 check (stock_quantity >= 0),
  sku text not null unique,
  is_featured boolean not null default false,
  is_new_arrival boolean not null default false,
  is_best_seller boolean not null default false,
  is_demo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products enable row level security;

create policy "Public read products" on public.products
  for select using (true);

create policy "Admins manage products" on public.products
  for all using (public.is_admin()) with check (public.is_admin());

-- 4. Store Banners
create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null default '',
  cta_label text not null default 'Shop Now',
  cta_href text not null default '/shop',
  image_url text not null default '',
  placement text not null default 'hero' check (placement in ('hero', 'promo_primary', 'promo_secondary', 'announcement')),
  is_active boolean not null default true,
  display_order int not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.banners enable row level security;

create policy "Public read active banners" on public.banners
  for select using (is_active = true or public.is_admin());

create policy "Admins manage banners" on public.banners
  for all using (public.is_admin()) with check (public.is_admin());

-- 5. Store Settings (singleton row)
create table if not exists public.store_settings (
  id int primary key default 1 check (id = 1),
  brand_name text not null default 'NATPAVI BOUTIQUE',
  tagline text not null default 'Elegance in Every Thread.',
  announcement_text text not null default 'Complimentary Pan-India Insured Shipping on Orders Above ₹4,999',
  whatsapp_number text not null default '',
  contact_email text not null default 'concierge@natpaviboutique.example',
  contact_phone text not null default '6381179280',
  boutique_address text not null default 'Door No, First Floor, 508/2, Dr.Nanjappa Road, Veeraboyar Colony, Ram Nagar, Gandhipuram, Coimbatore, Tamil Nadu 641009',
  store_hours text not null default 'Monday – Sunday: 10:30 AM – 8:30 PM (Placeholder)',
  maps_embed_url text not null default '',
  maps_directions_url text not null default '',
  instagram_handle text not null default '@natpaviboutique',
  cod_enabled boolean not null default true,
  free_shipping_threshold_inr int not null default 4999,
  flat_shipping_fee_inr int not null default 199,
  updated_at timestamptz not null default now()
);

alter table public.store_settings enable row level security;

create policy "Public read store settings" on public.store_settings
  for select using (true);

create policy "Admins update store settings" on public.store_settings
  for all using (public.is_admin()) with check (public.is_admin());

insert into public.store_settings (id) values (1) on conflict (id) do nothing;

-- 6. Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  shipping_address jsonb not null,
  items jsonb not null,
  subtotal_inr int not null,
  shipping_inr int not null default 0,
  total_inr int not null,
  payment_method text not null check (payment_method in ('razorpay', 'cod')),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'cod_pending')),
  order_status text not null default 'placed' check (order_status in ('placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled')),
  razorpay_order_id text,
  razorpay_payment_id text,
  notes text not null default '',
  tracking_number text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.orders enable row level security;

create policy "Users view own orders" on public.orders
  for select using (auth.uid() = user_id or public.is_admin());

create policy "Admins manage orders" on public.orders
  for all using (public.is_admin()) with check (public.is_admin());

-- 7. Newsletter Subscribers
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.newsletter_subscribers enable row level security;

create policy "Public subscribe newsletter" on public.newsletter_subscribers
  for insert with check (true);

create policy "Admins read newsletter" on public.newsletter_subscribers
  for select using (public.is_admin());

-- 8. Contact Messages
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null default '',
  subject text not null default '',
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

create policy "Public submit contact" on public.contact_messages
  for insert with check (true);

create policy "Admins read contact" on public.contact_messages
  for select using (public.is_admin());

-- 9. Storage Bucket for Product & Banner Images
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "Public read product images" on storage.objects
  for select using (bucket_id = 'product-images');

create policy "Admins upload product images" on storage.objects
  for insert with check (bucket_id = 'product-images' and public.is_admin());

create policy "Admins delete product images" on storage.objects
  for delete using (bucket_id = 'product-images' and public.is_admin());
