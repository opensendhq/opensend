import type { MailboxSecurity } from '@/ts/imports/MailboxSecurity'

export type MailboxCheckInput = {
    email: string
    password: string
    host?: string
    port?: number
    security?: MailboxSecurity
    username?: string
}