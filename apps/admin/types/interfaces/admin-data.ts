import type { AdminAnswer } from '@/types/types/admin'
import type { AdminListWindow, AdminQuery, AdminTimeKind } from '@/types/types/admin-data'
import type {
  AdminChange,
  AdminCount,
  AdminDomainBody,
  AdminEmailBody,
  AdminEmailsSummary,
  AdminSender,
  AdminSystemMailBody,
  AdminSystemMailsSummary,
  AdminSendingBody,
  AdminUserBody,
  AdminVisitBody,
  AdminVisitsSummary,
  AdminWorkspaceBody,
} from '@repo/api/types/interfaces/admin-contract'
import type { DesignSystemOption } from '@repo/app/types/interfaces/design-system'
import type { TimeFilterValues } from '@repo/ui/types/interfaces/analytics'
import type { PageSize } from '@repo/ui/types/types/lib'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'
import type { BadgeProps } from '@repo/ui/types/interfaces/ui'
import type { PageTabItem } from '@repo/ui/types/types/ui'
import type { ReactNode } from 'react'

export interface AdminQueryKeys {
  OVERVIEW: string
  USERS: string
  USER: string
  USER_VISITS: string
  WORKSPACES: string
  WORKSPACE: string
  VISITS: string
  VISITS_SUMMARY: string
  VISIT: string
  EMAILS: string
  EMAILS_SUMMARY: string
  EMAIL: string
  SYSTEM_MAILS: string
  SYSTEM_MAILS_SUMMARY: string
  SYSTEM_MAILS_WAITING: string
  SYSTEM_MAIL_EVENTS: string
  SYSTEM_MAIL: string
  LETTER: string
  DOMAINS: string
  DOMAIN: string
  DOMAIN_MAILBOXES: string
  MAILBOX: string
  DOMAIN_RECEIVED: string
  USER_ACTIVITY: string
  ACTIVITY: string
  WORKSPACE_BILLING: string
}

export interface AdminPageParams {
  PAGE: string
  SIZE: string
  TAB: string
}

export interface AdminListState {
  query: string
  setQuery: (query: string) => void
  search: string
  page: number
  setPage: (page: number) => void
  pageSize: PageSize
  setPageSize: (size: PageSize) => void
  window: AdminListWindow
  filterOf: (name: string) => string
  setFilter: (name: string, value: string) => void
  narrowed: boolean
}

export interface AdminTimeState {
  value: TimeFilterValues
  setValue: (next: TimeFilterValues) => void
  query: AdminQuery
  chosen: boolean
}

export interface AdminTimeFilterProps {
  label: string
  time: AdminTimeState
  kind: AdminTimeKind
  toolbar?: boolean
}

export interface AdminPagerProps {
  list: AdminListState
  total: number | undefined
  failed: boolean
  noun: string
}

export interface AdminLook {
  label: () => string
  badge: BadgeProps['variant']
}

export interface AdminFactsProps {
  items: PropertyListItem[]
  columns?: number
}

export interface AdminEntityPageProps<Value extends string> {
  eyebrow: string
  description: string
  title: string | undefined
  badges?: ReactNode
  loadingTitle: string
  facts: PropertyListItem[] | null
  factColumns?: number
  figures?: ReactNode
  actions?: ReactNode
  tabs?: PageTabItem<Value>[]
  tabsLabel?: string
  tab?: Value
  onTab?: (value: Value) => void
  overview?: Value
  children: ReactNode
}

export interface AdminEntityMissingProps {
  eyebrow: string
  title: string
  description: string
  backLabel: string
  backHref: string
}

export interface AdminEntityFailedProps {
  eyebrow: string
  message: string
  backLabel: string
  backHref: string
  onRetry: () => void
}

export interface AdminSharePanelProps {
  title: string
  hint: string
  rows: AdminCount[]
  labelOf: (id: string) => string
  loading: boolean
  action?: ReactNode
}

export interface AdminUserPartProps {
  user: AdminUserBody | undefined
  loading: boolean
}

export interface AdminUserVisitsProps {
  userId: string
}

export interface AdminVisitNetworkProps {
  visit: AdminVisitBody | undefined
  loading: boolean
}

export interface AdminWorkspacePartProps {
  workspace: AdminWorkspaceBody | undefined
  loading: boolean
}

export interface AdminDomainPartProps {
  domain: AdminDomainBody | undefined
  loading: boolean
}

export interface AdminDomainListProps {
  domainId: string
}

export interface AdminReceivedListProps {
  domainId: string
  mailbox?: string
}

export interface AdminSendingProps {
  sending: AdminSendingBody | undefined
  loading: boolean
  description: string
}

export interface AdminSendingChartProps {
  sending: AdminSendingBody | undefined
}

export interface AdminSendersProps {
  senders: AdminSender[] | undefined
  loading: boolean
  wide?: boolean
}

export interface AdminSendsOverviewProps {
  summary: AdminEmailsSummary | undefined
  loading: boolean
  failure: string
  onRetry: () => void
}

export interface AdminFactLinkProps {
  to: string
  children: ReactNode
}

export interface AdminEmailListProps {
  workspaceId?: string
}

export interface AdminWorkspaceSettingsFormProps {
  workspace: AdminWorkspaceBody
}

export interface AdminUserProfileFormProps {
  user: AdminUserBody
}

export interface AdminChangesProps {
  changes: AdminChange[]
}

export interface AdminEditOptions<Body, Edit> {
  send: (edit: Edit) => Promise<AdminAnswer<Body>>
  queryKey: readonly unknown[]
  fields: string[]
  savedTitle?: () => string
  savedDescription?: () => string
}

export interface AdminUserSecurityProps {
  user: AdminUserBody
}

export interface AdminEditState<Edit> {
  save: (edit: Edit) => void
  saving: boolean
  problems: Record<string, string>
  clear: (field: string) => void
}

export interface AdminFigure {
  id: string
  label: string
  value: string
  detail: string
}

export interface AdminDayValue {
  day: string
  value: number
}

export interface AdminParamsState {
  params: URLSearchParams
  change: (changes: Record<string, string>) => void
}

export interface AdminTabState<Value extends string> {
  tab: Value
  setTab: (value: Value) => void
}

export interface AdminFiguresProps {
  figures: AdminFigure[]
  loading: boolean
  className: string
}

export interface AdminLoadFailedProps {
  message: string
  onRetry: () => void
}

export interface AdminDayChartProps {
  title: string
  hint: string
  days: AdminDayValue[]
}

export interface AdminFilterSection {
  name: string
  title: string
  options: DesignSystemOption[]
}

export interface AdminFilterMenuProps {
  label: string
  list: AdminListState
  sections: AdminFilterSection[]
}

export interface AdminVisitsOverviewProps {
  data: AdminVisitsSummary | undefined
  loading: boolean
  failure: string
  onRetry: () => void
}

export interface AdminVisitsListProps {
  time: AdminTimeState
  countries: string[]
}

export interface AdminSendPartProps {
  email: AdminEmailBody | undefined
  loading: boolean
}

export interface AdminSystemMailListProps {
  recipient?: string
  workspaceId?: string
  letter?: string
}

export interface AdminSystemMailsOverviewProps extends AdminSystemMailsPartProps {
  time: TimeFilterValues
}

export interface AdminSystemMailsPartProps {
  summary: AdminSystemMailsSummary | undefined
  loading: boolean
  failure: string
  onRetry: () => void
}

export interface AdminWorkspaceMailProps {
  workspaceId: string
}

export interface AdminMailPart {
  subject: string
  html: string | null
  text: string | null
}

export interface AdminMailPartProps {
  email: AdminMailPart | undefined
  loading: boolean
}

export interface AdminSendPreviewProps extends AdminMailPartProps {
  ours?: boolean
}

export interface AdminSystemMailPartProps {
  email: AdminSystemMailBody | undefined
  loading: boolean
}
