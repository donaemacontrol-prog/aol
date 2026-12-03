import { Link } from 'react-router-dom'
import { PageFrame } from '../components/PageFrame'

export function About({ version }: { version: string }) {
  return <PageFrame version={version} eyebrow="O universo de AoL" title="Sobre o jogo" image>
    <div className="content-layout"><article className="prose"><p className="lead">Uma experiência de aventura, fantasia e liberdade em um universo MMORPG.</p><p>Adventure of Liberty está em desenvolvimento. Este portal será o ponto de encontro para acompanhar o crescimento do mundo, conhecer suas histórias e descobrir as novidades que surgirem durante a jornada.</p><div className="info-callout"><span className="eyebrow">Versão atual</span><strong>Alpha {version}</strong><span>Construindo o mundo, uma aventura por vez.</span></div><h2>Um mundo em construção</h2><p>Os sistemas, regiões, classes e personagens serão apresentados conforme o desenvolvimento avançar. Este espaço receberá as informações oficiais quando elas estiverem prontas para serem compartilhadas.</p></article><aside className="side-note"><span className="eyebrow">Próximos capítulos</span><div>Descrição completa</div><div>Sistemas de jogo</div><div>Capturas de tela</div><div>Informações do universo</div><small>Conteúdo será atualizado durante o desenvolvimento.</small></aside></div>
  </PageFrame>
}

export function Rules({ version }: { version: string }) {
  return <PageFrame version={version} eyebrow="Documento da comunidade" title="Regras do jogo">
    <div className="content-layout"><article className="prose"><p className="lead">Um bom mundo é construído por todos que o habitam.</p><p>As regras oficiais de Adventure of Liberty serão publicadas aqui antes da abertura das próximas etapas da comunidade.</p>{['Conduta dos jogadores', 'Respeito à comunidade', 'Utilização de contas', 'Comportamento no Discord', 'Segurança'].map((item, index) => <div className="rule-row" key={item}><span>0{index + 1}</span><div><h3>{item}</h3><p>Conteúdo oficial desta seção será divulgado em breve.</p></div></div>)}</article><aside className="side-note parchment"><span className="eyebrow">Nota do portal</span><p>Estas categorias são uma estrutura inicial. Nenhuma penalidade ou regra definitiva foi inventada nesta versão.</p></aside></div>
  </PageFrame>
}

export function Lorepedia({ version }: { version: string }) {
  const categories = ['Personagens', 'Regiões', 'Reinos', 'Criaturas', 'Raças', 'Classes', 'Facções', 'Objetos']
  return <PageFrame version={version} eyebrow="Enciclopédia do universo" title="Lorepedia"><div className="lore-intro"><p>Conhecimento é o primeiro mapa de qualquer aventura.</p><div className="search-placeholder">Pesquisar na Lorepedia <span>⌕</span></div></div><div className="lore-grid">{categories.map((item, i) => <div className="lore-card" key={item}><span>0{i + 1}</span><h3>{item}</h3><p>Em breve</p></div>)}</div></PageFrame>
}

export function History({ version }: { version: string }) {
  return <PageFrame version={version} eyebrow="Crônicas de AoL" title="Lore & história" image><div className="history-empty"><span className="empty-mark">✦</span><h2>A história ainda está sendo revelada.</h2><p>Os capítulos de Adventure of Liberty serão publicados durante o desenvolvimento do jogo. Volte em breve para descobrir as primeiras crônicas deste universo.</p><Link className="text-link" to="/comunidade/novidades">Acompanhar novidades <span>→</span></Link></div></PageFrame>
}

export function Character({ version }: { version: string }) {
  return <PageFrame version={version} eyebrow="Seu caminho começa em breve" title="Character Page"><div className="coming-soon"><div className="coming-symbol">✦</div><span className="eyebrow">Sistema em desenvolvimento</span><h2>Character Page</h2><p>Em breve, você poderá conhecer e acompanhar seu personagem dentro do universo de Adventure of Liberty.</p><Link to="/" className="button button-secondary">Voltar ao início</Link></div></PageFrame>
}

export function Privacy({ version }: { version: string }) {
  return <PageFrame version={version} eyebrow="Portal da privacidade" title="Privacidade"><div className="content-layout"><article className="prose"><p className="lead">Transparência também faz parte da aventura.</p><p>Este portal utiliza cookies necessários para manter suas preferências, como o tema escolhido e o consentimento de cookies. Cookies de análise e marketing só serão utilizados com sua autorização.</p><h2>Seus controles</h2><p>Você pode aceitar todos os cookies, permitir somente os necessários ou negar tudo no banner exibido na primeira visita. Para revisar sua escolha, limpe os dados deste site no navegador.</p><h2>Aviso em desenvolvimento</h2><p>A política completa será publicada nesta página quando estiver disponível. Nenhum dado sensível é solicitado para navegar pelo portal.</p></article><aside className="side-note parchment"><span className="eyebrow">Compromisso</span><p>Não usamos cookies para identificar você sem necessidade. Suas preferências ficam armazenadas no próprio navegador.</p></aside></div></PageFrame>
}
