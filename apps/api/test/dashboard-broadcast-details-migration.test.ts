import { expect, test } from 'bun:test'
import { Database } from 'bun:sqlite'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const FOLDER = join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations')
const MOVE = '0062_broadcast_details.sql'

test('a broadcast of before says nothing about a wait or a refusal, and one that says something keeps it', () => {
  const db = new Database(':memory:')
  const files = readdirSync(FOLDER).filter((name) => name.endsWith('.sql')).sort()
  const run = (names: string[]) => names.forEach((name) => db.exec(readFileSync(join(FOLDER, name), 'utf8')))
  run(files.filter((name) => name < MOVE))
  const kept = (collection: string, id: string, data: Record<string, unknown>) =>
    db
      .query('INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(collection, 'ws_a', id, 1, 1, '', JSON.stringify(data))
  kept('broadcasts', 'old', { name: 'Old', pausedReason: 'service' })
  kept('broadcasts', 'new', { name: 'New', pausedDetail: 'Later.', failedDetail: 'Refused.' })
  kept('contacts', 'old', { email: 'ada@example.com' })
  run(files.filter((name) => name >= MOVE))
  const rows = db.query('SELECT collection, id, data FROM dashboard_rows ORDER BY collection, id').all() as { data: string }[]
  expect(rows.map(({ data }) => JSON.parse(data))).toEqual([
    { name: 'New', pausedDetail: 'Later.', failedDetail: 'Refused.' },
    { name: 'Old', pausedReason: 'service', pausedDetail: '', failedDetail: '' },
    { email: 'ada@example.com' },
  ])
})
