import { useEffect, useState } from 'react'
import { Link } from '../lib/router'
import { useI18n } from '../i18n'
import type { MessageKey } from '../i18n/en'
import { useAuth } from '../auth/AuthProvider'
import { Icon } from './Icon'
import { Logo } from './Logo'

export interface NavItem {
  path: string
  label: MessageKey
  icon: string
}

export const NAV: NavItem[] = [
  { path: '/', label: 'nav.home', icon: 'home' },
  { path: '/create', label: 'nav.create', icon: 'plus' },
  { path: '/media', label: 'nav.media', icon: 'media' },
  { path: '/calendar', label: 'nav.calendar', icon: 'calendar' },
  { path: '/scheduled', label: 'nav.scheduled', icon: 'clock' },
  { path: '/published', label: 'nav.published', icon: 'check' },
  { path: '/failed', label: 'nav.failed', icon: 'alert' },
  { path: '/accounts', label: 'nav.accounts', icon: 'link' },
  { path: '/support', label: 'nav.support', icon: 'heart' },
  { path: '/settings', label: 'nav.settings', icon: 'settings' },
  { path: '/profile', label: 'nav.profile', icon: 'user' },
]

const BOTTOM: string[] = ['/', '/calendar', '/create', '/accounts']

export function AppShell({ path, children }: { path: string; children: React.ReactNode }) {
  const { t } = useI18n()
  const { preview, signOut } = useAuth()
  const [drawer, setDrawer] = useState(false)

  useEffect(() => setDrawer(false), [path])
  useEffect(() => {
    if (!drawer) return
    const onBack = (e: Event) => {
      e.preventDefault() // consumed: just close the menu
      setDrawer(false)
    }
    window.addEventListener('partout:back', onBack)
    return () => window.removeEventListener('partout:back', onBack)
  }, [drawer])
  useEffect(() => {
    if (!drawer) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [drawer])

  const navList = (
    <nav className="side-nav" aria-label={t('nav.menu')}>
      {NAV.map((item) => (
        <Link key={item.path} to={item.path} className={`side-link${path === item.path ? ' active' : ''}`} aria-current={path === item.path ? 'page' : undefined}>
          <Icon name={item.icon} size={20} />
          <span>{t(item.label)}</span>
        </Link>
      ))}
      <button type="button" className="side-link" onClick={signOut}>
        <Icon name="logout" size={20} />
        <span>{t('auth.signOut')}</span>
      </button>
    </nav>
  )

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <Logo size={30} />
        </div>
        {navList}
      </aside>

      <div className="main-col">
        <header className="topbar">
          <Logo size={24} />
          <button type="button" className="icon-btn" onClick={() => setDrawer(true)} aria-label={t('nav.menu')}>
            <Icon name="menu" />
          </button>
        </header>
        {preview && <div className="preview-banner">{t('auth.previewBanner')}</div>}
        <main className="content">{children}</main>
      </div>

      <nav className="bottom-nav" aria-label={t('nav.menu')}>
        {BOTTOM.map((p) => {
          const item = NAV.find((n) => n.path === p)!
          const isCreate = p === '/create'
          return (
            <Link key={p} to={p} className={`bottom-link${path === p ? ' active' : ''}${isCreate ? ' create' : ''}`} aria-current={path === p ? 'page' : undefined}>
              <span className="bottom-icon"><Icon name={item.icon} size={isCreate ? 26 : 22} /></span>
              <span className="bottom-label">{t(p === '/accounts' ? 'nav.accountsShort' : item.label)}</span>
            </Link>
          )
        })}
        <button type="button" className={`bottom-link${drawer ? ' active' : ''}`} onClick={() => setDrawer(true)}>
          <span className="bottom-icon"><Icon name="menu" /></span>
          <span className="bottom-label">{t('nav.more')}</span>
        </button>
      </nav>

      {drawer && (
        <div className="drawer-backdrop" onClick={() => setDrawer(false)}>
          <div className="drawer" role="dialog" aria-modal="true" aria-label={t('nav.menu')} onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <Logo size={24} />
              <button type="button" className="icon-btn" onClick={() => setDrawer(false)} aria-label={t('common.close')}>
                <Icon name="close" />
              </button>
            </div>
            {navList}
          </div>
        </div>
      )}
    </div>
  )
}
