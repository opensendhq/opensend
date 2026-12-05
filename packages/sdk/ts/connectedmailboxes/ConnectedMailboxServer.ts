import type { MailboxSecurity } from '@/ts/imports/MailboxSecurity'

export type ConnectedMailboxServer = {
    host: string
    port: number
    security: MailboxSecurity
}