import type { HIT_KINDS } from '@/data/constants/Tracking'

export type HitKind = (typeof HIT_KINDS)[keyof typeof HIT_KINDS]