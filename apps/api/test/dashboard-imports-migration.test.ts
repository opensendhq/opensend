import { describe, expect, test } from 'bun:test'
import { Database } from 'bun:sqlite'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const FOLDER = join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations')
const MOVE = '0020_import_source.sql'

const files = (): string[] =>
  readdirSync(FOLDER)
    .filter((name) => name.endsWith('.sql'))
    .sort()

const row = (db: Database, collection: string, id: string, data: Record<string, unknown>, search = '') =>
  db
    .query(
      'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
    .run(collection, 'ws_a', id, 1, 1, search, JSON.stringify({ id, workspaceId: 'ws_a', createdAt: 1, updatedAt: 1, ...data }))

const read = (db: Database, collection: string, id: string): any => {
  const found = db
    .query('SELECT search, data FROM dashboard_rows WHERE collection = ? AND id = ?')
    .get(collection, id) as { search: string; data: string }
  return { ...JSON.parse(found.data), column: { search: found.search } }
}

const moved = (): Database => {
  const db = new Database(':memory:')
  const all = files()
  for (const file of all.filter((name) => name < MOVE)) db.exec(readFileSync(join(FOLDER, file), 'utf8'))
  row(db, 'imports', 'imp_1', { provider: 'resend', status: 'completed', resources: ['templates'] }, 'resend completed')
  row(db, 'import_refs', 'resend.templates.tpl_1', {
    provider: 'resend',
    kind: 'templates',
    externalId: 'tpl_1',
    localId: 'tpl_here',
    importId: 'imp_1',
  })
  row(db, 'imports', 'imp_2', { source: 'resend', status: 'queued', resources: [] }, 'resend queued')
  row(db, 'webhooks', 'wh_1', { provider: 'kept', format: 'native' })
  for (const file of all.filter((name) => name >= MOVE)) db.exec(readFileSync(join(FOLDER, file), 'utf8'))
  return db
}

describe('the move from provider to source on an import', () => {
  test('names where an import read from as its source, on the import and on what it remembers', () => {
    const db = moved()
    const job = read(db, 'imports', 'imp_1')
    expect(job.source).toBe('resend')
    expect('provider' in job).toBe(false)
    expect(job).toMatchObject({ status: 'completed', resources: ['templates'] })
    expect(job.column.search).toBe('resend completed')
    const ref = read(db, 'import_refs', 'resend.templates.tpl_1')
    expect(ref).toMatchObject({ source: 'resend', kind: 'templates', externalId: 'tpl_1', localId: 'tpl_here' })
    expect('provider' in ref).toBe(false)
  })

  test('leaves a row that is already in the new shape, and every other collection, as it was', () => {
    const db = moved()
    expect(read(db, 'imports', 'imp_2')).toMatchObject({ source: 'resend', status: 'queued' })
    expect(read(db, 'webhooks', 'wh_1').provider).toBe('kept')
  })

  test('changes nothing when it runs a second time', () => {
    const db = moved()
    const before = db.query("SELECT data FROM dashboard_rows WHERE collection IN ('imports', 'import_refs') ORDER BY id").all()
    db.exec(readFileSync(join(FOLDER, MOVE), 'utf8'))
    const after = db.query("SELECT data FROM dashboard_rows WHERE collection IN ('imports', 'import_refs') ORDER BY id").all()
    expect(after).toEqual(before)
  })
})
