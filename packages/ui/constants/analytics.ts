import { CHART_INK_SURFACES, FALLBACK_ACCENT } from '#ui/constants/lib'
import { deriveChartInk } from '#ui/lib/chart-ink'
import type { ChartInk } from '#ui/types/types/lib'
import { m } from '@repo/messages/paraglide/messages'
import { TIME_RANGES } from '@repo/api/constants/ranges'
import type { TimeRange } from '@repo/api/types/types/ranges'

export const ENTRANCE_MS: number = 600

export const GRID_DASH: string = '0'

export const SWATCH_CELLS: number = 8

export const RANKED_BAR_HEIGHT: number = 20

export const RANKED_GRID: string = 'sm:grid-cols-[minmax(0,6.5rem)_minmax(0,1fr)_auto]'

export const FILTER_SECTION_HEADING: string =
  'text-muted-foreground text-[11px] font-normal uppercase tracking-wide'

export const SERVER_INK: ChartInk = deriveChartInk(FALLBACK_ACCENT, CHART_INK_SURFACES.LIGHT)

export const DEFAULT_SERIES_LABEL = () => m['app.analyticsPage.conversations']()

export const COLUMN_CHART_DEFAULT_HEIGHT: number = 160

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

export const TIME_RANGE_DAY_ROW_CLASS: string =
  'text-muted-foreground flex items-center gap-2 text-caption'

export const TIME_RANGE_DAY_LABEL_CLASS: string = 'w-9 shrink-0'

export const TIME_RANGE_DAY_FIELD_CLASS: string = 'flex-1'

export const TIME_RANGE_DAY_FORMAT: string = 'd MMM'

export const TIME_RANGE_DAY_YEAR_FORMAT: string = 'd MMM yyyy'
