create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text unique not null,
  role text not null check (role in ('customer', 'seller', 'admin')),
  payout_method text check (payout_method in ('upi', 'bank')),
  upi_id text,
  bank_details jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  category text not null,
  tech_stack text not null,
  file_type text not null,
  price numeric(10,2) not null default 0,
  is_free boolean not null default false,
  thumbnail_url text not null,
  screenshots jsonb not null default '[]'::jsonb,
  live_preview_url text,
  file_url text not null,
  rating numeric(2,1) not null default 5.0,
  approval_status text not null default 'pending' check (approval_status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  discount_percent numeric(5,2) not null check (discount_percent > 0 and discount_percent <= 100),
  active boolean not null default true,
  expires_at timestamptz
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references public.profiles(id),
  product_id uuid not null references public.products(id),
  coupon_code text,
  gross_amount numeric(10,2) not null default 0,
  platform_fee_15pct numeric(10,2) generated always as (round(gross_amount * 0.15, 2)) stored,
  seller_earning_85pct numeric(10,2) generated always as (round(gross_amount * 0.85, 2)) stored,
  created_at timestamptz not null default now()
);

create table if not exists public.withdrawals (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id),
  amount numeric(10,2) not null check (amount > 0),
  payout_method text not null check (payout_method in ('upi', 'bank')),
  payout_destination text not null,
  payout_window text not null default 'Night 12:00 PM',
  status text not null default 'pending' check (status in ('pending', 'scheduled', 'completed')),
  created_at timestamptz not null default now()
);
