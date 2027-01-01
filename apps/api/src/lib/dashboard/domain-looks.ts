import {
  DASHBOARD_DOMAIN_LOOK_AHEAD_MS,
  DASHBOARD_DOMAIN_LOOK_SETTLED_MS,
  DASHBOARD_DOMAIN_LOOKS,
  DASHBOARD_DOMAIN_LOOKS_AT_ONCE,
  DASHBOARD_DOMAIN_LOOKS_LOG_SCOPE,
} from '#api/constants/dashboard-domain-looks'
import { DASHBOARD_COLLECTIONS, DASHBOARD_DOMAIN_STATUSES } from '#api/constants/dashboard-sets'
import { domainLooked, domainRefusalsOf, domainRefused } from '#api/lib/dashboard/domains'
import { domainsHeld } from '#api/lib/dashboard/domains-held'
import { DashboardError } from '#api/lib/dashboard/errors'
import { isUnreached } from '#api/lib/dashboard/send-refusal'
import { createLog } from '#api/lib/log'
import type { DashboardDomainRow, DashboardStore } from '#api/types/interfaces/dashboard'
import type {
  DashboardDomainLooks,
  DashboardDomainLooksAsk,
  DashboardDomainLooksKept,
} from '#api/types/interfaces/dashboard-domain-looks'
import type { DashboardPlatformDeps } from '#api/types/interfaces/dashboard-platform'

const log = createLog(DASHBOARD_DOMAIN_LOOKS_LOG_SCOPE)

const isVerified = ({ status }: DashboardDomainRow): boolean =>
  status === DASHBOARD_DOMAIN_STATUSES.VERIFIED

const troubledSince = (row: DashboardDomainRow): number => {
  const { createdAt, events, status } = row
  const [refusal] = domainRefusalsOf(row)
  if (refusal) return refusal.at
  if (isVerified(row)) return events.at(-1)?.at ?? createdAt
  return events[events.findLastIndex((event) => event.status !== status) + 1]?.at ?? createdAt
}

const pauseOf = (row: DashboardDomainRow, now: number, waits: boolean): number => {
  const isRefused = domainRefusalsOf(row).length > 0
  if (isVerified(row) && !waits && !isRefused) return DASHBOARD_DOMAIN_LOOK_SETTLED_MS
  const lasts = now - troubledSince(row)
  const [, pause = DASHBOARD_DOMAIN_LOOK_SETTLED_MS] =
    DASHBOARD_DOMAIN_LOOKS.find(([age]) => lasts < age) ?? []
  return pause
}

const domainsDue = async (
  store: DashboardStore,
  { at, doubted }: DashboardDomainLooks,
  { now, from, isOurs, isWaiting }: DashboardDomainLooksAsk,
): Promise<DashboardDomainRow[]> => {
  const moment = now()
  const domains = (await domainsHeld(store)).filter(isOurs)
  const present = new Set(domains.map(({ id }) => id))
  for (const id of at.keys()) if (!present.has(id)) at.delete(id)
  const isDoubted = ({ name }: DashboardDomainRow): boolean => doubted.has(name)
  const past = (time: number): number =>
    time - moment > DASHBOARD_DOMAIN_LOOK_AHEAD_MS ? 0 : time
  const lastOf = ({ id, updatedAt }: DashboardDomainRow): number =>
    Math.max(past(updatedAt), past(at.get(id) ?? 0))
  return domains
    .filter(
      (row) =>
        isDoubted(row) ||
        lastOf(row) <= past(from) ||
        moment - lastOf(row) >= pauseOf(row, moment, isWaiting?.(row) ?? false),
    )
    .toSorted(
      (one, other) =>
        Number(isDoubted(other)) - Number(isDoubted(one)) || lastOf(one) - lastOf(other),
    )
    .slice(0, DASHBOARD_DOMAIN_LOOKS_AT_ONCE)
}

const refusalIn = (error: unknown): string =>
  error instanceof DashboardError && !isUnreached(error) ? String(error.params?.reason ?? '') : ''

export const domainsLooked = async (
  deps: DashboardPlatformDeps,
  looks: DashboardDomainLooks,
  ask: DashboardDomainLooksAsk,
): Promise<void> => {
  for (const { id, name, workspaceId } of await domainsDue(deps.store, looks, ask)) {
    const wasDoubted = looks.doubted.delete(name)
    const row = await deps.store.get(DASHBOARD_COLLECTIONS.DOMAINS, workspaceId, id)
    if (!row || !ask.isOurs(row)) continue
    looks.at.set(id, ask.now())
    try {
      await domainLooked(deps, row)
    } catch (error) {
      if (wasDoubted && isUnreached(error)) looks.doubted.add(name)
      log.warn('domain_look_failed', {
        domain: name,
        error: error instanceof Error ? error.message : String(error),
      })
      const refusal = refusalIn(error)
      if (refusal) await domainRefused(deps, row, refusal)
    }
  }
}

export const domainLooksBegun = (
  deps: DashboardPlatformDeps,
  looks: DashboardDomainLooksKept,
  ask: DashboardDomainLooksAsk,
): void => {
  if (looks.running) return
  const running = domainsLooked(deps, looks, ask)
    .catch((error: unknown) => {
      log.warn('domain_looks_failed', {
        error: error instanceof Error ? error.message : String(error),
      })
    })
    .finally(() => {
      looks.running = null
    })
  looks.running = running
  deps.ports.webhooksAfter?.(running)
}
