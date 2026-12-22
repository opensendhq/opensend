import type { PageScrollState } from '@repo/ui/types/interfaces/ui'
import { useEffect } from 'react'
import { NavigationType, useLocation, useNavigationType } from 'react-router'

export function useDocsScroll() {
  const { pathname, hash, state } = useLocation()
  const kept = (state as PageScrollState | null)?.keepScroll === true
  const returned = useNavigationType() === NavigationType.Pop

  useEffect(() => {
    if (returned && window.scrollY > 0) return
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
    if (target) target.scrollIntoView({ block: 'start' })
    else if (!kept) window.scrollTo({ top: 0 })
  }, [pathname, hash, kept, returned])
}
