import { expect, test } from 'bun:test'
import { Database } from 'bun:sqlite'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const FOLDER = join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations')
const MOVE = '0063_mail_outcomes.sql'

test('a letter of before says what became of it, a reminder keeps its day, and a kept mail is about no workspace', () => {
  const db = new Database(':memory:')
  const files = readdirSync(FOLDER).filter((name) => name.endsWith('.sql')).sort()
  const run = (names: string[]) => names.forEach((name) => db.exec(readFileSync(join(FOLDER, name), 'utf8')))
  run(files.filter((name) => name < MOVE))
  const kept = (collection: string, id: string, data: Record<string, unknown>) =>
    db
      .query('INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(collection, 'ws_a', id, 1, 1, '', JSON.stringify(data))
  const letter = { kind: 'usage_near', to: 'ada@example.com', values: { workspace: 'Acme' } }
  const reminder = { kind: 'renewal_ahead', to: '', values: { renews: '1830000000000' } }
  kept('notices', 'a_waiting', { ...letter, dueAt: 5, tries: 1 })
  kept('notices', 'b_sent', { ...letter, dueAt: null, tries: 1 })
  kept('notices', 'c_given_up', { ...letter, dueAt: null, tries: 5 })
  kept('notices', 'd_told', { ...letter, dueAt: null, tries: 1, outcome: 'passed' })
  kept('notices', 'e_reminder', { ...reminder, dueAt: 9, tries: 0 })
  kept('notices', 'f_renewal', { ...reminder, to: 'ada@example.com', dueAt: null, tries: 1 })
  kept('system_mails', 'g_mail', { letter: 'sign-in-code' })
  kept('system_mails', 'h_about', { letter: 'plan-started', aboutWorkspaceId: 'ws_a' })
  kept('contacts', 'i_contact', { to: '', tries: 5 })
  run(files.filter((name) => name >= MOVE))
  const rows = db.query('SELECT id, data FROM dashboard_rows ORDER BY id').all() as { id: string; data: string }[]
  expect(rows.map(({ data }) => JSON.parse(data))).toEqual([
    { ...letter, dueAt: 5, tries: 1, outcome: 'waiting' },
    { ...letter, dueAt: null, tries: 1, outcome: 'sent' },
    { ...letter, dueAt: null, tries: 5, outcome: 'given_up' },
    { ...letter, dueAt: null, tries: 1, outcome: 'passed' },
    { ...reminder, dueAt: 9, tries: 0, outcome: 'waiting', values: { renews: '1830000000000', at: '1830000000000' } },
    { ...reminder, to: 'ada@example.com', dueAt: null, tries: 1, outcome: 'sent' },
    { letter: 'sign-in-code', aboutWorkspaceId: null },
    { letter: 'plan-started', aboutWorkspaceId: 'ws_a' },
    { to: '', tries: 5 },
  ])
})
