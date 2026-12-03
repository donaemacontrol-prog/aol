import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { formatDate, slugify } from '../lib/format'
import { useAdminSession, useAllPosts } from '../lib/hooks'
import { renderMarkdown } from '../lib/markdown'
import { supabase } from '../lib/supabase'
import type { AuthorProfile, NewsPost } from '../types'

type Tab = 'overview' | 'posts' | 'editor' | 'settings'
type Draft = {
  title: string
  slug: string
  excerpt: string
  content: string
  tags: string
  cover_image_url: string
  status: 'draft' | 'published'
}

const emptyDraft: Draft = { title: '', slug: '', excerpt: '', content: '', tags: '', cover_image_url: '', status: 'draft' }

function Login({ onDone, version }: { onDone: () => void; version: string }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!supabase) { setMessage('Configure as variáveis do Supabase no Netlify.'); return }
    setBusy(true); setMessage('')
    const email = username.includes('@') ? username.trim() : `${username.trim().toLowerCase()}@aol.local`
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setMessage(error.message.includes('Invalid login') ? 'Usuário ou senha incorretos.' : error.message)
    else onDone()
    setBusy(false)
  }

  return <><Header /><main className="admin-shell"><div className="admin-login"><span className="eyebrow">Área restrita</span><h1>Portal do administrador</h1><p>Entre com sua conta autorizada para publicar novidades e atualizar o site.</p><form onSubmit={submit}><label>Usuário<input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="cristianofarias" autoComplete="username" required /></label><label>Senha<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Sua senha" autoComplete="current-password" required /></label><button className="button button-primary" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>{message && <div className="form-message" role="alert">{message}</div>}</form><small className="login-note">A senha é armazenada de forma segura pelo Supabase Auth e pode ser alterada dentro do painel.</small></div></main><Footer version={version} /></>
}

function Unauthorized({ onSignOut, version }: { onSignOut: () => void; version: string }) {
  return <><Header /><main className="admin-shell"><div className="admin-login"><span className="eyebrow">Acesso negado</span><h1>Conta sem permissão</h1><p>Esta conta não possui permissão administrativa no portal. Peça a um administrador para liberar seu acesso.</p><button className="button button-secondary" onClick={onSignOut}>Sair</button></div></main><Footer version={version} /></>
}

export function Admin({ version }: { version: string }) {
  const { session, isAdmin, loading } = useAdminSession()
  const { posts, loading: postsLoading, reload } = useAllPosts(isAdmin)
  const [tab, setTab] = useState<Tab>('overview')
  const [draft, setDraft] = useState<Draft>(emptyDraft)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [profile, setProfile] = useState<AuthorProfile | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [newVersion, setNewVersion] = useState(version)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const coverInputRef = useRef<HTMLInputElement>(null)
  const inlineInputRef = useRef<HTMLInputElement>(null)

  const user = (session as { user?: { id: string; email?: string } } | null)?.user
  const currentPost = useMemo(() => posts.find((post) => post.id === editingId), [posts, editingId])

  useEffect(() => {
    if (!user || !supabase) return
    supabase.from('profiles').select('id, display_name, public_role, avatar_url').eq('id', user.id).maybeSingle().then(({ data }) => setProfile(data as AuthorProfile | null))
  }, [user])

  useEffect(() => { setNewVersion(version) }, [version])

  const resetDraft = () => { setDraft(emptyDraft); setEditingId(null); setMessage(''); setError('') }
  const openNew = () => { resetDraft(); setTab('editor') }
  const openPost = (post: NewsPost) => {
    setEditingId(post.id)
    setDraft({ title: post.title, slug: post.slug, excerpt: post.excerpt ?? '', content: post.content, tags: post.tags.join(', '), cover_image_url: post.cover_image_url ?? '', status: post.status })
    setTab('editor'); setMessage(''); setError('')
  }

  const upload = async (file: File) => {
    if (!supabase || !user) throw new Error('Sessão inválida.')
    const path = `${user.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`
    const { error: uploadError } = await supabase.storage.from('news-media').upload(path, file, { upsert: false })
    if (uploadError) throw uploadError
    return supabase.storage.from('news-media').getPublicUrl(path).data.publicUrl
  }

  const handleCover = async (file: File) => {
    try {
      const url = await upload(file)
      setDraft((current) => ({ ...current, cover_image_url: url }))
      setMessage('Capa enviada.')
    }
    catch (uploadError) { setError(uploadError instanceof Error ? uploadError.message : 'Não foi possível enviar a capa.') }
  }

  const handleInline = async (file: File) => {
    try { insertMarkdown(`![${file.name}](${await upload(file)})`, '') }
    catch (uploadError) { setError(uploadError instanceof Error ? uploadError.message : 'Não foi possível enviar a imagem.') }
  }

  const insertMarkdown = (before: string, after = '', placeholder = 'texto') => {
    const el = textareaRef.current
    if (!el) { setDraft((current) => ({ ...current, content: current.content + before + placeholder + after })); return }
    const start = el.selectionStart
    const end = el.selectionEnd
    const selected = draft.content.slice(start, end) || placeholder
    const next = `${draft.content.slice(0, start)}${before}${selected}${after}${draft.content.slice(end)}`
    setDraft((current) => ({ ...current, content: next }))
    window.requestAnimationFrame(() => { el.focus(); el.setSelectionRange(start + before.length, start + before.length + selected.length) })
  }

  const save = async (status: 'draft' | 'published') => {
    if (!supabase || !user) return
    if (!draft.title.trim() || !draft.content.trim()) { setError('Preencha o título e o conteúdo antes de salvar.'); return }
    setSaving(true); setError(''); setMessage('')
    const slug = draft.slug.trim() || slugify(draft.title)
    const payload = {
      title: draft.title.trim(),
      slug,
      excerpt: draft.excerpt.trim(),
      content: draft.content,
      cover_image_url: draft.cover_image_url || null,
      tags: draft.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      status,
      author_id: user.id,
      author_name: profile?.display_name || 'Cristiano Farias',
      author_role: profile?.public_role || 'Administrador',
      author_avatar_url: profile?.avatar_url || null,
      published_at: status === 'published' ? (currentPost?.published_at || new Date().toISOString()) : null,
      updated_at: new Date().toISOString(),
    }
    const result = editingId
      ? await supabase.from('news_posts').update(payload).eq('id', editingId)
      : await supabase.from('news_posts').insert(payload).select('id').single()
    if (result.error) { setError(result.error.message); setSaving(false); return }
    if (!editingId && result.data) setEditingId(result.data.id)
    setDraft((current) => ({ ...current, slug, status }))
    setMessage(status === 'published' ? 'Publicado. O site já está recebendo a atualização.' : 'Rascunho salvo no Supabase.')
    await reload()
    setSaving(false)
  }

  const quickStatus = async (post: NewsPost) => {
    if (!supabase) return
    const next = post.status === 'published' ? 'draft' : 'published'
    const { error: updateError } = await supabase.from('news_posts').update({ status: next, published_at: next === 'published' ? (post.published_at || new Date().toISOString()) : null, updated_at: new Date().toISOString() }).eq('id', post.id)
    if (updateError) setError(updateError.message)
    else setMessage(next === 'published' ? 'Publicação liberada no site.' : 'Publicação retirada do site.')
    await reload()
  }

  const remove = async (post: NewsPost) => {
    if (!supabase || !window.confirm(`Excluir “${post.title}”? Esta ação não pode ser desfeita.`)) return
    const { error: deleteError } = await supabase.from('news_posts').delete().eq('id', post.id)
    if (deleteError) setError(deleteError.message)
    else { setMessage('Publicação excluída.'); if (editingId === post.id) resetDraft() }
    await reload()
  }

  const saveVersion = async () => {
    if (!supabase || !newVersion.trim()) return
    const { error: updateError } = await supabase.from('site_settings').upsert({ id: 'main', version: newVersion.trim(), updated_at: new Date().toISOString() })
    if (updateError) setError(updateError.message)
    else setMessage('Versão atualizada no site.')
  }

  const saveProfile = async () => {
    if (!supabase || !user || !profile) return
    const { error: updateError } = await supabase.from('profiles').update({ display_name: profile.display_name, public_role: profile.public_role, avatar_url: profile.avatar_url || null, updated_at: new Date().toISOString() }).eq('id', user.id)
    if (updateError) setError(updateError.message)
    else setMessage('Perfil do autor atualizado.')
  }

  const changePassword = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!supabase) return
    if (newPassword.length < 6) { setError('A nova senha precisa ter pelo menos 6 caracteres.'); return }
    if (newPassword !== confirmPassword) { setError('As senhas não coincidem.'); return }
    const { error: passwordError } = await supabase.auth.updateUser({ password: newPassword })
    if (passwordError) setError(passwordError.message)
    else { setMessage('Senha alterada. Use a nova senha no próximo acesso.'); setNewPassword(''); setConfirmPassword('') }
  }

  if (loading) return <><Header /><main className="admin-shell"><div className="empty-state">Verificando acesso…</div></main><Footer version={version} /></>
  if (!supabase) return <><Header /><main className="admin-shell"><div className="admin-login"><h1>Supabase não configurado</h1><p>Adicione as variáveis públicas do Supabase no Netlify.</p></div></main><Footer version={version} /></>
  if (!session) return <Login onDone={() => undefined} version={version} />
  if (!isAdmin) return <Unauthorized onSignOut={() => void supabase?.auth.signOut()} version={version} />

  const published = posts.filter((post) => post.status === 'published').length
  const drafts = posts.length - published
  const lastPost = posts[0]

  return <><Header /><main className="admin-shell">
    <div className="admin-top"><div><span className="eyebrow">Estúdio editorial</span><h1>Painel administrativo</h1><p className="admin-welcome">Bem-vindo, {profile?.display_name || 'Cristiano'}.</p></div><div className="admin-top-actions"><Link className="button button-secondary" to="/">Ver site</Link><button className="button button-quiet" onClick={() => void supabase?.auth.signOut()}>Sair</button></div></div>
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <button className={tab === 'overview' ? 'active' : ''} onClick={() => setTab('overview')}>Visão geral</button>
        <button className={tab === 'posts' ? 'active' : ''} onClick={() => setTab('posts')}>Notícias <span>{posts.length}</span></button>
        <button className={tab === 'editor' ? 'active' : ''} onClick={openNew}>Nova notícia <span>+</span></button>
        <button className={tab === 'settings' ? 'active' : ''} onClick={() => setTab('settings')}>Configurações</button>
        <div className="sidebar-note"><span className="eyebrow">Versão pública</span><strong>Alpha {version}</strong></div>
      </aside>
      <section className="admin-content">
        {message && <div className="admin-notice success-message" role="status">{message}</div>}
        {error && <div className="admin-notice form-message" role="alert">{error}</div>}
        {tab === 'overview' && <div className="admin-overview">
          <div className="admin-stats"><div><span>Total de notícias</span><strong>{posts.length}</strong></div><div><span>Publicadas</span><strong>{published}</strong></div><div><span>Rascunhos</span><strong>{drafts}</strong></div><div><span>Última publicação</span><strong>{lastPost ? formatDate(lastPost.published_at) : '—'}</strong></div></div>
          <div className="admin-panel"><div className="panel-heading"><h2>Publicações recentes</h2><button className="text-link" onClick={openNew}>Criar notícia <span>→</span></button></div>{postsLoading ? <p>Carregando…</p> : posts.length ? <div className="admin-post-list">{posts.slice(0, 5).map((post) => <div className="admin-post-row" key={post.id}><div><strong>{post.title}</strong><span>{formatDate(post.published_at)} · {post.status === 'published' ? 'Publicada' : 'Rascunho'}</span></div><button className="button button-secondary" onClick={() => openPost(post)}>Editar</button></div>)}</div> : <div className="empty-state compact">Nenhuma notícia ainda. Crie a primeira publicação.</div>}</div>
        </div>}
        {tab === 'posts' && <div className="admin-panel"><div className="panel-heading"><h2>Todas as notícias</h2><button className="button button-primary" onClick={openNew}>Nova notícia</button></div>{posts.length ? <div className="admin-post-list">{posts.map((post) => <div className="admin-post-row" key={post.id}><div><strong>{post.title}</strong><span>{post.status === 'published' ? 'Publicada' : 'Rascunho'} · {formatDate(post.published_at)}</span></div><div className="row-actions"><button className="button button-secondary" onClick={() => openPost(post)}>Editar</button><button className="button button-quiet" onClick={() => void quickStatus(post)}>{post.status === 'published' ? 'Despublicar' : 'Publicar'}</button><button className="button button-danger" onClick={() => void remove(post)}>Excluir</button></div></div>)}</div> : <div className="empty-state">Nenhuma notícia cadastrada.</div>}</div>}
        {tab === 'editor' && <div className="editor-grid"><div className="editor-form"><div className="panel-heading"><div><span className="eyebrow">{editingId ? 'Editando publicação' : 'Nova publicação'}</span><h2>{editingId ? 'Editar notícia' : 'Criar notícia'}</h2></div>{editingId && <button className="button button-quiet" onClick={resetDraft}>Novo</button>}</div><label>Título<input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} placeholder="Título da publicação" required /></label><div className="form-row"><label>Slug<input value={draft.slug} onChange={(event) => setDraft({ ...draft, slug: event.target.value })} placeholder={slugify(draft.title) || 'nome-da-noticia'} /></label><label>Tags<input value={draft.tags} onChange={(event) => setDraft({ ...draft, tags: event.target.value })} placeholder="Atualização, Alpha, Eventos" /></label></div><label>Resumo<textarea value={draft.excerpt} onChange={(event) => setDraft({ ...draft, excerpt: event.target.value })} placeholder="Uma breve descrição" rows={3} /></label><label>Imagem de capa<input ref={coverInputRef} type="file" accept="image/*" className="file-input" onChange={(event) => { const file = event.target.files?.[0]; if (file) void handleCover(file) }} /><div className="cover-preview" style={draft.cover_image_url ? { backgroundImage: `url(${draft.cover_image_url})` } : undefined}>{!draft.cover_image_url && 'Nenhuma capa selecionada'}</div></label><div className="editor-toolbar"><button type="button" onClick={() => insertMarkdown('**', '**', 'texto em negrito')}>B</button><button type="button" onClick={() => insertMarkdown('*', '*', 'texto em itálico')}>I</button><button type="button" onClick={() => insertMarkdown('## ', '', 'Subtítulo')}>H2</button><button type="button" onClick={() => insertMarkdown('- ', '', 'item da lista')}>Lista</button><button type="button" onClick={() => { const url = window.prompt('Endereço do link', 'https://'); if (url) insertMarkdown('[', `](${url})`, 'texto do link') }}>Link</button><button type="button" onClick={() => inlineInputRef.current?.click()}>Imagem</button><input ref={inlineInputRef} type="file" accept="image/*" className="file-input" onChange={(event) => { const file = event.target.files?.[0]; if (file) void handleInline(file) }} /></div><label>Conteúdo<textarea ref={textareaRef} value={draft.content} onChange={(event) => setDraft({ ...draft, content: event.target.value })} placeholder="Escreva a novidade. Use **negrito**, *itálico*, ## subtítulos e [texto](link)." rows={14} required /></label><div className="editor-actions"><button className="button button-secondary" disabled={saving} onClick={() => void save('draft')}>{saving ? 'Salvando…' : 'Salvar rascunho'}</button><button className="button button-primary" disabled={saving} onClick={() => void save('published')}>{saving ? 'Publicando…' : 'Publicar agora'}</button></div></div><aside className="editor-preview"><span className="eyebrow">Visualização ao vivo</span><div className="preview-paper"><span className="news-date">{draft.status === 'published' ? 'Publicada' : 'Rascunho'}</span><h2>{draft.title || 'Título da publicação'}</h2><p className="article-excerpt">{draft.excerpt || 'O resumo aparecerá aqui.'}</p>{draft.cover_image_url && <img className="preview-cover" src={draft.cover_image_url} alt="" />}<div className="article-content" dangerouslySetInnerHTML={{ __html: renderMarkdown(draft.content) }} /></div></aside></div>}
        {tab === 'settings' && <div className="settings-grid"><div className="admin-panel"><h2>Versão pública</h2><p className="panel-help">Altera o “Estado atual” da homepage e o rodapé em tempo real.</p><label>Versão<input value={newVersion} onChange={(event) => setNewVersion(event.target.value)} placeholder="0.5.15" /></label><button className="button button-primary" onClick={() => void saveVersion()}>Salvar versão</button></div><div className="admin-panel"><h2>Perfil do autor</h2><p className="panel-help">Esses dados aparecem nas publicações.</p><label>Nome de exibição<input value={profile?.display_name || ''} onChange={(event) => setProfile((current) => current ? { ...current, display_name: event.target.value } : current)} /></label><label>Cargo público<input value={profile?.public_role || ''} onChange={(event) => setProfile((current) => current ? { ...current, public_role: event.target.value } : current)} /></label><label>URL do avatar<input value={profile?.avatar_url || ''} onChange={(event) => setProfile((current) => current ? { ...current, avatar_url: event.target.value } : current)} placeholder="https://…" /></label><button className="button button-primary" onClick={() => void saveProfile()}>Salvar perfil</button></div><div className="admin-panel"><h2>Alterar senha</h2><p className="panel-help">A nova senha é salva com segurança no Supabase Auth.</p><form onSubmit={changePassword} className="password-form"><label>Nova senha<input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} minLength={6} required /></label><label>Confirmar senha<input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength={6} required /></label><button className="button button-primary" type="submit">Salvar nova senha</button></form></div></div>}
      </section>
    </div>
  </main><Footer version={version} /></>
}
