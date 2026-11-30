import { useState } from 'react'
import { useI18n } from '../../i18n'
import { supabase } from '../../lib/supabase'
import { Link } from '../../lib/router'
import { Notice } from '../../components/ui'
import { AuthLayout } from './AuthLayout'
import { MIN_PASSWORD } from './Register'

export function ResetPassword() {
  const { t } = useI18n()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!supabase) return
    if (password.length < MIN_PASSWORD) return setError(t('auth.passwordTooShort'))
    if (password !== confirm) return setError(t('auth.passwordsMismatch'))
    setBusy(true)
    setError('')
    const { error } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (error) setError(error.message)
    else setDone(true)
  }

  return (
    <AuthLayout title={t('auth.newPasswordTitle')}>
      {done ? (
        <>
          <Notice tone="success">{t('auth.passwordUpdated')}</Notice>
          <Link to="/" className="btn btn-primary btn-block">{t('nav.home')}</Link>
        </>
      ) : (
        <form onSubmit={submit} className="form">
          {error && <Notice tone="error">{error}</Notice>}
          <label className="field">
            <span>{t('auth.newPassword')}</span>
            <input type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} dir="ltr" />
          </label>
          <label className="field">
            <span>{t('auth.confirmPassword')}</span>
            <input type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} dir="ltr" />
          </label>
          <button className="btn btn-primary btn-block" disabled={busy || !supabase}>{busy ? t('common.loading') : t('auth.updatePassword')}</button>
        </form>
      )}
    </AuthLayout>
  )
}
