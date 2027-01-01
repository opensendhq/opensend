import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from 'bun:test'
import { Database } from 'bun:sqlite'
import { join } from 'node:path'

const FOLDER = join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations')
const MOVE = '0064_own_tracking.sql'
const ON = { openTracking: true, clickTracking: true }
const OFF = { openTracking: false, clickTracking: false }

test('nothing starts to be counted by itself where a service counted nothing, and everything else keeps its switches', () => {
  const db = new Database(':memory:')
  const files = readdirSync(FOLDER)
    .filter((name) => name.endsWith('.sql'))
    .sort()
  const run = (names: string[]) =>
    names.forEach((name) => db.exec(readFileSync(join(FOLDER, name), 'utf8')))
  run(files.filter((name) => name < MOVE))
  const kept = (
    collection: string,
    workspaceId: string,
    id: string,
    at: number,
    data: Record<string, unknown>,
  ) =>
    db
      .query(
        'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?)',
      )
      .run(collection, workspaceId, id, at, at, '', JSON.stringify({ id, ...ON, ...data }))

  kept('domains', 'ws_open', 'openemail', 100, {
    name: 'send.acme.test',
    platformDomainId: 'send.acme.test',
  })
  kept('domains', 'ws_cloud', 'cloudflare', 100, {
    name: 'acme.test',
    platformDomainId: 'cloudflare:acc:zone:tag',
  })
  kept('domains', 'ws_ses', 'ses', 100, {
    name: 'mail.acme.test',
    platformDomainId: 'ses:eu-central-1:mail.acme.test',
  })
  kept('domains', 'ws_platform', 'platform', 100, {
    name: 'acme.example',
    platformDomainId: 'dom_platform',
  })
  kept('domains', 'ws_platform', 'unlinked', 100, { name: 'new.example', platformDomainId: null })
  kept('broadcasts', 'ws_open', 'draft_before', 50, { status: 'draft' })
  kept('broadcasts', 'ws_open', 'planned_before', 50, { status: 'scheduled' })
  kept('broadcasts', 'ws_open', 'sent_before', 50, { status: 'sent' })
  kept('broadcasts', 'ws_open', 'sent_since', 150, { status: 'sent' })
  kept('broadcasts', 'ws_ses', 'draft_ses', 150, { status: 'draft' })
  kept('broadcasts', 'ws_platform', 'draft_platform', 150, { status: 'draft' })
  kept('contacts', 'ws_open', 'ada', 150, {})

  run(files.filter((name) => name >= MOVE))
  const rows = db.query('SELECT id, data FROM dashboard_rows').all() as {
    id: string
    data: string
  }[]
  const switches = Object.fromEntries(
    rows.map(({ id, data }) => {
      const { openTracking, clickTracking } = JSON.parse(data)
      return [id, { openTracking, clickTracking }]
    }),
  )
  expect(switches).toEqual({
    openemail: OFF,
    cloudflare: OFF,
    ses: ON,
    platform: ON,
    unlinked: ON,
    draft_before: OFF,
    planned_before: OFF,
    sent_before: ON,
    sent_since: OFF,
    draft_ses: ON,
    draft_platform: ON,
    ada: ON,
  })
})
