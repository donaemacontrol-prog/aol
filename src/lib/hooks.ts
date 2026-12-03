import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'
import type { NewsPost } from '../types'
import { defaultSettings, fallbackPages, mergePage, type SitePage, type SiteSettings } from './siteContent'

let channelSequence = 0

function safeChannelName(prefix: string) {
  channelSequence += 1
  return `${prefix}-${channelSequence}`
}

function subscribeSafely(
  name: string,
  setup: (channel: ReturnType<NonNullable<typeof supabase>['channel']>) => void,
) {
  if (!supabase) return () => undefined
  const client = supabase
  const channel = client.channel(safeChannelName(name))
  try {
    setup(channel)
    channel.subscribe((status) => {
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        // Realtime é uma melhoria de atualização ao vivo; nunca deve impedir a página de renderizar.
        console.warn(`[AoL] Realtime indisponível em ${name}: ${status}`)
      }
    })
  } catch (error) {
    console.warn(`[AoL] Não foi possível iniciar Realtime em ${name}.`, error)
  }
  return () => { void client.removeChannel(channel) }
}

export function usePublishedPosts(limit?: number) {
  const [posts, setPosts] = useState<NewsPost[]>([])
  const [loading, setLoading] = useState(Boolean(supabase))
  const load = useCallback(async () => {
    if (!supabase) { setLoading(false); return }
    try {
      let query = supabase.from('news_posts').select('*').eq('status', 'published').order('published_at', { ascending: false })
      if (limit) query = query.limit(limit)
      const { data } = await query
      setPosts((data ?? []) as NewsPost[])
    } catch (error) {
      console.warn('[AoL] Falha ao carregar novidades.', error)
      setPosts([])
    } finally { setLoading(false) }
  }, [limit])
  useEffect(() => {
    void load()
    return subscribeSafely(`aol-public-news-${limit ?? 'all'}`, (channel) => {
      channel.on('postgres_changes', { event: '*', schema: 'public', table: 'news_posts' }, () => void load())
    })
  }, [load, limit])
  return { posts, loading, reload: load }
}

export function useAllPosts(enabled: boolean) {
  const [posts, setPosts] = useState<NewsPost[]>([])
  const [loading, setLoading] = useState(enabled)
  const load = useCallback(async () => {
    if (!supabase || !enabled) { setLoading(false); return }
    setLoading(true)
    try {
      const { data } = await supabase.from('news_posts').select('*').order('updated_at', { ascending: false })
      setPosts((data ?? []) as NewsPost[])
    } catch (error) {
      console.warn('[AoL] Falha ao carregar posts administrativos.', error)
      setPosts([])
    } finally { setLoading(false) }
  }, [enabled])
  useEffect(() => {
    void load()
    if (!supabase || !enabled) return
    return subscribeSafely('aol-admin-news', (channel) => {
      channel.on('postgres_changes', { event: '*', schema: 'public', table: 'news_posts' }, () => void load())
    })
  }, [enabled, load])
  return { posts, loading, reload: load }
}

export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings)
  const [loading, setLoading] = useState(Boolean(supabase))
  const load = useCallback(async () => {
    if (!supabase) { setLoading(false); return }
    try {
      const { data } = await supabase.from('site_settings').select('version, game_status, game_status_label, nav_items, footer_content, hero_image_url').eq('id', 'main').maybeSingle()
      if (data) {
        setSettings((current) => ({
          ...current,
          ...data,
          game_status: data.game_status === 'online' || data.game_status === 'maintenance' ? data.game_status : 'offline',
          game_status_label: typeof data.game_status_label === 'string' && data.game_status_label ? data.game_status_label : current.game_status_label,
          nav_items: Array.isArray(data.nav_items) && data.nav_items.length ? data.nav_items : current.nav_items,
          footer_content: data.footer_content && typeof data.footer_content === 'object' ? { ...current.footer_content, ...data.footer_content } : current.footer_content,
          hero_image_url: typeof data.hero_image_url === 'string' && data.hero_image_url ? data.hero_image_url : current.hero_image_url,
        }))
      }
    } catch (error) {
      console.warn('[AoL] Falha ao carregar configurações globais.', error)
    } finally { setLoading(false) }
  }, [])
  useEffect(() => {
    void load()
    return subscribeSafely('aol-site-settings', (channel) => {
      channel.on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, () => void load())
    })
  }, [load])
  return { ...settings, loading, reload: load }
}

export function useSitePage(path: string, admin = false) {
  const [page, setPage] = useState<SitePage>(mergePage(fallbackPages[path], path))
  const [loading, setLoading] = useState(Boolean(supabase))
  const load = useCallback(async () => {
    if (!supabase) { setLoading(false); return }
    try {
      const query = supabase.from('site_pages').select('*').eq('path', path)
      const { data } = admin ? await query.maybeSingle() : await query.eq('is_published', true).maybeSingle()
      if (data) setPage(mergePage(data as SitePage, path))
    } catch (error) {
      console.warn(`[AoL] Falha ao carregar a página ${path}.`, error)
    } finally { setLoading(false) }
  }, [admin, path])
  useEffect(() => {
    void load()
    return subscribeSafely(`aol-page-${path}-${admin ? 'admin' : 'public'}`, (channel) => {
      channel.on('postgres_changes', { event: '*', schema: 'public', table: 'site_pages', filter: `path=eq.${path}` }, () => void load())
    })
  }, [load, path, admin])
  return { page, loading, reload: load }
}

export function useAllSitePages(enabled: boolean) {
  const [pages, setPages] = useState<SitePage[]>([])
  const [loading, setLoading] = useState(enabled)
  const load = useCallback(async () => {
    if (!supabase || !enabled) { setLoading(false); return }
    setLoading(true)
    try {
      const { data } = await supabase.from('site_pages').select('*').order('path')
      setPages((data ?? []).map((item) => mergePage(item as SitePage, item.path)))
    } catch (error) {
      console.warn('[AoL] Falha ao carregar páginas administrativas.', error)
      setPages([])
    } finally { setLoading(false) }
  }, [enabled])
  useEffect(() => {
    void load()
    if (!supabase || !enabled) return
    return subscribeSafely('aol-admin-pages', (channel) => {
      channel.on('postgres_changes', { event: '*', schema: 'public', table: 'site_pages' }, () => void load())
    })
  }, [enabled, load])
  return { pages, loading, reload: load }
}

export function useAdminSession() {
  const [session, setSession] = useState<unknown>(null); const [isAdmin, setIsAdmin] = useState(false); const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    const client = supabase; let active = true
    const check = async (nextSession: unknown) => {
      setSession(nextSession)
      const user = (nextSession as { user?: { id: string } } | null)?.user
      if (!user) { if (active) { setIsAdmin(false); setLoading(false) }; return }
      try {
        const { data } = await client.from('admin_permissions').select('role').eq('user_id', user.id).maybeSingle()
        if (active) setIsAdmin(Boolean(data))
      } catch (error) { console.warn('[AoL] Falha ao verificar sessão administrativa.', error) }
      if (active) setLoading(false)
    }
    void client.auth.getSession().then(({ data }) => check(data.session))
    const { data: listener } = client.auth.onAuthStateChange((_event, next) => { void check(next) })
    return () => { active = false; listener.subscription.unsubscribe() }
  }, [])
  return { session, isAdmin, loading }
}
