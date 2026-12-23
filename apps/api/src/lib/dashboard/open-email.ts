import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_AUTH_ON, DASHBOARD_DOMAIN_NAME_FIELD } from '#api/constants/dashboard'
import {
  DASHBOARD_PLATFORM_LINK_ID,
  DASHBOARD_PLATFORM_LOCAL_REFUSALS,
  DASHBOARD_PLATFORM_NO_ADDRESS,
  DASHBOARD_PLATFORM_NO_SECRET,
  DASHBOARD_PLATFORM_PROVISION_RETRY_MS,
  DASHBOARD_PLATFORM_UNREACHABLE,
  DASHBOARD_SEAL_MIN_SECRET,
} from '#api/constants/dashboard-platform'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_PLATFORM_LINK_STATES,
  DASHBOARD_REFUSALS,
} from '#api/constants/dashboard-sets'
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
import { sealed, unsealed } from '#api/lib/dashboard/seal'
import { createLog } from '#api/lib/log'
import type {
  DashboardEnv,
  DashboardPlatformLinkRow,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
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
  const legs = new Map<string, Set<string>>()
  let known: Promise<string> | null = null
  let facts: OpenEmailAccountMemo | null = null

  const knownAccount = (): Promise<string> => {
    known ??= accountOf(ask).catch((error: unknown) => {
      known = null
      throw error
    })
    return known
  }

  const linkOf = (workspaceId: string): Promise<DashboardPlatformLinkRow | null> =>
    store.get(DASHBOARD_COLLECTIONS.PLATFORM_LINKS, workspaceId, DASHBOARD_PLATFORM_LINK_ID)

  const startedLink = async (workspaceId: string): Promise<DashboardPlatformLinkRow> => {
    const found = await linkOf(workspaceId)
    if (found) return found
    const now = tools.now()
    return store.put(DASHBOARD_COLLECTIONS.PLATFORM_LINKS, {
      id: DASHBOARD_PLATFORM_LINK_ID,
      workspaceId,
      createdAt: now,
      updatedAt: now,
      platformWorkspaceId: null,
      keyId: null,
      keyToken: null,
      webhookId: null,
      webhookSecret: null,
      hookEvents: null,
      state: DASHBOARD_PLATFORM_LINK_STATES.PENDING,
      refusal: null,
      attempts: 0,
    })
  }

  const kept = async (
    link: DashboardPlatformLinkRow,
    change: Partial<DashboardPlatformLinkRow>,
  ): Promise<DashboardPlatformLinkRow> => {
    const next = { ...link, ...change, updatedAt: tools.now() }
    return (await store.replace(DASHBOARD_COLLECTIONS.PLATFORM_LINKS, next)) ?? next
  }

  const ready = (link: DashboardPlatformLinkRow): boolean =>
    link.state === DASHBOARD_PLATFORM_LINK_STATES.READY &&
    link.keyId === OPEN_EMAIL_LINK_MARK &&
    Boolean(link.webhookSecret)

  const provisioned = async (link: DashboardPlatformLinkRow): Promise<DashboardPlatformLinkRow> => {
    try {
      if (secret.length < DASHBOARD_SEAL_MIN_SECRET) throw new Error(DASHBOARD_PLATFORM_NO_SECRET)
      if (!address) throw new Error(DASHBOARD_PLATFORM_NO_ADDRESS)
      await knownAccount()
      const hookSecret =
        link.keyId === OPEN_EMAIL_LINK_MARK && link.webhookSecret
          ? link.webhookSecret
          : await sealed(secret, tools.secret(OPEN_EMAIL_SECRET_PREFIX))
      return await kept(link, {
        keyId: OPEN_EMAIL_LINK_MARK,
        webhookId: null,
        webhookSecret: hookSecret,
        hookEvents: null,
        state: DASHBOARD_PLATFORM_LINK_STATES.READY,
        refusal: null,
        attempts: link.attempts + 1,
      })
    } catch (error) {
      const local =
        error instanceof Error &&
        !(error instanceof OpenEmailFailure) &&
        DASHBOARD_PLATFORM_LOCAL_REFUSALS.includes(error.message)
      const failure = openEmailFailureOf(error)
      const refusal = local && error instanceof Error ? error.message : failure.code
      log.warn('open_email_link_refused', { workspaceId: link.workspaceId, refusal })
      return kept(link, {
        state:
          local || !failure.unreachable
            ? DASHBOARD_PLATFORM_LINK_STATES.REFUSED
            : DASHBOARD_PLATFORM_LINK_STATES.PENDING,
        refusal,
        attempts: link.attempts + 1,
      })
    }
  }

  const due = (link: DashboardPlatformLinkRow): boolean =>
    link.attempts === 0 || tools.now() - link.updatedAt >= DASHBOARD_PLATFORM_PROVISION_RETRY_MS

  const linked = async (workspaceId: string): Promise<DashboardPlatformLinkRow> => {
    const started = await startedLink(workspaceId)
    const link = ready(started) || !due(started) ? started : await provisioned(started)
    if (ready(link)) return link
    if (link.refusal === DASHBOARD_PLATFORM_UNREACHABLE) {
      throw refused(DASHBOARD_REFUSALS.PLATFORM_UNREACHABLE)
    }
    const remote =
      link.state === DASHBOARD_PLATFORM_LINK_STATES.REFUSED &&
      link.refusal !== null &&
      !DASHBOARD_PLATFORM_LOCAL_REFUSALS.includes(link.refusal)
    if (!remote || !link.refusal) throw refused(DASHBOARD_REFUSALS.PLATFORM_NOT_LINKED)
    throw refusedBecause(DASHBOARD_REFUSALS.PLATFORM_LINK_REFUSED, openEmailReasonOf(link.refusal))
  }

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
    hooksNoted: async (workspaceId, refusal) => {
      const link = await linkOf(workspaceId)
      if (!link || link.refusal === refusal) return
      await kept(link, { refusal })
    },
    senderOf: async (workspaceId, domain) => {
      const name = domain.toLowerCase()
      const remembered = senders.get(senderKey(workspaceId, name))
      if (remembered) return remembered
      const found = await store.list(DASHBOARD_COLLECTIONS.DOMAINS, {
        workspaceId,
        filters: { [DASHBOARD_DOMAIN_NAME_FIELD]: name },
        limit: 1,
        offset: 0,
      })
      const mailboxId = found.rows[0]?.platformRouteId ?? null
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
    legsNoted: (deliveryId, failed) => {
      legs.delete(deliveryId)
      legs.set(deliveryId, new Set(failed.map((address) => address.toLowerCase())))
      const [oldest] = legs.keys()
      if (legs.size > OPEN_EMAIL_LEGS_KEPT && oldest !== undefined) legs.delete(oldest)
    },
    legFailed: (deliveryId, recipient) =>
      legs.get(deliveryId)?.has(recipient.toLowerCase()) ?? false,
    release: async (workspaceId) => {
      const link = await linkOf(workspaceId)
      if (link) await store.remove(DASHBOARD_COLLECTIONS.PLATFORM_LINKS, workspaceId, link.id)
    },
  }
}
