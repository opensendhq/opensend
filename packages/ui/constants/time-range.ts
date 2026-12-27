import type { TimeRange } from '@repo/api/types/types/ranges'
import { TIME_RANGES } from '@repo/api/constants/ranges'
import { m } from '@repo/messages/paraglide/messages'

export const TIME_RANGE_LABELS = (): Record<TimeRange, string> => ({
  [TIME_RANGES.TODAY]: m['app.timeRange.today'](),
  [TIME_RANGES.WEEK]: m['app.timeRange.week'](),
  [TIME_RANGES.MONTH]: m['app.timeRange.month'](),
  [TIME_RANGES.YEAR]: m['app.timeRange.year'](),
  [TIME_RANGES.ALL]: m['app.timeRange.allTime'](),
  [TIME_RANGES.CUSTOM]: m['app.timeRange.custom'](),
})

export const TIME_RANGE_ITEM_CLASS: string = 'text-support data-disabled:opacity-50'

export const TIME_RANGE_NOTE_CLASS: string =
  'text-muted-foreground px-2 pb-1.5 pt-1 text-caption leading-snug'

export const TIME_RANGE_DAYS_CLASS: string = 'flex flex-col gap-1.5 px-2 pb-1.5 pt-1'

export const TIME_RANGE_DAYS_HOLD_CLASS: string = 'h-20'

export const TIME_RANGE_DAY_ROW_CLASS: string =
  'text-muted-foreground flex items-center gap-2 text-caption'

export const TIME_RANGE_DAY_LABEL_CLASS: string = 'w-9 shrink-0'

export const TIME_RANGE_DAY_FIELD_CLASS: string = 'flex-1'
