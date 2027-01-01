import { describe, expect, test } from 'bun:test'
import { DASHBOARD_BODY_FIELDS } from '#api/constants/dashboard'
import { DASHBOARD_BODY_APART_FROM, DASHBOARD_BODY_LOST } from '#api/constants/dashboard-bodies'
import { adminEmail } from '#api/lib/admin/sends'
import { memoryFiles } from '#api/lib/dashboard/files'
import { bodiesPrefixOf, removeBodiesOf } from '#api/lib/dashboard/mail-body'
import { dashboardStoreFor } from '#api/lib/dashboard/store'
import { storeWithBodies } from '#api/lib/dashboard/store-bodies'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardFilesPort } from '#api/types/interfaces/dashboard-images'

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(),
  d1: () => d1DashboardStore(sqliteD1()),
}
const FROM = 100
const NOW = Date.UTC(2027, 0, 1)
const HTML = `<p>${'Grüße, 漢字 and a "quote" '.repeat(20)}</p>`
const TEXT = 'Hello there. '.repeat(20)

const email = (id: string, extra = {}): any => ({
  id,
  workspaceId: 'ws_one',
  createdAt: NOW,
  updatedAt: NOW,
  from: 'hello@example.com',
  to: ['ada@example.com'],
  cc: [],
  bcc: [],
  subject: 'Welcome',
  html: HTML,
  text: TEXT,
  status: 'queued',
  mode: 'live',
  domain: 'example.com',
  providerId: `prov_${id}`,
  events: [],
  dueAt: NOW,
  ...extra,
})

const worldOf = (kind: string) => {
  const inner = STORES[kind]!()
  const held = memoryFiles()
  const puts: string[] = []
  const gets: string[] = []
  const faults = { put: 0, get: 0 }
  const files: DashboardFilesPort = {
    ...held,
    put: async (key, ...rest) => {
      if (faults.put > 0) {
        faults.put -= 1
        throw new Error('the bucket is down')
      }
      puts.push(key)
      await held.put(key, ...rest)
    },
    get: async (key) => {
      if (faults.get > 0) {
        faults.get -= 1
        throw new Error('the bucket is down')
      }
      gets.push(key)
      return held.get(key)
    },
  }
  return { inner, files, puts, gets, faults, store: storeWithBodies(inner, files, FROM) }
}

describe.each(Object.keys(STORES))('the texts of emails, on the %s store', (kind) => {
  test.each(['emails', 'inbound'] as const)('%s: the row keeps a key, and every read gives the text back', async (name) => {
    const { inner, store, puts } = worldOf(kind)
    const given = email('one')
    expect(await store.put(name, given)).toMatchObject({ html: HTML, text: TEXT })
    const bare: any = await inner.get(name, 'ws_one', 'one')
    expect([bare.html, bare.text]).toEqual([null, null])
    expect(bare.bodyKey).toStartWith(`bodies/ws_one/${name}/one/`)
    expect(puts).toEqual([bare.bodyKey])
    const query = { workspaceId: 'ws_one', limit: 10, offset: 0 }
    const reads: any[] = [
      await store.get(name, 'ws_one', 'one'),
      await store.recent(name, 'ws_one', 'one'),
      (await store.getMany(name, 'ws_one', ['one']))[0],
      await store.find(name, 'providerId', 'prov_one'),
      (await store.findMany(name, 'providerId', 'prov_one'))[0],
      (await store.rows(name, query))[0],
      (await store.list(name, query)).rows[0],
      await store.amend(name, 'ws_one', 'one', { at: NOW + 1, set: { status: 'sent' } }),
      (await store.claimDue('inbound', NOW + 1, NOW + 2, 5))[0] ?? { html: HTML, text: TEXT },
    ]
    for (const read of reads) expect(read).toMatchObject({ html: HTML, text: TEXT })
  })

  test('a list that leaves the texts out asks the file store for nothing', async () => {
    const { store, gets } = worldOf(kind)
    await store.insertMany('emails', [email('one'), email('two'), email('small', { html: null, text: 'Hi' })])
    const query = { workspaceId: 'ws_one', limit: 10, offset: 0, without: DASHBOARD_BODY_FIELDS }
    const [listed, rows, many] = [
      (await store.list('emails', query)).rows,
      await store.rows('emails', query),
      await store.getMany('emails', 'ws_one', ['one', 'two', 'small'], DASHBOARD_BODY_FIELDS),
    ]
    for (const found of [listed, rows, many]) {
      expect(found.map((row) => [row.html, row.text])).toEqual([[null, null], [null, null], [null, null]])
    }
    expect(gets).toEqual([])
  })

  test('a short text, an email with none and another collection stay as they are', async () => {
    const { inner, store, puts } = worldOf(kind)
    await store.putMany('emails', [email('short', { html: null, text: 'Hi' }), email('none', { html: null, text: null })])
    await store.put('templates', email('tem') as any)
    expect(puts).toEqual([])
    expect(await inner.get('emails', 'ws_one', 'short')).toEqual(email('short', { html: null, text: 'Hi' }))
    expect(await store.get('emails', 'ws_one', 'none')).toMatchObject({ html: null, text: null })
    expect(await inner.get('templates', 'ws_one', 'tem')).toMatchObject({ html: HTML })
  })

  test('a row written before the texts moved reads as it did, and moves when it is next written', async () => {
    const { inner, store, puts } = worldOf(kind)
    await inner.put('emails', email('old'))
    const row = await store.get('emails', 'ws_one', 'old')
    expect(row).toMatchObject({ html: HTML, text: TEXT })
    await store.replace('emails', { ...row!, updatedAt: NOW + 5 })
    expect(puts).toHaveLength(1)
    expect(await inner.get('emails', 'ws_one', 'old')).toMatchObject({ html: null, text: null })
    expect(await store.get('emails', 'ws_one', 'old')).toMatchObject({ html: HTML, text: TEXT })
  })

  test('writing a row again stores its text once, and a new text under a new key', async () => {
    const { store, puts } = worldOf(kind)
    await store.put('emails', email('one'))
    const row = (await store.get('emails', 'ws_one', 'one'))!
    await store.replace('emails', { ...row, updatedAt: NOW + 1, status: 'sent' })
    expect(puts).toHaveLength(1)
    await store.replace('emails', { ...row, updatedAt: NOW + 2, html: `${HTML}!` })
    expect(new Set(puts).size).toBe(2)
    expect(await store.get('emails', 'ws_one', 'one')).toMatchObject({ html: `${HTML}!`, text: TEXT })
  })

  test('an email written anew after it was deleted has its text again', async () => {
    const { store } = worldOf(kind)
    await store.put('emails', email('one'))
    const row = (await store.get('emails', 'ws_one', 'one'))!
    await store.remove('emails', 'ws_one', 'one')
    await store.put('emails', row)
    expect(await store.get('emails', 'ws_one', 'one')).toMatchObject({ html: HTML, text: TEXT })
  })

  test('a change of one part keeps the other', async () => {
    const { inner, store } = worldOf(kind)
    await store.put('emails', email('one'))
    const changed = { at: NOW + 1, when: { status: 'queued' }, set: { html: `${HTML}?`, status: 'sent' } }
    expect(await store.amend('emails', 'ws_one', 'one', changed)).toMatchObject({ html: `${HTML}?`, text: TEXT, status: 'sent' })
    expect(await inner.get('emails', 'ws_one', 'one')).toMatchObject({ html: null, text: null })
    expect(await store.get('emails', 'ws_one', 'one')).toMatchObject({ html: `${HTML}?`, text: TEXT })
    expect(await store.amend('emails', 'ws_one', 'one', { ...changed, set: { html: 'lost' } })).toBeNull()
    expect(await store.get('emails', 'ws_one', 'one')).toMatchObject({ html: `${HTML}?`, text: TEXT })
  })

  test('a file store that is down loses no email: the text stays in the row', async () => {
    const { inner, store, faults } = worldOf(kind)
    faults.put = 1
    await store.insertMany('emails', [email('one'), email('two')])
    const rows = await inner.getMany('emails', 'ws_one', ['one', 'two'])
    expect(rows.filter((row) => row.html === HTML && !row.bodyKey)).toHaveLength(1)
    for (const id of ['one', 'two']) {
      expect(await store.get('emails', 'ws_one', id)).toMatchObject({ html: HTML, text: TEXT })
    }
  })

  test('a read is tried again, and a text that is gone is an error, never an empty email', async () => {
    const { inner, files, store, faults } = worldOf(kind)
    await store.put('emails', email('one'))
    faults.get = 2
    expect(await store.get('emails', 'ws_one', 'one')).toMatchObject({ html: HTML })
    faults.get = 3
    await expect(store.get('emails', 'ws_one', 'one')).rejects.toThrow('the bucket is down')
    const row = await inner.get('emails', 'ws_one', 'one')
    await files.remove([row!.bodyKey!])
    await expect(store.get('emails', 'ws_one', 'one')).rejects.toThrow(DASHBOARD_BODY_LOST)
  })

  test('an email deleted between its row and its text is gone, not an error', async () => {
    const { inner, files } = worldOf(kind)
    let store = storeWithBodies(inner, files, FROM)
    await store.put('inbound', email('one') as any)
    store = storeWithBodies(
      inner,
      {
        ...files,
        get: async () => {
          await inner.remove('inbound', 'ws_one', 'one')
          return null
        },
      },
      FROM,
    )
    expect(await store.get('inbound', 'ws_one', 'one')).toBeNull()
  })

  test('deleting an email deletes its text and no other, and closing a workspace deletes them all', async () => {
    const { inner, files, store, puts } = worldOf(kind)
    await store.put('inbound', email('in_1') as any)
    await store.put('inbound', email('in_10') as any)
    await store.put('emails', email('one'))
    await store.put('emails', email('one', { workspaceId: 'ws_one_more' }))
    const there = async () => Promise.all(puts.map(async (key) => Boolean(await files.get(key))))
    expect(await store.remove('inbound', 'ws_one', 'in_1')).toBe(true)
    expect(await there()).toEqual([false, true, true, true])
    expect(await store.removeMany('inbound', 'ws_one', ['in_10'])).toEqual(['in_10'])
    expect(await there()).toEqual([false, false, true, true])
    expect(await inner.get('inbound', 'ws_one', 'in_10')).toBeNull()
    expect(await removeBodiesOf({ files }, 'ws_one')).toBe(1)
    expect(await there()).toEqual([false, false, false, true])
    expect(bodiesPrefixOf('ws_one')).toBe('bodies/ws_one/')
  })
})

describe('the texts of emails in the database', () => {
  test('a sent text still counts as written by its workspace, a received one does not', async () => {
    const { store } = worldOf('d1')
    await store.put('inbound', email('in') as any)
    expect(store.growth.of('ws_one')).toBe(0)
    await store.put('emails', email('one'))
    const written = Buffer.byteLength(JSON.stringify({ html: HTML, text: TEXT }))
    expect(store.growth.of('ws_one')).toBeGreaterThan(written)
  })

  test('our cloud keeps them apart, and a server of one’s own keeps them in its file', async () => {
    const long = { html: HTML.repeat(8), text: TEXT }
    expect(long.html.length).toBeGreaterThan(DASHBOARD_BODY_APART_FROM)
    const keptBy = async (extra: object) => {
      const held = new Map<string, Uint8Array<ArrayBuffer>>()
      const FILES: any = {
        put: async (key: string, body: Uint8Array<ArrayBuffer>) => void held.set(key, body),
        get: async (key: string) => {
          const body = held.get(key)
          return body ? { body: new Response(body).body, size: body.byteLength } : null
        },
      }
      const DB = sqliteD1()
      const store = dashboardStoreFor({ DB, FILES, ...extra } as any)
      await store.put('emails', email('one', long))
      await store.put('emails', email('short', { html: null, text: 'Hi' }))
      expect(await store.get('emails', 'ws_one', 'one')).toMatchObject(long)
      const row = await d1DashboardStore(DB).get('emails', 'ws_one', 'one')
      return { files: [...held.keys()], html: row?.html ?? null, bodyKey: row?.bodyKey ?? null }
    }
    const ours = await keptBy({})
    expect(ours).toEqual({ files: [ours.bodyKey!], html: null, bodyKey: expect.any(String) })
    expect(await keptBy({ SELF_HOSTED: 'on' })).toEqual({ files: [], html: long.html, bodyKey: null })
  })

  test('the admin reads the text of a sent email from the file store, and says so when it cannot', async () => {
    const db = sqliteD1()
    const files = memoryFiles()
    const inner = d1DashboardStore(db)
    await storeWithBodies(inner, files, FROM).put('emails', email('one'))
    await inner.put('emails', email('old'))
    expect(await adminEmail(db, files, 'one')).toMatchObject({ html: HTML, text: TEXT })
    expect(await adminEmail(db, null, 'old')).toMatchObject({ html: HTML, text: TEXT })
    await expect(adminEmail(db, null, 'one')).rejects.toThrow(DASHBOARD_BODY_LOST)
    await expect(adminEmail(db, memoryFiles(), 'one')).rejects.toThrow(DASHBOARD_BODY_LOST)
  })
})
