import { describe, expect, test } from 'bun:test'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import type { DashboardRowMatch, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'
import { claimPlanOf, sqliteD1 } from '#api/testing/sqlite-d1'

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(),
  d1: () => d1DashboardStore(sqliteD1()),
}

const thread = (id: string, createdAt: number, extra: Record<string, unknown> = {}): any => ({
  id,
  workspaceId: 'ws_a',
  createdAt,
  updatedAt: createdAt,
  startedAt: createdAt,
  inboxId: 'inb_1',
  subject: `Thread ${id}`,
  topic: `inb_1/${id}`,
  folder: 'inbox',
  shelf: 'inb_1/inbox',
  waiting: null,
  read: 'yes',
  labelIds: [],
  people: [],
  dueAt: null,
  ...extra,
})

const mail = (id: string, threadId: string, createdAt: number, extra: Record<string, unknown> = {}): any => ({
  id,
  workspaceId: 'ws_a',
  createdAt,
  updatedAt: createdAt,
  inboxId: 'inb_1',
  threadId,
  direction: 'inbound',
  messageId: null,
  subject: 'Hello',
  from: 'Ada <ada@example.com>',
  to: ['support@acme.com'],
  cc: [],
  bcc: [],
  find: { from: 'ada <ada@example.com>', to: 'support@acme.com', cc: '', bcc: '' },
  fileNames: [],
  filed: 'no',
  excerpt: '',
  dueAt: null,
  ...extra,
})

const idsOf = async (store: DashboardStore, collection: DashboardCollection, match: Partial<DashboardRowMatch>) =>
  (await store.list(collection, { workspaceId: 'ws_a', limit: 50, offset: 0, ...match })).rows.map((row) => row.id)

describe.each(Object.keys(STORES))('the queries of the %s store', (kind) => {
  const fresh = () => STORES[kind]!()

  test('finds rows whose field is one of several values, or whose list holds one', async () => {
    const store = fresh()
    await store.putMany('inbox_threads', [
      thread('a', 1, { folder: 'inbox', labelIds: ['lbl_1'] }),
      thread('b', 2, { folder: 'archive', labelIds: ['lbl_1', 'lbl_2'] }),
      thread('c', 3, { folder: 'spam', labelIds: ['lbl_2'] }),
      thread('d', 4, { folder: 'inbox', workspaceId: 'ws_b', labelIds: ['lbl_1'] }),
    ])
    expect(await idsOf(store, 'inbox_threads', { among: { folder: ['inbox', 'archive'] } })).toEqual(['b', 'a'])
    expect(await idsOf(store, 'inbox_threads', { among: { folder: [] } })).toEqual([])
    expect(await idsOf(store, 'inbox_threads', { holding: { labelIds: ['lbl_2', 'lbl_9'] } })).toEqual(['c', 'b'])
    expect(await idsOf(store, 'inbox_threads', { holding: { labelIds: ['lbl'] } })).toEqual([])
    expect(
      await idsOf(store, 'inbox_threads', { among: { folder: ['spam', 'inbox'] }, holding: { labelIds: ['lbl_1'] } }),
    ).toEqual(['a'])
  })

  test('leaves out the fields it is asked to, and keeps them where they are', async () => {
    const store = fresh()
    const draft = { id: 'd1', workspaceId: 'ws_a', createdAt: 1, updatedAt: 1, threadId: 't1', html: '<p>Hi</p>', text: 'Hi', snippet: 'Hi' } as any
    await store.put('inbox_drafts', draft)
    const query = { workspaceId: 'ws_a', limit: 10, offset: 0, without: ['html', 'text', 'nowhere'] }
    expect(await store.rows('inbox_drafts', query)).toEqual([{ ...draft, html: null, text: null }])
    expect((await store.list('inbox_drafts', query)).rows).toEqual([{ ...draft, html: null, text: null }])
    expect(await store.get('inbox_drafts', 'ws_a', 'd1')).toEqual(draft)
  })

  test('finds, removes and changes every row up to a number in one call', async () => {
    const store = fresh()
    await store.putMany('inbox_emails', [
      mail('one', 't1', 1, { joinedAt: 10 }),
      mail('two', 't1', 2, { joinedAt: 20 }),
      mail('three', 't1', 3, { joinedAt: 30 }),
      mail('other', 't2', 4, { joinedAt: 10 }),
      mail('never', 't1', 5, { joinedAt: null }),
    ])
    const upTo = (joinedAt: number) => ({ workspaceId: 'ws_a', filters: { threadId: 't1' }, atMost: { joinedAt } })
    expect(await idsOf(store, 'inbox_emails', upTo(20))).toEqual(['two', 'one'])
    expect(await store.adjustWhere('inbox_emails', upTo(20), { at: 90, set: { subject: 'Moved' }, add: { bodySize: 5 } })).toBe(2)
    const after = await store.rows('inbox_emails', { workspaceId: 'ws_a', limit: 10, offset: 0, oldestFirst: true })
    expect(after.map((row: any) => [row.id, row.subject, row.updatedAt, row.bodySize])).toEqual([
      ['one', 'Moved', 90, 5],
      ['two', 'Moved', 90, 5],
      ['three', 'Hello', 3, undefined],
      ['other', 'Hello', 4, undefined],
      ['never', 'Hello', 5, undefined],
    ])
    expect(await store.adjustWhere('inbox_emails', upTo(20), { at: 5, set: { subject: 'Again' } })).toBe(2)
    expect((await store.get('inbox_emails', 'ws_a', 'one'))?.updatedAt).toBe(91)
    expect(await store.removeWhere('inbox_emails', upTo(20))).toBe(2)
    expect(await idsOf(store, 'inbox_emails', {})).toEqual(['never', 'other', 'three'])
  })

  test('needs every word, leaves out the unwanted ones, and takes a part of a field', async () => {
    const store = fresh()
    await store.putMany('inbox_emails', [
      mail('one', 't1', 1, { excerpt: 'The invoice for November is 100% paid' }),
      mail('two', 't2', 2, { excerpt: 'Your invoice is late', find: { from: 'grace <grace@navy.mil>', to: '', cc: '', bcc: '' } }),
      mail('three', 't3', 3, { excerpt: "It's a [quote], not an \"order\"" }),
    ])
    const words = (all: string[], none: string[] = []) => idsOf(store, 'inbox_emails', { words: { all, none } })
    expect(await words(['invoice'])).toEqual(['two', 'one'])
    expect(await words(['invoice', 'november'])).toEqual(['one'])
    expect(await words(['invoice'], ['late'])).toEqual(['one'])
    expect(await words([], ['invoice'])).toEqual(['three'])
    expect(await words(['100% paid'])).toEqual(['one'])
    expect(await words(['[quote], not an "order"'])).toEqual(['three'])
    expect(await words(["it's"])).toEqual(['three'])
    expect(await idsOf(store, 'inbox_emails', { containing: { 'find.from': ['navy.mil', 'nobody'] } })).toEqual(['two'])
    expect(await idsOf(store, 'inbox_emails', { containing: { 'find.from': ['_'] } })).toEqual([])
  })

  test('finds a row by the rows that name it, all of whose terms hold for the same one', async () => {
    const store = fresh()
    await store.putMany('inbox_threads', [
      thread('t1', 1),
      thread('t2', 2),
      thread('t3', 3, { folder: 'spam' }),
      thread('t4', 4, { workspaceId: 'ws_b' }),
    ])
    await store.putMany('inbox_emails', [
      mail('m1', 't1', 1, { excerpt: 'invoice', filed: 'no' }),
      mail('m2', 't1', 2, { excerpt: 'thanks', filed: 'yes' }),
      mail('m3', 't2', 3, { excerpt: 'invoice', filed: 'yes' }),
      mail('m4', 't3', 4, { excerpt: 'invoice', filed: 'yes' }),
      mail('m5', 't4', 5, { excerpt: 'invoice', filed: 'yes', workspaceId: 'ws_b' }),
    ])
    const linked = (match: Partial<DashboardRowMatch>) => ({
      linked: { collection: 'inbox_emails' as const, field: 'threadId', match: { workspaceId: 'ws_a', ...match } },
    })
    const invoice = { words: { all: ['invoice'], none: [] } }
    expect(await idsOf(store, 'inbox_threads', linked(invoice))).toEqual(['t3', 't2', 't1'])
    expect(await idsOf(store, 'inbox_threads', linked({ ...invoice, filters: { filed: 'yes' } }))).toEqual(['t3', 't2'])
    expect(
      await idsOf(store, 'inbox_threads', { among: { folder: ['inbox'] }, ...linked({ ...invoice, filters: { filed: 'yes' } }) }),
    ).toEqual(['t2'])
    expect(await idsOf(store, 'inbox_threads', linked({ ...invoice, since: 3, until: 3 }))).toEqual(['t2'])
    const page = await store.list('inbox_threads', { workspaceId: 'ws_a', limit: 1, offset: 0, after: 't3', ...linked(invoice) })
    expect(page.rows.map((row) => row.id)).toEqual(['t2'])
    expect(page.total).toBe(3)
  })

  test('takes a row that fits one of several ways, and none when there is no way', async () => {
    const store = fresh()
    await store.putMany('inbox_threads', [
      thread('t1', 1, { labelIds: ['lbl_1'] }),
      thread('t2', 2, { folder: 'archive', sentIn: 'inb_1' }),
      thread('t3', 3, { folder: 'archive' }),
      thread('t4', 4, { folder: 'spam', sentIn: 'inb_1', workspaceId: 'ws_b' }),
      thread('t5', 5, { folder: 'spam', read: 'no' }),
    ])
    await store.putMany('inbox_emails', [
      mail('m1', 't1', 1, { excerpt: 'invoice' }),
      mail('m2', 't2', 2, { excerpt: 'invoice', direction: 'outbound' }),
      mail('m3', 't3', 3, { excerpt: 'invoice' }),
      mail('m5', 't5', 5, { excerpt: 'thanks' }),
    ])
    const inbox = { workspaceId: 'ws_a', among: { folder: ['inbox'] } }
    const sent = { workspaceId: 'ws_a', filters: { sentIn: 'inb_1' } }
    const saying = (word: string, direction: string) => ({
      linked: {
        collection: 'inbox_emails' as const,
        field: 'threadId',
        match: { workspaceId: 'ws_a', filters: { direction }, words: { all: [word], none: [] } },
      },
    })
    const either = (...ways: DashboardRowMatch[]) => idsOf(store, 'inbox_threads', { either: ways })
    expect(await either(inbox, sent)).toEqual(['t2', 't1'])
    expect(await either(sent)).toEqual(['t2'])
    expect(await either()).toEqual([])
    expect(
      await either({ ...inbox, ...saying('invoice', 'inbound') }, { ...sent, ...saying('invoice', 'outbound') }),
    ).toEqual(['t2', 't1'])
    expect(
      await either({ ...inbox, ...saying('thanks', 'inbound') }, { ...sent, ...saying('invoice', 'inbound') }),
    ).toEqual([])
    expect(
      await idsOf(store, 'inbox_threads', { either: [inbox, sent], holding: { labelIds: ['lbl_1'] } }),
    ).toEqual(['t1'])
  })

  test('counts rows by a field and names the newest of each group', async () => {
    const store = fresh()
    await store.putMany('inbox_threads', [
      thread('a', 1, { waiting: 'inb_1' }),
      thread('b', 9, { waiting: 'inb_1' }),
      thread('c', 3, { waiting: 'inb_2' }),
      thread('d', 4),
      thread('e', 5, { waiting: 'inb_1', workspaceId: 'ws_b' }),
    ])
    const match = { workspaceId: 'ws_a', among: { waiting: ['inb_1', 'inb_2', 'inb_3'] } }
    const counts = await store.counts('inbox_threads', 'waiting', match)
    expect(counts.toSorted((one, two) => one.value.localeCompare(two.value))).toEqual([
      { value: 'inb_1', total: 2 },
      { value: 'inb_2', total: 1 },
    ])
    expect(await store.newest('inbox_threads', 'waiting', match)).toEqual([
      { value: 'inb_1', id: 'b' },
      { value: 'inb_2', id: 'c' },
    ])
    expect(await store.counts('inbox_threads', 'waiting', { workspaceId: 'ws_c' })).toEqual([])
    expect(await store.newest('inbox_threads', 'waiting', { workspaceId: 'ws_c' })).toEqual([])
  })

  test('moves a thread to the place its new time gives it, and no other kind of row', async () => {
    const store = fresh()
    await store.putMany('inbox_threads', [thread('a', 1), thread('b', 2), thread('c', 3)])
    await store.replace('inbox_threads', thread('a', 10, { updatedAt: 11 }))
    expect(await idsOf(store, 'inbox_threads', {})).toEqual(['a', 'c', 'b'])
    expect(await idsOf(store, 'inbox_threads', { since: 4 })).toEqual(['a'])
    const page = await store.rows('inbox_threads', { workspaceId: 'ws_a', limit: 5, offset: 0, after: 'a' })
    expect(page.map((row) => row.id)).toEqual(['c', 'b'])
    expect(await store.replace('inbox_threads', thread('b', 20), { updatedAt: 99 })).toBeNull()
    expect(await idsOf(store, 'inbox_threads', {})).toEqual(['a', 'c', 'b'])
  })

  test('hands out threads and emails that are due', async () => {
    const store = fresh()
    await store.put('inbox_threads', thread('gone', 1, { dueAt: 100 }))
    await store.put('inbox_emails', mail('waits', '', 1, { dueAt: 100 }))
    expect((await store.claimDue('inbox_threads', 200, 900, 5)).map((row) => row.id)).toEqual(['gone'])
    expect(await store.claimDue('inbox_threads', 200, 900, 5)).toEqual([])
    expect((await store.claimDue('inbox_emails', 200, 900, 5)).map((row) => row.id)).toEqual(['waits'])
  })

  test('hands out the emails of one step, however many wait for another', async () => {
    const store = fresh()
    const busy = Array.from({ length: 20 }, (_, at) => mail(`asks${at}`, '', 1, { dueAt: 10 + at, step: 'agent' }))
    await store.putMany('inbox_emails', [...busy, mail('joins', '', 1, { dueAt: 100, step: 'join' })])
    const taken = await store.claimDue('inbox_emails', 200, 900, 5, 'join')
    expect(taken.map((row) => [row.id, row.dueAt, row.step])).toEqual([['joins', 900, 'join']])
    expect(await store.claimDue('inbox_emails', 200, 900, 5, 'join')).toEqual([])
    const asked = await store.claimDue('inbox_emails', 200, 900, 5, 'agent')
    expect(asked.map((row) => row.id)).toEqual(['asks0', 'asks1', 'asks2', 'asks3', 'asks4'])
    expect(await store.claimDue('inbox_emails', 200, 900, 50)).toHaveLength(15)
  })
})

describe('the plans of the d1 store', () => {
  const explained = () => {
    const db = sqliteD1()
    const asked: string[] = []
    const store = d1DashboardStore({
      ...db,
      prepare: (sql) => {
        const statement = db.prepare(sql)
        return {
          ...statement,
          bind: (...values) => {
            const steps = db.raw.query(`EXPLAIN QUERY PLAN ${sql}`).all(...(values as string[])) as { detail: string }[]
            asked.push(steps.map((step) => step.detail).join(' | '))
            return statement.bind(...values)
          },
        }
      },
    })
    return { db, store, asked }
  }

  test('lists of an inbox read along an index of their own, in its order', async () => {
    const { store, asked } = explained()
    const lists: [DashboardCollection, Record<string, string>, string][] = [
      ['inbox_threads', { shelf: 'inb_1/inbox' }, 'dashboard_rows_thread_shelf'],
      ['inbox_threads', { shelf: 'inb_1/inbox', read: 'no' }, 'dashboard_rows_thread_shelf'],
      ['inbox_threads', { inboxId: 'inb_1' }, 'dashboard_rows_thread_inbox'],
      ['inbox_threads', { sentIn: 'inb_1' }, 'dashboard_rows_thread_sent'],
      ['inbox_threads', { topic: 'inb_1/hello' }, 'dashboard_rows_thread_topic'],
      ['inbox_emails', { threadId: 'thr_1' }, 'dashboard_rows_thread_emails'],
      ['inbox_drafts', { openIn: 'inb_1' }, 'dashboard_rows_draft_open'],
      ['inbox_drafts', { threadId: 'thr_1' }, 'dashboard_rows_draft_thread'],
      ['inbox_drafts', { inboxId: 'inb_1' }, 'dashboard_rows_draft_inbox'],
      ['inbox_notes', { threadId: 'thr_1' }, 'dashboard_rows_note_thread'],
    ]
    for (const [collection, filters, index] of lists) {
      asked.length = 0
      await store.list(collection, { workspaceId: 'ws_a', filters, limit: 10, offset: 0 })
      expect(asked).toHaveLength(2)
      for (const plan of asked) {
        expect(plan).toContain(`${index} (collection=? AND workspace_id=? AND <expr>=?)`)
        expect(plan).not.toContain('TEMP B-TREE')
      }
    }
  })

  test('work on one thread and claims of one step never read the emails of others', async () => {
    const { db, store, asked } = explained()
    const claim = claimPlanOf(db, 'inbox_emails', 'agent')
    expect(claim).toContain('dashboard_rows_due')
    expect(claim).not.toContain('SCAN dashboard_rows')
    const filed = { threadId: 'thr_1', direction: 'outbound', filed: 'yes' }
    const inThread = { workspaceId: 'ws_a', atMost: { joinedAt: 5 } }
    const works = [
      () => store.rows('inbox_emails', { ...inThread, filters: filed, without: ['excerpt'], limit: 50, offset: 0 }),
      () => store.rows('inbox_emails', { workspaceId: 'ws_a', filters: filed, since: 5, limit: 50, offset: 0 }),
      () => store.removeWhere('inbox_emails', { ...inThread, filters: { threadId: 'thr_1' } }),
    ]
    for (const work of works) {
      asked.length = 0
      await work()
      expect(asked).toHaveLength(1)
      expect(asked[0]).toContain('dashboard_rows_thread_emails (collection=? AND workspace_id=? AND <expr>=?')
      expect(asked[0]).not.toContain('TEMP B-TREE')
    }
    asked.length = 0
    const forward = { threadId: 'thr_1', kind: 'forward', emailId: 'in_1' }
    await store.rows('inbox_drafts', { workspaceId: 'ws_a', filters: forward, limit: 1, offset: 0 })
    expect(asked[0]).toContain('dashboard_rows_draft_thread')
  })

  test('a search reads the threads of one inbox in order and the emails of each by an index', async () => {
    const { store, asked } = explained()
    await store.rows('inbox_threads', {
      workspaceId: 'ws_a',
      filters: { inboxId: 'inb_1' },
      among: { folder: ['inbox', 'archive', 'sent'] },
      holding: { labelIds: ['lbl_1'] },
      linked: {
        collection: 'inbox_emails',
        field: 'threadId',
        match: { workspaceId: 'ws_a', words: { all: ['invoice'], none: ['late'] }, containing: { 'find.from': ['ada'] } },
      },
      limit: 10,
      offset: 0,
    })
    expect(asked[0]).toContain('SEARCH dashboard_rows USING INDEX dashboard_rows_thread_inbox (collection=? AND workspace_id=? AND <expr>=?)')
    expect(asked[0]).toContain('SEARCH linked USING INDEX dashboard_rows_thread_emails (collection=? AND workspace_id=? AND <expr>=?)')
    expect(asked[0]).not.toContain('TEMP B-TREE')
  })

  test('the counts, an address, a message id and the due rows are found by an index', async () => {
    const { db, store, asked } = explained()
    await store.counts('inbox_threads', 'waiting', { workspaceId: 'ws_a', among: { waiting: ['inb_1', 'inb_2'] } })
    await store.counts('inbox_drafts', 'openIn', { workspaceId: 'ws_a', among: { openIn: ['inb_1', 'inb_2'] } })
    await store.newest('inbox_emails', 'threadId', { workspaceId: 'ws_a', filters: { inboxId: 'inb_1' }, among: { messageId: ['<a@b>', '<c@d>'] } })
    await store.rows('inboxes', { workspaceId: 'ws_a', filters: { address: 'support@acme.com' }, limit: 1, offset: 0 })
    await store.find('inboxes', 'receivingAddress', 'fwd-1@in.acme.com')
    expect(asked[0]).toContain('dashboard_rows_thread_waiting (collection=? AND workspace_id=? AND <expr>=?)')
    expect(asked[1]).toContain('dashboard_rows_draft_open (collection=? AND workspace_id=? AND <expr>=?)')
    expect(asked[2]).toContain('dashboard_rows_email_message (collection=? AND workspace_id=? AND <expr>=?)')
    expect(asked[3]).toContain('dashboard_rows_inbox_address (collection=? AND workspace_id=? AND <expr>=?)')
    expect(asked[4]).toContain('dashboard_rows_inbox_receiving (collection=? AND <expr>=?)')
    for (const collection of ['inbox_threads', 'inbox_emails'] as const) {
      expect(claimPlanOf(db, collection)).toContain('dashboard_rows_due')
      expect(claimPlanOf(db, collection)).not.toContain('SCAN dashboard_rows')
    }
  })
})
