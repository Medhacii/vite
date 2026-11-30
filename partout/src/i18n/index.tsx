import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { en, type MessageKey } from './en'
import { fr } from './fr'
import { ar } from './ar'

export type Lang = 'en' | 'fr' | 'ar'
export const LANGS: Array<{ id: Lang; label: string }> = [
  { id: 'ar', label: 'العربية' },
  { id: 'fr', label: 'Français' },
  { id: 'en', label: 'English' },
]

export const dictionaries: Record<Lang, Record<MessageKey, string>> = { en, fr, ar }
const STORAGE_KEY = 'partout.lang'

export function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m))
}

function detectLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'fr' || saved === 'ar') return saved
  } catch {
    /* storage unavailable */
  }
  const nav = (navigator.language || 'en').slice(0, 2)
  return nav === 'ar' || nav === 'fr' ? nav : 'en'
}

type T = (key: MessageKey, vars?: Record<string, string | number>) => string
interface I18n {
  lang: Lang
  dir: 'rtl' | 'ltr'
  setLang: (l: Lang) => void
  t: T
}

const Ctx = createContext<I18n | null>(null)

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(detectLang)
  const dir = lang === 'ar' ? 'rtl' : 'ltr'

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = dir
  }, [lang, dir])

  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    try {
      localStorage.setItem(STORAGE_KEY, l)
    } catch {
      /* ignore */
    }
  }, [])

  const t = useCallback<T>((key, vars) => interpolate(dictionaries[lang][key] ?? en[key] ?? key, vars), [lang])
  const value = useMemo(() => ({ lang, dir, setLang, t }) as I18n, [lang, dir, setLang, t])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useI18n(): I18n {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useI18n outside provider')
  return ctx
}
