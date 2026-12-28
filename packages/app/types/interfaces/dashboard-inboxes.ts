import type {
  DashboardApiInbox,
  DashboardApiInboxLabel,
  DashboardApiThreadLabel,
} from '@/types/types/dashboard-api'
import type { DashboardInboxTab } from '@/types/types/dashboard-inboxes'
import type {
  DashboardDraftKind,
  DashboardInboxAction,
  DashboardInboxTone,
} from '@repo/api/types/types/dashboard-inboxes'
import type { Icon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'

export interface DashboardInboxTabs {
  THREADS: 'threads'
  DRAFTS: 'drafts'
  AGENT: 'agent'
  LABELS: 'labels'
  SETTINGS: 'settings'
}

export interface DashboardInboxItem {
  id: string
  address: string
  name: string
  unread: number
  received: string
}

export interface DashboardInboxStartValues {
  local: string
  domain: string
  name: string
  fromName: string
}

export interface DashboardInboxFieldsProps {
  values: DashboardInboxStartValues
  domains: readonly string[]
  onChange: (values: DashboardInboxStartValues) => void
}

export interface DashboardInboxCreateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export interface DashboardInboxShellProps {
  tab: DashboardInboxTab
  action?: ReactNode
  toolbar?: ReactNode
  contentLabel?: string
  children: ReactNode
}

export interface DashboardInboxTitleProps {
  name: string
  unread: number
  receiving: boolean
}

export interface DashboardInboxProfileProps {
  inbox: DashboardApiInbox | undefined
  routeId: string
}

export interface DashboardInboxAgentValues {
  instructions: string
  tone: DashboardInboxTone | null
  actions: DashboardInboxAction[]
}

export interface DashboardInboxAgentActionsProps {
  values: DashboardInboxAgentValues
  disabled: boolean
  onChange: (values: Partial<DashboardInboxAgentValues>) => void
}

export interface DashboardInboxAgentTextProps extends DashboardInboxAgentActionsProps {
  running: boolean | null
}

export interface DashboardInboxActionLook {
  icon: Icon
  label: () => string
  hint: () => string
}

export interface DashboardInboxExample {
  id: string
  icon: Icon
  label: () => string
  text: () => string
  actions: readonly DashboardInboxAction[]
}

export interface DashboardLabelDialogProps {
  inboxId: string
  labels: readonly DashboardApiInboxLabel[]
  label: DashboardApiInboxLabel | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved?: (label: DashboardApiInboxLabel) => void
  onCloseAutoFocus?: (event: Event) => void
}

export interface DashboardLabelChipProps {
  label: DashboardApiThreadLabel
  onRemove?: () => void
}

export interface DashboardDraftItem {
  id: string
  threadId: string | null
  kind: DashboardDraftKind
  to: string
  subject: string
  snippet: string
  author: string
  byAgent: boolean
  edited: string
}

export interface DashboardDraftRemoveDialogProps {
  draftId: string | null
  onClose: () => void
  onRemoved?: () => void
}

export interface DashboardInboxRemoveDialogProps {
  inbox: Pick<DashboardInboxItem, 'id' | 'address'> | null
  onClose: () => void
  onRemoved: () => void
}
