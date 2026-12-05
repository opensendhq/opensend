import { DesignSystemExample } from '@/components/design-system/design-system-example'
import {
  DESIGN_SYSTEM_LISTS_EVENT_COUNT,
  DESIGN_SYSTEM_LISTS_EVENTS,
  DESIGN_SYSTEM_LISTS_LOAD_DELAY_MS,
  DESIGN_SYSTEM_LISTS_PAGE_SIZE,
} from '@/constants/design-system-lists'
import { ArrowCounterClockwise } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { LoadMoreRow } from '@repo/ui/components/load-more-row'
import { useEffect, useRef, useState } from 'react'

export function DesignSystemListsPaging() {
  const [paged, setPaged] = useState(DESIGN_SYSTEM_LISTS_PAGE_SIZE)
  const [busy, setBusy] = useState(false)
  const pageTimer = useRef(0)
  const feedTimer = useRef(0)

  useEffect(
    () => () => {
      window.clearTimeout(pageTimer.current)
      window.clearTimeout(feedTimer.current)
    },
    [],
  )

  const loadPage = () => {
    setBusy(true)
    pageTimer.current = window.setTimeout(() => {
      setPaged((count) =>
        Math.min(count + DESIGN_SYSTEM_LISTS_PAGE_SIZE, DESIGN_SYSTEM_LISTS_EVENT_COUNT),
      )
      setBusy(false)
    }, DESIGN_SYSTEM_LISTS_LOAD_DELAY_MS)
  }

  return (
    <DesignSystemExample
      title="Loading more"
      uses={['load-more-row']}
      note="<LoadMoreRow label busy>"
      bodyClassName="grid max-w-xl items-start gap-4 p-4"
    >
      <div className="bg-background overflow-hidden rounded-lg border">
        <div className="flex h-11 items-center justify-between gap-3 border-b px-4">
          <p className="text-sm font-medium">With a button</p>
          {paged >= DESIGN_SYSTEM_LISTS_EVENT_COUNT ? (
            <Button
              size="tiny"
              variant="quiet"
              onClick={() => setPaged(DESIGN_SYSTEM_LISTS_PAGE_SIZE)}
            >
              <ArrowCounterClockwise />
              Start over
            </Button>
          ) : null}
        </div>
        <ul className="divide-y">
          {DESIGN_SYSTEM_LISTS_EVENTS.slice(0, paged).map((event) => (
            <li key={event.id} className="flex items-center gap-3 px-4 py-2 text-support leading-5">
              <span className="font-mono">{event.kind}</span>
              <span className="text-muted-foreground min-w-0 flex-1 truncate text-right">
                {event.recipient}
              </span>
            </li>
          ))}
        </ul>
        {paged < DESIGN_SYSTEM_LISTS_EVENT_COUNT ? (
          <LoadMoreRow
            className="border-t px-4"
            label={`${paged} of ${DESIGN_SYSTEM_LISTS_EVENT_COUNT} events`}
            busy={busy}
            onLoadMore={loadPage}
          />
        ) : null}
      </div>
    </DesignSystemExample>
  )
}
