import { DASHBOARD_SERVER_SENDINGS } from '#api/constants/dashboard-host'
import {
  DASHBOARD_PLATFORM_APEX,
  DASHBOARD_PLATFORM_CONFLICT_STATUS,
  DASHBOARD_PLATFORM_DOMAIN_HINT,
  DASHBOARD_PLATFORM_MISSING_STATUS,
  DASHBOARD_PLATFORM_RECORD_FOUND,
  DASHBOARD_PLATFORM_RECORD_TTL,
  DASHBOARD_PLATFORM_ROUTE_ACTION,
  DASHBOARD_PLATFORM_ROUTE_PATTERN,
  DASHBOARD_PLATFORM_ROUTE_TAKEN,
  DASHBOARD_PLATFORM_SENDING_STATUSES,
} from '#api/constants/dashboard-platform'
import {
  DASHBOARD_DOMAIN_RECORD_TYPES,
  DASHBOARD_DOMAIN_STATUSES,
  DASHBOARD_REFUSALS,
} from '#api/constants/dashboard-sets'
import { valuesOf } from '#api/constants/sets'
import { domainWayOf } from '#api/lib/dashboard/domains-held'
import { refused, refusedBecause } from '#api/lib/dashboard/errors'
import { platformFailureOf, platformUnreachable } from '#api/lib/dashboard/platform'
import type {
  DashboardDomainLinked,
  DashboardAccountDomainPort,
  DashboardDomainRecordRow,
  DashboardDomainRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardPlatform } from '#api/types/interfaces/dashboard-platform'
import type { DashboardPlatformClient } from '#api/types/types/dashboard-platform'
import type { DashboardDomainRecordType } from '#api/types/types/dashboard-sets'
import type { DomainDetailResource } from '@repo/sdk'

export const platformRecordTypeOf = (type: string): DashboardDomainRecordType | null =>
  valuesOf(DASHBOARD_DOMAIN_RECORD_TYPES).find((known) => known === type.toUpperCase()) ?? null

export const platformRecordHostOf = (name: string, domain: string): string => {
  const plain = name.trim().toLowerCase()
  if (plain === domain) return DASHBOARD_PLATFORM_APEX
  return plain.endsWith(`.${domain}`) ? plain.slice(0, -domain.length - 1) : plain
}

const recordsOf = (detail: DomainDetailResource): DashboardDomainRecordRow[] =>
  detail.records.flatMap((record, index) => {
    const type = platformRecordTypeOf(record.type)
    if (!type) return []
    return [
      {
        id: `${type.toLowerCase()}-${index}`,
        type,
        host: platformRecordHostOf(record.name, detail.domain),
        value: record.value,
        priority: record.priority,
        ttl: DASHBOARD_PLATFORM_RECORD_TTL,
        status:
          record.status === DASHBOARD_PLATFORM_RECORD_FOUND
            ? DASHBOARD_DOMAIN_STATUSES.VERIFIED
            : DASHBOARD_DOMAIN_STATUSES.PENDING,
      },
    ]
  })

const linkedOf = (detail: DomainDetailResource, routeId: string | null): DashboardDomainLinked => ({
  platformDomainId: detail.id,
  platformRouteId: routeId,
  status:
    DASHBOARD_PLATFORM_SENDING_STATUSES[detail.sending.status] ?? DASHBOARD_DOMAIN_STATUSES.PENDING,
  records: recordsOf(detail),
  detail: detail.sending.error ?? detail.sending.note ?? '',
})

const refusalOf = (error: unknown) =>
  platformUnreachable(platformFailureOf(error))
    ? refused(DASHBOARD_REFUSALS.PLATFORM_UNREACHABLE)
    : refusedBecause(DASHBOARD_REFUSALS.DOMAIN_REFUSED, DASHBOARD_PLATFORM_DOMAIN_HINT)

const heldIdOf = async (
  api: DashboardPlatformClient,
  name: string,
  apiKey: string,
): Promise<string | null> => {
  const listed = await api.domains.listAll({ q: name, apiKey })
  return listed.find((domain) => domain.domain.toLowerCase() === name)?.id ?? null
}

const heldDomain = async (
  api: DashboardPlatformClient,
  name: string,
  apiKey: string,
): Promise<DomainDetailResource | null> => {
  const id = await heldIdOf(api, name, apiKey)
  return id ? api.domains.get(id, { apiKey }) : null
}

const createdDomain = async (
  api: DashboardPlatformClient,
  name: string,
  apiKey: string,
): Promise<DomainDetailResource> => {
  try {
    return await api.domains.create({ domain: name }, { apiKey })
  } catch (error) {
    if (platformFailureOf(error).status !== DASHBOARD_PLATFORM_CONFLICT_STATUS) throw error
    const held = await heldDomain(api, name, apiKey)
    if (!held) throw error
    return held
  }
}

const routedTo = async (
  api: DashboardPlatformClient,
  platformDomainId: string,
  webhookId: string,
  apiKey: string,
): Promise<string> => {
  const wanted = { action: DASHBOARD_PLATFORM_ROUTE_ACTION, webhookId, enabled: true }
  try {
    const created = await api.domains.createRoute(
      platformDomainId,
      { pattern: DASHBOARD_PLATFORM_ROUTE_PATTERN, ...wanted },
      { apiKey },
    )
    return created.id
  } catch (error) {
    if (platformFailureOf(error).code !== DASHBOARD_PLATFORM_ROUTE_TAKEN) throw error
    const routes = await api.domains.listAllRoutes(platformDomainId, { apiKey })
    const taken = routes.find((route) => route.pattern === DASHBOARD_PLATFORM_ROUTE_PATTERN)
    if (!taken) throw error
    const ours =
      taken.action === DASHBOARD_PLATFORM_ROUTE_ACTION &&
      taken.webhookId === webhookId &&
      taken.enabled
    if (ours) return taken.id
    return (await api.domains.updateRoute(platformDomainId, taken.id, wanted, { apiKey })).id
  }
}

export const platformDomains = (platform: DashboardPlatform): DashboardAccountDomainPort => {
  const routeOf = async (
    api: DashboardPlatformClient,
    domain: DashboardDomainRow,
    platformDomainId: string,
    apiKey: string,
  ): Promise<string | null> => {
    if (domain.platformRouteId) return domain.platformRouteId
    const hook = await platform.hookOf(domain.workspaceId)
    if (!hook) return null
    try {
      return await routedTo(api, platformDomainId, hook.id, apiKey)
    } catch {
      return null
    }
  }

  return {
    account: DASHBOARD_SERVER_SENDINGS.PLATFORM,
    resumes: true,
    knows: async (domain) => domainWayOf(domain) === DASHBOARD_SERVER_SENDINGS.PLATFORM,
    held: async (domain) => {
      const apiKey = await platform.keyFor(domain.workspaceId)
      const api = await platform.client()
      try {
        return (await heldIdOf(api, domain.name, apiKey)) !== null
      } catch (error) {
        throw refusalOf(error)
      }
    },
    add: async (domain) => {
      const apiKey = await platform.keyFor(domain.workspaceId)
      const api = await platform.client()
      try {
        const detail = await createdDomain(api, domain.name, apiKey)
        return linkedOf(detail, await routeOf(api, domain, detail.id, apiKey))
      } catch (error) {
        throw refusalOf(error)
      }
    },
    check: async (domain) => {
      const apiKey = await platform.keyFor(domain.workspaceId)
      const api = await platform.client()
      try {
        const detail = domain.platformDomainId
          ? await api.domains.verify(domain.platformDomainId, { apiKey })
          : await createdDomain(api, domain.name, apiKey)
        return linkedOf(detail, await routeOf(api, domain, detail.id, apiKey))
      } catch (error) {
        throw refusalOf(error)
      }
    },
    remove: async (domain) => {
      const { platformDomainId } = domain
      if (!platformDomainId || domainWayOf(domain) !== DASHBOARD_SERVER_SENDINGS.PLATFORM) return
      const apiKey = await platform.keyFor(domain.workspaceId)
      const api = await platform.client()
      try {
        await api.domains.delete(platformDomainId, { apiKey, confirm: domain.name })
      } catch (error) {
        if (platformFailureOf(error).status === DASHBOARD_PLATFORM_MISSING_STATUS) return
        throw refusalOf(error)
      }
    },
  }
}
