import { useState } from 'react'
import { useI18n } from '../i18n'
import { useAuth } from '../auth/AuthProvider'
import { supabase } from '../lib/supabase'
import { Notice, PageHeader } from '../components/ui'
import { Icon } from '../components/Icon'
import { clearLocalData, exportLocalData } from '../lib/localStore'
import { share } from '../lib/native'
import { copyText } from '../lib/device'

export function Profile() {
  const { t, lang } = useI18n()
  const { session, signOut } = useAuth()
  const user = session?.user
  const [name, setName] = useState((user?.user_metadata?.display_name as string | undefined) ?? '')
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')

  async function save(e: React.FormEvent) {
    e.preventDefault()
    if (!supabase || !user) return
    setState('saving')
    const clean = name.trim().slice(0, 60)
    const { error: authErr } = await supabase.auth.updateUser({ data: { display_name: clean } })
    const { error: dbErr } = await supabase.from('profiles').update({ display_name: clean }).eq('id', user.id)
    setState(authErr || dbErr ? 'error' : 'saved')
  }

  return (
    <div className="stack">
      <PageHeader title={t('profile.title')} />
      <form className="card form" onSubmit={save}>
        <label className="field">
          <span>{t('profile.email')}</span>
          <input value={user?.email ?? '—'} readOnly dir="ltr" />
        </label>
        <label className="field">
          <span>{t('profile.displayName')}</span>
          <input value={name} maxLength={60} onChange={(e) => { setName(e.target.value); setState('idle') }} disabled={!user} />
        </label>
        {user && (
          <p className="muted small">
            {t('profile.memberSince')} {new Date(user.created_at).toLocaleDateString(lang)}
          </p>
        )}
        {state === 'saved' && <Notice tone="success">{t('common.saved')}</Notice>}
        {state === 'error' && <Notice tone="error">{t('common.error')}</Notice>}
        <button className="btn btn-primary" disabled={!user || state === 'saving'}>{t('common.save')}</button>
      </form>

      <section className="card stack">
        <h2><Icon name="shield" size={18} /> {t('profile.data')}</h2>
        <button
          type="button"
          className="btn btn-outline"
          onClick={async () => {
            const json = exportLocalData()
            if (!(await share({ title: 'PARTOUT data', text: json }))) {
              const a = document.createElement('a')
              a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
              a.download = 'partout-data.json'
              a.click()
              await copyText(json)
            }
          }}
        >
          {t('profile.exportLocal')}
        </button>
        <button type="button" className="btn btn-outline" onClick={() => window.confirm(t('profile.clearConfirm')) && clearLocalData()}>
          {t('profile.clearLocal')}
        </button>
        <button type="button" className="btn btn-outline" disabled>{t('profile.export')}</button>
        <button type="button" className="btn btn-danger" disabled>{t('profile.delete')}</button>
        <p className="muted small">{t('profile.deleteHelp')}</p>
        <Notice>{t('profile.gdprPending')}</Notice>
      </section>

      <button type="button" className="btn btn-outline btn-block" onClick={signOut}>
        <Icon name="logout" size={18} /> {t('auth.signOut')}
      </button>
    </div>
  )
}
