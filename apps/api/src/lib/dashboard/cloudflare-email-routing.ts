import {
  CLOUDFLARE_EMAIL_ACTION_DROP,
  CLOUDFLARE_EMAIL_ACTION_WORKER,
  CLOUDFLARE_EMAIL_CODES,
  CLOUDFLARE_EMAIL_DNS_SETTLED,
  CLOUDFLARE_EMAIL_DOMAIN_DETAILS,
  CLOUDFLARE_EMAIL_LANES,
  CLOUDFLARE_EMAIL_MATCH_ALL,
  CLOUDFLARE_EMAIL_MATCH_LITERAL,
  CLOUDFLARE_EMAIL_MATCH_TO,
  CLOUDFLARE_EMAIL_METHODS,
  CLOUDFLARE_EMAIL_MISSING_STATUS,
  CLOUDFLARE_EMAIL_MX_HOST,
  CLOUDFLARE_EMAIL_RECEIVING_RECORD_ID,
  CLOUDFLARE_EMAIL_RECEIVINGS,
  CLOUDFLARE_EMAIL_RECORD_JOIN,
  CLOUDFLARE_EMAIL_ROUTING_PAGE,
  CLOUDFLARE_EMAIL_ROUTING_PAGES_MAX,
  CLOUDFLARE_EMAIL_RULE_ADDRESS_MAX,
  CLOUDFLARE_EMAIL_RULE_HELD_CODE,
  CLOUDFLARE_EMAIL_SPF_HOST,
  CLOUDFLARE_EMAIL_SPF_START,
  CLOUDFLARE_EMAIL_SPREAD_WAITS_MS,
  CLOUDFLARE_EMAIL_WORKER_MISSING_CODE,
  cloudflareEmailOtherRelay,
  cloudflareEmailRoutingUnready,
} from '#api/constants/cloudflare-email'
import { CLOUDFLARE_EMAIL_PERMISSIONS, CLOUDFLARE_RELAY_NAME } from '#api/constants/cloudflare-names'
import { DASHBOARD_INBOXES_MAX } from '#api/constants/dashboard-inboxes'
import { DASHBOARD_PLATFORM_LINK_ID } from '#api/constants/dashboard-platform'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_DOMAIN_RECORD_TYPES,
  DASHBOARD_DOMAIN_STATUSES,
} from '#api/constants/dashboard-sets'
import { fillPath } from '#api/constants/paths'
import { CLOUDFLARE_API_PATHS } from '#api/constants/vendor-paths'
import {
  cloudflareEmailFailureOf,
  cloudflareEmailIsShut,
  cloudflareEmailRefusal,
} from '#api/lib/dashboard/cloudflare-email-client'
import {
  cloudflareRecordNameOf,
  cloudflareRecordRows,
  cloudflareRecordValueOf,
} from '#api/lib/dashboard/cloudflare-email-records'
import { cloudflareGone, cloudflareRelayNameOf } from '#api/lib/dashboard/cloudflare-email-relay'
import {
  cloudflareRecord,
  cloudflareRouting,
  cloudflareRoutingDns,
  cloudflareRule,
} from '#api/lib/dashboard/cloudflare-email-shapes'
import { domainReadOf } from '#api/lib/dashboard/domains'
import { inLanes } from '#api/lib/dashboard/lanes'
import { senderDomainName } from '#api/lib/dashboard/sender'
import type {
  CloudflareEmailCatchAll,
  CloudflareEmailHomes,
  CloudflareEmailMailHosts,
  CloudflareEmailMarks,
  CloudflareEmailReceivingNow,
  CloudflareEmailReceivingPlace,
  CloudflareEmailReceivingRecords,
  CloudflareEmailReceivingSet,
  CloudflareEmailReceivingState,
  CloudflareEmailRouted,
  CloudflareEmailRule,
  CloudflareEmailRulesKept,
  CloudflareEmailStanding,
  CloudflareEmailZone,
  DashboardCloudflareEmail,
} from '#api/types/interfaces/cloudflare-email'
import type {
  DashboardDomainRecordRow,
  DashboardDomainRow,
} from '#api/types/interfaces/dashboard'
import type { z } from 'zod'

const { ROUTING_RULES, ZONE_SETTINGS } = CLOUDFLARE_EMAIL_PERMISSIONS

const { MX, TXT } = DASHBOARD_DOMAIN_RECORD_TYPES

const listOf = (given: unknown): unknown[] => (Array.isArray(given) ? given : [])

export const cloudflareRoutingOf = async (
  link: DashboardCloudflareEmail,
  zoneId: string,
): Promise<z.output<typeof cloudflareRouting>> => {
  const answer = await link.ask({
    method: CLOUDFLARE_EMAIL_METHODS.GET,
    path: fillPath(CLOUDFLARE_API_PATHS.ROUTING, { zoneId }),
    needs: ZONE_SETTINGS,
  })
  return cloudflareRouting.parse(answer.result)
}

const recordsIn = (given: unknown): z.output<typeof cloudflareRecord>[] =>
  listOf(given).flatMap((entry) => {
    const read = cloudflareRecord.safeParse(entry)
    return read.success ? [read.data] : []
  })

const recordKeyOf = ({ type, content }: z.output<typeof cloudflareRecord>): string =>
  [type, cloudflareRecordValueOf(content)].join(' ').toLowerCase()

const eachOnce = (
  records: z.output<typeof cloudflareRecord>[],
): z.output<typeof cloudflareRecord>[] => [
  ...new Map(
    records.map((record) => [`${record.name.toLowerCase()} ${recordKeyOf(record)}`, record]),
  ).values(),
]

const recordsAsked = async (
  link: DashboardCloudflareEmail,
  zoneId: string,
  subdomain: string | null,
): Promise<CloudflareEmailReceivingRecords> => {
  const { result } = await link.ask({
    method: CLOUDFLARE_EMAIL_METHODS.GET,
    path: fillPath(CLOUDFLARE_API_PATHS.ROUTING_DNS, { zoneId }),
    ...(subdomain ? { query: { subdomain } } : {}),
    needs: ZONE_SETTINGS,
  })
  if (Array.isArray(result)) return { records: recordsIn(result), missing: null, ownSpf: false }
  const { record, errors } = cloudflareRoutingDns.parse(result)
  const missing = errors.flatMap((error) => (error.missing ? [error.missing] : []))
  return { records: eachOnce([...record, ...missing]), missing, ownSpf: false }
}

const subdomainTold = async (
  link: DashboardCloudflareEmail,
  zone: CloudflareEmailZone,
  domain: string,
): Promise<CloudflareEmailReceivingRecords | null> => {
  try {
    return await recordsAsked(link, zone.id, domain)
  } catch (error) {
    if (cloudflareEmailFailureOf(error).unreachable) throw error
    return null
  }
}

const subdomainRecords = async (
  link: DashboardCloudflareEmail,
  zone: CloudflareEmailZone,
  domain: string,
): Promise<CloudflareEmailReceivingRecords> => {
  const isOwn = (record: z.output<typeof cloudflareRecord>): boolean => {
    const name = cloudflareRecordNameOf(record, zone.name)
    return name === domain || name.endsWith(`.${domain}`)
  }
  const told = await subdomainTold(link, zone, domain)
  const own = told?.records.filter(isOwn) ?? []
  if (told && own.length > 0) {
    return { ...told, records: own, missing: told.missing?.filter(isOwn) ?? null }
  }
  const whole = told && told.missing === null ? told : await recordsAsked(link, zone.id, null)
  return {
    records: whole.records
      .filter((record) => cloudflareRecordNameOf(record, zone.name) === zone.name)
      .map((record) => ({ ...record, name: domain })),
    missing: null,
    ownSpf: false,
  }
}

const isSpf = ({
  type,
  content,
}: Pick<z.output<typeof cloudflareRecord>, 'type' | 'content'>): boolean =>
  type.toUpperCase() === TXT && CLOUDFLARE_EMAIL_SPF_START.test(cloudflareRecordValueOf(content))

const lookedUp = (
  { tools }: DashboardCloudflareEmail,
  { name }: DashboardDomainRow,
  type: typeof MX | typeof TXT,
): Promise<string[] | null> => tools.lookup(name, type).catch(() => null)

const receivingHeld = ({ records }: DashboardDomainRow): DashboardDomainRecordRow[] =>
  records.filter(({ id }) =>
    id.startsWith(`${CLOUDFLARE_EMAIL_RECEIVING_RECORD_ID}${CLOUDFLARE_EMAIL_RECORD_JOIN}`),
  )

const keptOwnSpf = (domain: DashboardDomainRow): boolean => {
  const held = receivingHeld(domain)
  return held.length > 0 && !held.some(({ type, value }) => isSpf({ type, content: value }))
}

const keepsOwnSpf = async (
  link: DashboardCloudflareEmail,
  domain: DashboardDomainRow,
): Promise<boolean> => {
  const found = await lookedUp(link, domain, TXT)
  if (!found) return keptOwnSpf(domain)
  const held = found.filter((value) => CLOUDFLARE_EMAIL_SPF_START.test(value))
  return held.length > 0 && !held.some((value) => value.includes(CLOUDFLARE_EMAIL_SPF_HOST))
}

export const cloudflareReceivingRecords = async (
  link: DashboardCloudflareEmail,
  zone: CloudflareEmailZone,
  domain: DashboardDomainRow,
): Promise<CloudflareEmailReceivingRecords> => {
  const [needed, ownSpf] = await Promise.all([
    domain.name === zone.name
      ? recordsAsked(link, zone.id, null)
      : subdomainRecords(link, zone, domain.name),
    keepsOwnSpf(link, domain),
  ])
  if (!ownSpf) return needed
  return {
    records: needed.records.filter((record) => !isSpf(record)),
    missing: needed.missing?.filter((record) => !isSpf(record)) ?? null,
    ownSpf,
  }
}

export const cloudflareRecordMissing = (
  { missing }: CloudflareEmailReceivingRecords,
  record: z.output<typeof cloudflareRecord>,
): boolean => missing?.some((lacking) => recordKeyOf(lacking) === recordKeyOf(record)) ?? false

export const cloudflareMailHostsOf = async (
  link: DashboardCloudflareEmail,
  domain: DashboardDomainRow,
): Promise<CloudflareEmailMailHosts> => {
  const hosts = await lookedUp(link, domain, MX)
  if (!hosts) {
    return {
      ours: receivingHeld(domain).some(
        ({ type, status }) => type === MX && status === DASHBOARD_DOMAIN_STATUSES.VERIFIED,
      ),
      others: domainReadOf(domain).includes(CLOUDFLARE_EMAIL_DOMAIN_DETAILS.elsewhere),
      seen: false,
    }
  }
  const ours = hosts.filter((host) => CLOUDFLARE_EMAIL_MX_HOST.test(host))
  return { ours: ours.length > 0, others: hosts.length > ours.length, seen: true }
}

const lacksMx = ({ missing }: CloudflareEmailReceivingRecords): boolean =>
  missing?.some(({ type }) => type.toUpperCase() === MX) ?? false

const leadsHere = (
  { ours, seen }: CloudflareEmailMailHosts,
  needed: CloudflareEmailReceivingRecords,
): boolean => ours && (seen || !lacksMx(needed))

export const cloudflareRoutingSettled = (
  { enabled, status }: z.output<typeof cloudflareRouting>,
  needed: CloudflareEmailReceivingRecords,
  hosts: CloudflareEmailMailHosts,
): boolean => {
  if (!enabled) return false
  if (CLOUDFLARE_EMAIL_DNS_SETTLED.includes(status)) return true
  const isTold = hosts.seen || needed.ownSpf || needed.missing !== null
  return isTold && leadsHere(hosts, needed)
}

const standingOf = (
  routing: z.output<typeof cloudflareRouting>,
  needed: CloudflareEmailReceivingRecords,
  hosts: CloudflareEmailMailHosts,
  { apex, routed }: CloudflareEmailRouted,
): CloudflareEmailStanding => {
  const {
    elsewhere,
    missing: lacking,
    ownSpf: keeps,
    routingOff,
    zoneOff,
  } = CLOUDFLARE_EMAIL_DOMAIN_DETAILS
  const ours = leadsHere(hosts, needed)
  if (hosts.others && !ours) return { open: false, detail: elsewhere }
  if (!apex) {
    if (lacksMx(needed) && !ours) return { open: false, detail: lacking }
    return routed && !routing.enabled
      ? { open: false, detail: zoneOff }
      : { open: true, detail: '' }
  }
  if (!routing.enabled) return { open: false, detail: routingOff }
  if (CLOUDFLARE_EMAIL_DNS_SETTLED.includes(routing.status)) return { open: true, detail: '' }
  const unready = cloudflareEmailRoutingUnready(routing.status)
  return { open: ours, detail: ours && needed.ownSpf ? keeps : unready }
}

const workersOf = ({ type, value }: z.output<typeof cloudflareRule>['actions'][number]): string[] =>
  type === CLOUDFLARE_EMAIL_ACTION_WORKER ? value : []

const namesWorker = (
  { actions }: z.output<typeof cloudflareRule>,
  script: string,
): boolean => actions.flatMap(workersOf).includes(script)

const isFree = ({ actions, enabled }: z.output<typeof cloudflareRule>): boolean => {
  if (actions.length === 0) return !enabled
  return actions.every(
    (action) =>
      action.type === CLOUDFLARE_EMAIL_ACTION_DROP ||
      (!enabled && workersOf(action).some((name) => name.startsWith(CLOUDFLARE_RELAY_NAME))),
  )
}

const catchAllOf = async (
  link: DashboardCloudflareEmail,
  zoneId: string,
  script: string,
): Promise<CloudflareEmailCatchAll> => {
  try {
    const answer = await link.ask({
      method: CLOUDFLARE_EMAIL_METHODS.GET,
      path: fillPath(CLOUDFLARE_API_PATHS.ROUTING_CATCH_ALL, { zoneId }),
      needs: ROUTING_RULES,
    })
    const rule = cloudflareRule.parse(answer.result)
    const ours = rule.enabled && namesWorker(rule, script)
    const relay = rule.actions
      .flatMap(workersOf)
      .find((name) => name !== script && name.startsWith(CLOUDFLARE_RELAY_NAME))
    return { ours, free: isFree(rule), relay: (rule.enabled && relay) || null }
  } catch (error) {
    if (cloudflareEmailFailureOf(error).status !== CLOUDFLARE_EMAIL_MISSING_STATUS) throw error
    return { ours: false, free: true, relay: null }
  }
}

const catchAllLeads = (
  link: DashboardCloudflareEmail,
  zoneId: string,
  script: string | null,
): Promise<unknown> =>
  link.ask({
    method: CLOUDFLARE_EMAIL_METHODS.PUT,
    path: fillPath(CLOUDFLARE_API_PATHS.ROUTING_CATCH_ALL, { zoneId }),
    body: {
      enabled: script !== null,
      matchers: [{ type: CLOUDFLARE_EMAIL_MATCH_ALL }],
      actions: [
        script === null
          ? { type: CLOUDFLARE_EMAIL_ACTION_DROP }
          : { type: CLOUDFLARE_EMAIL_ACTION_WORKER, value: [script] },
      ],
    },
    needs: ROUTING_RULES,
  })

const rulesOf = async (
  link: DashboardCloudflareEmail,
  zoneId: string,
  script: string,
): Promise<CloudflareEmailRule[]> => {
  const found: CloudflareEmailRule[] = []
  for (let page = 1; page <= CLOUDFLARE_EMAIL_ROUTING_PAGES_MAX; page += 1) {
    const answer = await link.ask({
      method: CLOUDFLARE_EMAIL_METHODS.GET,
      path: fillPath(CLOUDFLARE_API_PATHS.ROUTING_RULES, { zoneId }),
      query: { page: String(page), per_page: CLOUDFLARE_EMAIL_ROUTING_PAGE },
      needs: ROUTING_RULES,
    })
    const given = listOf(answer.result)
    for (const entry of given) {
      const rule = cloudflareRule.parse(entry)
      const literal = rule.matchers.find(({ type }) => type === CLOUDFLARE_EMAIL_MATCH_LITERAL)
      if (!rule.id || !literal?.value) continue
      found.push({
        id: rule.id,
        address: literal.value.toLowerCase(),
        ours: namesWorker(rule, script),
        enabled: rule.enabled,
      })
    }
    if (given.length < Number(CLOUDFLARE_EMAIL_ROUTING_PAGE)) break
  }
  return found
}

const spread = async <Answer>(
  link: DashboardCloudflareEmail,
  work: () => Promise<Answer>,
): Promise<Answer> => {
  for (const wait of [...CLOUDFLARE_EMAIL_SPREAD_WAITS_MS, null]) {
    try {
      return await work()
    } catch (error) {
      if (cloudflareEmailFailureOf(error).code !== CLOUDFLARE_EMAIL_WORKER_MISSING_CODE) throw error
      if (wait !== null) await link.tools.wait(wait)
    }
  }
  throw cloudflareEmailRefusal(CLOUDFLARE_EMAIL_CODES.RELAY_SPREADING)
}

const ruleMade = async (
  link: DashboardCloudflareEmail,
  zoneId: string,
  script: string,
  address: string,
): Promise<void> => {
  if (address.length > CLOUDFLARE_EMAIL_RULE_ADDRESS_MAX) {
    throw cloudflareEmailRefusal(CLOUDFLARE_EMAIL_CODES.ADDRESS_LONG)
  }
  try {
    await spread(link, () =>
      link.ask({
        method: CLOUDFLARE_EMAIL_METHODS.POST,
        path: fillPath(CLOUDFLARE_API_PATHS.ROUTING_RULES, { zoneId }),
        body: {
          name: script,
          enabled: true,
          matchers: [
            {
              type: CLOUDFLARE_EMAIL_MATCH_LITERAL,
              field: CLOUDFLARE_EMAIL_MATCH_TO,
              value: address,
            },
          ],
          actions: [{ type: CLOUDFLARE_EMAIL_ACTION_WORKER, value: [script] }],
        },
        needs: ROUTING_RULES,
      }),
    )
  } catch (error) {
    if (cloudflareEmailFailureOf(error).code !== CLOUDFLARE_EMAIL_RULE_HELD_CODE) throw error
    throw cloudflareEmailRefusal(CLOUDFLARE_EMAIL_CODES.ADDRESS_HELD)
  }
}

const ruleGone = (
  link: DashboardCloudflareEmail,
  zoneId: string,
  { id: ruleId }: CloudflareEmailRule,
): Promise<void> =>
  cloudflareGone(() =>
    link.ask({
      method: CLOUDFLARE_EMAIL_METHODS.DELETE,
      path: fillPath(CLOUDFLARE_API_PATHS.ROUTING_RULE, { zoneId, ruleId }),
      needs: ROUTING_RULES,
    }),
  )

const isAt =
  (domain: string) =>
  ({ address }: CloudflareEmailRule): boolean =>
    senderDomainName(address) === domain

export const cloudflareWorkspacesOf = async ({
  store,
}: DashboardCloudflareEmail): Promise<string[]> => {
  const links = await store.findMany(
    DASHBOARD_COLLECTIONS.PLATFORM_LINKS,
    'id',
    DASHBOARD_PLATFORM_LINK_ID,
  )
  return links.map(({ workspaceId }) => workspaceId)
}

const addressesAt = async (
  link: DashboardCloudflareEmail,
  { workspaceId: home, name }: DashboardDomainRow,
): Promise<string[]> => {
  const workspaces = new Set([home, ...(await cloudflareWorkspacesOf(link))])
  const inboxes = await Promise.all(
    [...workspaces].map((workspaceId) =>
      link.store.rows(DASHBOARD_COLLECTIONS.INBOXES, {
        workspaceId,
        limit: DASHBOARD_INBOXES_MAX,
        offset: 0,
      }),
    ),
  )
  const wanted = inboxes.flat().flatMap(({ workspaceId, address, receivingAddress }) => [
    ...(workspaceId === home ? [address] : []),
    ...(receivingAddress ? [receivingAddress] : []),
  ])
  return [...new Set(wanted.map((address) => address.toLowerCase()))].filter(
    (address) => senderDomainName(address) === name,
  )
}

const rulesKept = async (
  link: DashboardCloudflareEmail,
  zoneId: string,
  script: string,
  domain: string,
  { homes, isNew, wanted }: CloudflareEmailHomes,
): Promise<CloudflareEmailRulesKept> => {
  const held = (await rulesOf(link, zoneId, script)).filter(isAt(domain))
  const live = held.filter(({ enabled }) => enabled)
  const ours = new Set(live.flatMap((rule) => (rule.ours ? [rule.address] : [])))
  const foreign = new Set(live.flatMap((rule) => (rule.ours ? [] : [rule.address])))
  const stale = held.filter(
    ({ address, enabled, ours: isOurs }) =>
      isOurs && (!enabled || !(wanted.includes(address) || isNew(address))),
  )
  await inLanes(stale, CLOUDFLARE_EMAIL_LANES, (rule) => ruleGone(link, zoneId, rule))
  const open = wanted.filter((address) => !ours.has(address) && !foreign.has(address))
  const made = await inLanes(open, CLOUDFLARE_EMAIL_LANES, async (address) => {
    try {
      await ruleMade(link, zoneId, script, address)
      return null
    } catch (error) {
      const failure = cloudflareEmailFailureOf(error)
      if (failure.unreachable) throw error
      return { address, reason: failure.message }
    }
  })
  return {
    taken: homes.filter((address) => foreign.has(address)),
    failed: made.flatMap((failure) => (failure ? [failure] : [])),
  }
}

const homesKept = async (
  link: DashboardCloudflareEmail,
  zoneId: string,
  script: string,
  domain: DashboardDomainRow,
  listed: boolean,
): Promise<CloudflareEmailRulesKept> => {
  const homes = await addressesAt(link, domain)
  return rulesKept(link, zoneId, script, domain.name, {
    homes,
    wanted: listed ? homes : [],
    isNew: link.addressIsNew,
  })
}

export const cloudflareReceivingSet = async (
  link: DashboardCloudflareEmail,
  zone: CloudflareEmailZone,
  script: string,
  domain: DashboardDomainRow,
): Promise<CloudflareEmailReceivingSet> => {
  if (domain.name === zone.name) {
    const catchAll = await catchAllOf(link, zone.id, script)
    if (catchAll.ours || catchAll.free) {
      if (!catchAll.ours) await spread(link, () => catchAllLeads(link, zone.id, script))
      const kept = await homesKept(link, zone.id, script, domain, false)
      return { receiving: CLOUDFLARE_EMAIL_RECEIVINGS.ALL, ...kept }
    }
  }
  const kept = await homesKept(link, zone.id, script, domain, true)
  return { receiving: CLOUDFLARE_EMAIL_RECEIVINGS.LISTED, ...kept }
}

const receivingNow = async (
  link: DashboardCloudflareEmail,
  zone: CloudflareEmailZone,
  script: string,
  domain: DashboardDomainRow,
  marks: CloudflareEmailMarks,
): Promise<CloudflareEmailReceivingNow> => {
  const { ALL, LISTED } = CLOUDFLARE_EMAIL_RECEIVINGS
  const catchAll = domain.name === zone.name ? await catchAllOf(link, zone.id, script) : null
  const relay = catchAll?.relay ?? null
  if (catchAll?.ours) return { receiving: ALL, leads: true, relay }
  if (marks.receiving === ALL) return { receiving: ALL, leads: false, relay }
  if (marks.receiving === LISTED) return { receiving: LISTED, leads: true, relay }
  const ours = (await rulesOf(link, zone.id, script)).some(
    (rule) => rule.ours && rule.enabled && isAt(domain.name)(rule),
  )
  return { receiving: ours ? LISTED : null, leads: ours, relay }
}

const listedDetails = ({ taken, failed }: CloudflareEmailRulesKept): string[] => [
  ...taken.map(
    (address) =>
      `${address}: ${cloudflareEmailRefusal(CLOUDFLARE_EMAIL_CODES.ADDRESS_ROUTED).message}`,
  ),
  ...failed.map(({ address, reason }) => `${address}: ${reason}`),
]

export const cloudflareReceivingOf = async (
  link: DashboardCloudflareEmail,
  zone: CloudflareEmailZone,
  domain: DashboardDomainRow,
  marks: CloudflareEmailMarks,
): Promise<CloudflareEmailReceivingState> => {
  const apex = domain.name === zone.name
  const script = await cloudflareRelayNameOf(link)
  const [routing, needed, { receiving, leads, relay }, hosts] = await Promise.all([
    cloudflareRoutingOf(link, zone.id),
    cloudflareReceivingRecords(link, zone, domain),
    receivingNow(link, zone, script, domain, marks),
    cloudflareMailHostsOf(link, domain),
  ])
  const listed = receiving === CLOUDFLARE_EMAIL_RECEIVINGS.LISTED
  const kept =
    receiving === null ? null : await homesKept(link, zone.id, script, domain, listed)
  const { open, detail } = standingOf(routing, needed, hosts, { apex, routed: marks.routed })
  const { listed: onSubdomain, shared, unled } = CLOUDFLARE_EMAIL_DOMAIN_DETAILS
  const mode = apex ? (relay ? cloudflareEmailOtherRelay(relay) : shared) : onSubdomain
  return {
    receiving,
    routed: !apex && receiving !== null && (routing.enabled || marks.routed),
    records: cloudflareRecordRows(
      needed.records,
      { group: CLOUDFLARE_EMAIL_RECEIVING_RECORD_ID, zoneName: zone.name, domain: domain.name },
      (record) =>
        kept !== null && open && !cloudflareRecordMissing(needed, record)
          ? DASHBOARD_DOMAIN_STATUSES.VERIFIED
          : DASHBOARD_DOMAIN_STATUSES.PENDING,
    ),
    details: kept
      ? [detail, leads ? '' : unled, listed ? mode : '', ...listedDetails(kept)]
      : [],
  }
}

export const cloudflareReceivingGone = async (
  link: DashboardCloudflareEmail,
  { id: zoneId, name: zoneName }: CloudflareEmailZone,
  { name }: DashboardDomainRow,
  { receiving }: CloudflareEmailMarks,
): Promise<void> => {
  const script = await cloudflareRelayNameOf(link)
  try {
    if (name === zoneName && (await catchAllOf(link, zoneId, script)).ours) {
      await catchAllLeads(link, zoneId, null)
    }
    await rulesKept(link, zoneId, script, name, { homes: [], wanted: [], isNew: () => false })
  } catch (error) {
    if (receiving !== null || !cloudflareEmailIsShut(error)) throw error
  }
}

export const cloudflareAddressKept = async (
  link: DashboardCloudflareEmail,
  { zoneId, receiving }: CloudflareEmailReceivingPlace,
  address: string,
): Promise<void> => {
  link.addressNoted(address, true)
  const script = await cloudflareRelayNameOf(link)
  const held = (await rulesOf(link, zoneId, script)).filter((rule) => rule.address === address)
  const live = held.filter(({ enabled }) => enabled)
  if (live.some(({ ours }) => ours)) return
  if (live.length > 0) throw cloudflareEmailRefusal(CLOUDFLARE_EMAIL_CODES.ADDRESS_ROUTED)
  if (receiving === CLOUDFLARE_EMAIL_RECEIVINGS.ALL) return
  for (const rule of held) if (rule.ours) await ruleGone(link, zoneId, rule)
  await ruleMade(link, zoneId, script, address)
  link.addressNoted(address, true)
}

export const cloudflareAddressDropped = async (
  link: DashboardCloudflareEmail,
  zoneId: string,
  address: string,
): Promise<void> => {
  link.addressNoted(address, false)
  const script = await cloudflareRelayNameOf(link)
  const held = (await rulesOf(link, zoneId, script)).filter(
    (rule) => rule.ours && rule.address === address,
  )
  for (const rule of held) await ruleGone(link, zoneId, rule)
}
