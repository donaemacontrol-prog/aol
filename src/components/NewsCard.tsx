import { Link } from 'react-router-dom'
import { formatDate } from '../lib/format'
import type { NewsPost } from '../types'

export function NewsCard({ post }: { post: NewsPost }) {
  return <Link className="news-card" to={`/comunidade/novidades/${post.slug}`}>
    <div className="news-card-image" style={post.cover_image_url ? { backgroundImage: `url(${post.cover_image_url})` } : undefined}>
      {!post.cover_image_url && <span>AoL</span>}
      {post.tags[0] && <em>{post.tags[0]}</em>}
    </div>
    <div className="news-card-body">
      <span className="news-date">{formatDate(post.published_at)}</span>
      <h3>{post.title}</h3>
      <p>{post.excerpt || 'Leia a publicação completa no portal.'}</p>
      <div className="news-meta"><span>{post.author_name}</span><span aria-hidden="true">→</span></div>
    </div>
  </Link>
}
