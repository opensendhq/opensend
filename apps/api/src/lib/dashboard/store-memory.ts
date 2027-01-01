import { DASHBOARD_HOUSEKEEPING } from '#api/constants/dashboard-emails'
import { DASHBOARD_STORE_KINDS } from '#api/constants/dashboard'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import {
  DASHBOARD_CLAIMED_FROM,
  DASHBOARD_DUE_PATHS,
  DASHBOARD_SQL_FIND_MAX,
} from '#api/constants/dashboard-sql'
import { valuesOf } from '#api/constants/sets'
import {
  adjustedRow,
  changeIsHeavy,
  dashboardSearchText,
  firstAdjustedRow,
  growthTally,
  payerOf,
  rowFieldText,
  rowValueAt,
  rowHolds,
  rowsInTurns,
  rowTextsOf,
  textsAreHeavy,
} from '#api/lib/dashboard/row-text'
import type {
  DashboardAdjustment,
  DashboardAmendment,
  DashboardPage,
  DashboardQuery,
  DashboardRow,
  DashboardRowMatch,
  DashboardSeed,
  DashboardStore,
  DashboardWalk,
} from '#api/types/interfaces/dashboard'
import type { DashboardFieldValue, DashboardRows } from '#api/types/types/dashboard'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'

const listsFit = (
  lists: Record<string, readonly string[]> | undefined,
  fits: (field: string, values: readonly string[]) => boolean,
): boolean => Object.entries(lists ?? {}).every(([field, values]) => fits(field, values))

const holdsOne = (row: DashboardRow, field: string, values: readonly string[]): boolean => {
  const held = rowValueAt(row, field)
  return Array.isArray(held) && held.some((value) => values.includes(String(value)))
}

const matches = (
  collection: DashboardCollection,
  row: DashboardRow,
  query: DashboardRowMatch,
  rowsOf: (collection: DashboardCollection) => Iterable<DashboardRow>,
): boolean => {
  if (row.workspaceId !== query.workspaceId) return false
  if (query.since !== undefined && row.createdAt < query.since) return false
  if (query.until !== undefined && row.createdAt > query.until) return false
  const filters = Object.entries(query.filters ?? {})
  if (filters.some(([field, value]) => rowValueAt(row, field) !== value)) return false
  const past = Object.entries(query.atMost ?? {}).some(([field, most]) => {
    const value = rowValueAt(row, field)
    return typeof value !== 'number' || value > most
  })
  if (past) return false
  const listed =
    listsFit(query.among, (field, values) => values.includes(rowFieldText(row, field))) &&
    listsFit(query.holding, (field, values) => holdsOne(row, field, values)) &&
    listsFit(query.containing, (field, values) =>
      values.some((value) => rowFieldText(row, field).includes(value)),
    )
  if (!listed) return false
  const { linked, words, either } = query
  const search = query.search?.trim().toLowerCase()
  if (search || words) {
    const text = dashboardSearchText(collection, row)
    if (search && !text.includes(search)) return false
    if (words?.all.some((word) => !text.includes(word))) return false
    if (words?.none.some((word) => text.includes(word))) return false
  }
  if (either && !either.some((way) => matches(collection, row, way, rowsOf))) return false
  if (!linked) return true
  return [...rowsOf(linked.collection)].some(
    (other) =>
      rowFieldText(other, linked.field) === row.id &&
      matches(linked.collection, other, linked.match, rowsOf),
  )
}

const copyOf = <Row>(row: Row): Row => structuredClone(row)

const copyWithout = (row: DashboardRow, without: readonly string[] = []): DashboardRow =>
  copyOf({
    ...row,
    ...Object.fromEntries(without.flatMap((field) => (field in row ? [[field, null]] : []))),
  })

const bytesOf = (collection: DashboardCollection, row: DashboardRow): number => {
  const { search, data } = rowTextsOf(collection, row)
  return new TextEncoder().encode(`${search}${data}`).byteLength
}

const dueOf = (row: DashboardRow, path: string): number | null => {
  const at = (row as unknown as Record<string, unknown>)[path]
  return typeof at === 'number' ? at : null
}

export const memoryDashboardStore = (seed?: DashboardSeed): DashboardStore => {
  const tables = new Map<DashboardCollection, Map<string, DashboardRow>>(
    valuesOf(DASHBOARD_COLLECTIONS).map((collection) => [collection, new Map()]),
  )
  const table = (collection: DashboardCollection): Map<string, DashboardRow> =>
    tables.get(collection) ?? new Map()
  const rowsOf = (collection: DashboardCollection): Iterable<DashboardRow> =>
    table(collection).values()
  const keyOf = (workspaceId: string, id: string): string => `${workspaceId}\n${id}`
  const placed = new Map<DashboardRow, number>()
  const growth = growthTally()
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
  const added = (collection: DashboardCollection, row: DashboardRow): DashboardRow => {
    growth.add(payerOf(collection, row), bytesOf(collection, row))
    return keep(collection, row)
  }
  const changed = (
    collection: DashboardCollection,
    held: DashboardRow,
    row: DashboardRow,
    heavy: boolean,
  ): DashboardRow => {
    if (heavy) {
      growth.add(payerOf(collection, row), bytesOf(collection, row) - bytesOf(collection, held))
    }
    return keep(collection, row)
  }
  const rewritten = (
    collection: DashboardCollection,
    held: DashboardRow,
    row: DashboardRow,
  ): DashboardRow => changed(collection, held, row, textsAreHeavy(rowTextsOf(collection, row)))
  const newestFirst = (a: DashboardRow, b: DashboardRow): number =>
    b.createdAt - a.createdAt || (placed.get(b) ?? 0) - (placed.get(a) ?? 0)

  if (seed) {
    keep(DASHBOARD_COLLECTIONS.WORKSPACES, seed.workspace)
    for (const collection of valuesOf(DASHBOARD_COLLECTIONS)) {
      for (const row of seed.rows[collection] ?? []) keep(collection, row)
    }
  }

  const listed = async <Name extends DashboardCollection>(
    collection: Name,
    query: DashboardQuery,
  ): Promise<DashboardPage<DashboardRows[Name]>> => {
    const inOrder = query.oldestFirst
      ? (a: DashboardRow, b: DashboardRow) => newestFirst(b, a)
      : newestFirst
    const found = [...table(collection).values()]
      .filter((row) => matches(collection, row, query, rowsOf))
      .sort(inOrder)
    const edgeId = query.after ?? query.before
    if (edgeId === undefined) {
      const rows = found
        .slice(query.offset, query.offset + query.limit)
        .map((row) => copyWithout(row, query.without))
      return { rows, total: found.length } as DashboardPage<DashboardRows[Name]>
    }
    const edge = table(collection).get(keyOf(query.workspaceId, edgeId))
    const backwards = query.after === undefined
    const beyond = edge
      ? found.filter((row) => (backwards ? inOrder(row, edge) < 0 : inOrder(edge, row) < 0))
      : []
    const end = backwards ? Math.max(0, beyond.length - query.offset) : beyond.length
    const start = backwards ? Math.max(0, end - query.limit) : query.offset
    const rows = beyond
      .slice(start, backwards ? end : start + query.limit)
      .map((row) => copyWithout(row, query.without))
    return { rows, total: found.length } as DashboardPage<DashboardRows[Name]>
  }

  const read = async <Name extends DashboardCollection>(
    collection: Name,
    workspaceId: string,
    id: string,
  ): Promise<DashboardRows[Name] | null> => {
    const row = table(collection).get(keyOf(workspaceId, id))
    return (row ? copyOf(row) : null) as DashboardRows[Name] | null
  }

  return {
    kind: DASHBOARD_STORE_KINDS.MEMORY,
    growth,
    list: listed,
    rows: async (collection, query) => (await listed(collection, query)).rows,
    async counts(collection: DashboardCollection, field: string, match: DashboardRowMatch) {
      const totals = new Map<string, number>()
      for (const row of table(collection).values()) {
        const value = rowValueAt(row, field)
        if (typeof value !== 'string' || !matches(collection, row, match, rowsOf)) continue
        totals.set(value, (totals.get(value) ?? 0) + 1)
      }
      return [...totals].map(([value, total]) => ({ value, total }))
    },
    async newest(collection: DashboardCollection, field: string, match: DashboardRowMatch) {
      const latest = new Map<string, string>()
      const found = [...table(collection).values()]
        .filter((row) => matches(collection, row, match, rowsOf))
        .sort(newestFirst)
      for (const row of found) {
        const value = rowValueAt(row, field)
        if (typeof value === 'string' && !latest.has(value)) latest.set(value, row.id)
      }
      return [...latest].map(([value, id]) => ({ value, id }))
    },
    get: read,
    recent: read,
    async getMany<Name extends DashboardCollection>(
      collection: Name,
      workspaceId: string,
      ids: string[],
      without?: readonly string[],
    ) {
      const held = table(collection)
      return [...new Set(ids)].flatMap((id) => {
        const row = held.get(keyOf(workspaceId, id))
        return row ? [copyWithout(row, without) as DashboardRows[Name]] : []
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
      return copyOf(added(collection, row)) as DashboardRows[Name]
    },
    async putMany<Name extends DashboardCollection>(collection: Name, rows: DashboardRows[Name][]) {
      for (const row of rows) added(collection, row)
    },
    async replace<Name extends DashboardCollection>(
      collection: Name,
      row: DashboardRows[Name],
      when?: Record<string, DashboardFieldValue>,
    ) {
      const held = table(collection).get(keyOf(row.workspaceId, row.id))
      if (!held || !rowHolds(held, { at: row.updatedAt, when })) return null
      return copyOf(rewritten(collection, held, row)) as DashboardRows[Name]
    },
    async replaceMany<Name extends DashboardCollection>(
      collection: Name,
      rows: DashboardRows[Name][],
    ) {
      for (const row of rows) {
        const held = table(collection).get(keyOf(row.workspaceId, row.id))
        if (held) rewritten(collection, held, row)
      }
    },
    async insert<Name extends DashboardCollection>(collection: Name, row: DashboardRows[Name]) {
      if (table(collection).has(keyOf(row.workspaceId, row.id))) return false
      added(collection, row)
      return true
    },
    async insertMany<Name extends DashboardCollection>(collection: Name, rows: DashboardRows[Name][]) {
      const inserted: string[] = []
      for (const row of rows) {
        if (table(collection).has(keyOf(row.workspaceId, row.id))) continue
        added(collection, row)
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
      step?: string,
    ) {
      const path = DASHBOARD_DUE_PATHS[collection]
      if (!path) return []
      const turns = new Map<string, number>()
      const due = [...table(collection).values()]
        .flatMap((row) => {
          const at = dueOf(row, path)
          const isWanted = !step || Reflect.get(row, 'step') === step
          return at !== null && at <= before && isWanted ? [{ row, at }] : []
        })
        .sort((a, b) => a.at - b.at)
        .map((entry) => {
          const turn = turns.get(entry.row.workspaceId) ?? 0
          turns.set(entry.row.workspaceId, turn + 1)
          return { ...entry, turn }
        })
        .sort((a, b) => a.turn - b.turn || a.at - b.at)
        .slice(0, limit)
      return rowsInTurns(
        due.map(({ row, at }) =>
          copyOf(keep(collection, { ...row, [path]: until, [DASHBOARD_CLAIMED_FROM]: at })),
        ),
      ) as DashboardRows[Name][]
    },
    async adjust<Name extends DashboardCollection>(
      collection: Name,
      workspaceId: string,
      id: string,
      change: DashboardAdjustment,
      create?: DashboardRows[Name],
    ) {
      const held = table(collection).get(keyOf(workspaceId, id))
      const base = held ?? create
      if (!base) return false
      const next = held ? adjustedRow(held, change) : firstAdjustedRow(base, change)
      changed(collection, base, next, changeIsHeavy(change))
      return true
    },
    async adjustMany(
      collection: DashboardCollection,
      workspaceId: string,
      changes: Record<string, DashboardAmendment>,
    ) {
      const there: string[] = []
      for (const [id, change] of Object.entries(changes)) {
        const row = table(collection).get(keyOf(workspaceId, id))
        if (!row || !rowHolds(row, change)) continue
        changed(collection, row, adjustedRow(row, change), changeIsHeavy(change))
        there.push(id)
      }
      return there
    },
    async amend<Name extends DashboardCollection>(
      collection: Name,
      workspaceId: string,
      id: string,
      change: DashboardAmendment,
    ) {
      const row = table(collection).get(keyOf(workspaceId, id))
      if (!row || !rowHolds(row, change)) return null
      return copyOf(
        changed(collection, row, adjustedRow(row, change), changeIsHeavy(change)),
      ) as DashboardRows[Name]
    },
    async walk<Name extends DashboardCollection>(collection: Name, walk: DashboardWalk) {
      const past = walk.after ?? walk.prefix
      return [...table(collection).values()]
        .filter(
          (row) =>
            row.id > past &&
            row.id.startsWith(walk.prefix) &&
            matches(
              collection,
              row,
              { workspaceId: walk.workspaceId, filters: walk.filters },
              rowsOf,
            ),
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
    async removeMany(collection: DashboardCollection, workspaceId: string, ids: string[]) {
      return [...new Set(ids)].filter((id) => {
        const key = keyOf(workspaceId, id)
        const row = table(collection).get(key)
        if (row) placed.delete(row)
        return table(collection).delete(key)
      })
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
    async removeWhere(collection: DashboardCollection, match: DashboardRowMatch) {
      const matching = [...table(collection).entries()].filter(([, row]) =>
        matches(collection, row, match, rowsOf),
      )
      for (const [key, row] of matching) {
        placed.delete(row)
        table(collection).delete(key)
      }
      return matching.length
    },
    async adjustWhere(
      collection: DashboardCollection,
      match: DashboardRowMatch,
      change: DashboardAdjustment,
    ) {
      const matching = [...table(collection).values()].filter((row) =>
        matches(collection, row, match, rowsOf),
      )
      for (const row of matching) keep(collection, adjustedRow(row, change))
      return matching.length
    },
  }
}
