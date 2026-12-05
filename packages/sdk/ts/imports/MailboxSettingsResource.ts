import type { MailboxProvider } from '@/ts/imports/MailboxProvider'
import type { MailboxServer } from '@/ts/imports/MailboxServer'
import type { MailboxSettingsSource } from '@/ts/imports/MailboxSettingsSource'
import type { MailboxSignIn } from '@/ts/imports/MailboxSignIn'

export type MailboxSettingsResource = {
    object: 'mailbox_settings'
    email: string
    provider: MailboxProvider
    signIn: MailboxSignIn
    server: MailboxServer | null
    source: MailboxSettingsSource | null
    username: string
    contacts: boolean
    calendars: boolean
}