import { CaretDown, FunnelSimple } from '@phosphor-icons/react'
import { CONTROL_TRIGGER_ICON_CLASS, SELECT_CARET_CLASS } from '#ui/constants/ui'
import type { FilterTriggerLabelProps } from '#ui/types/interfaces/ui'
import { m } from '@repo/messages/paraglide/messages'

export function FilterTriggerLabel({
  iconOnly,
  text,
  icon: Glyph = FunnelSimple,
}: FilterTriggerLabelProps) {
  return (
    <>
      <Glyph className={CONTROL_TRIGGER_ICON_CLASS} />
      {iconOnly ? null : (
        <span className="truncate">{text ?? m['app.filterTrigger.filters']()}</span>
      )}
      {iconOnly ? null : <CaretDown aria-hidden className={SELECT_CARET_CLASS} />}
    </>
  )
}
