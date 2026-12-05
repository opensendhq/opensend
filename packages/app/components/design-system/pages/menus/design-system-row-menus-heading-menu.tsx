import {
  DESIGN_SYSTEM_ROW_MENUS_ADDRESSES,
  DESIGN_SYSTEM_ROW_MENUS_DEFAULT_SORT,
  DESIGN_SYSTEM_ROW_MENUS_DEFAULT_STATUSES,
  DESIGN_SYSTEM_ROW_MENUS_SORTS,
  DESIGN_SYSTEM_ROW_MENUS_STATUSES,
} from '@/constants/design-system-row-menus'
import { CaretDown } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu'
import { MenuSectionHeading } from '@repo/ui/components/menu-section-heading'
import { useState } from 'react'

export function DesignSystemRowMenusHeadingMenu() {
  const [sort, setSort] = useState(DESIGN_SYSTEM_ROW_MENUS_DEFAULT_SORT)
  const [statuses, setStatuses] = useState(DESIGN_SYSTEM_ROW_MENUS_DEFAULT_STATUSES)
  const sorted = sort !== DESIGN_SYSTEM_ROW_MENUS_DEFAULT_SORT

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" data-demo="section-heading">
          Sort and filter
          <CaretDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="max-h-80 w-64 overflow-y-auto">
        <MenuSectionHeading
          sticky
          reset={
            sorted
              ? { label: 'Reset', onClick: () => setSort(DESIGN_SYSTEM_ROW_MENUS_DEFAULT_SORT) }
              : undefined
          }
        >
          Sort
        </MenuSectionHeading>
        <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
          {DESIGN_SYSTEM_ROW_MENUS_SORTS.map((option) => (
            <DropdownMenuRadioItem
              key={option.value}
              value={option.value}
              className="text-sm"
              onSelect={(event) => event.preventDefault()}
            >
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <MenuSectionHeading
          selectAll={{
            allSelected: statuses.length === DESIGN_SYSTEM_ROW_MENUS_STATUSES.length,
            onToggle: (select) =>
              setStatuses(
                select ? DESIGN_SYSTEM_ROW_MENUS_STATUSES.map((status) => status.value) : [],
              ),
          }}
        >
          Status
        </MenuSectionHeading>
        {DESIGN_SYSTEM_ROW_MENUS_STATUSES.map((status) => (
          <DropdownMenuCheckboxItem
            key={status.value}
            checked={statuses.includes(status.value)}
            className="text-sm"
            onCheckedChange={(checked) =>
              setStatuses(
                checked
                  ? [...statuses, status.value]
                  : statuses.filter((value) => value !== status.value),
              )
            }
            onSelect={(event) => event.preventDefault()}
          >
            {status.label}
          </DropdownMenuCheckboxItem>
        ))}
        <DropdownMenuSeparator />
        <MenuSectionHeading tone="group">Addresses</MenuSectionHeading>
        {DESIGN_SYSTEM_ROW_MENUS_ADDRESSES.map((address) => (
          <DropdownMenuItem key={address} className="text-sm">
            {address}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
