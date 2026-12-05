import type { CalendarLoginPerson } from '@/ts/calendar/CalendarLoginPerson'

export type CalendarLoginProfileLinkResource = {
    object: 'calendar_login_profile_link'
    url: string
    expiresAt: string
    member: CalendarLoginPerson
}