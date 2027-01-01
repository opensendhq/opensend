import { DASHBOARD_PAGE_SIZE_MAX } from '#api/constants/dashboard'
import { DASHBOARD_PLATFORM_MISSING_STATUS } from '#api/constants/dashboard-platform'
import { DASHBOARD_REFUSALS, DASHBOARD_SUPPRESSION_REASONS } from '#api/constants/dashboard-sets'
import { valuesOf } from '#api/constants/sets'
import { refused, refusedBecause } from '#api/lib/dashboard/errors'
import { platformFailureOf, platformUnreachable } from '#api/lib/dashboard/platform'
import type {
  DashboardSuppression,
  DashboardSuppressionPort,
} from '#api/types/interfaces/dashboard'
import type { DashboardPlatform } from '#api/types/interfaces/dashboard-platform'
import type { DashboardPlatformClient } from '#api/types/types/dashboard-platform'
import type { SuppressionResource } from '@repo/sdk'

const ours = (suppression: SuppressionResource): DashboardSuppression => ({
  id: suppression.id,
  email: suppression.email,
  reason:
    valuesOf(DASHBOARD_SUPPRESSION_REASONS).find((reason) => reason === suppression.reason) ??
    DASHBOARD_SUPPRESSION_REASONS.MANUAL,
  detail: suppression.detail,
  removable: suppression.removable,
  createdAt: Date.parse(suppression.createdAt) || 0,
})

export const platformSuppressions = (platform: DashboardPlatform): DashboardSuppressionPort => {
  const asked = async <Answer>(
    workspaceId: string,
    ask: (api: DashboardPlatformClient, apiKey: string | undefined) => Promise<Answer>,
  ): Promise<Answer> => {
    const apiKey = await platform.keyFor(workspaceId)
    const api = await platform.client()
    try {
      return await ask(api, apiKey)
    } catch (error) {
      const failure = platformFailureOf(error)
      if (platformUnreachable(failure)) throw refused(DASHBOARD_REFUSALS.PLATFORM_UNREACHABLE)
      if (failure.status === DASHBOARD_PLATFORM_MISSING_STATUS) {
        throw refused(DASHBOARD_REFUSALS.SUPPRESSION_MISSING)
      }
      throw refusedBecause(DASHBOARD_REFUSALS.SUPPRESSION_REFUSED, failure.message)
    }
  }

  return {
    tellsAdded: true,
    pageMost: DASHBOARD_PAGE_SIZE_MAX,
    list: (workspaceId, query) =>
      asked(workspaceId, async (api, apiKey) => {
        const page = await api.suppressions.list({
          apiKey,
          limit: query.limit,
          ...(query.cursor ? { cursor: query.cursor } : {}),
          ...(query.q ? { q: query.q } : {}),
          ...(query.reason ? { reason: query.reason } : {}),
        })
        return { items: page.items.map(ours), hasMore: page.hasMore, next: page.nextCursor }
      }),
    add: (workspaceId, email) =>
      asked(workspaceId, async (api, apiKey) => ours(await api.suppressions.add({ email }, { apiKey }))),
    get: (workspaceId, id) =>
      asked(workspaceId, async (api, apiKey) => ours(await api.suppressions.get(id, { apiKey }))),
    remove: (workspaceId, id) =>
      asked(workspaceId, async (api, apiKey) => {
        await api.suppressions.remove(id, { apiKey })
      }),
  }
}
