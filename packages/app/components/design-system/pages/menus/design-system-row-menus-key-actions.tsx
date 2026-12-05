import type { DesignSystemRowMenusKeyActionsProps } from '@/types/interfaces/design-system-row-menus'
import { PauseCircle, PlayCircle, Trash } from '@phosphor-icons/react'
import { DropdownMenuItem, DropdownMenuSeparator } from '@repo/ui/components/dropdown-menu'
import { RowActions } from '@repo/ui/components/row-actions'
import { DROPDOWN_MENU_ITEM_VARIANTS } from '@repo/ui/constants/ui'

export function DesignSystemRowMenusKeyActions({
  apiKey,
  always,
  onToggle,
  onRevoke,
}: DesignSystemRowMenusKeyActionsProps) {
  return (
    <span data-demo="row-actions" className="contents">
      <RowActions label={`Actions for ${apiKey.name}`} always={always}>
        <DropdownMenuItem className="text-sm" onSelect={() => onToggle(apiKey.id)}>
          {apiKey.paused ? (
            <PlayCircle className="size-3.5" />
          ) : (
            <PauseCircle className="size-3.5" />
          )}
          {apiKey.paused ? 'Resume' : 'Pause'}
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant={DROPDOWN_MENU_ITEM_VARIANTS.DESTRUCTIVE}
          className="text-sm"
          onSelect={() => onRevoke(apiKey.id)}
        >
          <Trash className="size-3.5" />
          Revoke
        </DropdownMenuItem>
      </RowActions>
    </span>
  )
}
