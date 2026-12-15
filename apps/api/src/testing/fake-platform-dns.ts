import { DASHBOARD_DNS_RETURN_PARAMS, DASHBOARD_DNS_RETURN_RESULTS } from '#api/constants/dashboard-dns'
import {
  FAKE_PLATFORM_DNS_ALL_TERM,
  FAKE_PLATFORM_DNS_INCLUDE,
  FAKE_PLATFORM_DNS_NAME_SERVERS,
  FAKE_PLATFORM_DNS_ROUTING_HOST,
  FAKE_PLATFORM_DNS_SPF,
  FAKE_PLATFORM_DNS_START_URL,
  FAKE_PLATFORM_DNS_TRAILING_DOT,
  FAKE_PLATFORM_OK,
} from '#api/constants/fake-platform'
import type {
  FakePlatformDetail,
  FakePlatformDnsCandidate,
  FakePlatformDnsConnection,
  FakePlatformDnsContext,
  FakePlatformDomain,
  FakePlatformRecord,
  FakePlatformState,
  FakePlatformZone,
  FakePlatformZoneRecord,
} from '#api/types/interfaces/fake-platform'

const json = (body: unknown, status: number = FAKE_PLATFORM_OK): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

const refusal = (status: number, code: string, message: string): Response =>
  json({ error: { type: 'invalid_request_error', code, message } }, status)

const plain = (value: string): string => value.trim().toLowerCase().replace(FAKE_PLATFORM_DNS_TRAILING_DOT, '')

const holds = (zone: FakePlatformZone, name: string): boolean => {
  const host = plain(name)
  return host === zone.name || host.endsWith(`.${zone.name}`)
}

const covering = (
  state: FakePlatformState,
  workspace: string,
  name: string,
  status: string,
): FakePlatformDnsCandidate[] => {
  const found = state.dnsConnections
    .filter((connection) => connection.workspace === workspace && connection.status === status)
    .flatMap((connection) =>
      connection.zones.filter((zone) => holds(zone, name)).map((zone) => ({ connection, zone })),
    )
  const deepest = Math.max(0, ...found.map((entry) => entry.zone.name.length))
  return found.filter((entry) => entry.zone.name.length === deepest)
}

const heldBy = (
  state: FakePlatformState,
  domain: FakePlatformDomain,
): FakePlatformDnsCandidate | null => {
  const hold = state.dnsHolds[domain.id]
  if (hold) {
    const connection = state.dnsConnections.find((entry) => entry.id === hold.connectionId)
    const zone = connection?.zones.find((entry) => entry.id === hold.zoneId)
    if (connection && zone && connection.status === 'active') return { connection, zone }
  }
  const candidates = covering(state, domain.workspace, domain.domain, 'active')
  return candidates.length === 1 ? (candidates[0] ?? null) : null
}

const shownValue = (row: FakePlatformZoneRecord): string =>
  row.priority === null ? row.content : `${row.priority} ${row.content}`

const rowsAt = (zone: FakePlatformZone, record: FakePlatformRecord): FakePlatformZoneRecord[] =>
  zone.records.filter(
    (row) => plain(row.name) === plain(record.name) && row.type === record.type,
  )

const sameValue = (row: FakePlatformZoneRecord, record: FakePlatformRecord): boolean =>
  plain(row.content) === plain(record.value) ||
  (FAKE_PLATFORM_DNS_SPF.test(record.value) &&
    FAKE_PLATFORM_DNS_SPF.test(row.content) &&
    row.content.includes(FAKE_PLATFORM_DNS_INCLUDE))

const checkedRecord = (zone: FakePlatformZone, record: FakePlatformRecord): FakePlatformRecord => {
  if (record.status === null) return record
  const rows = rowsAt(zone, record)
  const found = rows.some((row) => sameValue(row, record))
  return {
    ...record,
    status: found ? 'found' : 'missing',
    found: rows.map(shownValue),
    problem: found
      ? null
      : rows.length === 0
        ? {
            code: 'nothing-published',
            message:
              'Nothing is published at this name yet. A new record can take a few minutes to show up.',
          }
        : {
            code: 'different-value',
            message:
              'A different value is published at this name. Change it to the value shown for this record.',
          },
  }
}

export const fakeDnsShown = (
  state: FakePlatformState,
  domain: FakePlatformDomain,
  detail: FakePlatformDetail,
): FakePlatformDetail => {
  const held = heldBy(state, domain)
  return held ? { ...detail, records: detail.records.map((record) => checkedRecord(held.zone, record)) } : detail
}

export const fakeDnsChecked = (
  state: FakePlatformState,
  domain: FakePlatformDomain,
  detail: FakePlatformDetail,
): void => {
  const shown = fakeDnsShown(state, domain, detail)
  const planned = shown.records.filter((record) => record.status !== null)
  domain.unchecked = false
  if (shown !== detail && planned.every((record) => record.status === 'found')) {
    domain.canSend = true
  }
}

const accountsOf = (connection: FakePlatformDnsConnection) => [connection.account]

const zoneShape = (connection: FakePlatformDnsConnection, zone: FakePlatformZone) => ({
  id: zone.id,
  name: zone.name,
  accountId: connection.account.id,
  active: zone.active,
  status: zone.active ? 'active' : 'pending',
  type: 'full',
  nameServers: FAKE_PLATFORM_DNS_NAME_SERVERS,
  covers: true,
})

const candidateShape = (entry: FakePlatformDnsCandidate) => ({
  connectionId: entry.connection.id,
  subject: entry.connection.subject,
  status: entry.connection.status,
  accounts: accountsOf(entry.connection),
  account: entry.connection.account,
  zone: zoneShape(entry.connection, entry.zone),
})

const resolutionOf = (context: FakePlatformDnsContext, domain: FakePlatformDomain) => {
  const { state, now } = context
  const shape = {
    checkedAt: new Date(now()).toISOString(),
    cached: false,
    candidate: null,
    candidates: [],
    reason: null,
    connected: null,
    host: null,
    blocked: [],
  }
  const hold = state.dnsHolds[domain.id]
  const held = hold ? heldBy(state, domain) : null
  if (held) return { ...shape, kind: 'resolved', candidate: candidateShape(held) }
  const active = covering(state, domain.workspace, domain.domain, 'active')
  if (active.length === 1 && active[0]) {
    return { ...shape, kind: 'resolved', candidate: candidateShape(active[0]) }
  }
  if (active.length > 1) return { ...shape, kind: 'ambiguous', candidates: active.map(candidateShape) }
  const stale = covering(state, domain.workspace, domain.domain, 'needs-reauth')
  if (stale.length > 0) {
    return {
      ...shape,
      kind: 'unusable',
      blocked: stale.map((entry) => ({
        connectionId: entry.connection.id,
        subject: entry.connection.subject,
        status: entry.connection.status,
        accounts: accountsOf(entry.connection),
        obstacle: 'needs-reauth',
        detail: 'Cloudflare no longer accepts this connection. Link the account again.',
      })),
    }
  }
  const mine = state.dnsConnections.filter(
    (connection) => connection.workspace === domain.workspace && connection.status === 'active',
  )
  return {
    ...shape,
    kind: 'none',
    reason: mine.length === 0 ? 'no-links' : 'not-held',
    connected: mine.length,
    host: domain.domain,
  }
}

const domainDnsOf = (context: FakePlatformDnsContext, domain: FakePlatformDomain) => {
  const hold = context.state.dnsHolds[domain.id] ?? null
  const held = hold ? heldBy(context.state, domain) : null
  return {
    object: 'domain_dns',
    domainId: domain.id,
    domain: domain.domain,
    managing: Boolean(held),
    connectionId: held?.connection.id ?? null,
    connection: held
      ? {
          id: held.connection.id,
          status: held.connection.status,
          subject: held.connection.subject,
          accounts: accountsOf(held.connection),
        }
      : null,
    zoneId: held?.zone.id ?? null,
    zoneName: held?.zone.name ?? null,
    zoneHolder: held?.connection.account.name ?? null,
    state: hold?.state ?? 'unmanaged',
    steps: [],
    leftovers: context.state.dnsLeft[domain.id] ?? [],
    probe: null,
    error: hold?.error ?? null,
    syncedAt: hold?.syncedAt ?? null,
    zone: resolutionOf(context, domain),
  }
}

const ourRecords = (state: FakePlatformState, connection: FakePlatformDnsConnection, domainId?: string) =>
  connection.zones.flatMap((zone) =>
    zone.records.filter((row) => row.ours !== null && (!domainId || row.ours === domainId)),
  )

const connectionShape = (
  context: FakePlatformDnsContext,
  connection: FakePlatformDnsConnection,
  domains: FakePlatformDomain[],
) => {
  const attached = domains.filter((domain) => context.state.dnsHolds[domain.id]?.connectionId === connection.id)
  return {
    object: 'dns_connection',
    id: connection.id,
    provider: connection.provider,
    subject: connection.subject,
    accounts: accountsOf(connection),
    status: connection.status,
    lastVerifiedAt: new Date(context.now()).toISOString(),
    lastError: connection.status === 'active' ? null : 'Cloudflare no longer accepts this connection.',
    createdAt: connection.createdAt,
    domains: attached.map((domain) => {
      const hold = context.state.dnsHolds[domain.id]
      const zone = connection.zones.find((entry) => entry.id === hold?.zoneId)
      return {
        domainId: domain.id,
        domain: domain.domain,
        zoneId: zone?.id ?? null,
        zoneName: zone?.name ?? null,
        state: hold?.state ?? null,
        records: ourRecords(context.state, connection, domain.id).length,
        keepsMail: false,
        busy: false,
      }
    }),
    records: ourRecords(context.state, connection).length,
    removable: connection.status === 'revoked' && attached.length === 0,
  }
}

const merged = (content: string): string =>
  content.includes(FAKE_PLATFORM_DNS_INCLUDE)
    ? content
    : FAKE_PLATFORM_DNS_ALL_TERM.test(content)
      ? content.replace(FAKE_PLATFORM_DNS_ALL_TERM, ` ${FAKE_PLATFORM_DNS_INCLUDE}$&`)
      : `${content} ${FAKE_PLATFORM_DNS_INCLUDE}`

const synced = (context: FakePlatformDnsContext, domain: FakePlatformDomain) => {
  const { state, next, now } = context
  const resolution = resolutionOf(context, domain)
  const held = heldBy(state, domain)
  if (!held || resolution.kind !== 'resolved') {
    return json({
      object: 'domain_dns_sync',
      outcome: 'refused',
      message: `None of the Cloudflare accounts you have connected holds a zone for ${domain.domain}, so nothing was written.`,
      attached: false,
      provision: null,
      dns: null,
      zone: resolution,
    })
  }
  const attached = !state.dnsHolds[domain.id]
  const at = new Date(now()).toISOString()
  const base = {
    connectionId: held.connection.id,
    zoneId: held.zone.id,
    proven: true,
    ownership: 'proven',
    steps: [],
    retired: [],
    leftovers: state.dnsLeft[domain.id] ?? [],
    probe: null,
    failures: [],
  }
  if (!held.zone.active) {
    const detail = `The ${held.zone.name} zone is not answering for this domain yet, so nothing was written. Finish moving the name servers over in your DNS provider, then sync this domain again.`
    state.dnsHolds[domain.id] = { connectionId: held.connection.id, zoneId: held.zone.id, state: 'blocked', syncedAt: at, error: detail }
    return json({
      object: 'domain_dns_sync',
      outcome: 'synced',
      message: null,
      attached,
      provision: {
        ...base,
        outcome: 'zone-unusable',
        state: 'blocked',
        written: [],
        adopted: 0,
        conflicts: [{ kind: 'zone-not-active', purpose: null, name: domain.domain, existing: 'pending', detail }],
        error: detail,
      },
      dns: domainDnsOf(context, domain),
      zone: resolution,
    })
  }
  const written: Record<string, unknown>[] = []
  const conflicts: Record<string, unknown>[] = []
  let adopted = 0
  for (const record of context.detailOf(domain).records.filter((entry) => entry.status !== null)) {
    const rows = rowsAt(held.zone, record)
    const same = rows.find((row) => sameValue(row, record))
    if (same) {
      adopted += 1
      continue
    }
    const locked = rows.find((row) => row.locked)
    if (locked) {
      conflicts.push({
        kind: 'name-taken',
        purpose: record.purpose,
        name: plain(record.name),
        existing: locked.content,
        detail: `${plain(record.name)} holds a ${record.type} record your DNS provider has locked, so it cannot be changed from here and nothing was written. Unlock or remove it in your DNS provider, then sync this domain again.`,
      })
      continue
    }
    const spf = rows.find((row) => FAKE_PLATFORM_DNS_SPF.test(row.content))
    if (record.type === 'TXT' && FAKE_PLATFORM_DNS_SPF.test(record.value) && spf) {
      spf.content = merged(spf.content)
      written.push({ purpose: record.purpose, name: plain(record.name), type: record.type, mode: 'merged' })
      continue
    }
    const routed = rows.find((row) => record.type === 'MX' && FAKE_PLATFORM_DNS_ROUTING_HOST.test(row.content))
    if (routed) {
      conflicts.push({
        kind: 'email-routing-locked',
        purpose: record.purpose,
        name: plain(record.name),
        existing: routed.content,
        detail: `Cloudflare Email Routing owns the MX records for ${plain(record.name)}, so they cannot be replaced from here. Turn Email Routing off for this zone in the Cloudflare dashboard, then sync this domain again.`,
      })
      continue
    }
    const [first, ...rest] = rows
    if (first) {
      first.previous = first.content
      first.content = record.value
      first.priority = record.priority
      first.ours = domain.id
      held.zone.records = held.zone.records.filter((row) => !rest.includes(row))
    } else {
      held.zone.records.push({
        id: next('dnsr'),
        name: plain(record.name),
        type: record.type,
        content: record.value,
        priority: record.priority,
        locked: false,
        ours: domain.id,
        previous: null,
      })
    }
    written.push({ purpose: record.purpose, name: plain(record.name), type: record.type, mode: 'created' })
  }
  const settled = conflicts.length === 0 ? 'ready' : 'conflict'
  state.dnsHolds[domain.id] = {
    connectionId: held.connection.id,
    zoneId: held.zone.id,
    state: settled,
    syncedAt: at,
    error: null,
  }
  fakeDnsChecked(state, domain, context.detailOf(domain))
  return json({
    object: 'domain_dns_sync',
    outcome: 'synced',
    message: null,
    attached,
    provision: { ...base, outcome: 'applied', state: settled, written, adopted, conflicts, error: null },
    dns: domainDnsOf(context, domain),
    zone: resolutionOf(context, domain),
  })
}

const detached = (context: FakePlatformDnsContext, connection: FakePlatformDnsConnection) => {
  const { state } = context
  let removed = 0
  let rewritten = 0
  for (const zone of connection.zones) {
    for (const row of zone.records.filter((entry) => entry.ours !== null)) {
      if (row.previous !== null) {
        row.content = row.previous
        row.previous = null
        row.ours = null
        rewritten += 1
      } else {
        zone.records = zone.records.filter((entry) => entry !== row)
        removed += 1
      }
    }
  }
  const domains = Object.keys(state.dnsHolds).filter(
    (domainId) => state.dnsHolds[domainId]?.connectionId === connection.id,
  )
  for (const domainId of domains) delete state.dnsHolds[domainId]
  return { domains: domains.length, detached: domains.length, removed, rewritten, pending: 0, left: [] }
}

export const fakeDnsAllow = (state: FakePlatformState, code: string): string => {
  const started = state.dnsStarted.at(-1)
  if (!started?.returnUrl) throw new Error('no connection was started with a return address')
  state.dnsClaims.push({ code, workspace: started.workspace })
  const back = new URL(started.returnUrl)
  back.searchParams.set(DASHBOARD_DNS_RETURN_PARAMS.RESULT, DASHBOARD_DNS_RETURN_RESULTS.CONNECTED)
  back.searchParams.set(DASHBOARD_DNS_RETURN_PARAMS.CLAIM, code)
  return back.toString()
}

export const fakeDnsAnswer = (context: FakePlatformDnsContext): Response | null => {
  const { state, workspace, route, id, now, next } = context
  const domain = state.domains.find((held) => held.id === id && held.workspace === workspace)
  const mine = state.domains.filter((held) => held.workspace === workspace)
  if (route === 'GET dns-connections all') {
    return json({
      object: 'list',
      configured: state.dnsConfigured,
      data: state.dnsConfigured
        ? state.dnsConnections
            .filter((connection) => connection.workspace === workspace)
            .map((connection) => connectionShape(context, connection, mine))
        : [],
    })
  }
  if (route === 'POST dns-connections all') {
    if (!state.dnsConfigured) {
      return refusal(503, 'dns_unavailable', 'Syncing DNS with Cloudflare is not switched on for this server yet.')
    }
    const returnUrl = typeof context.call.body.returnUrl === 'string' ? context.call.body.returnUrl : null
    if (returnUrl !== null && !state.dnsReturnOrigins.includes(new URL(returnUrl).origin)) {
      return refusal(422, 'return_origin_not_allowed', 'That return address is not on the list of this workspace.')
    }
    state.dnsStarts += 1
    state.dnsStarted.push({ workspace, returnUrl })
    return json({
      object: 'dns_connection_start',
      url: `${FAKE_PLATFORM_DNS_START_URL}?response_type=code&client_id=platform&state=${next('state')}`,
    })
  }
  if (route === 'GET dns-connections one' && id === 'return-origins') {
    return json({ object: 'dns_return_origins', origins: state.dnsReturnOrigins })
  }
  if (route === 'PUT dns-connections one' && id === 'return-origins') {
    const origins = context.call.body.origins
    state.dnsReturnOrigins = Array.isArray(origins) ? origins.map(String) : []
    return json({ object: 'dns_return_origins', origins: state.dnsReturnOrigins })
  }
  if (route === 'POST dns-connections one' && id === 'claim') {
    const held = state.dnsClaims.find((claim) => claim.code === context.call.body.code)
    if (!held) return refusal(404, 'dns_claim_not_found', 'That claim code is not known, or it was used already.')
    state.dnsClaims = state.dnsClaims.filter((claim) => claim !== held)
    if (held.workspace !== workspace) {
      return refusal(403, 'dns_claim_elsewhere', 'That connection was started by another workspace, so it was revoked.')
    }
    const connection: FakePlatformDnsConnection = {
      id: next('dnsl'),
      workspace,
      provider: 'cloudflare',
      subject: 'ada@example.com',
      account: { id: 'acct_claimed', name: 'Example Inc' },
      status: 'active',
      zones: [],
      createdAt: new Date(now()).toISOString(),
    }
    state.dnsConnections.push(connection)
    return json({ ...connectionShape(context, connection, mine), relinked: false })
  }
  if (route === 'DELETE dns-connections one') {
    const connection = state.dnsConnections.find((held) => held.id === id && held.workspace === workspace)
    if (!connection) return refusal(404, 'not_found', 'That Cloudflare connection is not here.')
    const shape = connectionShape(context, connection, mine)
    if (connection.status === 'revoked') {
      state.dnsConnections = state.dnsConnections.filter((held) => held !== connection)
      return json({ ...shape, removed: true, confirmed: null, detached: null })
    }
    const tally = detached(context, connection)
    connection.status = 'revoked'
    return json({ ...shape, status: 'revoked', removed: false, confirmed: true, detached: tally })
  }
  if (route === 'GET domains one dns') {
    return domain ? json(domainDnsOf(context, domain)) : refusal(404, 'not_found', 'There is no such thing here.')
  }
  if (route === 'PUT domains one dns') {
    if (!domain) return refusal(404, 'not_found', 'There is no such thing here.')
    const connectionId = String(context.call.body.connectionId ?? '')
    const zoneId = String(context.call.body.zoneId ?? '')
    const connection = state.dnsConnections.find(
      (held) => held.id === connectionId && held.workspace === workspace,
    )
    const zone = connection?.zones.find((held) => held.id === zoneId)
    if (!connection || !zone) return refusal(404, 'not_found', 'That Cloudflare connection is not here.')
    if (!holds(zone, domain.domain)) {
      return refusal(422, 'invalid_parameter', `${domain.domain} is not inside the ${zone.name} zone.`)
    }
    state.dnsHolds[domain.id] = {
      connectionId,
      zoneId,
      state: 'awaiting-sync',
      syncedAt: state.dnsHolds[domain.id]?.syncedAt ?? null,
      error: null,
    }
    return json(domainDnsOf(context, domain))
  }
  if (route === 'POST domains one dns sync') {
    if (!domain) return refusal(404, 'not_found', 'There is no such thing here.')
    return synced({ ...context, now }, domain)
  }
  return null
}
