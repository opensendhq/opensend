import { DASHBOARD_SDK_ARRAY, DASHBOARD_SDK_NUMBERS } from '#api/constants/dashboard-sdk'
import type {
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
