import { useEffect, useState } from 'react'
import { useI18n, LANGS } from '../i18n'
import { Link } from '../lib/router'
import { isNative } from '../lib/native'
import { PageHeader } from '../components/ui'
import { Icon } from '../components/Icon'

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
}

export function Settings() {
  const { t, lang, setLang } = useI18n()
  const [installEvt, setInstallEvt] = useState<InstallPromptEvent | null>(null)

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault()
      setInstallEvt(e as InstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    return () => window.removeEventListener('beforeinstallprompt', onPrompt)
  }, [])

  return (
    <div className="stack">
      <PageHeader title={t('settings.title')} />

      <section className="card stack">
        <h2><Icon name="globe" size={18} /> {t('settings.language')}</h2>
        <div className="chips">
          {LANGS.map((l) => (
            <button key={l.id} type="button" lang={l.id} className={`chip${lang === l.id ? ' chip-on' : ''}`} onClick={() => setLang(l.id)} aria-pressed={lang === l.id}>
              {l.label}
            </button>
          ))}
        </div>
      </section>

      <section className="card stack">
        <h2>{t('settings.notifications')}</h2>
        <p className="muted small">{t('settings.notificationsHelp')}</p>
      </section>

      {!isNative && installEvt && (
        <button type="button" className="btn btn-outline btn-block" onClick={() => installEvt.prompt().then(() => setInstallEvt(null))}>
          {t('settings.install')}
        </button>
      )}

      <section className="card stack">
        <h2>{t('settings.legal')}</h2>
        <Link to="/privacy" className="text-link">{t('settings.privacy')}</Link>
        <Link to="/terms" className="text-link">{t('settings.terms')}</Link>
      </section>

      <section className="card stack">
        <h2>{t('settings.about')}</h2>
        <p className="muted small">{t('settings.free')}</p>
        <p className="muted small">{t('settings.version')} {__APP_VERSION__}</p>
      </section>
    </div>
  )
}
