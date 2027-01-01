import { DASHBOARD_BODY_FIELDS } from '#api/constants/dashboard'
import {
  DASHBOARD_PLATFORM_EVENTS,
  DASHBOARD_PLATFORM_SEND_KEY,
  DASHBOARD_PLATFORM_TAG_EMAIL,
  DASHBOARD_PLATFORM_TAG_WORKSPACE,
} from '#api/constants/dashboard-platform'
import { DASHBOARD_COLLECTIONS, DASHBOARD_PLATFORM_OUTCOMES } from '#api/constants/dashboard-sets'
import {
  OPEN_EMAIL_ARRIVAL_MAX_AGE_MS,
  OPEN_EMAIL_CORRELATION_MS,
  OPEN_EMAIL_CORRELATION_ROWS,
  OPEN_EMAIL_EVENT_ID_PREFIX,
  OPEN_EMAIL_EVENTS,
  OPEN_EMAIL_FAILED_DETAILS,
  OPEN_EMAIL_FAILED_TYPES,
  OPEN_EMAIL_FRESH_SECONDS,
  OPEN_EMAIL_ID_JOIN,
  OPEN_EMAIL_INBOUND_ID_PREFIX,
  OPEN_EMAIL_LEG,
  OPEN_EMAIL_LOG_SCOPE,
  OPEN_EMAIL_MS_PER_SECOND,
  OPEN_EMAIL_OUTCOME_RANK,
  OPEN_EMAIL_RECIPIENT_STATUSES,
  OPEN_EMAIL_REFUSED_WAIT_MS,
  OPEN_EMAIL_SIGNATURE_HEADER,
  OPEN_EMAIL_SIGNATURE_PREFIX,
  OPEN_EMAIL_SUBMITTED_FAILED_DETAIL,
  OPEN_EMAIL_SUBMITTED_STATUSES,
  OPEN_EMAIL_SUPPRESSED_ID_SUFFIX,
} from '#api/constants/open-email'
import { headersFrom } from '#api/lib/dashboard/mail-headers'
import { openEmailArrival, openEmailBatch } from '#api/lib/dashboard/open-email-shapes'
import { platformEventHandled } from '#api/lib/dashboard/platform-events'
import { sameText, signedWith } from '#api/lib/dashboard/seal'
import { serviceText } from '#api/lib/dashboard/service-address'
import { createLog } from '#api/lib/log'
import type {
  DashboardPlatformDelivery,
  DashboardPlatformDeps,
  DashboardPlatformEmailData,
  DashboardPlatformRoutedData,
  DashboardPlatformSuppressionData,
} from '#api/types/interfaces/dashboard-platform'
import type { DashboardOpenEmailDeps, OpenEmailLeg } from '#api/types/interfaces/open-email'
import type { DashboardPlatformOutcome } from '#api/types/types/dashboard-sets'
import type { WebhookPayload } from '@repo/sdk'
import type { z } from 'zod'

const log = createLog(OPEN_EMAIL_LOG_SCOPE)

const signed = async (secret: string, delivery: DashboardPlatformDelivery): Promise<boolean> => {
  const given = (delivery.headers.get(OPEN_EMAIL_SIGNATURE_HEADER) ?? '').trim().toLowerCase()
  if (!given.startsWith(OPEN_EMAIL_SIGNATURE_PREFIX)) return false
  const wanted = await signedWith(secret, delivery.payload)
  return wanted !== '' && sameText(given.slice(OPEN_EMAIL_SIGNATURE_PREFIX.length), wanted)
}

const parsed = (payload: string): unknown => {
  try {
    return JSON.parse(payload) as unknown
  } catch {
    return null
  }
}

const momentOf = (seconds: number, now: number): string =>
  new Date(seconds > 0 ? seconds * OPEN_EMAIL_MS_PER_SECOND : now).toISOString()

const legOf = (deliveryId: string): OpenEmailLeg | null => {
  const match = OPEN_EMAIL_LEG.exec(deliveryId)
  return match ? { deliveryId: match[1] ?? '', recipient: match[2] ?? '' } : null
}

const ownIdOf = (deliveryId: string): string =>
  deliveryId.startsWith(DASHBOARD_PLATFORM_SEND_KEY)
    ? deliveryId.slice(DASHBOARD_PLATFORM_SEND_KEY.length)
    : ''

const emailPayload = (
  workspaceId: string,
  id: string,
  type: string,
  createdAt: string,
  leg: OpenEmailLeg,
  detail: string,
): WebhookPayload<DashboardPlatformEmailData> => ({
  id,
  type,
  createdAt,
  data: {
    emailId: leg.deliveryId,
    recipients: [leg.recipient],
    diagnostic: detail || null,
    tags: {
      [DASHBOARD_PLATFORM_TAG_WORKSPACE]: workspaceId,
      [DASHBOARD_PLATFORM_TAG_EMAIL]: ownIdOf(leg.deliveryId),
    },
  },
})

const newestTo = async (
  deps: DashboardPlatformDeps,
  workspaceId: string,
  recipient: string,
): Promise<string | null> => {
  const address = recipient.toLowerCase()
  const page = await deps.store.rows(DASHBOARD_COLLECTIONS.EMAILS, {
    workspaceId,
    search: address,
    since: deps.ports.now() - OPEN_EMAIL_CORRELATION_MS,
    without: DASHBOARD_BODY_FIELDS,
    limit: OPEN_EMAIL_CORRELATION_ROWS,
    offset: 0,
  })
  const found = page.find(
    (email) =>
      email.providerId?.startsWith(DASHBOARD_PLATFORM_SEND_KEY) &&
      [...email.to, ...email.cc, ...email.bcc].some((given) => given.toLowerCase() === address),
  )
  return found?.providerId ?? null
}

const translated = async (
  deps: DashboardPlatformDeps,
  workspaceId: string,
  id: string,
  event: z.output<typeof openEmailBatch>['events'][number],
): Promise<WebhookPayload<unknown>[]> => {
  const { data } = event
  const createdAt = momentOf(event.ts, deps.ports.now())
  const leg = legOf(serviceText(data.deliveryId))
  if (event.type === OPEN_EMAIL_EVENTS.EMAIL_SUBMITTED) {
    const status = serviceText(data.status)
    const type = OPEN_EMAIL_SUBMITTED_STATUSES[status]
    if (!leg || !type) return []
    const refusedThen = status === OPEN_EMAIL_RECIPIENT_STATUSES.FAILED
    return [
      emailPayload(
        workspaceId,
        id,
        type,
        createdAt,
        leg,
        refusedThen ? OPEN_EMAIL_SUBMITTED_FAILED_DETAIL : '',
      ),
    ]
  }
  if (event.type === OPEN_EMAIL_EVENTS.EMAIL_RELAYED) {
    if (!leg) return []
    return [
      emailPayload(
        workspaceId,
        id,
        DASHBOARD_PLATFORM_EVENTS.EMAIL_DELIVERED,
        createdAt,
        leg,
        '',
      ),
    ]
  }
  if (event.type === OPEN_EMAIL_EVENTS.EMAIL_FAILED) {
    if (!leg) return []
    const reason = serviceText(data.reason)
    const detail = serviceText(data.smtpReply) || OPEN_EMAIL_FAILED_DETAILS[reason] || ''
    const type = OPEN_EMAIL_FAILED_TYPES[reason] ?? DASHBOARD_PLATFORM_EVENTS.EMAIL_FAILED
    return [emailPayload(workspaceId, id, type, createdAt, leg, detail)]
  }
  const reported =
    event.type === OPEN_EMAIL_EVENTS.EMAIL_BOUNCED ||
    event.type === OPEN_EMAIL_EVENTS.EMAIL_COMPLAINED
  if (!reported) return []
  const recipient = serviceText(data.recipient).trim().toLowerCase()
  if (!recipient) return []
  const providerId = await newestTo(deps, workspaceId, recipient)
  if (!providerId) {
    log.warn('open_email_report_uncorrelated', { workspaceId, type: event.type })
    return []
  }
  const bounced = event.type === OPEN_EMAIL_EVENTS.EMAIL_BOUNCED
  const report = emailPayload(
    workspaceId,
    id,
    bounced
      ? DASHBOARD_PLATFORM_EVENTS.EMAIL_BOUNCED
      : DASHBOARD_PLATFORM_EVENTS.EMAIL_COMPLAINED,
    createdAt,
    { deliveryId: providerId, recipient },
    serviceText(bounced ? data.status : data.feedbackType),
  )
  if (data.suppressed !== true) return [report]
  const suppression: WebhookPayload<DashboardPlatformSuppressionData> = {
    id: `${id}${OPEN_EMAIL_SUPPRESSED_ID_SUFFIX}`,
    type: DASHBOARD_PLATFORM_EVENTS.SUPPRESSION_ADDED,
    createdAt,
    data: { email: recipient },
  }
  return [report, suppression]
}

const failedAtTheDoor = (
  event: z.output<typeof openEmailBatch>['events'][number],
): OpenEmailLeg | null => {
  const failed =
    event.type === OPEN_EMAIL_EVENTS.EMAIL_SUBMITTED &&
    serviceText(event.data.status) === OPEN_EMAIL_RECIPIENT_STATUSES.FAILED
  return failed ? legOf(serviceText(event.data.deliveryId)) : null
}

const stored = async (
  deps: DashboardPlatformDeps,
  workspaceId: string,
  leg: OpenEmailLeg,
): Promise<boolean> => {
  const row = await deps.store.find(DASHBOARD_COLLECTIONS.EMAILS, 'providerId', leg.deliveryId)
  return row?.workspaceId === workspaceId
}

const worse = (
  left: DashboardPlatformOutcome,
  right: DashboardPlatformOutcome,
): DashboardPlatformOutcome =>
  OPEN_EMAIL_OUTCOME_RANK[right] > OPEN_EMAIL_OUTCOME_RANK[left] ? right : left

const hookSecretOf = async (
  delivery: DashboardPlatformDelivery,
  deps: DashboardOpenEmailDeps,
): Promise<string | null> => {
  const hook = await deps.openEmail?.hookOf(delivery.workspaceId)
  return hook && (await signed(hook.secret, delivery)) ? hook.secret : null
}

export const receiveOpenEmailEvents = async (
  delivery: DashboardPlatformDelivery,
  deps: DashboardOpenEmailDeps,
): Promise<DashboardPlatformOutcome> => {
  if (!(await hookSecretOf(delivery, deps))) return DASHBOARD_PLATFORM_OUTCOMES.UNVERIFIED
  const batch = openEmailBatch.safeParse(parsed(delivery.payload))
  if (!batch.success) return DASHBOARD_PLATFORM_OUTCOMES.IGNORED
  const now = deps.ports.now()
  const age = Math.abs(now / OPEN_EMAIL_MS_PER_SECOND - batch.data.sentAt)
  if (age > OPEN_EMAIL_FRESH_SECONDS) return DASHBOARD_PLATFORM_OUTCOMES.UNVERIFIED
  const handling: DashboardPlatformDeps = { store: deps.store, ports: deps.ports, platform: null }
  let outcome: DashboardPlatformOutcome = DASHBOARD_PLATFORM_OUTCOMES.IGNORED
  for (const [index, event] of batch.data.events.entries()) {
    const door = failedAtTheDoor(event)
    if (door && !(await stored(handling, delivery.workspaceId, door))) {
      const early = now - event.ts * OPEN_EMAIL_MS_PER_SECOND < OPEN_EMAIL_REFUSED_WAIT_MS
      if (early) outcome = worse(outcome, DASHBOARD_PLATFORM_OUTCOMES.UNAVAILABLE)
      continue
    }
    if (door && !deps.openEmail?.legFailed(door.deliveryId, door.recipient)) continue
    const id = [`${OPEN_EMAIL_EVENT_ID_PREFIX}${batch.data.id}`, String(index)].join(
      OPEN_EMAIL_ID_JOIN,
    )
    for (const payload of await translated(handling, delivery.workspaceId, id, event)) {
      outcome = worse(outcome, await platformEventHandled(delivery.workspaceId, payload, handling))
    }
  }
  return outcome
}

export const receiveOpenEmailMail = async (
  delivery: DashboardPlatformDelivery,
  deps: DashboardOpenEmailDeps,
): Promise<DashboardPlatformOutcome> => {
  if (!(await hookSecretOf(delivery, deps))) return DASHBOARD_PLATFORM_OUTCOMES.UNVERIFIED
  const arrival = openEmailArrival.safeParse(parsed(delivery.payload))
  if (!arrival.success) return DASHBOARD_PLATFORM_OUTCOMES.IGNORED
  const age = deps.ports.now() - arrival.data.receivedAt * OPEN_EMAIL_MS_PER_SECOND
  if (arrival.data.receivedAt > 0 && age > OPEN_EMAIL_ARRIVAL_MAX_AGE_MS) {
    log.warn('open_email_arrival_stale', { workspaceId: delivery.workspaceId })
    return DASHBOARD_PLATFORM_OUTCOMES.IGNORED
  }
  const { message } = arrival.data
  const [author] = message.from
  const payload: WebhookPayload<DashboardPlatformRoutedData> = {
    id: `${OPEN_EMAIL_INBOUND_ID_PREFIX}${arrival.data.deliveryId}`,
    type: DASHBOARD_PLATFORM_EVENTS.EMAIL_ROUTED,
    createdAt: momentOf(arrival.data.receivedAt, deps.ports.now()),
    data: {
      routedMessageId: arrival.data.deliveryId,
      messageId: message.messageId ?? '',
      from: author?.email || arrival.data.from,
      fromName: author?.name ?? null,
      subject: message.subject ?? '',
      to: arrival.data.to,
      recipient: arrival.data.to,
      size: arrival.data.size,
      spam: message.auth?.junk === true,
      headers: headersFrom((name) => message.headers[name]?.[0]),
      content: {
        text: message.text,
        html: message.html,
        truncated: Boolean(
          message.textTruncated || message.htmlTruncated || message.bodiesOmitted,
        ),
        attachments: message.attachments.map((file) => ({
          filename: file.filename,
          mimeType: file.contentType,
          size: file.size,
          contentId: file.contentId,
          inline: file.inline,
          ...(file.content ? { content: file.content } : {}),
          ...(file.url ? { url: file.url } : {}),
        })),
      },
    },
  }
  return platformEventHandled(delivery.workspaceId, payload, {
    store: deps.store,
    ports: deps.ports,
    platform: null,
  })
}
