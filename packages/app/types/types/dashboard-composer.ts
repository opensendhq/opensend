import type {
  DashboardComposerExits,
  DashboardComposerProps,
  DashboardLetterParts,
  DashboardPickedFile,
  DashboardRecipientFields,
} from '@/types/interfaces/dashboard-composer'

export type DashboardComposerExit = DashboardComposerExits[keyof DashboardComposerExits]

export type DashboardRecipientField = DashboardRecipientFields[keyof DashboardRecipientFields]

export type DashboardLetterPart = DashboardLetterParts[keyof DashboardLetterParts]

export type DashboardTypedRecipients = Record<DashboardRecipientField, string>

export type DashboardLetterOptions = Pick<DashboardComposerProps, 'inbox' | 'start' | 'onDraft'> & {
  onFilesLost: (files: readonly DashboardPickedFile[]) => void
}
