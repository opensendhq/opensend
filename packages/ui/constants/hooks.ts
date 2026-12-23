import type { DateFormat } from '#ui/types/types/hooks'
import type { PresenceStates } from '#ui/types/interfaces/hooks'

export const PRESENCE_STATES: PresenceStates = {
  OPEN: 'open',
  CLOSED: 'closed',
  STILL: 'still',
}

export const PANEL_PRESENCE_MS: number = 200

export const SHORT_DATE: Record<DateFormat, string> = {
  dmy: 'dd/MM/yyyy',
  mdy: 'MM/dd/yyyy',
  ymd: 'yyyy-MM-dd',
}

export const LONG_DATE: Record<DateFormat, string> = {
  dmy: 'EEEE d MMMM yyyy',
  mdy: 'EEEE, MMMM d, yyyy',
  ymd: 'EEEE, yyyy-MM-dd',
}

export const DAY_MONTH: Record<DateFormat, string> = {
  dmy: 'd MMM',
  mdy: 'MMM d',
  ymd: 'MM-dd',
}

export const PROBE_TOKEN: string = 'var(--accent-solid)'

export const DARK_CLASS: string = 'dark'

export const MOBILE_BREAKPOINT: number = 768

export const MOBILE_QUERY: string = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`

export const DRAG_SCROLL_THRESHOLD_PX: number = 4

export const DRAG_SCROLL_IGNORE: string =
  'button, a, input, textarea, select, [role="switch"], [data-no-drag-scroll]'

export const SCRUB_PX_PER_STEP: number = 2

export const SCRUB_THRESHOLD_PX: number = 3

export const COPY_RESET_DELAY_MS: number = 2000

export const SETTLED_VIEW_MS: number = 1000
