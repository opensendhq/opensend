import type { DashboardDesignEditorState } from '@/types/interfaces/dashboard-design'
import type { DashboardDesign } from '@repo/api/types/interfaces/dashboard-design'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import type { DashboardApiBroadcast, DashboardApiTemplateDetail } from '@/types/types/dashboard-api'
import type { DashboardBroadcastPauseReason } from '@repo/api/types/types/dashboard-sets'
import type { SaveIndicatorState } from '@repo/ui/types/types/save-indicator'
import type { ReactNode } from 'react'

export interface DashboardStudioModes {
  HTML: 'html'
  TEXT: 'text'
}

export interface DashboardAutosaveOptions<T> {
  saved: T | undefined
  save: (draft: T) => Promise<T>
  failedTitle: string
}

export interface DashboardAutosaveState<T> {
  draft: T | null
  state: SaveIndicatorState
  read: () => T | null
  change: (next: T) => void
  flush: () => Promise<boolean>
}

export interface DashboardTemplateDraft {
  name: string
  alias: string
  subject: string
  html: string
  text: string
  from: string
  replyTo: string
  defaults: Record<string, string>
  design: DashboardDesign | null
}

export interface DashboardBroadcastDraft {
  name: string
  audienceId: string
  topicId: string
  from: string
  replyTo: string
  openTracking: boolean
  clickTracking: boolean
  subject: string
  html: string
  text: string
  design: DashboardDesign | null
}

export interface DashboardDesignedDraft {
  design: DashboardDesign | null
}

export interface DashboardStudioBody extends DashboardDesignedDraft {
  html: string
  text: string
}

export interface DashboardSavedFirst {
  working: boolean
  saved: (title: string) => Promise<boolean>
  held: (title: string) => Promise<void>
  after: (title: string, act: () => Promise<unknown>) => Promise<void>
}

export interface DashboardStudioRowProps {
  label: string
  htmlFor: string
  children: ReactNode
}

export interface DashboardStudioFieldProps {
  label: string
  value: string
  onValueChange: (value: string) => void
  placeholder?: string
  maxLength?: number
  invalid?: boolean
}

export interface DashboardStudioPanels {
  MESSAGE: 'message'
  PREVIEW: 'preview'
}

export interface DashboardStudioSplitProps {
  storageId: string
  message: ReactNode
  preview: ReactNode
}

export interface DashboardMessagePaneProps {
  html: string
  text: string
  onHtml: (html: string) => void
  onText: (text: string) => void
  onSubmit: () => void
  htmlLabel: string
  textLabel: string
  hint: string
  children: ReactNode
}

export interface DashboardPreviewPaneProps {
  title: string
  subject: string
  from: string
  html: string
  text: string
  children?: ReactNode
}

export interface DashboardTemplateScreenProps {
  id: string
}

export interface DashboardTemplateFormProps {
  draft: DashboardTemplateDraft
  onChange: (change: Partial<DashboardTemplateDraft>) => void
  onSubmit: () => void
}

export interface DashboardTemplateActionsProps {
  template: DashboardApiTemplateDetail
  editor: DashboardAutosaveState<DashboardTemplateDraft>
  design?: DashboardDesignEditorState
  starting?: boolean
}

export interface DashboardTemplateVersionChoice {
  version: number
  published: string
  live: boolean
}

export interface DashboardTemplateVersionChoicesProps {
  rows: DashboardTemplateVersionChoice[]
  value: number
  onPick: (version: number) => void
}

export interface DashboardTemplateVersionsProps {
  templateId: string
  open: boolean
  onOpenChange: (open: boolean) => void
  busy: boolean
  onRestore: (version: number) => void
}

export interface DashboardTemplateVariablesProps {
  names: string[]
  defaults: Record<string, string>
  onChange: (defaults: Record<string, string>) => void
}

export interface DashboardBroadcastsOffProps {
  name: string
}

export interface DashboardBroadcastWaitingProps {
  reason: DashboardBroadcastPauseReason
  detail: string
}

export interface DashboardBroadcastStudioProps {
  broadcast: DashboardApiBroadcast
  audiences: DesignSystemOption[]
}

export interface DashboardBroadcastFormProps {
  draft: DashboardBroadcastDraft
  audiences: DesignSystemOption[]
  recipients: string
  onChange: (change: Partial<DashboardBroadcastDraft>) => void
  onSubmit: () => void
}

export interface DashboardBroadcastFieldsProps {
  draft: DashboardBroadcastDraft
  audiences: DesignSystemOption[]
  onChange: (change: Partial<DashboardBroadcastDraft>) => void
}

export interface DashboardBroadcastPreviewProps {
  subject: string
  from: string
  html: string
  text: string
  recipients: string
}

export interface DashboardBroadcastActionsProps {
  broadcast: DashboardApiBroadcast
  editor: DashboardAutosaveState<DashboardBroadcastDraft>
  design?: DashboardDesignEditorState
}

export interface DashboardBroadcastReportProps {
  broadcast: DashboardApiBroadcast
}
