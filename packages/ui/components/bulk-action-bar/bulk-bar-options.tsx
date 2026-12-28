import {
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '#ui/components/dropdown-menu'
import type { BulkBarOptionsProps } from '#ui/types/interfaces/ui'
import { MenuSectionHeading } from '#ui/components/menu-section-heading'
import { MENU_SECTION_TONES } from '#ui/constants/ui'
import { m } from '@repo/messages/paraglide/messages'
import { BulkBarOptionBody } from '#ui/components/bulk-action-bar/bulk-bar-option-body'
import { Fragment } from 'react'

export function BulkBarOptions({ action, runAction }: BulkBarOptionsProps) {
  const options = action.options ?? []
  if (options.length === 0) {
    return (
      <DropdownMenuItem disabled>{action.emptyLabel ?? m['app.bulkActionBar.nothingToChoose']()}</DropdownMenuItem>
    )
  }
  return (
    <>
      {options.map((option) => (
        <Fragment key={option.id}>
          {option.heading ? (
            <>
              <DropdownMenuSeparator />
              <MenuSectionHeading tone={MENU_SECTION_TONES.GROUP}>{option.heading}</MenuSectionHeading>
            </>
          ) : null}
          {option.checked === undefined ? (
            <DropdownMenuItem
              disabled={option.disabled}
              onSelect={() => void runAction(action, option.onSelect)}
            >
              <BulkBarOptionBody option={option} />
            </DropdownMenuItem>
          ) : (
            <DropdownMenuCheckboxItem
              checked={option.checked}
              disabled={option.disabled}
              onSelect={() => void runAction(action, option.onSelect)}
              className="gap-2"
            >
              <BulkBarOptionBody option={option} />
            </DropdownMenuCheckboxItem>
          )}
        </Fragment>
      ))}
    </>
  )
}
