import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '#ui/components/dropdown-menu'
import { FilterTriggerLabel } from '#ui/components/filter-trigger-label'
import type { FilterMenuProps } from '#ui/types/interfaces/ui'
import { CONTROL_TRIGGER_WIDTHS } from '#ui/constants/ui'
import { m } from '@repo/messages/paraglide/messages'
import { controlTriggerVariants } from '#ui/lib/control-trigger'

export function FilterMenu({
  label,
  text,
  icon,
  size,
  width = CONTROL_TRIGGER_WIDTHS.FIT,
  children,
}: FilterMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${text ?? m['app.filterTrigger.filters']()}, ${label}`}
        className={controlTriggerVariants({ size, width })}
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
