import type { MailboxFolder } from '@/ts/imports/MailboxFolder'
import type { MailboxProvider } from '@/ts/imports/MailboxProvider'
import type { MailboxServer } from '@/ts/imports/MailboxServer'

export type MailboxCheckResource = {
    object: 'mailbox_check'
    provider: MailboxProvider
    server: MailboxServer
    username: string
    folders: Array<MailboxFolder>
    messages: number
    contacts: boolean
    calendars: boolean
}