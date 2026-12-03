import { Link } from 'react-router-dom'
import { DiscordButton } from './DiscordButton'
import { useSiteSettings } from '../lib/hooks'

export function Footer({ version }: { version: string }) {
  const { footer_content } = useSiteSettings(); const columns = footer_content.columns?.length ? footer_content.columns : []
  return <footer className="site-footer"><div className="footer-inner"><div className="footer-brand"><img src="/assets/aol-logo-header.png" alt="Adventure of Liberty" width="728" height="336" loading="lazy" /><p>{footer_content.description || 'Um universo de aventura, fantasia e liberdade.'}</p></div>{columns.map((column) => <div key={column.title}><span className="footer-label">{column.title}</span>{column.links.map((link) => link.path === 'discord' ? <DiscordButton key={link.label} secondary className="footer-discord">{link.label}</DiscordButton> : <Link key={`${link.path}-${link.label}`} to={link.path}>{link.label}</Link>)}</div>)}</div><div className="footer-bottom"><span>© {new Date().getFullYear()} {footer_content.copyright || 'Adventure of Liberty'}</span><span>Alpha {version} · Em desenvolvimento</span></div></footer>
}
