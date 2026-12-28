import { DASHBOARD_SDK_ARRAY, DASHBOARD_SDK_NUMBERS } from '#api/constants/dashboard-sdk'
import type {
  DashboardPageText,
  DashboardSurfaceBounds,
  DashboardSurfaceParts,
  DashboardSurfaceTextRules,
} from '#api/types/interfaces/dashboard-surfaces'
import type { DashboardSurfaceBound } from '#api/types/types/dashboard-surfaces'

export const DASHBOARD_SURFACE_PARTS: DashboardSurfaceParts = {
  SDK: 'sdk',
  CLI: 'cli',
}

export const DASHBOARD_SURFACE_STATE_FOLDER: string = '../../web'

export const DASHBOARD_SURFACE_STATE_SCRIPT: string = '../../packages/app/scripts/release-state.ts'

export const DASHBOARD_SURFACE_STATE_COMMAND: string[] = ['bun', DASHBOARD_SURFACE_STATE_SCRIPT]

export const DASHBOARD_SURFACE_BOUNDS: DashboardSurfaceBounds = {
  MIN_LENGTH: 'minLength',
  MAX_LENGTH: 'maxLength',
  MINIMUM: 'minimum',
  MAXIMUM: 'maximum',
  EXCLUSIVE_MINIMUM: 'exclusiveMinimum',
  EXCLUSIVE_MAXIMUM: 'exclusiveMaximum',
  MIN_ITEMS: 'minItems',
  MAX_ITEMS: 'maxItems',
}

export const DASHBOARD_SURFACE_CEILINGS: DashboardSurfaceBound[] = [
  DASHBOARD_SURFACE_BOUNDS.MAX_LENGTH,
  DASHBOARD_SURFACE_BOUNDS.MAXIMUM,
  DASHBOARD_SURFACE_BOUNDS.EXCLUSIVE_MAXIMUM,
  DASHBOARD_SURFACE_BOUNDS.MAX_ITEMS,
]

export const DASHBOARD_SURFACE_TEXT_RULES: DashboardSurfaceTextRules = {
  PATTERN: 'pattern',
  FORMAT: 'format',
}

export const DASHBOARD_SURFACE_STRING: string = 'string'

export const DASHBOARD_SURFACE_INTEGER: string = 'integer'

export const DASHBOARD_SURFACE_TEXT_TYPES: string[] = [DASHBOARD_SURFACE_STRING]

export const DASHBOARD_SURFACE_LIST_TYPES: string[] = [DASHBOARD_SDK_ARRAY]

export const DASHBOARD_SURFACE_BOUND_TYPES: Record<DashboardSurfaceBound, readonly string[]> = {
  [DASHBOARD_SURFACE_BOUNDS.MIN_LENGTH]: DASHBOARD_SURFACE_TEXT_TYPES,
  [DASHBOARD_SURFACE_BOUNDS.MAX_LENGTH]: DASHBOARD_SURFACE_TEXT_TYPES,
  [DASHBOARD_SURFACE_BOUNDS.MINIMUM]: DASHBOARD_SDK_NUMBERS,
  [DASHBOARD_SURFACE_BOUNDS.MAXIMUM]: DASHBOARD_SDK_NUMBERS,
  [DASHBOARD_SURFACE_BOUNDS.EXCLUSIVE_MINIMUM]: DASHBOARD_SDK_NUMBERS,
  [DASHBOARD_SURFACE_BOUNDS.EXCLUSIVE_MAXIMUM]: DASHBOARD_SDK_NUMBERS,
  [DASHBOARD_SURFACE_BOUNDS.MIN_ITEMS]: DASHBOARD_SURFACE_LIST_TYPES,
  [DASHBOARD_SURFACE_BOUNDS.MAX_ITEMS]: DASHBOARD_SURFACE_LIST_TYPES,
}

export const DASHBOARD_SURFACE_STEP: string = '.'

export const DASHBOARD_SURFACE_ITEMS_MARK: string = '[]'

export const DASHBOARD_SURFACE_KEYS_MARK: string = '{key}'

export const DASHBOARD_SURFACE_VALUES_MARK: string = '{value}'

export const DASHBOARD_SURFACE_MARKS_END: RegExp = /(\[\]|\{key\}|\{value\})+$/

export const DASHBOARD_SURFACE_VERSION_STEP: string = '.'

export const DASHBOARD_SURFACE_VERSION_RADIX: number = 10

export const DASHBOARD_TOOL_FILES: string =
  'Each is shaped like one of the `attachments` of `emails_send`.'

export const DASHBOARD_TOOL_EMAILS: string =
  'Each is shaped like the input of `emails_send`, without `attachments` and `scheduledAt`.'

export const DASHBOARD_PAGE_TEXT: DashboardPageText = {
  Q: 'Text to search for. Only items that contain it are returned.',
  LIMIT: 'How many items to return, from 1 to 100. Without it you get 25.',
  OFFSET: 'How many items to skip. Use it with `limit` to read the next page.',
  AFTER:
    'The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile.',
  BEFORE:
    'The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both.',
  RANGE:
    'The period to look at, up to now: `today` is this hour and the 23 before it, and `week`, `month` and `year` are the last 7, 30 and 365 days in UTC, counting today. `custom` runs from `from` to `to`, and `all` or no value has no limit in time.',
  FROM: 'The first day of a `custom` period, as a date such as `2026-11-01`.',
  TO: 'The last day of a `custom` period, as a date such as `2026-11-30`.',
}

export const DASHBOARD_TOOL_SHORT_TEXT: Record<string, string> = {
  [DASHBOARD_PAGE_TEXT.Q]: 'Only items that contain this text.',
  [DASHBOARD_PAGE_TEXT.LIMIT]: 'How many, from 1 to 100.',
  [DASHBOARD_PAGE_TEXT.OFFSET]: 'How many to skip.',
  [DASHBOARD_PAGE_TEXT.AFTER]: 'The id of the last item you have, to read on after it.',
  [DASHBOARD_PAGE_TEXT.BEFORE]: 'The id of the first item you have, to read what comes before it.',
  [DASHBOARD_PAGE_TEXT.RANGE]: 'The period up to now, in UTC. `custom` runs from `from` to `to`.',
  [DASHBOARD_PAGE_TEXT.FROM]: 'First day of `custom`, such as `2026-11-01`.',
  [DASHBOARD_PAGE_TEXT.TO]: 'Last day of `custom`.',
}

export const DASHBOARD_TOOL_ID_FIELDS: RegExp = /^(?:id|after|before)$|Id$/
