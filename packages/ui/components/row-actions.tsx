import { RowDropdownMenu, RowDropdownTrigger } from '#ui/components/row-menu'
import { DropdownMenuContent } from '#ui/components/dropdown-menu'
import type { RowActionsProps } from '#ui/types/interfaces/ui'
import { ROW_ACTIONS_TRIGGER_REVEAL } from '#ui/constants/ui'
import { DotsThree } from '@phosphor-icons/react'
import { Button } from '#ui/components/button'
import { cn } from '#ui/lib/utils'

export function RowActions({
  label,
  children,
  open,
  onOpenChange,
  always,
  contentClassName,
}: RowActionsProps) {
  return (
    <RowDropdownMenu open={open} onOpenChange={onOpenChange}>
      <RowDropdownTrigger asChild>
        <Button
          type="button"
          variant="rowAction"
          size="iconCompact"
          aria-label={label}
          data-row-reveal={always ? undefined : ''}
          className={cn('shrink-0', !always && ROW_ACTIONS_TRIGGER_REVEAL)}
        >
          <DotsThree className="size-4" />
        </Button>
      </RowDropdownTrigger>
      <DropdownMenuContent align="end" className={cn('w-40', contentClassName)}>
        {children}
      </DropdownMenuContent>
    </RowDropdownMenu>
  )
}
