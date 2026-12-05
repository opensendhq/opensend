import type { PageScrollState } from '@repo/ui/types/interfaces/ui'
import { useEffect } from 'react'
import { useLocation } from 'react-router'

export function useDocsScroll() {
  const { pathname, hash, state } = useLocation()
  const kept = (state as PageScrollState | null)?.keepScroll === true

  useEffect(() => {
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
    if (target) target.scrollIntoView({ block: 'start' })
    else if (!kept) window.scrollTo({ top: 0 })
  }, [pathname, hash, kept])
}
