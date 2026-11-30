import { useI18n, LANGS } from '../../i18n'
import { Logo } from '../../components/Logo'

export function AuthLayout({ title, children }: { title: string; children: React.ReactNode }) {
  const { t, lang, setLang } = useI18n()
  return (
    <div className="auth-page">
      <div className="auth-lang">
        {LANGS.map((l) => (
          <button key={l.id} type="button" className={`chip${lang === l.id ? ' chip-on' : ''}`} onClick={() => setLang(l.id)} lang={l.id}>
            {l.label}
          </button>
        ))}
      </div>
      <div className="auth-card">
        <div className="auth-brand">
          <Logo size={44} />
          <p className="tagline">{t('app.tagline')}</p>
        </div>
        <h1 className="auth-title">{title}</h1>
        {children}
      </div>
    </div>
  )
}
