import { useEffect, useState } from 'react'

/**
 * Tiny hash router (no dependency). Hash routing works identically on Capacitor,
 * GitHub Pages sub-paths and any static host without server rewrites.
 */
export function currentPath(): string {
  const raw = window.location.hash.replace(/^#/, '')
  const path = raw.split('?')[0] || '/'
  return path.startsWith('/') ? path : `/${path}`
}

export function navigate(path: string, replace = false): void {
  const target = `#${path}`
  if (replace) window.history.replaceState(null, '', target)
  else window.history.pushState(null, '', target)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}

export function usePath(): string {
  const [path, setPath] = useState(currentPath)
  useEffect(() => {
    const update = () => setPath(currentPath())
    window.addEventListener('hashchange', update)
    window.addEventListener('popstate', update)
    return () => {
      window.removeEventListener('hashchange', update)
      window.removeEventListener('popstate', update)
    }
  }, [])
  return path
}

export function Link(props: { to: string; className?: string; children: React.ReactNode; onClick?: () => void; 'aria-current'?: 'page' }) {
  const { to, children, onClick, ...rest } = props
  return (
    <a
      href={`#${to}`}
      {...rest}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
        e.preventDefault()
        onClick?.()
        navigate(to)
      }}
    >
      {children}
    </a>
  )
}
