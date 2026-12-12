import { ADMIN_SPAN_CHOICES, ADMIN_TIME_KINDS } from '@/constants/admin-data'
import type { AdminTimeKind } from '@/types/types/admin-data'
import { ADMIN_RANGE_MAX_DAYS, ADMIN_TIME_PRESETS } from '@repo/api/constants/admin-ranges'
import { m } from '@repo/messages/paraglide/messages'
import type { TimeRangeLimit } from '@repo/ui/types/interfaces/analytics'

export const ADMIN_TIME_LIMITS = (): Record<AdminTimeKind, TimeRangeLimit> => ({
  [ADMIN_TIME_KINDS.PERIOD]: {
    days: ADMIN_RANGE_MAX_DAYS,
    presets: ADMIN_TIME_PRESETS,
    note: m['admin.time.note'](),
  },
  [ADMIN_TIME_KINDS.SPAN]: {
    presets: ADMIN_SPAN_CHOICES,
    note: m['admin.time.spanNote'](),
  },
})
