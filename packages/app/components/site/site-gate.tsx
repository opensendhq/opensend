import { SITE_GATE_FAR_MARGIN, SITE_GATE_MARGIN, SITE_GATE_VIEW_CLASS } from '@/constants/site'
import { rememberSiteView, siteViewShown } from '@/lib/site-gate'
import type { SiteGateProps } from '@/types/interfaces/site'
import { m } from '@repo/messages/paraglide/messages'
import { Skeleton } from '@repo/ui/components/skeleton'
import { useHydrated } from '@repo/ui/hooks/use-hydrated'
import { cn } from '@repo/ui/lib/utils'
import { useInView } from 'motion/react'
import { Suspense, useDeferredValue, useEffect, useRef, useState } from 'react'

export function SiteGate({ prerendered = false, className, children }: SiteGateProps) {
  const slot = useRef<HTMLDivElement>(null)
  const hydrated = useHydrated()
  const [written] = useState(prerendered && !hydrated)
  const near = useInView(slot, {
    once: true,
    margin: prerendered && !written ? SITE_GATE_FAR_MARGIN : SITE_GATE_MARGIN,
  })
  const [known] = useState(() => siteViewShown(children))
  const open = useDeferredValue(near || known)
  const waiting = (
    <Skeleton
      role="status"
      aria-label={m['site.kit.loading']()}
      className={cn('rounded-surface size-full', className)}
    />
  )

  useEffect(() => {
    if (open) rememberSiteView(children)
  }, [open, children])

  const view = () => {
    if (!prerendered) return open ? children : waiting
    if (open || import.meta.env.SSR) {
      return (
        <div key="view" className={SITE_GATE_VIEW_CLASS}>
          {children}
        </div>
      )
    }
    return written ? (
      <div
        key="written"
        suppressHydrationWarning
        className={SITE_GATE_VIEW_CLASS}
        dangerouslySetInnerHTML={{ __html: '' }}
      />
    ) : (
      waiting
    )
  }

  return (
    <div ref={slot} className={cn('grid min-w-0 grid-cols-1', className)}>
      <Suspense fallback={waiting}>{view()}</Suspense>
    </div>
  )
}
