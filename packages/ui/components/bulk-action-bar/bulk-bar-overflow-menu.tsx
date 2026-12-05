import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '#ui/components/dropdown-menu'
import { BULK_BAR_MENU_SURFACE } from '#ui/constants/ui'
import type { BulkBarOverflowMenuProps } from '#ui/types/interfaces/ui'
import { DotsThree } from '@phosphor-icons/react'
import { Button } from '#ui/components/button'
import { Hint } from '#ui/components/hint'
import { m } from '@repo/messages/paraglide/messages'
import { BulkBarOverflowAction } from '#ui/components/bulk-action-bar/bulk-bar-overflow-action'

export function BulkBarOverflowMenu({ bar }: BulkBarOverflowMenuProps) {
  return (
    <DropdownMenu>
      <Hint label={m['app.bulkActionBar.moreActions']()}>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="quiet"
            size="iconCompact"
            aria-label={m['app.bulkActionBar.moreActions']()}
            className="shrink-0"
            disabled={bar.isBusy}
          >
            <DotsThree />
          </Button>
        </DropdownMenuTrigger>
      </Hint>
      <DropdownMenuContent side="top" align="center" className={BULK_BAR_MENU_SURFACE}>
        {bar.overflow.map((action) => (
          <BulkBarOverflowAction key={action.id} action={action} bar={bar} />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
