import { Button } from '#ui/components/button'
import { EmptySlot } from '#ui/components/empty-slot'
import { EMPTY_SLOT_SIZES } from '#ui/constants/ui'
import type { AskHistoryProps } from '#ui/types/interfaces/ask'
import { ClockCounterClockwise, Trash } from '@phosphor-icons/react'

export function AskHistory({ entries, emptyLabel, onPick, forgetLabel, onForget }: AskHistoryProps) {
  if (entries.length === 0) {
    return (
      <EmptySlot size={EMPTY_SLOT_SIZES.MENU} icon={ClockCounterClockwise} title={emptyLabel ?? ''} />
    )
  }

  return (
    <ul className="flex flex-col gap-0.5">
      {entries.map((entry) => (
        <li key={entry.id} className="group/chat flex items-center gap-1">
          <Button
            type="button"
            variant="quiet"
            onClick={() => onPick(entry)}
            className="h-auto min-w-0 flex-1 justify-between gap-3 px-2 py-2 text-left font-normal"
          >
            <span className="text-foreground min-w-0 flex-1 truncate text-sm">{entry.title}</span>
            {entry.caption ? (
              <span className="text-muted-foreground shrink-0 text-xs">{entry.caption}</span>
            ) : null}
          </Button>
          {onForget && forgetLabel ? (
            <Button
              type="button"
              variant="quiet"
              size="tiny"
              aria-label={`${forgetLabel}: ${entry.title}`}
              onClick={() => onForget(entry)}
              className="shrink-0 opacity-0 focus-visible:opacity-100 group-hover/chat:opacity-100"
            >
              <Trash />
            </Button>
          ) : null}
        </li>
      ))}
    </ul>
  )
}
