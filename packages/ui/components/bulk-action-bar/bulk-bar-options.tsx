import { DropdownMenuCheckboxItem, DropdownMenuItem } from '#ui/components/dropdown-menu'
import type { BulkBarOptionsProps } from '#ui/types/interfaces/ui'
import { m } from '@repo/messages/paraglide/messages'
import { BulkBarOptionBody } from '#ui/components/bulk-action-bar/bulk-bar-option-body'

export function BulkBarOptions({ action, runAction }: BulkBarOptionsProps) {
  const options = action.options ?? []
  if (options.length === 0) {
    return (
      <DropdownMenuItem disabled>{action.emptyLabel ?? m['app.bulkActionBar.nothingToChoose']()}</DropdownMenuItem>
    )
  }
  return (
    <>
      {options.map((option) =>
        option.checked === undefined ? (
          <DropdownMenuItem
            key={option.id}
            disabled={option.disabled}
            onSelect={() => void runAction(action, option.onSelect)}
          >
            <BulkBarOptionBody option={option} />
          </DropdownMenuItem>
        ) : (
          <DropdownMenuCheckboxItem
            key={option.id}
            checked={option.checked}
            disabled={option.disabled}
            onSelect={() => void runAction(action, option.onSelect)}
            className="gap-2"
          >
            <BulkBarOptionBody option={option} />
          </DropdownMenuCheckboxItem>
        ),
      )}
    </>
  )
}
