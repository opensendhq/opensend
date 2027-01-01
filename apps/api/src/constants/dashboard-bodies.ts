import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'

export const DASHBOARD_BODY_KEY_ROOT: string = 'bodies'

export const DASHBOARD_BODY_KEY_JOIN: string = '/'

export const DASHBOARD_BODY_TYPE: string = 'application/json'

export const DASHBOARD_BODY_APART_FROM: number = Number.POSITIVE_INFINITY

export const DASHBOARD_BODY_LANES: number = 6

export const DASHBOARD_BODY_PATIENCE_MS: number = 10_000

export const DASHBOARD_BODY_LATE: string = 'The file store took too long over the text of an email.'

export const DASHBOARD_BODY_LOST: string = 'The text of an email is not in the file store.'

export const DASHBOARD_BODY_COLLECTIONS: DashboardCollection[] = [
  DASHBOARD_COLLECTIONS.EMAILS,
  DASHBOARD_COLLECTIONS.INBOUND,
]
