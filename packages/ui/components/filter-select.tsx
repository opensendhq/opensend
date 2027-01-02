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
import { EDGE_MENU_CHOICE_CLASS, EDGE_MENU_CLASS } from '#ui/constants/tones'
import { CONTROL_TRIGGER_WIDTHS, MENU_SECTION_TONES } from '#ui/constants/ui'
import { controlTriggerVariants } from '#ui/lib/control-trigger'
import { cn } from '#ui/lib/utils'

export function FilterSelect<T extends string>({
  items,
  value,
  defaultValue,
  onValueChange,
  heading,
  'aria-label': ariaLabel,
  edge = false,
  className,
}: FilterSelectProps<T>) {
  const selected = items.find((item) => item.value === value)
  const active = defaultValue !== undefined && value !== defaultValue ? 1 : 0

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${m['app.filterTrigger.filters']()}, ${ariaLabel}: ${selected?.label ?? heading}`}
        className={cn(controlTriggerVariants({ width: CONTROL_TRIGGER_WIDTHS.FIT }), className)}
      >
        <FilterTriggerLabel />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className={cn(
          edge ? EDGE_MENU_CLASS : null,
          'z-99999 max-h-(--radix-dropdown-menu-content-available-height) w-64 overflow-y-auto',
        )}
      >
        <MenuSectionHeading
          edge={edge}
          tone={edge ? MENU_SECTION_TONES.STAMP : MENU_SECTION_TONES.FILTER}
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
              className={cn('text-support', edge ? EDGE_MENU_CHOICE_CLASS : null)}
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
