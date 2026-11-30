import { useI18n } from '../i18n'
import type { MessageKey } from '../i18n/en'
import type { PublicationStatus } from '../integrations/types'
import { allJobs } from '../lib/localStore'
import { usePublications } from '../lib/useLocal'
import { formatBytes } from '../lib/format'
import { EmptyState, Notice, PageHeader } from '../components/ui'
import { JobList } from '../components/JobList'

function ListPage({ title, empty, icon, help, statuses, sortAsc }: { title: MessageKey; empty: MessageKey; icon: string; help?: MessageKey; statuses: PublicationStatus[]; sortAsc?: boolean }) {
  const { t } = useI18n()
  const pubs = usePublications()
  const items = allJobs(pubs)
    .filter(({ job }) => statuses.includes(job.status))
    .sort((a, b) => {
      const ka = a.job.postedAt ?? a.job.scheduledAt ?? a.pub.createdAt
      const kb = b.job.postedAt ?? b.job.scheduledAt ?? b.pub.createdAt
      return sortAsc ? ka.localeCompare(kb) : kb.localeCompare(ka)
    })
  return (
    <div className="stack">
      <PageHeader title={t(title)} subtitle={help ? t(help) : undefined} />
      {items.length ? <JobList items={items} /> : <EmptyState icon={icon} title={t(empty)} />}
      <p className="muted small center">{t('list.local')}</p>
    </div>
  )
}

export const Scheduled = () => <ListPage title="nav.scheduled" empty="scheduled.empty" icon="clock" statuses={['SCHEDULED', 'ACTION_REQUIRED']} sortAsc />
export const Published = () => <ListPage title="nav.published" empty="published.empty" icon="check" statuses={['PUBLISHED']} />
export const Failed = () => <ListPage title="nav.failed" empty="failed.empty" icon="alert" help="failed.help" statuses={['FAILED', 'EXPIRED_AUTHORIZATION']} />

export function Media() {
  const { t, lang } = useI18n()
  const pubs = usePublications()
  return (
    <div className="stack">
      <PageHeader title={t('media.title')} />
      {pubs.length === 0 ? (
        <EmptyState icon="media" title={t('media.empty')} />
      ) : (
        <div className="list">
          {pubs.map((p) => (
            <div key={p.id} className="job-row">
              <div className="grow">
                <strong className="ellipsis" dir="ltr">{p.video.name}</strong>
                <span className="muted small" dir="ltr">{formatBytes(p.video.size, lang)} · {p.video.width}×{p.video.height}</span>
              </div>
            </div>
          ))}
        </div>
      )}
      <Notice>{t('post.reselect')}</Notice>
    </div>
  )
}
