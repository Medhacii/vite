import { useI18n } from '../i18n'
import { useAuth } from '../auth/AuthProvider'
import { Link } from '../lib/router'
import { ALL_STATUSES } from '../integrations/platforms'
import { Icon } from '../components/Icon'
import { StatusPill } from '../components/ui'
import { usePublications } from '../lib/useLocal'
import { allJobs, statusCounts } from '../lib/localStore'
import { JobList } from '../components/JobList'

export function Home() {
  const { t } = useI18n()
  const { session } = useAuth()
  const pubs = usePublications()
  const counts = statusCounts(pubs)
  const waiting = allJobs(pubs).filter(({ job }) => job.status === 'ACTION_REQUIRED')
  const recent = allJobs(pubs.slice(0, 3))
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

      {waiting.length > 0 && (
        <section className="card stack">
          <h2>{t('home.waiting', { n: waiting.length })}</h2>
          <JobList items={waiting} />
        </section>
      )}

      <section className="card">
        <h2>{t('home.overview')}</h2>
        <div className="status-grid">
          {ALL_STATUSES.map((s) => (
            <div key={s} className="status-cell">
              <span className="status-count">{counts[s]}</span>
              <StatusPill status={s} />
            </div>
          ))}
        </div>
        <p className="muted small">{t('list.local')}</p>
      </section>

      {recent.length > 0 && (
        <section className="card stack">
          <h2>{t('home.recent')}</h2>
          <JobList items={recent} />
        </section>
      )}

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
