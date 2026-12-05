import { FILTER_CHIP_CLASS, FILTER_CHIP_REMOVE_CLASS } from '#ui/constants/ui'
import type { FilterChipProps } from '#ui/types/interfaces/ui'
import { X } from '@phosphor-icons/react'
import { Hint } from '#ui/components/hint'

export function FilterChip({ icon: Icon, label, value, removeLabel, onRemove }: FilterChipProps) {
  return (
    <span className={FILTER_CHIP_CLASS}>
      <Icon aria-hidden className="text-muted-foreground size-3.5 shrink-0" />
      <span className="text-muted-foreground shrink-0">{label}</span>
      <span className="text-foreground min-w-0 truncate font-medium" title={value}>
        {value}
      </span>
      <Hint label={removeLabel}>
        <button type="button" onClick={onRemove} aria-label={removeLabel} className={FILTER_CHIP_REMOVE_CLASS}>
          <X aria-hidden className="size-3" />
        </button>
      </Hint>
    </span>
  )
}
