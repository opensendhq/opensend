import { LIST_PAGE_NUMBER } from '@/constants/list-params'
import type { ListTimeNames } from '@/types/interfaces/list-params'
import { DAY_KEY_PATTERN, TIME_RANGES } from '@repo/api/constants/ranges'
import type { TimePreset } from '@repo/api/types/types/ranges'
import { DEFAULT_PAGE_SIZE, PAGE_SIZES } from '@repo/ui/constants/lib'
import type { TimeFilterValues } from '@repo/ui/types/interfaces/analytics'
import type { PageSize } from '@repo/ui/types/types/lib'

export const listPageOf = (given: string | null, offsetMax: number): number => {
  if (!given || !LIST_PAGE_NUMBER.test(given)) return 1
  const page = Number(given)
  return page >= 1 && (page - 1) * DEFAULT_PAGE_SIZE <= offsetMax ? page : 1
}

export const listPageSizeOf = (given: string | null): PageSize =>
  PAGE_SIZES.find((size) => String(size) === given) ?? DEFAULT_PAGE_SIZE

export const listTimeOf = (
  params: URLSearchParams,
  names: ListTimeNames,
  presets: TimePreset[],
  fallback: TimeFilterValues,
): TimeFilterValues => {
  const given = params.get(names.RANGE) ?? ''
  if (given === TIME_RANGES.CUSTOM) {
    const from = params.get(names.FROM) ?? ''
    const to = params.get(names.TO) ?? ''
    const whole = DAY_KEY_PATTERN.test(from) && DAY_KEY_PATTERN.test(to) && from <= to
    return whole ? { range: TIME_RANGES.CUSTOM, from, to } : fallback
  }
  const preset = presets.find((entry) => entry === given)
  return preset ? { range: preset, from: '', to: '' } : fallback
}

export const listTimeChange = (
  next: TimeFilterValues,
  fallback: TimeFilterValues,
  names: ListTimeNames,
): Record<string, string> => {
  const custom = next.range === TIME_RANGES.CUSTOM
  return {
    [names.RANGE]: next.range === fallback.range ? '' : next.range,
    [names.FROM]: custom ? next.from : '',
    [names.TO]: custom ? next.to : '',
  }
}

export const listChoiceOf = (
  given: string | null,
  allowed: readonly string[] | undefined,
  fallback: string,
): string => {
  if (given === null || given === '') return fallback
  if (allowed && !allowed.includes(given)) return fallback
  return given
}
