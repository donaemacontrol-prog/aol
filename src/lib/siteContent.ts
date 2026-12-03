export type SiteSection = {
  type: 'feature' | 'event' | 'improvement' | 'text'
  eyebrow: string
  title: string
  text: string
  image?: string
  href?: string
  meta?: string
}

export type SitePage = {
  id?: string
  path: string
  nav_label: string
  eyebrow: string
  title: string
  subtitle: string
  hero_image_url: string | null
  body_markdown: string
  sections: SiteSection[]
  is_published: boolean
  created_at?: string
  updated_at?: string
}

export const pagePaths = ['/', '/jogo/sobre', '/jogo/regras', '/lorepedia', '/historia', '/personagem', '/privacidade']

export const fallbackPages: Record<string, SitePage> = {
  '/': { path: '/', nav_label: 'Início', eyebrow: 'O portal oficial', title: 'Um novo mundo aguarda por você.', subtitle: 'Entre em Adventure of Liberty e descubra uma jornada de fantasia, coragem e liberdade.', hero_image_url: '/assets/aol-banner.png', body_markdown: 'Liberdade para criar seu destino.', is_published: true, sections: [] },
  '/jogo/sobre': { path: '/jogo/sobre', nav_label: 'Sobre o jogo', eyebrow: 'O universo de AoL', title: 'Sobre Adventure of Liberty', subtitle: 'Um MMORPG de fantasia, coragem e liberdade.', hero_image_url: '/assets/aol-generated/feature-kingdom.jpg', body_markdown: 'Adventure of Liberty está em desenvolvimento. Este portal é o ponto de encontro para acompanhar a criação do mundo, conhecer seus sistemas e descobrir cada capítulo da jornada.', is_published: true, sections: [] },
  '/jogo/regras': { path: '/jogo/regras', nav_label: 'Regras', eyebrow: 'Documento da comunidade', title: 'Regras do jogo', subtitle: 'Um bom mundo é construído por todos que o habitam.', hero_image_url: '/assets/aol-generated/event-frontier.jpg', body_markdown: 'As regras oficiais de Adventure of Liberty serão publicadas antes da abertura das próximas etapas da comunidade. Respeito, segurança e convivência são a base deste portal.', is_published: true, sections: [] },
  '/lorepedia': { path: '/lorepedia', nav_label: 'Lorepedia', eyebrow: 'Enciclopédia do universo', title: 'Lorepedia', subtitle: 'Conhecimento é o primeiro mapa de qualquer aventura.', hero_image_url: '/assets/aol-generated/feature-lore.jpg', body_markdown: 'A Lorepedia reunirá personagens, regiões, reinos, criaturas, raças, classes, facções e objetos do universo de AoL.', is_published: true, sections: [] },
  '/historia': { path: '/historia', nav_label: 'História', eyebrow: 'Crônicas de AoL', title: 'Lore & história', subtitle: 'A história ainda está sendo revelada.', hero_image_url: '/assets/aol-generated/hero-realms.jpg', body_markdown: 'Os capítulos de Adventure of Liberty serão publicados durante o desenvolvimento do jogo. Volte em breve para descobrir as primeiras crônicas deste universo.', is_published: true, sections: [] },
  '/personagem': { path: '/personagem', nav_label: 'Personagem', eyebrow: 'Seu caminho começa em breve', title: 'Character Page', subtitle: 'Conheça e acompanhe seu personagem dentro do universo de Adventure of Liberty.', hero_image_url: '/assets/aol-generated/feature-classes.jpg', body_markdown: 'O sistema de personagem está em desenvolvimento e será apresentado quando estiver pronto para a comunidade.', is_published: true, sections: [] },
  '/privacidade': { path: '/privacidade', nav_label: 'Privacidade', eyebrow: 'Portal da privacidade', title: 'Privacidade', subtitle: 'Transparência também faz parte da aventura.', hero_image_url: null, body_markdown: 'Este portal utiliza cookies necessários para manter suas preferências. Você pode aceitar todos, permitir somente os necessários ou negar tudo no banner da primeira visita.', is_published: true, sections: [] },
}

export function mergePage(page: Partial<SitePage> | null | undefined, path: string): SitePage {
  const fallback = fallbackPages[path] ?? fallbackPages['/']
  return { ...fallback, ...page, path, sections: Array.isArray(page?.sections) ? page.sections : fallback.sections }
}
