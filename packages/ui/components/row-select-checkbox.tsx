import type { RowSelectCheckboxProps } from '#ui/types/interfaces/ui'
import { CHECKBOX_UNAVAILABLE } from '#ui/constants/ui'
import { Checkbox } from '#ui/components/checkbox'
import { Hint } from '#ui/components/hint'
import { cn } from '#ui/lib/utils'

export function RowSelectCheckbox({
  label,
  checked,
  unavailable = false,
  reason,
  onToggle,
  className,
}: RowSelectCheckboxProps) {
  return (
    <Hint label={unavailable ? reason : undefined}>
      <Checkbox
        checked={unavailable ? false : checked}
        aria-label={label}
        aria-disabled={unavailable || undefined}
        className={cn(CHECKBOX_UNAVAILABLE, className)}
        onClick={(event) => {
          event.preventDefault()
          if (!unavailable) onToggle({ range: event.shiftKey })
        }}
      />
    </Hint>
  )
}
