import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_INBOX_FOLDERS } from '#api/constants/dashboard-inboxes'
import {
  DASHBOARD_RESEND_INBOX_OBJECTS,
  DASHBOARD_RESEND_LABELS_ADDED,
  DASHBOARD_RESEND_LABELS_SHAPE,
  DASHBOARD_RESEND_THREAD_CHANGE,
  DASHBOARD_RESEND_THREAD_EMAILS_MAX,
  DASHBOARD_RESEND_THREAD_LABELS_ADDED,
  dashboardResendLabelGone,
} from '#api/constants/dashboard-resend-inboxes'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_OBJECTS,
} from '#api/constants/dashboard-sets'
import { missingBecause } from '#api/lib/dashboard/errors'
import { inboxNamed, labelNamed } from '#api/lib/dashboard/inbox-access'
import { threadEmailViewOf } from '#api/lib/dashboard/inbox-views'
import { resendIdempotency } from '#api/lib/dashboard/resend-emails'
import { resendRoute } from '#api/lib/dashboard/resend-faults'
import { resendFilesOf } from '#api/lib/dashboard/resend-files'
import {
  cursorHere,
  emailHere,
  resendCursorOf,
  resendInvalid,
  resendParam,
  resendPeopleOf,
  threadHere,
} from '#api/lib/dashboard/resend-inbox-access'
import {
  resendThreadEmailOf,
  resendThreadFoundOf,
  resendThreadItemOf,
  resendThreadOf,
} from '#api/lib/dashboard/resend-inbox-shapes'
import {
  resendBody,
  resendFilled,
  resendGiven,
  resendListed,
} from '#api/lib/dashboard/resend-shared'
import { resendThreadCursorOf, resendWantedOf } from '#api/lib/dashboard/resend-thread-search'
import { threadBodies } from '#api/lib/dashboard/thread-bodies'
import {
  forwardThread,
  replyThread,
  threadsForward,
  threadsReply,
} from '#api/lib/dashboard/thread-send'
import {
  foundThreads,
  listThreadEmails,
  threadShown,
  threadsEmails,
  threadsGet,
  threadsList,
  threadsUpdate,
  updateThread,
} from '#api/lib/dashboard/threads'
import type { DashboardContext, DashboardMethod } from '#api/types/interfaces/dashboard'
import type { DashboardInboxRow } from '#api/types/interfaces/dashboard-inboxes'
import type {
  DashboardResendRequest,
  DashboardResendRoute,
  DashboardResendSent,
} from '#api/types/interfaces/dashboard-resend'
import type { z } from 'zod'

const inboxOf = (request: DashboardResendRequest): string => resendParam(request, 'inbox')

const threadOf = (request: DashboardResendRequest): string => resendParam(request, 'thread')

const emailOf = (request: DashboardResendRequest): string => resendParam(request, 'email')

const labelIdsHere = (inbox: DashboardInboxRow, ids: readonly string[]): string[] =>
  ids.map((id) => {
    const label = labelNamed(inbox.labels, id)
    if (!label) throw missingBecause(dashboardResendLabelGone(id))
    return label.id
  })

const threadsFound = async (
  request: DashboardResendRequest,
  call: (
    input: unknown,
    run: DashboardMethod<typeof threadsList.input, typeof threadsList.output>['run'],
  ) => Promise<z.output<typeof threadsList.output>>,
  searches: boolean,
): Promise<z.output<typeof threadsList.output>> => {
  const cursor = resendThreadCursorOf(request)
  const { labels, ...wanted } = resendWantedOf(request, searches)
  return call({ inbox: inboxOf(request), ...cursor }, async (context, input) => {
    const inbox = await inboxNamed(context, inboxOf(request))
    const labelIds = labelIdsHere(inbox, labels)
    const [found] = await Promise.all([
      foundThreads(context, { ...wanted, inbox, labelIds, assigneeId: null }, input),
      cursorHere(
        context,
        DASHBOARD_COLLECTIONS.INBOX_THREADS,
        cursor,
        ({ inboxId }) => inboxId === inbox.id,
      ),
    ])
    return found
  })
}

const updatedHere =
  (request: DashboardResendRequest) =>
  async (context: DashboardContext, input: z.output<typeof threadsUpdate.input>) => {
    await threadHere(context, inboxOf(request), input.id)
    return updateThread(context, input)
  }

const labelsGiven = (request: DashboardResendRequest, adds: boolean): string[] => {
  const { labels } = resendBody(request)
  if (!Array.isArray(labels) || labels.some((id) => typeof id !== 'string')) {
    throw resendInvalid(DASHBOARD_RESEND_LABELS_SHAPE)
  }
  if (adds && (labels.length === 0 || labels.length > DASHBOARD_RESEND_THREAD_LABELS_ADDED)) {
    throw resendInvalid(DASHBOARD_RESEND_LABELS_ADDED)
  }
  return labels as string[]
}

const labelsShown = ({ labels }: z.output<typeof threadsUpdate.output>) => ({
  object: DASHBOARD_OBJECTS.LIST,
  data: labels,
})

const letterOf = async (request: DashboardResendRequest): Promise<Record<string, unknown>> => {
  const body = resendBody(request)
  return resendFilled({
    id: threadOf(request),
    email: emailOf(request),
    cc: resendPeopleOf(resendGiven(body.cc)),
    bcc: resendPeopleOf(resendGiven(body.bcc)),
    subject: body.subject ?? undefined,
    text: body.text ?? undefined,
    headers: body.headers ?? undefined,
    ...resendFilesOf(body.attachments, body.html ?? undefined),
    idempotencyKey: await resendIdempotency(request.headers),
  })
}

export const resendThreadRoutes = (): DashboardResendRoute[] => [
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_INBOX_THREAD_SEARCH,
    threadsList,
    async (request, call) =>
      resendListed(await threadsFound(request, call, true), resendThreadFoundOf),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_INBOX_THREADS,
    threadsList,
    async (request, call) =>
      resendListed(await threadsFound(request, call, false), resendThreadItemOf),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_INBOX_THREAD,
    threadsGet,
    async (request, call) =>
      resendThreadOf(
        await call({ id: threadOf(request) }, async (context, { id }) => {
          const { inbox, thread } = await threadHere(context, inboxOf(request), id)
          return { ...(await threadShown(context, inbox, thread)), notes: [], openDrafts: [] }
        }),
      ),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.PATCH,
    API_PATHS.DASHBOARD_RESEND_INBOX_THREAD,
    threadsUpdate,
    async (request, call) => {
      const { read, folder } = resendBody(request)
      if (read === undefined && folder === undefined) {
        throw resendInvalid(DASHBOARD_RESEND_THREAD_CHANGE)
      }
      const change = resendFilled({ id: threadOf(request), read, folder })
      return resendThreadOf(await call(change, updatedHere(request)))
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.DELETE,
    API_PATHS.DASHBOARD_RESEND_INBOX_THREAD,
    threadsUpdate,
    async (request, call) => {
      const { TRASH } = DASHBOARD_INBOX_FOLDERS
      let moved = false
      const { id } = await call(
        { id: threadOf(request), folder: TRASH },
        async (context, input) => {
          const { inbox, thread } = await threadHere(context, inboxOf(request), input.id)
          moved = thread.folder !== TRASH
          return moved ? updateThread(context, input) : threadShown(context, inbox, thread)
        },
      )
      return { object: DASHBOARD_RESEND_INBOX_OBJECTS.THREAD, id, deleted: moved }
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_INBOX_THREAD_LABELS,
    threadsUpdate,
    async (request, call) => {
      const change = { id: threadOf(request), addLabels: labelsGiven(request, true) }
      return labelsShown(await call(change, updatedHere(request)))
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.PUT,
    API_PATHS.DASHBOARD_RESEND_INBOX_THREAD_LABELS,
    threadsUpdate,
    async (request, call) => {
      const change = { id: threadOf(request), labels: labelsGiven(request, false) }
      return labelsShown(await call(change, updatedHere(request)))
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.DELETE,
    API_PATHS.DASHBOARD_RESEND_INBOX_THREAD_LABEL,
    threadsUpdate,
    async (request, call) => {
      const change = { id: threadOf(request), removeLabels: [resendParam(request, 'label')] }
      return labelsShown(await call(change, updatedHere(request)))
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_INBOX_THREAD_EMAILS,
    threadsEmails,
    async (request, call) => {
      const cursor = resendCursorOf(request)
      const limit = Math.min(cursor.limit, DASHBOARD_RESEND_THREAD_EMAILS_MAX)
      const page = await call(
        { id: threadOf(request), ...cursor, limit },
        async (context, input) => {
          const { thread } = await threadHere(context, inboxOf(request), input.id)
          const [listed] = await Promise.all([
            listThreadEmails(context, input, true),
            cursorHere(
              context,
              DASHBOARD_COLLECTIONS.INBOX_EMAILS,
              cursor,
              ({ threadId }) => threadId === thread.id,
            ),
          ])
          return listed
        },
      )
      return resendListed(page, resendThreadEmailOf)
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_INBOX_THREAD_EMAIL,
    threadsEmails,
    async (request, call) => {
      const { data } = await call({ id: threadOf(request) }, async (context, { id }) => {
        const held = await emailHere(context, inboxOf(request), id, emailOf(request))
        const { thread, link } = held
        const bodies = await threadBodies(context, [link])
        return {
          object: DASHBOARD_OBJECTS.LIST,
          data: bodies.map((body) => threadEmailViewOf(link, thread, body)),
          total: bodies.length,
          hasMore: false,
        }
      })
      return data.map(resendThreadEmailOf)[0]
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_INBOX_THREAD_REPLY,
    threadsReply,
    async (request, call): Promise<DashboardResendSent> => {
      const { reply_all: replyAll } = resendBody(request)
      const letter = resendFilled({ ...(await letterOf(request)), replyAll: replyAll ?? undefined })
      const { id } = await call(letter, async (context, input) => {
        await emailHere(context, inboxOf(request), input.id, emailOf(request))
        return replyThread(context, input)
      })
      return { id }
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_INBOX_THREAD_FORWARD,
    threadsForward,
    async (request, call): Promise<DashboardResendSent> => {
      const to = resendPeopleOf(resendBody(request).to)
      const { id } = await call({ ...(await letterOf(request)), to }, async (context, input) => {
        await emailHere(context, inboxOf(request), input.id, emailOf(request))
        return forwardThread(context, input)
      })
      return { id }
    },
  ),
]
