import {
  ADMIN_PERIOD_DEFAULT,
  ADMIN_SPAN_CHOICES,
  ADMIN_SPAN_DEFAULT,
  ADMIN_TIME_NAMES,
} from '@/constants/admin-data'
import type { AdminQuery } from '@/types/types/admin-data'
import { ADMIN_OFFSET_MAX, ADMIN_QUERY } from '@repo/api/constants/admin-contract'
import { ADMIN_TIME_PRESETS } from '@repo/api/constants/admin-ranges'
import { TIME_RANGES } from '@repo/api/constants/ranges'
import type { TimePreset } from '@repo/api/types/types/ranges'
import {
  listPageOf,
  listPageSizeOf,
  listTimeChange,
  listTimeOf,
} from '@repo/app/lib/list-params'
import type { TimeFilterValues } from '@repo/ui/types/interfaces/analytics'
import type { PageSize } from '@repo/ui/types/types/lib'

export const adminPageOf = (given: string | null): number => listPageOf(given, ADMIN_OFFSET_MAX)

export const adminPageSizeOf = (given: string | null): PageSize => listPageSizeOf(given)

export const adminTimeOf = (
  params: URLSearchParams,
  presets: TimePreset[],
  fallback: TimeFilterValues,
): TimeFilterValues => listTimeOf(params, ADMIN_TIME_NAMES, presets, fallback)

export const adminPeriodOf = (params: URLSearchParams): TimeFilterValues =>
  adminTimeOf(params, ADMIN_TIME_PRESETS, ADMIN_PERIOD_DEFAULT)

export const adminSpanOf = (params: URLSearchParams): TimeFilterValues =>
  adminTimeOf(params, ADMIN_SPAN_CHOICES, ADMIN_SPAN_DEFAULT)

export const adminTimeQuery = (time: TimeFilterValues): AdminQuery =>
  time.range === TIME_RANGES.ALL
    ? {}
    : {
        [ADMIN_QUERY.RANGE]: time.range,
        [ADMIN_QUERY.FROM]: time.range === TIME_RANGES.CUSTOM ? time.from : undefined,
        [ADMIN_QUERY.TO]: time.range === TIME_RANGES.CUSTOM ? time.to : undefined,
      }

export const adminTimeChange = (
  next: TimeFilterValues,
  fallback: TimeFilterValues,
): Record<string, string> => listTimeChange(next, fallback, ADMIN_TIME_NAMES)

export const adminChoiceOf = <Value extends string>(
  given: string | null,
  allowed: readonly Value[],
  fallback: Value,
): Value => allowed.find((value) => value === given) ?? fallback
