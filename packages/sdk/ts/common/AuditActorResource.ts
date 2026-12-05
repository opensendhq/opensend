import type { AuditActorKind } from '@/ts/common/AuditActorKind'

export type AuditActorResource = {
    kind: AuditActorKind
    id: string
    name: string
    username: string | null
    label: string
}