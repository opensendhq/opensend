import { CaretDown, FunnelSimple } from '@phosphor-icons/react'
import { SELECT_CARET_CLASS } from '#ui/constants/ui'
import type { FilterTriggerLabelProps } from '#ui/types/interfaces/ui'
import { m } from '@repo/messages/paraglide/messages'

export function FilterTriggerLabel({
  iconOnly,
  text,
  icon: Glyph = FunnelSimple,
}: FilterTriggerLabelProps) {
  return (
    <>
      <Glyph className="size-3.5 shrink-0" />
      {iconOnly ? null : (
        <span className="truncate">{text ?? m['app.filterTrigger.filters']()}</span>
      )}
      {iconOnly ? null : <CaretDown aria-hidden className={SELECT_CARET_CLASS} />}
    </>
  )
}
