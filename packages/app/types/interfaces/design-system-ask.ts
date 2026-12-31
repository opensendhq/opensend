import type {
  DashboardAskChangeState,
  DesignSystemAskReply,
} from '@/types/types/design-system-ask'
import type { DashboardAskFileNote } from '@repo/api/types/interfaces/dashboard-ask'
import type { DashboardEffect } from '@repo/api/types/types/dashboard-sets'
import type { Icon } from '@phosphor-icons/react'
import type { AskHistoryEntry, AskSuggestionData } from '@repo/ui/types/interfaces/ask'
import type { AskRole } from '@repo/ui/types/types/ask'
import type { ReactNode, Ref } from 'react'

export interface DesignSystemAskReplies {
  BOUNCE: 'bounce'
  KEY: 'key'
  DOMAIN: 'domain'
  REPORT: 'report'
  FALLBACK: 'fallback'
}

export interface DashboardAskChangeStates {
  WAITING: 'waiting'
  BUSY: 'busy'
  DONE: 'done'
  DISMISSED: 'dismissed'
  FAILED: 'failed'
}

export interface DashboardAskStep {
  call: string
  title: string
  ok: boolean
}

export interface DashboardAskChange {
  call: string
  title: string
  description: string
  effect: DashboardEffect
  input: Record<string, unknown>
  shown?: Record<string, unknown>
  batch?: Record<string, unknown>[]
  state: DashboardAskChangeState
  fault?: string
  result?: Record<string, unknown> | null
}

export interface DashboardAskAttached {
  id: string
  name: string
  type: string
  size: number
  content: string
}

export interface DashboardAskBatchItem {
  index: number
  result: Record<string, unknown> | null
  error: DashboardAskBatchFault | null
}

export interface DashboardAskBatchFault {
  code: string
  message: string
}

export interface DashboardAskFilesChecked {
  taken: File[]
  refused: string[]
}

export interface DashboardAskEffectLook {
  icon: Icon
  confirm: () => string
  done: () => string
  destructive: boolean
}

export interface DashboardAskSecret {
  id: string
  value: string
}

export interface DesignSystemAskEntry {
  id: string
  role: AskRole
  text?: string
  files?: DashboardAskFileNote[]
  reply?: DesignSystemAskReply
  pending?: boolean
  steps?: DashboardAskStep[]
  change?: DashboardAskChange
  fault?: string
  off?: boolean
}

export interface DashboardAskAnswerProps {
  entry: DesignSystemAskEntry
  onConfirm: (id: string) => void
  onDismiss: (id: string) => void
}

export interface DesignSystemAskTopic {
  reply: DesignSystemAskReply
  words: string[]
}

export interface DesignSystemAskChat {
  id: string
  title: string
  caption: string
  entries: DesignSystemAskEntry[]
}

export interface DesignSystemAskSession {
  entries: DesignSystemAskEntry[]
  busy: boolean
  history: AskHistoryEntry[]
  ask: (prompt: string, page?: string, files?: DashboardAskAttached[]) => void
  pick: (suggestion: AskSuggestionData, page?: string, files?: DashboardAskAttached[]) => void
  confirm: (id: string) => void
  dismiss: (id: string) => void
  reset: () => void
  open: (id: string) => void
  forget?: (id: string) => void
}

export interface DashboardAskProps {
  session: DesignSystemAskSession
  onClose: () => void
  autoFocus?: boolean
  context?: string
  page?: string
  attachable?: boolean
  suggestions?: AskSuggestionData[]
  wrapAnswer?: (entry: DesignSystemAskEntry, answer: ReactNode) => ReactNode
}

export interface DashboardAskAnswerParts {
  text: string
  steps: DashboardAskStep[]
  change?: DashboardAskChange
}

export interface DashboardStatusBarProps {
  asking: boolean
  onAsk: () => void
  ref?: Ref<HTMLButtonElement>
}
