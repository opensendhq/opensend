import { FilterMenu } from '#ui/components/filter-menu'
import { TimeRangeOptions } from '#ui/components/analytics/time-range-options'
import type { TimeRangeFilterProps } from '#ui/types/interfaces/analytics'
import { CalendarBlank } from '@phosphor-icons/react'

export function TimeRangeFilter({ label, text, compact, ...options }: TimeRangeFilterProps) {
  return (
    <FilterMenu
      label={label}
      text={text}
      icon={text ? CalendarBlank : undefined}
      compact={compact}
    >
      <TimeRangeOptions {...options} />
    </FilterMenu>
  )
}
