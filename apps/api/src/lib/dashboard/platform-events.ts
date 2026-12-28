import { DASHBOARD_LIMIT_IDS } from '#api/constants/dashboard'
import { countEmails } from '#api/lib/dashboard/plan-usage'
import {
  DASHBOARD_ADDRESS_AT,
  DASHBOARD_INBOUND_BODY_MAX,
  DASHBOARD_INBOUND_HEADER_MAX,
  DASHBOARD_PLATFORM_DOMAIN_EVENTS,
  DASHBOARD_SUPPRESSION_LOOKUP_MAX,
  DASHBOARD_PLATFORM_EVENTS,
  DASHBOARD_PLATFORM_EVENT_EARLY_MS,
  DASHBOARD_PLATFORM_EVENT_STATUSES,
  DASHBOARD_PLATFORM_FAILURE_MAX,
  DASHBOARD_PLATFORM_LOG_SCOPE,
  DASHBOARD_PLATFORM_TAG_EMAIL,
  DASHBOARD_PLATFORM_TAG_WORKSPACE,
} from '#api/constants/dashboard-platform'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_PLATFORM_OUTCOMES,
  DASHBOARD_WEBHOOK_EVENTS,
} from '#api/constants/dashboard-sets'
import { DASHBOARD_SYSTEM_EVENTS } from '#api/constants/dashboard-automations'
import {
  DASHBOARD_INBOUND_KEY_JOIN,
  DASHBOARD_INBOUND_PRIVATE_BODY,
} from '#api/constants/dashboard-inbound'
import {
  DASHBOARD_EMAIL_MESSAGE_FIELD,
  DASHBOARD_INBOX_HEADERS_MS,
} from '#api/constants/dashboard-inboxes'
import { systemSignals } from '#api/lib/dashboard/automation-engine'
import { domainLinkedTo, domainMoved, domainTold } from '#api/lib/dashboard/domains'
import { suppressionViewOf } from '#api/lib/dashboard/suppressions'
import { tellerFrom, told } from '#api/lib/dashboard/teller'
import { afterwards } from '#api/lib/dashboard/afterwards'
import { emailMoved } from '#api/lib/dashboard/email-move'
import { handledOnce } from '#api/lib/dashboard/event-once'
import {
  firstInboundCopy,
  inboundFileCountOf,
  inboundFileMetaOf,
  inboundFilesFrom,
  inboundFilesOf,
  inboundLeaseOf,
  inboundRawFrom,
  rawLinkFrom,
} from '#api/lib/dashboard/inbound-files'
import { arrivalKept, arrivalTried } from '#api/lib/dashboard/inbox-join'
import {
  arrivalPlaceOf,
  forwardNoted,
} from '#api/lib/dashboard/inbox-forwarding'
import { inboundBodyCounted, inboundBodyOf } from '#api/lib/dashboard/inbound-body'
import { inboundInlineKept, inboundInlineOf } from '#api/lib/dashboard/inbound-inline'
import { begun } from '#api/lib/dashboard/ask-once'
import { depthOfReceived } from '#api/lib/dashboard/mail-loops'
import { messageIdsIn, oneLine } from '#api/lib/dashboard/mail-text'
import { maskedSubjectOf, sealedLetter, secretLetterOf } from '#api/lib/dashboard/secret-letters'
import { forwardedCheckOf, isInfected, senderCheckOf } from '#api/lib/dashboard/sender-check'
import { emitWebhookEvent } from '#api/lib/dashboard/webhook-delivery'
import { createLog } from '#api/lib/log'
import type { DashboardEmailRow, DashboardInboundRow } from '#api/types/interfaces/dashboard'
import type {
  DashboardPlatformArrival,
  DashboardPlatformDelivery,
  DashboardPlatformDeps,
  DashboardPlatformDomainData,
  DashboardPlatformSuppressionData,
  DashboardPlatformEmailData,
  DashboardPlatformRoutedData,
} from '#api/types/interfaces/dashboard-platform'
import type {
  DashboardEmailStatus,
  DashboardPlatformOutcome,
} from '#api/types/types/dashboard-sets'
import type { WebhookPayload } from '@repo/sdk'

const log = createLog(DASHBOARD_PLATFORM_LOG_SCOPE)

const detailOf = (data: DashboardPlatformEmailData): string =>
  (data.diagnostic ?? data.error ?? data.reason ?? data.smtpResponse ?? data.url ?? '').slice(
    0,
    DASHBOARD_PLATFORM_FAILURE_MAX,
  )

const momentOf = (payload: WebhookPayload<unknown>, now: number): number => {
  const at = Date.parse(payload.createdAt)
  return Number.isFinite(at) ? at : now
}

const correlatedEmail = async (
  deps: DashboardPlatformDeps,
  workspaceId: string,
  emailId: string,
): Promise<DashboardEmailRow | null> => {
  const row = await deps.store.find(DASHBOARD_COLLECTIONS.EMAILS, 'providerId', emailId)
  return row && row.workspaceId === workspaceId ? row : null
}

const adoptedEmail = async (
  deps: DashboardPlatformDeps,
  workspaceId: string,
  ownId: string,
  providerId: string,
): Promise<DashboardEmailRow | null> => {
  const own = ownId
    ? await deps.store.get(DASHBOARD_COLLECTIONS.EMAILS, workspaceId, ownId)
    : null
  if (!own || own.providerId !== null || !(own.broadcastId || own.automation)) return null
  const adopted = await deps.store.amend(DASHBOARD_COLLECTIONS.EMAILS, workspaceId, ownId, {
    at: deps.ports.now(),
    when: { providerId: null },
    set: { providerId },
  })
  return adopted ?? correlatedEmail(deps, workspaceId, providerId)
}

const stillHandedOver = async (
  deps: DashboardPlatformDeps,
  workspaceId: string,
  ownId: string,
  payload: WebhookPayload<unknown>,
): Promise<boolean> => {
  if (!ownId) return false
  const now = deps.ports.now()
  if (now - momentOf(payload, now) >= DASHBOARD_PLATFORM_EVENT_EARLY_MS) return false
  const own = await deps.store.get(DASHBOARD_COLLECTIONS.EMAILS, workspaceId, ownId)
  return own === null || own.providerId === null
}

const messageIdKept = async (
  { store }: DashboardPlatformDeps,
  row: DashboardEmailRow,
  header: string,
  now: number,
): Promise<void> => {
  const [messageId] = messageIdsIn(header)
  if (!messageId) return
  await store.amend(DASHBOARD_COLLECTIONS.INBOX_EMAILS, row.workspaceId, row.id, {
    at: now,
    when: { [DASHBOARD_EMAIL_MESSAGE_FIELD]: null },
    set: { [DASHBOARD_EMAIL_MESSAGE_FIELD]: messageId },
  })
}

const emailEvent = async (
  workspaceId: string,
  payload: WebhookPayload<DashboardPlatformEmailData>,
  status: DashboardEmailStatus,
  deps: DashboardPlatformDeps,
): Promise<DashboardPlatformOutcome> => {
  const emailId = (payload.data.emailId ?? '').trim()
  if (!emailId) return DASHBOARD_PLATFORM_OUTCOMES.IGNORED
  const tags = payload.data.tags ?? {}
  const taggedWorkspace = tags[DASHBOARD_PLATFORM_TAG_WORKSPACE] ?? ''
  if (taggedWorkspace && taggedWorkspace !== workspaceId) return DASHBOARD_PLATFORM_OUTCOMES.IGNORED
  const ownId = taggedWorkspace ? (tags[DASHBOARD_PLATFORM_TAG_EMAIL] ?? '') : ''
  const row =
    (await correlatedEmail(deps, workspaceId, emailId)) ??
    (await adoptedEmail(deps, workspaceId, ownId, emailId))
  if (!row) {
    if (await stillHandedOver(deps, workspaceId, ownId, payload)) {
      return DASHBOARD_PLATFORM_OUTCOMES.UNAVAILABLE
    }
    log.warn('platform_event_uncorrelated', { workspaceId, type: payload.type })
    return DASHBOARD_PLATFORM_OUTCOMES.IGNORED
  }
  const now = deps.ports.now()
  if (deps.ports.selfHosted && payload.type === DASHBOARD_PLATFORM_EVENTS.EMAIL_SENT) {
    await messageIdKept(deps, row, payload.data.messageId ?? '', now)
  }
  const moved = await emailMoved(deps.store, deps.ports, row, {
    id: payload.id,
    type: payload.type,
    status,
    at: momentOf(payload, now),
    detail: detailOf(payload.data),
    recipients: payload.data.recipients?.length ?? 1,
  })
  return moved ? DASHBOARD_PLATFORM_OUTCOMES.ACCEPTED : DASHBOARD_PLATFORM_OUTCOMES.IGNORED
}

const domainEvent = async (
  workspaceId: string,
  payload: WebhookPayload<DashboardPlatformDomainData>,
  deps: DashboardPlatformDeps,
): Promise<DashboardPlatformOutcome> => {
  const platformDomainId = (payload.data.domainId ?? '').trim()
  if (!platformDomainId || !deps.ports.domains) return DASHBOARD_PLATFORM_OUTCOMES.IGNORED
  const row = await deps.store.find(
    DASHBOARD_COLLECTIONS.DOMAINS,
    'platformDomainId',
    platformDomainId,
  )
  if (!row || row.workspaceId !== workspaceId) return DASHBOARD_PLATFORM_OUTCOMES.IGNORED
  const linked = await deps.ports.domains.check(row)
  const checked = await domainMoved(deps.store, domainLinkedTo(row, linked, deps.ports.now()))
  if (!checked) return DASHBOARD_PLATFORM_OUTCOMES.IGNORED
  await domainTold(tellerFrom(deps.store, deps.ports), row, checked)
  return DASHBOARD_PLATFORM_OUTCOMES.ACCEPTED
}

const suppressionEvent = async (
  workspaceId: string,
  payload: WebhookPayload<DashboardPlatformSuppressionData>,
  deps: DashboardPlatformDeps,
): Promise<DashboardPlatformOutcome> => {
  const email = (payload.data.email ?? '').trim().toLowerCase()
  const port = deps.ports.suppressions
  if (!email || !port) return DASHBOARD_PLATFORM_OUTCOMES.IGNORED
  const page = await port.list(workspaceId, { limit: DASHBOARD_SUPPRESSION_LOOKUP_MAX, q: email })
  const entry = page.items.find((item) => item.email.toLowerCase() === email)
  if (!entry) return DASHBOARD_PLATFORM_OUTCOMES.IGNORED
  await told(tellerFrom(deps.store, deps.ports), workspaceId, [
    { type: DASHBOARD_WEBHOOK_EVENTS.SUPPRESSION_ADDED, data: { ...suppressionViewOf(entry) } },
  ])
  return DASHBOARD_PLATFORM_OUTCOMES.ACCEPTED
}

const clipped = (body: string | null | undefined): string | null =>
  body ? body.slice(0, DASHBOARD_INBOUND_BODY_MAX) : null

const headerOf = (value: string | null | undefined): string =>
  (value ?? '').slice(0, DASHBOARD_INBOUND_HEADER_MAX)

const receivedRowOf = async (
  { store, ports }: DashboardPlatformDeps,
  payload: WebhookPayload<DashboardPlatformRoutedData>,
  { id, workspaceId, to, domain, providerId, forwarded }: DashboardPlatformArrival,
): Promise<DashboardInboundRow> => {
  const { data } = payload
  const now = ports.now()
  const subject = headerOf(data.subject)
  const secret = secretLetterOf(subject)
  const content = secret ? undefined : data.content
  const text = content?.text ?? null
  const html = content?.html ?? null
  const body = secret
    ? DASHBOARD_INBOUND_PRIVATE_BODY
    : await inboundBodyOf(store, now, workspaceId, clipped(text), clipped(html))
  const infected = isInfected(data)
  const files = await inboundFilesFrom(ports, id, content?.attachments, now, infected)
  const raw = await inboundRawFrom(
    ports,
    secret || infected ? undefined : data.raw,
    inboundFileCountOf(content?.attachments),
    body.html,
    now,
  )
  return {
    id,
    workspaceId,
    createdAt: momentOf(payload, now),
    updatedAt: now,
    from: headerOf(data.from?.trim().toLowerCase()),
    fromName: headerOf(oneLine(data.fromName ?? '')) || null,
    to,
    subject: secret ? maskedSubjectOf(secret) : subject,
    text: body.text,
    html: body.html,
    truncated:
      Boolean(content?.truncated) ||
      (text?.length ?? 0) > DASHBOARD_INBOUND_BODY_MAX ||
      (html?.length ?? 0) > DASHBOARD_INBOUND_BODY_MAX,
    spam: Boolean(data.spam),
    size: data.size ?? 0,
    domain,
    messageId: headerOf(data.messageId),
    providerId,
    attachments: files,
    raw,
    dueAt: inboundLeaseOf(files, raw, now),
    bodyCause: body.cause,
    senderCheck: forwarded ? forwardedCheckOf(senderCheckOf(data)) : senderCheckOf(data),
    ...(secret
      ? {
          sealedLetter: await sealedLetter(ports, {
            subject,
            text: data.content?.text ?? '',
          }),
        }
      : {}),
  }
}

const receivedOnce = async (
  { store, ports }: DashboardPlatformDeps,
  row: DashboardInboundRow,
): Promise<DashboardInboundRow> => {
  const { workspaceId, id } = row
  if (!(await store.insert(DASHBOARD_COLLECTIONS.INBOUND, row))) {
    return (await store.get(DASHBOARD_COLLECTIONS.INBOUND, workspaceId, id)) ?? row
  }
  await inboundBodyCounted(store, ports.now(), row)
  await countEmails(store, ports, workspaceId, DASHBOARD_LIMIT_IDS.RECEIVED, 1)
  return row
}

const routedEvent = async (
  workspaceId: string,
  payload: WebhookPayload<DashboardPlatformRoutedData>,
  deps: DashboardPlatformDeps,
): Promise<DashboardPlatformOutcome> => {
  const { store, ports } = deps
  const { data } = payload
  const providerId = (data.routedMessageId ?? '').trim()
  const to = (data.recipient ?? data.to ?? '').trim().toLowerCase()
  const domain = to.split(DASHBOARD_ADDRESS_AT).pop() ?? ''
  if (!providerId || !domain) return DASHBOARD_PLATFORM_OUTCOMES.IGNORED
  const id = await ports.idFor(
    DASHBOARD_ID_PREFIXES.INBOUND,
    [workspaceId, providerId, to].join(DASHBOARD_INBOUND_KEY_JOIN),
  )
  const [owned, place, known] = await Promise.all([
    store.rows(DASHBOARD_COLLECTIONS.DOMAINS, {
      workspaceId,
      filters: { name: domain },
      limit: 1,
      offset: 0,
    }),
    arrivalPlaceOf(store, ports, { workspaceId, to, domain }),
    store.get(DASHBOARD_COLLECTIONS.INBOUND, workspaceId, id),
  ])
  if (owned.length === 0 || !place) return DASHBOARD_PLATFORM_OUTCOMES.IGNORED
  const { inbox, forwarded, workspaceId: homeId } = place
  const held =
    homeId === workspaceId ? known : await store.get(DASHBOARD_COLLECTIONS.INBOUND, homeId, id)
  const arrival = { ...place, id, providerId }
  const received =
    held ?? (await receivedOnce(deps, await receivedRowOf(deps, payload, arrival)))
  if (inbox && forwarded) await forwardNoted(deps, inbox)
  const open = secretLetterOf(headerOf(data.subject)) ? undefined : data
  const settled = await inboundInlineKept(
    store,
    ports,
    received,
    inboundInlineOf(id, open?.content?.attachments),
  )
  const teller = tellerFrom(store, ports)
  const linking =
    inbox &&
    begun(
      rawLinkFrom(ports, open?.raw, ports.now()).then((raw) =>
        arrivalKept(teller, inbox, settled, raw, data.headers ?? null),
      ),
    )
  const joining =
    inbox &&
    afterwards(undefined, 'arrival_joined', async () => {
      const link = await linking
      return link && arrivalTried(teller, inbox, link, DASHBOARD_INBOX_HEADERS_MS)
    })
  const kept = await firstInboundCopy(store, ports, settled)
  await emitWebhookEvent(
    store,
    ports,
    homeId,
    DASHBOARD_WEBHOOK_EVENTS.EMAIL_RECEIVED,
    payload.id,
    {
      id: received.id,
      from: received.from,
      to: received.to,
      subject: received.subject,
      attachments: inboundFilesOf(kept).map(inboundFileMetaOf),
    },
  )
  await linking
  await joining
  if (received.from) {
    const depth = await depthOfReceived(store, ports, received)
    await systemSignals(store, ports, [
      {
        workspaceId: homeId,
        name: DASHBOARD_SYSTEM_EVENTS.EMAIL_RECEIVED,
        email: received.from,
        contactId: null,
        audienceId: null,
        data: {
          inbound_id: received.id,
          to: received.to,
          subject: received.subject,
          message_id: received.messageId,
        },
        depth,
      },
    ])
  }
  return DASHBOARD_PLATFORM_OUTCOMES.ACCEPTED
}

const dispatched = (
  workspaceId: string,
  payload: WebhookPayload<unknown>,
  deps: DashboardPlatformDeps,
): Promise<DashboardPlatformOutcome> => {
  if (payload.type === DASHBOARD_PLATFORM_EVENTS.EMAIL_ROUTED) {
    return routedEvent(workspaceId, payload as WebhookPayload<DashboardPlatformRoutedData>, deps)
  }
  const status = DASHBOARD_PLATFORM_EVENT_STATUSES[payload.type]
  if (status) {
    return emailEvent(
      workspaceId,
      payload as WebhookPayload<DashboardPlatformEmailData>,
      status,
      deps,
    )
  }
  if (DASHBOARD_PLATFORM_DOMAIN_EVENTS.includes(payload.type)) {
    return domainEvent(workspaceId, payload as WebhookPayload<DashboardPlatformDomainData>, deps)
  }
  if (payload.type === DASHBOARD_PLATFORM_EVENTS.SUPPRESSION_ADDED) {
    return suppressionEvent(
      workspaceId,
      payload as WebhookPayload<DashboardPlatformSuppressionData>,
      deps,
    )
  }
  return Promise.resolve(DASHBOARD_PLATFORM_OUTCOMES.IGNORED)
}

export const receivePlatformEvent = async (
  delivery: DashboardPlatformDelivery,
  deps: DashboardPlatformDeps,
): Promise<DashboardPlatformOutcome> => {
  const { workspaceId } = delivery
  const hook = await deps.platform?.hookOf(workspaceId)
  if (!hook) return DASHBOARD_PLATFORM_OUTCOMES.UNVERIFIED

  const { verifyWebhookSignature } = await import('@repo/sdk')
  let payload: WebhookPayload<unknown>
  try {
    payload = await verifyWebhookSignature<unknown>({
      payload: delivery.payload,
      headers: delivery.headers,
      secret: hook.secret,
    })
  } catch {
    return DASHBOARD_PLATFORM_OUTCOMES.UNVERIFIED
  }
  return platformEventHandled(workspaceId, payload, deps)
}

export const platformEventHandled = async (
  workspaceId: string,
  payload: WebhookPayload<unknown>,
  deps: DashboardPlatformDeps,
): Promise<DashboardPlatformOutcome> => {
  const { id, type } = payload
  if (!id) return DASHBOARD_PLATFORM_OUTCOMES.IGNORED
  return handledOnce({ store: deps.store, workspaceId, id, type, now: deps.ports.now }, () =>
    dispatched(workspaceId, payload, deps),
  )
}
