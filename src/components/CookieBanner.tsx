import { useState } from 'react'

type Consent = 'all' | 'necessary' | 'none'

function readConsent(): Consent | null {
  const value = localStorage.getItem('aol-cookie-consent')
  return value === 'all' || value === 'necessary' || value === 'none' ? value : null
}

export function CookieBanner() {
  const [consent, setConsent] = useState<Consent | null>(() => readConsent())
  const [details, setDetails] = useState(false)

  const choose = (value: Consent) => {
    localStorage.setItem('aol-cookie-consent', value)
    setConsent(value)
  }

  if (consent) return null

  return <div className="cookie-banner" role="region" aria-label="Preferências de cookies">
    <div className="cookie-copy">
      <strong>Nós usamos cookies</strong>
      <p>Usamos cookies e outras tecnologias semelhantes para melhorar sua experiência, personalizar publicidade e recomendar conteúdo do seu interesse. Ao continuar, você está ciente dessa funcionalidade. Atualizamos nosso Aviso de Privacidade.</p>
      <button className="cookie-link" onClick={() => setDetails(true)}>Conheça nosso Portal da Privacidade</button>
    </div>
    <div className="cookie-actions">
      <button className="button button-primary" onClick={() => choose('all')}>Aceitar todos</button>
      <button className="button button-secondary" onClick={() => choose('necessary')}>Só o necessário</button>
      <button className="button button-quiet" onClick={() => choose('none')}>Negar tudo</button>
    </div>
    {details && <div className="cookie-modal" role="dialog" aria-modal="true" aria-labelledby="privacy-title">
      <div className="cookie-modal-card">
        <span className="eyebrow">Portal da Privacidade</span>
        <h2 id="privacy-title">Como usamos cookies</h2>
        <p>Cookies necessários mantêm suas preferências, como tema e consentimento, funcionando. Cookies de análise e marketing só serão usados se você aceitar todos.</p>
        <p>Você pode revisar sua escolha apagando os dados do site no navegador. A política completa será publicada nesta página quando estiver disponível.</p>
        <button className="button button-secondary" onClick={() => setDetails(false)}>Fechar</button>
      </div>
    </div>}
  </div>
}
