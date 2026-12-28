import type { DashboardThreadStepsProps } from '@/types/interfaces/dashboard-thread'
import {
  DASHBOARD_THREAD_NEXT_KEY,
  DASHBOARD_THREAD_PREVIOUS_KEY,
} from '@/constants/dashboard-threads'
import { useDashboardThreadKeys } from '@/hooks/use-dashboard-thread-keys'
import { CaretDown, CaretUp } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { threadPath } from '@/lib/dashboard-threads'
import { Hint } from '@repo/ui/components/hint'
import { useNavigate } from 'react-router'

export function DashboardThreadSteps({ id, trail, paused }: DashboardThreadStepsProps) {
  const navigate = useNavigate()
  const ids = trail?.ids ?? []
  const place = ids.indexOf(id)
  const previous = place > 0 ? ids[place - 1] : undefined
  const next = place < 0 ? undefined : ids[place + 1]
  const go = (target: string | undefined) => () => {
    if (target) void navigate(threadPath(target), { state: trail, viewTransition: true })
  }

  useDashboardThreadKeys(
    {
      [DASHBOARD_THREAD_PREVIOUS_KEY]: go(previous),
      [DASHBOARD_THREAD_NEXT_KEY]: go(next),
    },
    paused,
  )

  if (place < 0 || ids.length < 2) return null

  return (
    <>
      <Hint label={m['dashboard.thread.previous']()} keys={DASHBOARD_THREAD_PREVIOUS_KEY}>
        <Button
          type="button"
          size="iconSmall"
          variant="outline"
          aria-label={m['dashboard.thread.previous']()}
          disabled={!previous}
          onClick={go(previous)}
        >
          <CaretUp />
        </Button>
      </Hint>
      <Hint label={m['dashboard.thread.next']()} keys={DASHBOARD_THREAD_NEXT_KEY}>
        <Button
          type="button"
          size="iconSmall"
          variant="outline"
          aria-label={m['dashboard.thread.next']()}
          disabled={!next}
          onClick={go(next)}
        >
          <CaretDown />
        </Button>
      </Hint>
    </>
  )
}
