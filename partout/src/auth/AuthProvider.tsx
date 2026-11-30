import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { navigate } from '../lib/router'

interface AuthState {
  ready: boolean
  session: Session | null
  /** Interface preview without an account. Never saves or publishes anything. */
  preview: boolean
  setPreview: (on: boolean) => void
  signOut: () => Promise<void>
}

const Ctx = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(!supabase)
  const [session, setSession] = useState<Session | null>(null)
  // Personal (no-account) mode is remembered on this device.
  const [preview, setPreviewState] = useState(() => {
    try {
      return localStorage.getItem('partout.personalMode') === '1'
    } catch {
      return false
    }
  })
  const setPreview = (on: boolean) => {
    setPreviewState(on)
    try {
      if (on) localStorage.setItem('partout.personalMode', '1')
      else localStorage.removeItem('partout.personalMode')
    } catch {
      /* ignore */
    }
  }

  useEffect(() => {
    if (!supabase) return
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session)
      setReady(true)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next)
      if (event === 'PASSWORD_RECOVERY') navigate('/reset-password', true)
    })
    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [])

  const value = useMemo<AuthState>(
    () => ({
      ready,
      session,
      preview,
      setPreview,
      signOut: async () => {
        setPreview(false)
        if (supabase) await supabase.auth.signOut()
        navigate('/login', true)
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ready, session, preview],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth(): AuthState {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAuth outside provider')
  return ctx
}
