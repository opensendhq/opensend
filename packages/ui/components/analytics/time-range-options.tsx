import { TIME_RANGE_LIST, TIME_RANGES } from '@repo/api/constants/ranges'
import { DropdownMenuRadioGroup, DropdownMenuRadioItem } from '#ui/components/dropdown-menu'
import { MenuSectionHeading } from '#ui/components/menu-section-heading'
import { TimeRangeDays } from '#ui/components/analytics/time-range-days'
import {
  TIME_RANGE_ITEM_CLASS,
  TIME_RANGE_LABELS,
  TIME_RANGE_NOTE_CLASS,
} from '#ui/constants/analytics'
import { customDaysOf, disabledPresets, earliestDay, todayKey } from '#ui/lib/time-range'
import type { TimeRangeOptionsProps } from '#ui/types/interfaces/analytics'
import { m } from '@repo/messages/paraglide/messages'

export function TimeRangeOptions({
  value,
  onChange,
  defaultRange,
  limit,
  reset,
  heading,
}: TimeRangeOptionsProps) {
  const labels = TIME_RANGE_LABELS()
  const blocked = disabledPresets(limit)
  const rangeReset =
    value.range === defaultRange
      ? undefined
      : {
          label: m['app.timeRange.reset'](),
          onClick: () => onChange({ range: defaultRange, from: '', to: '' }),
        }

  const pick = (next: string) => {
    const range = TIME_RANGE_LIST.find((entry) => entry === next)
    if (!range || range === value.range) return
    if (range !== TIME_RANGES.CUSTOM) {
      onChange({ range, from: '', to: '' })
      return
    }
    const days = customDaysOf(value, defaultRange, limit)
    onChange({ range, from: days.from, to: days.to })
  }

  return (
    <>
      <MenuSectionHeading sticky reset={reset === null ? undefined : (reset ?? rangeReset)}>
        {heading ?? m['app.timeRange.heading']()}
      </MenuSectionHeading>

      <DropdownMenuRadioGroup value={value.range} onValueChange={pick}>
        {TIME_RANGE_LIST.map((range) => (
          <DropdownMenuRadioItem
            key={range}
            value={range}
            disabled={range !== TIME_RANGES.CUSTOM && blocked.has(range)}
            onSelect={(event) => event.preventDefault()}
            className={TIME_RANGE_ITEM_CLASS}
          >
            {labels[range]}
          </DropdownMenuRadioItem>
        ))}
      </DropdownMenuRadioGroup>

      {value.range === TIME_RANGES.CUSTOM ? (
        <TimeRangeDays
          from={value.from}
          to={value.to}
          min={earliestDay(limit)}
          max={todayKey()}
          onChange={(from, to) => onChange({ range: TIME_RANGES.CUSTOM, from, to })}
        />
      ) : null}

      {limit?.note ? <p className={TIME_RANGE_NOTE_CLASS}>{limit.note}</p> : null}
    </>
  )
}
