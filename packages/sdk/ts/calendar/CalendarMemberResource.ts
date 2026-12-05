import type { CollectionAccess } from '@/ts/calendar/CollectionAccess'

export type CalendarMemberResource = {
    object: 'calendar_member'
    calendarId: string
    memberId: string
    name: string | null
    email: string
    access: CollectionAccess
    createdAt: string
    updatedAt: string
}