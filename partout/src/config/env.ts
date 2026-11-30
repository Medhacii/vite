/**
 * Public, build-time configuration. Everything here ends up in the client bundle,
 * so it must never contain secrets.
 */
const env = import.meta.env

function str(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

export const config = {
  supabaseUrl: str(env.VITE_SUPABASE_URL),
  supabaseAnonKey: str(env.VITE_SUPABASE_ANON_KEY),
  publicSiteUrl: str(env.VITE_PUBLIC_SITE_URL),
  paypalDonationUrl: str(env.VITE_PAYPAL_DONATION_URL),
  publicLaunchDate: str(env.VITE_PUBLIC_LAUNCH_DATE),
}

export const isSupabaseConfigured = Boolean(config.supabaseUrl && config.supabaseAnonKey)

/** Only accept an https PayPal URL so a misconfiguration can't send users elsewhere. */
export function validDonationUrl(raw: string): string | null {
  if (!raw) return null
  try {
    const url = new URL(raw)
    const host = url.hostname.toLowerCase()
    const isPaypal = host === 'paypal.me' || host === 'www.paypal.me' || host === 'paypal.com' || host.endsWith('.paypal.com')
    return url.protocol === 'https:' && isPaypal ? url.toString() : null
  } catch {
    return null
  }
}
