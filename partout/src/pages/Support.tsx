import { useState } from 'react'
import { useI18n } from '../i18n'
import { config, validDonationUrl } from '../config/env'
import { Notice } from '../components/ui'
import { Icon } from '../components/Icon'
import { openExternal } from '../lib/native'

export function Support() {
  const { t } = useI18n()
  const url = validDonationUrl(config.paypalDonationUrl)
  const [clicked, setClicked] = useState(false)

  return (
    <div className="stack">
      <section className="hero">
        <h1>{t('support.title')}</h1>
        <p>{t('support.desc')}</p>
      </section>
      <div className="card stack">
        <p className="muted">{t('support.explain')}</p>
        {url ? (
          <>
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={() => {
                setClicked(true)
                openExternal(url)
              }}
            >
              <Icon name="heart" size={20} /> {t('support.donate')} <Icon name="external" size={16} />
            </button>
            <p className="muted small">{t('support.secure')}</p>
            {clicked && <Notice tone="success">{t('support.thanks')}</Notice>}
          </>
        ) : (
          <Notice tone="warn">{t('support.notConfigured')}</Notice>
        )}
      </div>
    </div>
  )
}
