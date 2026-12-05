import type { DateFormat } from '#ui/types/types/hooks'
import type { PresenceStates } from '#ui/types/interfaces/hooks'
import type { UndoDirections } from '#ui/types/interfaces/hooks'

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

export const UNDO_HISTORY_LIMIT: number = 500

export const UNDO_MERGE_WINDOW_MS: number = 1000

export const UNDO_DIRECTIONS: UndoDirections = {
  UNDO: 'undo',
  REDO: 'redo',
}

export const NATIVE_UNDO_ATTRIBUTE: string = 'data-native-undo'

export const NATIVE_UNDO_SELECTOR: string = `[${NATIVE_UNDO_ATTRIBUTE}]`

export const UNDO_SCOPE_ATTRIBUTE: string = 'data-undo-scope'

export const UNDO_SCOPE_SELECTOR: string = `[${UNDO_SCOPE_ATTRIBUTE}]`

export const UNDO_TYPING_SELECTOR: string = 'input, textarea, select'

export const UNDO_LETTER_PATTERN: RegExp = /^[a-z]$/i

export const UNDO_ANY_LETTER_PATTERN: RegExp = /^\p{L}$/u

export const UNDO_LATIN_LETTER_PATTERN: RegExp = /^\p{Script=Latin}$/u

export const UNDO_KEY_CODE_LETTERS: Record<string, string> = {
  KeyZ: 'z',
  KeyY: 'y',
}

export const COPY_RESET_DELAY_MS: number = 2000
