import { DASHBOARD_HOUSEKEEPING } from '#api/constants/dashboard-emails'
import { DASHBOARD_STORE_KINDS } from '#api/constants/dashboard'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import {
  DASHBOARD_DUE_COLLECTIONS,
  DASHBOARD_SQL_DUE_PATH,
  DASHBOARD_SQL_FIND_MAX,
} from '#api/constants/dashboard-sql'
import { valuesOf } from '#api/constants/sets'
import {
  adjustedRow,
  dashboardSearchText,
  rowFieldText,
  rowHolds,
} from '#api/lib/dashboard/row-text'
import type {
  DashboardAdjustment,
  DashboardAmendment,
  DashboardPage,
  DashboardQuery,
  DashboardRow,
  DashboardSeed,
  DashboardStore,
  DashboardWalk,
} from '#api/types/interfaces/dashboard'
import type { DashboardRows } from '#api/types/types/dashboard'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'

const matches = (collection: DashboardCollection, row: DashboardRow, query: DashboardQuery): boolean => {
  if (row.workspaceId !== query.workspaceId) return false
  if (query.since !== undefined && row.createdAt < query.since) return false
  if (query.until !== undefined && row.createdAt > query.until) return false
  const filters = Object.entries(query.filters ?? {})
  if (filters.some(([field, value]) => rowFieldText(row, field) !== value)) return false
  const search = query.search?.trim().toLowerCase()
  return !search || dashboardSearchText(collection, row).includes(search)
}

const copyOf = <Row>(row: Row): Row => structuredClone(row)

const dueOf = (row: DashboardRow): number | null => {
  const at = (row as unknown as Record<string, unknown>)[DASHBOARD_SQL_DUE_PATH]
  return typeof at === 'number' ? at : null
}

export const memoryDashboardStore = (seed?: DashboardSeed): DashboardStore => {
  const tables = new Map<DashboardCollection, Map<string, DashboardRow>>(
    valuesOf(DASHBOARD_COLLECTIONS).map((collection) => [collection, new Map()]),
  )
  const table = (collection: DashboardCollection): Map<string, DashboardRow> =>
    tables.get(collection) ?? new Map()
  const keyOf = (workspaceId: string, id: string): string => `${workspaceId}\n${id}`
  const placed = new Map<DashboardRow, number>()
  let sequence = 0
  const keep = (collection: DashboardCollection, row: DashboardRow): DashboardRow => {
    const key = keyOf(row.workspaceId, row.id)
    const earlier = table(collection).get(key)
    const stored = copyOf(row)
    placed.set(stored, earlier ? (placed.get(earlier) ?? sequence++) : sequence++)
    if (earlier) placed.delete(earlier)
    table(collection).set(key, stored)
    return stored
  }
  const newestFirst = (a: DashboardRow, b: DashboardRow): number =>
    b.createdAt - a.createdAt || (placed.get(b) ?? 0) - (placed.get(a) ?? 0)

  if (seed) {
    keep(DASHBOARD_COLLECTIONS.WORKSPACES, seed.workspace)
    for (const collection of valuesOf(DASHBOARD_COLLECTIONS)) {
      for (const row of seed.rows[collection] ?? []) keep(collection, row)
    }
  }

  return {
    kind: DASHBOARD_STORE_KINDS.MEMORY,
    async list<Name extends DashboardCollection>(collection: Name, query: DashboardQuery) {
      const inOrder = query.oldestFirst
        ? (a: DashboardRow, b: DashboardRow) => newestFirst(b, a)
        : newestFirst
      const found = [...table(collection).values()]
        .filter((row) => matches(collection, row, query))
        .sort(inOrder)
      const edgeId = query.after ?? query.before
      if (edgeId === undefined) {
        const rows = found.slice(query.offset, query.offset + query.limit).map(copyOf)
        return { rows, total: found.length } as DashboardPage<DashboardRows[Name]>
      }
      const edge = table(collection).get(keyOf(query.workspaceId, edgeId))
      const backwards = query.after === undefined
      const beyond = edge
        ? found.filter((row) => (backwards ? inOrder(row, edge) < 0 : inOrder(edge, row) < 0))
        : []
      const end = backwards ? Math.max(0, beyond.length - query.offset) : beyond.length
      const start = backwards ? Math.max(0, end - query.limit) : query.offset
      const rows = beyond.slice(start, backwards ? end : start + query.limit).map(copyOf)
      return { rows, total: found.length } as DashboardPage<DashboardRows[Name]>
    },
    async get<Name extends DashboardCollection>(collection: Name, workspaceId: string, id: string) {
      const row = table(collection).get(keyOf(workspaceId, id))
      return (row ? copyOf(row) : null) as DashboardRows[Name] | null
    },
    async getMany<Name extends DashboardCollection>(
      collection: Name,
      workspaceId: string,
      ids: string[],
    ) {
      const held = table(collection)
      return [...new Set(ids)].flatMap((id) => {
        const row = held.get(keyOf(workspaceId, id))
        return row ? [copyOf(row) as DashboardRows[Name]] : []
      })
    },
    async find<Name extends DashboardCollection>(collection: Name, field: string, value: string) {
      const row = [...table(collection).values()].find(
        (entry) => rowFieldText(entry, field) === value,
      )
      return (row ? copyOf(row) : null) as DashboardRows[Name] | null
    },
    async findMany<Name extends DashboardCollection>(collection: Name, field: string, value: string) {
      return [...table(collection).values()]
        .filter((entry) => rowFieldText(entry, field) === value)
        .sort((a, b) => newestFirst(b, a))
        .slice(0, DASHBOARD_SQL_FIND_MAX)
        .map(copyOf) as DashboardRows[Name][]
    },
    async put<Name extends DashboardCollection>(collection: Name, row: DashboardRows[Name]) {
      return copyOf(keep(collection, row)) as DashboardRows[Name]
    },
    async putMany<Name extends DashboardCollection>(collection: Name, rows: DashboardRows[Name][]) {
      for (const row of rows) keep(collection, row)
    },
    async insert<Name extends DashboardCollection>(collection: Name, row: DashboardRows[Name]) {
      if (table(collection).has(keyOf(row.workspaceId, row.id))) return false
      keep(collection, row)
      return true
    },
    async insertMany<Name extends DashboardCollection>(collection: Name, rows: DashboardRows[Name][]) {
      const inserted: string[] = []
      for (const row of rows) {
        if (table(collection).has(keyOf(row.workspaceId, row.id))) continue
        keep(collection, row)
        inserted.push(row.id)
      }
      return inserted
    },
    async held(collection: DashboardCollection, workspaceId: string, field: string, values: string[]) {
      const wanted = new Set(values)
      const found = new Set<string>()
      for (const row of table(collection).values()) {
        if (row.workspaceId !== workspaceId) continue
        const value = rowFieldText(row, field)
        if (value !== undefined && wanted.has(value)) found.add(value)
      }
      return [...found]
    },
    async claimDue<Name extends DashboardCollection>(
      collection: Name,
      before: number,
      until: number,
      limit: number,
    ) {
      if (!DASHBOARD_DUE_COLLECTIONS.includes(collection)) return []
      const due = [...table(collection).values()]
        .flatMap((row) => {
          const at = dueOf(row)
          return at !== null && at <= before ? [{ row, at }] : []
        })
        .sort((a, b) => a.at - b.at)
        .slice(0, limit)
      return due.map(({ row }) =>
        copyOf(keep(collection, { ...row, [DASHBOARD_SQL_DUE_PATH]: until })),
      ) as DashboardRows[Name][]
    },
    async adjust<Name extends DashboardCollection>(
      collection: Name,
      workspaceId: string,
      id: string,
      change: DashboardAdjustment,
      create?: DashboardRows[Name],
    ) {
      const base = table(collection).get(keyOf(workspaceId, id)) ?? create
      if (!base) return false
      keep(collection, adjustedRow(base, change))
      return true
    },
    async amend<Name extends DashboardCollection>(
      collection: Name,
      workspaceId: string,
      id: string,
      change: DashboardAmendment,
    ) {
      const row = table(collection).get(keyOf(workspaceId, id))
      if (!row || !rowHolds(row, change)) return null
      return copyOf(keep(collection, adjustedRow(row, change))) as DashboardRows[Name]
    },
    async walk<Name extends DashboardCollection>(collection: Name, walk: DashboardWalk) {
      const past = walk.after ?? walk.prefix
      return [...table(collection).values()]
        .filter(
          (row) =>
            row.id > past &&
            row.id.startsWith(walk.prefix) &&
            matches(collection, row, {
              workspaceId: walk.workspaceId,
              filters: walk.filters,
              limit: walk.limit,
              offset: 0,
            }),
        )
        .sort((a, b) => (a.id < b.id ? -1 : 1))
        .slice(0, walk.limit)
        .map((row) => copyOf(row) as DashboardRows[Name])
    },
    async remove(collection: DashboardCollection, workspaceId: string, id: string) {
      const key = keyOf(workspaceId, id)
      const row = table(collection).get(key)
      if (row) placed.delete(row)
      return table(collection).delete(key)
    },
    async removeBefore(collection: DashboardCollection, before: number, limit: number) {
      if (!DASHBOARD_HOUSEKEEPING.some((rule) => rule.collection === collection)) return 0
      const old = [...table(collection).entries()]
        .filter(([, row]) => row.createdAt < before)
        .slice(0, limit)
      for (const [key, row] of old) {
        placed.delete(row)
        table(collection).delete(key)
      }
      return old.length
    },
    async removeWorkspace(workspaceId: string) {
      let removed = 0
      for (const rows of tables.values()) {
        for (const [key, row] of rows) {
          if (row.workspaceId !== workspaceId) continue
          placed.delete(row)
          rows.delete(key)
          removed += 1
        }
      }
      return removed
    },
    async removeMatching(collection: DashboardCollection, field: string, value: string) {
      const matching = [...table(collection).entries()].filter(
        ([, row]) => rowFieldText(row, field) === value,
      )
      for (const [key, row] of matching) {
        placed.delete(row)
        table(collection).delete(key)
      }
      return matching.length
    },
  }
}
