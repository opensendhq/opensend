import { DASHBOARD_LOG_SCOPE, DASHBOARD_TURN_COST_MS } from '#api/constants/dashboard'
import { DASHBOARD_CLAIMED_FROM, DASHBOARD_DUE_PATHS } from '#api/constants/dashboard-sql'
import { rowsByWorkspace } from '#api/lib/dashboard/row-text'
import { createLog } from '#api/lib/log'
import type {
  DashboardAmendment,
  DashboardRow,
  DashboardStore,
  DashboardTurns,
} from '#api/types/interfaces/dashboard'
import type { DashboardRows } from '#api/types/types/dashboard'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'

const log = createLog(DASHBOARD_LOG_SCOPE)

export const takeTurns = async <Row extends DashboardRow>(
  rows: Row[],
  { lanes, until, now }: DashboardTurns,
  work: (row: Row) => Promise<unknown>,
  lineOf: (row: Row) => string = ({ id }) => id,
): Promise<Row[]> => {
  const waiting = rowsByWorkspace(rows)
  const spent = new Map<string, number>()
  const busy = new Set<string>()
  const costOf = (workspaceId: string): number => spent.get(workspaceId) ?? 0
  const add = (workspaceId: string, cost: number): void => {
    spent.set(workspaceId, costOf(workspaceId) + cost)
  }
  const next = (): Row | null => {
    const cheapest = [...waiting].toSorted(([first], [second]) => costOf(first) - costOf(second))
    for (const [workspaceId, group] of cheapest) {
      const place = group.findIndex((row) => !busy.has(lineOf(row)))
      const [row] = place < 0 ? [] : group.splice(place, 1)
      if (group.length === 0) waiting.delete(workspaceId)
      if (row) return row
    }
    return null
  }
  const lane = async (): Promise<void> => {
    while (now() < until) {
      const row = next()
      if (!row) return
      const line = lineOf(row)
      const begun = now()
      busy.add(line)
      add(row.workspaceId, DASHBOARD_TURN_COST_MS)
      try {
        await work(row)
      } catch (cause) {
        log.error('turn_failed', { workspaceId: row.workspaceId, id: row.id, cause })
      } finally {
        busy.delete(line)
        add(row.workspaceId, now() - begun - DASHBOARD_TURN_COST_MS)
      }
    }
  }
  await Promise.all(Array.from({ length: Math.max(1, lanes) }, lane))
  return [...waiting.values()].flat()
}

export const handBack = async <Name extends DashboardCollection>(
  store: DashboardStore,
  collection: Name,
  rows: DashboardRows[Name][],
  now: () => number,
): Promise<void> => {
  const path = DASHBOARD_DUE_PATHS[collection]
  if (!path) return
  const at = now()
  const changesOf = (group: DashboardRows[Name][]): Record<string, DashboardAmendment> =>
    Object.fromEntries(
      group.flatMap((row) => {
        const lease: unknown = Reflect.get(row, path)
        if (typeof lease !== 'number') return []
        const due: unknown = Reflect.get(row, DASHBOARD_CLAIMED_FROM)
        const back = typeof due === 'number' ? due : at
        return [[row.id, { at, when: { [path]: lease }, set: { [path]: back } }]]
      }),
    )
  await Promise.all(
    [...rowsByWorkspace(rows)].map(([workspaceId, group]) =>
      store.adjustMany(collection, workspaceId, changesOf(group)),
    ),
  )
}
