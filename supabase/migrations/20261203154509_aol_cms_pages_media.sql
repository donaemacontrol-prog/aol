-- CMS editorial de páginas e mídia
create table if not exists public.site_pages (
  id uuid primary key default gen_random_uuid(),
  path text not null unique,
  nav_label text not null default '',
  eyebrow text not null default '',
  title text not null default '',
  subtitle text not null default '',
  hero_image_url text,
  body_markdown text not null default '',
  sections jsonb not null default '[]'::jsonb,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_media (
  id uuid primary key default gen_random_uuid(), name text not null, url text not null,
  alt_text text not null default '', kind text not null default 'image' check (kind in ('image','logo','background','gallery')),
  page_path text, is_active boolean not null default true, uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists site_pages_published_idx on public.site_pages(is_published, path);
create index if not exists site_media_page_idx on public.site_media(page_path, is_active);
alter table public.site_pages enable row level security;
alter table public.site_media enable row level security;
grant select on public.site_pages to anon, authenticated;
grant insert, update, delete on public.site_pages to authenticated;
grant select on public.site_media to anon, authenticated;
grant insert, update, delete on public.site_media to authenticated;

drop policy if exists "Public can read published pages" on public.site_pages;
create policy "Public can read published pages" on public.site_pages for select to anon, authenticated using (is_published = true);
drop policy if exists "Admins can read all pages" on public.site_pages;
create policy "Admins can read all pages" on public.site_pages for select to authenticated using (public.is_aol_admin());
drop policy if exists "Admins can create pages" on public.site_pages;
create policy "Admins can create pages" on public.site_pages for insert to authenticated with check (public.is_aol_admin());
drop policy if exists "Admins can update pages" on public.site_pages;
create policy "Admins can update pages" on public.site_pages for update to authenticated using (public.is_aol_admin()) with check (public.is_aol_admin());
drop policy if exists "Admins can delete pages" on public.site_pages;
create policy "Admins can delete pages" on public.site_pages for delete to authenticated using (public.is_aol_admin());

drop policy if exists "Public can read active media" on public.site_media;
create policy "Public can read active media" on public.site_media for select to anon, authenticated using (is_active = true);
drop policy if exists "Admins can read all media" on public.site_media;
create policy "Admins can read all media" on public.site_media for select to authenticated using (public.is_aol_admin());
drop policy if exists "Admins can create media" on public.site_media;
create policy "Admins can create media" on public.site_media for insert to authenticated with check (public.is_aol_admin());
drop policy if exists "Admins can update media" on public.site_media;
create policy "Admins can update media" on public.site_media for update to authenticated using (public.is_aol_admin());
drop policy if exists "Admins can delete media" on public.site_media;
create policy "Admins can delete media" on public.site_media for delete to authenticated using (public.is_aol_admin());

do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'site_pages') then alter publication supabase_realtime add table public.site_pages; end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'site_media') then alter publication supabase_realtime add table public.site_media; end if;
end $$;
