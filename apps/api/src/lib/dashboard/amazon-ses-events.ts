import {
  AMAZON_SES_AUTO_REPLY,
  AMAZON_SES_BOT,
  AMAZON_SES_EARLY_TAKES,
  AMAZON_SES_EVENT_ID_PREFIX,
  AMAZON_SES_EVENT_TYPES,
  AMAZON_SES_LISTED_KINDS,
  AMAZON_SES_LOG_SCOPE,
  AMAZON_SES_NOT_SPAM,
  AMAZON_SES_PERMANENT,
  AMAZON_SES_PLATFORM_EVENTS,
  AMAZON_SES_REJECTED_DETAIL,
  AMAZON_SES_SENT_ID_PREFIX,
  AMAZON_SES_SUPPRESSED_ID_PREFIX,
  amazonSesLeftOut,
} from '#api/constants/amazon-ses'
import { AWS_LIST_JOIN } from '#api/constants/aws'
import {
  DASHBOARD_PLATFORM_EVENTS,
  DASHBOARD_PLATFORM_TAG_EMAIL,
  DASHBOARD_PLATFORM_TAG_WORKSPACE,
} from '#api/constants/dashboard-platform'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_PLATFORM_OUTCOMES,
  DASHBOARD_SUPPRESSION_REASONS,
} from '#api/constants/dashboard-sets'
import { amazonSesMessageIdOf } from '#api/lib/dashboard/amazon-ses-place'
import { amazonSesListedNoted } from '#api/lib/dashboard/amazon-ses-suppressions'
import { letterAddressOf } from '#api/lib/dashboard/letter-files'
import { platformEventHandled } from '#api/lib/dashboard/platform-events'
import { createLog } from '#api/lib/log'
import type {
  AmazonSesHappened,
  DashboardAmazonSes,
} from '#api/types/interfaces/amazon-ses'
import type { DashboardEmailRow } from '#api/types/interfaces/dashboard'
import type {
  DashboardPlatformDeps,
  DashboardPlatformEmailData,
  DashboardPlatformSuppressionData,
} from '#api/types/interfaces/dashboard-platform'
import type { AmazonSesEvent, AmazonSesPerson } from '#api/types/types/amazon-ses'
import type { DashboardPlatformOutcome } from '#api/types/types/dashboard-sets'
import type { WebhookPayload } from '@repo/sdk'

const log = createLog(AMAZON_SES_LOG_SCOPE)

const { BOUNCE, CLICK, COMPLAINT, DELAY, DELIVERY, OPEN, REJECT } = AMAZON_SES_EVENT_TYPES

const { ACCEPTED, IGNORED, UNAVAILABLE } = DASHBOARD_PLATFORM_OUTCOMES

const addressesOf = (people: readonly AmazonSesPerson[]): string[] =>
  people.map(({ emailAddress }) => letterAddressOf(emailAddress).email)

const leftOutOf = (people: string[]): string => amazonSesLeftOut(people.join(AWS_LIST_JOIN))

const saidOf = (people: readonly AmazonSesPerson[]): string =>
  people.find(({ diagnosticCode }) => diagnosticCode)?.diagnosticCode ?? ''

const bounceOf = ({ bounce }: AmazonSesEvent): AmazonSesHappened | null => {
  if (!bounce || bounce.bounceSubType === AMAZON_SES_AUTO_REPLY) return null
  const people = addressesOf(bounce.bouncedRecipients)
  if (AMAZON_SES_LISTED_KINDS.includes(bounce.bounceSubType)) {
    return {
      type: DASHBOARD_PLATFORM_EVENTS.EMAIL_SUPPRESSED,
      at: bounce.timestamp,
      recipients: people,
      detail: leftOutOf(people),
      listed: null,
    }
  }
  return {
    type: DASHBOARD_PLATFORM_EVENTS.EMAIL_BOUNCED,
    at: bounce.timestamp,
    recipients: people,
    detail: saidOf(bounce.bouncedRecipients) || bounce.bounceSubType,
    listed:
      bounce.bounceType === AMAZON_SES_PERMANENT ? DASHBOARD_SUPPRESSION_REASONS.BOUNCE : null,
  }
}

const complaintOf = ({ complaint }: AmazonSesEvent): AmazonSesHappened | null => {
  if (!complaint || complaint.complaintFeedbackType === AMAZON_SES_NOT_SPAM) return null
  const people = addressesOf(complaint.complainedRecipients)
  const held = AMAZON_SES_LISTED_KINDS.includes(complaint.complaintSubType)
  return {
    type: held
      ? DASHBOARD_PLATFORM_EVENTS.EMAIL_SUPPRESSED
      : DASHBOARD_PLATFORM_EVENTS.EMAIL_COMPLAINED,
    at: complaint.timestamp,
    recipients: people,
    detail: held ? leftOutOf(people) : complaint.complaintFeedbackType,
    listed: held ? null : DASHBOARD_SUPPRESSION_REASONS.COMPLAINT,
  }
}

const happenedOf = (event: AmazonSesEvent): AmazonSesHappened | null => {
  const { eventType, mail, delivery, deliveryDelay, open, click } = event
  const type = AMAZON_SES_PLATFORM_EVENTS[eventType]
  if (!type) return null
  const plain = { type, at: mail.timestamp, recipients: mail.destination, detail: '', listed: null }
  if (eventType === BOUNCE) return bounceOf(event)
  if (eventType === COMPLAINT) return complaintOf(event)
  if (eventType === REJECT) return { ...plain, detail: AMAZON_SES_REJECTED_DETAIL }
  if (eventType === DELIVERY && delivery) {
    return {
      ...plain,
      at: delivery.timestamp,
      recipients: delivery.recipients,
      detail: delivery.smtpResponse,
    }
  }
  if (eventType === DELAY && deliveryDelay) {
    return {
      ...plain,
      at: deliveryDelay.timestamp,
      recipients: addressesOf(deliveryDelay.delayedRecipients),
      detail: saidOf(deliveryDelay.delayedRecipients) || deliveryDelay.delayType,
    }
  }
  if (eventType === OPEN || eventType === CLICK) {
    const seen = open ?? click
    if (!seen || seen.isBotEvent === AMAZON_SES_BOT) return null
    return { ...plain, at: seen.timestamp, recipients: [], detail: click?.link ?? '' }
  }
  return plain
}

const emailOf = async (
  { store, ports }: DashboardPlatformDeps,
  workspaceId: string,
  emailId: string,
  messageId: string,
): Promise<DashboardEmailRow | null> => {
  const row = await store.get(DASHBOARD_COLLECTIONS.EMAILS, workspaceId, emailId)
  if (!row || row.providerId) return row
  const adopted = await store.amend(DASHBOARD_COLLECTIONS.EMAILS, workspaceId, emailId, {
    at: ports.now(),
    when: { providerId: null },
    set: { providerId: messageId },
  })
  return adopted ?? store.get(DASHBOARD_COLLECTIONS.EMAILS, workspaceId, emailId)
}

const payloadsOf = async (
  { region, tools }: DashboardAmazonSes,
  { mail: { messageId }, eventType }: AmazonSesEvent,
  { type, at, recipients, detail, listed }: AmazonSesHappened,
  { id: emailId, workspaceId, providerId }: DashboardEmailRow,
  now: number,
): Promise<WebhookPayload<unknown>[]> => {
  const sent = type === DASHBOARD_PLATFORM_EVENTS.EMAIL_SENT
  const mark = await tools.hash(JSON.stringify([messageId, eventType, at, recipients, detail]))
  const told = Date.parse(at)
  const createdAt = new Date(Number.isFinite(told) ? told : now).toISOString()
  const main: WebhookPayload<DashboardPlatformEmailData> = {
    id: sent ? `${AMAZON_SES_SENT_ID_PREFIX}${emailId}` : `${AMAZON_SES_EVENT_ID_PREFIX}${mark}`,
    type,
    createdAt,
    data: {
      emailId: providerId ?? messageId,
      ...(sent ? { messageId: amazonSesMessageIdOf(messageId, region) } : {}),
      ...(recipients.length > 0 ? { recipients } : {}),
      diagnostic: detail || null,
      tags: {
        [DASHBOARD_PLATFORM_TAG_WORKSPACE]: workspaceId,
        [DASHBOARD_PLATFORM_TAG_EMAIL]: emailId,
      },
    },
  }
  if (!listed) return [main]
  return [
    main,
    ...recipients.map(
      (email, index): WebhookPayload<DashboardPlatformSuppressionData> => ({
        id: `${AMAZON_SES_SUPPRESSED_ID_PREFIX}${mark}:${index}`,
        type: DASHBOARD_PLATFORM_EVENTS.SUPPRESSION_ADDED,
        createdAt,
        data: { email },
      }),
    ),
  ]
}

export const amazonSesEventTaken = async (
  deps: DashboardPlatformDeps,
  link: DashboardAmazonSes,
  event: AmazonSesEvent,
  taken: number,
): Promise<DashboardPlatformOutcome> => {
  const { messageId, tags, timestamp } = event.mail
  const workspaceId = tags[DASHBOARD_PLATFORM_TAG_WORKSPACE]?.[0]
  const emailId = tags[DASHBOARD_PLATFORM_TAG_EMAIL]?.[0]
  if (!workspaceId || !emailId) return IGNORED
  const now = deps.ports.now()
  const sentAt = Date.parse(timestamp)
  if (event.eventType === AMAZON_SES_EVENT_TYPES.SEND) {
    link.sends.told(emailId, messageId, Math.min(now, sentAt))
  }
  const happened = happenedOf(event)
  if (!happened) return IGNORED
  const email = await emailOf(deps, workspaceId, emailId, messageId)
  if (!email) {
    if (taken < AMAZON_SES_EARLY_TAKES || link.sends.holds(emailId)) return UNAVAILABLE
    log.warn('amazon_ses_event_uncorrelated', { workspaceId, type: event.eventType })
    return IGNORED
  }
  if (happened.listed) {
    await amazonSesListedNoted(link, workspaceId, happened.recipients, happened.listed)
  }
  for (const payload of await payloadsOf(link, event, happened, email, now)) {
    if ((await platformEventHandled(workspaceId, payload, deps)) === UNAVAILABLE) return UNAVAILABLE
  }
  return ACCEPTED
}
