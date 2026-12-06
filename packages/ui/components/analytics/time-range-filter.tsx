import { FilterMenu } from '#ui/components/filter-menu'
import { TimeRangeOptions } from '#ui/components/analytics/time-range-options'
import type { TimeRangeFilterProps } from '#ui/types/interfaces/analytics'
import { CONTROL_TRIGGER_WIDTHS } from '#ui/constants/ui'
import { CalendarBlank } from '@phosphor-icons/react'

export function TimeRangeFilter({
  label,
  text,
  size,
  width = CONTROL_TRIGGER_WIDTHS.FILTER,
  ...options
}: TimeRangeFilterProps) {
  return (
    <FilterMenu
      label={label}
      text={text}
      icon={text ? CalendarBlank : undefined}
      size={size}
      width={width}
    >
      <TimeRangeOptions {...options} />
    </FilterMenu>
  )
}
