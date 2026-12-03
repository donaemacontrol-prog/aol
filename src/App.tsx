import { useEffect } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { CookieBanner } from './components/CookieBanner'
import { PageFrame } from './components/PageFrame'
import { ThemeProvider } from './components/ThemeProvider'
import { useSiteSettings } from './lib/hooks'
import { Admin } from './pages/Admin'
import { Home } from './pages/Home'
import { CMSPage } from './pages/CMSPage'
import { NewsDetail, NewsList } from './pages/News'
import { About, Character, History, Lorepedia, Privacy, Rules } from './pages/StaticPages'

const titles: Record<string, string> = {
  '/': 'Adventure of Liberty — Site Oficial',
  '/jogo/sobre': 'Sobre o jogo · Adventure of Liberty',
  '/jogo/regras': 'Regras do jogo · Adventure of Liberty',
  '/classes': 'Classes · Adventure of Liberty',
  '/mundo': 'Mundo · Adventure of Liberty',
  '/lorepedia': 'Lorepedia · Adventure of Liberty',
  '/historia': 'Lore & História · Adventure of Liberty',
  '/personagem': 'Character Page · Adventure of Liberty',
  '/comunidade/novidades': 'Novidades · Adventure of Liberty',
  '/admin': 'Painel administrativo · Adventure of Liberty',
  '/privacidade': 'Privacidade · Adventure of Liberty',
  '/design-notes': 'Design notes · Adventure of Liberty',
}

function Portal() {
  const { version } = useSiteSettings()
  const location = useLocation()

  useEffect(() => {
    document.title = titles[location.pathname] ?? 'Novidade · Adventure of Liberty'
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [location.pathname])

  return <>
    <Routes>
      <Route path="/" element={<Home version={version} />} />
      <Route path="/jogo/sobre" element={<About version={version} />} />
      <Route path="/jogo/regras" element={<Rules version={version} />} />
      <Route path="/classes" element={<CMSPage path="/classes" version={version} />} />
      <Route path="/mundo" element={<CMSPage path="/mundo" version={version} />} />
      <Route path="/lorepedia" element={<Lorepedia version={version} />} />
      <Route path="/historia" element={<History version={version} />} />
      <Route path="/personagem" element={<Character version={version} />} />
      <Route path="/design-notes" element={<CMSPage path="/design-notes" version={version} />} />
      <Route path="/privacidade" element={<Privacy version={version} />} />
      <Route path="/comunidade/novidades" element={<NewsList version={version} />} />
      <Route path="/comunidade/novidades/:slug" element={<NewsDetail version={version} />} />
      <Route path="/admin" element={<Admin version={version} />} />
      <Route path="*" element={<PageFrame version={version} eyebrow="404" title="Página não encontrada"><div className="empty-state"><p>O caminho que você procurou ainda não existe neste mundo.</p><Link to="/" className="button button-secondary">Voltar ao início</Link></div></PageFrame>} />
    </Routes>
    <CookieBanner />
  </>
}

export default function App() {
  return <ThemeProvider><Portal /></ThemeProvider>
}
