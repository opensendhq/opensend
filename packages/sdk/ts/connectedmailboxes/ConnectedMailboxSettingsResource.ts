import type { ConnectedMailboxServer } from '@/ts/connectedmailboxes/ConnectedMailboxServer'
import type { MailboxProvider } from '@/ts/imports/MailboxProvider'
import type { MailboxSignIn } from '@/ts/imports/MailboxSignIn'

export type ConnectedMailboxSettingsResource = {
    object: 'connected_mailbox_settings'
    email: string
    provider: MailboxProvider
    signIn: MailboxSignIn
    imap: ConnectedMailboxServer | null
    smtp: ConnectedMailboxServer | null
}