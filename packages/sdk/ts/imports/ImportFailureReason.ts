import type { IMPORT_FAILURE_REASONS } from '@/data/constants/Imports'

export type ImportFailureReason = (typeof IMPORT_FAILURE_REASONS)[keyof typeof IMPORT_FAILURE_REASONS]