import { DASHBOARD_RESEND_ERRORS, DASHBOARD_RESEND_PAGE_SIZE } from '#api/constants/dashboard-resend'
import {
  DASHBOARD_RESEND_CURSOR_GONE,
  DASHBOARD_RESEND_CURSOR_ONE,
  DASHBOARD_RESEND_LIMIT_DIGITS,
  DASHBOARD_RESEND_LIMIT_MAX,
  DASHBOARD_RESEND_LIMIT_SHAPE,
} from '#api/constants/dashboard-resend-inboxes'
import { DASHBOARD_COLLECTIONS, DASHBOARD_OBJECTS } from '#api/constants/dashboard-sets'
import { draftNamed } from '#api/lib/dashboard/drafts'
import { missingBecause, notFound } from '#api/lib/dashboard/errors'
import { inboxNamed, threadNamed } from '#api/lib/dashboard/inbox-access'
import { resendFault, type DashboardResendError } from '#api/lib/dashboard/resend-faults'
import { bareAddressOf, holdsOneAddress } from '#api/lib/dashboard/mail-address'
import type { DashboardContext } from '#api/types/interfaces/dashboard'
import type {
  DashboardAnsweredEmail,
  DashboardInboxDraftRow,
  DashboardInboxPlaced,
} from '#api/types/interfaces/dashboard-inboxes'
import type {
  DashboardResendCursor,
  DashboardResendRequest,
} from '#api/types/interfaces/dashboard-resend'
import type { DashboardRows } from '#api/types/types/dashboard'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'

export const resendInvalid = (message: string): DashboardResendError =>
  resendFault(DASHBOARD_RESEND_ERRORS.VALIDATION_ERROR, message)

export const resendParam = ({ params }: DashboardResendRequest, name: string): string =>
  params[name] ?? ''

export const threadHere = async (
  context: DashboardContext,
  inboxKey: string,
  id: string,
): Promise<DashboardInboxPlaced> => {
  const [inbox, thread] = await Promise.all([
    inboxNamed(context, inboxKey),
    threadNamed(context, id),
  ])
  if (thread.inboxId !== inbox.id) throw notFound(DASHBOARD_OBJECTS.THREAD, id)
  return { inbox, thread }
}

export const emailHere = async (
  context: DashboardContext,
  inboxKey: string,
  threadId: string,
  id: string,
): Promise<DashboardAnsweredEmail> => {
  const { store, actor } = context
  const [placed, link] = await Promise.all([
    threadHere(context, inboxKey, threadId),
    store.get(DASHBOARD_COLLECTIONS.INBOX_EMAILS, actor.workspaceId, id),
  ])
  if (link?.threadId !== placed.thread.id) throw notFound(DASHBOARD_OBJECTS.THREAD_EMAIL, id)
  return { ...placed, link }
}

export const draftHere = async (
  context: DashboardContext,
  inboxKey: string,
  id: string,
): Promise<DashboardInboxDraftRow> => {
  const [inbox, draft] = await Promise.all([
    inboxNamed(context, inboxKey),
    draftNamed(context, id),
  ])
  if (draft.inboxId !== inbox.id) throw notFound(DASHBOARD_OBJECTS.DRAFT, id)
  return draft
}

export const cursorHere = async <Name extends DashboardCollection>(
  { store, actor }: DashboardContext,
  collection: Name,
  { after, before }: DashboardResendCursor,
  owns: (row: DashboardRows[Name]) => boolean,
): Promise<void> => {
  const id = after ?? before
  if (id === undefined) return
  const row = await store.get(collection, actor.workspaceId, id)
  if (!row || !owns(row)) throw missingBecause(DASHBOARD_RESEND_CURSOR_GONE)
}

const limitOf = (limit: string | undefined): number => {
  if (limit === undefined) return DASHBOARD_RESEND_PAGE_SIZE
  const wanted = DASHBOARD_RESEND_LIMIT_DIGITS.test(limit) ? Number(limit) : 0
  if (wanted < 1 || wanted > DASHBOARD_RESEND_LIMIT_MAX) {
    throw resendInvalid(DASHBOARD_RESEND_LIMIT_SHAPE)
  }
  return wanted
}

export const resendCursorOf = ({ query }: DashboardResendRequest): DashboardResendCursor => {
  const { after, before } = query
  if (after && before) throw resendInvalid(DASHBOARD_RESEND_CURSOR_ONE)
  return {
    limit: limitOf(query.limit),
    ...(after ? { after } : {}),
    ...(before ? { before } : {}),
  }
}

const personOf = (value: unknown): unknown =>
  typeof value === 'string' && holdsOneAddress(value) ? bareAddressOf(value) : value

export const resendPeopleOf = (value: unknown): unknown =>
  Array.isArray(value) ? value.map(personOf) : personOf(value)
