import { useState } from 'react'
import { useI18n } from '../../i18n'
import { supabase } from '../../lib/supabase'
import { Link, navigate } from '../../lib/router'
import { Notice } from '../../components/ui'
import { AuthLayout } from './AuthLayout'
import { NotConfigured } from './NotConfigured'

export function Login() {
  const { t } = useI18n()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!supabase) return
    setBusy(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (error) setError(error.message === 'Invalid login credentials' ? t('auth.invalidCredentials') : error.message)
    else navigate('/', true)
  }

  return (
    <AuthLayout title={t('auth.loginTitle')}>
      {!supabase ? (
        <NotConfigured />
      ) : (
        <form onSubmit={submit} className="form">
          {error && <Notice tone="error">{error}</Notice>}
          <label className="field">
            <span>{t('auth.email')}</span>
            <input type="email" autoComplete="email" inputMode="email" required value={email} onChange={(e) => setEmail(e.target.value)} dir="ltr" />
          </label>
          <label className="field">
            <span>{t('auth.password')}</span>
            <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} dir="ltr" />
          </label>
          <div className="row-end">
            <Link to="/forgot" className="text-link">{t('auth.forgot')}</Link>
          </div>
          <button className="btn btn-primary btn-block" disabled={busy}>{busy ? t('common.loading') : t('auth.signIn')}</button>
        </form>
      )}
      <p className="auth-switch">
        {t('auth.noAccount')} <Link to="/register" className="text-link">{t('auth.signUp')}</Link>
      </p>
      <p className="muted small center">{t('auth.free')}</p>
    </AuthLayout>
  )
}
