import { useEffect, useMemo, useRef, useState } from 'react'
import { useI18n } from '../i18n'
import type { MessageKey } from '../i18n/en'
import { addHashtags } from '../lib/hashtags'
import { formatBytes, formatDuration } from '../lib/format'
import { captureFrame, readVideoInfo, validateVideoFile, type VideoInfo } from '../lib/video'
import { DESTINATIONS, LONG_FORM_DESTINATIONS, VERTICAL_DESTINATIONS, checkDestination } from '../integrations/platforms'
import type { DestinationDraft, DestinationId, PublishMode } from '../integrations/types'
import { Notice, PageHeader, PlatformMark } from '../components/ui'
import { Icon } from '../components/Icon'
import { deleteGroup, listGroups, newId, saveGroup, savePublication, sessionVideos, subscribe, type LocalJob } from '../lib/localStore'
import { notificationId, remindersSupported, scheduleReminder } from '../lib/device'
import { zonedToUtc } from '../lib/time'
import { navigate } from '../lib/router'
import { hasIncomingVideo, onIncomingVideo, takeIncomingVideo } from '../lib/incoming'

type Privacy = 'public' | 'unlisted' | 'private'
type When = 'now' | 'schedule'

const emptyDraft = (enabled = false): DestinationDraft => ({ enabled, title: '', description: '', caption: '', scheduleAt: '' })

function initialDests(): Record<DestinationId, DestinationDraft> {
  return {
    facebook_reels: emptyDraft(),
    instagram_reels: emptyDraft(),
    tiktok: emptyDraft(),
    youtube_shorts: emptyDraft(),
    youtube_video: emptyDraft(),
  }
}

function timezones(): string[] {
  const local = Intl.DateTimeFormat().resolvedOptions().timeZone
  try {
    const all = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.('timeZone')
    if (all?.length) return all.includes(local) ? all : [local, ...all]
  } catch {
    /* older WebView */
  }
  return [local, 'UTC']
}

const FRAME_POSITIONS = [0.1, 0.35, 0.6, 0.85]
const DRAFT_KEY = 'partout.editorDraft.v1'

interface EditorDraft {
  mode: PublishMode
  title: string
  description: string
  caption: string
  hashtags: string[]
  ytTags: string
  privacy: Privacy
  dests: Record<DestinationId, DestinationDraft>
  scheduleAt: string
  timezone: string
}

/** The editor text is autosaved: Android may close the app while the gallery is open on modest phones. */
function loadDraft(): Partial<EditorDraft> {
  try {
    return JSON.parse(localStorage.getItem(DRAFT_KEY) ?? '{}') as Partial<EditorDraft>
  } catch {
    return {}
  }
}

export function Create() {
  const { t, lang } = useI18n()
  const fileRef = useRef<HTMLInputElement>(null)
  const thumbRef = useRef<HTMLInputElement>(null)

  const [draft] = useState(loadDraft)
  const [mode, setMode] = useState<PublishMode>(draft.mode ?? 'vertical')
  const [video, setVideo] = useState<VideoInfo | null>(null)
  const [videoError, setVideoError] = useState<MessageKey | null>(null)
  const [reading, setReading] = useState(false)

  const [title, setTitle] = useState(draft.title ?? '')
  const [description, setDescription] = useState(draft.description ?? '')
  const [caption, setCaption] = useState(draft.caption ?? '')
  const [hashtags, setHashtags] = useState<string[]>(draft.hashtags ?? [])
  const [tagInput, setTagInput] = useState('')
  const [ytTags, setYtTags] = useState(draft.ytTags ?? '')
  const [privacy, setPrivacy] = useState<Privacy>(draft.privacy ?? 'private')

  const [frames, setFrames] = useState<string[]>([])
  const [customThumb, setCustomThumb] = useState<string | null>(null)
  const [thumb, setThumb] = useState<string | null>(null)

  const [dests, setDests] = useState(() => ({ ...initialDests(), ...draft.dests }))
  const [expanded, setExpanded] = useState<DestinationId | null>(null)

  const [when, setWhen] = useState<When>('now')
  const [scheduleAt, setScheduleAt] = useState(draft.scheduleAt ?? '')
  const tzList = useMemo(timezones, [])
  const [timezone, setTimezone] = useState(draft.timezone && tzList.includes(draft.timezone) ? draft.timezone : tzList[0])

  const [submitMsg, setSubmitMsg] = useState<{ tone: 'warn' | 'error'; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [groups, setGroups] = useState(listGroups)
  useEffect(() => subscribe(() => setGroups(listGroups())), [])

  // Release object URLs when the video / thumbnail change or the page unmounts.
  useEffect(() => () => { if (video) URL.revokeObjectURL(video.url) }, [video])
  useEffect(() => () => { if (customThumb) URL.revokeObjectURL(customThumb) }, [customThumb])

  useEffect(() => {
    const id = window.setTimeout(() => {
      const d: EditorDraft = { mode, title, description, caption, hashtags, ytTags, privacy, dests, scheduleAt, timezone }
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(d))
      } catch {
        /* ignore */
      }
    }, 400)
    return () => window.clearTimeout(id)
  }, [mode, title, description, caption, hashtags, ytTags, privacy, dests, scheduleAt, timezone])

  function resetEditor() {
    try {
      localStorage.removeItem(DRAFT_KEY)
    } catch {
      /* ignore */
    }
    setTitle('')
    setDescription('')
    setCaption('')
    setHashtags([])
    setYtTags('')
    setDests(initialDests())
    setScheduleAt('')
    setVideo(null)
    setFrames([])
    setThumb(null)
    setCustomThumb(null)
  }

  const available = mode === 'vertical' ? VERTICAL_DESTINATIONS : LONG_FORM_DESTINATIONS
  const selected = available.filter((id) => dests[id].enabled)

  function switchMode(next: PublishMode) {
    setMode(next)
    // Long-form is YouTube only: clear every vertical destination and vice-versa.
    setDests((d) => {
      const out = { ...d }
      for (const id of [...VERTICAL_DESTINATIONS, ...LONG_FORM_DESTINATIONS]) out[id] = { ...out[id], enabled: false }
      if (next === 'long_form') out.youtube_video = { ...out.youtube_video, enabled: true }
      return out
    })
    setSubmitMsg(null)
  }

  async function onPickVideo(file: File | undefined) {
    if (!file) return
    setVideoError(null)
    setSubmitMsg(null)
    const invalid = validateVideoFile(file)
    if (invalid) {
      setVideoError(invalid === 'size' ? 'create.errSize' : invalid === 'empty' ? 'create.errEmpty' : 'create.errType')
      return
    }
    setReading(true)
    try {
      const info = await readVideoInfo(file)
      setVideo(info)
      if (!title) setTitle(file.name.replace(/\.[^.]+$/, '').slice(0, 100))
      setFrames([])
      setThumb(null)
      // Suggest a format from the video orientation (only before any destination is chosen).
      if (info.orientation === 'horizontal' && info.duration > 180 && selected.length === 0) switchMode('long_form')
      const shots: string[] = []
      for (const pos of FRAME_POSITIONS) {
        try {
          shots.push(await captureFrame(info.url, info.duration * pos))
          setFrames([...shots])
        } catch {
          break // some codecs can't be drawn to canvas on every device — frames are optional
        }
      }
    } catch {
      setVideoError('create.errUnreadable')
    } finally {
      setReading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  // Video shared from the Gallery (Share → PARTOUT).
  useEffect(() => {
    const load = () => {
      if (!hasIncomingVideo()) return
      setReading(true)
      takeIncomingVideo()
        .then((f) => (f ? onPickVideo(f) : setVideoError('create.errUnreadable')))
        .catch(() => setVideoError('create.errUnreadable'))
        .finally(() => setReading(false))
    }
    load()
    return onIncomingVideo(load)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function onPickThumb(file: File | undefined) {
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      setSubmitMsg({ tone: 'error', text: 'JPG / PNG / WebP ≤ 2 MB' })
      return
    }
    const url = URL.createObjectURL(file)
    setCustomThumb(url)
    setThumb(url)
  }

  function commitTags() {
    if (!tagInput.trim()) return
    setHashtags((h) => addHashtags(h, tagInput))
    setTagInput('')
  }

  function patchDest(id: DestinationId, patch: Partial<DestinationDraft>) {
    setDests((d) => ({ ...d, [id]: { ...d[id], ...patch } }))
    setSubmitMsg(null)
  }

  async function submit(kind: When) {
    setWhen(kind)
    if (!video) return setSubmitMsg({ tone: 'error', text: t('create.needVideo') })
    if (selected.length === 0) return setSubmitMsg({ tone: 'error', text: t('create.needDestination') })
    const times = new Map<DestinationId, Date | undefined>()
    if (kind === 'schedule') {
      for (const id of selected) {
        const at = zonedToUtc(dests[id].scheduleAt || scheduleAt, timezone)
        if (!at) return setSubmitMsg({ tone: 'error', text: t('create.needSchedule') })
        if (at.getTime() <= Date.now()) return setSubmitMsg({ tone: 'error', text: t('create.pastSchedule') })
        times.set(id, at)
      }
    }
    setBusy(true)
    const id = newId()
    const sharedCaption = mode === 'vertical' ? caption : ''
    // One independent job per destination.
    const jobs: LocalJob[] = selected.map((dest) => ({
      destination: dest,
      status: kind === 'schedule' ? 'SCHEDULED' : 'ACTION_REQUIRED',
      scheduledAt: times.get(dest)?.toISOString(),
      title: (dests[dest].title || title).trim(),
      description: (dests[dest].description || description).trim(),
      caption: (dests[dest].caption || sharedCaption).trim(),
    }))
    let reminderNote = ''
    if (kind === 'schedule') {
      if (!remindersSupported) reminderNote = t('create.reminderWeb')
      else {
        let ok = true
        for (const job of jobs) {
          const nid = notificationId()
          const done = await scheduleReminder({
            id: nid,
            at: new Date(job.scheduledAt!),
            title: `PARTOUT · ${t(`dest.${job.destination}`)}`,
            body: job.title || video.name,
            pubId: id,
          }).catch(() => false)
          if (done) job.notificationId = nid
          ok &&= done
        }
        reminderNote = ok ? t('create.reminderSet') : t('create.reminderDenied')
      }
    }
    savePublication({
      id,
      createdAt: new Date().toISOString(),
      mode,
      timezone,
      hashtags,
      ytTags: ytTags.split(',').map((x) => x.trim()).filter(Boolean),
      privacy,
      video: { name: video.name, size: video.size, duration: video.duration, width: video.width, height: video.height },
      jobs,
    })
    sessionVideos.set(id, video.file)
    setBusy(false)
    resetEditor()
    if (kind === 'now') navigate(`/post/${id}`)
    else setSubmitMsg({ tone: 'warn', text: [t('create.savedLocal'), t('create.jobsSummary', { n: jobs.length }), reminderNote].filter(Boolean).join(' ') })
  }

  const fieldLabel = (f: 'title' | 'description' | 'caption') =>
    t(f === 'title' ? 'create.fieldTitle' : f === 'description' ? 'create.fieldDescription' : 'create.fieldCaption')

  const issueText = (issue: ReturnType<typeof checkDestination>[number]) => {
    switch (issue.kind) {
      case 'too_short': return t('create.issue.too_short', { n: issue.min })
      case 'too_long': return t('create.issue.too_long', { n: formatDuration(issue.max) })
      case 'not_vertical': return t('create.issue.not_vertical')
      case 'text_too_long': return t('create.issue.text_too_long', { field: fieldLabel(issue.field), len: issue.length, max: issue.max })
    }
  }

  return (
    <div className="stack create">
      <PageHeader title={t('create.title')} />

      {/* FORMAT */}
      <section className="card stack">
        <h2>{t('create.mode')}</h2>
        <div className="segmented" role="radiogroup" aria-label={t('create.mode')}>
          {(['vertical', 'long_form'] as const).map((m) => (
            <button key={m} type="button" role="radio" aria-checked={mode === m} className={mode === m ? 'on' : ''} onClick={() => switchMode(m)}>
              <strong>{t(m === 'vertical' ? 'create.modeVertical' : 'create.modeLong')}</strong>
              <span className="small">{t(m === 'vertical' ? 'create.modeVerticalHelp' : 'create.modeLongHelp')}</span>
            </button>
          ))}
        </div>
      </section>

      {/* VIDEO */}
      <section className="card stack">
        <h2>{t('create.video')}</h2>
        <input ref={fileRef} type="file" accept="video/*" hidden onChange={(e) => onPickVideo(e.target.files?.[0])} />
        {video ? (
          <>
            <video className={`preview preview-${video.orientation}`} src={video.url} controls playsInline preload="metadata" poster={thumb ?? undefined} />
            <dl className="meta">
              <div><dt>{t('create.fileName')}</dt><dd dir="ltr">{video.name}</dd></div>
              <div><dt>{t('create.duration')}</dt><dd dir="ltr">{formatDuration(video.duration)}</dd></div>
              <div><dt>{t('create.resolution')}</dt><dd dir="ltr">{video.width} × {video.height}</dd></div>
              <div><dt>{t('create.size')}</dt><dd dir="ltr">{formatBytes(video.size, lang)}</dd></div>
              <div><dt>{t('create.orientation')}</dt><dd>{t(`orientation.${video.orientation}`)}</dd></div>
            </dl>
            <button type="button" className="btn btn-outline" onClick={() => fileRef.current?.click()}>{t('create.replace')}</button>
          </>
        ) : (
          <button type="button" className="dropzone" onClick={() => fileRef.current?.click()} disabled={reading}>
            <Icon name="upload" size={34} />
            <strong>{reading ? t('create.reading') : t('create.pick')}</strong>
            <span className="muted small">{t('create.pickHelp')}</span>
          </button>
        )}
        {videoError && <Notice tone="error">{t(videoError)}</Notice>}
      </section>

      {/* TEXT */}
      <section className="card form">
        <label className="field">
          <span>{t('create.fieldTitle')} <em className="counter">{[...title].length}/100</em></span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={300} />
        </label>
        <label className="field">
          <span>{t('create.fieldDescription')} <em className="counter">{[...description].length}/5000</em></span>
          <textarea rows={6} value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        {mode === 'vertical' && (
          <label className="field">
            <span>{t('create.fieldCaption')} <em className="counter">{[...caption].length}/2200</em></span>
            <textarea rows={3} value={caption} onChange={(e) => setCaption(e.target.value)} />
          </label>
        )}
        <div className="field">
          <span>{t('create.fieldHashtags')}</span>
          <div className="tag-input">
            <input
              value={tagInput}
              placeholder={t('create.hashtagPlaceholder')}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ',' || e.key === ' ') {
                  e.preventDefault()
                  commitTags()
                }
              }}
              onBlur={commitTags}
              enterKeyHint="done"
            />
            <button type="button" className="btn btn-outline btn-sm" onClick={commitTags}>{t('create.add')}</button>
          </div>
          {hashtags.length > 0 && (
            <div className="chips">
              {hashtags.map((tag) => (
                <span key={tag} className="chip chip-on">
                  <bdi>{tag}</bdi>
                  <button type="button" className="chip-x" aria-label={t('create.removeTag', { tag })} onClick={() => setHashtags((h) => h.filter((x) => x !== tag))}>×</button>
                </span>
              ))}
            </div>
          )}
        </div>
        {(groups.length > 0 || hashtags.length > 0) && (
          <div className="field">
            <span>{t('groups.title')}</span>
            <div className="chips">
              {groups.map((g) => (
                <span key={g.name} className="chip group-chip">
                  <button type="button" className="chip-x" onClick={() => setHashtags((h) => addHashtags(h, g.tags.join(' ')))}>
                    <bdi>{g.name}</bdi> <span className="muted small">({g.tags.length})</span>
                  </button>
                  <button type="button" className="chip-x" aria-label={t('groups.delete', { name: g.name })} onClick={() => deleteGroup(g.name)}>×</button>
                </span>
              ))}
              {hashtags.length > 0 && (
                <button
                  type="button"
                  className="chip"
                  onClick={() => {
                    const name = window.prompt(t('groups.namePrompt'))
                    if (name) saveGroup({ name, tags: hashtags })
                  }}
                >
                  + {t('groups.save')}
                </button>
              )}
            </div>
          </div>
        )}
        {mode === 'long_form' && (
          <>
            <label className="field">
              <span>{t('create.fieldTags')}</span>
              <input value={ytTags} onChange={(e) => setYtTags(e.target.value)} placeholder={t('create.tagsPlaceholder')} />
            </label>
            <label className="field">
              <span>{t('create.privacy')}</span>
              <select value={privacy} onChange={(e) => setPrivacy(e.target.value as Privacy)}>
                <option value="private">{t('privacy.private')}</option>
                <option value="unlisted">{t('privacy.unlisted')}</option>
                <option value="public">{t('privacy.public')}</option>
              </select>
            </label>
          </>
        )}
      </section>

      {/* THUMBNAIL */}
      <section className="card stack">
        <h2>{t('create.thumbnail')}</h2>
        <input ref={thumbRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => onPickThumb(e.target.files?.[0])} />
        <button type="button" className="btn btn-outline" onClick={() => thumbRef.current?.click()}>
          <Icon name="image" size={18} /> {t('create.thumbUpload')}
        </button>
        {(frames.length > 0 || customThumb) && (
          <>
            <p className="muted small">{t('create.thumbFrames')}</p>
            <div className="thumbs">
              {[...(customThumb ? [customThumb] : []), ...frames].map((src) => (
                <button key={src} type="button" className={`thumb${thumb === src ? ' on' : ''}`} onClick={() => setThumb(src)} aria-pressed={thumb === src}>
                  <img src={src} alt="" />
                  {thumb === src && <span className="thumb-on">{t('create.thumbSelected')}</span>}
                </button>
              ))}
            </div>
          </>
        )}
        <p className="muted small">{t('create.thumbNotice')}</p>
      </section>

      {/* DESTINATIONS */}
      <section className="card stack">
        <h2>{t('create.destinations')}</h2>
        {available.map((id) => {
          const rules = DESTINATIONS[id]
          const d = dests[id]
          const issues = d.enabled
            ? checkDestination(rules, video, {
                title: d.title || title,
                description: d.description || description,
                caption: d.caption || [caption, hashtags.join(' ')].filter(Boolean).join('\n\n'),
              })
            : []
          return (
            <div key={id} className={`dest${d.enabled ? ' on' : ''}`}>
              <label className="dest-head">
                <input type="checkbox" checked={d.enabled} onChange={(e) => patchDest(id, { enabled: e.target.checked })} />
                <PlatformMark platform={rules.platform} size={32} />
                <span className="grow"><strong>{t(`dest.${id}`)}</strong></span>
              </label>
              {d.enabled && (
                <div className="dest-body">
                  {rules.approvalNote && <p className="muted small">{t(`approval.${rules.approvalNote}`)}</p>}
                  {issues.map((iss, i) => <Notice key={i} tone="warn">{issueText(iss)}</Notice>)}
                  <button type="button" className="text-link" onClick={() => setExpanded(expanded === id ? null : id)} aria-expanded={expanded === id}>
                    {t('create.customize')}
                  </button>
                  {expanded === id && (
                    <div className="form">
                      <p className="muted small">{t('create.overrideHint')}</p>
                      {rules.maxTitle && (
                        <label className="field"><span>{t('create.fieldTitle')}</span>
                          <input value={d.title} placeholder={title} onChange={(e) => patchDest(id, { title: e.target.value })} />
                        </label>
                      )}
                      {rules.maxDescription && (
                        <label className="field"><span>{t('create.fieldDescription')}</span>
                          <textarea rows={3} value={d.description} placeholder={description} onChange={(e) => patchDest(id, { description: e.target.value })} />
                        </label>
                      )}
                      {rules.maxCaption && (
                        <label className="field"><span>{t('create.fieldCaption')}</span>
                          <textarea rows={3} value={d.caption} placeholder={caption} onChange={(e) => patchDest(id, { caption: e.target.value })} />
                        </label>
                      )}
                      <label className="field"><span>{t('create.perDestSchedule')} <em className="counter">{t('common.optional')}</em></span>
                        <input type="datetime-local" value={d.scheduleAt} onChange={(e) => patchDest(id, { scheduleAt: e.target.value })} dir="ltr" />
                      </label>
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </section>

      {/* WHEN */}
      <section className="card form">
        <h2>{t('create.whenTitle')}</h2>
        <label className="field">
          <span>{t('create.date')} / {t('create.time')}</span>
          <input type="datetime-local" value={scheduleAt} onChange={(e) => setScheduleAt(e.target.value)} dir="ltr" />
        </label>
        <label className="field">
          <span>{t('create.timezone')}</span>
          <select value={timezone} onChange={(e) => setTimezone(e.target.value)} dir="ltr">
            {tzList.map((z) => <option key={z} value={z}>{z}</option>)}
          </select>
        </label>
        {selected.length > 0 && <p className="muted small">{t('create.jobsSummary', { n: selected.length })}</p>}
        <p className="muted small">{t('create.manualNote')}</p>
        {submitMsg && <Notice tone={submitMsg.tone}>{submitMsg.text}</Notice>}
        <div className="actions">
          <button type="button" className={`btn ${when === 'now' ? 'btn-primary' : 'btn-outline'}`} onClick={() => submit('now')} disabled={busy}>{t('create.publishNow')}</button>
          <button type="button" className={`btn ${when === 'schedule' ? 'btn-primary' : 'btn-outline'}`} onClick={() => submit('schedule')} disabled={busy}>{t('create.schedule')}</button>
        </div>
      </section>
    </div>
  )
}
