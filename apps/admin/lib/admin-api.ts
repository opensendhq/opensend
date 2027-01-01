import { ADMIN_API_ORIGIN, ADMIN_JSON_HEADERS } from '@/constants/admin'
import { adminFetch } from '@/lib/admin-fetch'
import { AdminOutOfReach } from '@/lib/admin-out-of-reach'
import { adminRefusalOf } from '@/lib/admin-refusal'
import type { AdminAnswer, AdminSentBody } from '@/types/types/admin'
import type { AdminQuery } from '@/types/types/admin-data'
import { ADMIN_DEV_CODE_EMAIL_PARAM, ADMIN_METHODS } from '@repo/api/constants/admin'
import { ADMIN_API_PATHS } from '@repo/api/constants/admin-api-paths'
import { fillPath } from '@repo/api/constants/paths'
import type {
  AdminActivityBody,
  AdminActivityRow,
  AdminDomainBody,
  AdminDomainRow,
  AdminDoneBody,
  AdminEmailBody,
  AdminEmailRow,
  AdminEmailsSummary,
  AdminListBody,
  AdminMailboxBody,
  AdminMailboxRow,
  AdminOverviewBody,
  AdminReceivedRow,
  AdminSessionBody,
  AdminSignInOptions,
  AdminSystemMailBody,
  AdminSystemMailFeedRow,
  AdminSystemMailLetterBody,
  AdminSystemMailRow,
  AdminSystemMailsSummary,
  AdminSystemMailWaiting,
  AdminUserBody,
  AdminUserEdit,
  AdminUserRow,
  AdminVisitBody,
  AdminVisitRow,
  AdminVisitsSummary,
  AdminWorkspaceBillingBody,
  AdminWorkspaceBody,
  AdminWorkspaceEdit,
  AdminWorkspaceRow,
} from '@repo/api/types/interfaces/admin-contract'
import { m } from '@repo/messages/paraglide/messages'

const bodyOf = (response: Response): Promise<unknown> => response.json().catch(() => null)

const answerOf = async <T>(response: Response): Promise<AdminAnswer<T>> => {
  const body = await bodyOf(response)
  if (response.ok) return { body: body as T, refusal: null }
  const refusal = adminRefusalOf(body)
  if (!refusal) throw new AdminOutOfReach(m['admin.reach.unexpected'](), body)
  return { body: null, refusal }
}

const read = async <T>(path: string, query: AdminQuery = {}): Promise<AdminAnswer<T>> => {
  const url = new URL(`${ADMIN_API_ORIGIN}${path}`)
  for (const [name, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') url.searchParams.set(name, String(value))
  }
  return answerOf<T>(await adminFetch(url))
}

const sent = async <T>(path: string, body: AdminSentBody): Promise<AdminAnswer<T>> =>
  answerOf<T>(
    await adminFetch(`${ADMIN_API_ORIGIN}${path}`, {
      method: ADMIN_METHODS.POST,
      headers: ADMIN_JSON_HEADERS,
      body: JSON.stringify(body),
    }),
  )

export const adminSessionRead = (): Promise<AdminAnswer<AdminSessionBody>> =>
  read<AdminSessionBody>(ADMIN_API_PATHS.SESSION)

export const adminSignInOptionsRead = (): Promise<AdminAnswer<AdminSignInOptions>> =>
  read<AdminSignInOptions>(ADMIN_API_PATHS.SIGN_IN_OPTIONS)

export const adminCodeSend = (email: string): Promise<AdminAnswer<AdminDoneBody>> =>
  sent<AdminDoneBody>(ADMIN_API_PATHS.AUTH_SEND_CODE, { email })

export const adminCodeEnter = (email: string, otp: string): Promise<AdminAnswer<AdminSessionBody>> =>
  sent<AdminSessionBody>(ADMIN_API_PATHS.AUTH_SIGN_IN_CODE, { email, otp })

export const adminSignOutSend = (): Promise<AdminAnswer<AdminDoneBody>> =>
  sent<AdminDoneBody>(ADMIN_API_PATHS.AUTH_SIGN_OUT, {})

export const adminOverviewRead = (query: AdminQuery): Promise<AdminAnswer<AdminOverviewBody>> =>
  read<AdminOverviewBody>(ADMIN_API_PATHS.OVERVIEW, query)

export const adminUsersRead = (
  query: AdminQuery,
): Promise<AdminAnswer<AdminListBody<AdminUserRow>>> =>
  read<AdminListBody<AdminUserRow>>(ADMIN_API_PATHS.USERS, query)

export const adminUserRead = (id: string): Promise<AdminAnswer<AdminUserBody>> =>
  read<AdminUserBody>(fillPath(ADMIN_API_PATHS.USER, { id }))

export const adminUserVisitsRead = (
  id: string,
  query: AdminQuery,
): Promise<AdminAnswer<AdminListBody<AdminVisitRow>>> =>
  read<AdminListBody<AdminVisitRow>>(fillPath(ADMIN_API_PATHS.USER_VISITS, { id }), query)

export const adminUserActivityRead = (
  id: string,
  query: AdminQuery,
): Promise<AdminAnswer<AdminListBody<AdminActivityRow>>> =>
  read<AdminListBody<AdminActivityRow>>(fillPath(ADMIN_API_PATHS.USER_ACTIVITY, { id }), query)

export const adminActivityRead = (id: string): Promise<AdminAnswer<AdminActivityBody>> =>
  read<AdminActivityBody>(fillPath(ADMIN_API_PATHS.ACTIVITY, { id }))

export const adminWorkspaceBillingRead = (
  id: string,
): Promise<AdminAnswer<AdminWorkspaceBillingBody>> =>
  read<AdminWorkspaceBillingBody>(fillPath(ADMIN_API_PATHS.WORKSPACE_BILLING, { id }))

export const adminWorkspacesRead = (
  query: AdminQuery,
): Promise<AdminAnswer<AdminListBody<AdminWorkspaceRow>>> =>
  read<AdminListBody<AdminWorkspaceRow>>(ADMIN_API_PATHS.WORKSPACES, query)

export const adminWorkspaceRead = (id: string): Promise<AdminAnswer<AdminWorkspaceBody>> =>
  read<AdminWorkspaceBody>(fillPath(ADMIN_API_PATHS.WORKSPACE, { id }))

export const adminEmailsRead = (
  query: AdminQuery,
): Promise<AdminAnswer<AdminListBody<AdminEmailRow>>> =>
  read<AdminListBody<AdminEmailRow>>(ADMIN_API_PATHS.EMAILS, query)

export const adminEmailsSummaryRead = (
  query: AdminQuery,
): Promise<AdminAnswer<AdminEmailsSummary>> =>
  read<AdminEmailsSummary>(ADMIN_API_PATHS.EMAILS_SUMMARY, query)

export const adminEmailRead = (id: string): Promise<AdminAnswer<AdminEmailBody>> =>
  read<AdminEmailBody>(fillPath(ADMIN_API_PATHS.EMAIL, { id }))

export const adminSystemMailsRead = (
  query: AdminQuery,
): Promise<AdminAnswer<AdminListBody<AdminSystemMailRow>>> =>
  read<AdminListBody<AdminSystemMailRow>>(ADMIN_API_PATHS.SYSTEM_MAILS, query)

export const adminSystemMailRead = (id: string): Promise<AdminAnswer<AdminSystemMailBody>> =>
  read<AdminSystemMailBody>(fillPath(ADMIN_API_PATHS.SYSTEM_MAIL, { id }))

export const adminSystemMailsSummaryRead = (
  query: AdminQuery,
): Promise<AdminAnswer<AdminSystemMailsSummary>> =>
  read<AdminSystemMailsSummary>(ADMIN_API_PATHS.SYSTEM_MAILS_SUMMARY, query)

export const adminSystemMailEventsRead = (
  query: AdminQuery,
): Promise<AdminAnswer<AdminListBody<AdminSystemMailFeedRow>>> =>
  read<AdminListBody<AdminSystemMailFeedRow>>(ADMIN_API_PATHS.SYSTEM_MAIL_EVENTS, query)

export const adminSystemMailsWaitingRead = (
  query: AdminQuery,
): Promise<AdminAnswer<AdminListBody<AdminSystemMailWaiting>>> =>
  read<AdminListBody<AdminSystemMailWaiting>>(ADMIN_API_PATHS.SYSTEM_MAILS_WAITING, query)

export const adminLetterRead = (
  id: string,
  query: AdminQuery,
): Promise<AdminAnswer<AdminSystemMailLetterBody>> =>
  read<AdminSystemMailLetterBody>(fillPath(ADMIN_API_PATHS.SYSTEM_MAIL_LETTER, { id }), query)

export const adminWorkspaceSettingsSend = (
  id: string,
  edit: AdminWorkspaceEdit,
): Promise<AdminAnswer<AdminWorkspaceBody>> =>
  sent<AdminWorkspaceBody>(fillPath(ADMIN_API_PATHS.WORKSPACE_SETTINGS, { id }), edit)

export const adminUserProfileSend = (
  id: string,
  edit: AdminUserEdit,
): Promise<AdminAnswer<AdminUserBody>> =>
  sent<AdminUserBody>(fillPath(ADMIN_API_PATHS.USER_PROFILE, { id }), edit)

export const adminDomainsRead = (
  query: AdminQuery,
): Promise<AdminAnswer<AdminListBody<AdminDomainRow>>> =>
  read<AdminListBody<AdminDomainRow>>(ADMIN_API_PATHS.DOMAINS, query)

export const adminDomainRead = (id: string): Promise<AdminAnswer<AdminDomainBody>> =>
  read<AdminDomainBody>(fillPath(ADMIN_API_PATHS.DOMAIN, { id }))

export const adminMailboxesRead = (
  id: string,
  query: AdminQuery,
): Promise<AdminAnswer<AdminListBody<AdminMailboxRow>>> =>
  read<AdminListBody<AdminMailboxRow>>(fillPath(ADMIN_API_PATHS.DOMAIN_MAILBOXES, { id }), query)

export const adminMailboxRead = (
  id: string,
  address: string,
): Promise<AdminAnswer<AdminMailboxBody>> =>
  read<AdminMailboxBody>(fillPath(ADMIN_API_PATHS.DOMAIN_MAILBOX, { id, address }))

export const adminReceivedRead = (
  id: string,
  query: AdminQuery,
): Promise<AdminAnswer<AdminListBody<AdminReceivedRow>>> =>
  read<AdminListBody<AdminReceivedRow>>(fillPath(ADMIN_API_PATHS.DOMAIN_RECEIVED, { id }), query)

export const adminUserTwoFactorOffSend = (
  id: string,
  email: string,
): Promise<AdminAnswer<AdminUserBody>> =>
  sent<AdminUserBody>(fillPath(ADMIN_API_PATHS.USER_TWO_FACTOR_OFF, { id }), { email })

export const adminVisitRead = (id: string): Promise<AdminAnswer<AdminVisitBody>> =>
  read<AdminVisitBody>(fillPath(ADMIN_API_PATHS.VISIT, { id }))

export const adminVisitsRead = (
  query: AdminQuery,
): Promise<AdminAnswer<AdminListBody<AdminVisitRow>>> =>
  read<AdminListBody<AdminVisitRow>>(ADMIN_API_PATHS.VISITS, query)

export const adminVisitsSummaryRead = (
  query: AdminQuery,
): Promise<AdminAnswer<AdminVisitsSummary>> =>
  read<AdminVisitsSummary>(ADMIN_API_PATHS.VISITS_SUMMARY, query)

export const adminDevCodeRead = async (email: string): Promise<string | null> => {
  const url = new URL(`${ADMIN_API_ORIGIN}${ADMIN_API_PATHS.SIGN_IN_DEV_CODE}`)
  url.searchParams.set(ADMIN_DEV_CODE_EMAIL_PARAM, email)
  const body = await bodyOf(await adminFetch(url))
  const code: unknown = body !== null && typeof body === 'object' ? Reflect.get(body, 'code') : null
  return typeof code === 'string' ? code : null
}
