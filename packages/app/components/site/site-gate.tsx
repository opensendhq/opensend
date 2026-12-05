import { SITE_GATE_MARGIN } from '@/constants/site'
import type { SiteGateProps } from '@/types/interfaces/site'
import { m } from '@repo/messages/paraglide/messages'
import { Skeleton } from '@repo/ui/components/skeleton'
import { cn } from '@repo/ui/lib/utils'
import { useInView } from 'motion/react'
import { Suspense, useRef } from 'react'

export function SiteGate({ className, children }: SiteGateProps) {
  const slot = useRef<HTMLDivElement>(null)
  const near = useInView(slot, { once: true, margin: SITE_GATE_MARGIN })
  const waiting = (
    <Skeleton aria-label={m['site.kit.loading']()} className={cn('rounded-surface size-full', className)} />
  )

  return (
    <div ref={slot} className={cn('grid min-w-0', className)}>
      {near ? <Suspense fallback={waiting}>{children}</Suspense> : waiting}
    </div>
  )
}
