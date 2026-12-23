import { MAX_PASSWORD_LENGTH } from '#api/constants/auth'
import { APP_PATHS } from '#api/constants/app-paths'
import {
  DASHBOARD_DAY_MS,
  DASHBOARD_INVITATION_DAYS,
  DASHBOARD_NAME_MAX,
} from '#api/constants/dashboard'
import {
  DASHBOARD_AUTH_MESSAGES,
  DASHBOARD_INSTANCE_PROBLEMS,
  DASHBOARD_INVITATION_CREATED,
  DASHBOARD_INVITATION_STATUS,
  DASHBOARD_INVITATION_TOKEN_MAX,
  DASHBOARD_INVITATION_TOKEN_PARAM,
  DASHBOARD_INVITATION_TOKEN_PARTS,
  DASHBOARD_INVITATION_TOKEN_SPLIT,
  DASHBOARD_PASSWORD_INPUT_MAX,
  dashboardInvitationSigned,
} from '#api/constants/dashboard-auth'
import {
  DASHBOARD_AUTH_REFUSALS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_MEMBER_STATUSES,
} from '#api/constants/dashboard-sets'
import { PRODUCT_NAME } from '#api/constants/product-config'
import { isoOf } from '#api/lib/dashboard/page'
import { sameText } from '#api/lib/dashboard/seal'
import { unmetPasswordRules } from '#api/lib/password-policy'
import type {
  DashboardAuth,
  DashboardInvitationAnswer,
  DashboardInvitationDetails,
  DashboardInvitationFound,
  DashboardMemberRow,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardAuthRefusal } from '#api/types/types/dashboard-sets'
import { z } from 'zod'

export const passwordProblems = (password: string): string[] => {
  const unmet = unmetPasswordRules(password).map((rule) =>
    DASHBOARD_INSTANCE_PROBLEMS.rule(rule.label),
  )
  if (password.length <= MAX_PASSWORD_LENGTH) return unmet
  return [...unmet, DASHBOARD_INSTANCE_PROBLEMS.tooLong(MAX_PASSWORD_LENGTH)]
}

export const invitationInput = z.object({
  token: z.string().min(1).max(DASHBOARD_INVITATION_TOKEN_MAX),
  password: z.string().min(1).max(DASHBOARD_PASSWORD_INPUT_MAX),
  name: z.string().trim().max(DASHBOARD_NAME_MAX).optional(),
})

const waiting = (row: DashboardMemberRow): boolean =>
  row.status === DASHBOARD_MEMBER_STATUSES.INVITED && row.userId === null && row.invitedAt !== null

const signatureOf = (ports: DashboardPorts, row: DashboardMemberRow): Promise<string> =>
  ports.sign(dashboardInvitationSigned(row.workspaceId, row.id, row.email, row.invitedAt ?? 0))

const expiryOf = (row: DashboardMemberRow): number =>
  (row.invitedAt ?? 0) + DASHBOARD_INVITATION_DAYS * DASHBOARD_DAY_MS

export const invitationUrlOf = async (
  ports: DashboardPorts,
  row: DashboardMemberRow,
): Promise<string | null> => {
  if (!ports.passwords || !ports.appUrl || !waiting(row)) return null
  if (ports.now() >= expiryOf(row)) return null
  const signature = await signatureOf(ports, row)
  if (!signature) return null
  const url = new URL(`${ports.appUrl}${APP_PATHS.DASHBOARD_INVITATION}`)
  url.searchParams.set(
    DASHBOARD_INVITATION_TOKEN_PARAM,
    [row.workspaceId, row.id, signature].join(DASHBOARD_INVITATION_TOKEN_SPLIT),
  )
  return url.toString()
}

const invitationOf = async (
  store: DashboardStore,
  ports: DashboardPorts,
  token: string,
): Promise<DashboardInvitationFound | DashboardAuthRefusal> => {
  const parts = token.split(DASHBOARD_INVITATION_TOKEN_SPLIT)
  const [workspaceId = '', memberId = '', signature = ''] = parts
  if (parts.length !== DASHBOARD_INVITATION_TOKEN_PARTS || !workspaceId || !memberId) {
    return DASHBOARD_AUTH_REFUSALS.INVITATION_GONE
  }
  const member = await store.get(DASHBOARD_COLLECTIONS.MEMBERS, workspaceId, memberId)
  if (!member || !waiting(member)) return DASHBOARD_AUTH_REFUSALS.INVITATION_GONE
  const expected = await signatureOf(ports, member)
  if (!expected || !sameText(expected, signature)) return DASHBOARD_AUTH_REFUSALS.INVITATION_GONE
  const expiresAt = expiryOf(member)
  if (ports.now() >= expiresAt) return DASHBOARD_AUTH_REFUSALS.INVITATION_EXPIRED
  const workspace = await store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId)
  return { member, workspace: workspace?.name ?? PRODUCT_NAME, expiresAt }
}

const refusedWith = (
  code: DashboardAuthRefusal,
  problems: string[] = [],
): DashboardInvitationAnswer => ({
  status: DASHBOARD_INVITATION_STATUS[code] ?? DASHBOARD_INVITATION_STATUS.invitation_gone ?? 0,
  body: { code, message: DASHBOARD_AUTH_MESSAGES[code] ?? code, problems },
})

export const invitationDetails = async (
  store: DashboardStore,
  ports: DashboardPorts,
  auth: DashboardAuth | null,
  token: string,
): Promise<DashboardInvitationAnswer> => {
  if (!ports.passwords || !auth) return refusedWith(DASHBOARD_AUTH_REFUSALS.INVITATION_GONE)
  const found = await invitationOf(store, ports, token)
  if (typeof found === 'string') return refusedWith(found)
  const details: DashboardInvitationDetails = {
    email: found.member.email,
    workspace: found.workspace,
    role: found.member.role,
    invitedBy: found.member.invitedBy,
    expiresAt: isoOf(found.expiresAt),
    known: Boolean(await auth.userByEmail(found.member.email)),
  }
  return { status: 200, body: { ...details } }
}

export const acceptInvitation = async (
  store: DashboardStore,
  ports: DashboardPorts,
  auth: DashboardAuth | null,
  input: z.output<typeof invitationInput>,
): Promise<DashboardInvitationAnswer> => {
  if (!ports.passwords || !auth) return refusedWith(DASHBOARD_AUTH_REFUSALS.INVITATION_GONE)
  const found = await invitationOf(store, ports, input.token)
  if (typeof found === 'string') return refusedWith(found)
  const problems = passwordProblems(input.password)
  if (problems.length > 0) return refusedWith(DASHBOARD_AUTH_REFUSALS.PASSWORD_WEAK, problems)
  const user = await auth.createUser({
    email: found.member.email,
    password: input.password,
    name: input.name,
    joining: found.member,
  })
  if (!user) return refusedWith(DASHBOARD_AUTH_REFUSALS.ACCOUNT_EXISTS)
  return { status: DASHBOARD_INVITATION_CREATED, body: { email: user.email } }
}
