import { useI18n } from '../i18n'
import { PLATFORM_ORDER } from '../integrations/platforms'
import { Notice, PageHeader, PlatformMark } from '../components/ui'

export function Accounts() {
  const { t } = useI18n()
  return (
    <div className="stack">
      <PageHeader title={t('accounts.title')} subtitle={t('accounts.intro')} />
      <div className="list">
        {PLATFORM_ORDER.map((p) => (
          <div key={p} className="account-row card">
            <PlatformMark platform={p} />
            <div className="grow">
              <strong>{t(`platform.${p}`)}</strong>
              <div className="muted small">{t(`accounts.needs.${p}`)}</div>
              <span className="pill pill-muted">{t('accounts.status.not_connected')}</span>
            </div>
            {/* OAuth starts server-side (phase 3). Disabled rather than faked. */}
            <button type="button" className="btn btn-outline btn-sm" disabled title={t('common.phase', { n: 3 })}>
              {t('accounts.connect')}
            </button>
          </div>
        ))}
      </div>
      <Notice>{t('accounts.pending')}</Notice>
    </div>
  )
}
