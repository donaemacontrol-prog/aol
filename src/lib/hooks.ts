import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'
import type { NewsPost } from '../types'
import { defaultSettings, fallbackPages, mergePage, type SitePage, type SiteSettings } from './siteContent'

export function usePublishedPosts(limit?: number) {
  const [posts, setPosts] = useState<NewsPost[]>([])
  const [loading, setLoading] = useState(Boolean(supabase))
  const load = useCallback(async () => {
    if (!supabase) { setLoading(false); return }
    let query = supabase.from('news_posts').select('*').eq('status', 'published').order('published_at', { ascending: false })
    if (limit) query = query.limit(limit)
    const { data } = await query
    setPosts((data ?? []) as NewsPost[]); setLoading(false)
  }, [limit])
  useEffect(() => { void load(); if (!supabase) return; const client = supabase; const channel = client.channel(`aol-public-news-${limit ?? 'all'}`).on('postgres_changes', { event: '*', schema: 'public', table: 'news_posts' }, () => void load()).subscribe(); return () => { void client.removeChannel(channel) } }, [load, limit])
  return { posts, loading, reload: load }
}

export function useAllPosts(enabled: boolean) {
  const [posts, setPosts] = useState<NewsPost[]>([])
  const [loading, setLoading] = useState(enabled)
  const load = useCallback(async () => { if (!supabase || !enabled) { setLoading(false); return }; setLoading(true); const { data } = await supabase.from('news_posts').select('*').order('updated_at', { ascending: false }); setPosts((data ?? []) as NewsPost[]); setLoading(false) }, [enabled])
  useEffect(() => { void load(); if (!supabase || !enabled) return; const client = supabase; const channel = client.channel('aol-admin-news').on('postgres_changes', { event: '*', schema: 'public', table: 'news_posts' }, () => void load()).subscribe(); return () => { void client.removeChannel(channel) } }, [enabled, load])
  return { posts, loading, reload: load }
}

export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings)
  const [loading, setLoading] = useState(Boolean(supabase))
  const load = useCallback(async () => { if (!supabase) { setLoading(false); return }; const { data } = await supabase.from('site_settings').select('version, game_status, game_status_label, nav_items, footer_content, hero_image_url').eq('id', 'main').maybeSingle(); if (data) setSettings((current) => ({ ...current, ...data, nav_items: Array.isArray(data.nav_items) && data.nav_items.length ? data.nav_items : current.nav_items } as typeof current)); setLoading(false) }, [])
  useEffect(() => { void load(); if (!supabase) return; const client = supabase; const channel = client.channel('aol-site-settings').on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, () => void load()).subscribe(); return () => { void client.removeChannel(channel) } }, [load])
  return { ...settings, loading, reload: load }
}

export function useSitePage(path: string, admin = false) {
  const [page, setPage] = useState<SitePage>(mergePage(fallbackPages[path], path))
  const [loading, setLoading] = useState(Boolean(supabase))
  const load = useCallback(async () => { if (!supabase) { setLoading(false); return }; const query = supabase.from('site_pages').select('*').eq('path', path); const { data } = admin ? await query.maybeSingle() : await query.eq('is_published', true).maybeSingle(); if (data) setPage(mergePage(data as SitePage, path)); setLoading(false) }, [admin, path])
  useEffect(() => { void load(); if (!supabase) return; const client = supabase; const channel = client.channel(`aol-page-${path}-${admin ? 'admin' : 'public'}`).on('postgres_changes', { event: '*', schema: 'public', table: 'site_pages', filter: `path=eq.${path}` }, () => void load()).subscribe(); return () => { void client.removeChannel(channel) } }, [load, path, admin])
  return { page, loading, reload: load }
}

export function useAllSitePages(enabled: boolean) {
  const [pages, setPages] = useState<SitePage[]>([])
  const [loading, setLoading] = useState(enabled)
  const load = useCallback(async () => { if (!supabase || !enabled) { setLoading(false); return }; setLoading(true); const { data } = await supabase.from('site_pages').select('*').order('path'); setPages((data ?? []).map((item) => mergePage(item as SitePage, item.path))); setLoading(false) }, [enabled])
  useEffect(() => { void load(); if (!supabase || !enabled) return; const client = supabase; const channel = client.channel('aol-admin-pages').on('postgres_changes', { event: '*', schema: 'public', table: 'site_pages' }, () => void load()).subscribe(); return () => { void client.removeChannel(channel) } }, [enabled, load])
  return { pages, loading, reload: load }
}

export function useAdminSession() {
  const [session, setSession] = useState<unknown>(null); const [isAdmin, setIsAdmin] = useState(false); const [loading, setLoading] = useState(true)
  useEffect(() => { if (!supabase) { setLoading(false); return }; const client = supabase; let active = true; const check = async (nextSession: unknown) => { setSession(nextSession); const user = (nextSession as { user?: { id: string } } | null)?.user; if (!user) { if (active) { setIsAdmin(false); setLoading(false) }; return }; const { data } = await client.from('admin_permissions').select('role').eq('user_id', user.id).maybeSingle(); if (active) { setIsAdmin(Boolean(data)); setLoading(false) } }; void client.auth.getSession().then(({ data }) => check(data.session)); const { data: listener } = client.auth.onAuthStateChange((_event, next) => { void check(next) }); return () => { active = false; listener.subscription.unsubscribe() } }, [])
  return { session, isAdmin, loading }
}
