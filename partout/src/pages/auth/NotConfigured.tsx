import { useI18n } from '../../i18n'
import { useAuth } from '../../auth/AuthProvider'
import { Notice } from '../../components/ui'
import { navigate } from '../../lib/router'

export function NotConfigured() {
  const { t } = useI18n()
  const { setPreview } = useAuth()
  return (
    <>
      <Notice tone="warn">
        <strong>{t('auth.notConfigured')}</strong>
        <br />
        {t('auth.notConfiguredHelp')}
      </Notice>
      <button
        type="button"
        className="btn btn-outline btn-block"
        onClick={() => {
          setPreview(true)
          navigate('/', true)
        }}
      >
        {t('auth.explore')}
      </button>
    </>
  )
}
