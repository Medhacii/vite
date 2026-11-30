import { useState } from 'react'
import { useI18n } from '../../i18n'
import { supabase, authRedirectUrl } from '../../lib/supabase'
import { Link } from '../../lib/router'
import { Notice } from '../../components/ui'
import { AuthLayout } from './AuthLayout'
import { NotConfigured } from './NotConfigured'

export function Forgot() {
  const { t } = useI18n()
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!supabase) return
    setBusy(true)
    setError('')
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: authRedirectUrl('/reset-password') })
    setBusy(false)
    // Same message whether or not the account exists (no account enumeration).
    if (error && error.status !== 400) setError(error.message)
    else setSent(true)
  }

  return (
    <AuthLayout title={t('auth.forgotTitle')}>
      {!supabase ? (
        <NotConfigured />
      ) : sent ? (
        <Notice tone="success">{t('auth.resetSent')}</Notice>
      ) : (
        <form onSubmit={submit} className="form">
          <p className="muted">{t('auth.forgotHelp')}</p>
          {error && <Notice tone="error">{error}</Notice>}
          <label className="field">
            <span>{t('auth.email')}</span>
            <input type="email" autoComplete="email" inputMode="email" required value={email} onChange={(e) => setEmail(e.target.value)} dir="ltr" />
          </label>
          <button className="btn btn-primary btn-block" disabled={busy}>{busy ? t('common.loading') : t('auth.sendReset')}</button>
        </form>
      )}
      <p className="auth-switch"><Link to="/login" className="text-link">{t('common.back')}</Link></p>
    </AuthLayout>
  )
}
