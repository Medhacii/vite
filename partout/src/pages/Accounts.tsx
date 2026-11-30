import { useI18n } from '../i18n'
import { PLATFORM_ORDER } from '../integrations/platforms'
import { Link } from '../lib/router'
import { Notice, PageHeader, PlatformMark } from '../components/ui'
import { Icon } from '../components/Icon'

export function Accounts() {
  const { t } = useI18n()
  return (
    <div className="stack">
      <PageHeader title={t('accounts.title')} />

      {/* What works today: manual publishing through the assistant. */}
      <section className="hero">
        <h2>{t('accounts.nowTitle')}</h2>
        <p className="pre-line">{t('accounts.nowSteps')}</p>
        <Link to="/create" className="btn btn-primary">
          <Icon name="plus" size={20} /> {t('accounts.nowCta')}
        </Link>
      </section>

      <h2>{t('accounts.laterTitle')}</h2>
      <p className="muted small">{t('accounts.intro')}</p>
      <div className="list">
        {PLATFORM_ORDER.map((p) => (
          <div key={p} className="account-row card">
            <PlatformMark platform={p} />
            <div className="grow">
              <strong>{t(`platform.${p}`)}</strong>
              <div className="muted small">{t(`accounts.needs.${p}`)}</div>
            </div>
            {/* OAuth needs the server (Supabase) and each developer app: not active yet, never faked. */}
            <span className="pill pill-muted">{t('accounts.soon')}</span>
          </div>
        ))}
      </div>
      <Notice>{t('accounts.pending')}</Notice>
    </div>
  )
}
