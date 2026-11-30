import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { config, isSupabaseConfigured } from '../config/env'

/**
 * Single Supabase client. `null` when the project is not configured yet — the UI then
 * shows a clear notice instead of pretending to authenticate.
 * Sessions persist in localStorage (WebView storage on Android) and refresh automatically.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(config.supabaseUrl, config.supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
    })
  : null

/** Where Supabase auth emails (confirmation, password reset) should send the user back. */
export function authRedirectUrl(path: string): string {
  const base = config.publicSiteUrl || `${window.location.origin}${window.location.pathname}`
  return `${base.replace(/#.*$/, '').replace(/\/?$/, '/')}#${path}`
}
