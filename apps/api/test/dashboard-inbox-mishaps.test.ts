import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { threadsReleased } from '#api/lib/dashboard/thread-release'
import type { DashboardStore } from '#api/types/interfaces/dashboard'
import { DOMAIN, inboxWorld, STORES, SUPPORT, WORKSPACE } from '#api-test/inbox-world'

const MINUTE = 60_000
const AWAY = 'the database is away'

const inboxPath = (id: string) => fillPath(API_PATHS.DASHBOARD_INBOX, { id })
const threadPath = (id: string) => fillPath(API_PATHS.DASHBOARD_THREAD, { id })
const emailsPath = (id: string) => fillPath(API_PATHS.DASHBOARD_THREAD_EMAILS, { id })
const replyPath = (id: string) => fillPath(API_PATHS.DASHBOARD_THREAD_REPLY, { id })
const forwardPath = (id: string) => fillPath(API_PATHS.DASHBOARD_THREAD_FORWARD, { id })
const notesPath = (id: string) => fillPath(API_PATHS.DASHBOARD_THREAD_NOTES, { id })
const draftPath = (id: string) => fillPath(API_PATHS.DASHBOARD_DRAFT, { id })
const sendPath = (id: string) => fillPath(API_PATHS.DASHBOARD_DRAFT_SEND, { id })
const receivedPath = (id: string) => fillPath(API_PATHS.DASHBOARD_INBOUND_EMAIL, { id })

const textOf = (message: string): string => message.slice(message.indexOf('\r\n\r\n')).trim()

const failing = (
  store: DashboardStore,
  method: keyof DashboardStore,
  collection: string,
  times: number,
  matches: (...rest: any[]) => boolean = () => true,
) => {
  const real = (store as any)[method].bind(store)
  const state = { failed: 0, after: (): void => undefined }
  ;(store as any)[method] = async (name: string, ...rest: any[]) => {
    if (name === collection && state.failed < times && matches(...rest)) {
      state.failed += 1
      state.after()
      throw new Error(AWAY)
    }
    return real(name, ...rest)
  }
  return state
}

const answerLost = (
  store: DashboardStore,
  method: keyof DashboardStore,
  collection: string,
  matches: (...rest: any[]) => boolean = () => true,
) => {
  const real = (store as any)[method].bind(store)
  const state = { lost: 0 }
  ;(store as any)[method] = async (name: string, ...rest: any[]) => {
    const answer = await real(name, ...rest)
    if (name === collection && state.lost === 0 && matches(...rest)) {
      state.lost += 1
      throw new Error(AWAY)
    }
    return answer
  }
  return state
}

const meanwhile = (
  store: DashboardStore,
  method: keyof DashboardStore,
  collection: string,
  work: () => Promise<unknown>,
  matches: (...rest: any[]) => boolean = () => true,
) => {
  const real = (store as any)[method].bind(store)
  const state = { times: 0 }
  ;(store as any)[method] = async (name: string, ...rest: any[]) => {
    const answer = await real(name, ...rest)
    if (name === collection && state.times === 0 && matches(...rest)) {
      state.times += 1
      await work()
    }
    return answer
  }
  return state
}

const whenKept = (
  store: DashboardStore,
  collection: string,
  matches: (row: any) => boolean,
  work: () => Promise<void>,
) => {
  let done = false
  for (const method of ['put', 'insert'] as const) {
    const real = (store as any)[method].bind(store)
    ;(store as any)[method] = async (name: string, row: any) => {
      const answer = await real(name, row)
      if (name === collection && !done && matches(row)) {
        done = true
        await work()
      }
      return answer
    }
  }
}

const ready = async (kind: string) => {
  const world = inboxWorld(kind, { sleep: async () => undefined })
  await world.linked()
  const made = await world.call('POST', API_PATHS.DASHBOARD_INBOXES, {
    address: SUPPORT,
    name: 'Support',
    fromName: 'Acme Support',
  })
  expect(made.status).toBe(200)
  const emails = async (id: string) => (await world.call('GET', emailsPath(id))).body.data
  const held = async () => {
    const [thread] = (await world.call('GET', API_PATHS.DASHBOARD_THREADS)).body.data
    const listed = await emails(thread.id)
    return { thread, emails: listed, email: listed.at(-1) }
  }
  const mailed = () => world.api.state.emails.map((mail) => mail.body as any)
  const refusal = (answer: { status: number; body: any }) => [answer.status, answer.body.error?.code]
  const rows = (collection: string, filters: Record<string, string> = {}): Promise<any[]> =>
    world.store.rows(collection as 'inbound', {
      workspaceId: WORKSPACE,
      filters,
      limit: 1_000,
      offset: 0,
    })
  const kept = async (): Promise<string[]> =>
    (await rows('stored_files')).map(({ key }) => key).filter((key) => key.startsWith('inboxes/')).sort()
  const routed = (over: Record<string, unknown> = {}) => ({
    routedMessageId: 'rm_one',
    messageId: '<one@sender.test>',
    from: 'grace@sender.test',
    fromName: 'Grace',
    subject: 'Where is my order?',
    to: SUPPORT,
    recipient: SUPPORT,
    size: 100,
    spam: false,
    content: { text: 'It has not come yet.', html: null, truncated: false, attachments: [] },
    ...over,
  })
  return { ...world, made: made.body, emails, held, mailed, refusal, rows, kept, routed }
}

describe.each(Object.keys(STORES))('mail that arrives on the %s store', (kind) => {
  test('is filed once, however often the platform delivers its event', async () => {
    const { event, rows, routed, threads, hooked, told } = await ready(kind)
    await hooked(['email.received', 'inbox.email.received', 'inbox.thread.created'])
    expect((await event('email.routed', routed(), 'evt_a')).outcome).toBe('accepted')
    expect((await event('email.routed', routed(), 'evt_a')).outcome).toBe('duplicate')
    expect((await event('email.routed', routed(), 'evt_b')).outcome).toBe('accepted')
    expect(await rows('inbound', { domain: DOMAIN })).toHaveLength(1)
    expect((await threads()).map((thread) => thread.emails)).toEqual([1])
    expect(told('inbox.email.received')).toHaveLength(1)
    expect(told('inbox.thread.created')).toHaveLength(1)
    expect((await event('email.routed', routed({ routedMessageId: 'rm_two' }), 'evt_c')).outcome).toBe('accepted')
    expect(await rows('inbound', { domain: DOMAIN })).toHaveLength(2)
  })

  test('reaches its inbox after a write that failed twice, and by the next delivery after more', async () => {
    const world = await ready(kind)
    const { store, event, rows, routed, threads } = world
    const twice = failing(store, 'insert', 'inbox_emails', 2)
    await event('email.routed', routed(), 'evt_a')
    expect(twice.failed).toBe(2)
    expect(await threads()).toHaveLength(1)
    const longer = failing(store, 'insert', 'inbox_emails', 3)
    const other = routed({ routedMessageId: 'rm_two', messageId: '<two@sender.test>', subject: 'Another thing' })
    const first = await event('email.routed', other, 'evt_b')
    expect(longer.failed).toBe(3)
    expect(first.outcome).not.toBe('accepted')
    expect(await threads()).toHaveLength(1)
    expect((await event('email.routed', other, 'evt_b')).outcome).toBe('accepted')
    expect((await threads()).map(({ subject }) => subject).toSorted()).toEqual(['Another thing', 'Where is my order?'])
    expect(await rows('inbound', { domain: DOMAIN })).toHaveLength(2)
  })

  test('is told once, also when the database fails twice while it is told', async () => {
    const { store, arrive, hooked, told } = await ready(kind)
    await hooked(['inbox.email.received', 'inbox.thread.created'])
    const hooks = failing(store, 'insert', 'webhook_deliveries', 2, ({ type }) =>
      type.startsWith('inbox.'),
    )
    expect((await arrive()).outcome).toMatchObject({ outcome: 'accepted' })
    expect(hooks.failed).toBe(2)
    expect(told().map(({ type }) => type).toSorted()).toEqual([
      'inbox.email.received',
      'inbox.thread.created',
    ])
  })

  test('is finished by the schedule when it could not be at first, and told once', async () => {
    const { store, arrive, hooked, told, rows, minutes, threads } = await ready(kind)
    await hooked(['inbox.email.received', 'inbox.thread.created'])
    const moved = failing(store, 'adjust', 'inboxes', 3)
    expect((await arrive()).outcome).toMatchObject({ outcome: 'accepted' })
    expect(moved.failed).toBe(3)
    expect(told()).toEqual([])
    const settled = failing(store, 'adjust', 'inbox_emails', 3)
    await minutes(3)
    expect(settled.failed).toBe(3)
    await minutes(3)
    expect(told().map(({ type }) => type).toSorted()).toEqual([
      'inbox.email.received',
      'inbox.thread.created',
    ])
    expect(await rows('inbox_emails')).toMatchObject([{ step: null, dueAt: null }])
    expect(await threads()).toMatchObject([{ emails: 1 }])
    expect((await rows('inboxes'))[0].lastReceivedAt).toBeGreaterThan(0)
  })

  test('leaves no empty thread when it is deleted before it has joined', async () => {
    const { store, call, arrive, hooked, told, rows } = await ready(kind)
    await hooked(['inbox.email.received', 'inbox.thread.created'])
    const gone = meanwhile(store, 'replace', 'inbox_emails', async () => {
      const [{ id }] = await rows('inbound', { domain: DOMAIN })
      expect((await call('DELETE', receivedPath(id))).status).toBe(200)
    })
    await arrive()
    expect(gone.times).toBe(1)
    expect(await rows('inbox_emails')).toEqual([])
    expect(await rows('inbox_threads')).toEqual([])
    expect(told()).toEqual([])
  })

  test('leaves nothing behind when its inbox is deleted before it has joined', async () => {
    const { store, call, made, arrive, rows } = await ready(kind)
    let cleaning: ReturnType<typeof failing>[] = []
    const gone = meanwhile(store, 'replace', 'inbox_emails', async () => {
      expect((await call('DELETE', inboxPath(made.id))).status).toBe(200)
      cleaning = (['remove', 'removeWhere'] as const).map((method) =>
        failing(store, method, 'inbox_threads', 2),
      )
    })
    await arrive()
    expect(gone.times).toBe(1)
    expect(cleaning.reduce((sum, { failed }) => sum + failed, 0)).toBe(2)
    for (const collection of ['inboxes', 'inbox_threads', 'inbox_emails']) {
      expect(await rows(collection)).toEqual([])
    }
  })

  test('leaves nothing behind when its inbox is deleted and the answer to its thread got lost', async () => {
    const { store, call, made, arrive, rows, minutes } = await ready(kind)
    const gone = meanwhile(store, 'replace', 'inbox_emails', async () => {
      expect((await call('DELETE', inboxPath(made.id))).status).toBe(200)
    })
    const kept = answerLost(store, 'insert', 'inbox_threads')
    await arrive()
    await minutes(5)
    expect([gone.times, kept.lost]).toEqual([1, 1])
    for (const collection of ['inboxes', 'inbox_threads', 'inbox_emails']) {
      expect(await rows(collection)).toEqual([])
    }
  })

  test('takes its thread along when the schedule finds its inbox gone', async () => {
    const { store, made, arrive, rows, minutes } = await ready(kind)
    const moved = failing(store, 'adjust', 'inboxes', 3)
    await arrive()
    expect(moved.failed).toBe(3)
    expect(await rows('inbox_threads')).toHaveLength(1)
    await store.remove('inboxes', WORKSPACE, made.id)
    await minutes(5)
    for (const collection of ['inbox_threads', 'inbox_emails']) {
      expect(await rows(collection)).toEqual([])
    }
  })

  test('to the address with a tag lands in the inbox, and no answer goes to the inbox itself', async () => {
    const { arrive, held, call, mailed, rows, threads } = await ready(kind)
    const tagged = `support+order42@${DOMAIN}`
    await arrive({ to: tagged, headers: [`To: ${tagged}, bo@sender.test`, `Cc: Support <${SUPPORT}>`] })
    expect((await rows('inbound', { domain: DOMAIN })).map(({ to }) => to)).toEqual([tagged])
    const { thread, email } = await held()
    expect(email.to).toEqual([tagged, 'bo@sender.test'])
    const [row] = await threads()
    expect(row?.people).toEqual(['Grace <grace@sender.test>', 'bo@sender.test'])
    const answer = await call('POST', replyPath(thread.id), { text: 'On its way.', replyAll: true })
    expect(answer.status).toBe(200)
    expect(answer.body).toMatchObject({ to: ['grace@sender.test'], cc: ['bo@sender.test'] })
    expect(mailed()).toHaveLength(1)
  })

  test('is read as a whole when the thread is read, and unread as a whole when it is not', async () => {
    const { arrive, call, held } = await ready(kind)
    await arrive({ messageId: '<a@sender.test>' })
    for (const name of ['b', 'c', 'd']) {
      await arrive({ messageId: `<${name}@sender.test>`, headers: ['In-Reply-To: <a@sender.test>'] })
    }
    const { thread, emails } = await held()
    expect(emails).toHaveLength(4)
    const readOf = async () => (await held()).emails.map((email: any) => email.read)
    expect((await call('PATCH', threadPath(thread.id), { read: true })).body.read).toBe(true)
    expect(await readOf()).toEqual([true, true, true, true])
    expect((await call('PATCH', threadPath(thread.id), { read: false })).body.read).toBe(false)
    expect(await readOf()).toEqual([false, false, false, false])
  })
})

describe.each(Object.keys(STORES))('a thread on the %s store', (kind) => {
  const PAGE = 4_000_000

  const long = async () => {
    const world = await ready(kind)
    await world.arrive({ messageId: '<0@sender.test>', text: 'The first.' })
    for (const name of ['1', '2', '3', '4']) {
      await world.arrive({ messageId: `<${name}@sender.test>`, text: `Number ${name}.`, headers: ['In-Reply-To: <0@sender.test>'] })
    }
    const [thread] = await world.threads()
    const links = await world.emailsOf(thread!.id)
    expect(links.map(({ bodySize }) => bodySize)).toEqual([10, 9, 9, 9, 9])
    const sized = (sizes: number[]) =>
      Promise.all(sizes.map((bodySize, index) =>
        world.store.adjust('inbox_emails', WORKSPACE, links[index]!.id, { at: world.clock.now, set: { bodySize } })))
    return { ...world, id: thread!.id, links, sized }
  }

  test('answers the newest texts and says which older ones it left out', async () => {
    const { call, id, links, sized } = await long()
    const read = async (query = '') => (await call('GET', `${emailsPath(id)}${query}`)).body
    const texts = async (query = '') => (await read(query)).data.map((email: any) => email.text)
    const all = ['The first.', 'Number 1.', 'Number 2.', 'Number 3.', 'Number 4.']
    expect(await texts()).toEqual(all)
    await sized([1, PAGE / 2, PAGE / 2, PAGE / 4, PAGE / 4])
    expect(await texts()).toEqual([null, null, ...all.slice(2)])
    const { data, hasMore, total } = await read()
    expect([hasMore, total]).toEqual([false, 5])
    expect(data[1]).toMatchObject({ id: links[1]!.id, html: null, subject: 'Where is my order?', attachments: [] })
    expect(data[1].bodyReason).toContain('inbound.get')
    expect(data[2].bodyReason).toBeNull()
    expect(await texts('?limit=1&offset=1')).toEqual(['Number 1.'])
    await sized([1, 1, 1, 1, PAGE * 2])
    expect(await texts()).toEqual([null, null, null, null, 'Number 4.'])
  })

  test('ends a long page early in the Resend dialect, with more to come', async () => {
    const { call, id, links, sized, made } = await long()
    const path = `/v1/resend/inboxes/${made.id}/threads/${id}/emails`
    const page = async (query = '') => {
      const { body } = await call('GET', `${path}${query}`)
      return [body.data.map((email: any) => email.text), body.has_more]
    }
    await sized([PAGE / 2, PAGE / 2, 1, PAGE, 1])
    expect(await page()).toEqual([['The first.', 'Number 1.'], true])
    expect(await page(`?after=${links[1]!.id}`)).toEqual([['Number 2.'], true])
    expect(await page(`?after=${links[2]!.id}`)).toEqual([['Number 3.'], true])
    expect(await page(`?after=${links[3]!.id}`)).toEqual([['Number 4.'], false])
    expect(await page(`?before=${links[3]!.id}`)).toEqual([['Number 1.', 'Number 2.'], true])
    expect(await page(`?before=${links[1]!.id}`)).toEqual([['The first.'], false])
  })

  test('is nobody\'s once the member who had it left', async () => {
    const { arrive, call, store, held, hooked, told, ports } = await ready(kind)
    await hooked(['inbox.thread.unassigned'])
    for (const subject of ['One', 'Two', 'Three']) await arrive({ subject })
    const members = (await call('GET', API_PATHS.DASHBOARD_MEMBERS)).body.data
    const joined = members.filter(({ status, role }: any) => status === 'active' && role !== 'owner')
    const [leaver, stayer] = joined
    const listed = (await call('GET', API_PATHS.DASHBOARD_THREADS)).body.data
    for (const [index, thread] of listed.entries()) {
      const { id: assignee } = index === 2 ? stayer : leaver
      expect((await call('PATCH', threadPath(thread.id), { assignee })).status).toBe(200)
    }
    const waiting = async (assignee: string) =>
      (await call('GET', `${API_PATHS.DASHBOARD_THREADS}?assignee=${assignee}`)).body.data.map(({ id }: any) => id)
    expect(await waiting('none')).toEqual([])
    const path = fillPath(API_PATHS.DASHBOARD_MEMBER, { id: leaver.id })
    expect((await call('DELETE', path)).status).toBe(200)
    expect(await waiting('none')).toEqual(listed.slice(0, 2).map(({ id }: any) => id))
    expect(await waiting(stayer.id)).toEqual([listed[2].id])
    expect((await held()).thread.assignee).toBeNull()
    expect(told('inbox.thread.unassigned')).toEqual([])
    await store.putMany('inbox_threads', Array.from({ length: 501 }, (_, index) => ({
      id: `thr_many${index}`, workspaceId: 'ws_many', createdAt: index, updatedAt: index, assigneeId: index === 500 ? 'mem_b' : 'mem_a', shelf: 'inbox',
    })) as any)
    await threadsReleased(store, ports, 'ws_many', ['mem_a'])
    const left = await store.rows('inbox_threads', { workspaceId: 'ws_many', limit: 1_000, offset: 0 })
    expect(left.filter(({ assigneeId }) => assigneeId !== '').map(({ id }) => id)).toEqual(['thr_many500'])
  })
})

describe.each(Object.keys(STORES))('an answer on the %s store', (kind) => {
  test('goes to the newest email that arrived, not to the one we sent last', async () => {
    const { arrive, held, call, mailed } = await ready(kind)
    await arrive({ from: 'customer@sender.test', subject: 'Refund please', text: 'The first question.' })
    const { thread, email } = await held()
    const passed = await call('POST', forwardPath(thread.id), { to: 'supplier@partner.test', text: 'Can you check?' })
    expect(passed.status).toBe(200)
    const answer = await call('POST', replyPath(thread.id), { text: 'Your refund is on its way.' })
    expect(answer.body.to).toEqual(['customer@sender.test'])
    const again = await call('POST', forwardPath(thread.id), { to: 'boss@partner.test', text: 'For you.' })
    expect(again.status).toBe(200)
    expect((await held()).emails.at(-1).text).toContain('The first question.')
    const named = await call('POST', replyPath(thread.id), { email: passed.body.id, text: 'Did you see it?' })
    expect(named.body.to).toEqual(['supplier@partner.test'])
    expect(mailed()).toHaveLength(4)
    expect(email.direction).toBe('inbound')
  })

  test('goes to the newest one we sent while nothing arrived', async () => {
    const { call, held } = await ready(kind)
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, { from: SUPPORT, to: 'ada@sender.test', subject: 'Hello', text: 'Hello Ada.' })
    expect(sent.status).toBe(200)
    const [thread] = (await call('GET', `${API_PATHS.DASHBOARD_THREADS}?folder=sent`)).body.data
    const answer = await call('POST', replyPath(thread.id), { text: 'One more thing.' })
    expect(answer.body.to).toEqual(['ada@sender.test'])
    expect(await held().catch(() => null)).toBeNull()
  })

  test('is answered as sent once it left, whatever the database does then', async () => {
    const { store, arrive, held, call, mailed, emails } = await ready(kind)
    await arrive()
    const { thread } = await held()
    const once = failing(store, 'insert', 'inbox_emails', 1)
    expect((await call('POST', replyPath(thread.id), { text: 'One.' })).status).toBe(200)
    expect(once.failed).toBe(1)
    expect((await emails(thread.id)).map((email: any) => email.text)).toEqual(['It has not come yet.', 'One.'])
    const away = failing(store, 'insert', 'inbox_emails', 3)
    const body = { text: 'Two.', idempotencyKey: 'two' }
    const answer = await call('POST', replyPath(thread.id), body)
    expect(away.failed).toBe(3)
    expect(answer.status).toBe(200)
    expect(answer.body).toMatchObject({ direction: 'outbound', to: ['grace@sender.test'] })
    expect((await call('POST', replyPath(thread.id), body)).body).toEqual(answer.body)
    expect(mailed()).toHaveLength(2)
    failing(store, 'put', 'idempotency_keys', 3, (row) => row.answer !== null)
    expect((await call('POST', replyPath(thread.id), { text: 'Three.', idempotencyKey: 'three' })).status).toBe(200)
    expect(mailed()).toHaveLength(3)
  })

  test('leaves no file behind of an answer that could not join its thread', async () => {
    const { store, arrive, held, call, mailed, rows } = await ready(kind)
    await arrive()
    const { thread } = await held()
    const files = async () => (await rows('stored_files')).filter(({ key }: any) => String(key).startsWith('inboxes/'))
    const joining = failing(store, 'insert', 'inbox_emails', 3)
    const looking = failing(store, 'get', 'inbox_emails', 2, () => joining.failed === 3)
    const attachments = [{ filename: 'terms.txt', content: btoa('The terms.') }]
    expect((await call('POST', replyPath(thread.id), { text: 'Here they are.', attachments })).status).toBe(200)
    expect([joining.failed, looking.failed]).toEqual([3, 2])
    expect(mailed()).toHaveLength(1)
    expect(await files()).toEqual([])
  })
})

describe.each(Object.keys(STORES))('a draft on the %s store', (kind) => {
  const drafted = async (over: Record<string, unknown> = {}) => {
    const world = await ready(kind)
    await world.arrive()
    const { thread, email } = await world.held()
    const made = await world.call('POST', API_PATHS.DASHBOARD_DRAFTS, {
      email: email.id,
      text: 'It is on its way.',
      ...over,
    })
    expect(made.status).toBe(200)
    return { ...world, thread, email, draft: made.body }
  }

  test('sends one email, also when it was cut off after that email left', async () => {
    const { store, call, draft, thread, mailed, emails, rows } = await drafted()
    const put = failing(store, 'put', 'emails', 3)
    const first = await call('POST', sendPath(draft.id))
    expect(put.failed).toBe(3)
    expect(first.status).toBe(500)
    expect(mailed()).toHaveLength(1)
    const open = await call('GET', threadPath(thread.id))
    expect(open.body.openDrafts.map(({ id }: any) => id)).toEqual([draft.id])
    const second = await call('POST', sendPath(draft.id))
    expect(second.status).toBe(200)
    expect(mailed()).toHaveLength(1)
    expect(await rows('emails', { domain: DOMAIN })).toHaveLength(1)
    expect((await emails(thread.id)).map((email: any) => email.direction)).toEqual(['inbound', 'outbound'])
    expect((await call('GET', threadPath(thread.id))).body).toMatchObject({ drafts: 0, openDrafts: [] })
    expect((await call('GET', draftPath(draft.id))).body.sentId).toBe(second.body.id)
  })

  test('is not held back when the answer to its claim got lost', async () => {
    const { store, call, draft, thread, mailed, rows } = await drafted()
    const claim = answerLost(store, 'amend', 'inbox_drafts', (_workspace, _id, change) => change.set?.state === 'sending')
    expect((await call('POST', sendPath(draft.id))).status).toBe(500)
    expect(claim.lost).toBe(1)
    expect(mailed()).toHaveLength(0)
    expect(await rows('inbox_drafts')).toMatchObject([{ state: 'open' }])
    expect((await call('GET', threadPath(thread.id))).body.openDrafts).toHaveLength(1)
    expect((await call('POST', sendPath(draft.id))).status).toBe(200)
    expect(mailed()).toHaveLength(1)
  })

  test('that says something else is another email', async () => {
    const { store, call, draft, mailed } = await drafted()
    failing(store, 'put', 'emails', 3)
    expect((await call('POST', sendPath(draft.id))).status).toBe(500)
    expect((await call('PATCH', draftPath(draft.id), { text: 'It left today.' })).status).toBe(200)
    expect((await call('POST', sendPath(draft.id))).status).toBe(200)
    expect(mailed().map(({ message }) => textOf(message))).toEqual(['It is on its way.', 'It left today.'])
  })

  test('whose email left is answered as sent, and waits once more when that cannot be written', async () => {
    const { store, call, draft, thread, mailed, pass } = await drafted()
    const amend = failing(store, 'amend', 'inbox_drafts', 3, (_workspace, _id, change) => change.set?.state === 'sent')
    const sent = await call('POST', sendPath(draft.id))
    expect(amend.failed).toBe(3)
    expect(sent.status).toBe(200)
    expect((await call('GET', threadPath(thread.id))).body.openDrafts).toEqual([])
    expect((await call('POST', sendPath(draft.id))).body.error.code).toBe('draft_sent')
    pass(3 * MINUTE)
    expect((await call('GET', threadPath(thread.id))).body.openDrafts).toHaveLength(1)
    expect((await call('POST', sendPath(draft.id))).body.id).toBe(sent.body.id)
    expect((await call('GET', threadPath(thread.id))).body).toMatchObject({ drafts: 0, openDrafts: [], emails: 2 })
    expect(mailed()).toHaveLength(1)
  })

  test('is not written over or sent by somebody who read an older one', async () => {
    const { call, draft, mailed, refusal, pass } = await drafted()
    pass(1_000)
    const mine = await call('PATCH', draftPath(draft.id), { text: 'It left today.', updatedAt: draft.updatedAt })
    expect(mine.status).toBe(200)
    expect(mine.body.updatedAt).not.toBe(draft.updatedAt)
    const theirs = { text: 'Something else.', updatedAt: draft.updatedAt }
    expect(refusal(await call('PATCH', draftPath(draft.id), theirs))).toEqual([409, 'draft_changed'])
    expect(refusal(await call('POST', sendPath(draft.id), { updatedAt: draft.updatedAt }))).toEqual([409, 'draft_changed'])
    expect(refusal(await call('PATCH', draftPath(draft.id), { updatedAt: mine.body.updatedAt }))).toEqual([422, 'validation_error'])
    expect((await call('GET', draftPath(draft.id))).body.text).toBe('It left today.')
    expect(mailed()).toHaveLength(0)
    expect((await call('PATCH', draftPath(draft.id), { subject: 'Your order' })).status).toBe(200)
    const shown = (await call('GET', draftPath(draft.id))).body
    expect((await call('POST', sendPath(draft.id), { updatedAt: shown.updatedAt })).status).toBe(200)
    expect(refusal(await call('PATCH', draftPath(draft.id), theirs))).toEqual([409, 'draft_sent'])
    expect(mailed()).toHaveLength(1)
  })

  test('is answered as changed also when its thread cannot be read for the event', async () => {
    const { store, call, draft, hooked, told } = await drafted()
    await hooked(['inbox.draft.updated'])
    const reading = failing(store, 'get', 'inbox_threads', 9)
    const changed = await call('PATCH', draftPath(draft.id), { text: 'Other words.' })
    expect(changed.status).toBe(200)
    expect(changed.body.text).toBe('Other words.')
    expect(reading.failed).toBeGreaterThan(0)
    expect(told()).toEqual([])
  })

  test('that changes between the look and the send stays unsent', async () => {
    const { store, call, draft, mailed, refusal } = await drafted()
    const rowsAt = store.get.bind(store)
    let changed = false
    store.get = (async (collection: string, workspaceId: string, id: string) => {
      const row = await (rowsAt as any)(collection, workspaceId, id)
      if (collection === 'inboxes' && !changed) {
        changed = true
        expect((await call('PATCH', draftPath(draft.id), { text: 'Wait, not yet.' })).status).toBe(200)
      }
      return row
    }) as typeof store.get
    expect(refusal(await call('POST', sendPath(draft.id)))).toEqual([409, 'draft_changed'])
    expect(mailed()).toHaveLength(0)
    expect((await call('POST', sendPath(draft.id))).status).toBe(200)
    expect(mailed().map(({ message }) => textOf(message))).toEqual(['Wait, not yet.'])
  })

  test('still answers in its thread when the email it answers was deleted', async () => {
    const { arrive, held, call, mailed, refusal, thread, email, draft, emails, messageId } = await (async () => {
      const world = await drafted({ subject: '' })
      const second = await world.arrive({
        from: 'bo@sender.test',
        headers: [`In-Reply-To: ${(await world.rows('inbox_emails'))[0].messageId}`],
      })
      return { ...world, messageId: second.messageId }
    })()
    expect((await held()).thread).toMatchObject({ id: thread.id, emails: 2 })
    const forward = await call('POST', API_PATHS.DASHBOARD_DRAFTS, { email: email.id, kind: 'forward', to: 'boss@partner.test' })
    expect(forward.status).toBe(200)
    expect((await call('DELETE', receivedPath(email.id))).status).toBe(200)
    expect(refusal(await call('POST', sendPath(forward.body.id)))).toEqual([409, 'forward_body'])
    const sent = await call('POST', sendPath(draft.id))
    expect(sent.status).toBe(200)
    expect(sent.body).toMatchObject({ threadId: thread.id, to: ['grace@sender.test'], subject: 'Re: Where is my order?' })
    expect(mailed()).toHaveLength(1)
    expect(mailed()[0].headers['In-Reply-To'] ?? mailed()[0].raw).toContain(messageId)
    expect(await emails(thread.id)).toHaveLength(2)
    await arrive()
  })

  test('names no file that somebody took out meanwhile, and leaves none behind', async () => {
    const { store, call, draft, refusal, rows, files, kept } = await drafted()
    const file = (filename: string) => ({ filename, content: btoa(filename) })
    const first = await call('PATCH', draftPath(draft.id), { attachments: [file('a.txt'), file('b.txt')] })
    const [a, b] = first.body.attachments
    const change = (attachments: unknown[]) => call('PATCH', draftPath(draft.id), { attachments })
    const replace = store.replace.bind(store)
    let raced = false
    store.replace = (async (collection: string, ...rest: any[]) => {
      if (collection === 'inbox_drafts' && !raced) {
        raced = true
        expect((await change([{ id: b.id }])).status).toBe(200)
      }
      return (replace as any)(collection, ...rest)
    }) as typeof store.replace
    expect(refusal(await change([{ id: a.id }, { id: b.id }, file('c.txt')]))).toEqual([409, 'draft_changed'])
    const [row] = await rows('inbox_drafts')
    expect(row.files.map(({ id }: any) => id)).toEqual([b.id])
    expect(await kept()).toEqual([row.files[0].key])

    const removeWhere = store.removeWhere.bind(store)
    let added = false
    store.removeWhere = (async (collection: string, match: any) => {
      if (collection === 'inbox_drafts' && !added) {
        added = true
        expect((await change([{ id: b.id }, file('d.txt')])).status).toBe(200)
        expect(await kept()).toHaveLength(2)
      }
      return (removeWhere as any)(collection, match)
    }) as typeof store.removeWhere
    expect((await call('DELETE', draftPath(draft.id))).status).toBe(200)
    expect(await rows('inbox_drafts')).toEqual([])
    expect(await kept()).toEqual([])
    expect(await files.get(row.files[0].key)).toBeNull()
  })

  test('begun in a thread that is deleted at that moment is refused and leaves nothing', async () => {
    const { arrive, held, store, call, refusal, rows, kept } = await ready(kind)
    await arrive()
    const { thread, email } = await held()
    const insert = store.insert.bind(store)
    store.insert = (async (collection: string, row: any) => {
      const made = await (insert as any)(collection, row)
      if (collection === 'inbox_drafts') {
        expect((await call('DELETE', threadPath(thread.id))).status).toBe(200)
      }
      return made
    }) as typeof store.insert
    const answer = await call('POST', API_PATHS.DASHBOARD_DRAFTS, {
      email: email.id,
      kind: 'forward',
      to: 'boss@partner.test',
      attachments: [{ filename: 'a.txt', content: btoa('a') }],
    })
    expect(refusal(answer)).toEqual([404, 'not_found'])
    for (const collection of ['inbox_threads', 'inbox_drafts', 'inbox_emails']) {
      expect(await rows(collection)).toEqual([])
    }
    expect(await kept()).toEqual([])
  })

  test('is counted right again after a count that could not be written', async () => {
    const { arrive, held, store, call, rows } = await ready(kind)
    await arrive()
    const { email } = await held()
    const forward = () => call('POST', API_PATHS.DASHBOARD_DRAFTS, { email: email.id, kind: 'forward', to: 'boss@partner.test' })
    failing(store, 'replace', 'inbox_threads', 3)
    expect((await forward()).status).toBe(500)
    expect((await rows('inbox_threads'))[0].drafts).toBe(0)
    expect((await forward()).status).toBe(200)
    expect((await held()).thread.drafts).toBe(2)
    for (const { id } of await rows('inbox_drafts')) {
      expect((await call('DELETE', draftPath(id))).status).toBe(200)
    }
    expect((await held()).thread.drafts).toBe(0)
  })

  test('is not left behind by an inbox that goes while it is made', async () => {
    const { store, call, email, made, rows, refusal, draft } = await drafted()
    expect((await call('DELETE', draftPath(draft.id))).status).toBe(200)
    const insert = store.insert.bind(store)
    store.insert = (async (collection: string, row: any) => {
      const added = await (insert as any)(collection, row)
      if (collection === 'inbox_drafts') expect((await call('DELETE', inboxPath(made.id))).status).toBe(200)
      return added
    }) as typeof store.insert
    const late = await call('POST', API_PATHS.DASHBOARD_DRAFTS, {
      email: email.id,
      kind: 'forward',
      to: 'boss@partner.test',
      text: 'For you.',
      attachments: [{ filename: 'a.txt', content: btoa('a file') }],
    })
    expect(refusal(late)).toEqual([404, 'not_found'])
    expect(await rows('inbox_drafts')).toEqual([])
    expect(await rows('inbox_emails')).toEqual([])
  })

  test('leaves no count below zero when its thread goes while it is sent', async () => {
    const { store, call, draft, thread, threads } = await drafted()
    const put = store.put.bind(store)
    store.put = (async (collection: string, row: any) => {
      const kept = await (put as any)(collection, row)
      if (collection === 'emails') {
        for (const folder of ['trash', null]) {
          const gone = folder
            ? await call('PATCH', threadPath(thread.id), { folder })
            : await call('DELETE', threadPath(thread.id))
          expect(gone.status).toBe(200)
        }
      }
      return kept
    }) as typeof store.put
    expect((await call('POST', sendPath(draft.id))).status).toBe(200)
    const [left] = await threads()
    expect(left).toMatchObject({ id: thread.id, drafts: 0, emails: 1 })
  })
})

describe.each(Object.keys(STORES))('the files of a draft on the %s store', (kind) => {
  const file = (filename: string) => ({ filename, content: btoa(filename) })

  const drafted = async (over: Record<string, unknown> = {}) => {
    const world = await ready(kind)
    await world.arrive()
    const { thread, email } = await world.held()
    const stored = async (): Promise<number> =>
      (await world.store.get('workspaces', WORKSPACE, WORKSPACE))?.usage.storage ?? 0
    const before = await stored()
    const made = await world.call('POST', API_PATHS.DASHBOARD_DRAFTS, {
      email: email.id,
      text: 'The invoice is attached.',
      attachments: [file('invoice.txt')],
      ...over,
    })
    expect(made.status).toBe(200)
    return { ...world, thread, email, draft: made.body, used: async () => (await stored()) - before }
  }

  test('stay with the email when its thread is deleted while it is sent', async () => {
    const { store, call, draft, thread, emails, rows, kept, files } = await drafted()
    whenKept(store, 'emails', () => true, async () => {
      expect((await call('DELETE', threadPath(thread.id))).status).toBe(200)
    })
    expect((await call('POST', sendPath(draft.id))).status).toBe(200)
    const [sent] = await emails(thread.id)
    expect(sent.attachments).toMatchObject([{ filename: 'invoice.txt', downloadUrl: expect.any(String) }])
    const [link] = await rows('inbox_emails')
    expect(await kept()).toEqual([link.files[0].key])
    expect(await files.get(link.files[0].key)).not.toBeNull()
    expect(await rows('inbox_drafts')).toEqual([])
    expect((await call('DELETE', threadPath(thread.id))).status).toBe(200)
    expect(await kept()).toEqual([])
    expect(await files.get(link.files[0].key)).toBeNull()
  })

  test('stay with the email when it joins while its thread is being deleted', async () => {
    const { store, call, draft, thread, rows, kept, files, pass, minutes } = await drafted()
    pass(1_000)
    const marked = Promise.withResolvers<void>()
    const answered = Promise.withResolvers<void>()
    const amend = store.amend.bind(store)
    store.amend = (async (collection: string, workspaceId: string, id: string, change: any) => {
      const answer = await (amend as any)(collection, workspaceId, id, change)
      if (collection === 'inbox_threads' && change.set?.folder === 'trash') {
        marked.resolve()
        await answered.promise
      }
      return answer
    }) as typeof store.amend
    let deleted: ReturnType<typeof call> | null = null
    whenKept(store, 'emails', () => true, async () => {
      deleted = call('DELETE', threadPath(thread.id))
      await marked.promise
    })
    expect((await call('POST', sendPath(draft.id))).status).toBe(200)
    answered.resolve()
    expect((await deleted!).status).toBe(200)
    pass(3 * MINUTE)
    await minutes(1)
    const [link, ...others] = await rows('inbox_emails')
    expect(others).toEqual([])
    expect(await kept()).toEqual([link.files[0].key])
    expect(await files.get(link.files[0].key)).not.toBeNull()
    expect(await rows('inbox_threads')).toMatchObject([{ id: link.threadId, emails: 1, drafts: 0 }])
  })

  test('stay with the email when an edit fails while it is sent and its thread is deleted', async () => {
    const { store, call, draft, thread, rows, kept, files } = await drafted()
    whenKept(store, 'emails', () => true, async () => {
      expect((await call('DELETE', threadPath(thread.id))).status).toBe(200)
    })
    const sent = meanwhile(store, 'get', 'inbox_drafts', async () => {
      expect((await call('POST', sendPath(draft.id))).status).toBe(200)
    })
    const written = failing(store, 'replace', 'inbox_drafts', 1)
    expect((await call('PATCH', draftPath(draft.id), { text: 'Other words.' })).status).toBe(500)
    expect([sent.times, written.failed]).toEqual([1, 1])
    const [link] = await rows('inbox_emails')
    expect(await kept()).toEqual([link.files[0].key])
    expect(await files.get(link.files[0].key)).not.toBeNull()
  })

  test('go when the email is refused and its thread was deleted meanwhile', async () => {
    const { store, call, draft, thread, rows, kept, used, api } = await drafted()
    expect(await used()).toBe('invoice.txt'.length)
    const amend = store.amend.bind(store)
    store.amend = (async (collection: string, workspaceId: string, id: string, change: any) => {
      const answer = await (amend as any)(collection, workspaceId, id, change)
      if (collection === 'inbox_drafts' && change.set?.state === 'sending') {
        expect((await call('DELETE', threadPath(thread.id))).status).toBe(200)
        api.state.refuseSend = { status: 422, code: 'refused', message: 'Not this one.' }
      }
      return answer
    }) as typeof store.amend
    expect((await call('POST', sendPath(draft.id))).status).toBeGreaterThanOrEqual(400)
    expect(await rows('inbox_drafts')).toEqual([])
    expect(await kept()).toEqual([])
    expect(await used()).toBe(0)
  })

  test('go when the send is refused while its thread is being deleted', async () => {
    const { store, call, api, draft, thread, rows, kept, used } = await drafted()
    api.state.refuseSend = { status: 422, code: 'refused', message: 'Not this one.' }
    const read = Promise.withResolvers<void>()
    const answered = Promise.withResolvers<void>()
    const seen: string[] = []
    let deleted: ReturnType<typeof call> | null = null
    const rowsOf = store.rows.bind(store)
    store.rows = (async (collection: string, query: any) => {
      const found = await (rowsOf as any)(collection, query)
      if (collection === 'inbox_drafts' && deleted && seen.length === 0) {
        seen.push(...found.map(({ state }: any) => state))
        read.resolve()
        await answered.promise
      }
      return found
    }) as typeof store.rows
    const amend = store.amend.bind(store)
    store.amend = (async (collection: string, workspaceId: string, id: string, change: any) => {
      const answer = await (amend as any)(collection, workspaceId, id, change)
      if (collection === 'inbox_drafts' && change.set?.state === 'sending') {
        deleted = call('DELETE', threadPath(thread.id))
        await read.promise
      }
      return answer
    }) as typeof store.amend
    expect((await call('POST', sendPath(draft.id))).status).toBeGreaterThanOrEqual(400)
    expect(seen).toEqual(['sending'])
    expect(await rows('inbox_drafts')).toMatchObject([{ state: 'open' }])
    answered.resolve()
    expect((await deleted!).status).toBe(200)
    expect(await rows('inbox_drafts')).toEqual([])
    expect(await kept()).toEqual([])
    expect(await used()).toBe(0)
  })

  test('go when an edit took them out and its answer got lost', async () => {
    const { store, call, draft, rows, kept, used } = await drafted()
    const written = answerLost(store, 'replace', 'inbox_drafts')
    expect((await call('PATCH', draftPath(draft.id), { attachments: [] })).status).toBe(500)
    expect(written.lost).toBe(1)
    expect(await rows('inbox_drafts')).toMatchObject([{ files: [] }])
    expect(await kept()).toEqual([])
    expect(await used()).toBe(0)
  })

  test('go when an edit took out what another one had just put in and its answer got lost', async () => {
    const { store, call, draft, rows, kept, used } = await drafted()
    const [{ updatedAt }] = await rows('inbox_drafts')
    const change = (name: string) =>
      call('PATCH', draftPath(draft.id), { attachments: [file(name)] })
    const other = meanwhile(store, 'get', 'inbox_drafts', async () => {
      expect((await change('theirs.txt')).status).toBe(200)
    })
    const written = answerLost(
      store,
      'replace',
      'inbox_drafts',
      (_row, when) => when.updatedAt > updatedAt,
    )
    expect((await change('mine.txt')).status).toBe(500)
    expect([other.times, written.lost]).toEqual([1, 1])
    const [{ files }] = await rows('inbox_drafts')
    expect(files).toMatchObject([{ filename: 'mine.txt' }])
    expect(await kept()).toEqual([files[0].key])
    expect(await used()).toBe(files[0].size)
  })

  test('go with a draft that could not be written', async () => {
    const { store, call, draft, email, rows, kept, used } = await drafted()
    const insert = failing(store, 'insert', 'inbox_drafts', 3)
    const second = {
      email: email.id,
      kind: 'forward',
      to: 'boss@partner.test',
      attachments: [file('a.txt')],
    }
    expect((await call('POST', API_PATHS.DASHBOARD_DRAFTS, second)).status).toBe(500)
    expect(insert.failed).toBe(3)
    expect(await kept()).toHaveLength(1)
    const replace = failing(store, 'replace', 'inbox_drafts', 1)
    const change = { attachments: [{ id: draft.attachments[0].id }, file('b.txt')] }
    expect((await call('PATCH', draftPath(draft.id), change)).status).toBe(500)
    expect(replace.failed).toBe(1)
    const [row] = await rows('inbox_drafts')
    expect(await kept()).toEqual(row.files.map(({ key }: any) => key))
    expect(await used()).toBe('invoice.txt'.length)
  })

  test('go when the answer to the removal of the draft got lost', async () => {
    const { store, call, draft, thread, rows, kept, used } = await drafted()
    const removal = answerLost(store, 'removeWhere', 'inbox_drafts')
    expect((await call('DELETE', threadPath(thread.id))).status).toBe(200)
    expect(removal.lost).toBe(1)
    expect((await call('GET', draftPath(draft.id))).status).toBe(404)
    for (const collection of ['inbox_threads', 'inbox_drafts', 'inbox_emails']) {
      expect(await rows(collection)).toEqual([])
    }
    expect(await kept()).toEqual([])
    expect(await used()).toBe(0)
  })

  test('are kept and freed also when the database fails twice in between', async () => {
    const { store, call, draft, rows, kept, used, files } = await drafted()
    const insert = failing(store, 'insert', 'stored_files', 2)
    const change = { attachments: [file('a.txt')] }
    expect((await call('PATCH', draftPath(draft.id), change)).status).toBe(200)
    expect(insert.failed).toBe(2)
    const [row] = await rows('inbox_drafts')
    expect(await kept()).toEqual([row.files[0].key])
    expect(await used()).toBe('a.txt'.length)
    const read = failing(store, 'getMany', 'stored_files', 2)
    expect((await call('DELETE', draftPath(draft.id))).status).toBe(200)
    expect(read.failed).toBe(2)
    expect(await kept()).toEqual([])
    expect(await used()).toBe(0)
    expect(await files.get(row.files[0].key)).toBeNull()
  })
})

describe.each(Object.keys(STORES))('a thread that is deleted on the %s store', (kind) => {
  const answerTo = (id: string) => ({
    subject: 'Re: Where is my order?',
    headers: [`References: <${id}@${DOMAIN}>`],
  })

  const started = async () => {
    const world = await ready(kind)
    await world.arrive({ subject: 'Where is my order?' })
    const { thread, email } = await world.held()
    return { ...world, thread, email }
  }

  test('is gone although somebody moved it at that moment', async () => {
    const { store, call, thread, rows } = await started()
    const moved = meanwhile(store, 'get', 'inboxes', () =>
      call('PATCH', threadPath(thread.id), { folder: 'archive' }),
    )
    expect((await call('DELETE', threadPath(thread.id))).status).toBe(200)
    expect(moved.times).toBe(1)
    expect((await call('GET', threadPath(thread.id))).status).toBe(404)
    for (const collection of ['inbox_threads', 'inbox_emails']) {
      expect(await rows(collection)).toEqual([])
    }
  })

  test.each([
    [2, 1],
    [9, 0],
  ])('is answered as deleted when its event fails %i times to be made', async (times, events) => {
    const { store, call, thread, rows, hooked, told } = await started()
    await hooked(['inbox.thread.folder.updated'])
    expect((await call('PATCH', threadPath(thread.id), { assignee: 'mem_linus' })).status).toBe(200)
    let reading: ReturnType<typeof failing> | null = null
    const erased = meanwhile(store, 'removeWhere', 'inbox_threads', async () => {
      reading = failing(store, 'get', 'members', times)
    })
    expect((await call('DELETE', threadPath(thread.id))).status).toBe(200)
    expect(erased.times).toBe(1)
    expect(reading!.failed).toBeGreaterThanOrEqual(2)
    expect(await rows('inbox_threads')).toEqual([])
    expect(told()).toHaveLength(events)
  })

  test('comes back with an answer that arrived meanwhile, whoever deletes it twice', async () => {
    const { store, call, arrive, pass, thread, rows, emails } = await started()
    pass(1_000)
    const again = meanwhile(store, 'get', 'inboxes', async () => {
      const placed = meanwhile(
        store,
        'replace',
        'inbox_emails',
        async () => {
          expect((await call('DELETE', threadPath(thread.id))).status).toBe(200)
        },
        (row) => row.threadId === thread.id,
      )
      await arrive(answerTo(thread.id))
      expect(placed.times).toBe(1)
      expect(await rows('inbox_threads')).toMatchObject([{ id: thread.id, emails: 1 }])
    })
    expect((await call('DELETE', threadPath(thread.id))).status).toBe(200)
    expect(again.times).toBe(1)
    expect(await rows('inbox_threads')).toMatchObject([{ id: thread.id, emails: 1, folder: 'inbox' }])
    expect(await emails(thread.id)).toMatchObject([{ subject: 'Re: Where is my order?' }])
  })

  test('comes back with an answer on its way, also when two people delete it at once', async () => {
    const { store, call, pass, thread, rows, emails } = await started()
    pass(1_000)
    const read = Promise.withResolvers<void>()
    const answered = Promise.withResolvers<void>()
    const get = store.get.bind(store)
    let readers = 0
    const amend = store.amend.bind(store)
    let hidden = 0
    let slower: ReturnType<typeof call> | null = null
    whenKept(store, 'emails', () => true, async () => {
      store.get = (async (collection: string, workspaceId: string, id: string) => {
        const row = await (get as any)(collection, workspaceId, id)
        if (collection === 'inboxes' && readers < 2) {
          readers += 1
          if (readers === 2) read.resolve()
          await read.promise
        }
        return row
      }) as typeof store.get
      store.amend = (async (collection: string, workspaceId: string, id: string, change: any) => {
        const answer = await (amend as any)(collection, workspaceId, id, change)
        if (collection === 'inbox_threads' && change.set?.folder === 'trash') {
          hidden += 1
          if (hidden === 1) await answered.promise
        }
        return answer
      }) as typeof store.amend
      const both = [1, 2].map(() => call('DELETE', threadPath(thread.id)))
      slower = Promise.all(both).then(([one]) => one!)
      expect((await Promise.race(both)).status).toBe(200)
    })
    const reply = await call('POST', replyPath(thread.id), { text: 'It is on its way.' })
    expect(reply.status).toBe(200)
    expect(readers).toBe(2)
    answered.resolve()
    expect((await slower!).status).toBe(200)
    expect(await rows('inbox_threads')).toMatchObject([{ id: thread.id, emails: 1, folder: 'sent' }])
    expect(await emails(thread.id)).toMatchObject([{ id: reply.body.id }])
  })

  test('leaves no note behind that was written at that moment', async () => {
    const { store, call, thread, rows } = await started()
    const deleted = meanwhile(store, 'list', 'inbox_notes', () =>
      call('DELETE', threadPath(thread.id)),
    )
    await call('POST', notesPath(thread.id), { text: 'Finance is looking into it.' })
    expect(deleted.times).toBe(1)
    expect(await rows('inbox_threads')).toEqual([])
    expect(await rows('inbox_notes')).toEqual([])
  })

  test('takes such a note away although the database fails meanwhile', async () => {
    const { store, call, thread, rows } = await started()
    const deleted = meanwhile(store, 'list', 'inbox_notes', () =>
      call('DELETE', threadPath(thread.id)),
    )
    const away = failing(store, 'remove', 'inbox_notes', 2)
    await call('POST', notesPath(thread.id), { text: 'Finance is looking into it.' })
    expect([deleted.times, away.failed]).toEqual([1, 2])
    expect(await rows('inbox_threads')).toEqual([])
    expect(await rows('inbox_notes')).toEqual([])
  })

  test('goes with its only email although somebody moved it at that moment', async () => {
    const { store, call, thread, email, rows } = await started()
    const moved = meanwhile(store, 'rows', 'inbox_emails', () =>
      call('PATCH', threadPath(thread.id), { folder: 'archive' }),
    )
    expect((await call('DELETE', receivedPath(email.id))).status).toBe(200)
    expect(moved.times).toBe(1)
    expect(await rows('inbox_threads')).toEqual([])
  })

  test('stays with an answer that joins while its only email is deleted', async () => {
    const { store, call, arrive, pass, thread, email, emails, rows } = await started()
    pass(1_000)
    const joined = meanwhile(store, 'list', 'inbox_emails', () => arrive(answerTo(thread.id)))
    expect((await call('DELETE', receivedPath(email.id))).status).toBe(200)
    expect(joined.times).toBe(1)
    expect(await rows('inbox_threads')).toMatchObject([{ id: thread.id, emails: 1 }])
    expect(await emails(thread.id)).toMatchObject([{ subject: 'Re: Where is my order?' }])
  })

  test('counts its emails right when one is deleted and the answer to that got lost', async () => {
    const { store, call, arrive, thread, email, rows } = await started()
    await arrive(answerTo(thread.id))
    expect(await rows('inbox_threads')).toMatchObject([{ emails: 2 }])
    const removal = answerLost(store, 'remove', 'inbox_emails')
    expect((await call('DELETE', receivedPath(email.id))).status).toBe(200)
    expect(removal.lost).toBe(1)
    expect(await rows('inbox_threads')).toMatchObject([{ id: thread.id, emails: 1 }])
  })

  test('loses an email by the next request when the first one could not', async () => {
    const { store, call, arrive, thread, email, rows } = await started()
    await arrive(answerTo(thread.id))
    const removal = failing(store, 'remove', 'inbox_emails', 3)
    expect((await call('DELETE', receivedPath(email.id))).status).toBe(500)
    expect(removal.failed).toBe(3)
    expect(await rows('inbox_threads')).toMatchObject([{ emails: 2 }])
    expect((await call('DELETE', receivedPath(email.id))).status).toBe(200)
    expect(await rows('inbox_threads')).toMatchObject([{ id: thread.id, emails: 1 }])
    expect((await rows('inbox_emails')).map(({ id }) => id)).not.toContain(email.id)
  })
})

describe.each(Object.keys(STORES))('an inbox on the %s store', (kind) => {
  const filled = async () => {
    const world = await ready(kind)
    await world.arrive()
    const { thread, email } = await world.held()
    const draft = await world.call('POST', API_PATHS.DASHBOARD_DRAFTS, {
      email: email.id,
      text: 'Here it is.',
      attachments: [{ filename: 'invoice.txt', content: btoa('invoice') }],
    })
    expect(draft.status).toBe(200)
    expect(await world.kept()).toHaveLength(1)
    return { ...world, thread, email }
  }

  const COLLECTIONS = ['inboxes', 'inbox_threads', 'inbox_emails', 'inbox_drafts', 'inbox_notes']

  test('goes with its files, also when they could not be removed at first', async () => {
    const { call, made, rows, kept, files } = await filled()
    const removeUnder = files.removeUnder.bind(files)
    let refusals = 0
    files.removeUnder = async (prefix) => {
      refusals += 1
      if (refusals === 1) throw new Error(AWAY)
      return removeUnder(prefix)
    }
    const [key] = await kept()
    expect((await call('DELETE', inboxPath(made.id))).status).toBe(500)
    expect(await rows('inboxes')).toHaveLength(1)
    expect((await call('DELETE', inboxPath(made.id))).status).toBe(200)
    for (const collection of COLLECTIONS) expect(await rows(collection)).toEqual([])
    expect(await kept()).toEqual([])
    expect(await files.get(key!)).toBeNull()
  })

  test('takes along what came while it was deleted, also when the database fails twice then', async () => {
    const { store, call, made, rows, kept } = await filled()
    let removal: ReturnType<typeof failing> | null = null
    meanwhile(store, 'remove', 'inboxes', async () => {
      removal = failing(store, 'removeWhere', 'inbox_threads', 2)
    })
    expect((await call('DELETE', inboxPath(made.id))).status).toBe(200)
    expect(removal!.failed).toBe(2)
    for (const collection of COLLECTIONS) expect(await rows(collection)).toEqual([])
    expect(await kept()).toEqual([])
  })

  test('takes along what came while it was deleted, also when the answer to its removal got lost', async () => {
    const { store, call, made, arrive, rows, kept, hooked, told } = await filled()
    await hooked(['inbox.deleted'])
    const came = meanwhile(store, 'removeWhere', 'inbox_emails', async () => {
      await arrive({ subject: 'One more' })
    })
    const removal = answerLost(store, 'remove', 'inboxes')
    expect((await call('DELETE', inboxPath(made.id))).status).toBe(200)
    expect([came.times, removal.lost]).toEqual([1, 1])
    for (const collection of COLLECTIONS) expect(await rows(collection)).toEqual([])
    expect(await kept()).toEqual([])
    expect(told()).toHaveLength(1)
  })
})
