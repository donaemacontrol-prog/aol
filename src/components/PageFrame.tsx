import { Header } from './Header'
import { Footer } from './Footer'

export function PageFrame({ eyebrow, title, children, image = false, version }: { eyebrow: string; title: string; children: React.ReactNode; image?: boolean; version: string }) {
  return <><Header /><main className={`page-frame ${image ? 'page-with-image' : ''}`}><div className="page-heading"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><div className="ornament"><i /><b>✦</b><i /></div></div>{children}</main><Footer version={version} /></>
}
