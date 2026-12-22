import { DASHBOARD_STORE_KINDS } from '#api/constants/dashboard'
import { DASHBOARD_HOUSEKEEPING } from '#api/constants/dashboard-emails'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import {
  DASHBOARD_SQL,
  DASHBOARD_SQL_BATCH,
  DASHBOARD_SQL_FIELD,
  DASHBOARD_SQL_FIND_MAX,
  DASHBOARD_SQL_HELD_VALUES,
  DASHBOARD_SQL_ID_END,
  DASHBOARD_SQL_INSERT_ROWS,
  DASHBOARD_SQL_LIMIT_MAX,
  DASHBOARD_SQL_LIST,
  DASHBOARD_SQL_MARK,
  DASHBOARD_SQL_NO_LIMIT,
  DASHBOARD_SQL_PATH_SEPARATOR,
  DASHBOARD_SQL_UPDATED_PATH,
} from '#api/constants/dashboard-sql'
import { valuesOf } from '#api/constants/sets'
import { adjustedRow, dashboardSearchText } from '#api/lib/dashboard/row-text'
import type {
  DashboardAdjustment,
  DashboardAmendment,
  DashboardPage,
  DashboardQuery,
  DashboardRow,
  DashboardSeed,
  DashboardSqlClause,
  DashboardSqlCount,
  DashboardSqlCursor,
  DashboardSqlDatabase,
  DashboardSqlId,
  DashboardSqlRecord,
  DashboardSqlResult,
  DashboardSqlStatement,
  DashboardSqlValue,
  DashboardStore,
  DashboardWalk,
} from '#api/types/interfaces/dashboard'
import type { DashboardRows } from '#api/types/types/dashboard'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'

const pathOf = (field: string): string => {
  const safe = field
    .split(DASHBOARD_SQL_PATH_SEPARATOR)
    .every((part) => DASHBOARD_SQL_FIELD.test(part))
  if (!safe) throw new Error(`The field ${field} cannot be used in a query.`)
  return `'$.${field}'`
}

const fieldSql = (field: string): string => `CAST(json_extract(data, ${pathOf(field)}) AS TEXT) = ?`

const matchOf = (collection: DashboardCollection, query: DashboardQuery): DashboardSqlClause => {
  const parts = [DASHBOARD_SQL.SCOPE]
  const values: unknown[] = [collection, query.workspaceId]
  if (query.since !== undefined) {
    parts.push(DASHBOARD_SQL.SINCE)
    values.push(query.since)
  }
  if (query.until !== undefined) {
    parts.push(DASHBOARD_SQL.UNTIL)
    values.push(query.until)
  }
  for (const [field, value] of Object.entries(query.filters ?? {})) {
    parts.push(fieldSql(field))
    values.push(value)
  }
  const search = query.search?.trim().toLowerCase()
  if (search) {
    parts.push(DASHBOARD_SQL.SEARCH)
    values.push(search)
  }
  return { sql: parts.join(DASHBOARD_SQL.AND), values }
}

const cursorOf = (
  collection: DashboardCollection,
  query: DashboardQuery,
): DashboardSqlCursor | null => {
  const id = query.after ?? query.before
  if (id === undefined) return null
  const backwards = query.after === undefined
  const oldest = Boolean(query.oldestFirst) !== backwards
  return {
    sql: oldest ? DASHBOARD_SQL.ABOVE : DASHBOARD_SQL.BELOW,
    values: [collection, query.workspaceId, id],
    oldest,
    backwards,
  }
}

const countSql = (path: string): string =>
  `COALESCE(json_extract(dashboard_rows.data, ${pathOf(path)}), 0) + ?`

const holdsOf = (change: DashboardAmendment): DashboardSqlClause => {
  const parts: string[] = []
  const values: unknown[] = []
  for (const [path, value] of Object.entries(change.when ?? {})) {
    parts.push(`json_extract(dashboard_rows.data, ${pathOf(path)}) IS ?`)
    values.push(value)
  }
  for (const [path, most] of Object.entries(change.within ?? {})) {
    parts.push(`${countSql(path)} <= ?`)
    values.push(change.add?.[path] ?? 0, most)
  }
  return { sql: parts.map((part) => `${DASHBOARD_SQL.AND}${part}`).join(''), values }
}

const changeOf = (change: DashboardAmendment): DashboardSqlClause => {
  const pairs = [`${pathOf(DASHBOARD_SQL_UPDATED_PATH)}, ?`]
  const values: unknown[] = [change.at]
  for (const [path, amount] of Object.entries(change.add ?? {})) {
    const least = change.floor?.[path]
    pairs.push(
      `${pathOf(path)}, ${least === undefined ? countSql(path) : `MAX(?, ${countSql(path)})`}`,
    )
    values.push(...(least === undefined ? [amount] : [least, amount]))
  }
  for (const [path, value] of Object.entries(change.set ?? {})) {
    pairs.push(`${pathOf(path)}, json(?)`)
    values.push(JSON.stringify(value))
  }
  return { sql: `json_set(dashboard_rows.data, ${pairs.join(', ')})`, values }
}

const rowOf = <Row>(record: DashboardSqlRecord | null | undefined): Row | null =>
  record ? (JSON.parse(record.data) as Row) : null

const changesOf = (result: DashboardSqlResult<unknown>): number => result.meta?.changes ?? 0

const limitOf = (limit: number): number =>
  limit > DASHBOARD_SQL_LIMIT_MAX ? DASHBOARD_SQL_NO_LIMIT : limit

const rawStore = (db: DashboardSqlDatabase): DashboardStore => {
  const written = (
    sql: string,
    collection: DashboardCollection,
    row: DashboardRow,
  ): DashboardSqlStatement =>
    db
      .prepare(sql)
      .bind(
        collection,
        row.workspaceId,
        row.id,
        row.createdAt,
        row.updatedAt,
        dashboardSearchText(collection, row),
        JSON.stringify(row),
      )
  const upsert = (collection: DashboardCollection, row: DashboardRow): DashboardSqlStatement =>
    written(DASHBOARD_SQL.UPSERT, collection, row)

  return {
    kind: DASHBOARD_STORE_KINDS.D1,
    async list<Name extends DashboardCollection>(collection: Name, query: DashboardQuery) {
      const match = matchOf(collection, query)
      const cursor = cursorOf(collection, query)
      const oldest = cursor ? cursor.oldest : Boolean(query.oldestFirst)
      const order = oldest ? DASHBOARD_SQL.OLDEST : DASHBOARD_SQL.NEWEST
      const where = cursor ? `${match.sql}${DASHBOARD_SQL.AND}${cursor.sql}` : match.sql
      const [found, counted] = await db.batch([
        db
          .prepare(`${DASHBOARD_SQL.ROWS}${where}${order}`)
          .bind(...match.values, ...(cursor?.values ?? []), limitOf(query.limit), query.offset),
        db.prepare(`${DASHBOARD_SQL.COUNT}${match.sql}`).bind(...match.values),
      ])
      const records = (found?.results ?? []) as DashboardSqlRecord[]
      const [count] = (counted?.results ?? []) as DashboardSqlCount[]
      const rows = records.flatMap((record) => rowOf<DashboardRows[Name]>(record) ?? [])
      return {
        rows: cursor?.backwards ? rows.toReversed() : rows,
        total: count?.total ?? 0,
      } as DashboardPage<DashboardRows[Name]>
    },
    async get<Name extends DashboardCollection>(collection: Name, workspaceId: string, id: string) {
      return rowOf<DashboardRows[Name]>(
        await db.prepare(DASHBOARD_SQL.ONE).bind(collection, workspaceId, id).first<DashboardSqlRecord>(),
      )
    },
    async getMany<Name extends DashboardCollection>(
      collection: Name,
      workspaceId: string,
      ids: string[],
    ) {
      const rows: DashboardRows[Name][] = []
      const wanted = [...new Set(ids)]
      for (let start = 0; start < wanted.length; start += DASHBOARD_SQL_HELD_VALUES) {
        const chunk = wanted.slice(start, start + DASHBOARD_SQL_HELD_VALUES)
        const marks = chunk.map(() => DASHBOARD_SQL_MARK).join(DASHBOARD_SQL_LIST)
        const answer = await db
          .prepare(`${DASHBOARD_SQL.MANY}${marks})`)
          .bind(collection, workspaceId, ...chunk)
          .all<DashboardSqlRecord>()
        for (const record of answer.results) {
          const row = rowOf<DashboardRows[Name]>(record)
          if (row) rows.push(row)
        }
      }
      return rows
    },
    async find<Name extends DashboardCollection>(collection: Name, field: string, value: string) {
      return rowOf<DashboardRows[Name]>(
        await db
          .prepare(
            `${DASHBOARD_SQL.FIND}json_extract(data, ${pathOf(field)}) = ?${DASHBOARD_SQL.FIRST}`,
          )
          .bind(collection, value)
          .first<DashboardSqlRecord>(),
      )
    },
    async findMany<Name extends DashboardCollection>(collection: Name, field: string, value: string) {
      const found = await db
        .prepare(
          `${DASHBOARD_SQL.FIND}json_extract(data, ${pathOf(field)}) = ?${DASHBOARD_SQL.FIND_MANY}`,
        )
        .bind(collection, value, DASHBOARD_SQL_FIND_MAX)
        .all<DashboardSqlRecord>()
      return found.results.flatMap((record) => rowOf<DashboardRows[Name]>(record) ?? [])
    },
    async put<Name extends DashboardCollection>(collection: Name, row: DashboardRows[Name]) {
      await upsert(collection, row).run()
      return row
    },
    async putMany<Name extends DashboardCollection>(collection: Name, rows: DashboardRows[Name][]) {
      for (let start = 0; start < rows.length; start += DASHBOARD_SQL_BATCH) {
        await db.batch(
          rows.slice(start, start + DASHBOARD_SQL_BATCH).map((row) => upsert(collection, row)),
        )
      }
    },
    async insert<Name extends DashboardCollection>(collection: Name, row: DashboardRows[Name]) {
      return changesOf(await written(DASHBOARD_SQL.INSERT_NEW, collection, row).run()) > 0
    },
    async insertMany<Name extends DashboardCollection>(collection: Name, rows: DashboardRows[Name][]) {
      const statements: DashboardSqlStatement[] = []
      for (let start = 0; start < rows.length; start += DASHBOARD_SQL_INSERT_ROWS) {
        const chunk = rows.slice(start, start + DASHBOARD_SQL_INSERT_ROWS)
        const tuples = chunk.map(() => DASHBOARD_SQL.INSERT_ROW).join(DASHBOARD_SQL_LIST)
        statements.push(
          db
            .prepare(`${DASHBOARD_SQL.INSERT_ROWS}${tuples}${DASHBOARD_SQL.INSERT_ROWS_NEW}`)
            .bind(
              ...chunk.flatMap((row) => [
                collection,
                row.workspaceId,
                row.id,
                row.createdAt,
                row.updatedAt,
                dashboardSearchText(collection, row),
                JSON.stringify(row),
              ]),
            ),
        )
      }
      const inserted: string[] = []
      for (let start = 0; start < statements.length; start += DASHBOARD_SQL_BATCH) {
        const answers = await db.batch(statements.slice(start, start + DASHBOARD_SQL_BATCH))
        for (const answer of answers) {
          for (const record of (answer.results ?? []) as DashboardSqlId[]) inserted.push(record.id)
        }
      }
      return inserted
    },
    async held(collection: DashboardCollection, workspaceId: string, field: string, values: string[]) {
      const path = pathOf(field)
      const found: string[] = []
      for (let start = 0; start < values.length; start += DASHBOARD_SQL_HELD_VALUES) {
        const chunk = values.slice(start, start + DASHBOARD_SQL_HELD_VALUES)
        const marks = chunk.map(() => DASHBOARD_SQL_MARK).join(DASHBOARD_SQL_LIST)
        const answer = await db
          .prepare(
            `${DASHBOARD_SQL.HELD}${path}${DASHBOARD_SQL.HELD_FROM}json_extract(data, ${path}) IN (${marks})`,
          )
          .bind(collection, workspaceId, ...chunk)
          .all<DashboardSqlValue>()
        for (const record of answer.results) {
          if (record.value !== null) found.push(record.value)
        }
      }
      return found
    },
    async claimDue<Name extends DashboardCollection>(
      collection: Name,
      before: number,
      until: number,
      limit: number,
    ) {
      const claimed = await db
        .prepare(DASHBOARD_SQL.CLAIM_DUE)
        .bind(until, collection, before, limit)
        .all<DashboardSqlRecord>()
      return claimed.results.flatMap((record) => rowOf<DashboardRows[Name]>(record) ?? [])
    },
    async adjust<Name extends DashboardCollection>(
      collection: Name,
      workspaceId: string,
      id: string,
      change: DashboardAdjustment,
      create?: DashboardRows[Name],
    ) {
      const changed = changeOf(change)
      if (!create) {
        const result = await db
          .prepare(`${DASHBOARD_SQL.CHANGE}${changed.sql}${DASHBOARD_SQL.KEY}`)
          .bind(change.at, ...changed.values, collection, workspaceId, id)
          .run()
        return changesOf(result) > 0
      }
      const made = adjustedRow(create, change)
      await db
        .prepare(`${DASHBOARD_SQL.CREATE_OR}${changed.sql}`)
        .bind(
          collection,
          workspaceId,
          id,
          made.createdAt,
          made.updatedAt,
          dashboardSearchText(collection, made),
          JSON.stringify(made),
          ...changed.values,
        )
        .run()
      return true
    },
    async amend<Name extends DashboardCollection>(
      collection: Name,
      workspaceId: string,
      id: string,
      change: DashboardAmendment,
    ) {
      const changed = changeOf(change)
      const holds = holdsOf(change)
      return rowOf<DashboardRows[Name]>(
        await db
          .prepare(
            `${DASHBOARD_SQL.CHANGE}${changed.sql}${DASHBOARD_SQL.KEY}${holds.sql}${DASHBOARD_SQL.RETURNING}`,
          )
          .bind(change.at, ...changed.values, collection, workspaceId, id, ...holds.values)
          .first<DashboardSqlRecord>(),
      )
    },
    async walk<Name extends DashboardCollection>(collection: Name, walk: DashboardWalk) {
      const parts = [DASHBOARD_SQL.SCOPE, DASHBOARD_SQL.PAST_ID, DASHBOARD_SQL.BEFORE_ID]
      const values: unknown[] = [
        collection,
        walk.workspaceId,
        walk.after ?? walk.prefix,
        `${walk.prefix}${DASHBOARD_SQL_ID_END}`,
      ]
      for (const [field, value] of Object.entries(walk.filters ?? {})) {
        parts.push(fieldSql(field))
        values.push(value)
      }
      const found = await db
        .prepare(`${DASHBOARD_SQL.ROWS}${parts.join(DASHBOARD_SQL.AND)}${DASHBOARD_SQL.BY_ID}`)
        .bind(...values, limitOf(walk.limit))
        .all<DashboardSqlRecord>()
      return found.results.flatMap((record) => rowOf<DashboardRows[Name]>(record) ?? [])
    },
    async remove(collection: DashboardCollection, workspaceId: string, id: string) {
      const result = await db.prepare(DASHBOARD_SQL.REMOVE).bind(collection, workspaceId, id).run()
      return changesOf(result) > 0
    },
    async removeBefore(collection: DashboardCollection, before: number, limit: number) {
      if (!DASHBOARD_HOUSEKEEPING.some((rule) => rule.collection === collection)) return 0
      const result = await db.prepare(DASHBOARD_SQL.REMOVE_OLD).bind(collection, before, limit).run()
      return changesOf(result)
    },
    async removeWorkspace(workspaceId: string) {
      const result = await db.prepare(DASHBOARD_SQL.REMOVE_WORKSPACE).bind(workspaceId).run()
      return changesOf(result)
    },
    async removeMatching(collection: DashboardCollection, field: string, value: string) {
      const result = await db
        .prepare(`${DASHBOARD_SQL.REMOVE_MATCHING}json_extract(data, ${pathOf(field)}) = ?`)
        .bind(collection, value)
        .run()
      return changesOf(result)
    },
  }
}

const seedWhenEmpty = async (store: DashboardStore, seed: () => DashboardSeed): Promise<void> => {
  const { workspace, rows } = seed()
  const known = await store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspace.id, workspace.id)
  if (known) return
  for (const collection of valuesOf(DASHBOARD_COLLECTIONS)) {
    await store.putMany(collection, rows[collection] ?? [])
  }
  await store.put(DASHBOARD_COLLECTIONS.WORKSPACES, workspace)
}

export const d1DashboardStore = (
  db: DashboardSqlDatabase,
  seed?: () => DashboardSeed,
): DashboardStore => {
  const raw = rawStore(db)
  let ready: Promise<void> | undefined
  const prepared = (): Promise<void> => {
    if (!seed) return Promise.resolve()
    ready ??= seedWhenEmpty(raw, seed).catch((error: unknown) => {
      ready = undefined
      throw error
    })
    return ready
  }

  return {
    kind: raw.kind,
    list: async (collection, query) => {
      await prepared()
      return raw.list(collection, query)
    },
    get: async (collection, workspaceId, id) => {
      await prepared()
      return raw.get(collection, workspaceId, id)
    },
    getMany: async (collection, workspaceId, ids) => {
      await prepared()
      return raw.getMany(collection, workspaceId, ids)
    },
    find: async (collection, field, value) => {
      await prepared()
      return raw.find(collection, field, value)
    },
    findMany: async (collection, field, value) => {
      await prepared()
      return raw.findMany(collection, field, value)
    },
    put: async (collection, row) => {
      await prepared()
      return raw.put(collection, row)
    },
    putMany: async (collection, rows) => {
      await prepared()
      return raw.putMany(collection, rows)
    },
    insert: async (collection, row) => {
      await prepared()
      return raw.insert(collection, row)
    },
    insertMany: async (collection, rows) => {
      await prepared()
      return raw.insertMany(collection, rows)
    },
    held: async (collection, workspaceId, field, values) => {
      await prepared()
      return raw.held(collection, workspaceId, field, values)
    },
    claimDue: async (collection, before, until, limit) => {
      await prepared()
      return raw.claimDue(collection, before, until, limit)
    },
    adjust: async (collection, workspaceId, id, change, create) => {
      await prepared()
      return raw.adjust(collection, workspaceId, id, change, create)
    },
    amend: async (collection, workspaceId, id, change) => {
      await prepared()
      return raw.amend(collection, workspaceId, id, change)
    },
    walk: async (collection, walk) => {
      await prepared()
      return raw.walk(collection, walk)
    },
    remove: async (collection, workspaceId, id) => {
      await prepared()
      return raw.remove(collection, workspaceId, id)
    },
    removeBefore: async (collection, before, limit) => {
      await prepared()
      return raw.removeBefore(collection, before, limit)
    },
    removeWorkspace: async (workspaceId) => {
      await prepared()
      return raw.removeWorkspace(workspaceId)
    },
    removeMatching: async (collection, field, value) => {
      await prepared()
      return raw.removeMatching(collection, field, value)
    },
  }
}
