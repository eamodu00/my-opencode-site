import { useEffect } from 'react'

/** Keeps the document title in step with the current route. */
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title
  }, [title])
}
