import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_RESEND_ERRORS,
  dashboardResendUnsupported,
} from '#api/constants/dashboard-resend'
import { DASHBOARD_RESEND_INBOX_OBJECTS } from '#api/constants/dashboard-resend-inboxes'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_OBJECTS,
} from '#api/constants/dashboard-sets'
import {
  inboxesCreate,
  inboxesGet,
  inboxesList,
  inboxesRemove,
  inboxesUpdate,
  listInboxes,
} from '#api/lib/dashboard/inboxes'
import { labelsCreate, labelsRemove, labelsUpdate } from '#api/lib/dashboard/labels'
import { DashboardResendMade, resendFault, resendRoute } from '#api/lib/dashboard/resend-faults'
import {
  cursorHere,
  resendCursorOf,
  resendParam,
} from '#api/lib/dashboard/resend-inbox-access'
import {
  resendAgentOf,
  resendInboxItemOf,
  resendInboxOf,
  resendLabelOf,
} from '#api/lib/dashboard/resend-inbox-shapes'
import {
  resendBody,
  resendFilled,
  resendGiven,
  resendGone,
  resendListed,
} from '#api/lib/dashboard/resend-shared'
import type {
  DashboardResendRequest,
  DashboardResendRoute,
} from '#api/types/interfaces/dashboard-resend'

const inboxOf = (request: DashboardResendRequest): string => resendParam(request, 'inbox')

const labelOf = (request: DashboardResendRequest): string => resendParam(request, 'label')

export const resendInboxRoutes = (): DashboardResendRoute[] => [
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_INBOXES,
    inboxesCreate,
    async (request, call) => {
      const body = resendBody(request)
      if (body.forwarding === true) {
        throw resendFault(
          DASHBOARD_RESEND_ERRORS.INVALID_PARAMETER,
          dashboardResendUnsupported('forwarding'),
        )
      }
      const { id } = await call(
        resendFilled({
          address: body.email_address,
          name: resendGiven(body.name),
          fromName: resendGiven(body.from_name),
        }),
      )
      return new DashboardResendMade({ object: DASHBOARD_RESEND_INBOX_OBJECTS.INBOX, id })
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_INBOXES,
    inboxesList,
    async (request, call) => {
      const cursor = resendCursorOf(request)
      const page = await call(cursor, async (context, input) => {
        const [listed] = await Promise.all([
          listInboxes(context, input),
          cursorHere(context, DASHBOARD_COLLECTIONS.INBOXES, cursor, () => true),
        ])
        return listed
      })
      return resendListed(page, resendInboxItemOf)
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_INBOX,
    inboxesGet,
    async (request, call) => resendInboxOf(await call({ id: inboxOf(request) })),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.PATCH,
    API_PATHS.DASHBOARD_RESEND_INBOX,
    inboxesUpdate,
    async (request, call) => {
      const { name, from_name: fromName } = resendBody(request)
      const { id } = await call(resendFilled({ id: inboxOf(request), name, fromName }))
      return { object: DASHBOARD_RESEND_INBOX_OBJECTS.INBOX, id }
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.DELETE,
    API_PATHS.DASHBOARD_RESEND_INBOX,
    inboxesRemove,
    async (request, call) =>
      resendGone(
        DASHBOARD_RESEND_INBOX_OBJECTS.INBOX,
        (await call({ id: inboxOf(request) })).id,
      ),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_INBOX_AGENT,
    inboxesGet,
    async (request, call) => resendAgentOf((await call({ id: inboxOf(request) })).agent),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.PATCH,
    API_PATHS.DASHBOARD_RESEND_INBOX_AGENT,
    inboxesUpdate,
    async (request, call) => {
      const { instructions, tone, actions } = resendBody(request)
      const { id } = await call({
        id: inboxOf(request),
        agent: resendFilled({ instructions, tone, actions }),
      })
      return { object: DASHBOARD_RESEND_INBOX_OBJECTS.AGENT, id }
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_INBOX_LABELS,
    inboxesGet,
    async (request, call) => {
      const { labels } = await call({ id: inboxOf(request) })
      return { object: DASHBOARD_OBJECTS.LIST, data: labels.map(resendLabelOf) }
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_INBOX_LABELS,
    labelsCreate,
    async (request, call) => {
      const { name, color } = resendBody(request)
      const { id } = await call(
        resendFilled({ id: inboxOf(request), name, color: resendGiven(color) }),
      )
      return new DashboardResendMade({ object: DASHBOARD_RESEND_INBOX_OBJECTS.LABEL, id })
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.PATCH,
    API_PATHS.DASHBOARD_RESEND_INBOX_LABEL,
    labelsUpdate,
    async (request, call) => {
      const { name, color } = resendBody(request)
      const { id } = await call(
        resendFilled({ id: inboxOf(request), label: labelOf(request), name, color }),
      )
      return { object: DASHBOARD_RESEND_INBOX_OBJECTS.LABEL, id }
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.DELETE,
    API_PATHS.DASHBOARD_RESEND_INBOX_LABEL,
    labelsRemove,
    async (request, call) => {
      const { id } = await call({ id: inboxOf(request), label: labelOf(request) })
      return resendGone(DASHBOARD_RESEND_INBOX_OBJECTS.LABEL, id)
    },
  ),
]
