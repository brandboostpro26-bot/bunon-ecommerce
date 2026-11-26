-- Bunon (বুনন) Bengali Saree E-commerce MVP
-- Migration 001: Core Tables, Constraints, Triggers, Atomic Order & Stock RPCs

create extension if not exists "pgcrypto";

-- Generic updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 1. Admins table (mapped to Supabase Auth users; no public signup)
create table if not exists public.admins (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text,
  role text not null default 'admin',
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_admins_updated_at
  before update on public.admins
  for each row execute function public.set_updated_at();

-- Helper function used across RLS policies
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admins
    where id = auth.uid()
      and is_active = true
  );
$$;

-- 2. Categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name_bn text not null,
  slug text unique not null,
  description_bn text,
  image_url text,
  image_path text,
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_categories_active_order
  on public.categories(is_active, display_order);

create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- 3. Vendors (internal supplier directory; no vendor login)
create table if not exists public.vendors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  address text,
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_vendors_active on public.vendors(is_active);

create trigger trg_vendors_updated_at
  before update on public.vendors
  for each row execute function public.set_updated_at();

-- 4. Products (Sarees)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name_bn text not null,
  slug text unique not null,
  sku text,
  description_bn text,
  fabric_bn text,
  length_bn text,
  blouse_piece_bn text,
  color_bn text,
  care_bn text,
  regular_price numeric(10, 2) not null check (regular_price >= 0),
  discount_price numeric(10, 2) check (
    discount_price is null
    or (discount_price >= 0 and discount_price <= regular_price)
  ),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  category_id uuid references public.categories(id) on delete set null,
  vendor_id uuid references public.vendors(id) on delete set null,
  is_featured boolean not null default false,
  is_new_arrival boolean not null default false,
  is_popular boolean not null default false,
  is_festival boolean not null default false,
  is_active boolean not null default true,
  is_archived boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_products_storefront
  on public.products(is_active, is_archived, created_at desc);
create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_vendor on public.products(vendor_id);

create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- 5. Product Images
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  storage_path text,
  alt_text text,
  is_primary boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_product_images_product
  on public.product_images(product_id, sort_order);

-- 6. Store Settings (single row id = 1)
create table if not exists public.store_settings (
  id integer primary key default 1 check (id = 1),
  store_name_bn text not null default 'বুনন',
  store_name_en text not null default 'Bunon',
  tagline_en text not null default 'Every Thread Holds a Story.',
  logo_url text,
  logo_path text,
  contact_phone text not null default '+880 1700-000000',
  contact_email text not null default 'hello@bunonnbd.com',
  contact_address_bn text not null default 'ঢাকা, বাংলাদেশ',
  facebook_url text not null default 'https://www.facebook.com',
  footer_text_bn text not null default 'বাংলার ঐতিহ্যবাহী তাঁত ও কারুশিল্পের প্রতিটি সুতোয় বোনা গল্প।',
  default_delivery_charge numeric(10, 2) not null default 120 check (default_delivery_charge >= 0),
  inside_dhaka_charge numeric(10, 2) not null default 80 check (inside_dhaka_charge >= 0),
  outside_dhaka_charge numeric(10, 2) not null default 130 check (outside_dhaka_charge >= 0),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_store_settings_updated_at
  before update on public.store_settings
  for each row execute function public.set_updated_at();

-- 7. Banners (Hero & Promotional)
create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  placement text not null check (placement in ('hero', 'promo')),
  title_bn text not null,
  subtitle_bn text,
  cta_text_bn text,
  cta_link text,
  image_url text not null,
  storage_path text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_banners_placement_active
  on public.banners(placement, is_active, sort_order);

create trigger trg_banners_updated_at
  before update on public.banners
  for each row execute function public.set_updated_at();

-- 8. Homepage Sections
create table if not exists public.homepage_sections (
  id uuid primary key default gen_random_uuid(),
  section_key text unique not null,
  title_bn text not null,
  subtitle_bn text,
  content_bn text,
  is_enabled boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_homepage_sections_updated_at
  before update on public.homepage_sections
  for each row execute function public.set_updated_at();

-- 9. Orders (Guest COD checkout)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  confirmation_token text unique not null default encode(gen_random_bytes(16), 'hex'),
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  division text,
  district text,
  upazila text,
  full_address text not null,
  customer_note text,
  payment_method text not null default 'COD' check (payment_method = 'COD'),
  delivery_zone text not null default 'outside_dhaka' check (delivery_zone in ('inside_dhaka', 'outside_dhaka')),
  subtotal numeric(10, 2) not null check (subtotal >= 0),
  delivery_charge numeric(10, 2) not null check (delivery_charge >= 0),
  total_amount numeric(10, 2) not null check (total_amount >= 0),
  status text not null default 'নতুন অর্ডার' check (
    status in (
      'নতুন অর্ডার',
      'নিশ্চিত করা হয়েছে',
      'প্রসেসিং',
      'পাঠানো হয়েছে',
      'ডেলিভারি সম্পন্ন',
      'বাতিল'
    )
  ),
  stock_deducted boolean not null default true,
  internal_note text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_orders_created_at on public.orders(created_at desc);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_number on public.orders(order_number);

create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- 10. Order Items (Historical snapshots preserved)
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  vendor_id uuid references public.vendors(id) on delete set null,
  product_name_snapshot text not null,
  product_slug_snapshot text,
  product_image_snapshot text,
  sku_snapshot text,
  vendor_name_snapshot text,
  vendor_phone_snapshot text,
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  line_total numeric(10, 2) not null check (line_total >= 0),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_order_items_order on public.order_items(order_id);

-- 11. Atomic COD Order Creation Function (Server-side price, delivery, stock validation)
create or replace function public.create_cod_order(
  p_customer_name text,
  p_customer_phone text,
  p_customer_email text,
  p_division text,
  p_district text,
  p_upazila text,
  p_full_address text,
  p_customer_note text,
  p_delivery_zone text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item jsonb;
  v_product_id uuid;
  v_qty integer;
  v_product record;
  v_primary_image text;
  v_vendor record;
  v_unit_price numeric(10, 2);
  v_line_total numeric(10, 2);
  v_subtotal numeric(10, 2) := 0;
  v_delivery_charge numeric(10, 2) := 130;
  v_total numeric(10, 2);
  v_settings record;
  v_order_id uuid;
  v_order_number text;
  v_confirmation_token text;
  v_zone text;
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'EMPTY_CART';
  end if;

  v_zone := case
    when p_delivery_zone = 'inside_dhaka' then 'inside_dhaka'
    else 'outside_dhaka'
  end;

  select * into v_settings from public.store_settings where id = 1;
  if found then
    if v_zone = 'inside_dhaka' then
      v_delivery_charge := v_settings.inside_dhaka_charge;
    else
      v_delivery_charge := v_settings.outside_dhaka_charge;
    end if;
  end if;

  -- Generate unique human-readable order number
  v_order_number := 'BN-' || to_char(timezone('Asia/Dhaka', now()), 'YYMMDD') || '-' || upper(substr(encode(gen_random_bytes(3), 'hex'), 1, 5));

  insert into public.orders (
    order_number,
    customer_name,
    customer_phone,
    customer_email,
    division,
    district,
    upazila,
    full_address,
    customer_note,
    payment_method,
    delivery_zone,
    subtotal,
    delivery_charge,
    total_amount,
    status,
    stock_deducted
  )
  values (
    v_order_number,
    trim(p_customer_name),
    trim(p_customer_phone),
    nullif(trim(coalesce(p_customer_email, '')), ''),
    nullif(trim(coalesce(p_division, '')), ''),
    nullif(trim(coalesce(p_district, '')), ''),
    nullif(trim(coalesce(p_upazila, '')), ''),
    trim(p_full_address),
    nullif(trim(coalesce(p_customer_note, '')), ''),
    'COD',
    v_zone,
    0,
    v_delivery_charge,
    0,
    'নতুন অর্ডার',
    true
  )
  returning id, confirmation_token into v_order_id, v_confirmation_token;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_product_id := (v_item ->> 'productId')::uuid;
    v_qty := (v_item ->> 'quantity')::integer;

    if v_qty is null or v_qty <= 0 then
      raise exception 'INVALID_QUANTITY';
    end if;

    -- Lock product row to prevent race conditions on stock
    select * into v_product
    from public.products
    where id = v_product_id
      and is_active = true
      and is_archived = false
    for update;

    if not found then
      raise exception 'PRODUCT_UNAVAILABLE:%', v_product_id;
    end if;

    if v_product.stock_quantity < v_qty then
      raise exception 'INSUFFICIENT_STOCK:%', v_product.name_bn;
    end if;

    v_unit_price := coalesce(v_product.discount_price, v_product.regular_price);
    v_line_total := v_unit_price * v_qty;
    v_subtotal := v_subtotal + v_line_total;

    select image_url into v_primary_image
    from public.product_images
    where product_id = v_product.id
    order by is_primary desc, sort_order asc
    limit 1;

    v_vendor := null;
    if v_product.vendor_id is not null then
      select id, name, phone into v_vendor
      from public.vendors
      where id = v_product.vendor_id;
    end if;

    insert into public.order_items (
      order_id,
      product_id,
      vendor_id,
      product_name_snapshot,
      product_slug_snapshot,
      product_image_snapshot,
      sku_snapshot,
      vendor_name_snapshot,
      vendor_phone_snapshot,
      unit_price,
      quantity,
      line_total
    )
    values (
      v_order_id,
      v_product.id,
      v_product.vendor_id,
      v_product.name_bn,
      v_product.slug,
      v_primary_image,
      v_product.sku,
      case when v_vendor is not null then v_vendor.name else null end,
      case when v_vendor is not null then v_vendor.phone else null end,
      v_unit_price,
      v_qty,
      v_line_total
    );

    update public.products
    set stock_quantity = stock_quantity - v_qty
    where id = v_product.id;
  end loop;

  v_total := v_subtotal + v_delivery_charge;

  update public.orders
  set subtotal = v_subtotal,
      total_amount = v_total
  where id = v_order_id;

  return jsonb_build_object(
    'orderId', v_order_id,
    'orderNumber', v_order_number,
    'confirmationToken', v_confirmation_token,
    'subtotal', v_subtotal,
    'deliveryCharge', v_delivery_charge,
    'totalAmount', v_total
  );
end;
$$;

-- 12. Atomic Admin Order Status Update Function (prevents duplicate stock deduction/restoration)
create or replace function public.update_order_status_atomic(
  p_order_id uuid,
  p_new_status text,
  p_internal_note text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order record;
  v_item record;
  v_prod_stock integer;
begin
  select * into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'ORDER_NOT_FOUND';
  end if;

  if p_new_status = 'বাতিল' and v_order.stock_deducted = true then
    for v_item in
      select product_id, quantity
      from public.order_items
      where order_id = p_order_id and product_id is not null
    loop
      update public.products
      set stock_quantity = stock_quantity + v_item.quantity
      where id = v_item.product_id;
    end loop;

    update public.orders
    set status = p_new_status,
        stock_deducted = false,
        internal_note = coalesce(p_internal_note, internal_note)
    where id = p_order_id;

  elsif p_new_status <> 'বাতিল' and v_order.stock_deducted = false then
    for v_item in
      select product_id, quantity, product_name_snapshot
      from public.order_items
      where order_id = p_order_id and product_id is not null
    loop
      select stock_quantity into v_prod_stock
      from public.products
      where id = v_item.product_id
      for update;

      if v_prod_stock is null or v_prod_stock < v_item.quantity then
        raise exception 'INSUFFICIENT_STOCK_FOR_REACTIVATION:%', v_item.product_name_snapshot;
      end if;

      update public.products
      set stock_quantity = stock_quantity - v_item.quantity
      where id = v_item.product_id;
    end loop;

    update public.orders
    set status = p_new_status,
        stock_deducted = true,
        internal_note = coalesce(p_internal_note, internal_note)
    where id = p_order_id;

  else
    update public.orders
    set status = p_new_status,
        internal_note = coalesce(p_internal_note, internal_note)
    where id = p_order_id;
  end if;
end;
$$;

