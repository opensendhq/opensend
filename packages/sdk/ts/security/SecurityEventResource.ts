import type { SessionAuthMethod } from '@/ts/account/SessionAuthMethod'
import type { SessionDevice } from '@/ts/account/SessionDevice'
import type { SecurityEventDetail } from '@/ts/security/SecurityEventDetail'
import type { SecurityEventKind } from '@/ts/security/SecurityEventKind'
import type { SecurityEventPerson } from '@/ts/security/SecurityEventPerson'
import type { SecurityEventScope } from '@/ts/security/SecurityEventScope'

export type SecurityEventResource = {
    object: 'security_event'
    id: string
    scope: SecurityEventScope
    kind: SecurityEventKind
    at: string
    actor: SecurityEventPerson | null
    member: SecurityEventPerson | null
    device: SessionDevice | null
    authMethod: SessionAuthMethod | null
    country: string | null
    city: string | null
    detail: SecurityEventDetail
}