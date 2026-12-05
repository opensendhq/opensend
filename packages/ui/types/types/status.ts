import type { STATUS_KINDS } from '#ui/constants/status'

export type StatusKind = (typeof STATUS_KINDS)[keyof typeof STATUS_KINDS]
