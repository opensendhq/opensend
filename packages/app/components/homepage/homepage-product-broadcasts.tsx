import { HomepageBroadcastCard } from '@/components/homepage/homepage-broadcast-card'
import { HomepageBroadcastCopies } from '@/components/homepage/homepage-broadcast-copies'
import { HOMEPAGE_BROADCAST_STEP_MS, HOMEPAGE_FIGURE_TITLE_CLASS } from '@/constants/homepage'
import { homepageBroadcastRun, homepageBroadcastSteps } from '@/lib/homepage-broadcast'
import { m } from '@repo/messages/paraglide/messages'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { useStillMotion } from '@repo/ui/hooks/use-still-motion'
import { useRef } from 'react'

export function HomepageProductBroadcasts() {
  const figure = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(figure)
  const still = useStillMotion()
  const steps = homepageBroadcastSteps()
  const turn = useCycle(steps, HOMEPAGE_BROADCAST_STEP_MS, alive)
  const run = homepageBroadcastRun(still ? steps - 1 : turn)

  return (
    <div ref={figure} className="grid min-w-0 items-start gap-x-6 gap-y-8 lg:grid-cols-2">
      <div className="grid min-w-0 gap-4">
        <h4 className={HOMEPAGE_FIGURE_TITLE_CLASS}>
          <span className="text-foreground">{m['homepage.broadcasts.sendLead']()}</span>{' '}
          {m['homepage.broadcasts.sendRest']()}
        </h4>
        <HomepageBroadcastCard run={run} />
      </div>
      <div className="grid min-w-0 gap-4">
        <h4 className={HOMEPAGE_FIGURE_TITLE_CLASS}>
          <span className="text-foreground">{m['homepage.broadcasts.copiesLead']()}</span>{' '}
          {m['homepage.broadcasts.copiesRest']()}
        </h4>
        <HomepageBroadcastCopies run={run} />
      </div>
    </div>
  )
}
