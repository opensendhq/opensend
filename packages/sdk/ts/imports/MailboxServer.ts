import type { MailboxSecurity } from '@/ts/imports/MailboxSecurity'

export type MailboxServer = {
    host: string
    port: number
    security: MailboxSecurity
}