import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '#ui/components/dropdown-menu'
import { FilterTriggerLabel } from '#ui/components/filter-trigger-label'
import type { FilterMenuProps } from '#ui/types/interfaces/ui'
import { filterTriggerClass } from '#ui/lib/filter-trigger-label'

export function FilterMenu({ label, text, icon, compact = false, children }: FilterMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={label}
        className={filterTriggerClass(compact ? 'h-8' : undefined)}
      >
        <FilterTriggerLabel text={text} icon={icon} />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="max-h-[min(70vh,var(--radix-dropdown-menu-content-available-height))] w-64 overflow-y-auto"
      >
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
