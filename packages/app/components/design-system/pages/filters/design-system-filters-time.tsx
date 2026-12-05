import { DesignSystemFiltersRow } from '@/components/design-system/pages/filters/design-system-filters-row'
import {
  DESIGN_SYSTEM_FILTERS_ALL_TIME,
  DESIGN_SYSTEM_FILTERS_BOOKING_STATES,
  DESIGN_SYSTEM_FILTERS_LOG_LIMIT,
  DESIGN_SYSTEM_FILTERS_MONTH,
  DESIGN_SYSTEM_FILTERS_WEEK,
} from '@/constants/design-system-filters'
import { TIME_RANGES } from '@repo/api/constants/ranges'
import type { TimePreset } from '@repo/api/types/types/ranges'
import { TimeRangeDays } from '@repo/ui/components/analytics/time-range-days'
import { TimeRangeFilter } from '@repo/ui/components/analytics/time-range-filter'
import { TimeRangeOptions } from '@repo/ui/components/analytics/time-range-options'
import {
  DropdownMenuCheckboxItem,
  DropdownMenuSeparator,
} from '@repo/ui/components/dropdown-menu'
import { FilterMenu } from '@repo/ui/components/filter-menu'
import { MenuSectionHeading } from '@repo/ui/components/menu-section-heading'
import { TIME_RANGE_LABELS } from '@repo/ui/constants/analytics'
import { toggled } from '@repo/ui/lib/list-sort'
import {
  customDaysOf,
  timeFilterOf,
  timeRangeSpanLabel,
  todayKey,
} from '@repo/ui/lib/time-range'
import type { TimeFilterValues } from '@repo/ui/types/interfaces/analytics'
import { useState } from 'react'

export function DesignSystemFiltersTime() {
  const [usage, setUsage] = useState(DESIGN_SYSTEM_FILTERS_MONTH)
  const [logs, setLogs] = useState(DESIGN_SYSTEM_FILTERS_WEEK)
  const [created, setCreated] = useState(DESIGN_SYSTEM_FILTERS_ALL_TIME)
  const [states, setStates] = useState<string[]>([])
  const [days, setDays] = useState(() =>
    customDaysOf(DESIGN_SYSTEM_FILTERS_WEEK, TIME_RANGES.WEEK),
  )
  const labels = TIME_RANGE_LABELS()

  const rangeLabel = (values: TimeFilterValues, fallback: TimePreset) =>
    values.range === TIME_RANGES.CUSTOM
      ? `${labels[values.range]}, ${timeRangeSpanLabel(timeFilterOf(values, fallback))}`
      : labels[values.range]

  return (
    <div className="divide-y">
      <DesignSystemFiltersRow
        tag="TimeRangeFilter"
        title="Usage"
        description={`${rangeLabel(usage, TIME_RANGES.MONTH)}.`}
      >
        <span data-demo="time-range" className="contents">
          <TimeRangeFilter
            label="Usage window"
            value={usage}
            onChange={setUsage}
            defaultRange={TIME_RANGES.MONTH}
          />
        </span>
      </DesignSystemFiltersRow>
      <DesignSystemFiltersRow
        tag="TimeRangeFilter limit"
        title="Logs"
        description={`${rangeLabel(logs, TIME_RANGES.WEEK)}. Options past the limit stay in the list, switched off.`}
      >
        <span data-demo="time-range-limit" className="contents">
          <TimeRangeFilter
            label="Log window"
            value={logs}
            onChange={setLogs}
            defaultRange={TIME_RANGES.WEEK}
            limit={DESIGN_SYSTEM_FILTERS_LOG_LIMIT}
          />
        </span>
      </DesignSystemFiltersRow>
      <DesignSystemFiltersRow
        tag="TimeRangeOptions"
        title="Bookings"
        description={`Created: ${rangeLabel(created, TIME_RANGES.ALL)}. The options sit under another section of one menu.`}
      >
        <span data-demo="time-range-options" className="contents">
          <FilterMenu label="Filters for bookings">
            <MenuSectionHeading
              selectAll={{
                allSelected: states.length === DESIGN_SYSTEM_FILTERS_BOOKING_STATES.length,
                onToggle: (select) =>
                  setStates(
                    select
                      ? DESIGN_SYSTEM_FILTERS_BOOKING_STATES.map((option) => option.value)
                      : [],
                  ),
              }}
            >
              Status
            </MenuSectionHeading>
            {DESIGN_SYSTEM_FILTERS_BOOKING_STATES.map((option) => (
              <DropdownMenuCheckboxItem
                key={option.value}
                checked={states.includes(option.value)}
                className="text-sm"
                onCheckedChange={(checked) => setStates(toggled(states, option.value, checked))}
                onSelect={(event) => event.preventDefault()}
              >
                {option.label}
              </DropdownMenuCheckboxItem>
            ))}
            <DropdownMenuSeparator />
            <TimeRangeOptions
              value={created}
              onChange={setCreated}
              defaultRange={TIME_RANGES.ALL}
              heading="Created"
              reset={null}
            />
          </FilterMenu>
        </span>
      </DesignSystemFiltersRow>
      <DesignSystemFiltersRow
        tag="TimeRangeDays"
        title="Custom days"
        description={`${days.from} to ${days.to}. The two rows a custom range adds, on their own.`}
      >
        <div data-demo="time-range-days" className="w-56">
          <TimeRangeDays
            from={days.from}
            to={days.to}
            max={todayKey()}
            onChange={(from, to) => setDays({ from, to })}
          />
        </div>
      </DesignSystemFiltersRow>
    </div>
  )
}
