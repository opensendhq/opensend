import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from 'bun:test'
import { Database } from 'bun:sqlite'
import { join } from 'node:path'

const FOLDER = join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations')
const MOVE = '0065_extra_limit.sql'

test('every workspace that was there gets no ceiling for its extra emails, one that has a ceiling keeps it, and no other row is touched', () => {
  const db = new Database(':memory:')
  const files = readdirSync(FOLDER)
    .filter((name) => name.endsWith('.sql'))
    .sort()
  const run = (names: string[]) =>
    names.forEach((name) => db.exec(readFileSync(join(FOLDER, name), 'utf8')))
  expect(files).toContain(MOVE)
  run(files.filter((name) => name < MOVE))
  const kept = (collection: string, workspaceId: string, id: string, data: Record<string, unknown>) =>
    db
      .query(
        'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?)',
      )
      .run(collection, workspaceId, id, 100, 100, '', JSON.stringify({ id, ...data }))

  kept('workspaces', 'ws_paid', 'ws_paid', { name: 'Paid', plan: { id: 'pro' }, usage: { extra: 12 } })
  kept('workspaces', 'ws_free', 'ws_free', { name: 'Free', plan: { id: 'free' } })
  kept('workspaces', 'ws_capped', 'ws_capped', { name: 'Capped', plan: { id: 'pro' }, extraLimit: 500 })
  kept('workspaces', 'ws_off', 'ws_off', { name: 'Off', plan: { id: 'pro' }, extraLimit: 0 })
  kept('domains', 'ws_paid', 'dom_1', { name: 'acme.example' })
  kept('contacts', 'ws_paid', 'ada', { email: 'ada@example.com' })

  run(files.filter((name) => name >= MOVE))
  const rows = db.query('SELECT id, updated_at, data FROM dashboard_rows ORDER BY id').all() as {
    id: string
    updated_at: number
    data: string
  }[]
  const after = Object.fromEntries(rows.map(({ id, data }) => [id, JSON.parse(data)]))
  expect(after.ws_paid).toEqual({
    id: 'ws_paid',
    name: 'Paid',
    plan: { id: 'pro' },
    usage: { extra: 12 },
    extraLimit: null,
  })
  expect(after.ws_free).toEqual({ id: 'ws_free', name: 'Free', plan: { id: 'free' }, extraLimit: null })
  expect(after.ws_capped.extraLimit).toBe(500)
  expect(after.ws_off.extraLimit).toBe(0)
  expect('extraLimit' in after.dom_1).toBe(false)
  expect('extraLimit' in after.ada).toBe(false)
  expect(rows.map(({ updated_at }) => updated_at)).toEqual(rows.map(() => 100))

  run([MOVE])
  const again = db.query('SELECT id, data FROM dashboard_rows ORDER BY id').all() as {
    id: string
    data: string
  }[]
  expect(Object.fromEntries(again.map(({ id, data }) => [id, JSON.parse(data)]))).toEqual(after)
})
