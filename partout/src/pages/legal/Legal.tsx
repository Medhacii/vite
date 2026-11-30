import { useI18n } from '../../i18n'
import { Link } from '../../lib/router'
import { Notice } from '../../components/ui'
import { Logo } from '../../components/Logo'

/**
 * Draft legal texts (English). They describe what PARTOUT actually does and must be
 * reviewed by a lawyer and translated before the public launch.
 */
const PRIVACY: Array<[string, string]> = [
  ['What we collect', 'Your email address, display name, language, the videos and texts you upload to publish, the publication schedule and results, and OAuth access tokens for the social accounts you connect. We never ask for or store your social media passwords.'],
  ['Why', 'Only to provide the service you request: storing your media privately, publishing it to the destinations you select at the time you choose, and showing you the results.'],
  ['Where', 'Data is stored with our hosting provider (Supabase) in private storage protected by row-level security. OAuth refresh tokens are encrypted at rest. Connections use HTTPS.'],
  ['Sharing', 'Your content is sent only to the platforms you choose (Meta, TikTok, Google/YouTube), under their own terms. We do not sell data and show no advertising.'],
  ['Retention', 'Uploaded videos are kept until you delete them or your account. Deleting your account removes your data and revokes connected platforms.'],
  ['Your rights (GDPR)', 'You can access, export, correct and delete your data, withdraw consent by disconnecting accounts, and complain to your data protection authority.'],
  ['Donations', 'Donations are processed entirely by PayPal on its own website. PARTOUT never receives or stores card or bank details.'],
]

const TERMS: Array<[string, string]> = [
  ['The service', 'PARTOUT helps you prepare and publish your own videos to your own social accounts through official platform APIs.'],
  ['Free period', 'PARTOUT is free for 24 months after its official public launch: no subscription, no advertising, no card required, within reasonable technical and API limits.'],
  ['Your content', 'You keep all rights to your content and are responsible for having the right to publish it and for respecting each platform’s rules.'],
  ['Platform limits', 'Platforms may restrict, delay or refuse publications (approval requirements, quotas, review). PARTOUT reports these results truthfully and cannot bypass them.'],
  ['Acceptable use', 'No spam, illegal content, impersonation or attempts to abuse the service or the platforms.'],
  ['Termination', 'You can delete your account at any time.'],
]

export function Legal({ kind }: { kind: 'privacy' | 'terms' }) {
  const { t } = useI18n()
  const sections = kind === 'privacy' ? PRIVACY : TERMS
  return (
    <div className="legal">
      <Link to="/" className="text-link">‹ {t('common.back')}</Link>
      <Logo size={28} />
      <h1>{t(kind === 'privacy' ? 'settings.privacy' : 'settings.terms')}</h1>
      <Notice tone="warn">{t('legal.draft')}</Notice>
      <div lang="en" dir="ltr" className="stack">
        {sections.map(([h, p]) => (
          <section key={h}>
            <h2>{h}</h2>
            <p>{p}</p>
          </section>
        ))}
      </div>
    </div>
  )
}
