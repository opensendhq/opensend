import type { CalendarLoginResource } from '@/ts/calendar/CalendarLoginResource'
import type { CalendarLoginServers } from '@/ts/calendar/CalendarLoginServers'

export type CreatedCalendarLoginResource = CalendarLoginResource & {
    password: string
    servers: CalendarLoginServers
    appleProfile: string
}