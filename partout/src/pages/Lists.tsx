import { useI18n } from '../i18n'
import type { MessageKey } from '../i18n/en'
import { EmptyState, Notice, PageHeader } from '../components/ui'

function ListPage({ title, empty, icon, help }: { title: MessageKey; empty: MessageKey; icon: string; help?: MessageKey }) {
  const { t } = useI18n()
  return (
    <div className="stack">
      <PageHeader title={t(title)} subtitle={help ? t(help) : undefined} />
      <EmptyState icon={icon} title={t(empty)} />
      <Notice>{t('list.pending')}</Notice>
    </div>
  )
}

export const Scheduled = () => <ListPage title="nav.scheduled" empty="scheduled.empty" icon="clock" />
export const Published = () => <ListPage title="nav.published" empty="published.empty" icon="check" />
export const Failed = () => <ListPage title="nav.failed" empty="failed.empty" icon="alert" help="failed.help" />

export function Media() {
  const { t } = useI18n()
  return (
    <div className="stack">
      <PageHeader title={t('media.title')} />
      <div className="card">
        <div className="row-between">
          <span>{t('media.storage')}</span>
          <span className="muted">—</span>
        </div>
        <div className="meter"><div style={{ width: '0%' }} /></div>
      </div>
      <EmptyState icon="media" title={t('media.empty')} />
      <Notice>{t('common.phase', { n: 3 })}</Notice>
    </div>
  )
}
