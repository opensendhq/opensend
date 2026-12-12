import type { AskRole } from '#ui/types/types/ask'
import type { Icon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'

export interface AskRoles {
  USER: 'user'
  ASSISTANT: 'assistant'
}

export interface AskSuggestionData {
  id: string
  label: string
  tag?: string
  icon?: Icon
}

export interface AskMessageData {
  id: string
  role: AskRole
  content: ReactNode
  pending?: boolean
  attachments?: AskAttachment[]
}

export interface AskHistoryEntry {
  id: string
  title: string
  caption?: string
}

export interface AskContext {
  label: string
  icon?: Icon
}

export interface AskAttachment {
  id: string
  name: string
  detail?: string
}

export interface AskPanelProps {
  title: string
  intro?: ReactNode
  placeholder: string
  suggestions?: AskSuggestionData[]
  suggestionsLabel?: string
  messages: AskMessageData[]
  busy?: boolean
  pendingLabel: string
  sendLabel: string
  hint?: ReactNode
  closeLabel?: string
  resetLabel?: string
  onAsk: (prompt: string) => void
  onSuggestion?: (suggestion: AskSuggestionData) => void
  onClose?: () => void
  onReset?: () => void
  history?: AskHistoryEntry[]
  historyLabel?: string
  historyEmptyLabel?: string
  onHistory?: (entry: AskHistoryEntry) => void
  historyForgetLabel?: string
  onHistoryForget?: (entry: AskHistoryEntry) => void
  context?: AskContext
  contextOn?: boolean
  contextLabel?: string
  onContextChange?: (on: boolean) => void
  attachments?: AskAttachment[]
  attachLabel?: string
  attachAccept?: string
  detachLabel?: string
  onAttach?: (files: File[]) => void
  onDetach?: (attachment: AskAttachment) => void
  autoFocus?: boolean
  className?: string
}

export interface AskHeaderProps {
  title: string
  started: boolean
  browsing: boolean
  closeLabel?: string
  resetLabel?: string
  historyLabel?: string
  onReset?: () => void
  onBrowse?: () => void
  onClose?: () => void
}

export interface AskHistoryProps {
  entries: AskHistoryEntry[]
  emptyLabel?: string
  onPick: (entry: AskHistoryEntry) => void
  forgetLabel?: string
  onForget?: (entry: AskHistoryEntry) => void
}

export interface AskMessageProps {
  message: AskMessageData
  pendingLabel: string
}

export interface AskSuggestionsProps {
  label?: string
  suggestions: AskSuggestionData[]
  disabled?: boolean
  onPick: (suggestion: AskSuggestionData) => void
}

export interface AskComposerProps {
  placeholder: string
  sendLabel: string
  busy?: boolean
  hint?: ReactNode
  suggestions: AskSuggestionData[]
  autoFocus?: boolean
  context?: AskContext
  contextOn?: boolean
  contextLabel?: string
  onContextChange?: (on: boolean) => void
  attachments?: AskAttachment[]
  attachLabel?: string
  attachAccept?: string
  detachLabel?: string
  onAttach?: (files: File[]) => void
  onDetach?: (attachment: AskAttachment) => void
  onAsk: (prompt: string) => void
  onPick: (suggestion: AskSuggestionData) => void
}

export interface AskAttachmentsProps {
  attachments: AskAttachment[]
  detachLabel?: string
  onDetach?: (attachment: AskAttachment) => void
  className?: string
}

export interface AskActionCardProps {
  icon: Icon
  title: string
  description?: ReactNode
  children?: ReactNode
  confirmLabel: string
  onConfirm: () => void
  dismissLabel?: string
  onDismiss?: () => void
  busy?: boolean
  done?: boolean
  doneLabel?: string
  destructive?: boolean
  className?: string
}
