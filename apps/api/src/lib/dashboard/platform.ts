import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_PLATFORM_EVENTS,
  DASHBOARD_PLATFORM_FAILURE_MAX,
  DASHBOARD_PLATFORM_FULL_REFUSALS,
  DASHBOARD_PLATFORM_HOOK_REFUSAL,
  DASHBOARD_PLATFORM_KEY_KEY,
  DASHBOARD_PLATFORM_KEY_REFUSED_STATUSES,
  DASHBOARD_PLATFORM_KEY_SCOPES,
  DASHBOARD_PLATFORM_LINK_ID,
  DASHBOARD_PLATFORM_LOCAL_REFUSALS,
  DASHBOARD_PLATFORM_LOG_SCOPE,
  DASHBOARD_PLATFORM_MAX_RETRIES,
  DASHBOARD_PLATFORM_NO_ADDRESS,
  DASHBOARD_PLATFORM_NO_SECRET,
  DASHBOARD_PLATFORM_MISSING_STATUS,
  DASHBOARD_PLATFORM_PROBE_TIMEOUT_MS,
  DASHBOARD_PLATFORM_PROFILE_KEY,
  DASHBOARD_PLATFORM_PROFILE_PREFIX,
  DASHBOARD_PLATFORM_PROVISION_RETRY_MS,
  DASHBOARD_PLATFORM_REFUSED_STATUSES,
  DASHBOARD_PLATFORM_RETRY_POLICY,
  DASHBOARD_PLATFORM_BATCH_TIMEOUT_MS,
  DASHBOARD_PLATFORM_TIMEOUT_MS,
  DASHBOARD_PLATFORM_UNREACHABLE,
  DASHBOARD_PLATFORM_WORKSPACE_KEY,
  DASHBOARD_SEAL_MIN_SECRET,
} from '#api/constants/dashboard-platform'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_PLATFORM_LINK_STATES,
  DASHBOARD_PLATFORM_TENANCIES,
  DASHBOARD_REFUSALS,
} from '#api/constants/dashboard-sets'
import { TRAILING_SLASHES } from '#api/constants/generals'
import { fillPath } from '#api/constants/paths'
import { valuesOf } from '#api/constants/sets'
import { refused, refusedBecause } from '#api/lib/dashboard/errors'
import { sealed, unsealed } from '#api/lib/dashboard/seal'
import { createLog } from '#api/lib/log'
import type {
  DashboardEnv,
  DashboardPlatformLinkRow,
  DashboardPorts,
  DashboardStore,
  DashboardTransportResult,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardPlatform,
  DashboardPlatformFailure,
  DashboardPlatformHook,
  DashboardPlatformOptions,
  DashboardPlatformUnhooked,
} from '#api/types/interfaces/dashboard-platform'
import type { DashboardSendAhead } from '#api/types/interfaces/dashboard-trips'
import type { DashboardPlatformClient } from '#api/types/types/dashboard-platform'

const log = createLog(DASHBOARD_PLATFORM_LOG_SCOPE)

export const platformFailureOf = (error: unknown): DashboardPlatformFailure => {
  const held = typeof error === 'object' && error !== null ? error : {}
  const status = 'status' in held && typeof held.status === 'number' ? held.status : null
  const code = 'code' in held && typeof held.code === 'string' ? held.code : ''
  const message = error instanceof Error ? error.message : String(error)
  const settled = status !== null && DASHBOARD_PLATFORM_REFUSED_STATUSES.includes(status)
  return {
    status: settled ? status : null,
    code: settled && code ? code : DASHBOARD_PLATFORM_UNREACHABLE,
    message: message.slice(0, DASHBOARD_PLATFORM_FAILURE_MAX),
  }
}

export const platformUnreachable = (failure: DashboardPlatformFailure): boolean =>
  failure.code === DASHBOARD_PLATFORM_UNREACHABLE

export const platformRefusal = (error: unknown): DashboardTransportResult => {
  const failure = platformFailureOf(error)
  return {
    accepted: false,
    detail: failure.message,
    providerId: null,
    unreachable: platformUnreachable(failure),
  }
}

export const platformKeyRefused = async (
  key: string,
  baseUrl: string | null,
  options?: DashboardPlatformOptions,
): Promise<boolean> => {
  const { createClient } = await import('@repo/sdk')
  const api = createClient({
    apiKey: key,
    ...(baseUrl ? { baseUrl } : {}),
    ...(options?.fetcher ? { fetch: options.fetcher } : {}),
    maxRetries: 0,
    timeoutMs: DASHBOARD_PLATFORM_PROBE_TIMEOUT_MS,
    disableUpdateNotice: true,
  })
  try {
    await api.me.get()
    return false
  } catch (error) {
    const { status } = platformFailureOf(error)
    return status !== null && DASHBOARD_PLATFORM_KEY_REFUSED_STATUSES.includes(status)
  }
}

const sameUrl = (left: string, right: string): boolean => {
  try {
    return new URL(left).toString() === new URL(right).toString()
  } catch {
    return false
  }
}

export const dashboardPlatform = (
  env: DashboardEnv,
  store: DashboardStore,
  ports: Pick<DashboardPorts, 'now'>,
  options?: DashboardPlatformOptions,
): DashboardPlatform | null => {
  const ownerKey = (env.NEXTMAIL_API_KEY ?? '').trim()
  if (!ownerKey) return null

  const secret = env.AUTH_SECRET ?? ''
  const shared = env.PLATFORM_TENANCY === DASHBOARD_PLATFORM_TENANCIES.SHARED
  const address = (env.API_URL ?? '').replace(TRAILING_SLASHES, '')
  let held: Promise<DashboardPlatformClient> | null = null
  let heldBatch: Promise<DashboardPlatformClient> | null = null

  const clientWith = (timeoutMs: number): Promise<DashboardPlatformClient> =>
    import('@repo/sdk').then(({ createClient }) =>
      createClient({
        apiKey: ownerKey,
        ...(env.NEXTMAIL_API_URL ? { baseUrl: env.NEXTMAIL_API_URL } : {}),
        ...(options?.fetcher ? { fetch: options.fetcher } : {}),
        maxRetries: options?.maxRetries ?? DASHBOARD_PLATFORM_MAX_RETRIES,
        timeoutMs,
        disableUpdateNotice: true,
      }),
    )

  const client = (): Promise<DashboardPlatformClient> => {
    held ??= clientWith(DASHBOARD_PLATFORM_TIMEOUT_MS)
    return held
  }

  const batchClient = (): Promise<DashboardPlatformClient> => {
    heldBatch ??= clientWith(DASHBOARD_PLATFORM_BATCH_TIMEOUT_MS)
    return heldBatch
  }

  const linkOf = (workspaceId: string): Promise<DashboardPlatformLinkRow | null> =>
    store.get(DASHBOARD_COLLECTIONS.PLATFORM_LINKS, workspaceId, DASHBOARD_PLATFORM_LINK_ID)

  const startedLink = async (workspaceId: string): Promise<DashboardPlatformLinkRow> => {
    const found = await linkOf(workspaceId)
    if (found) return found
    const now = ports.now()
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
    const next = { ...link, ...change, updatedAt: ports.now() }
    return (await store.replace(DASHBOARD_COLLECTIONS.PLATFORM_LINKS, next)) ?? next
  }

  const ready = (link: DashboardPlatformLinkRow | null): link is DashboardPlatformLinkRow =>
    link?.state === DASHBOARD_PLATFORM_LINK_STATES.READY && (shared || Boolean(link.keyToken))

  const hooked = (link: DashboardPlatformLinkRow): boolean =>
    Boolean(link.webhookId) && Boolean(link.webhookSecret)

  const eventsUrl = (workspaceId: string): string =>
    `${address}${fillPath(API_PATHS.DASHBOARD_HOOK_NEXTMAIL_WORKSPACE, { workspaceId })}`

  const mintedKey = async (
    api: DashboardPlatformClient,
    link: DashboardPlatformLinkRow,
    remoteId: string,
  ): Promise<string> => {
    const key = await api.keys.create(
      { name: link.workspaceId, workspaceId: remoteId, scopes: [...DASHBOARD_PLATFORM_KEY_SCOPES] },
      { idempotencyKey: `${DASHBOARD_PLATFORM_KEY_KEY}${link.workspaceId}:${link.createdAt}` },
    )
    if (key.token) return key.token
    return (await api.keys.rotate(key.id, { workspaceId: remoteId })).token
  }

  const subscribed = async (
    api: DashboardPlatformClient,
    workspaceId: string,
    apiKey: string,
  ): Promise<DashboardPlatformHook> => {
    const url = eventsUrl(workspaceId)
    const existing = (await api.webhooks.listAll({ apiKey })).find((hook) => sameUrl(hook.url, url))
    if (existing) {
      await api.webhooks.update(
        existing.id,
        { eventTypes: valuesOf(DASHBOARD_PLATFORM_EVENTS) },
        { apiKey },
      )
      const rotated = await api.webhooks.rotateSecret(existing.id, { apiKey })
      return { id: rotated.id, secret: rotated.secret }
    }
    const created = await api.webhooks.create(
      {
        url,
        eventTypes: valuesOf(DASHBOARD_PLATFORM_EVENTS),
        retryPolicy: DASHBOARD_PLATFORM_RETRY_POLICY,
      },
      { apiKey },
    )
    return { id: created.id, secret: created.secret }
  }

  const tokenOf = async (link: DashboardPlatformLinkRow): Promise<string | null> =>
    shared ? ownerKey : unsealed(secret, link.keyToken)

  const hookRefusal = async (
    api: DashboardPlatformClient,
    link: DashboardPlatformLinkRow,
    token: string,
  ): Promise<DashboardPlatformUnhooked | null> => {
    try {
      const hook = await subscribed(api, link.workspaceId, token)
      await kept(link, {
        webhookId: hook.id,
        webhookSecret: await sealed(secret, hook.secret),
        hookEvents: valuesOf(DASHBOARD_PLATFORM_EVENTS),
      })
      return null
    } catch (error) {
      const refusal = `${DASHBOARD_PLATFORM_HOOK_REFUSAL}${platformFailureOf(error).code}`
      log.warn('platform_hook_refused', { workspaceId: link.workspaceId, refusal })
      return { link, refusal }
    }
  }

  const placed = async (
    api: DashboardPlatformClient,
    link: DashboardPlatformLinkRow,
  ): Promise<string> => {
    const stamp = `${link.workspaceId}:${link.createdAt}`
    try {
      const made = await api.profiles.create(
        { name: link.workspaceId, externalId: link.workspaceId },
        { idempotencyKey: `${DASHBOARD_PLATFORM_PROFILE_KEY}${stamp}` },
      )
      return made.id
    } catch (error) {
      if (platformFailureOf(error).status !== DASHBOARD_PLATFORM_MISSING_STATUS) throw error
      const made = await api.workspaces.create(
        { name: link.workspaceId },
        { idempotencyKey: `${DASHBOARD_PLATFORM_WORKSPACE_KEY}${stamp}` },
      )
      return made.id
    }
  }

  const provisioned = async (start: DashboardPlatformLinkRow): Promise<DashboardPlatformLinkRow> => {
    let link = start
    try {
      if (secret.length < DASHBOARD_SEAL_MIN_SECRET) throw new Error(DASHBOARD_PLATFORM_NO_SECRET)
      if (!address) throw new Error(DASHBOARD_PLATFORM_NO_ADDRESS)
      const api = await client()
      let token = await tokenOf(link)
      if (!shared && !token) {
        const remoteId = link.platformWorkspaceId ?? (await placed(api, link))
        link = await kept(link, { platformWorkspaceId: remoteId })
        token = await mintedKey(api, link, remoteId)
        link = await kept(link, { keyToken: await sealed(secret, token) })
      }
      if (!token) throw new Error(DASHBOARD_PLATFORM_NO_SECRET)
      const unhooked = hooked(link) ? null : await hookRefusal(api, link, token)
      return await kept(unhooked?.link ?? (await linkOf(link.workspaceId)) ?? link, {
        state: DASHBOARD_PLATFORM_LINK_STATES.READY,
        refusal: unhooked?.refusal ?? null,
        attempts: link.attempts + 1,
      })
    } catch (error) {
      const failure = platformFailureOf(error)
      const local =
        failure.message === DASHBOARD_PLATFORM_NO_SECRET ||
        failure.message === DASHBOARD_PLATFORM_NO_ADDRESS
      const refusal = local ? failure.message : failure.code
      log.warn('platform_link_refused', { workspaceId: link.workspaceId, refusal })
      return kept(link, {
        state:
          local || !platformUnreachable(failure)
            ? DASHBOARD_PLATFORM_LINK_STATES.REFUSED
            : DASHBOARD_PLATFORM_LINK_STATES.PENDING,
        refusal,
        attempts: link.attempts + 1,
      })
    }
  }

  const due = (link: DashboardPlatformLinkRow): boolean =>
    link.attempts === 0 || ports.now() - link.updatedAt >= DASHBOARD_PLATFORM_PROVISION_RETRY_MS

  const eventsCurrent = (link: DashboardPlatformLinkRow): boolean => {
    const wanted = valuesOf(DASHBOARD_PLATFORM_EVENTS)
    const held = link.hookEvents ?? []
    return wanted.length === held.length && wanted.every((type) => held.includes(type))
  }

  const resubscribed = async (
    link: DashboardPlatformLinkRow,
  ): Promise<DashboardPlatformLinkRow> => {
    const token = await tokenOf(link)
    if (!token || !link.webhookId) return link
    try {
      const api = await client()
      await api.webhooks.update(
        link.webhookId,
        { eventTypes: valuesOf(DASHBOARD_PLATFORM_EVENTS) },
        { apiKey: token },
      )
      return await kept(link, { hookEvents: valuesOf(DASHBOARD_PLATFORM_EVENTS) })
    } catch (error) {
      log.warn('platform_hook_not_updated', {
        workspaceId: link.workspaceId,
        refusal: platformFailureOf(error).code,
      })
      return link
    }
  }

  const inPlace = (link: DashboardPlatformLinkRow | null): link is DashboardPlatformLinkRow =>
    ready(link) && hooked(link) && eventsCurrent(link)

  const settledLink = async (
    workspaceId: string,
    ahead: DashboardSendAhead['link'],
  ): Promise<DashboardPlatformLinkRow> => {
    const early = (await ahead) ?? null
    if (inPlace(early)) return early
    const link = await startedLink(workspaceId)
    if (ready(link) && hooked(link)) return eventsCurrent(link) ? link : resubscribed(link)
    if (!due(link)) return link
    return provisioned(link)
  }

  return {
    client,
    batchClient,
    linkOf,
    keyFor: async (workspaceId, ahead) => {
      const link = await settledLink(workspaceId, ahead)
      const token = ready(link) ? await tokenOf(link) : null
      if (token) return token
      if (link.refusal === DASHBOARD_PLATFORM_UNREACHABLE) {
        throw refused(DASHBOARD_REFUSALS.PLATFORM_UNREACHABLE)
      }
      const platformRefused =
        link.state === DASHBOARD_PLATFORM_LINK_STATES.REFUSED &&
        link.refusal !== null &&
        !DASHBOARD_PLATFORM_LOCAL_REFUSALS.includes(link.refusal)
      if (!platformRefused || !link.refusal) throw refused(DASHBOARD_REFUSALS.PLATFORM_NOT_LINKED)
      if (DASHBOARD_PLATFORM_FULL_REFUSALS.includes(link.refusal)) {
        throw refused(DASHBOARD_REFUSALS.PLATFORM_WORKSPACES_FULL)
      }
      throw refusedBecause(DASHBOARD_REFUSALS.PLATFORM_LINK_REFUSED, link.refusal)
    },
    hookOf: async (workspaceId) => {
      const link = await linkOf(workspaceId)
      const hookSecret = await unsealed(secret, link?.webhookSecret ?? null)
      return link?.webhookId && hookSecret ? { id: link.webhookId, secret: hookSecret } : null
    },
    release: async (workspaceId) => {
      const link = await linkOf(workspaceId)
      if (!link) return
      if (!shared && link.platformWorkspaceId) {
        const api = await client()
        if (link.platformWorkspaceId.startsWith(DASHBOARD_PLATFORM_PROFILE_PREFIX)) {
          await api.profiles.delete(link.platformWorkspaceId).catch((error: unknown) => {
            if (platformFailureOf(error).status !== DASHBOARD_PLATFORM_MISSING_STATUS) throw error
          })
        } else {
          await api.workspaces.delete(link.platformWorkspaceId, { confirm: workspaceId })
        }
      }
      if (shared && link.webhookId) {
        const api = await client()
        await api.webhooks.delete(link.webhookId).catch((error: unknown) => {
          const refusal = platformFailureOf(error).code
          log.warn('platform_hook_left', { workspaceId, refusal })
        })
      }
      await store.remove(DASHBOARD_COLLECTIONS.PLATFORM_LINKS, workspaceId, link.id)
    },
  }
}
