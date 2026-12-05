import type { ImportOptions } from '@/ts/imports/ImportOptions'
import type { MailboxSecurity } from '@/ts/imports/MailboxSecurity'

export type MailboxConnectInput = {
    addressId: string
    email: string
    password: string
    host?: string
    port?: number
    security?: MailboxSecurity
    username?: string
    options?: ImportOptions
    contacts?: boolean
    calendars?: boolean
    rerunOf?: string
}