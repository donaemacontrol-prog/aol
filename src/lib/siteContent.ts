export type SiteSection = {
  type: 'feature' | 'event' | 'improvement' | 'text'
  eyebrow: string
  title: string
  text: string
  image?: string
  href?: string
  meta?: string
}
export type SitePage = { id?: string; path: string; nav_label: string; eyebrow: string; title: string; subtitle: string; hero_image_url: string | null; body_markdown: string; sections: SiteSection[]; is_published: boolean; created_at?: string; updated_at?: string }
export type NavItem = { label: string; path: string }
export type NavGroup = { group: 'jogo' | 'comunidade'; label: string; items: NavItem[] }
export type FooterColumn = { title: string; links: NavItem[] }
export type SiteSettings = { version: string; game_status: 'online' | 'offline' | 'maintenance'; game_status_label: string; nav_items: NavGroup[]; footer_content: { description?: string; copyright?: string; columns?: FooterColumn[] }; hero_image_url?: string | null }

export const defaultNav: NavGroup[] = [
  { group: 'jogo', label: 'Jogo', items: [{ label: 'Início', path: '/' }, { label: 'Sobre o jogo', path: '/jogo/sobre' }, { label: 'Classes', path: '/classes' }, { label: 'Mundo', path: '/mundo' }, { label: 'Regras', path: '/jogo/regras' }] },
  { group: 'comunidade', label: 'Comunidade', items: [{ label: 'Novidades', path: '/comunidade/novidades' }, { label: 'Design notes', path: '/design-notes' }, { label: 'Lore & história', path: '/historia' }, { label: 'Lorepedia', path: '/lorepedia' }, { label: 'Discord', path: 'discord' }] },
]
export const defaultSettings: SiteSettings = { version: '0.5.15', game_status: 'offline', game_status_label: 'Offline', nav_items: defaultNav, footer_content: { description: 'Um universo de aventura, fantasia e liberdade.', copyright: 'Adventure of Liberty', columns: [{ title: 'Explorar', links: [{ label: 'Sobre o jogo', path: '/jogo/sobre' }, { label: 'Mundo', path: '/mundo' }, { label: 'Lorepedia', path: '/lorepedia' }] }, { title: 'Comunidade', links: [{ label: 'Novidades', path: '/comunidade/novidades' }, { label: 'Design notes', path: '/design-notes' }, { label: 'Discord', path: 'discord' }] }] } }

export const pagePaths = ['/', '/jogo/sobre', '/jogo/regras', '/classes', '/mundo', '/lorepedia', '/historia', '/personagem', '/design-notes', '/privacidade']
const page = (path: string, nav_label: string, eyebrow: string, title: string, subtitle: string, body_markdown: string, hero_image_url: string | null): SitePage => ({ path, nav_label, eyebrow, title, subtitle, body_markdown, hero_image_url, is_published: true, sections: [] })
export const fallbackPages: Record<string, SitePage> = {
  '/': page('/', 'Início', 'O portal oficial', 'Um novo mundo aguarda por você.', 'Entre em Adventure of Liberty e descubra uma jornada de fantasia, coragem e liberdade.', 'Liberdade para criar seu destino.', '/assets/aol-banner.png'),
  '/jogo/sobre': page('/jogo/sobre', 'Sobre o jogo', 'O universo de AoL', 'Sobre Adventure of Liberty', 'Um MMORPG de fantasia, coragem e liberdade.', 'Adventure of Liberty está em desenvolvimento. Este portal é o ponto de encontro para acompanhar a criação do mundo, conhecer seus sistemas e descobrir cada capítulo da jornada.', '/assets/aol-generated/feature-kingdom.webp'),
  '/jogo/regras': page('/jogo/regras', 'Regras', 'Documento da comunidade', 'Regras do jogo', 'Um bom mundo é construído por todos que o habitam.', 'As regras oficiais de Adventure of Liberty serão publicadas antes da abertura das próximas etapas da comunidade.', '/assets/aol-generated/event-frontier.webp'),
  '/classes': page('/classes', 'Classes', 'Arquétipos de AoL', 'Classes e destinos', 'Escolha como viver sua aventura.', 'As classes de Adventure of Liberty serão reveladas em capítulos durante o desenvolvimento.', '/assets/aol-generated/feature-classes.webp'),
  '/mundo': page('/mundo', 'Mundo', 'Mapa em construção', 'Um mundo vivo', 'Regiões, reinos e fronteiras ainda desconhecidas.', 'O mapa de AoL será expandido com novas regiões, histórias e descobertas da comunidade.', '/assets/aol-generated/hero-realms.webp'),
  '/lorepedia': page('/lorepedia', 'Lorepedia', 'Enciclopédia do universo', 'Lorepedia', 'Conhecimento é o primeiro mapa de qualquer aventura.', 'A Lorepedia reunirá personagens, regiões, reinos, criaturas, raças, classes, facções e objetos do universo de AoL.', '/assets/aol-generated/feature-lore.webp'),
  '/historia': page('/historia', 'História', 'Crônicas de AoL', 'Lore & história', 'A história ainda está sendo revelada.', 'Os capítulos de Adventure of Liberty serão publicados durante o desenvolvimento do jogo.', '/assets/aol-generated/hero-realms.webp'),
  '/personagem': page('/personagem', 'Personagem', 'Seu caminho começa em breve', 'Character Page', 'Conheça e acompanhe seu personagem dentro do universo de Adventure of Liberty.', 'O sistema de personagem está em desenvolvimento.', '/assets/aol-generated/feature-classes.webp'),
  '/design-notes': page('/design-notes', 'Design notes', 'Diário de construção', 'Design notes', 'As decisões por trás do mundo de Adventure of Liberty.', 'Este espaço reunirá notas de design, sistemas, referências e escolhas que dão forma ao jogo.', '/assets/aol-generated/feature-lore.webp'),
  '/privacidade': page('/privacidade', 'Privacidade', 'Portal da privacidade', 'Privacidade', 'Transparência também faz parte da aventura.', 'Este portal utiliza cookies necessários para manter suas preferências.', null),
}
export function mergePage(pageData: Partial<SitePage> | null | undefined, path: string): SitePage { const fallback = fallbackPages[path] ?? fallbackPages['/']; return { ...fallback, ...pageData, path, sections: Array.isArray(pageData?.sections) ? pageData.sections : fallback.sections } }
