-- Bunon (বুনন) Bengali Saree E-commerce MVP
-- Migration 002: Database Row Level Security (RLS) Policies

alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.vendors enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.store_settings enable row level security;
alter table public.banners enable row level security;
alter table public.homepage_sections enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Admins: only active admins can view admin list; modifications via service role / SQL
create policy "Admins can view active admin profiles"
  on public.admins for select
  to authenticated
  using (public.is_admin());

-- Categories: public reads active categories; admins manage all
create policy "Public can read active categories"
  on public.categories for select
  to anon, authenticated
  using (is_active = true or public.is_admin());

create policy "Admins can insert categories"
  on public.categories for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can update categories"
  on public.categories for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete categories"
  on public.categories for delete
  to authenticated
  using (public.is_admin());

-- Vendors: strictly admin-only
create policy "Admins can manage vendors"
  on public.vendors for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Products: public reads active & non-archived products; admins manage all
create policy "Public can read active products"
  on public.products for select
  to anon, authenticated
  using ((is_active = true and is_archived = false) or public.is_admin());

create policy "Admins can insert products"
  on public.products for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can update products"
  on public.products for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete products"
  on public.products for delete
  to authenticated
  using (public.is_admin());

-- Product Images: public reads images belonging to active products; admins manage all
create policy "Public can read active product images"
  on public.product_images for select
  to anon, authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.products p
      where p.id = product_id
        and p.is_active = true
        and p.is_archived = false
    )
  );

create policy "Admins can insert product images"
  on public.product_images for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can update product images"
  on public.product_images for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete product images"
  on public.product_images for delete
  to authenticated
  using (public.is_admin());

-- Store Settings: public read; admin update
create policy "Public can read store settings"
  on public.store_settings for select
  to anon, authenticated
  using (true);

create policy "Admins can update store settings"
  on public.store_settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Banners: public reads active banners; admin manages all
create policy "Public can read active banners"
  on public.banners for select
  to anon, authenticated
  using (is_active = true or public.is_admin());

create policy "Admins can manage banners"
  on public.banners for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Homepage Sections: public read; admin update
create policy "Public can read homepage sections"
  on public.homepage_sections for select
  to anon, authenticated
  using (true);

create policy "Admins can manage homepage sections"
  on public.homepage_sections for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Orders & Order Items: strictly admin-only direct access (guest order creation runs via server-side route / service role + create_cod_order RPC)
create policy "Admins can read and update orders"
  on public.orders for select
  to authenticated
  using (public.is_admin());

create policy "Admins can update orders"
  on public.orders for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can read order items"
  on public.order_items for select
  to authenticated
  using (public.is_admin());

