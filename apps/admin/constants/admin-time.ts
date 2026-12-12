import { ADMIN_SPAN_CHOICES, ADMIN_TIME_KINDS } from '@/constants/admin-data'
import type { AdminTimeKind } from '@/types/types/admin-data'
import type { TimeRangeLimit } from '@repo/ui/types/interfaces/analytics'

export const ADMIN_TIME_LIMITS = (): Record<AdminTimeKind, TimeRangeLimit> => ({
  [ADMIN_TIME_KINDS.PERIOD]: { presets: ADMIN_SPAN_CHOICES },
  [ADMIN_TIME_KINDS.SPAN]: { presets: ADMIN_SPAN_CHOICES },
})
