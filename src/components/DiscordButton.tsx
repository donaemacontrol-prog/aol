import { discordInviteUrl } from '../lib/supabase'

export function DiscordButton({ children, className = '', secondary = false }: { children: React.ReactNode; className?: string; secondary?: boolean }) {
  return (
    <a
      className={`button ${secondary ? 'button-secondary' : 'button-primary'} ${className}`.trim()}
      href={discordInviteUrl}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  )
}
