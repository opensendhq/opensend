import type {
  DashboardBroadcastPauseReason,
  DashboardBroadcastStatus,
  DashboardContactStatus,
  DashboardDeliveryState,
  DashboardSuppressionReason,
  DashboardTemplateStatus,
  DashboardWebhookStatus,
} from '@repo/api/types/types/dashboard-sets'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import type { DashboardScreen } from '@/types/types/dashboard'
import type {
  DashboardCreateFiles,
  DashboardCreateValues,
  DashboardFieldKind,
} from '@/types/types/dashboard-lists'
import type { ActionButtonProps } from '@repo/ui/types/interfaces/action-button'
import type { BadgeProps } from '@repo/ui/types/interfaces/ui'
import type { EmailThumbLayout } from '@repo/ui/types/types/email-thumb'
import type { EmailFrameImages } from '@repo/ui/types/types/mail'
import type { Icon } from '@phosphor-icons/react'
import type { PropertyListItem, TimelineItem } from '@repo/ui/types/interfaces/shell'
import type { SelectCustom } from '@repo/ui/types/interfaces/select'
import type { ReactNode } from 'react'

export interface DashboardStatusLook {
  label: string
  badge: NonNullable<BadgeProps['variant']>
}

export interface DashboardBroadcast {
  id: string
  name: string
  status: DashboardBroadcastStatus
  pausedReason?: DashboardBroadcastPauseReason | null
  pausedDetail?: string
  audience: string
  recipients: number
  delivered: number | null
  when: string
}

export interface DashboardAudience {
  id: string
  name: string
  contacts: number
  subscribed: number
  unsubscribed: number
  day: string
}

export interface DashboardContact {
  id: string
  email: string
  name: string
  status: DashboardContactStatus
  audiences: number
  added: string
}

export interface DashboardTemplate {
  id: string
  name: string
  alias: string
  status: DashboardTemplateStatus
  layout: EmailThumbLayout
  html: string
  updated: string
}

export interface DashboardWebhook {
  id: string
  url: string
  events: string
  status: DashboardWebhookStatus
  lastDelivery: string
  created: string
}

export interface DashboardSuppressed {
  id: string
  email: string
  reason: DashboardSuppressionReason
  detail: string
  removable: boolean
  added: string
}

export interface DashboardDeliveryRow {
  id: string
  event: string
  state: DashboardDeliveryState
  answer: string
  attempts: number
  when: string
}

export interface DashboardWebhookDeliveriesProps {
  webhook: DashboardWebhook | null
  onClose: () => void
}

export interface DashboardMessageTabs {
  PREVIEW: 'preview'
  TEXT: 'text'
  JSON: 'json'
}

export interface DashboardMessageTabsProps {
  subject: string
  html: string | null | undefined
  text: string | null | undefined
  source: unknown
  tab?: string
  onTabChange?: (tab: string) => void
  inlineImages?: EmailFrameImages
}

export interface DashboardBlank {
  icon: Icon
  title: () => string
  description: () => string
}

export interface DashboardFieldKinds {
  TEXT: 'text'
  SELECT: 'select'
  LONG: 'long'
  WHEN: 'when'
  FILES: 'files'
}

export interface DashboardCreateField {
  id: string
  label: string
  kind: DashboardFieldKind
  placeholder?: string
  options?: DesignSystemOption[]
  required?: boolean
  initial?: string
  optionalWith?: string
  more?: boolean
  demo?: string
}

export interface DashboardCreateFieldRowProps {
  field: DashboardCreateField
  inputId: string
  value: string
  files: File[]
  onChange: (value: string) => void
  onFiles: (files: File[]) => void
}

export interface DashboardCreateFieldsProps {
  fields: DashboardCreateField[]
  valueOf: (field: DashboardCreateField) => string
  filesOf: (field: DashboardCreateField) => File[]
  onChange: (field: DashboardCreateField, value: string) => void
  onFiles: (field: DashboardCreateField, files: File[]) => void
  moreOpen?: boolean
  wrapField?: (field: DashboardCreateField, row: ReactNode) => ReactNode
}

export interface DashboardFactsCardProps {
  items: PropertyListItem[]
  columns?: number
  'data-demo'?: string
}

export interface DashboardEmailEventsProps {
  items: TimelineItem[]
}

export interface DashboardAttachment {
  filename: string
  content: string
  contentType?: string
}

export interface DashboardCreateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  fields: DashboardCreateField[]
  submitLabel: string
  onCreate: (values: DashboardCreateValues, files: DashboardCreateFiles) => unknown
}

export interface DashboardEmailKindFilterProps {
  value: DashboardScreen
}

export interface DashboardFilterSelectProps {
  label: string
  value: string
  onValueChange: (value: string) => void
  options: DesignSystemOption[]
  custom?: SelectCustom
}

export interface DashboardKeyActionProps
  extends Omit<ActionButtonProps, 'keys' | 'children'> {
  screen: DashboardScreen
}
