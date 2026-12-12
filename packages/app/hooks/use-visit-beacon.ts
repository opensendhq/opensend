import { nextViewId } from '@/lib/page-ids'
import { visitHintsOf, visitOf } from '@/lib/visit-beacon'
import { sendVisit } from '@repo/client/lib/visits'
import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'

export function useVisitBeacon(): void {
  const { pathname, search } = useLocation()
  const last = useRef<string | null>(null)

  useEffect(() => {
    if (last.current === pathname) return
    const previous = last.current
    last.current = pathname
    const viewId = nextViewId()
    void visitHintsOf().then((hints) =>
      sendVisit(visitOf(pathname, search, previous, viewId, hints)),
    )
  }, [pathname, search])
}
