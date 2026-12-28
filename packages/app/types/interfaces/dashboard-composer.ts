import type {
  DashboardLetterKeeper,
  DashboardLetterQuestion,
  DashboardLetterView,
} from '@/types/interfaces/dashboard-letter'
import type {
  DashboardApiDraft,
  DashboardApiInboxSummary,
  DashboardApiThreadEmail,
  DashboardApiThreadFile,
} from '@/types/types/dashboard-api'
import type {
  DashboardComposerExit,
  DashboardLetterPart,
  DashboardRecipientField,
  DashboardTypedRecipients,
} from '@/types/types/dashboard-composer'
import type { MailEditorHandle, MailWriting } from '@/types/interfaces/dashboard-mail-editor'
import type { DashboardLetterLoss } from '@/types/types/dashboard-letter'
import type { DashboardAnswerPeople } from '@repo/api/types/interfaces/dashboard-inboxes'
import type { DashboardDraftKind } from '@repo/api/types/types/dashboard-inboxes'
import type { ReactNode, Ref, RefObject } from 'react'

export interface DashboardComposerExits {
  BLANK: 'blank'
  KEPT: 'kept'
  SENDING: 'sending'
  DROPPED: 'dropped'
  STAYS: 'stays'
}

export interface DashboardRecipientFields {
  TO: 'to'
  CC: 'cc'
  BCC: 'bcc'
}

export interface DashboardLetterParts extends DashboardRecipientFields {
  SUBJECT: 'subject'
  TEXT: 'text'
}

export interface DashboardLetterProblem {
  part: DashboardLetterPart
  message: string
}

export interface DashboardLetter extends MailWriting {
  to: string[]
  cc: string[]
  bcc: string[]
  subject: string
  withFiles: boolean
}

export interface DashboardComposerStart {
  kind: DashboardDraftKind
  emailId: string | null
  draft: DashboardApiDraft | null
  letter: DashboardLetter
  people: DashboardAnswerPeople | null
}

export interface DashboardComposerHandle {
  leave: () => Promise<DashboardComposerExit>
  close: () => void
  discard: () => void
  resume: (people: DashboardAnswerPeople | null) => void
}

export interface DashboardComposerProps {
  inbox: Pick<DashboardApiInboxSummary, 'id' | 'address' | 'fromName'>
  start: DashboardComposerStart
  answered?: DashboardApiThreadEmail
  onDraft?: (id: string) => void
  onSent: () => void
  onClose: () => void
  ref?: Ref<DashboardComposerHandle>
}

export interface DashboardComposerFormProps {
  inbox: DashboardComposerProps['inbox']
  start: DashboardComposerStart
  answered: DashboardComposerProps['answered']
  composer: DashboardComposerState
}

export interface DashboardComposerForwardedProps {
  files: DashboardApiThreadFile[] | undefined
  along: boolean
  disabled: boolean
  onChange: (along: boolean) => void
}

export interface DashboardPickedFile {
  file: File
  contentId: string | null
}

export interface DashboardComingFile extends DashboardPickedFile {
  key: string
}

export interface DashboardLetterState {
  keeper: DashboardLetterKeeper
  view: DashboardLetterView
}

export interface DashboardLetterQuestionState {
  question: DashboardLetterQuestion | null
  ask: (loss: DashboardLetterLoss) => Promise<boolean>
}

export interface DashboardComposerText {
  fits: boolean
  writing: boolean
  written: (writing: MailWriting) => void
  write: (prompt: string) => Promise<boolean>
  stopWriting: () => void
  rewrite: () => void
}

export interface DashboardComposerTextOptions extends DashboardLetterState {
  inbox: DashboardComposerProps['inbox']
  start: DashboardComposerStart
  editor: RefObject<MailEditorHandle | null>
  change: (change: Partial<DashboardLetter>) => void
}

export interface DashboardComposerState extends DashboardLetterView, DashboardComposerText {
  question: DashboardLetterQuestion | null
  discarding: string | null
  mayWrite: boolean
  signedOut: boolean
  locked: boolean
  ready: boolean
  problem: DashboardLetterProblem | null
  typed: DashboardTypedRecipients
  form: RefObject<HTMLFormElement | null>
  editor: RefObject<MailEditorHandle | null>
  sourceOf: (contentId: string) => string | null
  recipients: (field: DashboardRecipientField, values: string[], text: string) => void
  change: (change: Partial<DashboardLetter>) => void
  addFiles: (files: File[]) => void
  addPicture: (file: File) => string | null
  removeFile: (file: DashboardApiDraft['attachments'][number]) => void
  dropFile: (key: string) => void
  send: () => void
  leave: () => Promise<DashboardComposerExit>
  resume: (people: DashboardAnswerPeople | null) => void
  discard: () => void
  keepDraft: () => void
  finish: () => void
  keepMine: () => void
  takeTheirs: () => void
  close: () => void
  retry: () => void
}

export interface DashboardComposerPeopleProps {
  field: DashboardRecipientField
  values: string[]
  text: string
  onChange: (values: string[], text: string) => void
  problem: DashboardLetterProblem | null
  problemId: string
  disabled: boolean
  autoFocus?: boolean
  trailing?: ReactNode
}

export interface DashboardComposerRowProps {
  label: string
  htmlFor?: string
  trailing?: ReactNode
  children: ReactNode
}

export interface DashboardComposerFilesProps {
  files: DashboardApiDraft['attachments']
  coming: DashboardComingFile[]
  waits: boolean
  disabled: boolean
  onRemove: (file: DashboardApiDraft['attachments'][number]) => void
  onDrop: (key: string) => void
}

export interface DashboardComposerPromptProps {
  busy: boolean
  disabled: boolean
  onWrite: (prompt: string) => Promise<boolean>
  onClose: () => void
}

export interface DashboardComposerNoticesProps {
  composer: DashboardComposerState
}

export interface DashboardComposerChoiceProps {
  busy?: boolean
  disabled?: boolean
  onChoose: () => void
  children: ReactNode
}

export interface DashboardComposerFooterProps {
  composer: DashboardComposerState
  prompting: boolean
  onPrompt: () => void
}

export interface DashboardComposeDialogProps {
  inbox: DashboardComposerProps['inbox']
  open: boolean
  onOpenChange: (open: boolean) => void
}
