-- Bunon (বুনন) Bengali Saree E-commerce MVP
-- Migration 003: Supabase Storage Bucket (`bunon-media`) & Storage RLS Policies

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'bunon-media',
  'bunon-media',
  true,
  5242880, -- 5MB per image
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set public = true,
    file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

-- Public read access for storefront imagery
create policy "Public can view bunon-media objects"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'bunon-media');

-- Admin-only upload / update / delete inside bunon-media
create policy "Admins can upload bunon-media objects"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'bunon-media'
    and public.is_admin()
  );

create policy "Admins can update bunon-media objects"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'bunon-media'
    and public.is_admin()
  )
  with check (
    bucket_id = 'bunon-media'
    and public.is_admin()
  );

create policy "Admins can delete bunon-media objects"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'bunon-media'
    and public.is_admin()
  );

