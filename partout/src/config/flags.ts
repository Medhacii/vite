/**
 * Monetization feature flags. PARTOUT is free for everyone for the first 24 months
 * after the official public launch: these flags are forced off during that period
 * regardless of configuration.
 */
import { config } from './env'

const FREE_PERIOD_MONTHS = 24

function bool(value: unknown): boolean {
  return value === 'true' || value === true
}

export function freePeriodEnd(launchDate: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(launchDate)) return null
  const d = new Date(`${launchDate}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return null
  d.setUTCMonth(d.getUTCMonth() + FREE_PERIOD_MONTHS)
  return d
}

/** True until 24 months after launch. Before a launch date is set, we are pre-launch → free. */
export function inFreePeriod(launchDate: string, now = new Date()): boolean {
  const end = freePeriodEnd(launchDate)
  return end === null || now < end
}

const free = inFreePeriod(config.publicLaunchDate)

export const flags = {
  ADS_ENABLED: !free && bool(import.meta.env.VITE_ADS_ENABLED),
  SUBSCRIPTIONS_ENABLED: !free && bool(import.meta.env.VITE_SUBSCRIPTIONS_ENABLED),
  PREMIUM_ENABLED: !free && bool(import.meta.env.VITE_PREMIUM_ENABLED),
} as const
