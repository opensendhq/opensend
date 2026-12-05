import type { MailAppSecurity } from '@/ts/domains/MailAppSecurity'

export type MailAppServer = {
    host: string
    port: number
    security: MailAppSecurity
}