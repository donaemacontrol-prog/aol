-- Adventure of Liberty · schema inicial
-- Execute uma vez no projeto Supabase aolonline.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Administrador',
  public_role text not null default 'Equipe AoL',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_permissions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'editor' check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

create table if not exists public.news_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text,
  content text not null default '',
  cover_image_url text,
  tags text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'published')),
  author_id uuid references public.profiles(id) on delete set null,
  author_name text not null default 'Equipe AoL',
  author_role text not null default 'Equipe AoL',
  author_avatar_url text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists news_posts_status_published_idx on public.news_posts(status, published_at desc);
create index if not exists news_posts_tags_idx on public.news_posts using gin(tags);
create index if not exists news_posts_author_id_idx on public.news_posts(author_id);

create table if not exists public.site_settings (
  id text primary key default 'main',
  version text not null default '0.5.15',
  updated_at timestamptz not null default now()
);
insert into public.site_settings (id, version) values ('main', '0.5.15') on conflict (id) do nothing;

alter table public.profiles enable row level security;
alter table public.admin_permissions enable row level security;
alter table public.news_posts enable row level security;
alter table public.site_settings enable row level security;

grant select on public.profiles to anon, authenticated;
grant select on public.news_posts to anon, authenticated;
grant insert, update, delete on public.news_posts to authenticated;
grant select on public.admin_permissions to authenticated;
grant select on public.site_settings to anon, authenticated;
grant insert, update on public.site_settings to authenticated;

create or replace function public.is_aol_admin()
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select exists (
    select 1 from public.admin_permissions
    where user_id = (select auth.uid())
  );
$$;

drop policy if exists "Public profiles are readable" on public.profiles;
create policy "Public profiles are readable" on public.profiles for select to anon, authenticated using (true);

drop policy if exists "Admins can manage profiles" on public.profiles;
drop policy if exists "Admins can insert profiles" on public.profiles;
create policy "Admins can insert profiles" on public.profiles for insert to authenticated with check (public.is_aol_admin());
drop policy if exists "Admins can update profiles" on public.profiles;
create policy "Admins can update profiles" on public.profiles for update to authenticated using (public.is_aol_admin()) with check (public.is_aol_admin());
drop policy if exists "Admins can delete profiles" on public.profiles;
create policy "Admins can delete profiles" on public.profiles for delete to authenticated using (public.is_aol_admin());

drop policy if exists "Public can read published news" on public.news_posts;
drop policy if exists "Admins can read all news" on public.news_posts;
create policy "Public can read published news" on public.news_posts for select to anon using (status = 'published');
create policy "Admins can read all news" on public.news_posts for select to authenticated using (public.is_aol_admin());

drop policy if exists "Admins can create news" on public.news_posts;
create policy "Admins can create news" on public.news_posts for insert to authenticated with check (public.is_aol_admin());

drop policy if exists "Admins can update news" on public.news_posts;
create policy "Admins can update news" on public.news_posts for update to authenticated using (public.is_aol_admin()) with check (public.is_aol_admin());

drop policy if exists "Admins can delete news" on public.news_posts;
create policy "Admins can delete news" on public.news_posts for delete to authenticated using (public.is_aol_admin());

drop policy if exists "Admins can read permissions" on public.admin_permissions;
drop policy if exists "Users can read their own permission" on public.admin_permissions;
create policy "Users can read their own permission" on public.admin_permissions for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings" on public.site_settings for select to anon, authenticated using (true);
drop policy if exists "Admins can insert site settings" on public.site_settings;
create policy "Admins can insert site settings" on public.site_settings for insert to authenticated with check (public.is_aol_admin());
drop policy if exists "Admins can update site settings" on public.site_settings;
create policy "Admins can update site settings" on public.site_settings for update to authenticated using (public.is_aol_admin()) with check (public.is_aol_admin());

insert into storage.buckets (id, name, public)
values ('news-media', 'news-media', true)
on conflict (id) do nothing;

drop policy if exists "Published media is public" on storage.objects;
create policy "Published media is public" on storage.objects for select to anon, authenticated using (bucket_id = 'news-media');

drop policy if exists "Admins can upload news media" on storage.objects;
create policy "Admins can upload news media" on storage.objects for insert to authenticated with check (bucket_id = 'news-media' and public.is_aol_admin());

drop policy if exists "Admins can update news media" on storage.objects;
create policy "Admins can update news media" on storage.objects for update to authenticated using (bucket_id = 'news-media' and public.is_aol_admin()) with check (bucket_id = 'news-media' and public.is_aol_admin());

drop policy if exists "Admins can delete news media" on storage.objects;
create policy "Admins can delete news media" on storage.objects for delete to authenticated using (bucket_id = 'news-media' and public.is_aol_admin());

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles(id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', 'Administrador'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'news_posts') then
    alter publication supabase_realtime add table public.news_posts;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'site_settings') then
    alter publication supabase_realtime add table public.site_settings;
  end if;
end $$;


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


-- Configuração global editável pelo CMS
alter table public.site_settings add column if not exists game_status text not null default 'offline' check (game_status in ('online','offline','maintenance'));
alter table public.site_settings add column if not exists game_status_label text not null default 'Offline';
alter table public.site_settings add column if not exists nav_items jsonb not null default '[]'::jsonb;
alter table public.site_settings add column if not exists footer_content jsonb not null default '{}'::jsonb;
alter table public.site_settings add column if not exists hero_image_url text;
grant update on public.site_settings to authenticated;
update public.site_settings set game_status = coalesce(game_status, 'offline'), game_status_label = coalesce(game_status_label, 'Offline'), updated_at = now() where id = 'main';
