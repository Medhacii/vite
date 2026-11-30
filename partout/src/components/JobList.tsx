import { useI18n } from '../i18n'
import { Link } from '../lib/router'
import type { JobRef } from '../lib/localStore'
import { DESTINATIONS } from '../integrations/platforms'
import { PlatformMark, StatusPill } from './ui'

export function JobList({ items }: { items: JobRef[] }) {
  const { t, lang } = useI18n()
  return (
    <div className="list">
      {items.map(({ pub, job }) => {
        const when = job.postedAt ?? job.scheduledAt ?? pub.createdAt
        return (
          <Link key={`${pub.id}-${job.destination}`} to={`/post/${pub.id}`} className="job-row">
            <PlatformMark platform={DESTINATIONS[job.destination].platform} size={34} />
            <div className="grow">
              <strong className="ellipsis">{job.title || pub.video.name}</strong>
              <span className="muted small">
                {t(`dest.${job.destination}`)} · {new Date(when).toLocaleString(lang, { dateStyle: 'short', timeStyle: 'short', timeZone: pub.timezone })}
              </span>
            </div>
            <StatusPill status={job.status} />
          </Link>
        )
      })}
    </div>
  )
}
