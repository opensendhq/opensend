import { DASHBOARD_USAGE_FIELD } from '#api/constants/dashboard'
import {
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_ERROR_CODES,
  DASHBOARD_NAMESPACES,
} from '#api/constants/dashboard-sets'
import type { DashboardRefusalDetail } from '#api/types/interfaces/dashboard'
import type {
  DashboardCollection,
  DashboardEffect,
  DashboardNamespace,
} from '#api/types/types/dashboard-sets'

export const DASHBOARD_TEXT_USAGE: string = 'text'

export const DASHBOARD_TEXT_FIELD: string = `${DASHBOARD_USAGE_FIELD}.${DASHBOARD_TEXT_USAGE}`

export const DASHBOARD_TEXT_PLAN_FIELD: string = 'plan.id'

export const DASHBOARD_TEXT_MEGABYTES: number = 250

export const DASHBOARD_TEXT_MONTH_MAX: number = DASHBOARD_TEXT_MEGABYTES * 1_000_000

export const DASHBOARD_TEXT_HEAVY: number = 1_024

export const DASHBOARD_TEXT_COUNTED: number = 16_384

export const DASHBOARD_TEXT_PER_CHARACTER: number = 4

export const DASHBOARD_TEXT_REQUEST_MAX: number = 2_000_000

export const DASHBOARD_TEXT_RUN_WAIT_MS: number = 3_600_000

export const DASHBOARD_TEXT_LOG_SCOPE: string = 'dashboard-text'

export const DASHBOARD_TEXT_UNCOUNTED: DashboardCollection[] = [
  DASHBOARD_COLLECTIONS.INBOUND,
  DASHBOARD_COLLECTIONS.INBOX_THREADS,
  DASHBOARD_COLLECTIONS.INBOX_EMAILS,
]

export const DASHBOARD_TEXT_PAYER_FIELD: string = 'activeWorkspaceId'

export const DASHBOARD_TEXT_EFFECTS: DashboardEffect[] = [
  DASHBOARD_EFFECTS.WRITE,
  DASHBOARD_EFFECTS.SEND,
]

export const DASHBOARD_TEXT_OPEN: DashboardNamespace[] = [
  DASHBOARD_NAMESPACES.ACCOUNT,
  DASHBOARD_NAMESPACES.BILLING,
  DASHBOARD_NAMESPACES.MEMBERS,
  DASHBOARD_NAMESPACES.SUPPRESSIONS,
  DASHBOARD_NAMESPACES.WORKSPACE,
]

export const DASHBOARD_TEXT_OPEN_METHODS: string[] = [
  `${DASHBOARD_NAMESPACES.AUTOMATIONS}.${DASHBOARD_CALLS.PAUSE}`,
  `${DASHBOARD_NAMESPACES.CONTACTS}.${DASHBOARD_CALLS.UPDATE}`,
]

export const DASHBOARD_TEXT_SPENT: DashboardRefusalDetail = {
  kind: DASHBOARD_ERROR_CODES.LIMIT_REACHED,
  message: `A workspace on the free plan may write ${DASHBOARD_TEXT_MEGABYTES} MB a month, and this one has: its emails, templates, contacts, events and logs, and what those start. Reading and deleting still work, and the count starts again on the first of the month. A paid plan has no such limit.`,
  messageKey: 'errors.dashboard.textSpent',
}

export const DASHBOARD_DATABASE_MAX_BYTES: number = 10_000_000_000

export const DASHBOARD_DATABASE_CROWDED_SHARE: number = 0.8

export const DASHBOARD_DATABASE_CROWDED: number =
  DASHBOARD_DATABASE_MAX_BYTES * DASHBOARD_DATABASE_CROWDED_SHARE

export const DASHBOARD_DATABASE_NOTICE_KIND: string = 'database_crowded'

export const DASHBOARD_DATABASE_SHARE_SLOT: string = 'share'

export const DASHBOARD_DATABASE_REFUSAL: DashboardRefusalDetail = {
  kind: DASHBOARD_ERROR_CODES.LIMIT_REACHED,
  message:
    'The service is short of room, so a workspace on the free plan can write nothing new for now. Reading and deleting still work. Try again later, or write to support.',
  messageKey: 'errors.dashboard.serviceCrowded',
}
