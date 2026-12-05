import type { LimitsPlan } from '@/ts/limits/LimitsPlan'
import type { LimitsSends } from '@/ts/limits/LimitsSends'

export type LimitsResource = {
    object: 'limits'
    plan: LimitsPlan
    sends: LimitsSends
    apiRequestsPerMinute: number
}