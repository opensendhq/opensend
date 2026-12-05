import type { AUDIT_ACTOR_KINDS } from '@/data/constants/Keys'

export type AuditActorKind = (typeof AUDIT_ACTOR_KINDS)[keyof typeof AUDIT_ACTOR_KINDS]