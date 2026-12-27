import { ADMIN_PERIOD_DEFAULT, ADMIN_SPAN_DEFAULT, ADMIN_TIME_KINDS } from '@/constants/admin-data'
import { TimeRangeFilter } from '@repo/ui/components/analytics/time-range-filter'
import type { AdminTimeFilterProps } from '@/types/interfaces/admin-data'
import { TIME_RANGE_LABELS } from '@repo/ui/constants/time-range'
import { CONTROL_TRIGGER_SIZES } from '@repo/ui/constants/ui'
import { ADMIN_TIME_LIMITS } from '@/constants/admin-time'
import { presetOf } from '@repo/api/range-values'

export function AdminTimeFilter({ label, time, kind, toolbar = false }: AdminTimeFilterProps) {
  const fallback = kind === ADMIN_TIME_KINDS.PERIOD ? ADMIN_PERIOD_DEFAULT : ADMIN_SPAN_DEFAULT

  return (
    <TimeRangeFilter
      size={toolbar ? CONTROL_TRIGGER_SIZES.MD : CONTROL_TRIGGER_SIZES.SM}
      label={label}
      text={time.chosen || !toolbar ? TIME_RANGE_LABELS()[time.value.range] : label}
      value={time.value}
      onChange={time.setValue}
      defaultRange={presetOf(fallback.range)}
      limit={ADMIN_TIME_LIMITS()[kind]}
    />
  )
}
