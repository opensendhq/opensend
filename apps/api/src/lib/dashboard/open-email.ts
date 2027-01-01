import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_AUTH_ON, DASHBOARD_DOMAIN_NAME_FIELD } from '#api/constants/dashboard'
import {
  DASHBOARD_PLATFORM_NO_ADDRESS,
  DASHBOARD_PLATFORM_NO_SECRET,
  DASHBOARD_SEAL_MIN_SECRET,
} from '#api/constants/dashboard-platform'
import { DASHBOARD_COLLECTIONS, DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { TRAILING_SLASHES } from '#api/constants/generals'
import {
  OPEN_EMAIL_ACCOUNT_TTL_MS,
  OPEN_EMAIL_ACCOUNT_TYPE,
  OPEN_EMAIL_CODES,
  OPEN_EMAIL_HOOKS_FRESH_MS,
  OPEN_EMAIL_KEY_JOIN,
  OPEN_EMAIL_KEY_REFUSED_STATUSES,
  OPEN_EMAIL_LEGS_KEPT,
  OPEN_EMAIL_LINK_MARK,
  OPEN_EMAIL_LOG_SCOPE,
  OPEN_EMAIL_METHODS,
  OPEN_EMAIL_PROBE_TIMEOUT_MS,
  OPEN_EMAIL_SECRET_PREFIX,
} from '#api/constants/open-email'
import { fillPath } from '#api/constants/paths'
import { OPEN_EMAIL_API_PATHS } from '#api/constants/vendor-paths'
import { refused, refusedBecause } from '#api/lib/dashboard/errors'
import {
  OpenEmailFailure,
  openEmailClient,
  openEmailFailureOf,
  openEmailReasonOf,
} from '#api/lib/dashboard/open-email-client'
import { openEmailAccount, openEmailWhoami } from '#api/lib/dashboard/open-email-shapes'
import { recentMap } from '#api/lib/dashboard/recent-map'
import { sealed, unsealed } from '#api/lib/dashboard/seal'
import { serviceLinks } from '#api/lib/dashboard/service-link'
import { createLog } from '#api/lib/log'
import type { DashboardEnv, DashboardStore } from '#api/types/interfaces/dashboard'
import type {
  DashboardOpenEmail,
  DashboardOpenEmailOptions,
  DashboardOpenEmailTools,
  OpenEmailAccountFacts,
  OpenEmailAccountMemo,
} from '#api/types/interfaces/open-email'
import type { DashboardPlatformFetch } from '#api/types/types/dashboard-platform'
import type { OpenEmailAsk } from '#api/types/types/open-email'

const log = createLog(OPEN_EMAIL_LOG_SCOPE)

const refusedKey = (code: string): OpenEmailFailure =>
  new OpenEmailFailure({
    status: null,
    code,
    message: openEmailReasonOf(code),
    retryAfter: null,
    body: {},
  })

const accountOf = async (ask: OpenEmailAsk, timeoutMs?: number): Promise<string> => {
  const answer = await ask({
    method: OPEN_EMAIL_METHODS.GET,
    path: OPEN_EMAIL_API_PATHS.WHOAMI,
    ...(timeoutMs ? { timeoutMs } : {}),
  })
  const who = openEmailWhoami.safeParse(answer.body)
  if (!who.success || who.data.type !== OPEN_EMAIL_ACCOUNT_TYPE || !who.data.accountId) {
    throw refusedKey(OPEN_EMAIL_CODES.NOT_ACCOUNT_KEY)
  }
  if (who.data.domains !== undefined || who.data.rights !== undefined) {
    throw refusedKey(OPEN_EMAIL_CODES.KEY_SCOPED)
  }
  return who.data.accountId
}

export const openEmailKeyProblem = async (
  key: string,
  baseUrl: string | null,
  fetcher?: DashboardPlatformFetch,
): Promise<string | null> => {
  const ask = openEmailClient({
    key,
    baseUrl,
    ...(fetcher ? { fetcher } : {}),
    timeoutMs: OPEN_EMAIL_PROBE_TIMEOUT_MS,
  })
  try {
    await accountOf(ask)
    return null
  } catch (error) {
    const failure = openEmailFailureOf(error)
    if (failure.unreachable) return null
    const refusal =
      failure.status !== null && OPEN_EMAIL_KEY_REFUSED_STATUSES.includes(failure.status)
        ? OPEN_EMAIL_CODES.UNAUTHORIZED
        : failure.code
    return openEmailReasonOf(refusal)
  }
}

export const dashboardOpenEmail = (
  env: DashboardEnv,
  store: DashboardStore,
  tools: DashboardOpenEmailTools,
  options?: DashboardOpenEmailOptions,
): DashboardOpenEmail | null => {
  const key = (env.OPENEMAIL_API_KEY ?? '').trim()
  if (!key || env.SELF_HOSTED !== DASHBOARD_AUTH_ON) return null

  const ask = openEmailClient({
    key,
    baseUrl: env.OPENEMAIL_API_URL ?? null,
    ...(options?.fetcher ? { fetcher: options.fetcher } : {}),
  })
  const secret = env.AUTH_SECRET ?? ''
  const address = (env.API_URL ?? '').replace(TRAILING_SLASHES, '')
  const senders = new Map<string, string>()
  const holds = new Map<string, number>()
  const hooked = new Map<string, number>()
  const heard = new Map<string, number>()
  const legs = recentMap<Map<string, string>>(OPEN_EMAIL_LEGS_KEPT)
  let known: Promise<string> | null = null
  let facts: OpenEmailAccountMemo | null = null

  const knownAccount = (): Promise<string> => {
    known ??= accountOf(ask).catch((error: unknown) => {
      known = null
      throw error
    })
    return known
  }

  const { linkOf, linked, noted, release } = serviceLinks({
    store,
    now: tools.now,
    mark: OPEN_EMAIL_LINK_MARK,
    prepared: async (link) => {
      if (secret.length < DASHBOARD_SEAL_MIN_SECRET) throw new Error(DASHBOARD_PLATFORM_NO_SECRET)
      if (!address) throw new Error(DASHBOARD_PLATFORM_NO_ADDRESS)
      await knownAccount()
      const held = link.keyId === OPEN_EMAIL_LINK_MARK ? link.webhookSecret : null
      return {
        webhookSecret: held ?? (await sealed(secret, tools.secret(OPEN_EMAIL_SECRET_PREFIX))),
      }
    },
    complete: (link) => Boolean(link.webhookSecret),
    failureOf: openEmailFailureOf,
    reasonOf: openEmailReasonOf,
    refusedNoted: ({ workspaceId }, refusal) => {
      log.warn('open_email_link_refused', { workspaceId, refusal })
    },
  })

  const accountNow = async (workspaceId: string): Promise<string> => {
    await linked(workspaceId)
    try {
      return await knownAccount()
    } catch (error) {
      const failure = openEmailFailureOf(error)
      throw failure.unreachable
        ? refused(DASHBOARD_REFUSALS.PLATFORM_UNREACHABLE)
        : refusedBecause(DASHBOARD_REFUSALS.PLATFORM_LINK_REFUSED, failure.message)
    }
  }

  const senderKey = (workspaceId: string, domain: string): string =>
    [workspaceId, domain.toLowerCase()].join(OPEN_EMAIL_KEY_JOIN)

  return {
    ask,
    tools,
    linkOf,
    accountId: accountNow,
    account: async (workspaceId) => {
      const accountId = await accountNow(workspaceId)
      const now = tools.now()
      if (facts && facts.held.id === accountId && now - facts.at < OPEN_EMAIL_ACCOUNT_TTL_MS) {
        return facts.held
      }
      const answer = await ask({
        method: OPEN_EMAIL_METHODS.GET,
        path: fillPath(OPEN_EMAIL_API_PATHS.ACCOUNT, { accountId }),
      })
      const read = openEmailAccount.parse(answer.body)
      const held: OpenEmailAccountFacts = {
        id: accountId,
        verificationToken: read.verificationToken,
        sandbox: read.verifiedRecipientsOnly,
        hold: read.sendHold,
      }
      facts = { at: now, held }
      return held
    },
    hooksFor: async (workspaceId) => {
      const link = await linked(workspaceId)
      const hookSecret = await unsealed(secret, link.webhookSecret)
      if (!hookSecret) throw refused(DASHBOARD_REFUSALS.PLATFORM_NOT_LINKED)
      return {
        events: `${address}${fillPath(API_PATHS.DASHBOARD_HOOK_OPEN_EMAIL_WORKSPACE, { workspaceId })}`,
        inbound: `${address}${fillPath(API_PATHS.DASHBOARD_HOOK_OPEN_EMAIL_MAIL, { workspaceId })}`,
        secret: hookSecret,
      }
    },
    hookOf: async (workspaceId) => {
      const link = await linkOf(workspaceId)
      if (link?.keyId !== OPEN_EMAIL_LINK_MARK) return null
      const hookSecret = await unsealed(secret, link.webhookSecret)
      return hookSecret ? { id: OPEN_EMAIL_LINK_MARK, secret: hookSecret } : null
    },
    hooksNoted: noted,
    senderOf: async (workspaceId, domain) => {
      const name = domain.toLowerCase()
      const remembered = senders.get(senderKey(workspaceId, name))
      if (remembered) return remembered
      const [found] = await store.rows(DASHBOARD_COLLECTIONS.DOMAINS, {
        workspaceId,
        filters: { [DASHBOARD_DOMAIN_NAME_FIELD]: name },
        limit: 1,
        offset: 0,
      })
      const mailboxId = found?.platformRouteId ?? null
      if (mailboxId) senders.set(senderKey(workspaceId, name), mailboxId)
      return mailboxId
    },
    senderNoted: (workspaceId, domain, mailboxId) => {
      if (mailboxId) senders.set(senderKey(workspaceId, domain), mailboxId)
      else senders.delete(senderKey(workspaceId, domain))
    },
    heldUntil: (mailboxId) => holds.get(mailboxId) ?? 0,
    hold: (mailboxId, until) => {
      holds.set(mailboxId, until)
    },
    hooksDue: (mailboxId) => {
      const now = tools.now()
      const last = hooked.get(mailboxId)
      if (last !== undefined && now - last < OPEN_EMAIL_HOOKS_FRESH_MS) return false
      hooked.set(mailboxId, now)
      return true
    },
    hooksFresh: (mailboxId) => {
      const last = heard.get(mailboxId)
      return last !== undefined && tools.now() - last < OPEN_EMAIL_HOOKS_FRESH_MS
    },
    hooksHeard: (mailboxId) => {
      heard.set(mailboxId, tools.now())
    },
    legsNoted: (deliveryId, failed) => {
      legs.set(
        deliveryId,
        new Map(failed.map(({ address, error = '' }) => [address.toLowerCase(), error])),
      )
    },
    legRefusal: (deliveryId, recipient) =>
      legs.get(deliveryId)?.get(recipient.toLowerCase()) ?? null,
    looks: { at: new Map(), doubted: new Set(), from: tools.now(), running: null },
    release,
  }
}
