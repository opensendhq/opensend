import type { DomainDeletedReasons } from '@/data/constants/Webhooks'

export type DomainDeletedReason = DomainDeletedReasons[keyof DomainDeletedReasons]