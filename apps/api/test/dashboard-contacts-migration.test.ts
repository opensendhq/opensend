import { describe, expect, test } from 'bun:test'
import { Database } from 'bun:sqlite'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const FOLDER = join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations')
const MOVE = '0019_global_contacts.sql'

const files = (): string[] =>
  readdirSync(FOLDER)
    .filter((name) => name.endsWith('.sql'))
    .sort()

const row = (
  db: Database,
  collection: string,
  workspaceId: string,
  id: string,
  createdAt: number,
  updatedAt: number,
  data: Record<string, unknown>,
  search = '',
) =>
  db
    .query(
      'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
    .run(
      collection,
      workspaceId,
      id,
      createdAt,
      updatedAt,
      search,
      JSON.stringify({ id, workspaceId, createdAt, updatedAt, ...data }),
    )

const person = (
  db: Database,
  workspaceId: string,
  id: string,
  audienceId: string,
  email: string,
  at: [number, number],
  extra: Record<string, unknown> = {},
) =>
  row(
    db,
    'contacts',
    workspaceId,
    id,
    at[0],
    at[1],
    {
      audienceId,
      email,
      firstName: '',
      lastName: '',
      status: 'subscribed',
      unsubscribedAt: null,
      properties: {},
      ...extra,
    },
    email.toLowerCase(),
  )

const rows = (db: Database, collection: string, workspaceId: string): any[] =>
  (
    db
      .query('SELECT id, created_at, data FROM dashboard_rows WHERE collection = ? AND workspace_id = ? ORDER BY id')
      .all(collection, workspaceId) as { id: string; created_at: number; data: string }[]
  ).map((record) => ({ ...JSON.parse(record.data), column: { id: record.id, createdAt: record.created_at } }))

const moved = (): Database => {
  const db = new Database(':memory:')
  const all = files()
  for (const file of all.filter((name) => name < MOVE)) db.exec(readFileSync(join(FOLDER, file), 'utf8'))
  row(db, 'workspaces', 'ws_a', 'ws_a', 1, 1, { name: 'A', usage: { received: 3 } })
  row(db, 'workspaces', 'ws_b', 'ws_b', 1, 1, { name: 'B', usage: {} })
  row(db, 'workspaces', 'ws_c', 'ws_c', 1, 1, { name: 'C', usage: {} })
  row(db, 'audiences', 'ws_a', 'aud_1', 10, 10, { name: 'News', contacts: 4, subscribed: 3, unsubscribed: 1 })
  row(db, 'audiences', 'ws_a', 'aud_2', 20, 20, { name: 'Beta', contacts: 2, subscribed: 2, unsubscribed: 0 })
  row(db, 'audiences', 'ws_b', 'aud_9', 30, 30, { name: 'Other', contacts: 1, subscribed: 1, unsubscribed: 0 })
  row(db, 'audiences', 'ws_c', 'aud_seed', 30, 30, { name: 'Shown', contacts: 248, subscribed: 244, unsubscribed: 4 })
  person(db, 'ws_a', 'c1', 'aud_1', 'ada@example.com', [100, 100], { firstName: 'Ada', properties: { plan: 'free' } })
  person(db, 'ws_a', 'c2', 'aud_2', 'ada@example.com', [200, 300], { firstName: 'Ada L', properties: { plan: 'pro' } })
  person(db, 'ws_a', 'c3', 'aud_1', 'grace@example.com', [150, 250], { status: 'unsubscribed', unsubscribedAt: 250 })
  person(db, 'ws_a', 'c4', 'aud_2', 'Grace@Example.com', [160, 160])
  person(db, 'ws_b', 'c5', 'aud_9', 'ada@example.com', [170, 170])
  person(db, 'ws_a', 'c6', 'aud_1', 'ada@example.com', [110, 110])
  person(db, 'ws_a', 'c7', 'aud_1', 'solo@example.com', [400, 400])
  db.exec("UPDATE dashboard_rows SET data = json_remove(data, '$.properties') WHERE id = 'c7'")
  const heard = { kind: 'event', event: 'contact.created', audienceId: 'aud_1' }
  row(db, 'automations', 'ws_a', 'auto_1', 1, 1, { name: 'Welcome', trigger: heard, live: { trigger: heard, settings: {} } })
  row(db, 'automations', 'ws_a', 'auto_2', 1, 1, {
    name: 'Everyone',
    trigger: { kind: 'event', event: 'contact.created' },
    live: null,
  })
  row(db, 'broadcasts', 'ws_a', 'bc_1', 1, 1, { name: 'News', audienceId: 'aud_1' })
  for (const file of all.filter((name) => name >= MOVE)) db.exec(readFileSync(join(FOLDER, file), 'utf8'))
  return db
}

describe('the move to one contact for an address', () => {
  test('makes one contact from the rows an address had, and keeps the newest of what they said', () => {
    const db = moved()
    const people = rows(db, 'contacts', 'ws_a')
    expect(people.map((each) => each.id)).toEqual(['c2', 'c3', 'c7'])
    const [ada, grace, solo] = people
    expect(ada).toMatchObject({
      email: 'ada@example.com',
      firstName: 'Ada L',
      status: 'subscribed',
      unsubscribedAt: null,
      properties: { plan: 'pro' },
      audienceIds: ['aud_1', 'aud_2'],
      topics: {},
      createdAt: 100,
      updatedAt: 300,
    })
    expect(ada.column).toEqual({ id: 'c2', createdAt: 100 })
    expect(ada.audienceId).toBeUndefined()
    expect(grace).toMatchObject({
      email: 'grace@example.com',
      status: 'unsubscribed',
      unsubscribedAt: 250,
      audienceIds: ['aud_1', 'aud_2'],
      createdAt: 150,
    })
    expect(solo).toMatchObject({ email: 'solo@example.com', properties: {}, audienceIds: ['aud_1'], topics: {} })
    expect(rows(db, 'contacts', 'ws_b').map((each) => [each.id, each.audienceIds])).toEqual([['c5', ['aud_9']]])
  })

  test('keeps who is in which audience, once each, under an id made from both', () => {
    const db = moved()
    const held = rows(db, 'memberships', 'ws_a')
    expect(held.map((each) => each.id)).toEqual(['aud_1.c2', 'aud_1.c3', 'aud_1.c7', 'aud_2.c2', 'aud_2.c3'])
    expect(held.every((each) => each.column.id === each.id)).toBe(true)
    expect(held[0]).toMatchObject({ audienceId: 'aud_1', contactId: 'c2', email: 'ada@example.com', status: 'subscribed' })
    expect(held[0].properties).toBeUndefined()
    expect(held[0].unsubscribedAt).toBeUndefined()
    expect(held.filter((each) => each.contactId === 'c3').map((each) => each.status)).toEqual([
      'unsubscribed',
      'unsubscribed',
    ])
    expect(held[0].column.createdAt).toBe(100)
    expect(rows(db, 'memberships', 'ws_b').map((each) => each.id)).toEqual(['aud_9.c5'])
    const search = db
      .query("SELECT search FROM dashboard_rows WHERE collection = 'memberships' AND id = 'aud_2.c3'")
      .get() as { search: string }
    expect(search.search).toBe('grace@example.com')
  })

  test('remembers the ids that went away, so a link in an old email still finds its person', () => {
    const db = moved()
    expect(rows(db, 'contact_aliases', 'ws_a').map((each) => [each.id, each.contactId])).toEqual([
      ['c1', 'c2'],
      ['c4', 'c3'],
      ['c6', 'c2'],
    ])
    expect(rows(db, 'contact_aliases', 'ws_b')).toEqual([])
  })

  test('counts each audience and each workspace again, and leaves a shown number alone', () => {
    const db = moved()
    const audiences = Object.fromEntries(
      [...rows(db, 'audiences', 'ws_a'), ...rows(db, 'audiences', 'ws_b'), ...rows(db, 'audiences', 'ws_c')].map(
        (each) => [each.id, [each.contacts, each.subscribed, each.unsubscribed]],
      ),
    )
    expect(audiences).toEqual({
      aud_1: [3, 2, 1],
      aud_2: [2, 1, 1],
      aud_9: [1, 1, 0],
      aud_seed: [248, 244, 4],
    })
    expect(rows(db, 'workspaces', 'ws_a')[0].usage).toEqual({ received: 3, contacts: 3 })
    expect(rows(db, 'workspaces', 'ws_b')[0].usage).toEqual({ contacts: 1 })
    expect(rows(db, 'workspaces', 'ws_c')[0].usage).toEqual({})
  })

  test('turns "created in an audience" into "joined", and gives a broadcast its topic field', () => {
    const db = moved()
    const [welcome, everyone] = rows(db, 'automations', 'ws_a')
    expect(welcome.trigger.event).toBe('contact.joined')
    expect(welcome.live.trigger.event).toBe('contact.joined')
    expect(everyone.trigger.event).toBe('contact.created')
    expect(everyone.live).toBeNull()
    const [broadcast] = rows(db, 'broadcasts', 'ws_a')
    expect(broadcast.topicId).toBeNull()
    expect('topicId' in broadcast).toBe(true)
  })

  test('reads the people of an audience through its own index, in order, with no sort', () => {
    const db = moved()
    const names = (
      db.query("SELECT name FROM sqlite_master WHERE type = 'index'").all() as { name: string }[]
    ).map((each) => each.name)
    expect(names).toContain('dashboard_rows_members')
    expect(names).not.toContain('dashboard_rows_audience')
    expect(names).not.toContain('dashboard_rows_moving')
    for (const extra of ['', " AND json_extract(data, '$.status') = ?"]) {
      for (const order of ['ASC', 'DESC']) {
        const plan = db
          .query(
            `EXPLAIN QUERY PLAN SELECT data FROM dashboard_rows WHERE collection = ? AND workspace_id = ? AND json_extract(data, '$.audienceId') = ?${extra} ORDER BY created_at ${order}, rowid ${order} LIMIT ? OFFSET ?`,
          )
          .all(...(extra ? ['memberships', 'ws_a', 'aud_1', 'subscribed', 10, 0] : ['memberships', 'ws_a', 'aud_1', 10, 0]))
          .map((step: any) => step.detail)
          .join(' ')
        expect(plan).toContain('dashboard_rows_members')
        expect(plan).not.toContain('TEMP B-TREE')
      }
    }
  })
})
