import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import { discordInviteUrl, supabase } from './lib/supabase'
import type { NewsPost } from './types'

const navGroups = {
  jogo: [
    ['Início', '/'],
    ['Sobre o jogo', '/jogo/sobre'],
    ['Regras do jogo', '/jogo/regras'],
    ['Lorepedia', '/lorepedia'],
    ['Character Page', '/personagem'],
  ],
  comunidade: [
    ['Novidades', '/comunidade/novidades'],
    ['Sobre o jogo', '/jogo/sobre'],
    ['Regras', '/jogo/regras'],
    ['Lore / História', '/historia'],
    ['Character Page', '/personagem'],
  ],
}

function formatDate(value: string | null) {
  if (!value) return 'Ainda não publicado'
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(new Date(value))
}

function usePosts(limit?: number) {
  const [posts, setPosts] = useState<NewsPost[]>([])
  const [loading, setLoading] = useState(Boolean(supabase))

  useEffect(() => {
    let active = true
    async function load() {
      if (!supabase) { setLoading(false); return }
      const query = supabase.from('news_posts').select('*').eq('status', 'published').order('published_at', { ascending: false })
      const { data } = await (limit ? query.limit(limit) : query)
      if (active && data) setPosts(data as NewsPost[])
      if (active) setLoading(false)
    }
    load()
    return () => { active = false }
  }, [limit])

  return { posts, loading }
}

function DiscordButton({ children, className = '', secondary = false }: { children: React.ReactNode; className?: string; secondary?: boolean }) {
  const handleClick = () => {
    if (discordInviteUrl) window.open(discordInviteUrl, '_blank', 'noopener,noreferrer')
    else window.alert('O convite do Discord ainda será configurado.')
  }
  return <button className={`button ${secondary ? 'button-secondary' : 'button-primary'} ${className}`} onClick={handleClick}>{children}</button>
}

function Header() {
  const [open, setOpen] = useState<string | null>(null)
  const [mobile, setMobile] = useState(false)
  const location = useLocation()
  useEffect(() => { setOpen(null); setMobile(false) }, [location.pathname])
  useEffect(() => {
    const close = (event: MouseEvent) => { if (!(event.target as HTMLElement).closest('.nav-group')) setOpen(null) }
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [])
  return <header className="site-header">
    <div className="header-inner">
      <Link to="/" className="brand" aria-label="Adventure of Liberty, início"><img src="/assets/aol-logo-transparent.png" alt="Adventure of Liberty" /></Link>
      <button className="mobile-toggle" aria-label="Abrir menu" onClick={() => setMobile(!mobile)}><span /><span /><span /></button>
      <nav className={`main-nav ${mobile ? 'is-open' : ''}`}>
        {Object.entries(navGroups).map(([key, items]) => <div className="nav-group" key={key}>
          <button className="nav-trigger" onClick={(event) => { event.stopPropagation(); setOpen(open === key ? null : key) }} aria-expanded={open === key}>{key === 'jogo' ? 'Jogo' : 'Comunidade'} <span className="chevron">⌄</span></button>
          <div className={`dropdown ${open === key ? 'is-visible' : ''}`}>{items.map(([label, href]) => <NavLink key={href + label} to={href}>{label}</NavLink>)}{key === 'comunidade' && <DiscordButton secondary className="dropdown-discord">Entrar no Discord</DiscordButton>}</div>
        </div>)}
        <Link to="/comunidade/novidades" className="nav-news">Novidades</Link>
        <DiscordButton className="nav-cta">Inscreva-se</DiscordButton>
      </nav>
    </div>
  </header>
}

function Footer() {
  return <footer className="site-footer"><div className="footer-inner"><div className="footer-brand"><img src="/assets/aol-logo-transparent.png" alt="Adventure of Liberty" /><p>Um universo de aventura, fantasia e liberdade.</p></div><div><span className="footer-label">Explorar</span><Link to="/jogo/sobre">Sobre o jogo</Link><Link to="/lorepedia">Lorepedia</Link><Link to="/comunidade/novidades">Novidades</Link></div><div><span className="footer-label">Comunidade</span><button className="footer-link" onClick={() => discordInviteUrl ? window.open(discordInviteUrl, '_blank') : window.alert('O convite do Discord ainda será configurado.')}>Discord</button><Link to="/jogo/regras">Regras</Link><Link to="/personagem">Character Page</Link></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Adventure of Liberty</span><span>Alpha 0.5.15 · Em desenvolvimento</span></div></footer>
}

function PageFrame({ eyebrow, title, children, image = false }: { eyebrow: string; title: string; children: React.ReactNode; image?: boolean }) {
  return <><Header /><main className={`page-frame ${image ? 'page-with-image' : ''}`}><div className="page-heading"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><div className="ornament"><i /><b>✦</b><i /></div></div>{children}</main><Footer /></>
}

function Home() {
  const { posts, loading } = usePosts(3)
  return <><Header /><main><section className="hero"><div className="hero-art" /><div className="hero-overlay" /><div className="hero-content"><span className="eyebrow">O portal oficial</span><h1>Um novo mundo<br /><em>aguarda por você.</em></h1><p>Entre em Adventure of Liberty e descubra uma jornada de fantasia, coragem e liberdade.</p><div className="hero-actions"><button className="button button-muted" onClick={() => window.alert('A criação de contas estará disponível em breve.')}>Criar conta <small>Em breve</small></button><DiscordButton className="hero-play">Jogar</DiscordButton><button className="button button-muted" onClick={() => window.alert('O sistema de upgrades e moedas estará disponível em breve.')}>Upgrade e moedas <small>Em breve</small></button></div></div><div className="hero-scroll">Desça para explorar <span>↓</span></div></section><section className="intro-section shell"><div className="section-kicker">A aventura começa aqui</div><div className="intro-grid"><h2>Liberdade para<br /><em>criar seu destino.</em></h2><div><p>Adventure of Liberty é um MMORPG de fantasia em desenvolvimento, construído para quem deseja explorar um universo vivo e escrever sua própria história.</p><Link className="text-link" to="/jogo/sobre">Conheça o jogo <span>→</span></Link></div></div></section><section className="news-section shell"><div className="section-heading"><div><span className="eyebrow">Do diário de desenvolvimento</span><h2>Últimas novidades</h2></div><Link className="text-link" to="/comunidade/novidades">Ver todas <span>→</span></Link></div>{loading ? <div className="empty-state compact">Carregando novidades…</div> : posts.length ? <div className="news-grid">{posts.map((post) => <NewsCard post={post} key={post.id} />)}</div> : <div className="empty-state"><span className="empty-mark">✦</span><h3>As primeiras histórias ainda estão sendo escritas.</h3><p>Em breve, este espaço receberá os diários e novidades do desenvolvimento.</p></div>}</section><section className="status-band"><div className="shell status-inner"><div><span className="eyebrow">Estado atual</span><h2>Alpha <em>0.5.15</em></h2></div><p>O mundo está sendo construído. Acompanhe a jornada e faça parte da comunidade desde o começo.</p><Link to="/jogo/sobre" className="button button-secondary">Saiba mais</Link></div></section></main><Footer /></>
}

function NewsCard({ post }: { post: NewsPost }) {
  return <Link className="news-card" to={`/comunidade/novidades/${post.slug}`}><div className="news-card-image" style={post.cover_image_url ? { backgroundImage: `url(${post.cover_image_url})` } : undefined}>{!post.cover_image_url && <span>AoL</span>}</div><div className="news-card-body"><span className="news-date">{formatDate(post.published_at)}</span><h3>{post.title}</h3><p>{post.excerpt || 'Leia a publicação completa no portal.'}</p><div className="news-meta"><span>{post.author_name}</span><span>→</span></div></div></Link>
}

function About() { return <PageFrame eyebrow="O universo de AoL" title="Sobre o jogo" image><div className="content-layout"><article className="prose"><p className="lead">Uma experiência de aventura, fantasia e liberdade em um universo MMORPG.</p><p>Adventure of Liberty está em desenvolvimento. Este portal será o ponto de encontro para acompanhar o crescimento do mundo, conhecer suas histórias e descobrir as novidades que surgirem durante a jornada.</p><div className="info-callout"><span className="eyebrow">Versão atual</span><strong>Alpha 0.5.15</strong><span>Construindo o mundo, uma aventura por vez.</span></div><h2>Um mundo em construção</h2><p>Os sistemas, regiões, classes e personagens serão apresentados conforme o desenvolvimento avançar. Este espaço receberá as informações oficiais quando elas estiverem prontas para serem compartilhadas.</p></article><aside className="side-note"><span className="eyebrow">Próximos capítulos</span><div>Descrição completa</div><div>Sistemas de jogo</div><div>Capturas de tela</div><div>Informações do universo</div><small>Conteúdo será atualizado durante o desenvolvimento.</small></aside></div></PageFrame> }

function Rules() { return <PageFrame eyebrow="Documento da comunidade" title="Regras do jogo"><div className="content-layout"><article className="prose"><p className="lead">Um bom mundo é construído por todos que o habitam.</p><p>As regras oficiais de Adventure of Liberty serão publicadas aqui antes da abertura das próximas etapas da comunidade.</p>{['Conduta dos jogadores', 'Respeito à comunidade', 'Utilização de contas', 'Comportamento no Discord', 'Segurança'].map((item, index) => <div className="rule-row" key={item}><span>0{index + 1}</span><div><h3>{item}</h3><p>Conteúdo oficial desta seção será divulgado em breve.</p></div></div>)}</article><aside className="side-note parchment"><span className="eyebrow">Nota do portal</span><p>Estas categorias são uma estrutura inicial. Nenhuma penalidade ou regra definitiva foi inventada nesta versão.</p></aside></div></PageFrame> }

function Lorepedia() { const categories = ['Personagens', 'Regiões', 'Reinos', 'Criaturas', 'Raças', 'Classes', 'Facções', 'Objetos']; return <PageFrame eyebrow="Enciclopédia do universo" title="Lorepedia"><div className="lore-intro"><p>Conhecimento é o primeiro mapa de qualquer aventura.</p><div className="search-placeholder">Pesquisar na Lorepedia <span>⌕</span></div></div><div className="lore-grid">{categories.map((item, i) => <div className="lore-card" key={item}><span>0{i + 1}</span><h3>{item}</h3><p>Em breve</p></div>)}</div></PageFrame> }

function History() { return <PageFrame eyebrow="Crônicas de AoL" title="Lore & história" image><div className="history-empty"><span className="empty-mark">✦</span><h2>A história ainda está sendo revelada.</h2><p>Os capítulos de Adventure of Liberty serão publicados durante o desenvolvimento do jogo. Volte em breve para descobrir as primeiras crônicas deste universo.</p><Link className="text-link" to="/comunidade/novidades">Acompanhar novidades <span>→</span></Link></div></PageFrame> }

function Character() { return <PageFrame eyebrow="Seu caminho começa em breve" title="Character Page"><div className="coming-soon"><div className="coming-symbol">✦</div><span className="eyebrow">Sistema em desenvolvimento</span><h2>Character Page</h2><p>Em breve, você poderá conhecer e acompanhar seu personagem dentro do universo de Adventure of Liberty.</p><Link to="/" className="button button-secondary">Voltar ao início</Link></div></PageFrame> }

function NewsList() { const { posts, loading } = usePosts(); return <PageFrame eyebrow="Diário de desenvolvimento" title="Novidades"><div className="news-list-intro"><p>Acompanhe cada passo da construção de Adventure of Liberty.</p><span className="news-count">{posts.length ? `${posts.length} publicação${posts.length === 1 ? '' : 'ões'}` : 'Em breve'}</span></div>{loading ? <div className="empty-state">Carregando publicações…</div> : posts.length ? <div className="news-list">{posts.map((post) => <NewsCard post={post} key={post.id} />)}</div> : <div className="empty-state"><span className="empty-mark">✦</span><h3>Nenhuma novidade publicada ainda.</h3><p>As primeiras publicações aparecerão aqui assim que o diário de desenvolvimento começar.</p></div>}</PageFrame> }

function NewsDetail() { const { slug } = useParams(); const [post, setPost] = useState<NewsPost | null>(null); useEffect(() => { if (!supabase || !slug) return; supabase.from('news_posts').select('*').eq('slug', slug).eq('status', 'published').single().then(({ data }) => setPost(data as NewsPost | null)) }, [slug]); if (!post) return <PageFrame eyebrow="Novidade" title="Publicação não encontrada"><div className="empty-state"><span className="empty-mark">?</span><h3>Esta publicação ainda não está disponível.</h3><Link className="text-link" to="/comunidade/novidades">Voltar às novidades <span>→</span></Link></div></PageFrame>; return <PageFrame eyebrow={formatDate(post.published_at)} title={post.title}><article className="article"><div className="article-meta"><span>{post.author_name}</span><span>{post.author_role}</span></div>{post.cover_image_url && <img className="article-cover" src={post.cover_image_url} alt="" />}<p className="article-excerpt">{post.excerpt}</p><div className="article-content">{post.content.split('\n').map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div><div className="tag-row">{post.tags.map((tag) => <span key={tag}>{tag}</span>)}</div></article></PageFrame> }

function Admin() { const [session, setSession] = useState<unknown>(null); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [message, setMessage] = useState(''); const [title, setTitle] = useState(''); const [content, setContent] = useState(''); const [excerpt, setExcerpt] = useState(''); const [saving, setSaving] = useState(false); const [saved, setSaved] = useState(false); useEffect(() => { if (!supabase) return; supabase.auth.getSession().then(({ data }) => setSession(data.session)); const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next)); return () => listener.subscription.unsubscribe() }, []); const savePost = async (event: React.FormEvent) => { event.preventDefault(); if (!supabase || !session || !title || !content) return; setSaving(true); const slug = title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''); const user = (session as { user?: { id: string } }).user; const { error } = await supabase.from('news_posts').insert({ title, slug, excerpt, content, status: 'draft', author_id: user?.id ?? null, author_name: email, author_role: 'Administrador', tags: [] }); setMessage(error ? error.message : 'Rascunho salvo no Supabase.'); setSaved(!error); setSaving(false) }; if (!session) return <><Header /><main className="admin-shell"><div className="admin-login"><span className="eyebrow">Área restrita</span><h1>Portal do administrador</h1><p>Entre com uma conta autorizada para gerenciar as novidades de AoL.</p><form onSubmit={async (event) => { event.preventDefault(); if (!supabase) { setMessage('Configure as variáveis do Supabase no Netlify.'); return } const { error } = await supabase.auth.signInWithPassword({ email, password }); setMessage(error?.message || '') }}><label>E-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label><label>Senha<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label><button className="button button-primary" type="submit">Entrar</button>{message && <div className="form-message">{message}</div>}</form></div></main><Footer /></>; return <><Header /><main className="admin-shell"><div className="admin-top"><div><span className="eyebrow">Estúdio editorial</span><h1>Novas histórias</h1></div><button className="button button-secondary" onClick={() => supabase?.auth.signOut()}>Sair</button></div><div className="editor-grid"><form className="editor-form" onSubmit={savePost}><label>Título<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título da publicação" required /></label><label>Resumo<textarea value={excerpt} onChange={(e) => setExcerpt(e.target.value)} placeholder="Uma breve descrição" rows={3} /></label><label>Conteúdo<textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Escreva a novidade…" rows={12} required /></label><div className="editor-actions"><button className="button button-primary" disabled={saving}>{saving ? 'Salvando…' : 'Salvar rascunho'}</button>{message && <span className={saved ? 'success-message' : 'form-message'}>{message}</span>}</div></form><aside className="editor-preview"><span className="eyebrow">Visualização ao vivo</span><div className="preview-paper"><span className="news-date">Rascunho</span><h2>{title || 'Título da publicação'}</h2><p className="article-excerpt">{excerpt || 'O resumo aparecerá aqui.'}</p><div className="article-content">{content ? content.split('\n').map((p, i) => <p key={i}>{p}</p>) : <p>O conteúdo da publicação será exibido aqui enquanto você escreve.</p>}</div></div></aside></div></main><Footer /></> }

function App() { const location = useLocation(); const pageTitle = useMemo(() => location.pathname === '/' ? 'Adventure of Liberty — Site Oficial' : `Adventure of Liberty · ${location.pathname.split('/').filter(Boolean).pop()}`, [location.pathname]); useEffect(() => { document.title = pageTitle }, [pageTitle]); return <Routes><Route path="/" element={<Home />} /><Route path="/jogo/sobre" element={<About />} /><Route path="/jogo/regras" element={<Rules />} /><Route path="/lorepedia" element={<Lorepedia />} /><Route path="/historia" element={<History />} /><Route path="/personagem" element={<Character />} /><Route path="/comunidade/novidades" element={<NewsList />} /><Route path="/comunidade/novidades/:slug" element={<NewsDetail />} /><Route path="/admin" element={<Admin />} /><Route path="*" element={<PageFrame eyebrow="404" title="Página não encontrada"><div className="empty-state"><p>O caminho que você procurou ainda não existe neste mundo.</p><Link to="/" className="button button-secondary">Voltar ao início</Link></div></PageFrame>} /></Routes> }

export default App
