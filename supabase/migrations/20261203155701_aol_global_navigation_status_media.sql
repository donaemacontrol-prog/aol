alter table public.site_settings add column if not exists game_status text not null default 'offline' check (game_status in ('online','offline','maintenance'));
alter table public.site_settings add column if not exists game_status_label text not null default 'Offline';
alter table public.site_settings add column if not exists nav_items jsonb not null default '[]'::jsonb;
alter table public.site_settings add column if not exists footer_content jsonb not null default '{}'::jsonb;
alter table public.site_settings add column if not exists hero_image_url text;
grant update on public.site_settings to authenticated;
update public.site_settings set game_status = coalesce(game_status, 'offline'), game_status_label = coalesce(game_status_label, 'Offline'), updated_at = now() where id = 'main';
