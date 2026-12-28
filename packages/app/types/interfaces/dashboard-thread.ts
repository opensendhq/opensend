import type {
  DashboardApiDraft,
  DashboardApiInbox,
  DashboardApiInboxLabel,
  DashboardApiMember,
  DashboardApiThread,
  DashboardApiThreadEmail,
  DashboardApiThreadFile,
  DashboardApiThreadNote,
} from '@/types/types/dashboard-api'
import type {
  DashboardComposerHandle,
  DashboardComposerStart,
} from '@/types/interfaces/dashboard-composer'
import type {
  DashboardThreadAct,
  DashboardThreadEdit,
  DashboardThreadMenu,
} from '@/types/types/dashboard-threads'
import type { DashboardThreadTrail } from '@/types/interfaces/dashboard-threads'
import type { DashboardRowAction } from '@/types/interfaces/dashboard-live'
import type { DashboardSenderCheck } from '@repo/api/types/types/dashboard-inbound'
import type { BadgeProps, BulkActionOption } from '@repo/ui/types/interfaces/ui'
import type { Icon } from '@phosphor-icons/react'
import type { ReactNode, RefObject } from 'react'

export interface DashboardThreadEmailsShown {
  emails: DashboardApiThreadEmail[]
  earlier: number
}

export interface DashboardThreadEmailsState extends DashboardThreadEmailsShown {
  answered: DashboardApiThreadEmail | undefined
  isPending: boolean
  isLoading: boolean
  isWhole: boolean
  isError: boolean
  refetch: () => void
  showEarlier: () => void
}

export interface DashboardThreadEmailProps {
  email: DashboardApiThreadEmail
  subject: string
  open: boolean
  marked: boolean
  when: string
  actions: DashboardRowAction[]
  onToggle: () => void
}

export interface DashboardSenderProps {
  person: string
  whole?: boolean
}

export interface DashboardSenderLook {
  badge: BadgeProps['variant']
  hint: () => string
}

export interface DashboardSenderMarksProps {
  check: DashboardSenderCheck | null
  newcomer?: boolean
}

export interface DashboardThreadBodyProps {
  email: DashboardApiThreadEmail
  subject: string
}

export interface DashboardThreadFilesProps {
  files: DashboardApiThreadFile[]
}

export interface DashboardThreadDraftProps {
  draft: DashboardApiDraft
  unwritable?: string
  when: string
  onOpen: () => void
  onDiscard: () => void
}

export interface DashboardThreadMoreDraftsProps {
  thread: Pick<DashboardApiThread, 'inboxId' | 'drafts' | 'openDrafts'>
}

export interface DashboardThreadNotesProps {
  thread: DashboardApiThread
}

export interface DashboardThreadNoteProps {
  note: DashboardApiThreadNote
  when: string
  onDelete: () => void
}

export interface DashboardThreadNoteDialogProps {
  threadId: string
  note: DashboardApiThreadNote | null
  onClose: () => void
}

export interface DashboardThreadPageProps {
  id: string
}

export interface DashboardThreadViewProps {
  thread: DashboardApiThread
  inbox: DashboardApiInbox | undefined
  emails: DashboardThreadEmailsState
}

export interface DashboardThreadFoldState {
  open: Record<string, boolean>
  landing: string | null
}

export interface DashboardThreadFold {
  landing: string | null
  isOpen: (id: string) => boolean
  toggle: (id: string) => void
}

export interface DashboardThreadWriting {
  start: DashboardComposerStart
  draftId: string | null
  turn: number
}

export interface DashboardThreadWriter {
  composer: RefObject<DashboardComposerHandle | null>
  writing: DashboardThreadWriting | null
  open: (start: DashboardComposerStart) => void
  reply: (email: DashboardApiThreadEmail, all: boolean) => void
  forward: (email: DashboardApiThreadEmail) => void
  drafted: (draftId: string) => void
  done: () => void
}

export interface DashboardThreadEmailsProps {
  thread: DashboardApiThread
  emails: DashboardThreadEmailsState
  fold: DashboardThreadFold
  landing: string | null
  actionsOf: (email: DashboardApiThreadEmail) => DashboardRowAction[]
}

export interface DashboardThreadActionsMenuProps {
  thread: DashboardApiThread
  unwritable: string | undefined
  onReplyAll: (() => void) | null
  onForward: (() => void) | null
  onBlock: (() => void) | null
  onUnblock: (() => void) | null
  onAct: (act: DashboardThreadAct) => void
  onMenu: (menu: DashboardThreadMenu) => void
}

export interface DashboardThreadStepsProps {
  id: string
  trail: DashboardThreadTrail | null
  paused: boolean
}

export interface DashboardThreadPlaceNoticeProps {
  thread: DashboardApiThread
  blocked: string | null
  onEdit: (edit: DashboardThreadEdit) => void
  onUnblock: () => void
}

export interface DashboardInboxCrumbsProps {
  inbox: Pick<DashboardApiInbox, 'id' | 'address'> | undefined
  children: ReactNode
}

export interface DashboardThreadSideProps {
  thread: DashboardApiThread
  labels: readonly DashboardApiInboxLabel[]
  members: readonly DashboardApiMember[]
  viewer: string
  menu: DashboardThreadMenu | null
  onMenu: (menu: DashboardThreadMenu | null) => void
  onEdit: (edit: DashboardThreadEdit) => void
  onNewLabel: () => void
  children: ReactNode
}

export interface DashboardOptionsMenuProps {
  id: string
  label: string
  value?: string
  icon: Icon
  keys: string
  options: BulkActionOption[]
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactNode
}

export interface DashboardThreadMenuLook {
  icon: Icon
  label: () => string
  keys: string
}

export interface DashboardOpenThreadProps {
  threadId: string | null | undefined
  emailId: string
}
