import {
  ADMIN_CENTS_PER_UNIT,
  ADMIN_DAY_FORMAT,
  ADMIN_DAY_START,
  ADMIN_LIST_JOIN,
  ADMIN_MOMENT_FORMAT,
  ADMIN_MONEY_FORMAT,
  ADMIN_RATIO_FORMAT,
  ADMIN_REGION_TYPE,
  ADMIN_SHARE_FORMAT,
  ADMIN_TICK_FORMAT,
  ADMIN_TOOLTIP_FORMAT,
} from '@/constants/admin-data'
import { ADMIN_UNKNOWN_LOOK } from '@/constants/admin-labels'
import type { AdminDayValue, AdminLook } from '@/types/interfaces/admin-data'
import type { AdminLabels } from '@/types/types/admin-data'
import { ADMIN_UNKNOWN } from '@repo/api/constants/admin-contract'
import { m } from '@repo/messages/paraglide/messages'
import { getLocale } from '@repo/messages/paraglide/runtime'
import { relativeTimeOf } from '@repo/ui/lib/relative-time'
import type { TimePoint } from '@repo/ui/types/types/analytics'

export const adminCount = (value: number): string => value.toLocaleString(getLocale())

const validDate = (iso: string): Date | null => {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? null : date
}

export const adminDay = (iso: string | null): string =>
  (iso === null ? null : validDate(iso))?.toLocaleDateString(getLocale(), ADMIN_DAY_FORMAT) ??
  m['admin.list.never']()

export const adminMoment = (iso: string | null): string =>
  (iso === null ? null : validDate(iso))?.toLocaleString(getLocale(), ADMIN_MOMENT_FORMAT) ??
  m['admin.list.never']()

export const adminAgo = (iso: string | null): string =>
  iso === null ? m['admin.list.never']() : relativeTimeOf(iso) || m['admin.list.never']()

export const adminShare = (part: number, whole: number): string =>
  new Intl.NumberFormat(getLocale(), ADMIN_SHARE_FORMAT).format(whole > 0 ? part / whole : 0)

export const adminRatio = (part: number, whole: number): string =>
  new Intl.NumberFormat(getLocale(), ADMIN_RATIO_FORMAT).format(whole > 0 ? part / whole : 0)

export const adminLabel = (labels: AdminLabels, id: string): string => {
  const label = Object.hasOwn(labels, id) ? labels[id] : undefined
  if (label) return label()
  return !id || id === ADMIN_UNKNOWN ? m['admin.list.unknown']() : id
}

export const adminLook = (looks: Record<string, AdminLook>, id: string): AdminLook =>
  (Object.hasOwn(looks, id) ? looks[id] : undefined) ?? ADMIN_UNKNOWN_LOOK

export const adminList = (labels: AdminLabels, ids: string[]): string =>
  ids.map((id) => adminLabel(labels, id)).join(ADMIN_LIST_JOIN)

export const adminCountry = (code: string | null): string => {
  if (!code || code === ADMIN_UNKNOWN) return m['admin.list.unknown']()
  try {
    return new Intl.DisplayNames([getLocale()], ADMIN_REGION_TYPE).of(code) ?? code
  } catch {
    return code
  }
}

export const adminTimePoints = (days: AdminDayValue[]): TimePoint[] =>
  days.flatMap((entry) => {
    const date = validDate(`${entry.day}${ADMIN_DAY_START}`)
    if (!date) return []
    return [
      {
        day: date.toISOString(),
        count: entry.value,
        tick: date.toLocaleDateString(getLocale(), ADMIN_TICK_FORMAT),
        tooltipLabel: date.toLocaleDateString(getLocale(), ADMIN_TOOLTIP_FORMAT),
      },
    ]
  })

export const adminMoney = (cents: number, currency: string): string => {
  const code = currency.toUpperCase()
  try {
    return new Intl.NumberFormat(getLocale(), { ...ADMIN_MONEY_FORMAT, currency: code }).format(
      cents / ADMIN_CENTS_PER_UNIT,
    )
  } catch {
    return m['admin.billing.money']({ amount: adminCount(cents / ADMIN_CENTS_PER_UNIT), currency: code })
  }
}
