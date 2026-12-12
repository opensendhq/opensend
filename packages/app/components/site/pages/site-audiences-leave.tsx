import { SiteUnsubscribePage } from '@/components/site/pages/site-unsubscribe-page'
import {
  SITE_AUDIENCES_LEAVE_MS,
  SITE_AUDIENCES_LEAVE_ORDER,
  SITE_AUDIENCES_LEAVE_STEPS,
} from '@/constants/site-audiences'
import { m } from '@repo/messages/paraglide/messages'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { useStillMotion } from '@repo/ui/hooks/use-still-motion'
import { useRef } from 'react'

export function SiteAudiencesLeave() {
  const figure = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(figure)
  const still = useStillMotion()
  const turn = useCycle(SITE_AUDIENCES_LEAVE_ORDER.length, SITE_AUDIENCES_LEAVE_MS, alive)
  const step =
    SITE_AUDIENCES_LEAVE_ORDER[still ? SITE_AUDIENCES_LEAVE_ORDER.length - 1 : turn] ??
    SITE_AUDIENCES_LEAVE_STEPS.ASK

  return (
    <div ref={figure} role="img" aria-label={m['site.audiences.leaveWindow']()}>
      <SiteUnsubscribePage step={step} steady />
    </div>
  )
}
