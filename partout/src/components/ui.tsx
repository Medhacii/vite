import type { PlatformId, PublicationStatus } from '../integrations/types'
import { useI18n } from '../i18n'
import { Icon } from './Icon'

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      {action}
    </header>
  )
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'warn' | 'error' | 'success'; children: React.ReactNode }) {
  return (
    <div className={`notice notice-${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon name={tone === 'success' ? 'check' : tone === 'info' ? 'shield' : 'alert'} size={18} />
      <div>{children}</div>
    </div>
  )
}

export function EmptyState({ icon, title, hint }: { icon: string; title: string; hint?: string }) {
  return (
    <div className="empty">
      <Icon name={icon} size={36} />
      <p>{title}</p>
      {hint && <p className="muted small">{hint}</p>}
    </div>
  )
}

export function StatusPill({ status }: { status: PublicationStatus }) {
  const { t } = useI18n()
  return <span className={`pill pill-${status.toLowerCase()}`}>{t(`status.${status}`)}</span>
}

const platformMark: Record<PlatformId, { label: string; color: string }> = {
  facebook: { label: 'f', color: '#1877f2' },
  instagram: { label: 'IG', color: '#d62976' },
  tiktok: { label: 'TT', color: '#25f4ee' },
  youtube: { label: 'YT', color: '#ff0033' },
}

/** Neutral monogram (not an official logo) identifying each platform. */
export function PlatformMark({ platform, size = 36 }: { platform: PlatformId; size?: number }) {
  const m = platformMark[platform]
  return (
    <span className="platform-mark" style={{ width: size, height: size, borderColor: m.color, color: m.color, fontSize: size * 0.38 }} aria-hidden="true">
      {m.label}
    </span>
  )
}
