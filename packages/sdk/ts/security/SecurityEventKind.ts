import type { SecurityEventKinds } from '@/data/constants/Security'

export type SecurityEventKind = SecurityEventKinds[keyof SecurityEventKinds]