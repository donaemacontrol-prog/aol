import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { DiscordButton } from './DiscordButton'
import { ThemeToggle } from './ThemeToggle'

const groups = {
  jogo: {
    label: 'Jogo',
    items: [
      ['Início', '/'],
      ['Sobre o jogo', '/jogo/sobre'],
      ['Regras do jogo', '/jogo/regras'],
      ['Lorepedia', '/lorepedia'],
      ['Character Page', '/personagem'],
    ],
  },
  comunidade: {
    label: 'Comunidade',
    items: [
      ['Novidades', '/comunidade/novidades'],
      ['Sobre o jogo', '/jogo/sobre'],
      ['Regras', '/jogo/regras'],
      ['Lore / História', '/historia'],
      ['Character Page', '/personagem'],
      ['Discord', 'discord'],
    ],
  },
} as const

export function Header() {
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const [pinnedMenu, setPinnedMenu] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const closeTimer = useRef<number | undefined>(undefined)
  const location = useLocation()

  useEffect(() => { setOpenMenu(null); setPinnedMenu(null); setMobileOpen(false) }, [location.pathname])
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpenMenu(null); setPinnedMenu(null); setMobileOpen(false) }
    }
    const onPointer = (event: MouseEvent) => {
      if (!(event.target as HTMLElement).closest('.nav-group')) { setOpenMenu(null); setPinnedMenu(null) }
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('click', onPointer)
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('click', onPointer) }
  }, [])

  const clearTimer = () => { if (closeTimer.current) window.clearTimeout(closeTimer.current) }
  const show = (key: string) => { clearTimer(); setOpenMenu(key) }
  const scheduleHide = (key: string) => {
    clearTimer()
    closeTimer.current = window.setTimeout(() => {
      if (pinnedMenu !== key) setOpenMenu(null)
    }, 180)
  }
  const toggle = (key: string) => {
    clearTimer()
    if (openMenu === key && pinnedMenu === key) { setOpenMenu(null); setPinnedMenu(null) }
    else { setOpenMenu(key); setPinnedMenu(key) }
  }

  return <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
    <div className="header-inner">
      <Link to="/" className="brand" aria-label="Adventure of Liberty, início">
        <img src="/assets/aol-logo-header.png" alt="Adventure of Liberty" width="728" height="336" />
      </Link>
      <nav className={`main-nav ${mobileOpen ? 'is-open' : ''}`} aria-label="Navegação principal">
        {Object.entries(groups).map(([key, group]) => <div
          className={`nav-group ${openMenu === key ? 'is-open' : ''}`}
          key={key}
          onMouseEnter={() => show(key)}
          onMouseLeave={() => scheduleHide(key)}
        >
          <button
            className="nav-trigger"
            aria-expanded={openMenu === key}
            aria-haspopup="true"
            onClick={(event) => { event.stopPropagation(); toggle(key) }}
            onFocus={() => show(key)}
            onBlur={(event) => { if (!event.currentTarget.parentElement?.contains(event.relatedTarget as Node)) scheduleHide(key) }}
          >{group.label}<span className="chevron" aria-hidden="true">⌄</span></button>
          <div className="dropdown" role="menu">
            {group.items.map(([label, href]) => href === 'discord'
              ? <DiscordButton key={label} secondary className="dropdown-discord">Entrar no Discord</DiscordButton>
              : <NavLink key={href + label} to={href} role="menuitem" onClick={() => { setOpenMenu(null); setPinnedMenu(null) }}>{label}<span aria-hidden="true">↗</span></NavLink>)}
          </div>
        </div>)}
        <NavLink to="/comunidade/novidades" className="nav-news">Novidades</NavLink>
        <div className="header-actions">
          <ThemeToggle />
          <DiscordButton className="nav-cta">Inscreva-se</DiscordButton>
        </div>
      </nav>
      <div className="mobile-actions">
        <ThemeToggle />
        <button className="mobile-toggle" aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'} aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}><span /><span /><span /></button>
      </div>
    </div>
  </header>
}
