import { HomepageBroadcastCard } from '@/components/homepage/homepage-broadcast-card'
import { HomepageBroadcastCopies } from '@/components/homepage/homepage-broadcast-copies'
import { HOMEPAGE_BROADCAST_STEP_MS } from '@/constants/homepage'
import { homepageBroadcastRun, homepageBroadcastSteps } from '@/lib/homepage-broadcast'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { useStillMotion } from '@repo/ui/hooks/use-still-motion'
import { useRef } from 'react'

export function SiteBroadcastsRun() {
  const figure = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(figure)
  const still = useStillMotion()
  const steps = homepageBroadcastSteps()
  const turn = useCycle(steps, HOMEPAGE_BROADCAST_STEP_MS, alive)
  const run = homepageBroadcastRun(still ? steps - 1 : turn)

  return (
    <div ref={figure} className="grid min-w-0 gap-4">
      <HomepageBroadcastCard run={run} />
      <HomepageBroadcastCopies run={run} />
    </div>
  )
}
