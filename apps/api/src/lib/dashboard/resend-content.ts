import { API_PATHS } from '#api/constants/api-paths'
import { dashboardTemplateVersionId } from '#api/constants/dashboard'
import {
  DASHBOARD_RESEND_BROADCAST_LATER,
  DASHBOARD_RESEND_BROADCAST_STATUSES,
  DASHBOARD_RESEND_ERRORS,
  DASHBOARD_RESEND_SEND_NOW_MESSAGE,
  DASHBOARD_RESEND_UNTITLED,
  DASHBOARD_RESEND_VARIABLE_TYPE,
} from '#api/constants/dashboard-resend'
import {
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_IMPORT_RESOURCES,
  DASHBOARD_OBJECTS,
} from '#api/constants/dashboard-sets'
import {
  type broadcastView,
  broadcastsCreate,
  broadcastsDuplicate,
  broadcastsGet,
  broadcastsList,
  broadcastsRemove,
  broadcastsSend,
  broadcastsUpdate,
} from '#api/lib/dashboard/broadcasts'
import {
  resendBroadcastOf,
  resendContactSlots,
  resendTemplateOf,
  resendTripled,
} from '#api/lib/dashboard/import-map'
import { resendMoment } from '#api/lib/dashboard/resend-emails'
import { resendFault, resendRoute } from '#api/lib/dashboard/resend-faults'
import {
  resendBody,
  resendFilled,
  resendGiven,
  resendGone,
  resendListed,
  resendPaging,
  resendRefusedFields,
} from '#api/lib/dashboard/resend-shared'
import {
  type templateView,
  templatesCreate,
  templatesDuplicate,
  templatesGet,
  templatesList,
  templatesPublish,
  templatesRemove,
  templatesUpdate,
} from '#api/lib/dashboard/templates'
import type {
  DashboardResendRequest,
  DashboardResendRoute,
} from '#api/types/interfaces/dashboard-resend'
import type { z } from 'zod'

const templateRef = (id: string): Record<string, unknown> => ({
  object: DASHBOARD_OBJECTS.TEMPLATE,
  id,
})

const templateItemOf = (template: z.output<typeof templateView>): Record<string, unknown> => ({
  id: template.id,
  name: template.name,
  alias: template.alias,
  status: template.status,
  published_at: template.publishedAt,
  created_at: template.createdAt,
  updated_at: template.updatedAt,
})

const templateOf = (template: z.output<typeof templateView>): Record<string, unknown> => ({
  object: DASHBOARD_OBJECTS.TEMPLATE,
  ...templateItemOf(template),
  current_version_id: dashboardTemplateVersionId(template.id, template.version),
  from: template.from || null,
  subject: resendTripled(template.subject),
  reply_to: template.replyTo ? [template.replyTo] : null,
  html: resendTripled(template.html),
  text: template.text === null ? null : resendTripled(template.text),
  variables: template.variables.map((key) => ({
    id: key,
    key,
    type: DASHBOARD_RESEND_VARIABLE_TYPE,
    fallback_value: template.defaults[key] ?? null,
    created_at: template.createdAt,
    updated_at: template.updatedAt,
  })),
  has_unpublished_versions: template.changed || template.publishedAt === null,
})

const templateInputOf = (body: Record<string, unknown>): Record<string, unknown> => {
  const converted = resendTemplateOf(body)
  return resendFilled({
    name: resendGiven(body.name),
    alias: 'alias' in body ? converted.alias || undefined : undefined,
    subject: 'subject' in body ? converted.subject : undefined,
    html: 'html' in body ? converted.html : undefined,
    text: 'text' in body ? converted.text : undefined,
    from: 'from' in body ? converted.from : undefined,
    replyTo: 'reply_to' in body ? converted.replyTo : undefined,
    defaults: 'variables' in body ? converted.defaults : undefined,
  })
}

const templateId = (request: DashboardResendRequest): Promise<string> =>
  request.local(DASHBOARD_IMPORT_RESOURCES.TEMPLATES, request.params.id ?? '')

export const resendTemplateRoutes = (): DashboardResendRoute[] => [
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_TEMPLATES,
    templatesCreate,
    async (request, call) => templateRef((await call(templateInputOf(resendBody(request)))).id),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_TEMPLATES,
    templatesList,
    async (request, call) => resendListed(await call(resendPaging(request)), templateItemOf),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_TEMPLATE_PUBLISH,
    templatesPublish,
    async (request, call) => templateRef((await call({ id: await templateId(request) })).id),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_TEMPLATE_DUPLICATE,
    templatesDuplicate,
    async (request, call) => templateRef((await call({ id: await templateId(request) })).id),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_TEMPLATE,
    templatesGet,
    async (request, call) => templateOf(await call({ id: await templateId(request) })),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.PATCH,
    API_PATHS.DASHBOARD_RESEND_TEMPLATE,
    templatesUpdate,
    async (request, call) =>
      templateRef(
        (await call({ ...templateInputOf(resendBody(request)), id: await templateId(request) })).id,
      ),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.DELETE,
    API_PATHS.DASHBOARD_RESEND_TEMPLATE,
    templatesRemove,
    async (request, call) =>
      resendGone(DASHBOARD_OBJECTS.TEMPLATE, (await call({ id: await templateId(request) })).id),
  ),
]

const broadcastItemOf = (broadcast: z.output<typeof broadcastView>): Record<string, unknown> => ({
  id: broadcast.id,
  name: broadcast.name,
  audience_id: broadcast.audienceId,
  segment_id: broadcast.audienceId,
  status: DASHBOARD_RESEND_BROADCAST_STATUSES[broadcast.status],
  created_at: broadcast.createdAt,
  scheduled_at: broadcast.scheduledAt,
  sent_at: broadcast.sentAt,
})

const broadcastOf = (broadcast: z.output<typeof broadcastView>): Record<string, unknown> => ({
  object: DASHBOARD_OBJECTS.BROADCAST,
  ...broadcastItemOf(broadcast),
  from: broadcast.from || null,
  subject: resendContactSlots(broadcast.subject),
  reply_to: broadcast.replyTo ? [broadcast.replyTo] : null,
  preview_text: null,
  topic_id: broadcast.topicId,
  html: broadcast.html === null ? null : resendContactSlots(broadcast.html),
  text: broadcast.text === null ? null : resendContactSlots(broadcast.text),
})

const topicOf = async (
  request: DashboardResendRequest,
  body: Record<string, unknown>,
): Promise<string | null | undefined> => {
  if (!('topic_id' in body)) return undefined
  return typeof body.topic_id === 'string' && body.topic_id
    ? request.local(DASHBOARD_IMPORT_RESOURCES.TOPICS, body.topic_id)
    : null
}

const broadcastInputOf = async (
  request: DashboardResendRequest,
): Promise<Record<string, unknown>> => {
  const body = resendBody(request)
  resendRefusedFields(body, DASHBOARD_RESEND_BROADCAST_LATER)
  if (resendGiven(body.send) || resendGiven(body.scheduled_at) !== undefined) {
    throw resendFault(DASHBOARD_RESEND_ERRORS.INVALID_PARAMETER, DASHBOARD_RESEND_SEND_NOW_MESSAGE)
  }
  const converted = resendBroadcastOf(body)
  return resendFilled({
    name: resendGiven(body.name),
    audienceId: converted.segmentId
      ? await request.local(DASHBOARD_IMPORT_RESOURCES.AUDIENCES, converted.segmentId)
      : undefined,
    topicId: await topicOf(request, body),
    subject: 'subject' in body ? converted.subject : undefined,
    from: 'from' in body ? converted.from : undefined,
    replyTo: 'reply_to' in body ? converted.replyTo : undefined,
    html: 'html' in body ? (converted.html ?? undefined) : undefined,
    text: 'text' in body ? (converted.text ?? undefined) : undefined,
  })
}

const broadcastId = (request: DashboardResendRequest): Promise<string> =>
  request.local(DASHBOARD_IMPORT_RESOURCES.BROADCASTS, request.params.id ?? '')

export const resendBroadcastRoutes = (): DashboardResendRoute[] => [
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_BROADCASTS,
    broadcastsCreate,
    async (request, call) => {
      const input = await broadcastInputOf(request)
      const made = await call({ name: DASHBOARD_RESEND_UNTITLED, ...input })
      return { id: made.id }
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_BROADCASTS,
    broadcastsList,
    async (request, call) => resendListed(await call(resendPaging(request)), broadcastItemOf),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_BROADCAST_SEND,
    broadcastsSend,
    async (request, call) => {
      const scheduledAt = resendMoment(resendBody(request).scheduled_at, request.now)
      const sent = await call(resendFilled({ id: await broadcastId(request), scheduledAt }))
      return { id: sent.id }
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_BROADCAST_DUPLICATE,
    broadcastsDuplicate,
    async (request, call) => ({
      object: DASHBOARD_OBJECTS.BROADCAST,
      id: (await call({ id: await broadcastId(request) })).id,
    }),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_BROADCAST,
    broadcastsGet,
    async (request, call) => broadcastOf(await call({ id: await broadcastId(request) })),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.PATCH,
    API_PATHS.DASHBOARD_RESEND_BROADCAST,
    broadcastsUpdate,
    async (request, call) => {
      const input = await broadcastInputOf(request)
      return { id: (await call({ ...input, id: await broadcastId(request) })).id }
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.DELETE,
    API_PATHS.DASHBOARD_RESEND_BROADCAST,
    broadcastsRemove,
    async (request, call) =>
      resendGone(DASHBOARD_OBJECTS.BROADCAST, (await call({ id: await broadcastId(request) })).id),
  ),
]
