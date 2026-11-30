import { useI18n } from '../i18n'
import { useAuth } from '../auth/AuthProvider'
import { Link } from '../lib/router'
import { ALL_STATUSES } from '../integrations/platforms'
import { Icon } from '../components/Icon'
import { Notice, StatusPill } from '../components/ui'

export function Home() {
  const { t } = useI18n()
  const { session } = useAuth()
  const name = (session?.user.user_metadata?.display_name as string | undefined) || session?.user.email?.split('@')[0]

  return (
    <div className="stack">
      <section className="hero">
        <span className="badge">{t('home.freeBadge')}</span>
        <h1>{t('home.hello')}{name ? `, ${name}` : ''}</h1>
        <p className="tagline">{t('app.tagline')}</p>
        <Link to="/create" className="btn btn-primary">
          <Icon name="plus" size={20} /> {t('home.createCta')}
        </Link>
      </section>

      <section className="card">
        <h2>{t('home.overview')}</h2>
        <div className="status-grid">
          {ALL_STATUSES.map((s) => (
            <div key={s} className="status-cell">
              {/* Real counts come from the database in phase 3/4; never invented here. */}
              <span className="status-count">—</span>
              <StatusPill status={s} />
            </div>
          ))}
        </div>
        <Notice>{t('list.pending')}</Notice>
      </section>

      <section className="card">
        <h2>{t('home.startTitle')}</h2>
        <ol className="steps">
          <li><Link to="/accounts" className="text-link">{t('home.step1')}</Link></li>
          <li><Link to="/create" className="text-link">{t('home.step2')}</Link></li>
          <li>{t('home.step3')}</li>
        </ol>
      </section>
    </div>
  )
}
