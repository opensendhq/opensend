import type { DesignSystemFiltersChoice } from '@/types/interfaces/design-system-filters'
import { TIME_RANGES } from '@repo/api/constants/ranges'
import type { TimeFilterValues, TimeRangeLimit } from '@repo/ui/types/interfaces/analytics'
import type { FilterSelectItem } from '@repo/ui/types/types/ui'

export const DESIGN_SYSTEM_FILTERS_DIRECTIONS: DesignSystemFiltersChoice[] = [
  { value: 'all', label: 'Both directions' },
  { value: 'inbound', label: 'Inbound' },
  { value: 'outbound', label: 'Outbound' },
]

export const DESIGN_SYSTEM_FILTERS_DEFAULT_DIRECTION: string = 'all'

export const DESIGN_SYSTEM_FILTERS_OUTCOMES: DesignSystemFiltersChoice[] = [
  { value: 'delivered', label: 'Delivered' },
  { value: 'bounced', label: 'Bounced' },
  { value: 'held', label: 'Held for review' },
]

export const DESIGN_SYSTEM_FILTERS_ACTIVITIES: FilterSelectItem<string>[] = [
  { value: 'all', label: 'All activity' },
  { value: 'sends', label: 'Sends', description: 'Every message that left' },
  { value: 'opens', label: 'Opens', description: 'Counted with a tracking pixel' },
  { value: 'clicks', label: 'Clicks', description: 'Tracked links only' },
  { value: 'bounces', label: 'Bounces', description: 'Hard and soft' },
]

export const DESIGN_SYSTEM_FILTERS_DEFAULT_ACTIVITY: string = 'all'

export const DESIGN_SYSTEM_FILTERS_FILE_KINDS: DesignSystemFiltersChoice[] = [
  { value: 'image', label: 'Images' },
  { value: 'document', label: 'Documents' },
  { value: 'archive', label: 'Archives' },
]

export const DESIGN_SYSTEM_FILTERS_ICON_TRIGGER_CLASS: string = 'w-9 justify-center gap-0 px-0'

export const DESIGN_SYSTEM_FILTERS_MONTH: TimeFilterValues = {
  range: TIME_RANGES.MONTH,
  from: '',
  to: '',
}

export const DESIGN_SYSTEM_FILTERS_WEEK: TimeFilterValues = {
  range: TIME_RANGES.WEEK,
  from: '',
  to: '',
}

export const DESIGN_SYSTEM_FILTERS_ALL_TIME: TimeFilterValues = {
  range: TIME_RANGES.ALL,
  from: '',
  to: '',
}

export const DESIGN_SYSTEM_FILTERS_LOG_LIMIT: TimeRangeLimit = {
  days: 30,
  note: 'This plan keeps 30 days of logs.',
}

export const DESIGN_SYSTEM_FILTERS_BOOKING_STATES: DesignSystemFiltersChoice[] = [
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'no-show', label: 'No show' },
]
