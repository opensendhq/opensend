import {
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '#ui/components/dropdown-menu'
import {
  BULK_ACTION_KINDS,
  BULK_BAR_MENU_SURFACE,
  DROPDOWN_MENU_ITEM_VARIANTS,
} from '#ui/constants/ui'
import type { BulkBarOverflowActionProps } from '#ui/types/interfaces/ui'
import { BulkBarOptions } from '#ui/components/bulk-action-bar/bulk-bar-options'

export function BulkBarOverflowAction({ action, bar }: BulkBarOverflowActionProps) {
  if (action.kind === BULK_ACTION_KINDS.MENU) {
    return (
      <DropdownMenuSub>
        <DropdownMenuSubTrigger disabled={bar.isBusy || action.disabled}>
          <action.icon />
          <span className="min-w-0 flex-1 truncate">{action.label}</span>
          {action.keys ? <DropdownMenuShortcut keys={action.keys} /> : null}
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className={BULK_BAR_MENU_SURFACE}>
          <BulkBarOptions action={action} runAction={bar.runAction} />
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    )
  }

  return (
    <DropdownMenuItem
      disabled={bar.isBusy || action.disabled}
      variant={
        action.kind === BULK_ACTION_KINDS.DESTRUCTIVE
          ? DROPDOWN_MENU_ITEM_VARIANTS.DESTRUCTIVE
          : DROPDOWN_MENU_ITEM_VARIANTS.DEFAULT
      }
      onSelect={() => bar.startAction(action)}
    >
      <action.icon />
      <span className="truncate">{action.label}</span>
      {action.keys ? <DropdownMenuShortcut keys={action.keys} /> : null}
    </DropdownMenuItem>
  )
}
