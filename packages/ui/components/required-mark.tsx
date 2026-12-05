import { REQUIRED_MARK_CLASS } from '#ui/constants/ui'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '#ui/lib/utils'
import type { RequiredMarkProps } from '#ui/types/interfaces/ui'

export function RequiredMark({ className }: RequiredMarkProps) {
  const label = m['common.forms.required']()

  return (
    <span title={label} className={cn(REQUIRED_MARK_CLASS, className)}>
      <span aria-hidden="true">*</span>
      <span className="sr-only">{label}</span>
    </span>
  )
}
