import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_INBOX_LINKS_STEP_MS } from '#api/constants/dashboard-inboxes'
import { fillPath } from '#api/constants/paths'
import { DOMAIN, HOUR, inboxWorld, STORES, SUPPORT, WORKSPACE } from '#api-test/inbox-world'

const DAY = 24 * HOUR
const SALES = `sales@${DOMAIN}`

const inboxPath = (id: string) => fillPath(API_PATHS.DASHBOARD_INBOX, { id })
const labelsPath = (id: string) => fillPath(API_PATHS.DASHBOARD_INBOX_LABELS, { id })
const labelPath = (id: string, label: string) => fillPath(API_PATHS.DASHBOARD_INBOX_LABEL, { id, label })
const threadPath = (id: string) => fillPath(API_PATHS.DASHBOARD_THREAD, { id })
const notesPath = (id: string) => fillPath(API_PATHS.DASHBOARD_THREAD_NOTES, { id })

const ready = async (kind: string) => {
  const world = inboxWorld(kind, { model: () => Promise.reject(new Error('not asked')) })
  await world.linked()
  const made = await world.call('POST', API_PATHS.DASHBOARD_INBOXES, { address: SUPPORT, name: 'Support' })
  expect(made.status).toBe(200)
  const list = async (query = '') => world.call('GET', `${API_PATHS.DASHBOARD_THREADS}${query}`)
  const keyed = async (over: Record<string, unknown> = {}) => {
    const key = await world.call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Backend', access: 'full', ...over })
    expect(key.status).toBe(200)
    return key.body.token as string
  }
  const subjects = async (query = '') => {
    const found = await list(query)
    expect(found.status).toBe(200)
    return found.body.data.map((row: any) => row.subject)
  }
  return { ...world, made: made.body, list, keyed, subjects }
}

describe.each(Object.keys(STORES))('inboxes on the %s store', (kind) => {
  test('makes an inbox for an address of a verified domain, and answers it by id and by address', async () => {
    const { call, made } = await ready(kind)
    expect(made).toMatchObject({
      object: 'inbox',
      address: SUPPORT,
      name: 'Support',
      fromName: null,
      unread: 0,
      drafts: 0,
      receiving: true,
      lastReceivedAt: null,
      labels: [],
      agent: { instructions: null, tone: null, actions: [] },
    })
    expect(made.id).toStartWith('inb_')
    const second = await call('POST', API_PATHS.DASHBOARD_INBOXES, { address: `  Sales@${DOMAIN.toUpperCase()} ` })
    expect(second.body).toMatchObject({ address: SALES, name: SALES })
    expect((await call('GET', inboxPath(made.id))).body.id).toBe(made.id)
    expect((await call('GET', inboxPath(`SUPPORT@${DOMAIN}`))).body.id).toBe(made.id)
    expect((await call('GET', inboxPath('inb_none'))).status).toBe(404)
    expect((await call('GET', inboxPath(`none@${DOMAIN}`))).status).toBe(404)
    const listed = await call('GET', API_PATHS.DASHBOARD_INBOXES)
    expect(listed.body.data.map((row: any) => row.address).sort()).toEqual([SALES, SUPPORT])
    expect(listed.body.total).toBe(2)
    expect((await call('GET', `${API_PATHS.DASHBOARD_INBOXES}?q=sales`)).body.data).toHaveLength(1)
  })

  test('refuses an address that is taken, that it cannot answer from, or that is written wrong', async () => {
    const { call, keyed } = await ready(kind)
    const add = async (body: Record<string, unknown>, token?: string) => {
      const answer = await call('POST', API_PATHS.DASHBOARD_INBOXES, body, token)
      return [answer.status, answer.body.error?.code]
    }
    expect(await add({ address: SUPPORT })).toEqual([409, 'inbox_taken'])
    expect(await add({ address: 'support@else.test' })).toEqual([422, 'inbox_domain'])
    expect(await add({ address: 'support@news.example.com' })).toEqual([422, 'inbox_domain'])
    for (const local of ['a+b', '.a', 'a.', 'a..b', "o'brien", 'x'.repeat(65)]) {
      expect(await add({ address: `${local}@${DOMAIN}` })).toEqual([422, 'validation_error'])
    }
    expect(await add({ address: SALES, fromName: 'Bad: name' })).toEqual([422, 'validation_error'])
    expect(await add({ address: SALES, fromName: 'ceo@bank.test' })).toEqual([422, 'validation_error'])
    expect(await add({ address: SALES, fromName: `Sales of ${SUPPORT}` })).toEqual([200, undefined])
    expect(await add({ address: `ops@${DOMAIN}` }, await keyed({ access: 'sending' }))).toEqual([403, 'forbidden'])
  })

  test('lets one of two people who add the same address at once have it', async () => {
    const { call } = await ready(kind)
    const both = await Promise.all(
      ['a', 'b'].map(() => call('POST', API_PATHS.DASHBOARD_INBOXES, { address: SALES })),
    )
    expect(both.map((answer) => answer.status).sort()).toEqual([200, 409])
    expect((await call('GET', API_PATHS.DASHBOARD_INBOXES)).body.total).toBe(2)
  })

  test('changes the names and the agent, and only what was given', async () => {
    const { call, made, hooked, told } = await ready(kind)
    await hooked(['inbox.created', 'inbox.updated', 'inbox.deleted'])
    const named = await call('PATCH', inboxPath(made.id), { fromName: 'Acme Support' })
    expect(named.body).toMatchObject({ name: 'Support', fromName: 'Acme Support' })
    const agent = await call('PATCH', inboxPath(made.id), {
      agent: { instructions: ' Label invoices. ', actions: ['add_labels', 'draft_reply', 'add_labels'] },
    })
    expect(agent.body.agent).toEqual({
      instructions: 'Label invoices.',
      tone: null,
      actions: ['draft_reply', 'add_labels'],
      pausedUntil: null,
    })
    const toned = await call('PATCH', inboxPath(made.id), { agent: { tone: 'concise_casual' } })
    expect(toned.body.agent).toMatchObject({ instructions: 'Label invoices.', tone: 'concise_casual' })
    expect((await call('PATCH', inboxPath(made.id), { fromName: null })).body.fromName).toBeNull()
    expect((await call('PATCH', inboxPath(made.id), {})).status).toBe(422)
    expect((await call('PATCH', inboxPath(made.id), { agent: {} })).status).toBe(422)
    expect((await call('PATCH', inboxPath(made.id), { agent: { actions: ['delete_thread'] } })).status).toBe(422)
    const updates = told('inbox.updated')
    expect(updates).toHaveLength(4)
    expect(updates[0].data).toMatchObject({
      source: 'dashboard',
      inboxId: made.id,
      inbox: { object: 'inbox', id: made.id, fromName: 'Acme Support' },
    })
  })

  test('says when mail does not arrive at the address', async () => {
    const { call, api, made } = await ready(kind)
    api.state.domains[0]!.canSend = false
    const domain = (await call('GET', API_PATHS.DASHBOARD_DOMAINS)).body.data.find((row: any) => row.name === DOMAIN)
    await call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: domain.id }))
    expect((await call('GET', inboxPath(made.id))).body).toMatchObject({ receiving: false, domainId: domain.id })
    await call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: domain.id }))
    expect((await call('GET', inboxPath(made.id))).body).toMatchObject({ receiving: false, domainId: null })
  })

  test('deletes an inbox with all it holds, and leaves the emails where they are', async () => {
    const { call, made, arrive, store, files, hooked, told, list } = await ready(kind)
    await hooked(['inbox.deleted'])
    await arrive()
    const [thread] = (await list()).body.data
    await call('POST', notesPath(thread.id), { text: 'A note.' })
    await call('POST', API_PATHS.DASHBOARD_DRAFTS, {
      email: (await call('GET', fillPath(API_PATHS.DASHBOARD_THREAD_EMAILS, { id: thread.id }))).body.data[0].id,
      text: 'An answer.',
      attachments: [{ filename: 'a.txt', content: btoa('hello') }],
    })
    const removed = await call('DELETE', inboxPath(SUPPORT))
    expect(removed.body).toEqual({ object: 'inbox', id: made.id, deleted: true })
    const all = { workspaceId: WORKSPACE, limit: 1_000, offset: 0 }
    for (const name of ['inboxes', 'inbox_threads', 'inbox_emails', 'inbox_drafts', 'inbox_notes'] as const) {
      expect(await store.rows(name, all)).toEqual([])
    }
    expect(await store.rows('inbound', all)).toHaveLength(1)
    expect(await files.removeUnder('inboxes/')).toBe(0)
    expect(told('inbox.deleted').map((event) => event.data)).toEqual([{ source: 'dashboard', inboxId: made.id }])
    expect((await call('GET', threadPath(thread.id))).status).toBe(404)
    expect((await call('GET', inboxPath(made.id))).status).toBe(404)
    const again = await call('POST', API_PATHS.DASHBOARD_INBOXES, { address: SUPPORT })
    expect(again.status).toBe(200)
    expect((await list('?folder=inbox')).body.data).toEqual([])
  })

  test('answers no test key', async () => {
    const { call, keyed, arrive, list, made } = await ready(kind)
    await arrive()
    const [{ id }] = (await list()).body.data
    const token = await keyed({ access: 'sending', mode: 'test' })
    for (const path of [
      API_PATHS.DASHBOARD_INBOXES,
      inboxPath(made.id),
      API_PATHS.DASHBOARD_THREADS,
      threadPath(id),
      fillPath(API_PATHS.DASHBOARD_THREAD_EMAILS, { id }),
      API_PATHS.DASHBOARD_DRAFTS,
    ]) {
      expect((await call('GET', path, undefined, token)).status).toBe(403)
    }
    const reply = await call('POST', fillPath(API_PATHS.DASHBOARD_THREAD_REPLY, { id }), { text: 'Hello.' }, token)
    expect(reply.status).toBe(403)
  })
})

describe.each(Object.keys(STORES))('labels on the %s store', (kind) => {
  test('makes, renames and deletes a label, each name once', async () => {
    const { call, made } = await ready(kind)
    const billing = await call('POST', labelsPath(made.id), { name: ' Billing ', color: '#2563eb' })
    expect(billing.body).toMatchObject({ object: 'inbox_label', name: 'Billing', color: '#2563EB' })
    const picked = await call('POST', labelsPath(SUPPORT), { name: 'Refund' })
    expect(picked.body.color).toMatch(/^#[0-9A-F]{6}$/)
    expect(picked.body.color).not.toBe('#2563EB')
    expect((await call('POST', labelsPath(made.id), { name: 'billing' })).body.error.code).toBe('label_taken')
    const red = await call('POST', labelsPath(made.id), { name: 'Red', color: 'red' })
    expect(red.status).toBe(422)
    expect(red.body.error.message).toContain('six hex digits, such as #2563EB')
    expect((await call('PATCH', labelPath(made.id, picked.body.id), { name: 'BILLING' })).status).toBe(409)
    const renamed = await call('PATCH', labelPath(made.id, billing.body.id), { name: 'BILLING' })
    expect(renamed.body).toMatchObject({ id: billing.body.id, name: 'BILLING', color: '#2563EB' })
    expect((await call('PATCH', labelPath(made.id, billing.body.id), {})).status).toBe(422)
    expect((await call('PATCH', labelPath(made.id, 'lbl_none'), { name: 'X' })).status).toBe(404)
    const held = await call('GET', inboxPath(made.id))
    expect(held.body.labels.map((label: any) => label.name)).toEqual(['BILLING', 'Refund'])
    expect((await call('DELETE', labelPath(made.id, billing.body.id))).body.deleted).toBe(true)
    expect((await call('DELETE', labelPath(made.id, billing.body.id))).status).toBe(404)
  })

  test('takes 100 labels and no more', async () => {
    const { call, made } = await ready(kind)
    for (let start = 0; start < 95; start += 5) {
      for (let at = 0; at < 5; at += 1) {
        expect((await call('POST', labelsPath(made.id), { name: `Label ${start + at}` })).status).toBe(200)
      }
    }
    const last = []
    for (let at = 95; at < 102; at += 1) {
      last.push((await call('POST', labelsPath(made.id), { name: `Label ${at}` })).status)
    }
    expect(last).toEqual([200, 200, 200, 200, 200, 403, 403])
    expect((await call('GET', inboxPath(made.id))).body.labels).toHaveLength(100)
  })

  test('puts labels on a thread and takes them off, and forgets the ones that were deleted', async () => {
    const { call, made, arrive, list, hooked, told } = await ready(kind)
    await hooked(['inbox.thread.labels.updated'])
    const billing = (await call('POST', labelsPath(made.id), { name: 'Billing' })).body
    const refund = (await call('POST', labelsPath(made.id), { name: 'Refund' })).body
    await arrive()
    const [{ id }] = (await list()).body.data
    const names = (body: any) => body.labels.map((label: any) => label.name)
    expect(names((await call('PATCH', threadPath(id), { addLabels: ['billing'] })).body)).toEqual(['Billing'])
    expect(names((await call('PATCH', threadPath(id), { addLabels: [refund.id, 'Billing'] })).body)).toEqual(['Billing', 'Refund'])
    expect(names((await call('PATCH', threadPath(id), { labels: ['Refund'] })).body)).toEqual(['Refund'])
    expect(names((await call('PATCH', threadPath(id), { removeLabels: ['Billing'] })).body)).toEqual(['Refund'])
    const unknown = await call('PATCH', threadPath(id), { addLabels: ['Nope'] })
    expect([unknown.status, unknown.body.error.code]).toEqual([422, 'label_missing'])
    const changes = told('inbox.thread.labels.updated').map(({ data }) => [
      data.added.map((label: any) => label.name),
      data.removed.map((label: any) => label.name),
    ])
    expect(changes).toEqual([[['Billing'], []], [['Refund'], []], [[], ['Billing']]])
    expect((await list('?label=Refund')).status).toBe(422)
    expect((await list(`?label=${refund.id}`)).body.data).toHaveLength(1)
    expect((await list(`?inbox=${SUPPORT}&label=refund`)).body.data).toHaveLength(1)
    expect((await list(`?inbox=${SUPPORT}&label=billing`)).body.data).toHaveLength(0)
    await call('DELETE', labelPath(made.id, refund.id))
    expect(names((await call('GET', threadPath(id))).body)).toEqual([])
    expect(told('inbox.thread.labels.updated')).toHaveLength(3)
    expect(names((await call('PATCH', threadPath(id), { labels: [billing.id] })).body)).toEqual(['Billing'])
    expect(told('inbox.thread.labels.updated').at(-1).data).toMatchObject({
      added: [{ id: billing.id, name: 'Billing' }],
      removed: [],
    })
  })
})

describe.each(Object.keys(STORES))('threads on the %s store', (kind) => {
  test('lists the folders of an inbox, the one that was active last first', async () => {
    const { call, arrive, list, subjects, pass, made } = await ready(kind)
    const other = await call('POST', API_PATHS.DASHBOARD_INBOXES, { address: SALES })
    for (const subject of ['One', 'Two', 'Three']) {
      await arrive({ subject, from: `${subject.toLowerCase()}@sender.test`, spam: subject === 'Two' })
      pass(HOUR)
    }
    await arrive({ subject: 'Four', to: SALES })
    expect(await subjects()).toEqual(['Four', 'Three', 'One'])
    expect(await subjects(`?inbox=${made.id}`)).toEqual(['Three', 'One'])
    expect(await subjects(`?inbox=${other.body.id}`)).toEqual(['Four'])
    expect(await subjects('?folder=spam')).toEqual(['Two'])
    expect(await subjects('?folder=archive')).toEqual([])
    const first = await list('?limit=1')
    expect(first.body).toMatchObject({ total: 3, hasMore: true })
    const after = await list(`?limit=1&after=${first.body.data[0].id}`)
    expect(after.body.data[0].subject).toBe('Three')
    const counts = (await call('GET', API_PATHS.DASHBOARD_INBOXES)).body.data
    expect(counts.map((row: any) => [row.address, row.unread]).sort()).toEqual([[SALES, 1], [SUPPORT, 2]])
    expect((await list('?folder=drafts')).status).toBe(422)
    expect((await list('?inbox=inb_none')).status).toBe(404)
  })

  test('searches the emails of a thread by words, people, dates and files', async () => {
    const { arrive, subjects, pass, clock, call, list } = await ready(kind)
    clock.now = Date.UTC(2026, 11, 1, 10)
    await arrive({
      subject: 'Refund for order 1001',
      text: 'The blue lamp arrived broken.',
      from: 'grace@sender.test',
      attachments: [{ id: 'a', filename: 'photo-of-lamp.png', mimeType: 'image/png', size: 10, url: 'https://files.platform.test/a' }],
    })
    pass(2 * DAY)
    await arrive({ subject: 'Order 1002', text: 'When does the red lamp ship?', from: 'ada@other.test', fromName: 'Ada Lovelace' })
    pass(2 * DAY)
    await arrive({ subject: 'Newsletter', text: 'Lamps of the month, and 100% off.', from: 'news@shop.test', fromName: null })
    const by = (q: string) => subjects(`?q=${encodeURIComponent(q)}`)
    expect(await by('lamp')).toEqual(['Newsletter', 'Order 1002', 'Refund for order 1001'])
    expect(await by('blue lamp')).toEqual(['Refund for order 1001'])
    expect(await by('"lamp ship"')).toEqual(['Order 1002'])
    expect(await by('lamp -red')).toEqual(['Newsletter', 'Refund for order 1001'])
    expect(await by('lamp -"of the month" -blue')).toEqual(['Order 1002'])
    expect(await by('photo-of-lamp')).toEqual(['Refund for order 1001'])
    expect(await by('100%')).toEqual(['Newsletter'])
    expect(await by('from:lovelace')).toEqual(['Order 1002'])
    expect(await by('from:ada from:grace')).toEqual(['Order 1002', 'Refund for order 1001'])
    expect(await by('from:grace lamp')).toEqual(['Refund for order 1001'])
    expect(await by('from:grace red')).toEqual([])
    expect(await by('has:attachment')).toEqual(['Refund for order 1001'])
    expect(await by('after:2026-12-02')).toEqual(['Newsletter', 'Order 1002'])
    expect(await by('after:2026-12-03 before:2026-12-05')).toEqual(['Order 1002'])
    expect(await by('to:support')).toHaveLength(3)
    expect(await by('cc:support')).toEqual([])
    expect(await by('is:read')).toEqual([])
    const [{ id }] = (await list('?q=ship')).body.data
    await call('PATCH', threadPath(id), { read: true, folder: 'archive' })
    expect(await by('is:unread lamp')).toEqual(['Newsletter', 'Refund for order 1001'])
    expect(await by('lamp in:archive')).toEqual(['Order 1002'])
    expect(await by('lamp')).toHaveLength(3)
    expect(await subjects('?status=unread')).toEqual(['Newsletter', 'Refund for order 1001'])
    expect(await subjects('?status=read')).toEqual([])
    expect(await subjects('?status=read&folder=archive')).toEqual(['Order 1002'])
    for (const wrong of ['has:nothing', 'is:odd', 'in:drafts', 'after:yesterday', 'before:2026-13-40', 'after:2026-02-30', 'x '.repeat(33)]) {
      expect((await list(`?q=${encodeURIComponent(wrong)}`)).status).toBe(422)
    }
  })

  test('finds what you wrote in under Sent, unless it is spam or in the trash', async () => {
    const { call, arrive, list, subjects, pass, made } = await ready(kind)
    await arrive({ subject: 'Lamp', text: 'Is the lamp in stock?' })
    pass(HOUR)
    await arrive({ subject: 'Chair', text: 'Is the chair in stock?', from: 'ada@other.test' })
    pass(HOUR)
    const [chair, lamp] = (await list()).body.data
    const answered = await call('POST', fillPath(API_PATHS.DASHBOARD_THREAD_REPLY, { id: lamp.id }), {
      text: 'Yes, twelve lamps on the shelf.',
    })
    expect(answered.status).toBe(200)
    pass(HOUR)
    const letter = { from: SUPPORT, to: ['bo@example.com'], subject: 'Table', text: 'The table left today.' }
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status).toBe(200)
    const within = `&inbox=${made.id}`
    for (const one of ['', within]) {
      expect(await subjects(`?folder=inbox${one}`)).toEqual(['Lamp', 'Chair'])
      expect(await subjects(`?folder=sent${one}`)).toEqual(['Table', 'Lamp'])
      expect(await subjects(`?folder=sent&q=stock${one}`)).toEqual([])
      expect(await subjects(`?folder=sent&q=shelf${one}`)).toEqual(['Lamp'])
      expect(await subjects(`?folder=inbox&q=shelf${one}`)).toEqual([])
      expect(await subjects(`?folder=inbox&q=stock${one}`)).toEqual(['Lamp', 'Chair'])
      expect(await subjects(`?q=${encodeURIComponent('in:inbox in:sent shelf')}${one}`)).toEqual(['Lamp'])
      expect(await subjects(`?q=${encodeURIComponent('in:inbox in:sent')}${one}`)).toEqual(['Table', 'Lamp', 'Chair'])
      expect(await subjects(`?q=${encodeURIComponent('in:archive in:sent')}${one}`)).toEqual(['Table', 'Lamp'])
      expect(await subjects(`?q=shelf${one}`)).toEqual(['Lamp'])
    }
    await call('PATCH', threadPath(lamp.id), { folder: 'archive' })
    expect(await subjects('?folder=sent')).toEqual(['Table', 'Lamp'])
    expect(await subjects('?folder=archive&q=shelf')).toEqual(['Lamp'])
    for (const folder of ['spam', 'trash']) {
      await call('PATCH', threadPath(lamp.id), { folder })
      expect(await subjects(`?folder=sent${within}`)).toEqual(['Table'])
      expect(await subjects('?folder=sent')).toEqual(['Table'])
      expect(await subjects(`?folder=${folder}&q=shelf`)).toEqual(['Lamp'])
    }
    await call('PATCH', threadPath(lamp.id), { folder: 'inbox' })
    expect(await subjects(`?folder=sent${within}`)).toEqual(['Table', 'Lamp'])
    expect((await call('GET', threadPath(chair.id))).body.folder).toBe('inbox')
  })

  test('names the newest email that a search matched', async () => {
    const { call, arrive, list, pass, made } = await ready(kind)
    const { messageId } = await arrive({ subject: 'Lamp', text: 'The lamp is broken.' })
    pass(HOUR)
    await arrive({ subject: 'Re: Lamp', text: 'The lamp still flickers.', headers: [`References: ${messageId}`, `To: ${SUPPORT}`] })
    pass(HOUR)
    const [{ id }] = (await list()).body.data
    await call('POST', fillPath(API_PATHS.DASHBOARD_THREAD_REPLY, { id }), { text: 'A new lamp is on its way.' })
    const [first, second, reply] = (await call('GET', fillPath(API_PATHS.DASHBOARD_THREAD_EMAILS, { id }))).body.data
    const matched = async (query: string) => {
      const found = await list(query)
      expect(found.status).toBe(200)
      return found.body.data.map((row: any) => row.matchedEmailId)
    }
    for (const one of ['', `&inbox=${made.id}`]) {
      expect(await matched(`?folder=inbox${one}`)).toEqual([null])
      expect(await matched(`?q=lamp${one}`)).toEqual([reply.id])
      expect(await matched(`?q=lamp&folder=inbox${one}`)).toEqual([second.id])
      expect(await matched(`?q=lamp&folder=sent${one}`)).toEqual([reply.id])
      expect(await matched(`?q=broken${one}`)).toEqual([first.id])
      expect(await matched(`?q=broken&folder=sent${one}`)).toEqual([])
    }
  })

  test('answers a thread with its notes and drafts, and its emails with text and files', async () => {
    const { call, arrive, list, platformFiles, pass, app, clock } = await ready(kind)
    platformFiles.hold('https://files.platform.test/a', new TextEncoder().encode('png'))
    const { messageId } = await arrive({
      html: '<p>It has not <b>come</b> yet.</p>',
      attachments: [{ id: 'a', filename: 'receipt.pdf', mimeType: 'application/pdf', size: 3, url: 'https://files.platform.test/a' }],
    })
    pass(HOUR)
    await arrive({ subject: 'Re: Where is my order?', text: 'Hello?', headers: [`In-Reply-To: ${messageId}`, `To: ${SUPPORT}`] })
    const [{ id }] = (await list()).body.data
    const note = await call('POST', notesPath(id), { text: ' Ask the warehouse. ' })
    expect(note.body).toMatchObject({ object: 'note', threadId: id, text: 'Ask the warehouse.' })
    const emails = await call('GET', fillPath(API_PATHS.DASHBOARD_THREAD_EMAILS, { id }))
    expect(emails.body).toMatchObject({ total: 2, hasMore: false })
    const [first, second] = emails.body.data
    expect(first).toMatchObject({
      direction: 'inbound',
      from: 'Grace <grace@sender.test>',
      html: '<p>It has not <b>come</b> yet.</p>',
      messageId,
      read: false,
      status: null,
      author: null,
    })
    expect(second).toMatchObject({ text: 'Hello?', attachments: [] })
    const [file] = first.attachments
    expect(file).toMatchObject({ filename: 'receipt.pdf', mimeType: 'application/pdf' })
    const got = await app.fetch(new Request(file.downloadUrl.replace('https://api.opensend.test', 'http://localhost')), {})
    expect(await got.text()).toBe('png')
    const linkAt = async (ms: number): Promise<string> => {
      clock.now = ms
      const again = await call('GET', fillPath(API_PATHS.DASHBOARD_THREAD_EMAILS, { id }))
      return again.body.data[0].attachments[0].downloadUrl
    }
    const quarter = Math.ceil(clock.now / DASHBOARD_INBOX_LINKS_STEP_MS) * DASHBOARD_INBOX_LINKS_STEP_MS
    const link = await linkAt(quarter + 1)
    expect(await linkAt(quarter + DASHBOARD_INBOX_LINKS_STEP_MS)).toBe(link)
    expect(await linkAt(quarter + DASHBOARD_INBOX_LINKS_STEP_MS + 1)).not.toBe(link)
    const draft = await call('POST', API_PATHS.DASHBOARD_DRAFTS, { email: second.id, text: 'On its way.' })
    const whole = await call('GET', threadPath(id))
    expect(whole.body).toMatchObject({ emails: 2, drafts: 1, hasAttachments: false, assignee: null })
    expect(whole.body.notes.map((row: any) => row.text)).toEqual(['Ask the warehouse.'])
    expect(whole.body.openDrafts.map((row: any) => row.id)).toEqual([draft.body.id])
    const last = await call('GET', `${fillPath(API_PATHS.DASHBOARD_THREAD_EMAILS, { id })}?limit=1&offset=1`)
    expect(last.body.data.map((row: any) => row.id)).toEqual([second.id])
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_THREAD_EMAILS, { id: 'thr_none' }))).status).toBe(404)
  })

  test('leads from an email to its thread, whether it was received or sent', async () => {
    const { call, arrive, list } = await ready(kind)
    await arrive()
    await arrive({ to: `nobody@${DOMAIN}` })
    const inbound = (await call('GET', API_PATHS.DASHBOARD_INBOUND)).body.data
    const inboundId = inbound.find(({ to }: any) => to === SUPPORT).id
    const elsewhere = inbound.find(({ to }: any) => to !== SUPPORT).id
    const [{ id }] = (await list()).body.data
    const threadOf = async (path: string, email: string) => {
      const found = await call('GET', fillPath(path, { id: email }))
      expect(found.status).toBe(200)
      return found.body.threadId
    }
    const received = (email: string) => threadOf(API_PATHS.DASHBOARD_INBOUND_EMAIL, email)
    const sent = (email: string) => threadOf(API_PATHS.DASHBOARD_EMAIL, email)
    const reply = await call('POST', fillPath(API_PATHS.DASHBOARD_THREAD_REPLY, { id }), { text: 'On its way.' })
    const other = await call('POST', API_PATHS.DASHBOARD_EMAILS, { from: `billing@${DOMAIN}`, to: 'grace@sender.test', subject: 'Your invoice', text: 'Attached.' })
    expect([reply.status, other.status]).toEqual([200, 200])
    expect([await received(inboundId), await sent(reply.body.id)]).toEqual([id, id])
    expect([await received(elsewhere), await sent(other.body.id)]).toEqual([null, null])
    expect((await call('DELETE', threadPath(id))).status).toBe(200)
    expect([await received(inboundId), await sent(reply.body.id)]).toEqual([null, null])
  })

  test('moves a thread, marks it and gives it to a member, and tells the webhooks what changed', async () => {
    const { call, arrive, list, hooked, told, clock, made } = await ready(kind)
    await hooked(['inbox.thread.folder.updated', 'inbox.thread.assigned', 'inbox.thread.unassigned'])
    await arrive()
    const [{ id }] = (await list()).body.data
    const change = async (body: Record<string, unknown>) => (await call('PATCH', threadPath(id), body)).body
    expect(await change({ read: true })).toMatchObject({ read: true, folder: 'inbox' })
    expect(await change({ read: false })).toMatchObject({ read: false })
    expect(await change({ folder: 'trash' })).toMatchObject({
      folder: 'trash',
      deletesAt: new Date(clock.now + 30 * DAY).toISOString(),
    })
    expect(await change({ folder: 'inbox', read: true })).toMatchObject({ folder: 'inbox', read: true, deletesAt: null })
    expect((await call('PATCH', threadPath(id), { folder: 'sent' })).status).toBe(422)
    expect((await call('PATCH', threadPath(id), {})).status).toBe(422)
    expect(await change({ assignee: 'Grace@example.com' })).toMatchObject({ assignee: { id: 'mem_grace', email: 'grace@example.com' } })
    expect(await change({ assignee: 'mem_linus' })).toMatchObject({ assignee: { name: 'Linus Torvalds' } })
    for (const wrong of ['katherine@example.org', 'mem_none', 'nobody@example.com']) {
      const refused = await call('PATCH', threadPath(id), { assignee: wrong })
      expect([refused.status, refused.body.error.code]).toEqual([422, 'assignee_missing'])
    }
    expect((await list('?assignee=mem_linus')).body.data).toHaveLength(1)
    expect((await list('?assignee=linus@example.org')).body.data).toHaveLength(1)
    expect((await list('?assignee=mem_grace')).body.data).toHaveLength(0)
    expect((await list('?assignee=none')).body.data).toHaveLength(0)
    expect((await change({ assignee: null })).assignee).toBeNull()
    expect((await list('?assignee=none')).body.data).toHaveLength(1)
    expect(told().map(({ type, data }) => [type, data.from ?? data.assigneeEmail ?? null, data.to ?? data.previousAssigneeEmail])).toEqual([
      ['inbox.thread.folder.updated', 'inbox', 'trash'],
      ['inbox.thread.folder.updated', 'trash', 'inbox'],
      ['inbox.thread.assigned', 'grace@example.com', null],
      ['inbox.thread.assigned', 'linus@example.org', 'grace@example.com'],
      ['inbox.thread.unassigned', null, 'linus@example.org'],
    ])
    expect(told()[2].data).toMatchObject({
      source: 'dashboard',
      inboxId: made.id,
      threadId: id,
      assignedByEmail: 'ada@example.com',
      thread: { id, assignee: { email: 'grace@example.com' } },
    })
  })

  test('deletes a thread for good, and one in the trash after 30 days', async () => {
    const { call, arrive, list, store, hooked, told, minutes, pass } = await ready(kind)
    await hooked(['inbox.thread.folder.updated'])
    await arrive({ subject: 'Gone' })
    await arrive({ subject: 'Later', from: 'late@sender.test' })
    const byName = Object.fromEntries((await list()).body.data.map((row: any) => [row.subject, row.id]))
    await call('POST', notesPath(byName.Gone), { text: 'A note.' })
    expect((await call('DELETE', threadPath(byName.Gone))).body).toEqual({ object: 'thread', id: byName.Gone, deleted: true })
    expect((await call('GET', threadPath(byName.Gone))).status).toBe(404)
    expect(told()[0].data).toMatchObject({ from: 'inbox', to: 'trash', threadId: byName.Gone })
    await call('PATCH', threadPath(byName.Later), { folder: 'trash' })
    pass(29 * DAY)
    await minutes()
    expect((await call('GET', threadPath(byName.Later))).status).toBe(200)
    pass(DAY)
    await minutes()
    expect((await call('GET', threadPath(byName.Later))).status).toBe(404)
    const all = { workspaceId: WORKSPACE, limit: 100, offset: 0 }
    expect(await store.rows('inbox_threads', all)).toEqual([])
    expect(await store.rows('inbox_emails', all)).toEqual([])
    expect(await store.rows('inbox_notes', all)).toEqual([])
    expect(await store.rows('inbound', all)).toHaveLength(2)
  })

  test('lets go of an email that is deleted from the received ones', async () => {
    const { call, arrive, list, pass } = await ready(kind)
    const { messageId } = await arrive()
    pass(HOUR)
    await arrive({ text: 'Again.', headers: [`References: ${messageId}`, `To: ${SUPPORT}`] })
    const [{ id }] = (await list()).body.data
    const emails = async () => (await call('GET', fillPath(API_PATHS.DASHBOARD_THREAD_EMAILS, { id }))).body.data
    const [first, second] = await emails()
    await call('DELETE', fillPath(API_PATHS.DASHBOARD_INBOUND_EMAIL, { id: second.id }))
    expect((await emails()).map((row: any) => row.id)).toEqual([first.id])
    expect((await call('GET', threadPath(id))).body).toMatchObject({ emails: 1, snippet: 'It has not come yet.' })
    await call('DELETE', fillPath(API_PATHS.DASHBOARD_INBOUND_EMAIL, { id: first.id }))
    expect((await call('GET', threadPath(id))).status).toBe(404)
  })

  test('keeps no thread for later that lost all it received, but what was sent in it stays', async () => {
    const { call, arrive, list, subjects, pass, threads } = await ready(kind)
    await arrive({ subject: 'Lamp' })
    pass(HOUR)
    const [{ id }] = (await list()).body.data
    await call('POST', fillPath(API_PATHS.DASHBOARD_THREAD_REPLY, { id }), { text: 'It is on its way.' })
    const [first] = (await call('GET', fillPath(API_PATHS.DASHBOARD_THREAD_EMAILS, { id }))).body.data
    await call('DELETE', fillPath(API_PATHS.DASHBOARD_INBOUND_EMAIL, { id: first.id }))
    const [left] = await threads()
    expect(left).toMatchObject({ id, emails: 1, lastArrivedAt: null, sentIn: left!.inboxId })
    expect(left!.lastSentAt).not.toBeNull()
    expect(await subjects('?folder=sent')).toHaveLength(1)
  })
})

describe.each(Object.keys(STORES))('notes on the %s store', (kind) => {
  test('belong to one thread and are deleted there', async () => {
    const { call, arrive, list, keyed } = await ready(kind)
    await arrive({ subject: 'One' })
    await arrive({ subject: 'Two', from: 'two@sender.test' })
    const [two, one] = (await list()).body.data
    const token = await keyed()
    const mine = await call('POST', notesPath(one.id), { text: 'By hand.' })
    const theirs = await call('POST', notesPath(one.id), { text: 'By a program.' }, token)
    expect(mine.body.author).toBe('Ada Lovelace')
    expect(theirs.body.author).toBe('Backend')
    const path = (thread: string) => fillPath(API_PATHS.DASHBOARD_THREAD_NOTE, { id: thread, note: mine.body.id })
    expect((await call('DELETE', path(two.id))).status).toBe(404)
    expect((await call('DELETE', path(one.id))).body.deleted).toBe(true)
    expect((await call('DELETE', path(one.id))).status).toBe(404)
    expect((await call('GET', threadPath(one.id))).body.notes.map((row: any) => row.text)).toEqual(['By a program.'])
    expect((await call('POST', notesPath(one.id), { text: '   ' })).status).toBe(422)
    expect((await call('POST', notesPath('thr_none'), { text: 'Hello.' })).status).toBe(404)
  })
})
