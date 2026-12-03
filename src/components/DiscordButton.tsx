import { discordInviteUrl } from '../lib/supabase'

export function DiscordButton({ children, className = '', secondary = false }: { children: React.ReactNode; className?: string; secondary?: boolean }) {
  const handleClick = () => {
    if (discordInviteUrl) window.open(discordInviteUrl, '_blank', 'noopener,noreferrer')
    else window.alert('O convite do Discord ainda será configurado.')
  }
  return <button className={`button ${secondary ? 'button-secondary' : 'button-primary'} ${className}`} onClick={handleClick}>{children}</button>
}
