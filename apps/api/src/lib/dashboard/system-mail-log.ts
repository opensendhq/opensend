import { DASHBOARD_AUTH_ON, DASHBOARD_GLOBAL_SCOPE } from '#api/constants/dashboard'
import {
  DASHBOARD_PLATFORM_FAILURE_MAX,
  DASHBOARD_PLATFORM_TAG_WORKSPACE,
} from '#api/constants/dashboard-platform'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_PLATFORM_OUTCOMES,
  DASHBOARD_SYSTEM_MAIL_OUTCOMES,
} from '#api/constants/dashboard-sets'
import {
  DASHBOARD_SYSTEM_MAIL_EVENT_COUNTS,
  DASHBOARD_SYSTEM_MAIL_FACT_MAX,
  DASHBOARD_SYSTEM_MAIL_LOG_SCOPE,
  DASHBOARD_SYSTEM_MAIL_TAG,
  DASHBOARD_SYSTEM_MAIL_TO_FIELD,
  DASHBOARD_SYSTEM_MAIL_TRACKING,
  DASHBOARD_SYSTEM_MAIL_UNKEPT,
} from '#api/constants/dashboard-system-mail-log'
import { withSecretsHidden } from '#api/lib/dashboard/system-mail'
import { createLog } from '#api/lib/log'
import type {
  DashboardEnv,
  DashboardPorts,
  DashboardStore,
  DashboardSystemMail,
  DashboardTransportResult,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardSystemMailDelivery,
  DashboardSystemMailDeps,
  DashboardSystemMailEventFacts,
  DashboardSystemMailRow,
} from '#api/types/interfaces/dashboard-system-mail'
import type {
  DashboardPlatformOutcome,
  DashboardSystemMailCount,
} from '#api/types/types/dashboard-sets'
import type { WebhookPayload } from '@repo/sdk'

const log = createLog(DASHBOARD_SYSTEM_MAIL_LOG_SCOPE)

const errorText = (error: unknown): string =>
  error instanceof Error ? error.message : String(error)

const attempted = async (what: string, run: () => Promise<unknown>): Promise<boolean> => {
  try {
    await run()
    return true
  } catch (error) {
    log.error(what, { error: errorText(error) })
    return false
  }
}

const keptRowOf = (id: string, mail: DashboardSystemMail, at: number): DashboardSystemMailRow => ({
  id,
  workspaceId: DASHBOARD_GLOBAL_SCOPE,
  createdAt: at,
  updatedAt: at,
  letter: mail.letter ?? '',
  to: mail.to.trim().toLowerCase(),
  replyTo: mail.replyTo ?? null,
  subject: mail.kept?.subject ?? '',
  text: mail.kept?.text ?? '',
  html: mail.kept?.html ?? '',
  outcome: DASHBOARD_SYSTEM_MAIL_OUTCOMES.SENDING,
  failure: null,
  providerId: null,
  sent: 0,
  delivered: 0,
  delayed: 0,
  bounced: 0,
  complained: 0,
  failed: 0,
  suppressed: 0,
  opens: 0,
  clicks: 0,
  lastEventAt: null,
})

const isKept = (mail: DashboardSystemMail, env: DashboardEnv): boolean =>
  Boolean(mail.letter) &&
  Boolean(mail.kept) &&
  env.SELF_HOSTED !== DASHBOARD_AUTH_ON &&
  !DASHBOARD_SYSTEM_MAIL_UNKEPT.includes(mail.letter ?? '')

export const keptSystemMail =
  (
    send: NonNullable<DashboardPorts['mail']>,
    store: DashboardStore,
    env: DashboardEnv,
    clock: Pick<DashboardPorts, 'now' | 'id'>,
  ) =>
  async (mail: DashboardSystemMail): Promise<DashboardTransportResult> => {
    if (!isKept(mail, env)) return send(mail)
    const id = clock.id(DASHBOARD_ID_PREFIXES.SYSTEM_MAIL)
    const row = keptRowOf(id, mail, clock.now())
    const kept = await attempted('system_mail_not_kept', () =>
      store.insert(DASHBOARD_COLLECTIONS.SYSTEM_MAILS, row),
    )
    if (!kept) return send(mail)
    const result = await send({
      ...mail,
      tags: {
        [DASHBOARD_SYSTEM_MAIL_TAG]: id,
        [DASHBOARD_PLATFORM_TAG_WORKSPACE]: DASHBOARD_GLOBAL_SCOPE,
      },
      tracking: DASHBOARD_SYSTEM_MAIL_TRACKING,
    })
    await attempted('system_mail_not_settled', () =>
      store.adjust(DASHBOARD_COLLECTIONS.SYSTEM_MAILS, DASHBOARD_GLOBAL_SCOPE, id, {
        at: clock.now(),
        set: {
          outcome: result.accepted
            ? DASHBOARD_SYSTEM_MAIL_OUTCOMES.SENT
            : DASHBOARD_SYSTEM_MAIL_OUTCOMES.REFUSED,
          failure: result.accepted
            ? null
            : withSecretsHidden(result.detail).slice(0, DASHBOARD_PLATFORM_FAILURE_MAX),
          providerId: result.providerId ?? null,
        },
      }),
    )
    return result
  }

export const forgetSystemMail = async (store: DashboardStore, address: string): Promise<void> => {
  const to = address.trim().toLowerCase()
  if (!to) return
  for (;;) {
    const mails = await store.findMany(
      DASHBOARD_COLLECTIONS.SYSTEM_MAILS,
      DASHBOARD_SYSTEM_MAIL_TO_FIELD,
      to,
    )
    if (mails.length === 0) return
    for (const mail of mails) {
      await store.removeWorkspace(mail.id)
      const removed = await store.remove(
        DASHBOARD_COLLECTIONS.SYSTEM_MAILS,
        DASHBOARD_GLOBAL_SCOPE,
        mail.id,
      )
      if (!removed) return
    }
  }
}

const factOf = (value: unknown): string | null => {
  if (typeof value !== 'string') return null
  const text = withSecretsHidden(value).trim().slice(0, DASHBOARD_SYSTEM_MAIL_FACT_MAX)
  return text === '' ? null : text
}

const eventFactsOf = (data: Record<string, unknown>): DashboardSystemMailEventFacts => ({
  detail: factOf(data.diagnostic ?? data.error ?? data.reason ?? data.smtpResponse),
  url: factOf(data.url),
  label: factOf(data.label),
  client: factOf(data.client),
  device: factOf(data.device),
  os: factOf(data.os),
  via: factOf(data.via),
  country: factOf(data.country),
  region: factOf(data.region),
  city: factOf(data.city),
  ip: factOf(data.ip),
  network: factOf(data.network),
  timezone: factOf(data.timezone),
  userAgent: factOf(data.userAgent),
  first: typeof data.first === 'boolean' ? data.first : null,
})

const mailIdOf = (data: Record<string, unknown>): string => {
  const { tags } = data
  if (tags === null || typeof tags !== 'object') return ''
  const id = (tags as Record<string, unknown>)[DASHBOARD_SYSTEM_MAIL_TAG]
  return typeof id === 'string' ? id.trim() : ''
}

const seenBefore = async (
  store: DashboardStore,
  payload: WebhookPayload<unknown>,
  now: number,
): Promise<boolean> => {
  await store.adjust(
    DASHBOARD_COLLECTIONS.PLATFORM_EVENTS,
    DASHBOARD_GLOBAL_SCOPE,
    payload.id,
    { at: now, add: { seen: 1 } },
    {
      id: payload.id,
      workspaceId: DASHBOARD_GLOBAL_SCOPE,
      createdAt: now,
      updatedAt: now,
      type: payload.type,
      seen: 0,
    },
  )
  const mark = await store.get(
    DASHBOARD_COLLECTIONS.PLATFORM_EVENTS,
    DASHBOARD_GLOBAL_SCOPE,
    payload.id,
  )
  return (mark?.seen ?? 1) > 1
}

const recordedEvent = async (
  store: DashboardStore,
  payload: WebhookPayload<Record<string, unknown>>,
  count: DashboardSystemMailCount,
  mailId: string,
  now: number,
): Promise<DashboardPlatformOutcome> => {
  const mail = await store.get(
    DASHBOARD_COLLECTIONS.SYSTEM_MAILS,
    DASHBOARD_GLOBAL_SCOPE,
    mailId,
  )
  if (!mail) return DASHBOARD_PLATFORM_OUTCOMES.IGNORED
  const said = Date.parse(payload.createdAt)
  const at = Number.isFinite(said) ? said : now
  await store.put(DASHBOARD_COLLECTIONS.SYSTEM_MAIL_EVENTS, {
    id: payload.id,
    workspaceId: mailId,
    createdAt: at,
    updatedAt: now,
    type: payload.type,
    at,
    ...eventFactsOf(payload.data),
  })
  const providerId = factOf(payload.data.emailId)
  await store.adjust(DASHBOARD_COLLECTIONS.SYSTEM_MAILS, DASHBOARD_GLOBAL_SCOPE, mailId, {
    at: now,
    add: { [count]: 1 },
    set: {
      lastEventAt: at,
      ...(mail.providerId === null && providerId ? { providerId } : {}),
    },
  })
  return DASHBOARD_PLATFORM_OUTCOMES.ACCEPTED
}

export const receiveSystemMailEvent = async (
  delivery: DashboardSystemMailDelivery,
  { store, env, now }: DashboardSystemMailDeps,
): Promise<DashboardPlatformOutcome> => {
  const secret = env.NEXTMAIL_WEBHOOK_SECRET?.trim()
  if (!secret) return DASHBOARD_PLATFORM_OUTCOMES.UNVERIFIED
  const { verifyWebhookSignature } = await import('@repo/sdk')
  let payload: WebhookPayload<Record<string, unknown>>
  try {
    payload = await verifyWebhookSignature<Record<string, unknown>>({
      payload: delivery.payload,
      headers: delivery.headers,
      secret,
    })
  } catch {
    return DASHBOARD_PLATFORM_OUTCOMES.UNVERIFIED
  }
  const data = payload.data ?? {}
  const mailId = mailIdOf(data)
  const count = DASHBOARD_SYSTEM_MAIL_EVENT_COUNTS[payload.type]
  if (!payload.id || !mailId || !count) return DASHBOARD_PLATFORM_OUTCOMES.IGNORED
  if (await seenBefore(store, payload, now())) return DASHBOARD_PLATFORM_OUTCOMES.DUPLICATE
  try {
    return await recordedEvent(store, { ...payload, data }, count, mailId, now())
  } catch (error) {
    await store.remove(
      DASHBOARD_COLLECTIONS.PLATFORM_EVENTS,
      DASHBOARD_GLOBAL_SCOPE,
      payload.id,
    )
    log.error('system_mail_event_failed', { type: payload.type, error: errorText(error) })
    return DASHBOARD_PLATFORM_OUTCOMES.UNAVAILABLE
  }
}
