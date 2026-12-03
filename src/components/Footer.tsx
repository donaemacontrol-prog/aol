import { Link } from 'react-router-dom'
import { DiscordButton } from './DiscordButton'

export function Footer({ version }: { version: string }) {
  return <footer className="site-footer">
    <div className="footer-inner">
      <div className="footer-brand">
        <img src="/assets/aol-logo-header.png" alt="Adventure of Liberty" />
        <p>Um universo de aventura, fantasia e liberdade.</p>
      </div>
      <div>
        <span className="footer-label">Explorar</span>
        <Link to="/jogo/sobre">Sobre o jogo</Link>
        <Link to="/lorepedia">Lorepedia</Link>
        <Link to="/comunidade/novidades">Novidades</Link>
      </div>
      <div>
        <span className="footer-label">Comunidade</span>
        <DiscordButton secondary className="footer-discord">Discord</DiscordButton>
        <Link to="/jogo/regras">Regras</Link>
        <Link to="/personagem">Character Page</Link>
        <Link to="/privacidade">Privacidade</Link>
      </div>
    </div>
    <div className="footer-bottom">
      <span>© {new Date().getFullYear()} Adventure of Liberty</span>
      <span>Alpha {version} · Em desenvolvimento</span>
    </div>
  </footer>
}
