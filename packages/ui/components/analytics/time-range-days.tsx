import {
  TIME_RANGE_DAY_FIELD_CLASS,
  TIME_RANGE_DAY_LABEL_CLASS,
  TIME_RANGE_DAY_ROW_CLASS,
  TIME_RANGE_DAYS_CLASS,
} from '#ui/constants/time-range'
import type { TimeRangeDaysProps } from '#ui/types/interfaces/analytics'
import { DateField } from '#ui/components/date-time-fields'
import { m } from '@repo/messages/paraglide/messages'
import { useId } from 'react'

export function TimeRangeDays({ from, to, min, max, onChange }: TimeRangeDaysProps) {
  const fromId = useId()
  const toId = useId()

  return (
    <div className={TIME_RANGE_DAYS_CLASS}>
      <div className={TIME_RANGE_DAY_ROW_CLASS}>
        <label htmlFor={fromId} className={TIME_RANGE_DAY_LABEL_CLASS}>
          {m['app.timeRange.from']()}
        </label>
        <DateField
          id={fromId}
          value={from}
          min={min}
          max={max}
          onChange={(next) => onChange(next, to && to < next ? next : to)}
          placeholder={m['app.timeRange.start']()}
          compact
          className={TIME_RANGE_DAY_FIELD_CLASS}
        />
      </div>
      <div className={TIME_RANGE_DAY_ROW_CLASS}>
        <label htmlFor={toId} className={TIME_RANGE_DAY_LABEL_CLASS}>
          {m['app.timeRange.to']()}
        </label>
        <DateField
          id={toId}
          value={to}
          min={from || min}
          max={max}
          onChange={(next) => onChange(from && from > next ? next : from, next)}
          placeholder={m['app.timeRange.end']()}
          compact
          className={TIME_RANGE_DAY_FIELD_CLASS}
        />
      </div>
    </div>
  )
}
