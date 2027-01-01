import { DASHBOARD_GLOBAL_SCOPE } from '#api/constants/dashboard'
import { DASHBOARD_PLATFORM_TAG_LETTER } from '#api/constants/dashboard-platform'
import { DASHBOARD_COLLECTIONS, DASHBOARD_PLATFORM_OUTCOMES } from '#api/constants/dashboard-sets'
import {
  DASHBOARD_SYSTEM_MAIL_EVENT_COUNTS,
  DASHBOARD_SYSTEM_MAIL_FACT_MAX,
  DASHBOARD_SYSTEM_MAIL_TO_FIELD,
  DASHBOARD_SYSTEM_SECRET_MASK,
} from '#api/constants/dashboard-system-mail-log'
import { DASHBOARD_VISIT_WEB_PROTOCOLS } from '#api/constants/dashboard-visits'
import { handledOnce } from '#api/lib/dashboard/event-once'
import { withSecretsHidden } from '#api/lib/dashboard/system-mail'
import { mailKeptBy } from '#api/lib/dashboard/system-mail-keep'
import type { DashboardEnv, DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import type {
  DashboardSystemMailDelivery,
  DashboardSystemMailDeps,
  DashboardSystemMailEventFacts,
} from '#api/types/interfaces/dashboard-system-mail'
import type {
  DashboardPlatformOutcome,
  DashboardSystemMailCount,
} from '#api/types/types/dashboard-sets'
import type { WebhookPayload } from '@repo/sdk'

export const keptSystemMail = (
  send: NonNullable<DashboardPorts['mail']>,
  store: DashboardStore,
  env: DashboardEnv,
  clock: Pick<DashboardPorts, 'now' | 'id'>,
): NonNullable<DashboardPorts['mail']> =>
  mailKeptBy(
    send,
    {
      keep: (row) => store.insert(DASHBOARD_COLLECTIONS.SYSTEM_MAILS, row),
      settle: (id, at, set) =>
        store.adjust(DASHBOARD_COLLECTIONS.SYSTEM_MAILS, DASHBOARD_GLOBAL_SCOPE, id, {
          at,
          set: { ...set },
        }),
    },
    env,
    clock,
  )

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

const linkOf = (value: unknown, home: string | undefined): string | null => {
  const link = factOf(value)
  if (!link || !URL.canParse(link)) return link
  const { origin, protocol } = new URL(link)
  const isOurs = home !== undefined && URL.canParse(home) && new URL(home).origin === origin
  return isOurs || !DASHBOARD_VISIT_WEB_PROTOCOLS.includes(protocol)
    ? link
    : `${origin}/${DASHBOARD_SYSTEM_SECRET_MASK}`
}

const eventFactsOf = (
  data: Record<string, unknown>,
  home: string | undefined,
): DashboardSystemMailEventFacts => ({
  detail: factOf(data.diagnostic ?? data.error ?? data.reason ?? data.smtpResponse),
  url: linkOf(data.url, home),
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
  const id = (tags as Record<string, unknown>)[DASHBOARD_PLATFORM_TAG_LETTER]
  return typeof id === 'string' ? id.trim() : ''
}

const recordedEvent = async (
  { store, env, now: clock }: DashboardSystemMailDeps,
  payload: WebhookPayload<Record<string, unknown>>,
  count: DashboardSystemMailCount,
  mailId: string,
): Promise<DashboardPlatformOutcome> => {
  const mail = await store.get(
    DASHBOARD_COLLECTIONS.SYSTEM_MAILS,
    DASHBOARD_GLOBAL_SCOPE,
    mailId,
  )
  if (!mail) return DASHBOARD_PLATFORM_OUTCOMES.IGNORED
  const now = clock()
  const said = Date.parse(payload.createdAt)
  const at = Number.isFinite(said) ? said : now
  await store.put(DASHBOARD_COLLECTIONS.SYSTEM_MAIL_EVENTS, {
    id: payload.id,
    workspaceId: mailId,
    createdAt: at,
    updatedAt: now,
    type: payload.type,
    at,
    ...eventFactsOf(payload.data, env.APP_URL),
  })
  const providerId = factOf(payload.data.emailId)
  await store.adjust(DASHBOARD_COLLECTIONS.SYSTEM_MAILS, DASHBOARD_GLOBAL_SCOPE, mailId, {
    at: now,
    add: { [count]: 1 },
    set: {
      lastEventAt: Math.max(at, mail.lastEventAt ?? at),
      ...(mail.providerId === null && providerId ? { providerId } : {}),
    },
  })
  return DASHBOARD_PLATFORM_OUTCOMES.ACCEPTED
}

export const receiveSystemMailEvent = async (
  delivery: DashboardSystemMailDelivery,
  deps: DashboardSystemMailDeps,
): Promise<DashboardPlatformOutcome> => {
  const { store, env, now } = deps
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
  const { id, type } = payload
  return handledOnce({ store, workspaceId: DASHBOARD_GLOBAL_SCOPE, id, type, now }, () =>
    recordedEvent(deps, { ...payload, data }, count, mailId),
  )
}
