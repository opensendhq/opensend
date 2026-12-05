import type { CalendarColor } from '@/ts/calendar/CalendarColor'
import type { CalendarKind } from '@/ts/calendar/CalendarKind'
import type { CalendarMemberResource } from '@/ts/calendar/CalendarMemberResource'
import type { CollectionPerson } from '@/ts/calendar/CollectionPerson'
import type { CollectionRight } from '@/ts/calendar/CollectionRight'

export type CalendarResource = {
    object: 'calendar'
    id: string
    kind: CalendarKind
    name: string
    color: CalendarColor
    description: string | null
    isDefault: boolean
    position: number
    access: CollectionRight
    owner: CollectionPerson
    members: Array<CalendarMemberResource> | null
    createdAt: string
    updatedAt: string
}