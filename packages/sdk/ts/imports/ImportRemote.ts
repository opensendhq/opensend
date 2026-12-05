import type { ImportPauseReason } from '@/ts/imports/ImportPauseReason'
import type { MailboxProvider } from '@/ts/imports/MailboxProvider'

export type ImportRemote = {
    provider: MailboxProvider
    host: string
    username: string
    foldersTotal: number
    foldersDone: number
    messagesTotal: number
    pauseReason: ImportPauseReason | null
    resumeAt: string | null
    rerunOf: string | null
    rerunnable: boolean
}