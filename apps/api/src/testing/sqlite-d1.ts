import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import {
  D1_STATEMENT_BYTES_MAX,
  D1_VALUE_BYTES_MAX,
  D1_VARIABLES_MAX,
  DASHBOARD_SQL,
  DASHBOARD_SQL_MIGRATION,
} from '#api/constants/dashboard-sql'
import { sqliteDatabaseOver } from '#api/lib/dashboard/sqlite-database'
import type {
  DashboardSqliteDatabase,
  DashboardSqlitePlanStep,
} from '#api/types/interfaces/sqlite-d1'
import type { DashboardSqlStatement } from '#api/types/interfaces/dashboard'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'
import { Database } from 'bun:sqlite'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const migrationsDir = (): string => join(import.meta.dir, '..', 'db', 'dashboard-migrations')

const tooLarge = (value: unknown): boolean =>
  typeof value === 'string' && Buffer.byteLength(value) > D1_VALUE_BYTES_MAX

const heldToLimits = (statement: DashboardSqlStatement, sql: string): DashboardSqlStatement => ({
  ...statement,
  bind: (...values) => {
    if (values.length > D1_VARIABLES_MAX) {
      throw new Error(`D1_ERROR: too many SQL variables: SQLITE_ERROR (${values.length}) in ${sql}`)
    }
    if (values.some(tooLarge)) {
      throw new Error(`D1_ERROR: string or blob too big: SQLITE_TOOBIG in ${sql}`)
    }
    return heldToLimits(statement.bind(...values), sql)
  },
})

const withLimitsOfD1 = (database: DashboardSqliteDatabase): DashboardSqliteDatabase => ({
  ...database,
  prepare: (sql) => {
    if (Buffer.byteLength(sql) > D1_STATEMENT_BYTES_MAX) {
      throw new Error(`D1_ERROR: statement too long: SQLITE_TOOBIG in ${sql.slice(0, 200)}`)
    }
    return heldToLimits(database.prepare(sql), sql)
  },
})

export const sqliteD1 = (): DashboardSqliteDatabase => {
  const raw = new Database(':memory:')
  const folder = migrationsDir()
  const files = readdirSync(folder)
    .filter((name) => DASHBOARD_SQL_MIGRATION.test(name))
    .sort()
  for (const file of files) raw.exec(readFileSync(join(folder, file), 'utf8'))
  return withLimitsOfD1(sqliteDatabaseOver(raw))
}

export const claimPlanOf = (
  { raw }: DashboardSqliteDatabase,
  collection: DashboardCollection,
  step?: string,
): string => {
  const { CLAIM_DUE, CLAIM_RETRY, CLAIM_STEP } = DASHBOARD_SQL
  const retry = collection === DASHBOARD_COLLECTIONS.WEBHOOK_DELIVERIES
  const claim = step ? CLAIM_STEP : retry ? CLAIM_RETRY : CLAIM_DUE
  const steps = raw
    .query(`EXPLAIN QUERY PLAN ${claim}`)
    .all(10, collection, 5, 10, ...(step ? [step] : [])) as DashboardSqlitePlanStep[]
  return steps.map(({ detail }) => detail).join('\n')
}
