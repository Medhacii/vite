import { useEffect, useState } from 'react'
import { listPublications, subscribe, type LocalPublication } from './localStore'

/** Re-renders when local publications change, and every minute (scheduled → due). */
export function usePublications(): LocalPublication[] {
  const [list, setList] = useState(listPublications)
  useEffect(() => {
    const update = () => setList(listPublications())
    const unsub = subscribe(update)
    const timer = window.setInterval(update, 60_000)
    const onVisible = () => document.visibilityState === 'visible' && update()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      unsub()
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])
  return list
}
