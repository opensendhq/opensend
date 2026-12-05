import { RETRY } from '@/data/constants/Http'

export const RETRYABLE_STATUSES: Set<number> = new Set(RETRY.STATUSES)

export const RETRYABLE_METHODS: Set<string> = new Set(RETRY.METHODS)