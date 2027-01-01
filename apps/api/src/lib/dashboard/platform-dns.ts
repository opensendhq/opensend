import {
  DASHBOARD_DNS_CLAIM_CODES,
  DASHBOARD_DNS_CONNECTION_STATUSES,
  DASHBOARD_DNS_DMARC_VALUE,
  DASHBOARD_DNS_HYPHENS,
  DASHBOARD_DNS_LOG_SCOPE,
  DASHBOARD_DNS_PLATFORM_STATES,
  DASHBOARD_DNS_PLATFORM_STATUSES,
  DASHBOARD_DNS_PLATFORM_WORDS,
  DASHBOARD_DNS_PLATFORM_ZONE_KINDS,
  DASHBOARD_DNS_PUBLISH_OUTCOMES,
  DASHBOARD_DNS_RETURNS_HERE,
  DASHBOARD_DNS_SERVER_ERROR,
  DASHBOARD_DNS_SPF_VALUE,
  DASHBOARD_DNS_TOKEN_JOIN,
  DASHBOARD_DNS_UNAVAILABLE_CODES,
  DASHBOARD_DNS_WRITABLE_ZONES,
  DASHBOARD_DNS_ZONE_KINDS,
  dashboardDnsReplaceDetail,
} from '#api/constants/dashboard-dns'
import {
  DASHBOARD_PLATFORM_FAILURE_MAX,
  DASHBOARD_PLATFORM_MISSING_STATUS,
} from '#api/constants/dashboard-platform'
import { DASHBOARD_OBJECTS, DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { DashboardError, notFound, refused, refusedBecause } from '#api/lib/dashboard/errors'
import { createLog } from '#api/lib/log'
import type { DashboardDomainRow } from '#api/types/interfaces/dashboard'
import type {
  DashboardDnsCandidate,
  DashboardDnsConflict,
  DashboardDnsConnection,
  DashboardDnsFailureRead,
  DashboardDnsLeft,
  DashboardDnsPort,
  DashboardDnsPublishing,
  DashboardDnsZoneReading,
} from '#api/types/interfaces/dashboard-dns'
import type { DashboardPlatform } from '#api/types/interfaces/dashboard-platform'
import type { DashboardPlatformClient } from '#api/types/types/dashboard-platform'
import type {
  DnsConnectionResource,
  DnsLeftRecord,
  DnsRecordConflict,
  DnsZoneCandidate,
  DomainDnsResource,
  DomainRecordResource,
} from '@repo/sdk'

const log = createLog(DASHBOARD_DNS_LOG_SCOPE)

const tokenOf = (value: string): string =>
  value.replace(DASHBOARD_DNS_HYPHENS, DASHBOARD_DNS_TOKEN_JOIN)

const failureOf = (error: unknown): DashboardDnsFailureRead => {
  const held = typeof error === 'object' && error !== null ? error : {}
  const status = 'status' in held && typeof held.status === 'number' ? held.status : null
  const code = 'code' in held && typeof held.code === 'string' ? held.code : ''
  const message = error instanceof Error ? error.message : String(error)
  return { status, code, message: message.slice(0, DASHBOARD_PLATFORM_FAILURE_MAX) }
}

const unavailable = (failure: DashboardDnsFailureRead): boolean =>
  failure.status === DASHBOARD_PLATFORM_MISSING_STATUS ||
  DASHBOARD_DNS_UNAVAILABLE_CODES.includes(failure.code)

const refusalOf = (failure: DashboardDnsFailureRead): DashboardError => {
  if (failure.status === null || failure.status === DASHBOARD_DNS_SERVER_ERROR) {
    return refused(DASHBOARD_REFUSALS.PLATFORM_UNREACHABLE)
  }
  if (unavailable(failure)) return refused(DASHBOARD_REFUSALS.DNS_OFF)
  return refusedBecause(DASHBOARD_REFUSALS.DNS_REFUSED, failure.message)
}

const rejected = (failure: DashboardDnsFailureRead): never => {
  throw refusalOf(failure)
}

const claimRejected = (failure: DashboardDnsFailureRead): never => {
  if (DASHBOARD_DNS_CLAIM_CODES.includes(failure.code)) {
    throw refusedBecause(DASHBOARD_REFUSALS.DNS_REFUSED, failure.message)
  }
  throw refusalOf(failure)
}

const nothingWhenUnavailable = (failure: DashboardDnsFailureRead): null => {
  if (unavailable(failure)) return null
  throw refusalOf(failure)
}

const connectionOf = (resource: DnsConnectionResource): DashboardDnsConnection => ({
  id: resource.id,
  provider: resource.provider,
  account: resource.subject,
  accounts: resource.accounts.map((account) => account.name ?? account.id),
  status:
    DASHBOARD_DNS_PLATFORM_STATUSES[resource.status] ?? DASHBOARD_DNS_CONNECTION_STATUSES.ERROR,
  domains: resource.domains.flatMap((domain) => (domain.domain ? [domain.domain] : [])),
  records: resource.records,
  error: resource.lastError,
  createdAt: Date.parse(resource.createdAt) || 0,
})

const candidateOf = (candidate: DnsZoneCandidate): DashboardDnsCandidate => ({
  connectionId: candidate.connectionId,
  account: candidate.account?.name ?? candidate.subject,
  zoneId: candidate.zone.id,
  zoneName: candidate.zone.name,
})

const zoneOf = (dns: DomainDnsResource): DashboardDnsZoneReading => {
  const zone = DASHBOARD_DNS_PLATFORM_ZONE_KINDS[dns.zone.kind] ?? DASHBOARD_DNS_ZONE_KINDS.UNUSABLE
  const resolved = dns.zone.candidate ? candidateOf(dns.zone.candidate) : null
  const candidates =
    zone === DASHBOARD_DNS_ZONE_KINDS.AMBIGUOUS
      ? dns.zone.candidates.map(candidateOf)
      : resolved
        ? [resolved]
        : []
  return {
    zone,
    zoneName: resolved?.zoneName ?? dns.zoneName,
    connectionId: resolved?.connectionId ?? dns.connectionId,
    account: resolved?.account ?? dns.zoneHolder,
    candidates,
    state: DASHBOARD_DNS_PLATFORM_STATES[dns.state] ?? null,
    publishedAt: dns.syncedAt ? Date.parse(dns.syncedAt) || null : null,
    error: dns.error,
  }
}

const leftOf = (record: DnsLeftRecord): DashboardDnsLeft => ({
  name: record.name,
  type: record.type,
  value: record.content,
  detail: record.detail,
})

const standsInTheWay = (record: DomainRecordResource): boolean =>
  record.status !== DASHBOARD_DNS_PLATFORM_WORDS.FOUND &&
  record.problem?.code === DASHBOARD_DNS_PLATFORM_WORDS.DIFFERENT_VALUE &&
  (record.found ?? []).length > 0 &&
  !DASHBOARD_DNS_SPF_VALUE.test(record.value) &&
  !DASHBOARD_DNS_DMARC_VALUE.test(record.value)

const inTheWayOf = (record: DomainRecordResource): DashboardDnsConflict => ({
  name: record.name,
  type: record.type,
  purpose: record.purpose ? tokenOf(record.purpose) : null,
  kind: tokenOf(DASHBOARD_DNS_PLATFORM_WORDS.DIFFERENT_VALUE),
  value: record.value,
  found: record.found ?? [],
  detail: dashboardDnsReplaceDetail(record.type, record.name, record.found ?? []),
  replaceable: true,
})

const conflictOf = (conflict: DnsRecordConflict): DashboardDnsConflict => ({
  name: conflict.name,
  type: null,
  purpose: conflict.purpose ? tokenOf(conflict.purpose) : null,
  kind: tokenOf(conflict.kind),
  value: null,
  found: conflict.existing ? [conflict.existing] : [],
  detail: conflict.detail,
  replaceable: false,
})

const forgotten = async (
  api: DashboardPlatformClient,
  apiKey: string,
  workspaceId: string,
  id: string,
): Promise<void> => {
  try {
    await api.dnsConnections.delete(id, { apiKey })
  } catch (error) {
    log.warn('dns_connection_kept', { workspaceId, id, error: failureOf(error).message })
  }
}

const platformIdOf = (domain: DashboardDomainRow): string => {
  if (!domain.platformDomainId) throw refused(DASHBOARD_REFUSALS.PLATFORM_NOT_LINKED)
  return domain.platformDomainId
}

const publishedOf = async (
  api: DashboardPlatformClient,
  apiKey: string,
  domain: DashboardDomainRow,
  replace: boolean,
  chosen: string | null,
): Promise<DashboardDnsPublishing> => {
  const id = platformIdOf(domain)
  const dns = await api.domains.getDns(id, { apiKey, refresh: true })
  const reading = zoneOf(dns)
  if (!reading.zone || !DASHBOARD_DNS_WRITABLE_ZONES.includes(reading.zone)) {
    throw refused(DASHBOARD_REFUSALS.DNS_NO_ZONE)
  }
  const picked = chosen
    ? (reading.candidates.find((candidate) => candidate.connectionId === chosen) ?? null)
    : null
  if (chosen && !picked) throw notFound(DASHBOARD_OBJECTS.DNS_CONNECTION, chosen)
  if (reading.zone === DASHBOARD_DNS_ZONE_KINDS.AMBIGUOUS && !picked) {
    throw refused(DASHBOARD_REFUSALS.DNS_ZONE_CHOICE)
  }
  if (picked && (dns.connectionId !== picked.connectionId || dns.zoneId !== picked.zoneId)) {
    await api.domains.setDnsZone(
      id,
      { connectionId: picked.connectionId, zoneId: picked.zoneId },
      { apiKey },
    )
  }
  const target = picked ?? reading.candidates[0] ?? null
  const zoneName = target?.zoneName ?? reading.zoneName
  const connectionId = target?.connectionId ?? reading.connectionId
  if (!replace) {
    const checked = await api.domains.verify(id, { apiKey })
    const inTheWay = checked.records.filter(standsInTheWay).map(inTheWayOf)
    if (inTheWay.length > 0) {
      return {
        outcome: DASHBOARD_DNS_PUBLISH_OUTCOMES.NEEDS_CHOICE,
        zoneName,
        connectionId,
        written: [],
        kept: 0,
        conflicts: inTheWay,
        failures: [],
        left: [],
      }
    }
  }
  const synced = await api.domains.syncDns(id, {}, { apiKey })
  const provision = synced.provision
  if (synced.outcome !== DASHBOARD_DNS_PLATFORM_WORDS.SYNCED || !provision) {
    throw refused(DASHBOARD_REFUSALS.DNS_NO_ZONE)
  }
  if (provision.outcome !== DASHBOARD_DNS_PLATFORM_WORDS.APPLIED) {
    throw refusedBecause(DASHBOARD_REFUSALS.DNS_REFUSED, provision.error ?? '')
  }
  return {
    outcome: DASHBOARD_DNS_PUBLISH_OUTCOMES.PUBLISHED,
    zoneName: synced.dns?.zoneName ?? zoneName,
    connectionId: provision.connectionId ?? connectionId,
    written: provision.written.map((written) => ({
      name: written.name,
      type: written.type,
      purpose: tokenOf(written.purpose),
      merged: written.mode === DASHBOARD_DNS_PLATFORM_WORDS.MERGED,
    })),
    kept: provision.adopted,
    conflicts: provision.conflicts.map(conflictOf),
    failures: provision.failures.map((failure) => ({
      name: failure.name,
      purpose: tokenOf(failure.purpose),
      error: failure.error,
    })),
    left: provision.leftovers.map(leftOf),
  }
}

const returnAllowed = async (api: DashboardPlatformClient, returnUrl: string): Promise<void> => {
  const origin = new URL(returnUrl).origin
  const held = await api.dnsConnections.getReturnOrigins()
  if (held.origins.includes(origin)) return
  await api.dnsConnections.setReturnOrigins([...held.origins, origin])
}

export const platformDns = (platform: DashboardPlatform): DashboardDnsPort => {
  const answeredBy =
    (pick: () => Promise<DashboardPlatformClient>) =>
    async <Answer>(
      workspaceId: string,
      ask: (api: DashboardPlatformClient, apiKey: string) => Promise<Answer>,
      fallback: (failure: DashboardDnsFailureRead) => Answer,
    ): Promise<Answer> => {
      const apiKey = await platform.keyFor(workspaceId)
      const api = await pick()
      try {
        return await ask(api, apiKey)
      } catch (error) {
        if (error instanceof DashboardError) throw error
        return fallback(failureOf(error))
      }
    }
  const answered = answeredBy(platform.client)
  const answeredWriting = answeredBy(platform.batchClient)

  return {
    writer: null,
    returnsHere: DASHBOARD_DNS_RETURNS_HERE,
    turnsReceivingOn: false,
    connections: (workspaceId) =>
      answered<DashboardDnsConnection[] | null>(
        workspaceId,
        async (api, apiKey) => {
          const listed = await api.dnsConnections.list({ apiKey })
          return listed.configured ? listed.data.map(connectionOf) : null
        },
        nothingWhenUnavailable,
      ),
    connect: (workspaceId, returnUrl) =>
      answered(
        workspaceId,
        async (api, apiKey) => {
          await returnAllowed(api, returnUrl)
          return (await api.dnsConnections.start({ apiKey, returnUrl })).url
        },
        rejected,
      ),
    claim: (workspaceId, code) =>
      answered(
        workspaceId,
        async (api, apiKey) => connectionOf(await api.dnsConnections.claim(code, { apiKey })),
        claimRejected,
      ),
    disconnect: (workspaceId, id) =>
      answeredWriting(
        workspaceId,
        async (api, apiKey) => {
          const removed = await api.dnsConnections.delete(id, { apiKey })
          if (!removed.removed) await forgotten(api, apiKey, workspaceId, id)
          return {
            removed: removed.detached?.removed ?? 0,
            restored: removed.detached?.rewritten ?? 0,
            left: (removed.detached?.left ?? []).map(leftOf),
          }
        },
        (failure) => {
          if (failure.status === DASHBOARD_PLATFORM_MISSING_STATUS) {
            throw notFound(DASHBOARD_OBJECTS.DNS_CONNECTION, id)
          }
          return rejected(failure)
        },
      ),
    zone: (domain) =>
      answered<DashboardDnsZoneReading | null>(
        domain.workspaceId,
        async (api, apiKey) => zoneOf(await api.domains.getDns(platformIdOf(domain), { apiKey })),
        nothingWhenUnavailable,
      ),
    publish: (domain, choice) =>
      answeredWriting(
        domain.workspaceId,
        (api, apiKey) => publishedOf(api, apiKey, domain, choice.replace, choice.connectionId),
        rejected,
      ),
  }
}
