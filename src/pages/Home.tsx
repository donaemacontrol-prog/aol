import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { DiscordButton } from '../components/DiscordButton'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { NewsCard } from '../components/NewsCard'
import { usePublishedPosts } from '../lib/hooks'

const shards = [
  { x: -150, y: -100, r: -35 },
  { x: 155, y: -92, r: 42 },
  { x: -180, y: 18, r: 68 },
  { x: 172, y: 20, r: -62 },
  { x: -112, y: 125, r: 28 },
  { x: 120, y: 135, r: -34 },
  { x: 8, y: -176, r: 12 },
  { x: 2, y: 178, r: -18 },
]

function HeroEmblem() {
  return <div className="hero-emblem" aria-hidden="true">
    <div className="emblem-ring ring-a" />
    <div className="emblem-ring ring-b" />
    <div className="emblem-ring ring-c" />
    <div className="emblem-core"><i /></div>
    {shards.map((shard, index) => <span className="emblem-shard" key={index} style={{ '--x': `${shard.x}px`, '--y': `${shard.y}px`, '--r': `${shard.r}deg` } as CSSProperties} />)}
    <span className="emblem-spark spark-a" />
    <span className="emblem-spark spark-b" />
    <span className="emblem-spark spark-c" />
  </div>
}

export function Home({ version }: { version: string }) {
  const heroRef = useRef<HTMLElement>(null)
  const { posts, loading } = usePublishedPosts(3)

  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    const update = () => {
      frame = 0
      const rect = hero.getBoundingClientRect()
      const progress = reduced ? 1 : Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height * 0.72)))
      hero.style.setProperty('--assemble', progress.toFixed(3))
      hero.style.setProperty('--scroll', progress.toFixed(3))
    }
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); if (frame) window.cancelAnimationFrame(frame) }
  }, [])

  return <><Header /><main>
    <section className="hero" ref={heroRef} style={{ '--assemble': 0, '--scroll': 0 } as CSSProperties}>
      <div className="hero-art" />
      <div className="hero-overlay" />
      <HeroEmblem />
      <div className="hero-content">
        <span className="eyebrow">O portal oficial</span>
        <h1>Um novo mundo<br /><em>aguarda por você.</em></h1>
        <p>Entre em Adventure of Liberty e descubra uma jornada de fantasia, coragem e liberdade.</p>
        <div className="hero-actions">
          <button className="button button-muted" onClick={() => window.alert('A criação de contas estará disponível em breve.')}>Criar conta <small>Em breve</small></button>
          <DiscordButton className="hero-play">Jogar</DiscordButton>
          <button className="button button-muted" onClick={() => window.alert('O sistema de upgrades e moedas estará disponível em breve.')}>Upgrade e moedas <small>Em breve</small></button>
        </div>
      </div>
      <div className="hero-scroll">Desça para explorar <span>↓</span></div>
    </section>

    <section className="intro-section shell">
      <div className="section-kicker">A aventura começa aqui</div>
      <div className="intro-grid">
        <h2>Liberdade para<br /><em>criar seu destino.</em></h2>
        <div><p>Adventure of Liberty é um MMORPG de fantasia em desenvolvimento, construído para quem deseja explorar um universo vivo e escrever sua própria história.</p><Link className="text-link" to="/jogo/sobre">Conheça o jogo <span>→</span></Link></div>
      </div>
    </section>

    <section className="news-section shell">
      <div className="section-heading"><div><span className="eyebrow">Do diário de desenvolvimento</span><h2>Últimas novidades</h2></div><Link className="text-link" to="/comunidade/novidades">Ver todas <span>→</span></Link></div>
      {loading ? <div className="empty-state compact">Carregando novidades…</div> : posts.length ? <div className="news-grid">{posts.map((post) => <NewsCard post={post} key={post.id} />)}</div> : <div className="empty-state"><span className="empty-mark">✦</span><h3>As primeiras histórias ainda estão sendo escritas.</h3><p>Em breve, este espaço receberá os diários e novidades do desenvolvimento.</p></div>}
    </section>

    <section className="status-band"><div className="shell status-inner"><div><span className="eyebrow">Estado atual</span><h2>Alpha <em>{version}</em></h2></div><p>O mundo está sendo construído. Acompanhe a jornada e faça parte da comunidade desde o começo.</p><Link to="/jogo/sobre" className="button button-secondary">Saiba mais</Link></div></section>
  </main><Footer version={version} /></>
}
