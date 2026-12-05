import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '#ui/components/dropdown-menu'
import { FilterTriggerLabel } from '#ui/components/filter-trigger-label'
import { MenuSectionHeading } from '#ui/components/menu-section-heading'
import type { FilterSelectProps } from '#ui/types/types/ui'
import { m } from '@repo/messages/paraglide/messages'
import { filterTriggerClass } from '#ui/lib/filter-trigger-label'

export function FilterSelect<T extends string>({
  items,
  value,
  defaultValue,
  onValueChange,
  heading,
  'aria-label': ariaLabel,
  className,
}: FilterSelectProps<T>) {
  const selected = items.find((item) => item.value === value)
  const active = defaultValue !== undefined && value !== defaultValue ? 1 : 0

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${ariaLabel}: ${selected?.label ?? heading}`}
        className={filterTriggerClass(className)}
      >
        <FilterTriggerLabel />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="z-99999 max-h-(--radix-dropdown-menu-content-available-height) w-64 overflow-y-auto"
      >
        <MenuSectionHeading
          reset={
            active > 0 && defaultValue !== undefined
              ? { label: m['app.filterSelect.reset'](), onClick: () => onValueChange(defaultValue) }
              : undefined
          }
        >
          {heading}
        </MenuSectionHeading>

        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(next) => {
            if (next !== value) onValueChange(next as T)
          }}
        >
          {items.map((item) => (
            <DropdownMenuRadioItem
              key={item.value}
              value={item.value}
              textValue={item.label}
              className="text-support"
              onSelect={(event) => event.preventDefault()}
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-left">{item.label}</span>
                {item.description && (
                  <span className="text-muted-foreground block truncate text-[11px]">
                    {item.description}
                  </span>
                )}
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
