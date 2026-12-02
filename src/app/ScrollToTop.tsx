import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Resets scroll when the route changes. Anchor links are left alone so a
 * `#section` deep link keeps working, and the browser's own scroll restoration
 * is not fought on back/forward navigation.
 */
export function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) return
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [pathname, hash])

  return null
}
