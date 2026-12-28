import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_RESEND_DRAFT_BLANK,
  DASHBOARD_RESEND_DRAFT_PAIR,
  DASHBOARD_RESEND_INBOX_OBJECTS,
} from '#api/constants/dashboard-resend-inboxes'
import { DASHBOARD_COLLECTIONS, DASHBOARD_HTTP_METHODS } from '#api/constants/dashboard-sets'
import { draftsSend, sendDraft } from '#api/lib/dashboard/draft-send'
import {
  draftLeftBlank,
  draftOpened,
  draftsCreate,
  draftsGet,
  draftShown,
  draftsList,
  draftsRemove,
  draftsUpdate,
  listDrafts,
  removeDraft,
  updateDraft,
} from '#api/lib/dashboard/drafts'
import { invalidBecause } from '#api/lib/dashboard/errors'
import { inboxNamed } from '#api/lib/dashboard/inbox-access'
import { resendIdempotency } from '#api/lib/dashboard/resend-emails'
import { DashboardResendMade, resendRoute } from '#api/lib/dashboard/resend-faults'
import { resendDraftFilesOf } from '#api/lib/dashboard/resend-files'
import {
  cursorHere,
  draftHere,
  emailHere,
  resendCursorOf,
  resendInvalid,
  resendParam,
  resendPeopleOf,
} from '#api/lib/dashboard/resend-inbox-access'
import { resendDraftItemOf, resendDraftOf } from '#api/lib/dashboard/resend-inbox-shapes'
import {
  resendBody,
  resendFilled,
  resendGiven,
  resendGone,
  resendListed,
} from '#api/lib/dashboard/resend-shared'
import type {
  DashboardResendDraftPlace,
  DashboardResendRequest,
  DashboardResendRoute,
  DashboardResendSent,
} from '#api/types/interfaces/dashboard-resend'

const { DRAFT } = DASHBOARD_RESEND_INBOX_OBJECTS

const inboxOf = (request: DashboardResendRequest): string => resendParam(request, 'inbox')

const draftOf = (request: DashboardResendRequest): string => resendParam(request, 'draft')

const placeOf = (request: DashboardResendRequest): DashboardResendDraftPlace | null => {
  const body = resendBody(request)
  const thread = resendGiven(body.thread_id)
  const email = resendGiven(body.reply_to_email_id)
  if (thread === undefined && email === undefined) return null
  if (typeof thread !== 'string' || typeof email !== 'string') {
    throw resendInvalid(DASHBOARD_RESEND_DRAFT_PAIR)
  }
  return { thread, email }
}

const clearedTo =
  (empty: unknown) =>
  (value: unknown): unknown =>
    value === null ? empty : value

export const resendDraftRoutes = (): DashboardResendRoute[] => [
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_INBOX_DRAFTS,
    draftsList,
    async (request, call) => {
      const cursor = resendCursorOf(request)
      const page = await call({ inbox: inboxOf(request), ...cursor }, async (context, input) => {
        const inbox = await inboxNamed(context, inboxOf(request))
        const [listed] = await Promise.all([
          listDrafts(context, input),
          cursorHere(
            context,
            DASHBOARD_COLLECTIONS.INBOX_DRAFTS,
            cursor,
            ({ inboxId }) => inboxId === inbox.id,
          ),
        ])
        return listed
      })
      return resendListed(page, resendDraftItemOf)
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_INBOX_DRAFTS,
    draftsCreate,
    async (request, call) => {
      const body = resendBody(request)
      const place = placeOf(request)
      const draft = resendFilled({
        inbox: inboxOf(request),
        email: place?.email,
        to: resendPeopleOf(body.to ?? undefined),
        cc: resendPeopleOf(resendGiven(body.cc)),
        bcc: resendPeopleOf(resendGiven(body.bcc)),
        subject: body.subject ?? undefined,
        html: body.html ?? undefined,
        text: body.text ?? undefined,
        attachments: resendDraftFilesOf(body.attachments),
        idempotencyKey: await resendIdempotency(request.headers),
      })
      let made = false
      const { id } = await call(draft, async (context, input) => {
        if (place) await emailHere(context, inboxOf(request), place.thread, place.email)
        const opened = await draftOpened(context, input, true)
        made = opened.made
        return draftShown(context, opened.draft)
      })
      const answer = { object: DRAFT, id }
      return made ? new DashboardResendMade(answer) : answer
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_INBOX_DRAFT,
    draftsGet,
    async (request, call) =>
      resendDraftOf(
        await call({ id: draftOf(request) }, async (context, { id }) =>
          draftShown(context, await draftHere(context, inboxOf(request), id)),
        ),
      ),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.PATCH,
    API_PATHS.DASHBOARD_RESEND_INBOX_DRAFT,
    draftsUpdate,
    async (request, call) => {
      const body = resendBody(request)
      const nobody = clearedTo([])
      const change = resendFilled({
        id: draftOf(request),
        to: resendPeopleOf(nobody(body.to)),
        cc: resendPeopleOf(nobody(body.cc)),
        bcc: resendPeopleOf(nobody(body.bcc)),
        subject: clearedTo('')(body.subject),
        html: body.html,
        text: body.text,
        attachments:
          body.attachments === undefined ? undefined : (resendDraftFilesOf(body.attachments) ?? []),
      })
      const { id } = await call(change, async (context, input) => {
        const draft = await draftHere(context, inboxOf(request), input.id)
        if (draftLeftBlank(draft, input)) throw invalidBecause(DASHBOARD_RESEND_DRAFT_BLANK)
        return updateDraft(context, input)
      })
      return { object: DRAFT, id }
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.DELETE,
    API_PATHS.DASHBOARD_RESEND_INBOX_DRAFT,
    draftsRemove,
    async (request, call) => {
      const { id } = await call({ id: draftOf(request) }, async (context, input) => {
        await draftHere(context, inboxOf(request), input.id)
        return removeDraft(context, input)
      })
      return resendGone(DRAFT, id)
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_INBOX_DRAFT_SEND,
    draftsSend,
    async (request, call): Promise<DashboardResendSent> => {
      const letter = resendFilled({
        id: draftOf(request),
        headers: resendBody(request).headers ?? undefined,
        idempotencyKey: await resendIdempotency(request.headers),
      })
      const { id } = await call(letter, async (context, input) => {
        await draftHere(context, inboxOf(request), input.id)
        return sendDraft(context, input)
      })
      return { id }
    },
  ),
]
