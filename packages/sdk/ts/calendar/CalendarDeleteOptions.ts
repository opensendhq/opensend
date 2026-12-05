import type { RequestScope } from '@/ts/core/RequestScope'

export type CalendarDeleteOptions = RequestScope & {
    notifyGuests?: boolean
}