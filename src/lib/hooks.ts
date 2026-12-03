import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'
import type { NewsPost } from '../types'

export function usePublishedPosts(limit?: number) {
  const [posts, setPosts] = useState<NewsPost[]>([])
  const [loading, setLoading] = useState(Boolean(supabase))

  const load = useCallback(async () => {
    if (!supabase) {
      setLoading(false)
      return
    }
    let query = supabase
      .from('news_posts')
      .select('*')
      .eq('status', 'published')
      .order('published_at', { ascending: false })
    if (limit) query = query.limit(limit)
    const { data } = await query
    setPosts((data ?? []) as NewsPost[])
    setLoading(false)
  }, [limit])

  useEffect(() => {
    load()
    if (!supabase) return
    const client = supabase
    const channel = client
      .channel(`aol-public-news-${limit ?? 'all'}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'news_posts' }, load)
      .subscribe()
    return () => { void client.removeChannel(channel) }
  }, [load])

  return { posts, loading, reload: load }
}

export function useAllPosts(enabled: boolean) {
  const [posts, setPosts] = useState<NewsPost[]>([])
  const [loading, setLoading] = useState(enabled)

  const load = useCallback(async () => {
    if (!supabase || !enabled) {
      setLoading(false)
      return
    }
    setLoading(true)
    const { data } = await supabase.from('news_posts').select('*').order('updated_at', { ascending: false })
    setPosts((data ?? []) as NewsPost[])
    setLoading(false)
  }, [enabled])

  useEffect(() => {
    load()
    if (!supabase || !enabled) return
    const client = supabase
    const channel = client
      .channel('aol-admin-news')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'news_posts' }, load)
      .subscribe()
    return () => { void client.removeChannel(channel) }
  }, [enabled, load])

  return { posts, loading, reload: load }
}

export function useSiteSettings() {
  const [version, setVersion] = useState('0.5.15')
  const [loading, setLoading] = useState(Boolean(supabase))

  const load = useCallback(async () => {
    if (!supabase) {
      setLoading(false)
      return
    }
    const { data } = await supabase.from('site_settings').select('version').eq('id', 'main').maybeSingle()
    if (data?.version) setVersion(data.version)
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
    if (!supabase) return
    const client = supabase
    const channel = client
      .channel('aol-site-settings')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, load)
      .subscribe()
    return () => { void client.removeChannel(channel) }
  }, [load])

  return { version, loading, reload: load }
}

export function useAdminSession() {
  const [session, setSession] = useState<unknown>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    const client = supabase
    let active = true
    const check = async (nextSession: unknown) => {
      setSession(nextSession)
      const user = (nextSession as { user?: { id: string } } | null)?.user
      if (!user) { if (active) { setIsAdmin(false); setLoading(false) } ; return }
      const { data } = await client.from('admin_permissions').select('role').eq('user_id', user.id).maybeSingle()
      if (active) { setIsAdmin(Boolean(data)); setLoading(false) }
    }
    client.auth.getSession().then(({ data }) => check(data.session))
    const { data: listener } = client.auth.onAuthStateChange((_event, next) => { void check(next) })
    return () => { active = false; listener.subscription.unsubscribe() }
  }, [])

  return { session, isAdmin, loading }
}
