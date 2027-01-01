import {
  CLOUDFLARE_EMAIL_EVENT_ID_PREFIX,
  CLOUDFLARE_EMAIL_EVENT_TYPES,
  CLOUDFLARE_EMAIL_EVENTS,
  CLOUDFLARE_EMAIL_FAILED_DETAILS,
  CLOUDFLARE_EMAIL_HARD,
  CLOUDFLARE_EMAIL_LISTED_MS,
  CLOUDFLARE_EMAIL_LOG_SCOPE,
  CLOUDFLARE_EMAIL_PARTIES_SENT_TO,
  CLOUDFLARE_EMAIL_SENT_ID_PREFIX,
  CLOUDFLARE_EMAIL_SUPPRESSED,
  CLOUDFLARE_EMAIL_SUPPRESSED_ID_PREFIX,
  CLOUDFLARE_EMAIL_UNSENT_EVENTS,
  cloudflareEmailLeftOut,
} from '#api/constants/cloudflare-email'
import {
  DASHBOARD_PLATFORM_EVENT_EARLY_MS,
  DASHBOARD_PLATFORM_EVENTS,
  DASHBOARD_PLATFORM_TAG_EMAIL,
  DASHBOARD_PLATFORM_TAG_WORKSPACE,
} from '#api/constants/dashboard-platform'
import { DASHBOARD_PLATFORM_OUTCOMES } from '#api/constants/dashboard-sets'
import { cloudflareEmailFound } from '#api/lib/dashboard/cloudflare-email-found'
import { cloudflareMessageIdOf } from '#api/lib/dashboard/cloudflare-email-ids'
import {
  cloudflareRelayAhead,
  cloudflareRelayBody,
  cloudflareRelaySigned,
} from '#api/lib/dashboard/cloudflare-email-relayed'
import { cloudflareEvent, cloudflareRelayBatch } from '#api/lib/dashboard/cloudflare-email-shapes'
import { oneLine } from '#api/lib/dashboard/mail-text'
import { platformEventHandled } from '#api/lib/dashboard/platform-events'
import { createLog } from '#api/lib/log'
import type { DashboardEmailRow } from '#api/types/interfaces/dashboard'
import type {
  DashboardPlatformDeps,
  DashboardPlatformEmailData,
  DashboardPlatformSuppressionData,
} from '#api/types/interfaces/dashboard-platform'
import type { DashboardSendReport } from '#api/types/interfaces/dashboard-service-link'
import type { DashboardCloudflareEmail } from '#api/types/interfaces/cloudflare-email'
import type { CloudflareRelayReceiver } from '#api/types/types/cloudflare-email'
import type { DashboardPlatformOutcome } from '#api/types/types/dashboard-sets'
import type { WebhookPayload } from '@repo/sdk'
import type { z } from 'zod'

const log = createLog(CLOUDFLARE_EMAIL_LOG_SCOPE)

const parsed = (body: Uint8Array): unknown => {
  try {
    return JSON.parse(new TextDecoder().decode(body)) as unknown
  } catch {
    return null
  }
}

const reportOf = (
  { payload: { sender, recipient, subject } }: z.output<typeof cloudflareEvent>,
  at: number,
): DashboardSendReport => ({
  sender: sender.trim().toLowerCase(),
  recipient: recipient.trim().toLowerCase(),
  subject: subject === undefined ? null : oneLine(subject),
  at,
})

const isLeftOut = (
  type: string,
  { rejection }: z.output<typeof cloudflareEvent>['payload'],
): boolean =>
  type === CLOUDFLARE_EMAIL_EVENTS.REJECTED &&
  rejection?.reason === CLOUDFLARE_EMAIL_SUPPRESSED &&
  CLOUDFLARE_EMAIL_PARTIES_SENT_TO.includes(rejection.party)

const detailOf = (
  type: string,
  payload: z.output<typeof cloudflareEvent>['payload'],
): string => {
  const { delivery, bounce, failure, recipient, rejection, complaint } = payload
  const { BOUNCED, COMPLAINED, FAILED, REJECTED } = CLOUDFLARE_EMAIL_EVENTS
  const answered = delivery?.smtpResponse ?? ''
  if (type === BOUNCED) return bounce?.reason || answered
  if (type === COMPLAINED) return complaint?.type ?? ''
  if (type === FAILED) {
    const reason = failure?.reason ?? ''
    return CLOUDFLARE_EMAIL_FAILED_DETAILS[reason] ?? reason
  }
  if (type !== REJECTED) return answered
  return isLeftOut(type, payload)
    ? cloudflareEmailLeftOut(recipient)
    : rejection?.detail || rejection?.reason || ''
}

const emailPayload = (
  { id: emailId, workspaceId, providerId }: DashboardEmailRow,
  recipient: string,
  told: Pick<WebhookPayload<unknown>, 'id' | 'type' | 'createdAt'>,
  detail: string,
): WebhookPayload<DashboardPlatformEmailData> => ({
  ...told,
  data: {
    emailId: providerId ?? '',
    messageId: providerId ?? '',
    recipients: [recipient],
    diagnostic: detail || null,
    tags: {
      [DASHBOARD_PLATFORM_TAG_WORKSPACE]: workspaceId,
      [DASHBOARD_PLATFORM_TAG_EMAIL]: emailId,
    },
  },
})

const payloadsOf = (
  email: DashboardEmailRow,
  { type, payload }: z.output<typeof cloudflareEvent>,
  at: number,
): WebhookPayload<unknown>[] => {
  const { eventId, recipient, bounce } = payload
  const createdAt = new Date(at).toISOString()
  const main = emailPayload(
    email,
    recipient,
    {
      id: `${CLOUDFLARE_EMAIL_EVENT_ID_PREFIX}${eventId}`,
      type: isLeftOut(type, payload)
        ? DASHBOARD_PLATFORM_EVENTS.EMAIL_SUPPRESSED
        : (CLOUDFLARE_EMAIL_EVENT_TYPES[type] ?? ''),
      createdAt,
    },
    detailOf(type, payload),
  )
  if (CLOUDFLARE_EMAIL_UNSENT_EVENTS.includes(type)) return [main]
  const sent = emailPayload(
    email,
    recipient,
    {
      id: `${CLOUDFLARE_EMAIL_SENT_ID_PREFIX}${email.id}`,
      type: DASHBOARD_PLATFORM_EVENTS.EMAIL_SENT,
      createdAt,
    },
    '',
  )
  const listed =
    type === CLOUDFLARE_EMAIL_EVENTS.COMPLAINED ||
    (type === CLOUDFLARE_EMAIL_EVENTS.BOUNCED && bounce?.type === CLOUDFLARE_EMAIL_HARD)
  if (!listed) return [sent, main]
  const suppression: WebhookPayload<DashboardPlatformSuppressionData> = {
    id: `${CLOUDFLARE_EMAIL_SUPPRESSED_ID_PREFIX}${eventId}`,
    type: DASHBOARD_PLATFORM_EVENTS.SUPPRESSION_ADDED,
    createdAt,
    data: { email: recipient },
  }
  return [sent, main, suppression]
}

const isListed = async (
  { ports }: DashboardPlatformDeps,
  { workspaceId }: DashboardEmailRow,
  recipient: string,
): Promise<boolean> => {
  const page = await ports.suppressions?.list(workspaceId, { limit: 1, q: recipient })
  return Boolean(page?.items.length)
}

const eventTaken = async (
  deps: DashboardPlatformDeps,
  link: DashboardCloudflareEmail,
  given: unknown,
  ahead: number,
): Promise<DashboardPlatformOutcome> => {
  const { ACCEPTED, IGNORED, UNAVAILABLE } = DASHBOARD_PLATFORM_OUTCOMES
  const read = cloudflareEvent.safeParse(given)
  if (!read.success || !CLOUDFLARE_EMAIL_EVENT_TYPES[read.data.type]) return IGNORED
  const { data: event } = read
  const messageId = cloudflareMessageIdOf(event.payload.messageId)
  if (!messageId) return IGNORED
  const now = deps.ports.now()
  const told = Date.parse(event.metadata.eventTimestamp) + ahead
  const at = Number.isFinite(told) ? told : now
  const isEarly = Number.isFinite(told) && now - told < DASHBOARD_PLATFORM_EVENT_EARLY_MS
  const domain = event.source.domain.toLowerCase()
  const { email, letter } = await cloudflareEmailFound(deps, link, {
    domain,
    messageId,
    report: reportOf(event, at),
    isLast: !isEarly,
  })
  if (!email) {
    if (letter?.letterId === null) return IGNORED
    if (isEarly || (letter && link.sends.holds(letter.letterId))) return UNAVAILABLE
    log.warn('cloudflare_email_event_uncorrelated', { type: event.type, domain })
    return IGNORED
  }
  const waits = Number.isFinite(told) && now - told < CLOUDFLARE_EMAIL_LISTED_MS
  for (const payload of payloadsOf(email, event, at)) {
    const listing = payload.type === DASHBOARD_PLATFORM_EVENTS.SUPPRESSION_ADDED
    if (listing && waits && !(await isListed(deps, email, event.payload.recipient))) {
      return UNAVAILABLE
    }
    const outcome = await platformEventHandled(email.workspaceId, payload, deps)
    if (outcome === UNAVAILABLE) return UNAVAILABLE
  }
  return ACCEPTED
}

const isUntaken = async (
  deps: DashboardPlatformDeps,
  link: DashboardCloudflareEmail,
  given: unknown,
  ahead: number,
): Promise<boolean> => {
  try {
    return (await eventTaken(deps, link, given, ahead)) === DASHBOARD_PLATFORM_OUTCOMES.UNAVAILABLE
  } catch (error) {
    log.error('cloudflare_email_event_failed', {
      error: error instanceof Error ? error.message : String(error),
    })
    return true
  }
}

export const receiveCloudflareEvents: CloudflareRelayReceiver = async (delivery, deps) => {
  const { cloudflare, store, ports } = deps
  const { IGNORED, ACCEPTED, UNVERIFIED } = DASHBOARD_PLATFORM_OUTCOMES
  if (!cloudflare || !(await cloudflareRelaySigned(cloudflare, delivery))) {
    return { outcome: UNVERIFIED, again: [] }
  }
  const ahead = cloudflareRelayAhead(cloudflare, delivery)
  const { bytes, refused } = await cloudflareRelayBody(delivery)
  if (!bytes) return { outcome: refused, again: [] }
  const batch = cloudflareRelayBatch.safeParse(parsed(bytes))
  if (!batch.success) return { outcome: IGNORED, again: [] }
  const handling: DashboardPlatformDeps = { store, ports, platform: null }
  const again: number[] = []
  for (const [index, given] of batch.data.events.entries()) {
    if (await isUntaken(handling, cloudflare, given, ahead)) again.push(index)
  }
  return { outcome: ACCEPTED, again }
}
