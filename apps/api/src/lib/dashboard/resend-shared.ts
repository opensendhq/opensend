import {
  DASHBOARD_RESEND_ERRORS,
  DASHBOARD_RESEND_PAGE_SIZE,
  dashboardResendUnsupported,
} from '#api/constants/dashboard-resend'
import { DASHBOARD_COLLECTIONS, DASHBOARD_OBJECTS } from '#api/constants/dashboard-sets'
import { resendFault } from '#api/lib/dashboard/resend-faults'
import type { DashboardStore } from '#api/types/interfaces/dashboard'
import type {
  DashboardResendPage,
  DashboardResendRequest,
} from '#api/types/interfaces/dashboard-resend'

export const resendRecord = (value: unknown): Record<string, unknown> | null =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null

export const resendFilled = (entries: Record<string, unknown>): Record<string, unknown> =>
  Object.fromEntries(Object.entries(entries).filter(([, value]) => value !== undefined))

export const resendGiven = (value: unknown): unknown =>
  value === null || value === '' || (Array.isArray(value) && value.length === 0)
    ? undefined
    : value

export const resendBody = (request: DashboardResendRequest): Record<string, unknown> =>
  resendRecord(request.body) ?? {}

export const resendPaging = (request: DashboardResendRequest): Record<string, unknown> =>
  resendFilled({
    limit: request.query.limit ?? DASHBOARD_RESEND_PAGE_SIZE,
    after: request.query.after,
    before: request.query.before,
  })

export const resendListed = <Item>(
  page: DashboardResendPage<Item>,
  shape: (item: Item) => unknown,
): Record<string, unknown> => ({
  object: DASHBOARD_OBJECTS.LIST,
  has_more: page.hasMore,
  data: page.data.map(shape),
})

export const resendGone = (object: string, id: string): Record<string, unknown> => ({
  object,
  id,
  deleted: true,
})

export const resendRefusedFields = (
  body: Record<string, unknown>,
  fields: readonly string[],
): void => {
  const given = fields.find((field) => resendGiven(body[field]) !== undefined)
  if (given) {
    throw resendFault(DASHBOARD_RESEND_ERRORS.INVALID_PARAMETER, dashboardResendUnsupported(given))
  }
}

export const templateIdNamed = async (
  store: DashboardStore,
  workspaceId: string,
  identifier: string,
): Promise<string> => {
  if (await store.get(DASHBOARD_COLLECTIONS.TEMPLATES, workspaceId, identifier)) return identifier
  const aliased = await store.list(DASHBOARD_COLLECTIONS.TEMPLATES, {
    workspaceId,
    filters: { alias: identifier },
    limit: 1,
    offset: 0,
  })
  return aliased.rows[0]?.id ?? identifier
}
