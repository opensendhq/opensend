import { installActivityTracker, noteQueryChange } from '@/lib/activity-tracker'
import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'

export function useActivityTracker(): void {
  const { pathname, search } = useLocation()
  const lastPath = useRef<string | null>(null)
  const lastSearch = useRef<string | null>(null)

  useEffect(() => installActivityTracker(), [])

  useEffect(() => {
    const samePage = lastPath.current === pathname
    const before = lastSearch.current
    lastPath.current = pathname
    lastSearch.current = search
    if (samePage && before !== null && before !== search) noteQueryChange(before)
  }, [pathname, search])
}
