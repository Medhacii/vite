import { useRef, useState } from 'react'
import { useI18n } from '../i18n'
import { usePublications } from '../lib/useLocal'
import { deletePublication, sessionVideos, updateJob, type LocalJob, type LocalPublication } from '../lib/localStore'
import { DESTINATIONS } from '../integrations/platforms'
import { composePostText, PLATFORM_OPEN_URL } from '../lib/compose'
import { cancelReminders, copyText, shareVideo } from '../lib/device'
import { openExternal } from '../lib/native'
import { navigate } from '../lib/router'
import { formatDuration } from '../lib/format'
import { EmptyState, Notice, PageHeader, PlatformMark, StatusPill } from '../components/ui'
import { Icon } from '../components/Icon'

export function Post({ id }: { id: string }) {
  const { t, lang } = useI18n()
  const pub = usePublications().find((p) => p.id === id)
  const pickRef = useRef<HTMLInputElement>(null)
  const [, force] = useState(0)

  if (!pub) return <EmptyState icon="alert" title={t('post.notFound')} />
  const file = sessionVideos.get(pub.id)
  const fmt = (iso: string) => new Date(iso).toLocaleString(lang, { dateStyle: 'medium', timeStyle: 'short', timeZone: pub.timezone })

  return (
    <div className="stack">
      <PageHeader title={t('post.title')} subtitle={t('post.howto')} />
      <div className="card row-between">
        <div className="grow">
          <strong className="ellipsis" dir="ltr">{pub.video.name}</strong>
          <div className="muted small" dir="ltr">{formatDuration(pub.video.duration)} · {pub.video.width}×{pub.video.height}</div>
        </div>
        <input
          ref={pickRef}
          type="file"
          accept="video/*"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) {
              sessionVideos.set(pub.id, f)
              force((n) => n + 1)
            }
          }}
        />
        {!file && <button type="button" className="btn btn-outline btn-sm" onClick={() => pickRef.current?.click()}>{t('create.replace')}</button>}
      </div>
      {!file && <Notice tone="warn">{t('post.reselect')}</Notice>}

      {pub.jobs.map((job) => (
        <JobCard key={job.destination} pub={pub} job={job} file={file} fmt={fmt} />
      ))}

      <button
        type="button"
        className="btn btn-danger"
        onClick={async () => {
          await cancelReminders(pub.jobs.map((j) => j.notificationId).filter((n): n is number => typeof n === 'number'))
          deletePublication(pub.id)
          sessionVideos.delete(pub.id)
          navigate('/', true)
        }}
      >
        {t('post.delete')}
      </button>
    </div>
  )
}

function JobCard({ pub, job, file, fmt }: { pub: LocalPublication; job: LocalJob; file?: File; fmt: (iso: string) => string }) {
  const { t } = useI18n()
  const rules = DESTINATIONS[job.destination]
  const text = composePostText(job.destination, job, pub.hashtags)
  const [copied, setCopied] = useState<'' | 'text' | 'title'>('')
  const [progress, setProgress] = useState<number | null>(null)
  const [shareMsg, setShareMsg] = useState('')

  async function copy(kind: 'text' | 'title', value: string) {
    if (await copyText(value)) {
      setCopied(kind)
      window.setTimeout(() => setCopied(''), 2000)
    }
  }

  async function share() {
    if (!file) return
    setShareMsg('')
    await copyText(text) // most apps ignore shared text: keep it ready to paste
    setProgress(0)
    const res = await shareVideo(file, text, (p) => setProgress(Math.round(p * 100)))
    setProgress(null)
    if (res === 'unsupported') setShareMsg(t('post.shareUnsupported'))
    else if (res === 'error') setShareMsg(t('post.shareError'))
    else if (res === 'shared') setCopied('text')
  }

  const posted = job.status === 'PUBLISHED'
  return (
    <section className={`card stack job${posted ? ' job-done' : ''}`}>
      <div className="row-between">
        <div className="account-row">
          <PlatformMark platform={rules.platform} size={34} />
          <strong>{t(`dest.${job.destination}`)}</strong>
        </div>
        <StatusPill status={job.status} />
      </div>
      {job.status === 'SCHEDULED' && job.scheduledAt && <p className="muted small">{t('post.scheduledFor', { date: fmt(job.scheduledAt) })}</p>}
      {job.status === 'ACTION_REQUIRED' && <Notice tone="warn">{t('post.reasonManual')}</Notice>}
      {posted && job.postedAt && <Notice tone="success">{t('post.posted', { date: fmt(job.postedAt) })}</Notice>}

      {!posted && (
        <>
          {rules.platform === 'youtube' && job.title && (
            <div className="field">
              <span>{t('create.fieldTitle')}</span>
              <div className="copy-box">{job.title}</div>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => copy('title', job.title)}>
                {copied === 'title' ? t('post.copied') : t('post.copyTitle')}
              </button>
            </div>
          )}
          <div className="copy-box">{text || '—'}</div>
          {rules.platform === 'youtube' && <p className="muted small">{t('post.ytPrivacy', { privacy: t(`privacy.${pub.privacy}`) })}</p>}
          <div className="actions">
            <button type="button" className="btn btn-outline" onClick={() => copy('text', text)}>
              <Icon name="check" size={18} /> {copied === 'text' ? t('post.copied') : t('post.copy')}
            </button>
            <button type="button" className="btn btn-primary" onClick={share} disabled={!file || progress !== null}>
              <Icon name="upload" size={18} /> {progress !== null ? t('post.preparing', { p: progress }) : t('post.share')}
            </button>
          </div>
          {shareMsg && <Notice tone="warn">{shareMsg}</Notice>}
          <div className="actions">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => openExternal(PLATFORM_OPEN_URL[rules.platform])}>
              {t('post.open', { app: t(`platform.${rules.platform}`) })} <Icon name="external" size={14} />
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={async () => {
                if (job.notificationId) await cancelReminders([job.notificationId])
                updateJob(pub.id, job.destination, { status: 'PUBLISHED', postedAt: new Date().toISOString() })
              }}
            >
              <Icon name="check" size={16} /> {t('post.markPosted')}
            </button>
          </div>
        </>
      )}
      {posted && (
        <button
          type="button"
          className="text-link"
          onClick={() => updateJob(pub.id, job.destination, { status: job.scheduledAt && Date.parse(job.scheduledAt) > Date.now() ? 'SCHEDULED' : 'ACTION_REQUIRED', postedAt: undefined })}
        >
          {t('post.undo')}
        </button>
      )}
    </section>
  )
}
