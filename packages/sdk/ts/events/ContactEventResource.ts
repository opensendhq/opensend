import type { ApiKeyMode } from '@/ts/common/ApiKeyMode'

export type ContactEventResource = {
    object: 'contact_event'
    id: string
    contactId: string
    email: string
    name: string
    properties: Record<string, unknown>
    occurredAt: string
    mode: ApiKeyMode
    createdAt: string
}