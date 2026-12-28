import type {
  DashboardApiInboxLabel,
  DashboardApiMember,
  DashboardApiThreadLabel,
  DashboardApiThreadSummary,
} from '@/types/types/dashboard-api'
import type { DashboardListState } from '@/types/interfaces/dashboard-live'
import type {
  DashboardThreadAct,
  DashboardThreadEdit,
  DashboardThreadMenu,
  DashboardThreadNeed,
  DashboardThreadState,
  DashboardThreadStatus,
} from '@/types/types/dashboard-threads'
import type {
  DashboardInboxFolder,
  DashboardThreadQueryKey,
} from '@repo/api/types/types/dashboard-inboxes'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import type { Icon } from '@phosphor-icons/react'

export interface DashboardThreadActs {
  READ: 'read'
  UNREAD: 'unread'
  ARCHIVE: 'archive'
  INBOX: 'inbox'
  SPAM: 'spam'
  NOT_SPAM: 'not-spam'
  TRASH: 'trash'
  DELETE: 'delete'
}

export interface DashboardThreadMenus {
  LABEL: 'label'
  MOVE: 'move'
  ASSIGN: 'assign'
}

export interface DashboardThreadNeeds {
  PERSON: 'person'
  LABEL: 'label'
  FILE: 'file'
  STATUS: 'status'
  FOLDER: 'folder'
  DAY: 'day'
  WORDS: 'words'
}

export interface DashboardThreadNeedCopy {
  title: () => string
  line: () => string
}

export interface DashboardThreadTerm {
  key: DashboardThreadQueryKey
  icon: Icon
  label: () => string
}

export interface DashboardThreadSearchFieldProps {
  value: string
  onChange: (value: string) => void
}

export interface DashboardThreadActLook {
  icon: Icon
  label: () => string
  keys: string
}

export interface DashboardThreadParams {
  EMAIL: 'email'
  DRAFT: 'draft'
}

export interface DashboardFolderLook {
  icon: Icon
  label: () => string
  emptyTitle: () => string
  emptyLine: () => string
}

export interface DashboardThreadPlace {
  emailId?: string | null
  draftId?: string | null
}

export interface DashboardThreadTrail {
  ids: string[]
  list: string
}

export interface DashboardThreadItem {
  id: string
  people: string
  emails: number
  drafts: number
  subject: string
  snippet: string
  unread: boolean
  filed: boolean
  labels: DashboardApiThreadLabel[]
  assignee: DashboardAssigneeProps['member']
  active: string
  matchedEmailId: string | null
  state: DashboardThreadState
}

export interface DashboardAssigneeProps {
  member: DashboardApiThreadSummary['assignee']
  named?: boolean
}

export interface DashboardThreadPeopleProps {
  thread: DashboardThreadItem
}

export interface DashboardThreadChanger {
  change: (threads: readonly DashboardThreadState[], edit: DashboardThreadEdit) => Promise<boolean>
  busy: boolean
}

export interface DashboardThreadRemoveDialogProps {
  threads: readonly DashboardThreadState[]
  onClose: () => void
  onRemoved?: () => void
}

export interface DashboardThreadFilter {
  value: string
  set: (value: string) => void
  options: DesignSystemOption[]
}

export interface DashboardThreadAsk {
  q?: string
  inbox: string
  folder?: DashboardInboxFolder
  label?: string
  status?: DashboardThreadStatus
  assignee?: string
  limit: number
  offset: number
}

export interface DashboardThreadFilters {
  rows: DashboardListState
  folder: DashboardThreadFilter
  label: DashboardThreadFilter
  status: DashboardThreadFilter
  assignee: DashboardThreadFilter
  shown: DashboardInboxFolder | null
  need: DashboardThreadNeed | null
  narrowed: boolean
  ready: boolean
  asked: DashboardThreadAsk
}

export interface DashboardThreadBulk {
  threads: readonly DashboardThreadState[]
  labels: readonly DashboardApiInboxLabel[]
  members: readonly DashboardApiMember[]
  viewer: string
  picker: DashboardThreadPicker
  onAct: (act: DashboardThreadAct) => void
  onEdit: (edit: DashboardThreadEdit) => void
  onNewLabel: () => void
}

export interface DashboardThreadPicker {
  menu: DashboardThreadMenu | null
  setMenu: (menu: DashboardThreadMenu | null) => void
  pick: (menu: DashboardThreadMenu) => boolean
  goBack: (event: Event) => void
}

export interface DashboardListPlace {
  keep: (index: number) => void
  forget: () => void
}
