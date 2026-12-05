import type { SUPPRESSION_REASONS } from '@/data/constants/Suppressions'

export type SuppressionReason = (typeof SUPPRESSION_REASONS)[keyof typeof SUPPRESSION_REASONS]