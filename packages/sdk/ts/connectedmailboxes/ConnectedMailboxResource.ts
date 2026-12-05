import type { ConnectedMailboxMethod } from '@/ts/connectedmailboxes/ConnectedMailboxMethod'
import type { ConnectedMailboxPauseReason } from '@/ts/connectedmailboxes/ConnectedMailboxPauseReason'
import type { ConnectedMailboxServer } from '@/ts/connectedmailboxes/ConnectedMailboxServer'
import type { ConnectedMailboxStatus } from '@/ts/connectedmailboxes/ConnectedMailboxStatus'
import type { MailboxProvider } from '@/ts/imports/MailboxProvider'

export type ConnectedMailboxResource = {
    object: 'connected_mailbox'
    id: string
    addressId: string
    email: string
    label: string | null
    provider: MailboxProvider
    method: ConnectedMailboxMethod
    status: ConnectedMailboxStatus
    pauseReason: ConnectedMailboxPauseReason | null
    lastError: string | null
    lastSyncedAt: string | null
    createdAt: string
    connectedBy: string
    username: string | null
    imap: ConnectedMailboxServer | null
    smtp: ConnectedMailboxServer | null
    historyImportId: string | null
    canManage: boolean
    canManageAccess: boolean
}