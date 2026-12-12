import { API_PATHS } from '#api/constants/api-paths'
import { RESEND_WEBHOOK_EVENTS } from '#api/constants/dashboard-imports'
import { DASHBOARD_EMAIL_AT } from '#api/constants/dashboard'
import { DASHBOARD_PROPERTY_TYPES } from '#api/constants/dashboard-people'
import {
  DASHBOARD_RESEND_ATTACHMENT_OBJECT,
  DASHBOARD_RESEND_ERRORS,
  DASHBOARD_RESEND_NO_ATTACHMENT,
  DASHBOARD_RESEND_NOUNS,
  DASHBOARD_RESEND_PAGING_MESSAGE,
  DASHBOARD_RESEND_PROPERTY_NOUN,
  DASHBOARD_RESEND_SEGMENTS_MESSAGE,
  DASHBOARD_RESEND_TOPIC_NOUN,
  DASHBOARD_RESEND_TOPICS_MESSAGE,
  dashboardResendNoEvent,
} from '#api/constants/dashboard-resend'
import {
  type propertyView,
  contactPropertiesCreate,
  contactPropertiesGet,
  contactPropertiesList,
  contactPropertiesRemove,
  contactPropertiesUpdate,
} from '#api/lib/dashboard/properties'
import {
  type topicView,
  topicsCreate,
  topicsGet,
  topicsList,
  topicsRemove,
  topicsUpdate,
} from '#api/lib/dashboard/topics'
import {
  DASHBOARD_CONTACT_STATUSES,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_IMPORT_RESOURCES,
  DASHBOARD_OBJECTS,
  DASHBOARD_WEBHOOK_FORMATS,
} from '#api/constants/dashboard-sets'
import { DASHBOARD_WEBHOOK_RESEND_TYPES } from '#api/constants/dashboard-webhooks'
import {
  type audienceView,
  audiencesCreate,
  audiencesGet,
  audiencesList,
  audiencesRemove,
  audiencesUpdate,
} from '#api/lib/dashboard/audiences'
import {
  type contactView,
  audiencesJoin,
  audiencesLeave,
  contactsCreate,
  contactsGet,
  contactsList,
  contactsRemove,
  contactsUpdate,
} from '#api/lib/dashboard/contacts'
import {
  type inboundAttachmentView,
  type inboundFileView,
  type inboundSummary,
  type inboundView,
  inboundGet,
  inboundInspect,
  inboundList,
} from '#api/lib/dashboard/inbound'
import { resendFault, resendRoute } from '#api/lib/dashboard/resend-faults'
import {
  resendBody,
  resendFilled,
  resendGiven,
  resendGone,
  resendListed,
  resendPaging,
  resendRecord,
} from '#api/lib/dashboard/resend-shared'
import { resendSuppressionOf } from '#api/lib/dashboard/resend-shapes'
import {
  suppressionsCreate,
  suppressionsList,
  suppressionsRemove,
} from '#api/lib/dashboard/suppressions'
import {
  type webhookView,
  webhooksCreate,
  webhooksList,
  webhooksRemove,
  webhooksUpdate,
} from '#api/lib/dashboard/webhooks'
import type {
  DashboardResendRequest,
  DashboardResendRoute,
} from '#api/types/interfaces/dashboard-resend'
import type { DashboardResendNoun } from '#api/types/types/dashboard-resend'
import type { z } from 'zod'

const groupItemOf = (audience: z.output<typeof audienceView>): Record<string, unknown> => ({
  id: audience.id,
  name: audience.name,
  created_at: audience.createdAt,
})

const groupId = (request: DashboardResendRequest): Promise<string> =>
  request.local(DASHBOARD_IMPORT_RESOURCES.AUDIENCES, request.params.id ?? '')

const personOf = (request: DashboardResendRequest, raw: string): Promise<string> =>
  raw.includes(DASHBOARD_EMAIL_AT)
    ? Promise.resolve(raw)
    : request.local(DASHBOARD_IMPORT_RESOURCES.CONTACTS, raw)

const contactItemOf = (contact: z.output<typeof contactView>): Record<string, unknown> => ({
  id: contact.id,
  email: contact.email,
  first_name: contact.firstName || null,
  last_name: contact.lastName || null,
  created_at: contact.createdAt,
  unsubscribed: contact.status === DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED,
})

const contactOneOf = (contact: z.output<typeof contactView>): Record<string, unknown> => ({
  object: DASHBOARD_OBJECTS.CONTACT,
  ...contactItemOf(contact),
  properties: Object.fromEntries(
    Object.entries(contact.properties).map(([key, value]) => [
      key,
      typeof value === 'number'
        ? { type: DASHBOARD_PROPERTY_TYPES.NUMBER, value }
        : { type: DASHBOARD_PROPERTY_TYPES.STRING, value: String(value) },
    ]),
  ),
})

const contactRef = (id: string): Record<string, unknown> => ({
  object: DASHBOARD_OBJECTS.CONTACT,
  id,
})

const statusOf = (unsubscribed: unknown): string | undefined =>
  typeof unsubscribed === 'boolean'
    ? unsubscribed
      ? DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED
      : DASHBOARD_CONTACT_STATUSES.SUBSCRIBED
    : undefined

const nameOf = (raw: unknown): unknown => (raw === null ? '' : (raw ?? undefined))

const contactInputOf = (body: Record<string, unknown>): Record<string, unknown> =>
  resendFilled({
    email: body.email,
    firstName: nameOf(body.first_name),
    lastName: nameOf(body.last_name),
    status: statusOf(body.unsubscribed),
    properties: body.properties ?? undefined,
  })

const contactMadeOf = (body: Record<string, unknown>): Record<string, unknown> => {
  const input = contactInputOf(body)
  const properties = resendRecord(input.properties)
  return properties === null
    ? input
    : {
        ...input,
        properties: Object.fromEntries(
          Object.entries(properties).filter(([, value]) => value !== null),
        ),
      }
}

const topicChoicesOf = async (
  request: DashboardResendRequest,
  raw: unknown,
): Promise<Record<string, unknown> | undefined> => {
  const topics = resendGiven(raw)
  if (topics === undefined) return undefined
  if (!Array.isArray(topics)) {
    throw resendFault(DASHBOARD_RESEND_ERRORS.VALIDATION_ERROR, DASHBOARD_RESEND_TOPICS_MESSAGE)
  }
  const choices = await Promise.all(
    topics.map(async (entry: unknown): Promise<[string, unknown]> => {
      const topic = resendRecord(entry)
      if (typeof topic?.id !== 'string') {
        throw resendFault(DASHBOARD_RESEND_ERRORS.VALIDATION_ERROR, DASHBOARD_RESEND_TOPICS_MESSAGE)
      }
      return [
        await request.local(DASHBOARD_IMPORT_RESOURCES.TOPICS, topic.id),
        topic.subscription,
      ]
    }),
  )
  return Object.fromEntries(choices)
}

const segmentIdsOf = async (
  request: DashboardResendRequest,
  body: Record<string, unknown>,
): Promise<string[]> => {
  const segments = resendGiven(body.segments)
  if (segments === undefined) return []
  if (!Array.isArray(segments)) {
    throw resendFault(DASHBOARD_RESEND_ERRORS.VALIDATION_ERROR, DASHBOARD_RESEND_SEGMENTS_MESSAGE)
  }
  return Promise.all(
    segments.map((entry: unknown) => {
      const id = resendRecord(entry)?.id
      if (typeof id !== 'string') {
        throw resendFault(
          DASHBOARD_RESEND_ERRORS.VALIDATION_ERROR,
          DASHBOARD_RESEND_SEGMENTS_MESSAGE,
        )
      }
      return request.local(DASHBOARD_IMPORT_RESOURCES.AUDIENCES, id)
    }),
  )
}

const groupRoutes = (
  noun: DashboardResendNoun,
  listPath: string,
  onePath: string,
  contactsPath: string,
): DashboardResendRoute[] => [
  resendRoute(DASHBOARD_HTTP_METHODS.POST, listPath, audiencesCreate, async (request, call) => {
    const made = await call({ name: resendBody(request).name })
    return { object: noun, id: made.id, name: made.name }
  }),
  resendRoute(DASHBOARD_HTTP_METHODS.GET, listPath, audiencesList, async (request, call) =>
    resendListed(await call(resendPaging(request)), groupItemOf),
  ),
  resendRoute(DASHBOARD_HTTP_METHODS.GET, contactsPath, contactsList, async (request, call) =>
    resendListed(
      await call({ ...resendPaging(request), audienceId: await groupId(request) }),
      contactItemOf,
    ),
  ),
  resendRoute(DASHBOARD_HTTP_METHODS.GET, onePath, audiencesGet, async (request, call) => ({
    object: noun,
    ...groupItemOf(await call({ id: await groupId(request) })),
  })),
  resendRoute(DASHBOARD_HTTP_METHODS.PATCH, onePath, audiencesUpdate, async (request, call) => {
    const renamed = await call({ id: await groupId(request), name: resendBody(request).name })
    return { object: noun, id: renamed.id }
  }),
  resendRoute(DASHBOARD_HTTP_METHODS.DELETE, onePath, audiencesRemove, async (request, call) =>
    resendGone(noun, (await call({ id: await groupId(request) })).id),
  ),
]

const contactRoutes = (onePath: string, named: (request: DashboardResendRequest) => string) => [
  resendRoute(DASHBOARD_HTTP_METHODS.GET, onePath, contactsGet, async (request, call) =>
    contactOneOf(await call({ id: await personOf(request, named(request)) })),
  ),
  resendRoute(DASHBOARD_HTTP_METHODS.PATCH, onePath, contactsUpdate, async (request, call) => {
    const { email: _email, ...changes } = contactInputOf(resendBody(request))
    const changed = await call({ ...changes, id: await personOf(request, named(request)) })
    return contactRef(changed.id)
  }),
  resendRoute(DASHBOARD_HTTP_METHODS.DELETE, onePath, contactsRemove, async (request, call) => {
    const gone = await call({ id: await personOf(request, named(request)) })
    return { object: DASHBOARD_OBJECTS.CONTACT, contact: gone.id, deleted: true }
  }),
]

export const resendPeopleRoutes = (): DashboardResendRoute[] => [
  ...groupRoutes(
    DASHBOARD_RESEND_NOUNS.SEGMENT,
    API_PATHS.DASHBOARD_RESEND_SEGMENTS,
    API_PATHS.DASHBOARD_RESEND_SEGMENT,
    API_PATHS.DASHBOARD_RESEND_SEGMENT_CONTACTS,
  ),
  ...groupRoutes(
    DASHBOARD_RESEND_NOUNS.AUDIENCE,
    API_PATHS.DASHBOARD_RESEND_AUDIENCES,
    API_PATHS.DASHBOARD_RESEND_AUDIENCE,
    API_PATHS.DASHBOARD_RESEND_AUDIENCE_CONTACTS,
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_AUDIENCE_CONTACTS,
    contactsCreate,
    async (request, call) => {
      const made = await call({
        ...contactMadeOf(resendBody(request)),
        audienceIds: [await groupId(request)],
      })
      return contactRef(made.id)
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_CONTACTS,
    contactsCreate,
    async (request, call) => {
      const body = resendBody(request)
      const made = await call({
        ...contactMadeOf(body),
        ...resendFilled({ topics: await topicChoicesOf(request, body.topics) }),
        audienceIds: await segmentIdsOf(request, body),
      })
      return contactRef(made.id)
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_CONTACTS,
    contactsList,
    async (request, call) => resendListed(await call(resendPaging(request)), contactItemOf),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_CONTACT_SEGMENTS,
    audiencesList,
    async (request, call) =>
      resendListed(
        await call({
          ...resendPaging(request),
          contact: await personOf(request, request.params.id ?? ''),
        }),
        groupItemOf,
      ),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_CONTACT_SEGMENT,
    audiencesJoin,
    async (request, call) => {
      const id = await request.local(
        DASHBOARD_IMPORT_RESOURCES.AUDIENCES,
        request.params.segment ?? '',
      )
      await call({ id, contact: await personOf(request, request.params.id ?? '') })
      return { id }
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.DELETE,
    API_PATHS.DASHBOARD_RESEND_CONTACT_SEGMENT,
    audiencesLeave,
    async (request, call) => {
      const id = await request.local(
        DASHBOARD_IMPORT_RESOURCES.AUDIENCES,
        request.params.segment ?? '',
      )
      await call({ id, contact: await personOf(request, request.params.id ?? '') })
      return { id, deleted: true }
    },
  ),
  ...contactRoutes(API_PATHS.DASHBOARD_RESEND_CONTACT, (request) => request.params.id ?? ''),
  ...contactRoutes(
    API_PATHS.DASHBOARD_RESEND_AUDIENCE_CONTACT,
    (request) => request.params.contact ?? '',
  ),
]

const topicItemOf = (topic: z.output<typeof topicView>): Record<string, unknown> => ({
  id: topic.id,
  name: topic.name,
  description: topic.description || null,
  default_subscription: topic.defaultSubscription,
  visibility: topic.visibility,
  created_at: topic.createdAt,
})

const topicId = (request: DashboardResendRequest): Promise<string> =>
  request.local(DASHBOARD_IMPORT_RESOURCES.TOPICS, request.params.id ?? '')

export const resendTopicRoutes = (): DashboardResendRoute[] => [
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_TOPICS,
    topicsCreate,
    async (request, call) => {
      const body = resendBody(request)
      const made = await call(
        resendFilled({
          name: body.name,
          description: resendGiven(body.description),
          defaultSubscription: resendGiven(body.default_subscription),
          visibility: resendGiven(body.visibility),
        }),
      )
      return { object: DASHBOARD_RESEND_TOPIC_NOUN, id: made.id }
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_TOPICS,
    topicsList,
    async (request, call) => resendListed(await call(resendPaging(request)), topicItemOf),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_TOPIC,
    topicsGet,
    async (request, call) => ({
      object: DASHBOARD_RESEND_TOPIC_NOUN,
      ...topicItemOf(await call({ id: await topicId(request) })),
    }),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.PATCH,
    API_PATHS.DASHBOARD_RESEND_TOPIC,
    topicsUpdate,
    async (request, call) => {
      const body = resendBody(request)
      const saved = await call(
        resendFilled({
          id: await topicId(request),
          name: resendGiven(body.name),
          description: typeof body.description === 'string' ? body.description : undefined,
          visibility: resendGiven(body.visibility),
        }),
      )
      return { object: DASHBOARD_RESEND_TOPIC_NOUN, id: saved.id }
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.DELETE,
    API_PATHS.DASHBOARD_RESEND_TOPIC,
    topicsRemove,
    async (request, call) =>
      resendGone(DASHBOARD_RESEND_TOPIC_NOUN, (await call({ id: await topicId(request) })).id),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_CONTACT_TOPICS,
    topicsList,
    async (request, call) =>
      resendListed(
        await call({
          ...resendPaging(request),
          contact: await personOf(request, request.params.id ?? ''),
        }),
        (topic) => ({
          id: topic.id,
          name: topic.name,
          description: topic.description || null,
          subscription: topic.subscription,
        }),
      ),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.PATCH,
    API_PATHS.DASHBOARD_RESEND_CONTACT_TOPICS,
    contactsUpdate,
    async (request, call) => {
      const given = Array.isArray(request.body) ? request.body : resendBody(request).topics
      const saved = await call({
        id: await personOf(request, request.params.id ?? ''),
        topics: (await topicChoicesOf(request, given)) ?? {},
      })
      return { id: saved.id }
    },
  ),
]

const propertyItemOf = (property: z.output<typeof propertyView>): Record<string, unknown> => ({
  id: property.id,
  key: property.key,
  type: property.type,
  fallback_value: property.fallback,
  created_at: property.createdAt,
})

const propertyId = (request: DashboardResendRequest): Promise<string> =>
  request.local(DASHBOARD_IMPORT_RESOURCES.CONTACT_PROPERTIES, request.params.id ?? '')

export const resendPropertyRoutes = (): DashboardResendRoute[] => [
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_CONTACT_PROPERTIES,
    contactPropertiesCreate,
    async (request, call) => {
      const body = resendBody(request)
      const made = await call(
        resendFilled({
          key: body.key,
          type: resendGiven(body.type),
          fallback: 'fallback_value' in body ? body.fallback_value : undefined,
        }),
      )
      return { object: DASHBOARD_RESEND_PROPERTY_NOUN, id: made.id }
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_CONTACT_PROPERTIES,
    contactPropertiesList,
    async (request, call) => resendListed(await call(resendPaging(request)), propertyItemOf),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_CONTACT_PROPERTY,
    contactPropertiesGet,
    async (request, call) => ({
      object: DASHBOARD_RESEND_PROPERTY_NOUN,
      ...propertyItemOf(await call({ id: await propertyId(request) })),
    }),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.PATCH,
    API_PATHS.DASHBOARD_RESEND_CONTACT_PROPERTY,
    contactPropertiesUpdate,
    async (request, call) => {
      const saved = await call({
        id: await propertyId(request),
        fallback: resendBody(request).fallback_value ?? null,
      })
      return { object: DASHBOARD_RESEND_PROPERTY_NOUN, id: saved.id }
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.DELETE,
    API_PATHS.DASHBOARD_RESEND_CONTACT_PROPERTY,
    contactPropertiesRemove,
    async (request, call) =>
      resendGone(
        DASHBOARD_RESEND_PROPERTY_NOUN,
        (await call({ id: await propertyId(request) })).id,
      ),
  ),
]

const eventsOf = (raw: unknown): string[] | undefined => {
  const given = resendGiven(raw)
  if (given === undefined) return undefined
  return (Array.isArray(given) ? given : [given]).map((event: unknown) => {
    const known = typeof event === 'string' ? RESEND_WEBHOOK_EVENTS[event] : undefined
    if (!known) {
      throw resendFault(
        DASHBOARD_RESEND_ERRORS.INVALID_PARAMETER,
        dashboardResendNoEvent(String(event)),
      )
    }
    return known
  })
}

const hookItemOf = (hook: z.output<typeof webhookView>): Record<string, unknown> => ({
  id: hook.id,
  created_at: hook.createdAt,
  status: hook.status,
  endpoint: hook.url,
  events: hook.events.map((event) => DASHBOARD_WEBHOOK_RESEND_TYPES[event] ?? event),
})

const hookId = (request: DashboardResendRequest): Promise<string> =>
  request.local(DASHBOARD_IMPORT_RESOURCES.WEBHOOKS, request.params.id ?? '')

export const resendWebhookRoutes = (): DashboardResendRoute[] => [
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_WEBHOOKS,
    webhooksCreate,
    async (request, call) => {
      const body = resendBody(request)
      const made = await call(
        resendFilled({
          url: body.endpoint,
          events: eventsOf(body.events),
          format: DASHBOARD_WEBHOOK_FORMATS.RESEND,
        }),
      )
      return { object: DASHBOARD_OBJECTS.WEBHOOK, id: made.id, signing_secret: made.secret }
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_WEBHOOKS,
    webhooksList,
    async (request, call) => resendListed(await call(resendPaging(request)), hookItemOf),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.PATCH,
    API_PATHS.DASHBOARD_RESEND_WEBHOOK,
    webhooksUpdate,
    async (request, call) => {
      const body = resendBody(request)
      const changed = await call(
        resendFilled({
          id: await hookId(request),
          url: body.endpoint ?? undefined,
          events: eventsOf(body.events),
          status: body.status ?? undefined,
        }),
      )
      return { object: DASHBOARD_OBJECTS.WEBHOOK, id: changed.id }
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.DELETE,
    API_PATHS.DASHBOARD_RESEND_WEBHOOK,
    webhooksRemove,
    async (request, call) =>
      resendGone(DASHBOARD_OBJECTS.WEBHOOK, (await call({ id: await hookId(request) })).id),
  ),
]

export const resendSuppressionRoutes = (): DashboardResendRoute[] => [
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_SUPPRESSIONS,
    suppressionsCreate,
    async (request, call) => ({
      object: DASHBOARD_OBJECTS.SUPPRESSION,
      id: (await call({ email: resendBody(request).email })).id,
    }),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_SUPPRESSIONS,
    suppressionsList,
    async (request, call) => {
      if (request.query.after !== undefined || request.query.before !== undefined) {
        throw resendFault(DASHBOARD_RESEND_ERRORS.VALIDATION_ERROR, DASHBOARD_RESEND_PAGING_MESSAGE)
      }
      const page = await call(
        resendFilled({ limit: request.query.limit, reason: request.query.origin }),
      )
      return resendListed(page, resendSuppressionOf)
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.DELETE,
    API_PATHS.DASHBOARD_RESEND_SUPPRESSION,
    suppressionsRemove,
    async (request, call) =>
      resendGone(DASHBOARD_OBJECTS.SUPPRESSION, (await call({ id: request.params.id })).id),
  ),
]

const receivedFileOf = (file: z.output<typeof inboundFileView>): Record<string, unknown> => ({
  id: file.id,
  filename: file.filename,
  content_type: file.mimeType,
  content_disposition: null,
  content_id: null,
  size: file.size,
})

const receivedItemOf = (
  email: z.output<typeof inboundSummary>,
): Record<string, unknown> => ({
  id: email.id,
  to: [email.to],
  from: email.from,
  created_at: email.createdAt,
  subject: email.subject,
  bcc: null,
  cc: null,
  reply_to: null,
  message_id: '',
  attachments: email.files.map(receivedFileOf),
})

const receivedOf = (email: z.output<typeof inboundView>): Record<string, unknown> => ({
  object: DASHBOARD_OBJECTS.EMAIL,
  ...receivedItemOf(email),
  received_for: [email.to],
  html: email.html,
  text: email.text,
  headers: null,
  message_id: email.messageId,
})

const attachmentOf = (
  file: z.output<typeof inboundAttachmentView>,
): Record<string, unknown> => ({
  id: file.id,
  filename: file.filename,
  size: file.size,
  content_type: file.mimeType,
  content_disposition: null,
  content_id: null,
  download_url: file.downloadUrl,
  expires_at: file.expiresAt,
})

export const resendReceivedRoutes = (): DashboardResendRoute[] => [
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_RECEIVED,
    inboundList,
    async (request, call) => resendListed(await call(resendPaging(request)), receivedItemOf),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_RECEIVED_ATTACHMENTS,
    inboundInspect,
    async (request, call) => resendListed(await call({ id: request.params.id }), attachmentOf),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_RECEIVED_ATTACHMENT,
    inboundInspect,
    async (request, call) => {
      const found = await call({ id: request.params.id, attachment: request.params.attachment })
      const [file] = found.data
      if (!file) {
        throw resendFault(DASHBOARD_RESEND_ERRORS.NOT_FOUND, DASHBOARD_RESEND_NO_ATTACHMENT)
      }
      return { object: DASHBOARD_RESEND_ATTACHMENT_OBJECT, ...attachmentOf(file) }
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_RECEIVED_EMAIL,
    inboundGet,
    async (request, call) => receivedOf(await call({ id: request.params.id })),
  ),
]
