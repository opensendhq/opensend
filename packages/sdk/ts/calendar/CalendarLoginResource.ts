import type { CalendarLoginPerson } from '@/ts/calendar/CalendarLoginPerson'
import type { MailAppProtocol } from '@/ts/domains/MailAppProtocol'

export type CalendarLoginResource = {
    object: 'calendar_login'
    id: string
    name: string
    username: string
    last4: string
    member: CalendarLoginPerson
    createdBy: CalendarLoginPerson | null
    createdAt: string
    lastUsedAt: string | null
    lastUsedProtocol: MailAppProtocol | null
    lastUsedClient: string | null
}