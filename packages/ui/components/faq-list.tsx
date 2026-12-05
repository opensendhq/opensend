import {
  FAQ_ANSWER_CLASS,
  FAQ_ANSWER_WIDE_CLASS,
  FAQ_GRID_CLASS,
  FAQ_LIST_CLASS,
  FAQ_PANEL_CLASS,
  FAQ_ROW_CLASS,
  FAQ_ROW_GRID_CLASS,
  FAQ_SIGN_CLASS,
  FAQ_STATES,
  FAQ_TRIGGER_CLASS,
} from '#ui/constants/ui'
import { Reveal } from '#ui/components/reveal'
import type { FaqListProps, FaqRowProps } from '#ui/types/interfaces/ui'
import { cn } from '#ui/lib/utils'
import { useId, useState } from 'react'

function FaqRow({ entry, twoColumn }: FaqRowProps) {
  const [open, setOpen] = useState(false)
  const panel = useId()
  const state = open ? FAQ_STATES.OPEN : FAQ_STATES.CLOSED

  return (
    <div data-state={state} className={cn('group', twoColumn ? FAQ_ROW_GRID_CLASS : FAQ_ROW_CLASS)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panel}
        onClick={() => setOpen(!open)}
        className={FAQ_TRIGGER_CLASS}
      >
        {entry.q}
        <span aria-hidden className={FAQ_SIGN_CLASS}>
          +
        </span>
      </button>
      <div id={panel} data-state={state} inert={!open} className={FAQ_PANEL_CLASS}>
        <div className="min-h-0 overflow-hidden">
          <p className={cn(FAQ_ANSWER_CLASS, !twoColumn && FAQ_ANSWER_WIDE_CLASS)}>{entry.a}</p>
        </div>
      </div>
    </div>
  )
}

export function FaqList({ items, twoColumn = false, className }: FaqListProps) {
  return (
    <Reveal data-cascade className={cn(twoColumn ? FAQ_GRID_CLASS : FAQ_LIST_CLASS, className)}>
      {items.map((entry) => (
        <FaqRow key={entry.q} entry={entry} twoColumn={twoColumn} />
      ))}
    </Reveal>
  )
}
