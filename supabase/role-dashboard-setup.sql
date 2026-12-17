-- SiteMarket private dashboards and secure role management
-- Run this file in Supabase Dashboard -> SQL Editor after your Supabase project is configured.
-- New sign-ups are always customers. Promote the first admin manually after creating that account:
-- UPDATE public.profiles SET role = 'admin' WHERE email = 'YOUR_ADMIN_EMAIL';

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text unique not null,
  role text not null default 'customer' check (role in ('customer', 'seller', 'admin')),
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

-- Link legacy profiles to Supabase Auth without changing profile primary keys.
alter table public.profiles add column if not exists auth_user_id uuid;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_auth_user_id_fkey') then
    alter table public.profiles
      add constraint profiles_auth_user_id_fkey
      foreign key (auth_user_id) references auth.users(id) on delete cascade;
  end if;
end
$$;
create unique index if not exists profiles_auth_user_id_uidx on public.profiles(auth_user_id) where auth_user_id is not null;

update public.profiles p
set auth_user_id = u.id
from auth.users u
where lower(p.email) = lower(u.email)
  and p.auth_user_id is null;

create table if not exists public.seller_applications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  store_name text not null,
  description text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create or replace function public.site_market_current_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select p.role from public.profiles p
  where p.auth_user_id = auth.uid() and p.is_active = true
  limit 1;
$$;

create or replace function public.site_market_profile_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select p.id from public.profiles p
  where p.auth_user_id = auth.uid() and p.is_active = true
  limit 1;
$$;

revoke all on function public.site_market_current_role() from public;
revoke all on function public.site_market_profile_id() from public;
grant execute on function public.site_market_current_role() to anon, authenticated;
grant execute on function public.site_market_profile_id() to anon, authenticated;

create or replace function public.site_market_create_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (full_name, email, role, auth_user_id)
  values (
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), 'SiteMarket member'),
    lower(new.email),
    'customer',
    new.id
  )
  on conflict (auth_user_id) do update
    set email = excluded.email,
        full_name = case when public.profiles.full_name = 'SiteMarket member' then excluded.full_name else public.profiles.full_name end;
  return new;
end;
$$;

drop trigger if exists site_market_auth_user_created on auth.users;
create trigger site_market_auth_user_created
  after insert on auth.users
  for each row execute procedure public.site_market_create_profile();

insert into public.profiles (full_name, email, role, auth_user_id)
select coalesce(nullif(u.raw_user_meta_data ->> 'full_name', ''), 'SiteMarket member'), lower(u.email), 'customer', u.id
from auth.users u
where u.email is not null
  and not exists (select 1 from public.profiles p where p.auth_user_id = u.id)
  and not exists (select 1 from public.profiles p where lower(p.email) = lower(u.email));

alter table public.profiles enable row level security;
drop policy if exists "site_market_profiles_read" on public.profiles;
create policy "site_market_profiles_read" on public.profiles
  for select to authenticated
  using (auth_user_id = auth.uid() or public.site_market_current_role() = 'admin');

drop policy if exists "site_market_profiles_update_own" on public.profiles;
create policy "site_market_profiles_update_own" on public.profiles
  for update to authenticated
  using (auth_user_id = auth.uid())
  with check (auth_user_id = auth.uid());

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, payout_method, upi_id, bank_details) on public.profiles to authenticated;

-- Public product cards can read approved product metadata, but never the private file_url field.
alter table public.products enable row level security;
drop policy if exists "site_market_products_read" on public.products;
create policy "site_market_products_read" on public.products
  for select to anon, authenticated
  using (
    approval_status = 'approved'
    or seller_id = public.site_market_profile_id()
    or public.site_market_current_role() = 'admin'
  );
revoke all on public.products from anon, authenticated;
grant select (id, seller_id, title, category, tech_stack, file_type, price, is_free, thumbnail_url, screenshots, live_preview_url, rating, approval_status, created_at)
  on public.products to anon, authenticated;

alter table public.orders enable row level security;
drop policy if exists "site_market_orders_read" on public.orders;
create policy "site_market_orders_read" on public.orders
  for select to authenticated
  using (
    buyer_id = public.site_market_profile_id()
    or exists (
      select 1 from public.products pr
      where pr.id = product_id and pr.seller_id = public.site_market_profile_id()
    )
    or public.site_market_current_role() = 'admin'
  );
revoke all on public.orders from anon, authenticated;
grant select on public.orders to authenticated;

alter table public.withdrawals enable row level security;
drop policy if exists "site_market_withdrawals_read" on public.withdrawals;
create policy "site_market_withdrawals_read" on public.withdrawals
  for select to authenticated
  using (
    seller_id = public.site_market_profile_id()
    or public.site_market_current_role() = 'admin'
  );
revoke all on public.withdrawals from anon, authenticated;
grant select on public.withdrawals to authenticated;

alter table public.coupons enable row level security;
drop policy if exists "site_market_coupons_read" on public.coupons;
create policy "site_market_coupons_read" on public.coupons
  for select to anon, authenticated
  using (
    (active = true and (expires_at is null or expires_at > now()))
    or public.site_market_current_role() = 'admin'
  );
revoke all on public.coupons from anon, authenticated;
grant select (id, code, discount_percent, active, expires_at) on public.coupons to anon, authenticated;

alter table public.seller_applications enable row level security;
drop policy if exists "site_market_applications_read" on public.seller_applications;
create policy "site_market_applications_read" on public.seller_applications
  for select to authenticated
  using (profile_id = public.site_market_profile_id() or public.site_market_current_role() = 'admin');

drop policy if exists "site_market_applications_insert" on public.seller_applications;
create policy "site_market_applications_insert" on public.seller_applications
  for insert to authenticated
  with check (
    status = 'pending'
    and profile_id = public.site_market_profile_id()
    and public.site_market_current_role() = 'customer'
  );
revoke all on public.seller_applications from anon, authenticated;
grant select on public.seller_applications to authenticated;
grant insert (profile_id, store_name, description) on public.seller_applications to authenticated;

create or replace function public.review_seller_application(target_application_id uuid, should_approve boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  application_profile_id uuid;
begin
  if public.site_market_current_role() <> 'admin' then
    raise exception 'Only an active admin can review seller applications';
  end if;
  update public.seller_applications
  set status = case when should_approve then 'approved' else 'rejected' end
  where id = target_application_id and status = 'pending'
  returning profile_id into application_profile_id;
  if application_profile_id is null then
    raise exception 'Pending seller application not found';
  end if;
  if should_approve then
    update public.profiles set role = 'seller' where id = application_profile_id;
  end if;
end;
$$;

create or replace function public.admin_review_product(target_product_id uuid, should_approve boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.site_market_current_role() <> 'admin' then
    raise exception 'Only an active admin can review products';
  end if;
  update public.products
  set approval_status = case when should_approve then 'approved' else 'rejected' end
  where id = target_product_id and approval_status = 'pending';
  if not found then raise exception 'Pending product not found'; end if;
end;
$$;

create or replace function public.admin_set_profile_role(target_profile_id uuid, desired_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.site_market_current_role() <> 'admin' then
    raise exception 'Only an active admin can change account roles';
  end if;
  if desired_role not in ('customer', 'seller', 'admin') then
    raise exception 'Invalid account role';
  end if;
  update public.profiles set role = desired_role where id = target_profile_id;
  if not found then raise exception 'Account profile not found'; end if;
end;
$$;

revoke all on function public.review_seller_application(uuid, boolean) from public;
revoke all on function public.admin_review_product(uuid, boolean) from public;
revoke all on function public.admin_set_profile_role(uuid, text) from public;
grant execute on function public.review_seller_application(uuid, boolean) to authenticated;
grant execute on function public.admin_review_product(uuid, boolean) to authenticated;
grant execute on function public.admin_set_profile_role(uuid, text) to authenticated;

-- First-time admin bootstrap (run manually after creating your own verified account):
-- UPDATE public.profiles SET role = 'admin' WHERE email = 'YOUR_ADMIN_EMAIL';
