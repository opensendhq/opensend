export type ContactEventSend = {
    name: string
    email?: string
    contactId?: string
    properties?: Record<string, unknown>
    occurredAt?: Date | string
    createContact?: boolean
    contactName?: string
}