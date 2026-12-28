import type { DashboardOptionsMenuProps } from '@/types/interfaces/dashboard-thread'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu'
import { BulkBarOptions } from '@repo/ui/components/bulk-action-bar/bulk-bar-options'
import { BULK_ACTION_KINDS, SELECT_CARET_CLASS } from '@repo/ui/constants/ui'
import { CaretDown } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Hint } from '@repo/ui/components/hint'

export function DashboardOptionsMenu({
  id,
  label,
  value,
  icon,
  keys,
  options,
  open,
  onOpenChange,
  children,
}: DashboardOptionsMenuProps) {
  return (
    <DropdownMenu open={open} onOpenChange={onOpenChange}>
      <Hint label={label} keys={keys}>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            size="sm"
            variant="outline"
            aria-label={value ? m['dashboard.thread.menuValue']({ label, value }) : label}
            className="w-full justify-between font-normal"
            data-demo={`thread-${id}`}
          >
            <span className="flex min-w-0 items-center gap-2 truncate">{children}</span>
            <CaretDown aria-hidden className={SELECT_CARET_CLASS} />
          </Button>
        </DropdownMenuTrigger>
      </Hint>
      <DropdownMenuContent align="start" className="max-h-80 w-60 overflow-y-auto">
        <BulkBarOptions
          action={{ id, label, icon, kind: BULK_ACTION_KINDS.MENU, options }}
          runAction={async (_action, work) => work()}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
