import type {
  DashboardContactRow,
  DashboardPage,
  DashboardRow,
  DashboardUnsubscribePageRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardContactChange } from '#api/types/interfaces/dashboard-automations'
import type {
  DashboardPropertyType,
  DashboardTopicChoice,
  DashboardTopicVisibility,
  DashboardUnsubscribeReason,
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

export interface DashboardUnsubscribeReasons {
  TOO_MANY_EMAILS: 'too_many_emails'
  NOT_FOR_ME: 'not_for_me'
  NEVER_SIGNED_UP: 'never_signed_up'
  OTHER: 'other'
}

export interface DashboardContactWrite extends DashboardContactChange {
  unsubscribeReason?: DashboardUnsubscribeReason | null
}

export interface DashboardUnsubscribeLook {
  accent: string
  name: string
  picture: string | null
  showLogo: boolean
}

export interface DashboardUnsubscribeShown {
  page: DashboardUnsubscribePageRow
  look: DashboardUnsubscribeLook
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

export interface DashboardContactRoom {
  left: boolean
  limit: number | undefined
}

export interface DashboardContactPlacing {
  row: DashboardContactRow | null
  full: boolean
}

export interface DashboardMembersPage extends DashboardPage<DashboardContactRow> {
  read: number
  places?: number[]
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

export interface DashboardTopicTold {
  id: string
  subscription: DashboardTopicChoice
}
