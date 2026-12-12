import { adminFilterKept, adminFilterShown } from '@/lib/admin-filter'
import type { AdminFilterMenuProps } from '@/types/interfaces/admin-data'
import { FunnelSimple } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import {
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
} from '@repo/ui/components/dropdown-menu'
import { FilterMenu } from '@repo/ui/components/filter-menu'
import { MenuSectionHeading } from '@repo/ui/components/menu-section-heading'
import { CONTROL_TRIGGER_SIZES } from '@repo/ui/constants/ui'
import { Fragment } from 'react'

export function AdminFilterMenu({ label, list, sections }: AdminFilterMenuProps) {
  const chosen = sections.filter((section) => list.filterOf(section.name)).length

  return (
    <FilterMenu
      label={label}
      text={chosen ? m['admin.filters.chosen']({ count: chosen }) : m['admin.filters.title']()}
      icon={FunnelSimple}
      size={CONTROL_TRIGGER_SIZES.MD}
    >
      {sections.map((section, index) => (
        <Fragment key={section.name}>
          {index > 0 ? <DropdownMenuSeparator /> : null}
          <MenuSectionHeading
            reset={
              list.filterOf(section.name)
                ? {
                    label: m['admin.filters.reset'](),
                    onClick: () => list.setFilter(section.name, ''),
                  }
                : undefined
            }
          >
            {section.title}
          </MenuSectionHeading>
          <DropdownMenuRadioGroup
            value={adminFilterShown(list.filterOf(section.name))}
            onValueChange={(value) => list.setFilter(section.name, adminFilterKept(value))}
          >
            {section.options.map((option) => (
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
        </Fragment>
      ))}
    </FilterMenu>
  )
}
