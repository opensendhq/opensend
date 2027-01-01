import {
  DASHBOARD_PLATFORM_LINK_ID,
  DASHBOARD_PLATFORM_LOCAL_REFUSALS,
  DASHBOARD_PLATFORM_PROVISION_RETRY_MS,
  DASHBOARD_PLATFORM_UNREACHABLE,
  DASHBOARD_SERVICE_TURNS_WAITING,
} from '#api/constants/dashboard-platform'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_PLATFORM_LINK_STATES,
  DASHBOARD_REFUSALS,
} from '#api/constants/dashboard-sets'
import { refused, refusedBecause } from '#api/lib/dashboard/errors'
import { isLately } from '#api/lib/dashboard/lately'
import { oneByOne } from '#api/lib/dashboard/turnstile'
import type { DashboardPlatformLinkRow } from '#api/types/interfaces/dashboard'
import type {
  DashboardServiceLinkOptions,
  DashboardServiceLinks,
} from '#api/types/interfaces/dashboard-service-link'

const localRefusalOf = (error: unknown): string | null =>
  error instanceof Error && DASHBOARD_PLATFORM_LOCAL_REFUSALS.includes(error.message)
    ? error.message
    : null

export const serviceLinks = ({
  store,
  now,
  mark,
  prepared,
  complete,
  failureOf,
  reasonOf,
  refusedNoted,
}: DashboardServiceLinkOptions): DashboardServiceLinks => {
  const inTurn = oneByOne(DASHBOARD_SERVICE_TURNS_WAITING)
  const tried = new Set<string>()

  const linkOf = (workspaceId: string): Promise<DashboardPlatformLinkRow | null> =>
    store.get(DASHBOARD_COLLECTIONS.PLATFORM_LINKS, workspaceId, DASHBOARD_PLATFORM_LINK_ID)

  const startedLink = async (workspaceId: string): Promise<DashboardPlatformLinkRow> => {
    const found = await linkOf(workspaceId)
    if (found) return found
    const at = now()
    return store.put(DASHBOARD_COLLECTIONS.PLATFORM_LINKS, {
      id: DASHBOARD_PLATFORM_LINK_ID,
      workspaceId,
      createdAt: at,
      updatedAt: at,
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
    const next = { ...link, ...change, updatedAt: now() }
    return (await store.replace(DASHBOARD_COLLECTIONS.PLATFORM_LINKS, next)) ?? next
  }

  const failed = async (
    link: DashboardPlatformLinkRow,
    change: Partial<DashboardPlatformLinkRow>,
  ): Promise<DashboardPlatformLinkRow> => {
    const next = { ...link, ...change, updatedAt: now() }
    const { attempts, updatedAt } = link
    const saved = await store.replace(DASHBOARD_COLLECTIONS.PLATFORM_LINKS, next, {
      attempts,
      updatedAt,
    })
    return saved ?? (await linkOf(link.workspaceId)) ?? next
  }

  const ready = (link: DashboardPlatformLinkRow): boolean =>
    link.state === DASHBOARD_PLATFORM_LINK_STATES.READY && link.keyId === mark && complete(link)

  const provisioned = async (link: DashboardPlatformLinkRow): Promise<DashboardPlatformLinkRow> => {
    tried.add(link.workspaceId)
    try {
      const change = await prepared(link)
      return await kept(link, {
        ...change,
        keyId: mark,
        webhookId: null,
        hookEvents: null,
        state: DASHBOARD_PLATFORM_LINK_STATES.READY,
        refusal: null,
        attempts: link.attempts + 1,
      })
    } catch (error) {
      const local = localRefusalOf(error)
      const failure = failureOf(error)
      const refusal = local ?? failure.code
      refusedNoted(link, refusal)
      return failed(link, {
        state:
          local || !failure.unreachable
            ? DASHBOARD_PLATFORM_LINK_STATES.REFUSED
            : DASHBOARD_PLATFORM_LINK_STATES.PENDING,
        refusal,
        attempts: link.attempts + 1,
      })
    }
  }

  const due = ({ attempts, updatedAt, workspaceId }: DashboardPlatformLinkRow): boolean =>
    attempts === 0 ||
    !tried.has(workspaceId) ||
    !isLately(updatedAt, now(), DASHBOARD_PLATFORM_PROVISION_RETRY_MS)

  const settled = (link: DashboardPlatformLinkRow): boolean => ready(link) || !due(link)

  const setUp = (
    workspaceId: string,
    isDone: (link: DashboardPlatformLinkRow) => boolean,
  ): Promise<DashboardPlatformLinkRow> =>
    inTurn(workspaceId, async () => {
      const started = await startedLink(workspaceId)
      return isDone(started) ? started : provisioned(started)
    })

  const readyOrRefused = (link: DashboardPlatformLinkRow): DashboardPlatformLinkRow => {
    if (ready(link)) return link
    if (link.refusal === DASHBOARD_PLATFORM_UNREACHABLE) {
      throw refused(DASHBOARD_REFUSALS.PLATFORM_UNREACHABLE)
    }
    const remote =
      link.state === DASHBOARD_PLATFORM_LINK_STATES.REFUSED &&
      link.refusal !== null &&
      !DASHBOARD_PLATFORM_LOCAL_REFUSALS.includes(link.refusal)
    if (!remote || !link.refusal) throw refused(DASHBOARD_REFUSALS.PLATFORM_NOT_LINKED)
    throw refusedBecause(DASHBOARD_REFUSALS.PLATFORM_LINK_REFUSED, reasonOf(link.refusal))
  }

  return {
    linkOf,
    linked: async (workspaceId) => {
      const link = await linkOf(workspaceId)
      return readyOrRefused(link && settled(link) ? link : await setUp(workspaceId, settled))
    },
    renewed: async (workspaceId) => readyOrRefused(await setUp(workspaceId, () => false)),
    noted: async (workspaceId, refusal) => {
      const link = await linkOf(workspaceId)
      if (!link || link.refusal === refusal) return
      await store.amend(DASHBOARD_COLLECTIONS.PLATFORM_LINKS, workspaceId, link.id, {
        at: now(),
        set: { refusal },
      })
    },
    release: async (workspaceId) => {
      const link = await linkOf(workspaceId)
      if (link) await store.remove(DASHBOARD_COLLECTIONS.PLATFORM_LINKS, workspaceId, link.id)
    },
  }
}
