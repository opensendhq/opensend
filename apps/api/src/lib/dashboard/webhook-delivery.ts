import { DASHBOARD_HEX_PAD, DASHBOARD_HEX_RADIX } from '#api/constants/dashboard'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_CONTACT_STATUSES,
  DASHBOARD_DELIVERY_STATES,
  DASHBOARD_WEBHOOK_EVENTS,
  DASHBOARD_WEBHOOK_FORMATS,
  DASHBOARD_WEBHOOK_STATUSES,
} from '#api/constants/dashboard-sets'
import {
  DASHBOARD_WEBHOOKS_PER_ROUND,
  DASHBOARD_WEBHOOK_BACKOFF_MS,
  DASHBOARD_WEBHOOK_CONTACT_EVENTS,
  DASHBOARD_WEBHOOK_DELIVERY_HEADER,
  DASHBOARD_WEBHOOK_DOMAIN_EVENTS,
  DASHBOARD_WEBHOOK_ERROR_MAX,
  DASHBOARD_WEBHOOK_EVENT_HEADER,
  DASHBOARD_WEBHOOK_INBOX_EVENTS,
  DASHBOARD_WEBHOOK_LANES,
  DASHBOARD_WEBHOOK_LEASE_MS,
  DASHBOARD_WEBHOOK_LOG_SCOPE,
  DASHBOARD_WEBHOOK_MS_PER_SECOND,
  DASHBOARD_WEBHOOK_OK_MAX,
  DASHBOARD_WEBHOOK_OK_MIN,
  DASHBOARD_WEBHOOK_RESEND_TYPES,
  DASHBOARD_WEBHOOK_ROUNDS_PER_TICK,
  DASHBOARD_WEBHOOK_SECRET_UNREADABLE,
  DASHBOARD_WEBHOOK_SHARED_HEADERS,
  DASHBOARD_WEBHOOK_SIGN,
  DASHBOARD_WEBHOOK_SIGN_USES,
  DASHBOARD_WEBHOOK_SIGNATURE_HEADER,
  DASHBOARD_WEBHOOK_SIGNATURE_VERSION,
  DASHBOARD_WEBHOOK_SUPPRESSION_EVENTS,
  DASHBOARD_WEBHOOK_SVIX_ID_HEADER,
  DASHBOARD_WEBHOOK_SVIX_SIGNATURE_HEADER,
  DASHBOARD_WEBHOOK_SVIX_TIME_HEADER,
  DASHBOARD_WEBHOOK_TICK_MS,
  DASHBOARD_WEBHOOK_TOLD_MAX,
  DASHBOARD_WEBHOOK_TOPIC_EVENTS,
  DASHBOARD_WEBHOOK_UNREACHED,
} from '#api/constants/dashboard-webhooks'
import { DASHBOARD_WEBHOOK_SECRET_PREFIX } from '#api/constants/dashboard'
import { DASHBOARD_TEXT_PER_CHARACTER } from '#api/constants/dashboard-text'
import { afterwards } from '#api/lib/dashboard/afterwards'
import { resendInboxEventOf } from '#api/lib/dashboard/resend-inbox-shapes'
import { resendDomainDataOf, resendSuppressionOf } from '#api/lib/dashboard/resend-shapes'
import type { domainView } from '#api/lib/dashboard/schemas'
import type { suppressionView } from '#api/lib/dashboard/suppressions'
import { isSealed } from '#api/lib/dashboard/seal'
import { charactersIn, textLeftNow, textTaken } from '#api/lib/dashboard/text-room'
import { handBack, takeTurns } from '#api/lib/dashboard/turns'
import { createLog } from '#api/lib/log'
import type {
  DashboardPorts,
  DashboardStore,
  DashboardTurns,
  DashboardWebhookDeliveryRow,
  DashboardWebhookRow,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardWebhookEvent,
  DashboardWebhookFormat,
} from '#api/types/types/dashboard-sets'
import type { z } from 'zod'

const log = createLog(DASHBOARD_WEBHOOK_LOG_SCOPE)

const hexOf = (bytes: ArrayBuffer): string =>
  [...new Uint8Array(bytes)]
    .map((byte) => byte.toString(DASHBOARD_HEX_RADIX).padStart(DASHBOARD_HEX_PAD, '0'))
    .join('')

export const webhookSignature = async (secret: string, body: string, at: number): Promise<string> => {
  const seconds = Math.floor(at / DASHBOARD_WEBHOOK_MS_PER_SECOND)
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    DASHBOARD_WEBHOOK_SIGN,
    false,
    DASHBOARD_WEBHOOK_SIGN_USES,
  )
  const signed = await crypto.subtle.sign(
    DASHBOARD_WEBHOOK_SIGN.name,
    key,
    new TextEncoder().encode(`${seconds}.${body}`),
  )
  return `t=${seconds},${DASHBOARD_WEBHOOK_SIGNATURE_VERSION}=${hexOf(signed)}`
}

const bytesOf = (base64: string): Uint8Array<ArrayBuffer> =>
  Uint8Array.from(atob(base64), (char) => char.charCodeAt(0))

export const svixSignature = async (
  secret: string,
  id: string,
  body: string,
  at: number,
): Promise<string> => {
  const seconds = Math.floor(at / DASHBOARD_WEBHOOK_MS_PER_SECOND)
  const key = await crypto.subtle.importKey(
    'raw',
    bytesOf(secret.slice(DASHBOARD_WEBHOOK_SECRET_PREFIX.length)),
    DASHBOARD_WEBHOOK_SIGN,
    false,
    DASHBOARD_WEBHOOK_SIGN_USES,
  )
  const signed = await crypto.subtle.sign(
    DASHBOARD_WEBHOOK_SIGN.name,
    key,
    new TextEncoder().encode(`${id}.${seconds}.${body}`),
  )
  return `${DASHBOARD_WEBHOOK_SIGNATURE_VERSION},${btoa(String.fromCharCode(...new Uint8Array(signed)))}`
}

export const webhookFormatOf = (hook: DashboardWebhookRow): DashboardWebhookFormat =>
  hook.format ?? DASHBOARD_WEBHOOK_FORMATS.NATIVE

export const keptWebhookSecret = (ports: DashboardPorts, secret: string): Promise<string> =>
  ports.vault ? ports.vault.seal(secret) : Promise.resolve(secret)

export const webhookSecretOf = async (
  ports: DashboardPorts,
  hook: DashboardWebhookRow,
): Promise<string> => {
  if (!isSealed(hook.secret)) return hook.secret
  const opened = ports.vault ? await ports.vault.open(hook.secret) : null
  if (opened === null) throw new Error(DASHBOARD_WEBHOOK_SECRET_UNREADABLE)
  return opened
}

const headersOf = async (
  hook: DashboardWebhookRow,
  secret: string,
  delivery: DashboardWebhookDeliveryRow,
  now: number,
): Promise<Record<string, string>> => {
  if (webhookFormatOf(hook) === DASHBOARD_WEBHOOK_FORMATS.RESEND) {
    return {
      ...DASHBOARD_WEBHOOK_SHARED_HEADERS,
      [DASHBOARD_WEBHOOK_SVIX_ID_HEADER]: delivery.id,
      [DASHBOARD_WEBHOOK_SVIX_TIME_HEADER]: String(
        Math.floor(now / DASHBOARD_WEBHOOK_MS_PER_SECOND),
      ),
      [DASHBOARD_WEBHOOK_SVIX_SIGNATURE_HEADER]: await svixSignature(
        secret,
        delivery.id,
        delivery.body,
        now,
      ),
    }
  }
  return {
    ...DASHBOARD_WEBHOOK_SHARED_HEADERS,
    [DASHBOARD_WEBHOOK_SIGNATURE_HEADER]: await webhookSignature(secret, delivery.body, now),
    [DASHBOARD_WEBHOOK_EVENT_HEADER]: delivery.type,
    [DASHBOARD_WEBHOOK_DELIVERY_HEADER]: delivery.id,
  }
}

const textOf = (value: unknown): string => (typeof value === 'string' ? value : '')

const listOf = (value: unknown): unknown[] => (Array.isArray(value) ? value : [])

const addressesOf = (value: unknown): unknown[] =>
  typeof value === 'string' && value ? [value] : listOf(value)

const recordOf = (value: unknown): Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}

const resendFileOf = (value: unknown): Record<string, unknown> => {
  const file = recordOf(value)
  return {
    id: textOf(file.id),
    filename: textOf(file.filename),
    content_type: textOf(file.mimeType),
    content_disposition: textOf(file.disposition) || null,
    content_id: textOf(file.contentId) || null,
  }
}

const resendContactOf = (data: Record<string, unknown>): Record<string, unknown> => {
  const segments = listOf(data.audienceIds).filter((id): id is string => typeof id === 'string')
  return {
    id: textOf(data.id),
    audience_id: segments[0] ?? null,
    segment_ids: segments,
    created_at: textOf(data.createdAt),
    updated_at: textOf(data.updatedAt),
    email: textOf(data.email),
    first_name: textOf(data.firstName) || null,
    last_name: textOf(data.lastName) || null,
    unsubscribed: data.status === DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED,
  }
}

const resendTopicOf = (data: Record<string, unknown>, deleted: boolean): Record<string, unknown> => ({
  id: textOf(data.id),
  name: textOf(data.name),
  description: textOf(data.description) || null,
  default_subscription: textOf(data.defaultSubscription),
  deleted,
  created_at: textOf(data.createdAt),
  updated_at: textOf(data.updatedAt),
})

const resendChoicesOf = (data: Record<string, unknown>): Record<string, unknown> => ({
  email: textOf(data.email),
  topics: listOf(data.topics).map((topic) => {
    const held = recordOf(topic)
    return { id: textOf(held.id), subscription: textOf(held.subscription) }
  }),
})

const resendDataOf = (
  type: DashboardWebhookEvent,
  data: Record<string, unknown>,
  at: string,
): Record<string, unknown> => {
  if (DASHBOARD_WEBHOOK_CONTACT_EVENTS.includes(type)) return resendContactOf(data)
  if (type === DASHBOARD_WEBHOOK_EVENTS.CONTACT_TOPICS_UPDATED) return resendChoicesOf(data)
  if (DASHBOARD_WEBHOOK_TOPIC_EVENTS.includes(type)) {
    return resendTopicOf(data, type === DASHBOARD_WEBHOOK_EVENTS.TOPIC_DELETED)
  }
  if (DASHBOARD_WEBHOOK_DOMAIN_EVENTS.includes(type)) {
    return resendDomainDataOf(data as z.output<typeof domainView>)
  }
  if (DASHBOARD_WEBHOOK_SUPPRESSION_EVENTS.includes(type)) {
    return resendSuppressionOf(data as z.output<typeof suppressionView>)
  }
  if (DASHBOARD_WEBHOOK_INBOX_EVENTS.includes(type)) return resendInboxEventOf(type, data)
  if (type === DASHBOARD_WEBHOOK_EVENTS.EMAIL_RECEIVED) {
    return {
      email_id: textOf(data.id),
      created_at: at,
      from: textOf(data.from),
      to: addressesOf(data.to),
      bcc: [],
      cc: [],
      received_for: addressesOf(data.to),
      message_id: '',
      subject: textOf(data.subject),
      attachments: listOf(data.attachments).map(resendFileOf),
    }
  }
  if (typeof data.emailId !== 'string') return data
  const detail = textOf(data.detail)
  return {
    email_id: data.emailId,
    created_at: textOf(data.createdAt) || at,
    message_id: '',
    from: textOf(data.from),
    to: listOf(data.to),
    subject: textOf(data.subject),
    tags: data.tags ?? {},
    ...(data.templateId ? { template_id: data.templateId } : {}),
    ...(data.broadcastId ? { broadcast_id: data.broadcastId } : {}),
    ...(type === DASHBOARD_WEBHOOK_EVENTS.EMAIL_BOUNCED
      ? { bounce: { message: detail, type: '', subType: '' } }
      : {}),
    ...(type === DASHBOARD_WEBHOOK_EVENTS.EMAIL_CLICKED
      ? { click: { link: detail, ipAddress: '', timestamp: at, userAgent: '' } }
      : {}),
    ...(type === DASHBOARD_WEBHOOK_EVENTS.EMAIL_FAILED ? { failed: { reason: detail } } : {}),
  }
}

const bodyOf = (
  hook: DashboardWebhookRow,
  type: DashboardWebhookEvent,
  eventId: string,
  now: number,
  data: Record<string, unknown>,
): string => {
  const at = new Date(now).toISOString()
  return webhookFormatOf(hook) === DASHBOARD_WEBHOOK_FORMATS.RESEND
    ? JSON.stringify({
        type: DASHBOARD_WEBHOOK_RESEND_TYPES[type] ?? type,
        created_at: at,
        data: resendDataOf(type, data, at),
      })
    : JSON.stringify({ id: eventId, type, createdAt: at, data })
}

const delivered = (status: number): boolean =>
  status >= DASHBOARD_WEBHOOK_OK_MIN && status <= DASHBOARD_WEBHOOK_OK_MAX

export const attemptDelivery = async (
  store: DashboardStore,
  ports: DashboardPorts,
  hook: DashboardWebhookRow,
  delivery: DashboardWebhookDeliveryRow,
): Promise<DashboardWebhookDeliveryRow> => {
  const now = ports.now()
  let status = 0
  let error = ''
  try {
    const secret = await webhookSecretOf(ports, hook)
    const headers = await headersOf(hook, secret, delivery, now)
    const answer = await ports.post(hook.url, delivery.body, headers)
    status = answer.status
  } catch (cause) {
    error = (cause instanceof Error ? cause.message : DASHBOARD_WEBHOOK_UNREACHED).slice(
      0,
      DASHBOARD_WEBHOOK_ERROR_MAX,
    )
  }
  const attempts = delivery.attempts + 1
  const wait = DASHBOARD_WEBHOOK_BACKOFF_MS[attempts - 1]
  const state = delivered(status)
    ? DASHBOARD_DELIVERY_STATES.DELIVERED
    : wait === undefined
      ? DASHBOARD_DELIVERY_STATES.FAILED
      : DASHBOARD_DELIVERY_STATES.PENDING
  const tried: DashboardWebhookDeliveryRow = {
    ...delivery,
    updatedAt: now,
    state,
    attempts,
    status,
    error,
    lastAttemptAt: now,
    nextAttemptAt:
      state === DASHBOARD_DELIVERY_STATES.PENDING && wait !== undefined ? now + wait : null,
  }
  const [kept] = await Promise.all([
    store.replace(DASHBOARD_COLLECTIONS.WEBHOOK_DELIVERIES, tried),
    store.adjust(DASHBOARD_COLLECTIONS.WEBHOOKS, hook.workspaceId, hook.id, {
      at: now,
      set: { lastDeliveryAt: now, lastStatus: status },
    }),
  ])
  return kept ?? tried
}

export const deliverTo = async (
  store: DashboardStore,
  ports: DashboardPorts,
  hook: DashboardWebhookRow,
  type: DashboardWebhookEvent,
  eventId: string,
  data: Record<string, unknown>,
): Promise<DashboardWebhookDeliveryRow> => {
  const id = `${eventId}:${hook.id}`
  const now = ports.now()
  const started: DashboardWebhookDeliveryRow = {
    id,
    workspaceId: hook.workspaceId,
    createdAt: now,
    updatedAt: now,
    webhookId: hook.id,
    eventId,
    type,
    body: bodyOf(hook, type, eventId, now, data),
    state: DASHBOARD_DELIVERY_STATES.PENDING,
    attempts: 0,
    status: 0,
    error: '',
    nextAttemptAt: ports.queuesWebhooks ? now : now + DASHBOARD_WEBHOOK_LEASE_MS,
    lastAttemptAt: null,
  }
  if (!(await store.insert(DASHBOARD_COLLECTIONS.WEBHOOK_DELIVERIES, started))) {
    const first = await store.get(DASHBOARD_COLLECTIONS.WEBHOOK_DELIVERIES, hook.workspaceId, id)
    return first ?? started
  }
  if (ports.queuesWebhooks) return started
  if (!ports.webhooksAfter) return attemptDelivery(store, ports, hook, started)
  await afterwards(ports.webhooksAfter, 'webhook_attempted', () =>
    attemptDelivery(store, ports, hook, started),
  )
  return started
}

export const enabledWebhooks = (
  store: DashboardStore,
  workspaceId: string,
): Promise<DashboardWebhookRow[]> =>
  store.rows(DASHBOARD_COLLECTIONS.WEBHOOKS, {
    workspaceId,
    filters: { status: DASHBOARD_WEBHOOK_STATUSES.ENABLED },
    limit: Number.MAX_SAFE_INTEGER,
    offset: 0,
  })

export const tellWebhooks = async (
  store: DashboardStore,
  ports: DashboardPorts,
  hooks: DashboardWebhookRow[],
  type: DashboardWebhookEvent,
  eventId: string,
  data: Record<string, unknown>,
): Promise<void> => {
  const listening = hooks
    .filter((hook) => hook.events.includes(type))
    .slice(0, DASHBOARD_WEBHOOK_TOLD_MAX)
  const [first] = listening
  if (!first) return
  const { workspaceId } = first
  const now = ports.now()
  const left = await textLeftNow(store, now, workspaceId)
  const characters = left === null ? 0 : charactersIn(data) * listening.length
  const given = await textTaken(
    store,
    now,
    workspaceId,
    left,
    characters * DASHBOARD_TEXT_PER_CHARACTER,
  )
  if (!given) return
  try {
    await Promise.all(
      listening.map((hook) => deliverTo(store, ports, hook, type, eventId, data)),
    )
  } finally {
    given()
  }
}

export const emitWebhookEvent = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspaceId: string,
  type: DashboardWebhookEvent,
  eventId: string,
  data: Record<string, unknown>,
): Promise<void> =>
  tellWebhooks(store, ports, await enabledWebhooks(store, workspaceId), type, eventId, data)

const dueDelivery = async (
  store: DashboardStore,
  ports: DashboardPorts,
  delivery: DashboardWebhookDeliveryRow,
): Promise<void> => {
  const { workspaceId, webhookId } = delivery
  try {
    const hook = await store.get(DASHBOARD_COLLECTIONS.WEBHOOKS, workspaceId, webhookId)
    if (hook?.status === DASHBOARD_WEBHOOK_STATUSES.ENABLED) {
      await attemptDelivery(store, ports, hook, delivery)
      return
    }
    await store.replace(DASHBOARD_COLLECTIONS.WEBHOOK_DELIVERIES, {
      ...delivery,
      updatedAt: ports.now(),
      state: DASHBOARD_DELIVERY_STATES.FAILED,
      nextAttemptAt: null,
    })
  } catch (error) {
    log.error('delivery_failed', {
      workspaceId,
      deliveryId: delivery.id,
      error: error instanceof Error ? error.message : String(error),
    })
  }
}

export const deliverDueWebhooks = async (
  store: DashboardStore,
  ports: DashboardPorts,
): Promise<number> => {
  const turns: DashboardTurns = {
    lanes: DASHBOARD_WEBHOOK_LANES,
    until: ports.now() + DASHBOARD_WEBHOOK_TICK_MS,
    now: ports.now,
  }
  let tried = 0
  for (let round = 0; round < DASHBOARD_WEBHOOK_ROUNDS_PER_TICK; round += 1) {
    const now = ports.now()
    if (now >= turns.until) break
    const due = await store.claimDue(
      DASHBOARD_COLLECTIONS.WEBHOOK_DELIVERIES,
      now,
      now + DASHBOARD_WEBHOOK_LEASE_MS,
      DASHBOARD_WEBHOOKS_PER_ROUND,
    )
    const left = await takeTurns(
      due,
      turns,
      (delivery) => dueDelivery(store, ports, delivery),
      ({ webhookId }) => webhookId,
    )
    tried += due.length - left.length
    await handBack(store, DASHBOARD_COLLECTIONS.WEBHOOK_DELIVERIES, left, ports.now)
    if (due.length < DASHBOARD_WEBHOOKS_PER_ROUND) break
  }
  return tried
}
