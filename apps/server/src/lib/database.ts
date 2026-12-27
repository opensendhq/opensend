import { DASHBOARD_SQL_MIGRATION } from '@repo/api/constants/dashboard-sql'
import { sqliteDatabaseOver } from '@repo/api/lib/dashboard/sqlite-database'
import type { DashboardSqliteDatabase } from '@repo/api/types/interfaces/sqlite-d1'
import { Database } from 'bun:sqlite'
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  SERVER_DATABASE_FILE,
  SERVER_PRAGMAS,
  SERVER_PRIVATE_DIR_MODE,
  SERVER_PRIVATE_FILE_MODE,
} from '#server/constants/server'
import { SERVER_PATHS } from '#server/constants/server-paths'
import type { MigrationRow } from '#server/types/interfaces/server'

export const migrationsFolder = (): string => {
  const packed = join(import.meta.dir, SERVER_PATHS.PACKED_MIGRATIONS)
  return existsSync(packed) ? packed : join(import.meta.dir, SERVER_PATHS.MIGRATIONS)
}

export const applyMigrations = (raw: Database, folder: string): string[] => {
  raw.exec(
    'CREATE TABLE IF NOT EXISTS server_migrations (name TEXT PRIMARY KEY, appliedAt INTEGER NOT NULL) STRICT',
  )
  const done = raw.query('SELECT name FROM server_migrations').all() as MigrationRow[]
  const held = new Set(done.map((row) => row.name))
  const pending = readdirSync(folder)
    .filter((name) => DASHBOARD_SQL_MIGRATION.test(name) && !held.has(name))
    .sort()
  const already = raw.query('SELECT name FROM server_migrations WHERE name = ?1')
  const applied = raw.transaction((name: string, sql: string): boolean => {
    if (already.get(name)) return false
    raw.exec(sql)
    raw.query('INSERT INTO server_migrations (name, appliedAt) VALUES (?1, ?2)').run(name, Date.now())
    return true
  })
  return pending.filter((name) => applied.immediate(name, readFileSync(join(folder, name), 'utf8')))
}

export const openServerDatabase = (dataDir: string): DashboardSqliteDatabase => {
  mkdirSync(dataDir, { recursive: true, mode: SERVER_PRIVATE_DIR_MODE })
  const file = join(dataDir, SERVER_DATABASE_FILE)
  const raw = new Database(file, { create: true })
  chmodSync(file, SERVER_PRIVATE_FILE_MODE)
  for (const pragma of SERVER_PRAGMAS) raw.exec(pragma)
  return sqliteDatabaseOver(raw)
}
