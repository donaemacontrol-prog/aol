import { CMSPage } from './CMSPage'

export function About({ version }: { version: string }) { return <CMSPage path="/jogo/sobre" version={version} /> }
export function Rules({ version }: { version: string }) { return <CMSPage path="/jogo/regras" version={version} /> }
export function Lorepedia({ version }: { version: string }) { return <CMSPage path="/lorepedia" version={version} /> }
export function History({ version }: { version: string }) { return <CMSPage path="/historia" version={version} /> }
export function Character({ version }: { version: string }) { return <CMSPage path="/personagem" version={version} /> }
export function Privacy({ version }: { version: string }) { return <CMSPage path="/privacidade" version={version} /> }
