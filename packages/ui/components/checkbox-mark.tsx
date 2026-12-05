import { CHECKBOX_BOX, CHECKBOX_BOX_ON } from '#ui/constants/ui'
import type { CheckboxMarkProps } from '#ui/types/interfaces/ui'
import { Check, Minus } from '@phosphor-icons/react'
import { cn } from '#ui/lib/utils'

export function CheckboxMark({ checked, className }: CheckboxMarkProps) {
  const on = checked === true || checked === 'indeterminate'

  return (
    <span aria-hidden className={cn(CHECKBOX_BOX, checked === true && CHECKBOX_BOX_ON, className)}>
      {on ? (
        checked === 'indeterminate' ? (
          <Minus weight="bold" className="size-3" />
        ) : (
          <Check weight="bold" className="size-3" />
        )
      ) : null}
    </span>
  )
}
