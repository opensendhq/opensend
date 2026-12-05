import type { MailAppCalDavServer } from '@/ts/domains/MailAppCalDavServer'

export type CalendarLoginServers = {
    username: string
    caldav: MailAppCalDavServer | null
    carddav: MailAppCalDavServer | null
}