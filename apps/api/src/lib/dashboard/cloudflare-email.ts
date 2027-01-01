import {
  CLOUDFLARE_EMAIL_ACCOUNT_FILTER,
  CLOUDFLARE_EMAIL_ADDRESS_NEW_MS,
  CLOUDFLARE_EMAIL_CODE_JOIN,
  CLOUDFLARE_EMAIL_CODES,
  CLOUDFLARE_EMAIL_DOT,
  CLOUDFLARE_EMAIL_KEY_JOIN,
  CLOUDFLARE_EMAIL_LINK_MARK,
  CLOUDFLARE_EMAIL_LISTED_GAP_MS,
  CLOUDFLARE_EMAIL_LOG_SCOPE,
  CLOUDFLARE_EMAIL_MAIL_LANES,
  CLOUDFLARE_EMAIL_MAIL_WAITING,
  CLOUDFLARE_EMAIL_METHODS,
  CLOUDFLARE_EMAIL_PROBE_TIMEOUT_MS,
  CLOUDFLARE_EMAIL_PROBED_ACCOUNTS,
  CLOUDFLARE_EMAIL_REMEMBERED,
  CLOUDFLARE_EMAIL_ZONE_ACTIVE,
  CLOUDFLARE_EMAIL_ZONE_LABELS,
  CLOUDFLARE_EMAIL_ZONE_TTL_MS,
  CLOUDFLARE_EMAIL_ZONES_PAGE,
  CLOUDFLARE_RELAY_FRESH_MS,
  CLOUDFLARE_RELAY_REMEMBERED_MS,
  CLOUDFLARE_RELAY_SECRET_PURPOSE,
  CLOUDFLARE_REQUESTS_ASKED_MAX,
  CLOUDFLARE_REQUESTS_OWN_MAX,
  CLOUDFLARE_REQUESTS_SLICES,
  CLOUDFLARE_REQUESTS_WAITING_MAX,
  CLOUDFLARE_REQUESTS_WINDOW_MS,
} from '#api/constants/cloudflare-email'
import { CLOUDFLARE_EMAIL_PERMISSIONS, CLOUDFLARE_RELAY_NAME } from '#api/constants/cloudflare-names'
import { DASHBOARD_AUTH_ON, DASHBOARD_DOMAIN_NAME_FIELD } from '#api/constants/dashboard'
import {
  DASHBOARD_PLATFORM_NO_SECRET,
  DASHBOARD_SEAL_MIN_SECRET,
  DASHBOARD_SERVICE_TURNS_WAITING,
} from '#api/constants/dashboard-platform'
import { DASHBOARD_SENDS_KNOWN_MAX } from '#api/constants/dashboard-service-sends'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { TRAILING_SLASHES } from '#api/constants/generals'
import { fillPath } from '#api/constants/paths'
import { CLOUDFLARE_API_PATHS } from '#api/constants/vendor-paths'
import {
  cloudflareEmailClient,
  cloudflareEmailFailureOf,
  cloudflareEmailIsShut,
  cloudflareEmailReasonOf,
  cloudflareEmailSpent,
} from '#api/lib/dashboard/cloudflare-email-client'
import { cloudflareMarksOf, cloudflarePlaceOf } from '#api/lib/dashboard/cloudflare-email-place'
import { cloudflareZone } from '#api/lib/dashboard/cloudflare-email-shapes'
import { isLately } from '#api/lib/dashboard/lately'
import { publicAddressOf } from '#api/lib/dashboard/public-address'
import { recentMap } from '#api/lib/dashboard/recent-map'
import { requestPace } from '#api/lib/dashboard/request-pace'
import { signedWith } from '#api/lib/dashboard/seal'
import { serviceLinks } from '#api/lib/dashboard/service-link'
import { serviceSends } from '#api/lib/dashboard/service-sends'
import { oneByOne, turnstile } from '#api/lib/dashboard/turnstile'
import { createLog } from '#api/lib/log'
import type {
  CloudflareEmailAnswered,
  CloudflareEmailMarks,
  CloudflareEmailRequest,
  CloudflareEmailSender,
  CloudflareEmailTokenOptions,
  CloudflareEmailZone,
  CloudflareEmailZoneMemo,
  CloudflareRelayMemo,
  DashboardCloudflareEmail,
  DashboardCloudflareEmailOptions,
  DashboardCloudflareEmailTools,
} from '#api/types/interfaces/cloudflare-email'
import type { DashboardEnv, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardServicePause } from '#api/types/interfaces/dashboard-service-link'
import type { CloudflareEmailAsk } from '#api/types/types/cloudflare-email'

const log = createLog(CLOUDFLARE_EMAIL_LOG_SCOPE)

const zonesOf = async (
  ask: CloudflareEmailAsk,
  query: Record<string, string> = {},
): Promise<CloudflareEmailZone[]> => {
  const answer = await ask({
    method: CLOUDFLARE_EMAIL_METHODS.GET,
    path: CLOUDFLARE_API_PATHS.ZONES,
    needs: CLOUDFLARE_EMAIL_PERMISSIONS.ZONE,
    query: { per_page: CLOUDFLARE_EMAIL_ZONES_PAGE, ...query },
  })
  return (Array.isArray(answer.result) ? answer.result : []).flatMap((given) => {
    const read = cloudflareZone.safeParse(given)
    if (!read.success || !read.data.account.id) return []
    const { id, name, status, account } = read.data
    return [
      { id, name: name.toLowerCase(), status, accountId: account.id, accountName: account.name },
    ]
  })
}

const probesOf = ({ id: zoneId, accountId }: CloudflareEmailZone): CloudflareEmailRequest[] => {
  const { GET } = CLOUDFLARE_EMAIL_METHODS
  return [
    {
      method: GET,
      path: fillPath(CLOUDFLARE_API_PATHS.EMAIL_LIMITS, { accountId }),
      needs: CLOUDFLARE_EMAIL_PERMISSIONS.SENDING,
    },
    {
      method: GET,
      path: fillPath(CLOUDFLARE_API_PATHS.QUEUES, { accountId }),
      query: { page: '1', name: CLOUDFLARE_RELAY_NAME },
      needs: CLOUDFLARE_EMAIL_PERMISSIONS.WORKERS,
    },
    {
      method: GET,
      path: fillPath(CLOUDFLARE_API_PATHS.ROUTING, { zoneId }),
      needs: CLOUDFLARE_EMAIL_PERMISSIONS.ZONE_SETTINGS,
    },
    {
      method: GET,
      path: fillPath(CLOUDFLARE_API_PATHS.ROUTING_RULES, { zoneId }),
      query: { page: '1' },
      needs: CLOUDFLARE_EMAIL_PERMISSIONS.ROUTING_RULES,
    },
  ]
}

const isActive = ({ status }: CloudflareEmailZone): boolean =>
  status === CLOUDFLARE_EMAIL_ZONE_ACTIVE

const liveFirst = (zones: CloudflareEmailZone[]): CloudflareEmailZone[] =>
  zones.toSorted((one, other) => Number(isActive(other)) - Number(isActive(one)))

const lackingFor = async (
  ask: CloudflareEmailAsk,
  zone: CloudflareEmailZone,
): Promise<string[]> => {
  const missing = await Promise.all(
    probesOf(zone).map((probe) =>
      ask(probe).then(
        () => null,
        (error: unknown) => (cloudflareEmailIsShut(error) ? probe.needs : null),
      ),
    ),
  )
  return missing.flatMap((permission) => (permission ? [permission] : []))
}

const seesAccounts = async (
  ask: CloudflareEmailAsk,
  accounts: readonly string[],
): Promise<boolean> => {
  const seen = await Promise.all(
    accounts.map(async (accountId) => {
      const zones = await zonesOf(ask, { [CLOUDFLARE_EMAIL_ACCOUNT_FILTER]: accountId })
      return zones.some((zone) => zone.accountId === accountId)
    }),
  )
  return !seen.includes(false)
}

export const cloudflareTokenProblem = async (
  token: string,
  baseUrl: string | null,
  { accounts = [], fetcher }: CloudflareEmailTokenOptions = {},
): Promise<string | null> => {
  const ask = cloudflareEmailClient({
    token,
    baseUrl,
    ...(fetcher ? { fetcher } : {}),
    timeoutMs: CLOUDFLARE_EMAIL_PROBE_TIMEOUT_MS,
  })
  try {
    const zones = liveFirst(await zonesOf(ask))
    if (zones.length === 0) return cloudflareEmailReasonOf(CLOUDFLARE_EMAIL_CODES.NO_ZONES)
    if (!(await seesAccounts(ask, accounts))) {
      return cloudflareEmailReasonOf(CLOUDFLARE_EMAIL_CODES.OTHER_ACCOUNT)
    }
    const wanted = zones.filter(
      ({ accountId }) => accounts.length === 0 || accounts.includes(accountId),
    )
    const ofAccounts = new Map(wanted.toReversed().map((zone) => [zone.accountId, zone]))
    const lacking = await Promise.all(
      [...ofAccounts.values()]
        .toReversed()
        .slice(0, CLOUDFLARE_EMAIL_PROBED_ACCOUNTS)
        .map((zone) => lackingFor(ask, zone)),
    )
    const [least = []] = lacking.toSorted((one, other) => one.length - other.length)
    return least.length > 0
      ? cloudflareEmailReasonOf(
          [CLOUDFLARE_EMAIL_CODES.NOT_ALLOWED, ...least].join(CLOUDFLARE_EMAIL_CODE_JOIN),
        )
      : null
  } catch (error) {
    const failure = cloudflareEmailFailureOf(error)
    return failure.unreachable ? null : failure.message
  }
}

export const dashboardCloudflareEmail = (
  env: DashboardEnv,
  store: DashboardStore,
  tools: DashboardCloudflareEmailTools,
  options?: DashboardCloudflareEmailOptions,
): DashboardCloudflareEmail | null => {
  const token = (env.CLOUDFLARE_EMAIL_TOKEN ?? '').trim()
  if (!token || env.SELF_HOSTED !== DASHBOARD_AUTH_ON) return null

  const client = cloudflareEmailClient({
    token,
    baseUrl: env.CLOUDFLARE_EMAIL_API_URL ?? null,
    ...(options?.fetcher ? { fetcher: options.fetcher } : {}),
  })
  const pace = requestPace({
    now: tools.now,
    windowMs: CLOUDFLARE_REQUESTS_WINDOW_MS,
    slices: CLOUDFLARE_REQUESTS_SLICES,
  })
  const ask: CloudflareEmailAsk = async (request) => {
    if (!request.mail && pace.made() >= CLOUDFLARE_REQUESTS_WAITING_MAX) {
      throw cloudflareEmailSpent()
    }
    pace.noted()
    return client(request)
  }
  const secret = env.AUTH_SECRET ?? ''
  const given = (env.API_URL ?? '').replace(TRAILING_SLASHES, '')
  const address = publicAddressOf(given) ? given : null
  const zones = new Map<string, CloudflareEmailZoneMemo>()
  const senders = new Map<string, CloudflareEmailSender>()
  const marked = new Map<string, CloudflareEmailMarks>()
  const pauses = new Map<string, DashboardServicePause>()
  const looked = new Map<string, number>()
  const listing = new Map<string, number>()
  const relays = new Map<string, CloudflareRelayMemo>()
  const kept = recentMap<number>(CLOUDFLARE_EMAIL_REMEMBERED)
  const answers = recentMap<CloudflareEmailAnswered>(DASHBOARD_SENDS_KNOWN_MAX)
  const startedAt = tools.now()
  let seenAt = startedAt

  const moment = (): number => {
    const at = tools.now()
    if (at < seenAt) {
      pauses.clear()
      listing.clear()
    }
    seenAt = at
    return at
  }

  const { linkOf, linked, noted, release } = serviceLinks({
    store,
    now: tools.now,
    mark: CLOUDFLARE_EMAIL_LINK_MARK,
    prepared: async () => {
      if (secret.length < DASHBOARD_SEAL_MIN_SECRET) throw new Error(DASHBOARD_PLATFORM_NO_SECRET)
      await zonesOf(ask)
      return { webhookSecret: null }
    },
    complete: () => true,
    failureOf: cloudflareEmailFailureOf,
    reasonOf: cloudflareEmailReasonOf,
    refusedNoted: ({ workspaceId }, refusal) => {
      log.warn('cloudflare_email_link_refused', { workspaceId, refusal })
    },
  })

  const senderKey = (workspaceId: string, domain: string): string =>
    [workspaceId, domain.toLowerCase()].join(CLOUDFLARE_EMAIL_KEY_JOIN)

  const zoneNamed = async (name: string, fresh: boolean): Promise<CloudflareEmailZone | null> => {
    const now = tools.now()
    const held = zones.get(name)
    if (!fresh && held && isLately(held.at, now, CLOUDFLARE_EMAIL_ZONE_TTL_MS)) return held.zone
    const found = await zonesOf(ask, { name })
    const zone = liveFirst(found).find((candidate) => candidate.name === name) ?? null
    if (zone) zones.set(name, { at: now, zone })
    else zones.delete(name)
    return zone
  }

  const reachable = (accountId: string): Promise<boolean> =>
    ask({
      method: CLOUDFLARE_EMAIL_METHODS.GET,
      path: fillPath(CLOUDFLARE_API_PATHS.EMAIL_LIMITS, { accountId }),
      mail: true,
      needs: CLOUDFLARE_EMAIL_PERMISSIONS.SENDING,
      timeoutMs: CLOUDFLARE_EMAIL_PROBE_TIMEOUT_MS,
    }).then(
      () => true,
      (error: unknown) => !cloudflareEmailFailureOf(error).unreachable,
    )

  return {
    ask,
    tools,
    store,
    address,
    ready: async (workspaceId) => {
      await linked(workspaceId)
    },
    linkOf,
    noted,
    relaySecret: () => signedWith(secret, CLOUDFLARE_RELAY_SECRET_PURPOSE),
    zoneOf: async (domain, fresh = false) => {
      const labels = domain
        .toLowerCase()
        .split(CLOUDFLARE_EMAIL_DOT)
        .slice(-CLOUDFLARE_EMAIL_ZONE_LABELS)
      for (let at = 0; at < labels.length - 1; at += 1) {
        const zone = await zoneNamed(labels.slice(at).join(CLOUDFLARE_EMAIL_DOT), fresh)
        if (zone) return zone
      }
      return null
    },
    senderOf: async (workspaceId, domain) => {
      const key = senderKey(workspaceId, domain)
      const remembered = senders.get(key)
      if (remembered) return remembered
      const [found] = await store.rows(DASHBOARD_COLLECTIONS.DOMAINS, {
        workspaceId,
        filters: { [DASHBOARD_DOMAIN_NAME_FIELD]: domain.toLowerCase() },
        limit: 1,
        offset: 0,
      })
      const place = cloudflarePlaceOf(found?.platformDomainId ?? null)
      if (!found || !place) return null
      const sender = { place, marks: cloudflareMarksOf(found.platformRouteId) }
      senders.set(key, sender)
      return sender
    },
    senderNoted: (row, sender) => {
      const key = senderKey(row.workspaceId, row.name)
      if (sender) {
        senders.set(key, sender)
        marked.set(row.id, sender.marks)
        return
      }
      senders.delete(key)
      marked.delete(row.id)
    },
    marksOf: (row) => marked.get(row.id) ?? cloudflareMarksOf(row.platformRouteId),
    domainTurn: oneByOne(DASHBOARD_SERVICE_TURNS_WAITING),
    relayTurn: oneByOne(DASHBOARD_SERVICE_TURNS_WAITING),
    sendersBegun: new Map(),
    addressNoted: (address, isKept) => kept.set(address, isKept ? tools.now() : 0),
    addressIsNew: (address) =>
      isLately(kept.get(address) ?? 0, tools.now(), CLOUDFLARE_EMAIL_ADDRESS_NEW_MS),
    pausedFor: (accountId, { waits, asked }) => {
      const now = moment()
      const pause = pauses.get(accountId)
      if (pause && pause.until > now) return pause.reason
      const own = asked ? CLOUDFLARE_REQUESTS_ASKED_MAX : CLOUDFLARE_REQUESTS_OWN_MAX
      return pace.made() >= (waits ? CLOUDFLARE_REQUESTS_WAITING_MAX : own)
        ? cloudflareEmailReasonOf(CLOUDFLARE_EMAIL_CODES.REQUESTS)
        : null
    },
    pause: (accountId, pause) => {
      pauses.set(accountId, pause)
    },
    sends: serviceSends({ now: tools.now, wait: tools.wait, probe: reachable }),
    answers,
    answersFrom: () => {
      const held = answers.values()
      const [oldest] = held
      return oldest && held.length >= DASHBOARD_SENDS_KNOWN_MAX ? oldest.at : startedAt
    },
    reportTurn: oneByOne(DASHBOARD_SERVICE_TURNS_WAITING),
    mailTurn: turnstile(CLOUDFLARE_EMAIL_MAIL_LANES, CLOUDFLARE_EMAIL_MAIL_WAITING),
    listTurn: async (accountId) => {
      const now = moment()
      const last = listing.get(accountId)
      const at = last === undefined ? now : Math.max(now, last + CLOUDFLARE_EMAIL_LISTED_GAP_MS)
      listing.set(accountId, at)
      if (at > now) await tools.wait(at - now)
    },
    relayDue: (accountId) => {
      const now = tools.now()
      const last = looked.get(accountId)
      if (last !== undefined && isLately(last, now, CLOUDFLARE_RELAY_FRESH_MS)) return false
      looked.set(accountId, now)
      return true
    },
    relayNoted: (accountId, relay) => {
      if (relay) relays.set(accountId, { at: tools.now(), relay })
      else relays.delete(accountId)
    },
    relayOf: (accountId) => {
      const held = relays.get(accountId)
      return held && isLately(held.at, tools.now(), CLOUDFLARE_RELAY_REMEMBERED_MS)
        ? held.relay
        : null
    },
    looks: { at: new Map(), doubted: new Set(), from: tools.now(), running: null },
    release,
  }
}
