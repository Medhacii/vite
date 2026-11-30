import { useEffect } from 'react'
import { useAuth } from './auth/AuthProvider'
import { navigate, usePath } from './lib/router'
import { useI18n } from './i18n'
import { AppShell } from './components/AppShell'
import { Login } from './pages/auth/Login'
import { Register } from './pages/auth/Register'
import { Forgot } from './pages/auth/Forgot'
import { ResetPassword } from './pages/auth/ResetPassword'
import { Legal } from './pages/legal/Legal'
import { Home } from './pages/Home'
import { Create } from './pages/Create'
import { Calendar } from './pages/Calendar'
import { Accounts } from './pages/Accounts'
import { Support } from './pages/Support'
import { Settings } from './pages/Settings'
import { Profile } from './pages/Profile'
import { Failed, Media, Published, Scheduled } from './pages/Lists'

const PUBLIC: Record<string, () => React.ReactElement> = {
  '/login': () => <Login />,
  '/register': () => <Register />,
  '/forgot': () => <Forgot />,
  '/reset-password': () => <ResetPassword />,
  '/privacy': () => <Legal kind="privacy" />,
  '/terms': () => <Legal kind="terms" />,
}

const PRIVATE: Record<string, () => React.ReactElement> = {
  '/': () => <Home />,
  '/create': () => <Create />,
  '/media': () => <Media />,
  '/calendar': () => <Calendar />,
  '/scheduled': () => <Scheduled />,
  '/published': () => <Published />,
  '/failed': () => <Failed />,
  '/accounts': () => <Accounts />,
  '/support': () => <Support />,
  '/settings': () => <Settings />,
  '/profile': () => <Profile />,
}

const AUTH_ONLY = new Set(['/login', '/register', '/forgot'])

export function App() {
  const path = usePath()
  const { ready, session, preview } = useAuth()
  const { t } = useI18n()
  const signedIn = Boolean(session) || preview

  useEffect(() => {
    if (!ready) return
    if (!signedIn && !(path in PUBLIC)) navigate('/login', true)
    else if (session && AUTH_ONLY.has(path)) navigate('/', true)
    else if (signedIn && !(path in PUBLIC) && !(path in PRIVATE)) navigate('/', true)
    window.scrollTo(0, 0)
  }, [ready, signedIn, session, path])

  if (!ready) return <div className="splash" aria-busy="true">{t('common.loading')}</div>
  if (path in PUBLIC) return PUBLIC[path]()
  if (!signedIn) return null
  const page = PRIVATE[path] ?? PRIVATE['/']
  return <AppShell path={path}>{page()}</AppShell>
}
