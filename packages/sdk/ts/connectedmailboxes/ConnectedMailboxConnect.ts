import type { MailboxSecurity } from '@/ts/imports/MailboxSecurity'

export type ConnectedMailboxConnect = {
    email: string
    password: string
    host?: string
    port?: number
    security?: MailboxSecurity
    username?: string
    smtpHost?: string
    smtpPort?: number
    smtpSecurity?: MailboxSecurity
    label?: string | null
    importHistory?: boolean
}