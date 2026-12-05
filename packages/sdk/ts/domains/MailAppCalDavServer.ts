import type { MailAppSecurity } from '@/ts/domains/MailAppSecurity'

export type MailAppCalDavServer = {
    url: string
    principalUrl: string
    host: string
    port: number
    security: MailAppSecurity
}