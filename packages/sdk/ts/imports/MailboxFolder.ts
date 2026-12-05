import type { MailboxFolderRole } from '@/ts/imports/MailboxFolderRole'

export type MailboxFolder = {
    name: string
    role: MailboxFolderRole
    messages: number
    included: boolean
}