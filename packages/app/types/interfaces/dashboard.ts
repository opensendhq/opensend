import type { DesignSystemOption } from '@/types/interfaces/design-system'
import type {
  DashboardScreen,
  DashboardSettingsTab,
  DashboardSettingsView,
} from '@/types/types/dashboard'
import type { DashboardApiInboundFile } from '@/types/types/dashboard-api'
import type { Icon } from '@phosphor-icons/react'
import type { DashboardInboundFileState } from '@repo/api/types/types/dashboard-inbound'
import type { BadgeProps } from '@repo/ui/types/interfaces/ui'
import type { DataColumn } from '@repo/ui/types/types/ui'
import type { ReactNode } from 'react'

export interface DashboardPanels {
  ASK: 'ask'
  DOCS: 'docs'
}

export interface DashboardScreens {
  EMAILS: 'emails'
  EMAIL: 'email'
  INBOXES: 'inboxes'
  INBOX: 'inbox'
  THREAD: 'thread'
  DRAFT: 'draft'
  BROADCASTS: 'broadcasts'
  AUDIENCES: 'audiences'
  TEMPLATES: 'templates'
  AUTOMATIONS: 'automations'
  AUTOMATION: 'automation'
  EVENTS: 'events'
  DOMAINS: 'domains'
  DOMAIN: 'domain'
  API_KEYS: 'api-keys'
  WEBHOOKS: 'webhooks'
  LOGS: 'logs'
  METRICS: 'metrics'
  SETTINGS: 'settings'
  PROFILE: 'profile'
  RECEIVED: 'received'
  SUPPRESSED: 'suppressed'
  RECEIVED_EMAIL: 'received-email'
  AUDIENCE: 'audience'
  TEMPLATE: 'template'
  BROADCAST: 'broadcast'
  LOG: 'log'
}

export interface DashboardScreenEntry {
  id: DashboardScreen
  title: () => string
  parent?: DashboardScreen
  nav: DashboardScreen
}

export interface DashboardSettingsTabs {
  USAGE: 'usage'
  BILLING: 'billing'
  TEAM: 'team'
  SECURITY: 'security'
  INTEGRATIONS: 'integrations'
  UNSUBSCRIBE_PAGE: 'unsubscribe-page'
  IMPORT: 'import'
  DOCUMENTS: 'documents'
  GENERAL: 'general'
  SERVER: 'server'
}

export interface DashboardSettingsViews {
  CONNECTIONS: 'connections'
  DEVELOPERS: 'developers'
  LIMITS: 'limits'
  MAIL: 'mail'
  MEMBERS: 'members'
  PAYMENTS: 'payments'
  PLAN: 'plan'
  ROLES: 'roles'
  SENDING: 'sending'
  SIGN_UPS: 'sign-ups'
}

export interface DashboardSettingsViewEntry {
  id: DashboardSettingsView
  label: string
  description: string
  icon: Icon
}

export interface DashboardSettingsTabEntry {
  id: DashboardSettingsTab
  label: string
  description?: string
  icon: Icon
  views?: DashboardSettingsViewEntry[]
}

export interface DashboardSettingsPlace {
  entry: DashboardSettingsTabEntry | undefined
  view: DashboardSettingsView | undefined
  viewLabel: string | undefined
  description: string | undefined
  home: boolean
}

export interface DashboardSettingsPageProps {
  description?: ReactNode
  actions?: ReactNode
  toolbar?: ReactNode
  contentLabel?: string
  children: ReactNode
}

export interface DashboardSettingsFrameProps extends DashboardSettingsPageProps {
  place: DashboardSettingsPlace
  className?: string
}

export interface DashboardLatePageProps {
  children: ReactNode
}

export interface DashboardSidebarProps {
  activeId: DashboardScreen
  back: string
  onSearch: () => void
}

export interface DashboardDomainItem {
  id: string
  name: string
  status: NonNullable<BadgeProps['variant']>
  statusLabel: string
  region: string
  created: string
  receives?: boolean
}

export interface DashboardReceivedRow {
  id: string
  from: string
  to: string
  subject: string
  received: string
}

export interface DashboardReceivedFile {
  id: string
  name: string
  type: string
  size: string
  state: DashboardInboundFileState
  reason: string | null
}

export interface DashboardReceivedFilesProps {
  emailId: string
  files: DashboardApiInboundFile[] | undefined
  loading: boolean
}

export interface DashboardReceivedFilesTableProps {
  files: DashboardReceivedFile[] | undefined
  loading: boolean
  asking: string | null
  onDownload: (file: DashboardReceivedFile) => void
  onRemove?: (file: DashboardReceivedFile) => void
  removing?: boolean
  columns?: DataColumn<DashboardReceivedFile>[]
}

export interface DashboardRecord {
  id: string
  type: string
  host: string
  value: string
  priority: string
  ttl: string
  status: NonNullable<BadgeProps['variant']>
  statusLabel: string
}

export interface DashboardDomainRecordProps {
  record: DashboardRecord
}

export interface DashboardDomainRecordsProps {
  records: DashboardRecord[] | undefined
  label: string
  isLoading: boolean
}

export interface DashboardRecordValueProps {
  value: string
  reveal?: boolean
}

export interface DashboardApiKeyFieldsProps {
  name: string
  onName: (name: string) => void
  permission: string
  onPermission: (permission: string) => void
  domain: string
  onDomain: (domain: string) => void
  domains: DesignSystemOption[]
}

export interface DashboardKey {
  id: string
  name: string
  token: string
  permission: string
  domain: string
  lastUsed: string
  created: string
}

export interface DashboardLog {
  id: string
  method: string
  path: string
  status: number
  duration: string
  time: string
  reason?: string
  tool?: string
  test?: boolean
}

export interface DesignSystemDashboardScreen {
  id: DashboardScreen
  title: () => string
  description: () => string
  built: string
}
