import type {
  DashboardContactRow,
  DashboardPage,
  DashboardRow,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardPropertyType,
  DashboardTopicChoice,
  DashboardTopicVisibility,
} from '#api/types/types/dashboard-people'
import type { DashboardContactStatus } from '#api/types/types/dashboard-sets'

export interface DashboardTopicChoices {
  OPT_IN: 'opt_in'
  OPT_OUT: 'opt_out'
}

export interface DashboardTopicVisibilities {
  PUBLIC: 'public'
  PRIVATE: 'private'
}

export interface DashboardPropertyTypes {
  STRING: 'string'
  NUMBER: 'number'
  BOOLEAN: 'boolean'
}

export interface DashboardMembershipRow extends DashboardRow {
  audienceId: string
  contactId: string
  email: string
  firstName: string
  lastName: string
  status: DashboardContactStatus
}

export interface DashboardContactAliasRow extends DashboardRow {
  contactId: string
}

export interface DashboardPropertiesFit {
  values: Record<string, string | number | boolean | null>
  problem: string | null
}

export interface DashboardUnsubscribeTarget {
  contact: DashboardContactRow
  topicId: string | null
}

export interface DashboardTopicOption {
  id: string
  name: string
  description: string
  on: boolean
}

export interface DashboardMembersQuery {
  status?: DashboardContactStatus
  limit: number
  offset: number
}

export interface DashboardMembersPage extends DashboardPage<DashboardContactRow> {
  read: number
}

export interface DashboardTopicRow extends DashboardRow {
  name: string
  description: string
  defaultSubscription: DashboardTopicChoice
  visibility: DashboardTopicVisibility
}

export interface DashboardContactPropertyRow extends DashboardRow {
  key: string
  type: DashboardPropertyType
  fallback: string | number | boolean | null
}
