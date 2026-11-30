import { useState } from 'react'
import { useI18n } from '../../i18n'
import { supabase, authRedirectUrl } from '../../lib/supabase'
import { Link, navigate } from '../../lib/router'
import { Notice } from '../../components/ui'
import { AuthLayout } from './AuthLayout'
import { NotConfigured } from './NotConfigured'

export const MIN_PASSWORD = 8

export function Register() {
  const { t, lang } = useI18n()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [accept, setAccept] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!supabase) return
    if (password.length < MIN_PASSWORD) return setError(t('auth.passwordTooShort'))
    if (password !== confirm) return setError(t('auth.passwordsMismatch'))
    if (!accept) return setError(t('auth.mustAcceptTerms'))
    setBusy(true)
    setError('')
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: authRedirectUrl('/'),
        data: { locale: lang, terms_accepted_at: new Date().toISOString() },
      },
    })
    setBusy(false)
    if (error) return setError(error.message)
    if (data.session) navigate('/', true)
    else setDone(true)
  }

  return (
    <AuthLayout title={t('auth.registerTitle')}>
      {!supabase ? (
        <NotConfigured />
      ) : done ? (
        <Notice tone="success">{t('auth.checkEmail')}</Notice>
      ) : (
        <form onSubmit={submit} className="form">
          {error && <Notice tone="error">{error}</Notice>}
          <label className="field">
            <span>{t('auth.email')}</span>
            <input type="email" autoComplete="email" inputMode="email" required value={email} onChange={(e) => setEmail(e.target.value)} dir="ltr" />
          </label>
          <label className="field">
            <span>{t('auth.password')}</span>
            <input type="password" autoComplete="new-password" required minLength={MIN_PASSWORD} value={password} onChange={(e) => setPassword(e.target.value)} dir="ltr" />
          </label>
          <label className="field">
            <span>{t('auth.confirmPassword')}</span>
            <input type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} dir="ltr" />
          </label>
          <label className="check">
            <input type="checkbox" checked={accept} onChange={(e) => setAccept(e.target.checked)} />
            <span>
              {t('auth.acceptTerms')} (<Link to="/terms" className="text-link">{t('settings.terms')}</Link> · <Link to="/privacy" className="text-link">{t('settings.privacy')}</Link>)
            </span>
          </label>
          <button className="btn btn-primary btn-block" disabled={busy}>{busy ? t('common.loading') : t('auth.signUp')}</button>
        </form>
      )}
      <p className="auth-switch">
        {t('auth.haveAccount')} <Link to="/login" className="text-link">{t('auth.signIn')}</Link>
      </p>
      <p className="muted small center">{t('auth.free')}</p>
    </AuthLayout>
  )
}
