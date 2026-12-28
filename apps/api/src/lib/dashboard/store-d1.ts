import { DASHBOARD_SEARCH_FIELDS, DASHBOARD_STORE_KINDS } from '#api/constants/dashboard'
import { DASHBOARD_HOUSEKEEPING } from '#api/constants/dashboard-emails'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import {
  DASHBOARD_MOVING_COLLECTIONS,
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
  DASHBOARD_SQL_MOVED_ON,
  DASHBOARD_SQL_UPDATED_PATH,
} from '#api/constants/dashboard-sql'
import { DASHBOARD_KEPT_COLLECTION } from '#api/constants/dashboard-trips'
import { valuesOf } from '#api/constants/sets'
import { keptRows } from '#api/lib/dashboard/kept-rows'
import {
  changeIsHeavy,
  dashboardSearchText,
  firstAdjustedRow,
  growthTally,
  payerOf,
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
  DashboardRowCount,
  DashboardRowMatch,
  DashboardRowNewest,
  DashboardSeed,
  DashboardSqlAsked,
  DashboardSqlChange,
  DashboardSqlClause,
  DashboardSqlCount,
  DashboardSqlCursor,
  DashboardSqlDatabase,
  DashboardRemovedRecord,
  DashboardSqlInserted,
  DashboardSqlRecord,
  DashboardSqlResult,
  DashboardSqlStatement,
  DashboardSqlValue,
  DashboardStore,
  DashboardWalk,
} from '#api/types/interfaces/dashboard'
import type { DashboardFieldValue, DashboardRows } from '#api/types/types/dashboard'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'

const pathOf = (field: string): string => {
  const safe = field
    .split(DASHBOARD_SQL_PATH_SEPARATOR)
    .every((part) => DASHBOARD_SQL_FIELD.test(part))
  if (!safe) throw new Error(`The field ${field} cannot be used in a query.`)
  return `'$.${field}'`
}

const fieldSql = (field: string): string => `json_extract(data, ${pathOf(field)}) = ?`

const atMostSql = (field: string): string => `json_extract(data, ${pathOf(field)}) <= ?`

const amongSql = (field: string): string =>
  `json_extract(data, ${pathOf(field)}) IN ${DASHBOARD_SQL.LISTED}`

const holdingSql = (field: string): string =>
  `EXISTS (SELECT 1 FROM json_each(data, ${pathOf(field)}) AS part WHERE part.value IN ${DASHBOARD_SQL.LISTED})`

const containingSql = (field: string): string =>
  `EXISTS (SELECT 1 FROM json_each(?) AS part WHERE instr(json_extract(data, ${pathOf(field)}), part.value) > 0)`

const listedClauses = (
  lists: Record<string, readonly string[]> | undefined,
  sql: (field: string) => string,
): DashboardSqlClause[] =>
  Object.entries(lists ?? {}).map(([field, values]) => ({
    sql: sql(field),
    values: [JSON.stringify(values)],
  }))

const matchOf = (
  collection: DashboardCollection,
  query: DashboardRowMatch,
): DashboardSqlClause => {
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
  for (const [field, most] of Object.entries(query.atMost ?? {})) {
    parts.push(atMostSql(field))
    values.push(most)
  }
  const search = query.search?.trim().toLowerCase()
  if (search) {
    parts.push(DASHBOARD_SQL.SEARCH)
    values.push(search)
  }
  const { words, linked, either } = query
  if (words && words.all.length > 0) {
    parts.push(DASHBOARD_SQL.EVERY_WORD)
    values.push(JSON.stringify(words.all))
  }
  if (words && words.none.length > 0) {
    parts.push(DASHBOARD_SQL.NO_WORD)
    values.push(JSON.stringify(words.none))
  }
  const listed = [
    ...listedClauses(query.among, amongSql),
    ...listedClauses(query.holding, holdingSql),
    ...listedClauses(query.containing, containingSql),
  ]
  for (const clause of listed) {
    parts.push(clause.sql)
    values.push(...clause.values)
  }
  if (linked) {
    const inner = matchOf(linked.collection, linked.match)
    parts.push(
      `${DASHBOARD_SQL.LINKED}${inner.sql}${DASHBOARD_SQL.AND}json_extract(data, ${pathOf(linked.field)})${DASHBOARD_SQL.LINKED_TO}`,
    )
    values.push(...inner.values)
  }
  if (either) {
    const ways = either.map((way) => matchOf(collection, way))
    const sql = ways.map((way) => `(${way.sql})`).join(DASHBOARD_SQL.OR)
    parts.push(`(${sql || DASHBOARD_SQL.NEVER})`)
    values.push(...ways.flatMap((way) => way.values))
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

const rowsSql = (without: readonly string[] = []): string =>
  without.length === 0
    ? DASHBOARD_SQL.ROWS
    : [
        DASHBOARD_SQL.ROWS_WITHOUT,
        ...without.map((field) => `, ${pathOf(field)}, NULL`),
        DASHBOARD_SQL.ROWS_WITHOUT_FROM,
      ].join('')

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
  const pairs = [`${pathOf(DASHBOARD_SQL_UPDATED_PATH)}, MAX(?, ${DASHBOARD_SQL_MOVED_ON})`]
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

const wrote = (result: DashboardSqlResult<unknown> | undefined): boolean =>
  (result?.results.length ?? 0) > 0

const totalOf = (result: DashboardSqlResult<unknown> | undefined): number =>
  ((result?.results ?? []) as DashboardSqlCount[])[0]?.total ?? 0

const limitOf = (limit: number): number =>
  limit > DASHBOARD_SQL_LIMIT_MAX ? DASHBOARD_SQL_NO_LIMIT : limit

const inChunks = <Item>(items: Item[], size: number): Item[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, place) =>
    items.slice(place * size, (place + 1) * size),
  )

const rawStore = (db: DashboardSqlDatabase): DashboardStore => {
  const growth = growthTally()

  const noted = <Answer extends DashboardSqlResult<unknown> | undefined>(answer: Answer): Answer => {
    growth.sized(answer?.meta?.size_after)
    return answer
  }

  const added = (
    collection: DashboardCollection,
    row: DashboardRow,
    answer: DashboardSqlResult<unknown> | undefined,
  ): void => growth.add(payerOf(collection, row), totalOf(noted(answer)))

  const written = (
    sql: string,
    collection: DashboardCollection,
    row: DashboardRow,
  ): DashboardSqlStatement => {
    const { search, data } = rowTextsOf(collection, row)
    return db
      .prepare(sql)
      .bind(collection, row.workspaceId, row.id, row.createdAt, row.updatedAt, search, data)
  }
  const upsert = (collection: DashboardCollection, row: DashboardRow): DashboardSqlStatement =>
    written(DASHBOARD_SQL.UPSERT, collection, row)

  const measured = async (
    collection: DashboardCollection,
    changes: DashboardSqlChange[],
  ): Promise<(DashboardSqlResult<unknown> | undefined)[]> => {
    const answers = await db.batch(
      changes.flatMap(({ workspaceId, id, heavy, statement }) =>
        heavy
          ? [db.prepare(DASHBOARD_SQL.SIZE).bind(collection, workspaceId, id), statement]
          : [statement],
      ),
    )
    const told = answers.values()
    return changes.map(({ payer, heavy }) => {
      const before = heavy ? totalOf(told.next().value) : 0
      const answer = noted(told.next().value)
      if (heavy) growth.add(payer, totalOf(answer) - before)
      return answer
    })
  }

  const rewriting = (
    collection: DashboardCollection,
    row: DashboardRow,
    when?: Record<string, DashboardFieldValue>,
  ): DashboardSqlChange => {
    const holds = holdsOf({ at: row.updatedAt, when })
    const texts = rowTextsOf(collection, row)
    const moves = DASHBOARD_MOVING_COLLECTIONS.includes(collection)
    const sql = moves ? DASHBOARD_SQL.REPLACE_MOVED : DASHBOARD_SQL.REPLACE
    return {
      workspaceId: row.workspaceId,
      id: row.id,
      payer: payerOf(collection, row),
      heavy: textsAreHeavy(texts),
      statement: db
        .prepare(`${sql}${holds.sql}${DASHBOARD_SQL.RETURNING_TOTAL}`)
        .bind(
          ...(moves ? [row.createdAt] : []),
          row.updatedAt,
          texts.search,
          texts.data,
          collection,
          row.workspaceId,
          row.id,
          ...holds.values,
        ),
    }
  }

  const adjusting = (
    collection: DashboardCollection,
    workspaceId: string,
    id: string,
    change: DashboardAmendment,
    returning: string = DASHBOARD_SQL.RETURNING_TOTAL,
  ): DashboardSqlChange => {
    const changed = changeOf(change)
    const holds = holdsOf(change)
    return {
      workspaceId,
      id,
      payer: workspaceId,
      heavy: changeIsHeavy(change),
      statement: db
        .prepare(
          `${DASHBOARD_SQL.CHANGE}${changed.sql}${DASHBOARD_SQL.KEY}${holds.sql}${returning}`,
        )
        .bind(change.at, ...changed.values, collection, workspaceId, id, ...holds.values),
    }
  }

  const searchedAgain = async (
    collection: DashboardCollection,
    row: DashboardRow,
    { set }: DashboardAmendment,
  ): Promise<void> => {
    const fields = DASHBOARD_SEARCH_FIELDS[collection]
    if (!fields.some((field) => field in (set ?? {}))) return
    const when = Object.fromEntries(
      fields.flatMap((field) => {
        const value: unknown = Reflect.get(row, field)
        return typeof value === 'string' ? [[field, value]] : []
      }),
    )
    const holds = holdsOf({ at: row.updatedAt, when })
    await db
      .prepare(`${DASHBOARD_SQL.SEARCH_AGAIN}${DASHBOARD_SQL.KEY}${holds.sql}`)
      .bind(rowTextsOf(collection, row).search, collection, row.workspaceId, row.id, ...holds.values)
      .run()
  }

  const asked = <Name extends DashboardCollection>(
    collection: Name,
    query: DashboardQuery,
  ): DashboardSqlAsked<DashboardRows[Name]> => {
    const match = matchOf(collection, query)
    const cursor = cursorOf(collection, query)
    const oldest = cursor ? cursor.oldest : Boolean(query.oldestFirst)
    const order = oldest ? DASHBOARD_SQL.OLDEST : DASHBOARD_SQL.NEWEST
    const where = cursor ? `${match.sql}${DASHBOARD_SQL.AND}${cursor.sql}` : match.sql
    return {
      match,
      statement: db
        .prepare(`${rowsSql(query.without)}${where}${order}`)
        .bind(...match.values, ...(cursor?.values ?? []), limitOf(query.limit), query.offset),
      rowsIn: (found) => {
        const records = (found?.results ?? []) as DashboardSqlRecord[]
        const rows = records.flatMap((record) => rowOf<DashboardRows[Name]>(record) ?? [])
        return cursor?.backwards ? rows.toReversed() : rows
      },
    }
  }

  const one = async <Name extends DashboardCollection>(
    collection: Name,
    workspaceId: string,
    id: string,
  ): Promise<DashboardRows[Name] | null> =>
    rowOf<DashboardRows[Name]>(
      await db.prepare(DASHBOARD_SQL.ONE).bind(collection, workspaceId, id).first<DashboardSqlRecord>(),
    )

  return {
    kind: DASHBOARD_STORE_KINDS.D1,
    growth,
    async list<Name extends DashboardCollection>(collection: Name, query: DashboardQuery) {
      const { match, statement, rowsIn } = asked(collection, query)
      const [found, counted] = await db.batch([
        statement,
        db.prepare(`${DASHBOARD_SQL.COUNT}${match.sql}`).bind(...match.values),
      ])
      return { rows: rowsIn(found), total: totalOf(counted) } as DashboardPage<DashboardRows[Name]>
    },
    async rows<Name extends DashboardCollection>(collection: Name, query: DashboardQuery) {
      const { statement, rowsIn } = asked(collection, query)
      return rowsIn(await statement.all<DashboardSqlRecord>())
    },
    async counts(collection: DashboardCollection, field: string, query: DashboardRowMatch) {
      const match = matchOf(collection, query)
      const { results } = await db
        .prepare(
          `${DASHBOARD_SQL.EACH}${pathOf(field)}${DASHBOARD_SQL.EACH_COUNT}${match.sql}${DASHBOARD_SQL.EACH_COUNTED}`,
        )
        .bind(...match.values)
        .all<DashboardRowCount>()
      return results.flatMap(({ value, total }) =>
        typeof value === 'string' ? [{ value, total }] : [],
      )
    },
    async newest(collection: DashboardCollection, field: string, query: DashboardRowMatch) {
      const match = matchOf(collection, query)
      const { results } = await db
        .prepare(
          `${DASHBOARD_SQL.EACH}${pathOf(field)}${DASHBOARD_SQL.EACH_NEWEST}${match.sql}${DASHBOARD_SQL.EACH_LATEST}`,
        )
        .bind(...match.values)
        .all<DashboardRowNewest>()
      return results.flatMap(({ value, id }) => (typeof value === 'string' ? [{ value, id }] : []))
    },
    get: one,
    recent: one,
    async getMany<Name extends DashboardCollection>(
      collection: Name,
      workspaceId: string,
      ids: string[],
    ) {
      const answers = await Promise.all(
        inChunks([...new Set(ids)], DASHBOARD_SQL_HELD_VALUES).map((chunk) => {
          const marks = chunk.map(() => DASHBOARD_SQL_MARK).join(DASHBOARD_SQL_LIST)
          return db
            .prepare(`${DASHBOARD_SQL.MANY}${marks})`)
            .bind(collection, workspaceId, ...chunk)
            .all<DashboardSqlRecord>()
        }),
      )
      return answers.flatMap(({ results }) =>
        results.flatMap((record) => rowOf<DashboardRows[Name]>(record) ?? []),
      )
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
      added(collection, row, await upsert(collection, row).all())
      return row
    },
    async putMany<Name extends DashboardCollection>(collection: Name, rows: DashboardRows[Name][]) {
      for (let start = 0; start < rows.length; start += DASHBOARD_SQL_BATCH) {
        const chunk = rows.slice(start, start + DASHBOARD_SQL_BATCH)
        const answers = await db.batch(chunk.map((row) => upsert(collection, row)))
        for (const [place, row] of chunk.entries()) added(collection, row, answers[place])
      }
    },
    async replace<Name extends DashboardCollection>(
      collection: Name,
      row: DashboardRows[Name],
      when?: Record<string, DashboardFieldValue>,
    ) {
      const [answer] = await measured(collection, [rewriting(collection, row, when)])
      return wrote(answer) ? row : null
    },
    async replaceMany<Name extends DashboardCollection>(
      collection: Name,
      rows: DashboardRows[Name][],
    ) {
      for (let start = 0; start < rows.length; start += DASHBOARD_SQL_BATCH) {
        await measured(
          collection,
          rows.slice(start, start + DASHBOARD_SQL_BATCH).map((row) => rewriting(collection, row)),
        )
      }
    },
    async insert<Name extends DashboardCollection>(collection: Name, row: DashboardRows[Name]) {
      const answer = await written(DASHBOARD_SQL.INSERT_NEW, collection, row).all()
      added(collection, row, answer)
      return wrote(answer)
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
              ...chunk.flatMap((row) => {
                const { search, data } = rowTextsOf(collection, row)
                return [
                  collection,
                  row.workspaceId,
                  row.id,
                  row.createdAt,
                  row.updatedAt,
                  search,
                  data,
                ]
              }),
            ),
        )
      }
      const inserted: string[] = []
      const payers = new Map(rows.map((row) => [row.id, payerOf(collection, row)]))
      for (let start = 0; start < statements.length; start += DASHBOARD_SQL_BATCH) {
        const answers = await db.batch(statements.slice(start, start + DASHBOARD_SQL_BATCH))
        for (const answer of answers) {
          for (const { id, total } of (noted(answer).results ?? []) as DashboardSqlInserted[]) {
            growth.add(payers.get(id) ?? null, total)
            inserted.push(id)
          }
        }
      }
      return inserted
    },
    async held(collection: DashboardCollection, workspaceId: string, field: string, values: string[]) {
      const path = pathOf(field)
      const answers = await Promise.all(
        inChunks(values, DASHBOARD_SQL_HELD_VALUES).map((chunk) => {
          const marks = chunk.map(() => DASHBOARD_SQL_MARK).join(DASHBOARD_SQL_LIST)
          return db
            .prepare(
              `${DASHBOARD_SQL.HELD}${path}${DASHBOARD_SQL.HELD_FROM}json_extract(data, ${path}) IN (${marks})`,
            )
            .bind(collection, workspaceId, ...chunk)
            .all<DashboardSqlValue>()
        }),
      )
      return answers.flatMap(({ results }) => results.flatMap(({ value }) => value ?? []))
    },
    async claimDue<Name extends DashboardCollection>(
      collection: Name,
      before: number,
      until: number,
      limit: number,
      step?: string,
    ) {
      const { CLAIM_DUE, CLAIM_RETRY, CLAIM_STEP } = DASHBOARD_SQL
      const due = collection === DASHBOARD_COLLECTIONS.WEBHOOK_DELIVERIES ? CLAIM_RETRY : CLAIM_DUE
      const claim = step
        ? db.prepare(CLAIM_STEP).bind(until, collection, before, limit, step)
        : db.prepare(due).bind(until, collection, before, limit)
      const claimed = await claim.all<DashboardSqlRecord>()
      return rowsInTurns(
        noted(claimed).results.flatMap((record) => rowOf<DashboardRows[Name]>(record) ?? []),
      )
    },
    async adjust<Name extends DashboardCollection>(
      collection: Name,
      workspaceId: string,
      id: string,
      change: DashboardAdjustment,
      create?: DashboardRows[Name],
    ) {
      if (!create) {
        const [answer] = await measured(collection, [
          adjusting(collection, workspaceId, id, change),
        ])
        return wrote(answer)
      }
      const changed = changeOf(change)
      const made = firstAdjustedRow(create, change)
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
    async adjustMany(
      collection: DashboardCollection,
      workspaceId: string,
      changes: Record<string, DashboardAmendment>,
    ) {
      const entries = Object.entries(changes)
      const there: string[] = []
      for (let start = 0; start < entries.length; start += DASHBOARD_SQL_BATCH) {
        const chunk = entries.slice(start, start + DASHBOARD_SQL_BATCH)
        const results = await measured(
          collection,
          chunk.map(([id, change]) => adjusting(collection, workspaceId, id, change)),
        )
        there.push(...chunk.flatMap(([id], index) => (wrote(results[index]) ? [id] : [])))
      }
      return there
    },
    async amend<Name extends DashboardCollection>(
      collection: Name,
      workspaceId: string,
      id: string,
      change: DashboardAmendment,
    ) {
      const [answer] = await measured(collection, [
        adjusting(collection, workspaceId, id, change, DASHBOARD_SQL.RETURNING),
      ])
      const [record] = (answer?.results ?? []) as DashboardSqlRecord[]
      const row = rowOf<DashboardRows[Name]>(record)
      if (row) await searchedAgain(collection, row, change)
      return row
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
    async removeMany(collection: DashboardCollection, workspaceId: string, ids: string[]) {
      const answers = await Promise.all(
        inChunks([...new Set(ids)], DASHBOARD_SQL_HELD_VALUES).map((chunk) => {
          const marks = chunk.map(() => DASHBOARD_SQL_MARK).join(DASHBOARD_SQL_LIST)
          return db
            .prepare(`${DASHBOARD_SQL.REMOVE_MANY}${marks}${DASHBOARD_SQL.RETURNING_ID}`)
            .bind(collection, workspaceId, ...chunk)
            .all<DashboardRemovedRecord>()
        }),
      )
      return answers.flatMap(({ results }) => results.map(({ id }) => id))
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
    async removeWhere(collection: DashboardCollection, query: DashboardRowMatch) {
      const match = matchOf(collection, query)
      const result = await db
        .prepare(`${DASHBOARD_SQL.REMOVE_WHERE}${match.sql}`)
        .bind(...match.values)
        .run()
      return changesOf(result)
    },
    async adjustWhere(
      collection: DashboardCollection,
      query: DashboardRowMatch,
      change: DashboardAdjustment,
    ) {
      const match = matchOf(collection, query)
      const changed = changeOf(change)
      const result = await db
        .prepare(`${DASHBOARD_SQL.CHANGE}${changed.sql}${DASHBOARD_SQL.WHERE}${match.sql}`)
        .bind(change.at, ...changed.values, ...match.values)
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
  const kept = keptRows()
  let ready: Promise<void> | undefined
  const prepared = (): Promise<void> => {
    if (!seed) return Promise.resolve()
    ready ??= seedWhenEmpty(raw, seed).catch((error: unknown) => {
      ready = undefined
      throw error
    })
    return ready
  }

  const isKept = (collection: DashboardCollection): boolean =>
    collection === DASHBOARD_KEPT_COLLECTION

  const whileWriting = async <Answer>(
    collection: DashboardCollection,
    ids: string[],
    write: () => Promise<Answer>,
    rowAfter: (answer: Answer) => DashboardRow | null = () => null,
  ): Promise<Answer> => {
    if (!isKept(collection)) return write()
    const writings = [...new Set(ids)].map((id) => ({ id, asked: kept.writing(id) }))
    let after: DashboardRow | null = null
    try {
      const answer = await write()
      after = rowAfter(answer)
      return answer
    } finally {
      const text = after ? JSON.stringify(after) : null
      for (const { id, asked } of writings) kept.wrote(id, asked, text)
    }
  }

  const read = async <Name extends DashboardCollection>(
    collection: Name,
    workspaceId: string,
    id: string,
  ): Promise<DashboardRows[Name] | null> => {
    await prepared()
    if (!isKept(collection)) return raw.get(collection, workspaceId, id)
    const asked = kept.asked()
    const row = await raw.get(collection, workspaceId, id)
    if (row) kept.keep(id, JSON.stringify(row), asked)
    return row
  }

  return {
    kind: raw.kind,
    growth: raw.growth,
    list: async (collection, query) => {
      await prepared()
      return raw.list(collection, query)
    },
    get: read,
    recent: async <Name extends DashboardCollection>(
      collection: Name,
      workspaceId: string,
      id: string,
    ) => {
      const text = isKept(collection) && id === workspaceId ? kept.text(id) : null
      return text === null
        ? read(collection, workspaceId, id)
        : (JSON.parse(text) as DashboardRows[Name])
    },
    rows: async (collection, query) => {
      await prepared()
      return raw.rows(collection, query)
    },
    counts: async (collection, field, match) => {
      await prepared()
      return raw.counts(collection, field, match)
    },
    newest: async (collection, field, match) => {
      await prepared()
      return raw.newest(collection, field, match)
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
      return whileWriting(collection, [row.id], () => raw.put(collection, row))
    },
    putMany: async (collection, rows) => {
      await prepared()
      return whileWriting(
        collection,
        rows.map((row) => row.id),
        () => raw.putMany(collection, rows),
      )
    },
    replace: async (collection, row, when) => {
      await prepared()
      return whileWriting(collection, [row.id], () => raw.replace(collection, row, when))
    },
    replaceMany: async (collection, rows) => {
      await prepared()
      return whileWriting(
        collection,
        rows.map((row) => row.id),
        () => raw.replaceMany(collection, rows),
      )
    },
    insert: async (collection, row) => {
      await prepared()
      return whileWriting(collection, [row.id], () => raw.insert(collection, row))
    },
    insertMany: async (collection, rows) => {
      await prepared()
      return whileWriting(
        collection,
        rows.map((row) => row.id),
        () => raw.insertMany(collection, rows),
      )
    },
    held: async (collection, workspaceId, field, values) => {
      await prepared()
      return raw.held(collection, workspaceId, field, values)
    },
    claimDue: async (collection, before, until, limit, step) => {
      await prepared()
      return raw.claimDue(collection, before, until, limit, step)
    },
    adjust: async (collection, workspaceId, id, change, create) => {
      await prepared()
      return whileWriting(collection, [id], () =>
        raw.adjust(collection, workspaceId, id, change, create),
      )
    },
    adjustMany: async (collection, workspaceId, changes) => {
      await prepared()
      return whileWriting(collection, Object.keys(changes), () =>
        raw.adjustMany(collection, workspaceId, changes),
      )
    },
    amend: async (collection, workspaceId, id, change) => {
      await prepared()
      return whileWriting(
        collection,
        [id],
        () => raw.amend(collection, workspaceId, id, change),
        (row) => row,
      )
    },
    walk: async (collection, walk) => {
      await prepared()
      return raw.walk(collection, walk)
    },
    remove: async (collection, workspaceId, id) => {
      await prepared()
      return whileWriting(collection, [id], () => raw.remove(collection, workspaceId, id))
    },
    removeMany: async (collection, workspaceId, ids) => {
      await prepared()
      return whileWriting(collection, ids, () => raw.removeMany(collection, workspaceId, ids))
    },
    removeBefore: async (collection, before, limit) => {
      await prepared()
      return raw.removeBefore(collection, before, limit)
    },
    removeWorkspace: async (workspaceId) => {
      await prepared()
      return whileWriting(DASHBOARD_KEPT_COLLECTION, [workspaceId], () =>
        raw.removeWorkspace(workspaceId),
      )
    },
    removeMatching: async (collection, field, value) => {
      await prepared()
      const removed = await raw.removeMatching(collection, field, value)
      if (isKept(collection)) kept.forget()
      return removed
    },
    removeWhere: async (collection, match) => {
      await prepared()
      const removed = await raw.removeWhere(collection, match)
      if (isKept(collection)) kept.forget()
      return removed
    },
    adjustWhere: async (collection, match, change) => {
      await prepared()
      const adjusted = await raw.adjustWhere(collection, match, change)
      if (isKept(collection)) kept.forget()
      return adjusted
    },
  }
}
