-- AgriDirect Tamil Nadu — Supabase schema and restrictive RLS baseline.
-- Review and test in a non-production Supabase project before applying.

-- Extensions
create extension if not exists "uuid-ossp";

-- 1. Users (mirrors auth.users with role)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null,
  role text not null check (role in ('consumer', 'farmer', 'business', 'admin')) default 'consumer',
  phone text,
  preferred_lang text not null default 'ta-en' check (preferred_lang in ('en', 'ta', 'ta-en')),
  created_at timestamptz not null default now()
);

-- 2. Categories
create table if not exists public.categories (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  name_en text not null,
  name_ta text not null,
  sort_order int not null default 0
);

-- 3. Farmers
create table if not exists public.farmers (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.users(id) on delete set null,
  farm_name text not null,
  farm_name_ta text,
  owner_name text not null,
  district text not null,
  agro_zone text not null,
  taluk_or_town text,
  acreage text,
  bio_en text,
  bio_ta text,
  certifications text[] default '{}',
  onboarding_status text not null default 'pending' check (onboarding_status in ('pending', 'onboarded', 'suspended')),
  created_at timestamptz not null default now()
);

-- 4. Farmer Locations (district-first; coordinates are optional and consented)
create table if not exists public.farmer_locations (
  id uuid primary key default uuid_generate_v4(),
  farmer_id uuid not null references public.farmers(id) on delete cascade,
  district text not null,
  taluk_or_town text,
  latitude numeric(9,6),
  longitude numeric(9,6),
  location_precision text not null default 'district'
    check (location_precision in ('district', 'approximate', 'exact')),
  public_location_consent_at timestamptz,
  check ((latitude is null) = (longitude is null)),
  check (latitude is null or latitude between -90 and 90),
  check (longitude is null or longitude between -180 and 180)
);

-- 5. Consumers / Business Buyers
create table if not exists public.consumers (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid unique not null references public.users(id) on delete cascade,
  buyer_type text not null default 'household' check (buyer_type in ('household', 'restaurant', 'hotel', 'grocery', 'retailer', 'wholesaler')),
  business_name text,
  gst_number text,
  created_at timestamptz not null default now()
);

-- 6. Addresses
create table if not exists public.addresses (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  label text not null default 'Home',
  recipient_name text not null,
  phone text not null,
  line1 text not null,
  city text not null,
  district text not null,
  pincode text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

-- 7. Products
create table if not exists public.products (
  id uuid primary key default uuid_generate_v4(),
  farmer_id uuid not null references public.farmers(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  category_name text not null,
  name_en text not null,
  name_ta text,
  description_en text not null,
  description_ta text,
  unit text not null,
  farm_gate_price numeric(10,2) not null check (farm_gate_price > 0),
  retail_price numeric(10,2) not null check (retail_price > 0),
  bulk_price numeric(10,2) not null check (bulk_price > 0),
  market_reference_price numeric(10,2) not null check (market_reference_price >= 0),
  min_order_qty int not null default 1 check (min_order_qty >= 1),
  bulk_min_qty int not null default 5 check (bulk_min_qty >= 1),
  stock_qty int not null default 0 check (stock_qty >= 0),
  harvest_date date,
  origin_district text not null,
  image_url text,
  tags text[] default '{}',
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 8. Price History (transparent price discovery log)
create table if not exists public.price_history (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid not null references public.products(id) on delete cascade,
  district text not null,
  farm_gate_price numeric(10,2) not null,
  retail_price numeric(10,2) not null,
  bulk_price numeric(10,2) not null,
  market_reference_price numeric(10,2),
  source_label text not null default 'Farmer Entry',
  recorded_at timestamptz not null default now()
);

-- 9. Orders
create table if not exists public.orders (
  id uuid primary key default uuid_generate_v4(),
  order_code text unique not null,
  buyer_user_id uuid not null references public.users(id) on delete restrict,
  buyer_role text not null check (buyer_role in ('consumer', 'business')),
  address_snapshot jsonb not null,
  dispatch_corridor text not null,
  payment_method text not null,
  subtotal numeric(10,2) not null check (subtotal >= 0),
  estimated_savings numeric(10,2) not null default 0,
  status text not null default 'Pending' check (status in ('Pending', 'Confirmed', 'Packing at Farm', 'Dispatched', 'Delivered', 'Cancelled')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. Order Items
create table if not exists public.order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  farmer_id uuid not null references public.farmers(id) on delete restrict,
  product_name text not null,
  unit text not null,
  quantity int not null check (quantity > 0),
  unit_price numeric(10,2) not null check (unit_price > 0),
  line_total numeric(10,2) not null check (line_total > 0)
);

-- 11. Bulk Enquiries (B2B / HORECA / Retailers / Wholesalers)
create table if not exists public.bulk_enquiries (
  id uuid primary key default uuid_generate_v4(),
  buyer_user_id uuid references public.users(id) on delete set null,
  business_name text not null,
  business_type text not null check (business_type in ('Hotel', 'Restaurant', 'Grocery Shop', 'Retailer', 'Wholesale Buyer')),
  contact_email text not null,
  product_id uuid references public.products(id) on delete set null,
  requested_crop text not null,
  preferred_district text,
  quantity_kg int not null check (quantity_kg > 0),
  target_price_per_kg numeric(10,2),
  required_by date,
  notes text,
  status text not null default 'Open' check (status in ('Open', 'Quoted', 'Accepted', 'Closed')),
  farmer_quote_price numeric(10,2),
  farmer_quote_notes text,
  quoted_by_farmer_id uuid references public.farmers(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Row Level Security (RLS)
alter table public.users enable row level security;
alter table public.categories enable row level security;
alter table public.farmers enable row level security;
alter table public.farmer_locations enable row level security;
alter table public.consumers enable row level security;
alter table public.addresses enable row level security;
alter table public.products enable row level security;
alter table public.price_history enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.bulk_enquiries enable row level security;

-- Public read access for approved catalog data only.
drop policy if exists "Public read categories" on public.categories;
create policy "Public read categories" on public.categories for select using (true);
drop policy if exists "Public read farmers" on public.farmers;
create policy "Public read farmers" on public.farmers for select
using (onboarding_status = 'onboarded');
drop policy if exists "Public read farmer locations" on public.farmer_locations;
create policy "Public read farmer locations" on public.farmer_locations for select
using (
  public_location_consent_at is not null
  and exists (
    select 1 from public.farmers f
    where f.id = farmer_id and f.onboarding_status = 'onboarded'
  )
);
drop policy if exists "Public read active products" on public.products;
create policy "Public read active products" on public.products for select
using (
  is_active = true
  and exists (
    select 1 from public.farmers f
    where f.id = farmer_id and f.onboarding_status = 'onboarded'
  )
);
drop policy if exists "Public read price history" on public.price_history;
create policy "Public read price history" on public.price_history for select using (true);

-- Prevent client users from assigning themselves privileged roles or verifying a farm.
create or replace function public.prevent_client_role_or_verification_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(auth.role(), '') = 'authenticated' then
    if tg_table_name = 'users' and new.role is distinct from old.role then
      raise exception 'User roles can only be assigned by trusted server workflows';
    end if;
    if tg_table_name = 'farmers'
      and new.onboarding_status is distinct from old.onboarding_status then
      raise exception 'Farmer onboarding status can only be changed by trusted reviewers';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_user_role on public.users;
create trigger protect_user_role
before update on public.users
for each row execute function public.prevent_client_role_or_verification_change();
drop trigger if exists protect_farmer_verification on public.farmers;
create trigger protect_farmer_verification
before update on public.farmers
for each row execute function public.prevent_client_role_or_verification_change();

drop policy if exists "Users manage own profile" on public.users;
drop policy if exists "Users read own profile" on public.users;
drop policy if exists "Users create consumer profile" on public.users;
drop policy if exists "Users update own profile" on public.users;
create policy "Users read own profile" on public.users for select using (auth.uid() = id);
create policy "Users create consumer profile" on public.users for insert
with check (auth.uid() = id and role = 'consumer');
create policy "Users update own profile" on public.users for update
using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "Consumers manage own record" on public.consumers;
create policy "Consumers manage own record" on public.consumers for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage own addresses" on public.addresses;
create policy "Users manage own addresses" on public.addresses for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Farmers manage own farm" on public.farmers;
drop policy if exists "Farmers read own farm" on public.farmers;
drop policy if exists "Farmers create pending farm" on public.farmers;
drop policy if exists "Farmers update own farm" on public.farmers;
create policy "Farmers read own farm" on public.farmers for select using (auth.uid() = user_id);
create policy "Farmers create pending farm" on public.farmers for insert
with check (auth.uid() = user_id and onboarding_status = 'pending');
create policy "Farmers update own farm" on public.farmers for update
using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Farmers manage own locations" on public.farmer_locations;
create policy "Farmers manage own locations" on public.farmer_locations for all
using (exists (
  select 1 from public.farmers f where f.id = farmer_id and f.user_id = auth.uid()
))
with check (exists (
  select 1 from public.farmers f where f.id = farmer_id and f.user_id = auth.uid()
));
drop policy if exists "Farmers manage own products" on public.products;
create policy "Farmers manage own products" on public.products for all using (
  exists (select 1 from public.farmers f where f.id = farmer_id and f.user_id = auth.uid())
) with check (
  exists (select 1 from public.farmers f where f.id = farmer_id and f.user_id = auth.uid())
);

-- Checkout writes are intentionally denied to clients until a transactional,
-- stock-checking server/RPC workflow is deployed.
drop policy if exists "Buyers manage own orders" on public.orders;
create policy "Buyers read own orders" on public.orders for select
using (auth.uid() = buyer_user_id);
drop policy if exists "Buyers read own order items" on public.order_items;
create policy "Buyers read own order items" on public.order_items for select using (
  exists (select 1 from public.orders o where o.id = order_id and o.buyer_user_id = auth.uid())
);
drop policy if exists "Buyers insert own order items" on public.order_items;
drop policy if exists "Farmers view their order items" on public.order_items;
create policy "Farmers view their order items" on public.order_items for select using (
  exists (select 1 from public.farmers f where f.id = farmer_id and f.user_id = auth.uid())
);

-- Bulk enquiries are readable by their buyer and by registered farmers while
-- open. Writes stay client-local until quote/acceptance rules are server-backed.
drop policy if exists "Buyers manage own enquiries" on public.bulk_enquiries;
drop policy if exists "Buyers read own enquiries" on public.bulk_enquiries;
drop policy if exists "Buyers create open enquiries" on public.bulk_enquiries;
create policy "Buyers read own enquiries" on public.bulk_enquiries for select
using (auth.uid() = buyer_user_id);
create policy "Buyers create open enquiries" on public.bulk_enquiries for insert
with check (
  auth.uid() = buyer_user_id
  and status = 'Open'
  and farmer_quote_price is null
  and quoted_by_farmer_id is null
);
drop policy if exists "Farmers view open bulk enquiries" on public.bulk_enquiries;
drop policy if exists "Farmers quote bulk enquiries" on public.bulk_enquiries;
create policy "Farmers view open bulk enquiries" on public.bulk_enquiries for select using (
  status = 'Open'
  and exists (select 1 from public.farmers f where f.user_id = auth.uid())
);
/*
  Do not grant direct client updates to bulk_enquiries. A trusted quote RPC
  must validate farmer ownership and allowed status transitions before writes.
*/

-- Storage bucket for farmer product images (run if storage extension enabled)
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Public view product images" on storage.objects;
create policy "Public view product images" on storage.objects for select using (bucket_id = 'product-images');
drop policy if exists "Authenticated users upload product images" on storage.objects;
create policy "Authenticated users upload product images" on storage.objects for insert with check (
  bucket_id = 'product-images'
  and auth.role() = 'authenticated'
  and (storage.foldername(name))[1] = auth.uid()::text
);
