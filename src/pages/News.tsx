import { Link, useParams } from 'react-router-dom'
import { PageFrame } from '../components/PageFrame'
import { NewsCard } from '../components/NewsCard'
import { formatDate } from '../lib/format'
import { usePublishedPosts } from '../lib/hooks'
import { renderMarkdown } from '../lib/markdown'

export function NewsList({ version }: { version: string }) {
  const { posts, loading } = usePublishedPosts()
  return <PageFrame version={version} eyebrow="Diário de desenvolvimento" title="Novidades">
    <div className="news-list-intro"><p>Acompanhe cada passo da construção de Adventure of Liberty.</p><span className="news-count">{posts.length ? `${posts.length} publicação${posts.length === 1 ? '' : 'ões'}` : 'Em breve'}</span></div>
    {loading ? <div className="empty-state">Carregando publicações…</div> : posts.length ? <div className="news-list">{posts.map((post) => <NewsCard post={post} key={post.id} />)}</div> : <div className="empty-state"><span className="empty-mark">✦</span><h3>Nenhuma novidade publicada ainda.</h3><p>As primeiras publicações aparecerão aqui assim que o diário de desenvolvimento começar.</p></div>}
  </PageFrame>
}

export function NewsDetail({ version }: { version: string }) {
  const { slug } = useParams()
  const { posts, loading } = usePublishedPosts()
  const post = posts.find((item) => item.slug === slug)
  if (loading) return <PageFrame version={version} eyebrow="Novidade" title="Carregando publicação"><div className="empty-state">Buscando no diário…</div></PageFrame>
  if (!post) return <PageFrame version={version} eyebrow="Novidade" title="Publicação não encontrada"><div className="empty-state"><span className="empty-mark">?</span><h3>Esta publicação ainda não está disponível.</h3><Link className="text-link" to="/comunidade/novidades">Voltar às novidades <span>→</span></Link></div></PageFrame>
  return <PageFrame version={version} eyebrow={formatDate(post.published_at)} title={post.title}>
    <article className="article">
      <div className="article-meta">{post.author_avatar_url && <img className="author-avatar" src={post.author_avatar_url} alt="" />}<span>{post.author_name}</span><span>{post.author_role}</span></div>
      {post.cover_image_url && <img className="article-cover" src={post.cover_image_url} alt="" />}
      {post.excerpt && <p className="article-excerpt">{post.excerpt}</p>}
      <div className="article-content" dangerouslySetInnerHTML={{ __html: renderMarkdown(post.content) }} />
      <div className="tag-row">{post.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
    </article>
  </PageFrame>
}
