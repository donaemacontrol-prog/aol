import { Link } from 'react-router-dom'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { useSitePage } from '../lib/hooks'
import type { SiteSection } from '../lib/siteContent'

function Section({ section }: { section: SiteSection }) {
  return <article className={`cms-section cms-section-${section.type}`}>
    {section.image && <img src={section.image} alt="" />}
    <div><span className="eyebrow">{section.eyebrow}</span><h2>{section.title}</h2><p>{section.text}</p>{section.href && <Link className="text-link" to={section.href}>Explorar <span>→</span></Link>}{section.meta && <small>{section.meta}</small>}</div>
  </article>
}

export function CMSPage({ path, version }: { path: string; version: string }) {
  const { page, loading } = useSitePage(path)
  return <><Header /><main className="cms-page">
    <section className="cms-hero" style={page.hero_image_url ? { backgroundImage: `linear-gradient(90deg, rgba(17,19,21,.92), rgba(17,19,21,.42), rgba(17,19,21,.82)), url(${page.hero_image_url})` } : undefined}><div className="cms-hero-copy"><span className="eyebrow">{page.eyebrow}</span><h1>{page.title}</h1><p>{page.subtitle}</p></div></section>
    <section className="cms-body shell"><div className="cms-copy"><p className="lead">{page.body_markdown}</p></div>{loading && <div className="cms-live">Sincronizando conteúdo ao vivo…</div>}{page.sections.length > 0 && <div className="cms-section-grid">{page.sections.map((section, index) => <Section section={section} key={`${section.title}-${index}`} />)}</div>}{page.sections.length === 0 && <div className="cms-empty"><span className="empty-mark">✦</span><p>Esta página está pronta para receber novos capítulos pelo painel administrativo.</p></div>}</section>
  </main><Footer version={version} /></>
}
