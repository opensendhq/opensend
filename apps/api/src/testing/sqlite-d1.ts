import { DASHBOARD_SQL_MIGRATION } from '#api/constants/dashboard-sql'
import { sqliteDatabaseOver } from '#api/lib/dashboard/sqlite-database'
import type { DashboardSqliteDatabase } from '#api/types/interfaces/sqlite-d1'
import { Database } from 'bun:sqlite'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const migrationsDir = (): string => join(import.meta.dir, '..', 'db', 'dashboard-migrations')

export const sqliteD1 = (): DashboardSqliteDatabase => {
  const raw = new Database(':memory:')
  const folder = migrationsDir()
  const files = readdirSync(folder)
    .filter((name) => DASHBOARD_SQL_MIGRATION.test(name))
    .sort()
  for (const file of files) raw.exec(readFileSync(join(folder, file), 'utf8'))
  return sqliteDatabaseOver(raw)
}
