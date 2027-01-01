import {
  DASHBOARD_PLATFORM_FORBIDDEN_STATUS,
  DASHBOARD_PLATFORM_LOG_SCOPE,
  DASHBOARD_PLATFORM_MISSING_SCOPE,
  DASHBOARD_PLATFORM_PROVISION_RETRY_MS,
  DASHBOARD_PLATFORM_STATISTICS_SCOPE,
} from '#api/constants/dashboard-platform'
import { DASHBOARD_REFUSALS, DASHBOARD_SUPPRESSION_REASONS } from '#api/constants/dashboard-sets'
import {
  DASHBOARD_STATISTICS_OFFSET_MINUTES,
  DASHBOARD_STATISTICS_STREAM_KINDS,
  DASHBOARD_STATISTICS_TAGS_ONE_AT_A_TIME,
} from '#api/constants/dashboard-statistics'
import { valuesOf } from '#api/constants/sets'
import { refused, refusedBecause } from '#api/lib/dashboard/errors'
import { platformFailureOf, platformUnreachable } from '#api/lib/dashboard/platform'
import { createLog } from '#api/lib/log'
import type {
  DashboardPlatform,
  DashboardPlatformFailure,
} from '#api/types/interfaces/dashboard-platform'
import type {
  DashboardStatisticsKindCount,
  DashboardStatisticsPort,
  DashboardStatisticsQuery,
  DashboardStatisticsReading,
  DashboardStatisticsSuppressed,
} from '#api/types/interfaces/dashboard-statistics'
import type { DashboardPlatformClient } from '#api/types/types/dashboard-platform'
import type { SendingAnalyticsResource } from '@repo/sdk'

const log = createLog(DASHBOARD_PLATFORM_LOG_SCOPE)

const refusedGrants = new WeakMap<DashboardPlatform, Map<string, number>>()

const kindsOf = (resource: SendingAnalyticsResource): DashboardStatisticsKindCount[] => {
  const counted = new Map<DashboardStatisticsKindCount['kind'], number>()
  for (const row of resource.streams) {
    const kind = DASHBOARD_STATISTICS_STREAM_KINDS[row.label]
    if (kind) counted.set(kind, (counted.get(kind) ?? 0) + row.count)
  }
  return [...counted.entries()]
    .map(([kind, sent]) => ({ kind, sent }))
    .sort((left, right) => right.sent - left.sent)
}

const suppressedOf = (resource: SendingAnalyticsResource): DashboardStatisticsSuppressed[] => {
  const counted = new Map<DashboardStatisticsSuppressed['reason'], number>()
  for (const row of resource.suppressed) {
    const reason =
      valuesOf(DASHBOARD_SUPPRESSION_REASONS).find((known) => known === row.label) ??
      DASHBOARD_SUPPRESSION_REASONS.MANUAL
    counted.set(reason, (counted.get(reason) ?? 0) + row.count)
  }
  return [...counted.entries()]
    .map(([reason, addresses]) => ({ reason, addresses }))
    .sort((left, right) => right.addresses - left.addresses)
}

const ours = (resource: SendingAnalyticsResource): DashboardStatisticsReading => ({
  timezone: resource.timeZone ?? null,
  totals: {
    sent: resource.totals.sends,
    recipients: resource.totals.recipients,
    delivered: resource.totals.delivered,
    bounced: resource.totals.bounced,
    complained: resource.totals.complained,
    failed: resource.totals.failed,
    uncertain: resource.totals.uncertain,
    pending: resource.totals.pending,
  },
  buckets: resource.days.map((day) => ({
    key: day.day,
    sent: day.sent,
    delivered: day.delivered,
    bounced: day.bounced,
    complained: day.complained,
    failed: day.failed,
  })),
  kinds: kindsOf(resource),
  senders: resource.senders.map((row) => ({ address: row.label, sent: row.count })),
  suppressed: suppressedOf(resource),
})

const scopeMissing = (failure: DashboardPlatformFailure): boolean =>
  failure.status === DASHBOARD_PLATFORM_FORBIDDEN_STATUS &&
  failure.code === DASHBOARD_PLATFORM_MISSING_SCOPE

export const platformStatistics = (platform: DashboardPlatform): DashboardStatisticsPort => {
  const refusals = refusedGrants.get(platform) ?? new Map<string, number>()
  refusedGrants.set(platform, refusals)

  const measured = async (
    api: DashboardPlatformClient,
    apiKey: string,
    query: DashboardStatisticsQuery,
  ): Promise<SendingAnalyticsResource> => {
    const [first, ...more] = query.tags ?? []
    return api.analytics.sending({
      apiKey,
      since: new Date(query.since),
      until: new Date(query.until),
      grain: query.grain,
      offsetMinutes: DASHBOARD_STATISTICS_OFFSET_MINUTES,
      ...(query.sender ? { address: query.sender } : {}),
      ...(query.recipient ? { recipient: query.recipient } : {}),
      ...(first ? { tag: first } : {}),
      ...(more.length > 0 ? { tags: more } : {}),
      ...(query.timezone ? { timeZone: query.timezone } : {}),
    })
  }

  const granted = async (
    api: DashboardPlatformClient,
    workspaceId: string,
    apiKey: string,
  ): Promise<boolean> => {
    const refusedAt = refusals.get(workspaceId)
    if (refusedAt !== undefined && Date.now() - refusedAt < DASHBOARD_PLATFORM_PROVISION_RETRY_MS) {
      return false
    }
    const remoteId = (await platform.linkOf(workspaceId))?.platformWorkspaceId
    try {
      const self = await api.me.get({ apiKey })
      if (!remoteId || !self.id) return false
      const scopes = [...new Set([...self.scopes, DASHBOARD_PLATFORM_STATISTICS_SCOPE])]
      await api.keys.update(self.id, { scopes }, { workspaceId: remoteId })
      refusals.delete(workspaceId)
      return true
    } catch (error) {
      const failure = platformFailureOf(error)
      if (platformUnreachable(failure)) throw error
      refusals.set(workspaceId, Date.now())
      log.warn('platform_statistics_scope_refused', { workspaceId, refusal: failure.code })
      return false
    }
  }

  const answered = async (
    api: DashboardPlatformClient,
    workspaceId: string,
    apiKey: string,
    query: DashboardStatisticsQuery,
  ): Promise<SendingAnalyticsResource> => {
    try {
      try {
        return await measured(api, apiKey, query)
      } catch (error) {
        if (!scopeMissing(platformFailureOf(error))) throw error
        if (!(await granted(api, workspaceId, apiKey))) throw error
        return await measured(api, apiKey, query)
      }
    } catch (error) {
      const failure = platformFailureOf(error)
      if (platformUnreachable(failure)) throw refused(DASHBOARD_REFUSALS.PLATFORM_UNREACHABLE)
      throw refusedBecause(DASHBOARD_REFUSALS.STATISTICS_REFUSED, failure.message)
    }
  }

  return {
    countsHere: false,
    read: async (workspaceId, query) => {
      const apiKey = await platform.keyFor(workspaceId)
      const api = await platform.client()
      const resource = await answered(api, workspaceId, apiKey, query)
      if ((query.tags?.length ?? 0) > 1 && resource.timeZone === undefined) {
        throw refusedBecause(
          DASHBOARD_REFUSALS.STATISTICS_REFUSED,
          DASHBOARD_STATISTICS_TAGS_ONE_AT_A_TIME,
        )
      }
      return ours(resource)
    },
  }
}
