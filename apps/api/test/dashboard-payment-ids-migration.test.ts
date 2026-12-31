import { describe, expect, test } from 'bun:test'
import { Database } from 'bun:sqlite'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const FOLDER = join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations')
const MOVE = '0061_payment_ids.sql'
const FOREIGN = '3f1c2b9e-6d0a-4a55-9a4b-0d8f5f2f7c11'

const row = (db: Database, collection: string, id: string, data: Record<string, unknown>) =>
  db
    .query(
      'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
    .run(collection, 'ws_a', id, 1, 1, '', JSON.stringify({ id, workspaceId: 'ws_a', createdAt: 1, updatedAt: 1, ...data }))

const read = (db: Database, collection: string): Record<string, any> =>
  Object.fromEntries(
    (db.query('SELECT id, data FROM dashboard_rows WHERE collection = ?').all(collection) as { id: string; data: string }[]).map(
      ({ id, data }) => [id, JSON.parse(data)],
    ),
  )

const moved = (): Database => {
  const db = new Database(':memory:')
  const files = readdirSync(FOLDER).filter((name) => name.endsWith('.sql')).sort()
  const run = (names: string[]) => names.forEach((name) => db.exec(readFileSync(join(FOLDER, name), 'utf8')))
  run(files.filter((name) => name < MOVE))
  const plan = { id: 'free', name: 'Free', renewsAt: 5, limits: {}, toldAt: 3 }
  row(db, 'workspaces', 'old', { name: 'Old', plan: { ...plan, subscriptionId: FOREIGN }, usage: { transactional: 7 }, customerId: FOREIGN })
  row(db, 'workspaces', 'new', { name: 'New', plan: { ...plan, id: 'pro', subscriptionId: 'sub_1' }, usage: {}, customerId: 'cus_1' })
  row(db, 'workspaces', 'none', { name: 'None', plan, usage: {} })
  row(db, 'workspace_orders', 'old', { name: 'Old', planId: 'pro', customerId: FOREIGN })
  row(db, 'workspace_orders', 'new', { name: 'New', planId: 'pro', customerId: 'cus_2' })
  row(db, 'usage_reports', 'old', { customerId: FOREIGN, count: 4, dueAt: 9 })
  row(db, 'usage_reports', 'new', { customerId: 'cus_1', count: 5, dueAt: 9 })
  row(db, 'contacts', 'old', { email: 'ada@example.com', customerId: FOREIGN })
  run(files.filter((name) => name >= MOVE))
  return db
}

describe('the ids of a customer the payment provider does not know', () => {
  test('are taken off a workspace and off an order, which then start a checkout like any other', () => {
    const db = moved()
    const { old, new: kept, none } = read(db, 'workspaces')
    expect('customerId' in old).toBe(false)
    expect(old).toMatchObject({ name: 'Old', usage: { transactional: 7 } })
    expect(old.plan).toEqual({ id: 'free', name: 'Free', renewsAt: 5, limits: {}, toldAt: 3 })
    expect(kept).toMatchObject({ customerId: 'cus_1', plan: { id: 'pro', subscriptionId: 'sub_1' } })
    expect(none.plan.id).toBe('free')
    const orders = read(db, 'workspace_orders')
    expect('customerId' in orders.old).toBe(false)
    expect(orders.old).toMatchObject({ name: 'Old', planId: 'pro' })
    expect(orders.new.customerId).toBe('cus_2')
  })

  test('take their reports of extra emails with them, and nothing else is touched', () => {
    const db = moved()
    expect(Object.keys(read(db, 'usage_reports'))).toEqual(['new'])
    expect(read(db, 'contacts').old.customerId).toBe(FOREIGN)
  })
})
