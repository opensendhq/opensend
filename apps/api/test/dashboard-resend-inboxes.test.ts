import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { DOMAIN, HOUR, inboxWorld, ORIGIN, STORES, SUPPORT, WORKSPACE } from '#api-test/inbox-world'
import { Resend } from 'resend'

const DAY = 24 * HOUR
const SALES = `sales@${DOMAIN}`
const RESEND = API_PATHS.DASHBOARD_RESEND

const ready = async (kind: string) => {
  const world = inboxWorld(kind, { model: () => Promise.reject(new Error('not asked')) })
  await world.linked()
  const at = (path = '') => `${RESEND}/inboxes${path}`
  const inside = (path = '') => at(`/${encodeURIComponent(SUPPORT)}${path}`)
  const made = await world.call('POST', at(), { email_address: SUPPORT, name: 'Support', from_name: 'Acme Support' })
  expect([made.status, made.body]).toEqual([201, { object: 'inbox', id: expect.stringMatching(/^inb_/) }])
  const labelled = async (name: string, color?: string) => {
    const label = await world.call('POST', inside('/labels'), { name, ...(color ? { color } : {}) })
    expect(label.status).toBe(201)
    return label.body.id as string
  }
  const listed = async (query = '') => {
    const found = await world.call('GET', inside(`/threads${query}`))
    expect(found.status).toBe(200)
    return found.body.data as any[]
  }
  const subjects = async (query = '') => (await listed(query)).map((thread) => thread.subject)
  const fault = async (method: string, path: string, body?: unknown, more = {}) => {
    const answer = await world.call(method, path, body, undefined, more)
    expect(answer.body.statusCode).toBe(answer.status)
    return [answer.status, answer.body.name, answer.body.message]
  }
  const mailed = () => world.api.state.emails.map((mail) => mail.body as any)
  return { ...world, at, inside, id: made.body.id as string, labelled, listed, subjects, fault, mailed }
}

const LISTED_INBOX = ['created_at', 'email_address', 'from_name', 'id', 'last_received', 'name', 'unread', 'updated_at']
const LISTED_THREAD = [
  'bcc',
  'cc',
  'email_count',
  'folder',
  'from',
  'has_attachment',
  'has_draft',
  'id',
  'labels',
  'read',
  'received_at',
  'subject',
  'to',
]
const THREAD_EMAIL = [
  'attachments',
  'bcc',
  'cc',
  'direction',
  'from',
  'html',
  'id',
  'message_id',
  'read',
  'received_at',
  'reply_to',
  'subject',
  'text',
  'to',
]

describe.each(Object.keys(STORES))('inboxes in the Resend dialect on the %s store', (kind) => {
  test('are made, read by id and by address, listed, changed and deleted', async () => {
    const { call, at, inside, id, arrive, fault } = await ready(kind)
    await arrive()
    const read = await call('GET', at(`/${id}`))
    expect(read.body).toMatchObject({
      object: 'inbox',
      id,
      name: 'Support',
      email_address: SUPPORT,
      domain_id: expect.stringMatching(/^dom_/),
      receiving_address: null,
      from_name: 'Acme Support',
      unread: 1,
      drafts: 0,
      last_received: expect.any(String),
    })
    expect(Object.keys(read.body).sort()).toEqual(
      [...LISTED_INBOX, 'domain_id', 'drafts', 'object', 'receiving_address'].sort(),
    )
    expect((await call('GET', at(`/${encodeURIComponent(SUPPORT.toUpperCase())}`))).body).toEqual(read.body)

    const sales = await call('POST', at(), { email_address: ` ${SALES.toUpperCase()} `, name: null, from_name: '', forwarding: false })
    expect(sales.status).toBe(201)
    const page = await call('GET', at('?limit=1'))
    expect(page.body).toMatchObject({ object: 'list', has_more: true, data: [{ email_address: SALES, name: SALES, from_name: null, last_received: null }] })
    expect(Object.keys(page.body.data[0]).sort()).toEqual(LISTED_INBOX)
    const next = await call('GET', at(`?limit=1&after=${page.body.data[0].id}`))
    expect(next.body).toMatchObject({ has_more: false, data: [{ id }] })
    expect((await call('GET', at(`?before=${id}`))).body.data.map((row: any) => row.id)).toEqual([sales.body.id])

    expect((await call('PATCH', inside(), { name: ' Help desk ', from_name: '' })).body).toEqual({ object: 'inbox', id })
    expect((await call('GET', inside())).body).toMatchObject({ name: 'Help desk', from_name: null })
    expect((await fault('PATCH', inside(), {})).slice(0, 2)).toEqual([422, 'validation_error'])
    expect((await fault('PATCH', inside(), { name: '  ' })).slice(0, 2)).toEqual([422, 'validation_error'])
    expect((await call('DELETE', at(`/${sales.body.id}`))).body).toEqual({ object: 'inbox', id: sales.body.id, deleted: true })
    expect(await fault('GET', at(`/${sales.body.id}`))).toEqual([404, 'not_found', 'Inbox not found.'])
    expect(await fault('GET', at('/nobody%40in.acme.test'))).toEqual([404, 'not_found', 'Inbox not found.'])
  })

  test('refuse a wrong address with the words and the status Resend uses', async () => {
    const { at, fault } = await ready(kind)
    const add = (body: Record<string, unknown>) => fault('POST', at(), body)
    const [taken, wrong, plus, stranger, colon, posing, unsure, none] = [
      await add({ email_address: SUPPORT }),
      await add({ email_address: 'nope' }),
      await add({ email_address: `a+b@${DOMAIN}` }),
      await add({ email_address: 'support@else.test' }),
      await add({ email_address: SALES, from_name: 'Bad: name' }),
      await add({ email_address: SALES, from_name: 'ceo@bank.test' }),
      await add({ email_address: SALES, forwarding: 'yes' }),
      await add({}),
    ] as [any, any, any, any, any, any, any, any]
    expect(taken[0]).toBe(409)
    for (const answer of [wrong, plus, none]) {
      expect(answer.slice(0, 2)).toEqual([422, 'validation_error'])
      expect(answer[2]).toStartWith('email_address')
    }
    expect(stranger.slice(0, 2)).toEqual([422, 'validation_error'])
    expect([colon[0], colon[1], posing[0], posing[1]]).toEqual([422, 'validation_error', 422, 'validation_error'])
    expect(colon[2]).toStartWith('from_name')
    expect(unsure.slice(0, 2)).toEqual([422, 'validation_error'])
    expect(unsure[2]).toStartWith('forwarding')
  })

  test('have an agent and labels of their own', async () => {
    const { call, inside, id, fault, arrive, listed } = await ready(kind)
    const agent = inside('/agent')
    expect((await call('GET', agent)).body).toEqual({ object: 'inbox_agent', instructions: null, tone: null, actions: [] })
    const set = await call('PATCH', agent, {
      instructions: ' Label invoices. ',
      tone: 'concise_casual',
      actions: ['add_labels', 'draft_reply', 'add_labels'],
    })
    expect(set.body).toEqual({ object: 'inbox_agent', id })
    await call('PATCH', agent, { tone: null })
    expect((await call('GET', agent)).body).toEqual({
      object: 'inbox_agent',
      instructions: 'Label invoices.',
      tone: null,
      actions: ['draft_reply', 'add_labels'],
    })
    const [status, name, message] = await fault('PATCH', agent, { actions: ['archive_thread'] })
    expect([status, name]).toEqual([422, 'validation_error'])
    expect(message).toStartWith('actions')
    expect((await fault('PATCH', agent, {}))[0]).toBe(422)

    const labels = inside('/labels')
    expect((await call('GET', labels)).body).toEqual({ object: 'list', data: [] })
    const billing = await call('POST', labels, { name: 'Billing', color: '#f76b15' })
    expect([billing.status, billing.body]).toEqual([201, { object: 'inbox_label', id: expect.stringMatching(/^lbl_/) }])
    const urgent = await call('POST', labels, { name: ' Urgent ' })
    const { body } = await call('GET', labels)
    expect(body).toEqual({
      object: 'list',
      data: [
        { id: billing.body.id, name: 'Billing', color: '#F76B15', created_at: expect.any(String) },
        { id: urgent.body.id, name: 'Urgent', color: expect.stringMatching(/^#[0-9A-F]{6}$/), created_at: expect.any(String) },
      ],
    })
    const one = `/labels/${billing.body.id}`
    expect((await fault('POST', labels, { name: 'BILLING' })).slice(0, 2)).toEqual([422, 'validation_error'])
    expect((await call('PATCH', inside(one), { name: 'Invoices' })).body).toEqual({ object: 'inbox_label', id: billing.body.id })
    expect((await fault('PATCH', inside('/labels/lbl_none'), { name: 'X' }))).toEqual([404, 'not_found', 'Label not found.'])
    await arrive()
    const [thread] = await listed()
    await call('POST', inside(`/threads/${thread.id}/labels`), { labels: [billing.body.id] })
    expect((await call('DELETE', inside(one))).body).toEqual({ object: 'inbox_label', id: billing.body.id, deleted: true })
    expect((await listed())[0].labels).toEqual([])
  })

  test('list their threads by folder, label and whether they were read', async () => {
    const { call, inside, arrive, pass, subjects, listed, labelled, fault } = await ready(kind)
    for (const subject of ['One', 'Two', 'Three', 'Four']) {
      await arrive({ subject, from: `${subject.toLowerCase()}@sender.test`, spam: subject === 'Four' })
      pass(HOUR)
    }
    expect(await subjects()).toEqual(['Three', 'Two', 'One'])
    const [three, two, one] = await listed()
    expect(Object.keys(three).sort()).toEqual(LISTED_THREAD)
    expect(three).toMatchObject({ from: 'Grace <three@sender.test>', to: [SUPPORT], email_count: 1, has_attachment: false, has_draft: false, read: false, folder: 'inbox' })
    const billing = await labelled('Billing')
    const urgent = await labelled('Urgent')
    const thread = (id: string, more = '') => inside(`/threads/${id}${more}`)
    expect((await call('PATCH', thread(one.id), { folder: 'archive', read: true })).body).toEqual({
      object: 'inbox_thread',
      id: one.id,
      subject: 'One',
      folder: 'archive',
      labels: [],
      read: true,
    })
    const shown = [{ id: billing, name: 'Billing', color: expect.any(String) }, { id: urgent, name: 'Urgent', color: expect.any(String) }]
    expect((await call('POST', thread(one.id, '/labels'), { labels: [billing] })).body).toEqual({ object: 'list', data: [shown[0]] })
    expect((await call('POST', thread(one.id, '/labels'), { labels: [urgent] })).body).toEqual({ object: 'list', data: shown })
    expect((await call('PUT', thread(two.id, '/labels'), { labels: [urgent] })).body.data).toEqual([shown[1]])
    expect(await subjects(`?labels=${billing}`)).toEqual(['One'])
    expect(await subjects(`?labels=${billing},${urgent}`)).toEqual(['Two', 'One'])
    expect(await subjects(`?labels=${urgent}&folders=inbox`)).toEqual(['Two'])
    expect(await subjects('?folders=inbox,archive&read=false')).toEqual(['Three', 'Two'])
    expect(await subjects('?read=true&folders=archive')).toEqual(['One'])
    expect(await subjects('?folders=spam')).toEqual(['Four'])
    expect(await subjects('?folders=')).toEqual(['Three', 'Two'])
    expect((await call('GET', thread(one.id))).body).toMatchObject({ object: 'inbox_thread', labels: shown })
    expect((await call('DELETE', thread(one.id, `/labels/${billing}`))).body.data).toEqual([shown[1]])
    expect((await call('DELETE', thread(one.id, `/labels/${billing}`))).body.data).toEqual([shown[1]])
    expect((await call('PUT', thread(one.id, '/labels'), { labels: [] })).body.data).toEqual([])

    expect((await call('DELETE', thread(three.id))).body).toEqual({ object: 'inbox_thread', id: three.id, deleted: true })
    expect((await call('DELETE', thread(three.id))).body).toEqual({ object: 'inbox_thread', id: three.id, deleted: false })
    expect(await subjects('?folders=trash')).toEqual(['Three'])

    expect(await fault('GET', inside('/threads?folders=drafts'))).toEqual([
      422,
      'validation_error',
      'The `folders` value "drafts" must be one of: inbox, archive, spam, sent, trash.',
    ])
    expect(await fault('GET', inside('/threads?labels=lbl_none'))).toEqual([404, 'not_found', 'Label "lbl_none" not found.'])
    expect((await fault('GET', inside('/threads?read=yes')))[2]).toBe('The `read` parameter must be `true` or `false`.')
    expect((await fault('GET', inside('/threads?folders=inbox&folders=spam')))[0]).toBe(422)
    expect((await fault('GET', inside(`/threads?labels=${Array.from({ length: 60 }, (_, at) => `lbl_${at}`).join(',')}`)))[2]).toBe(
      'The `labels` parameter must contain at most 50 label IDs, but received 60.',
    )
    expect((await fault('PATCH', thread(two.id), { add_label_ids: [billing] }))[0]).toBe(422)
    expect((await fault('PATCH', thread(two.id), { folder: 'sent' })).slice(0, 2)).toEqual([422, 'validation_error'])
    expect((await fault('POST', thread(two.id, '/labels'), { labels: [] }))[0]).toBe(422)
    expect((await fault('POST', thread(two.id, '/labels'), { labels: Array(11).fill(billing) }))[0]).toBe(422)
    expect((await fault('PUT', thread(two.id, '/labels'), {}))[0]).toBe(422)
    expect(await fault('POST', thread(two.id, '/labels'), { labels: [billing, 'lbl_none'] })).toEqual([404, 'not_found', 'Label not found.'])
    expect((await call('GET', thread(two.id))).body.labels).toEqual([shown[1]])
    expect(await fault('GET', thread('thr_none'))).toEqual([404, 'not_found', 'Thread not found.'])
  })

  test('page through threads, also while each page is archived', async () => {
    const { call, inside, arrive, pass, listed, fault } = await ready(kind)
    for (let at = 1; at <= 5; at += 1) {
      await arrive({ subject: `Letter ${at}`, from: `p${at}@sender.test` })
      pass(HOUR)
    }
    const seen: string[] = []
    let after = ''
    for (;;) {
      const page = await call('GET', inside(`/threads?limit=2${after ? `&after=${after}` : ''}`))
      expect(page.status).toBe(200)
      for (const thread of page.body.data) {
        seen.push(thread.subject)
        await call('PATCH', inside(`/threads/${thread.id}`), { folder: 'archive' })
      }
      if (!page.body.has_more) break
      after = page.body.data.at(-1).id
    }
    expect(seen).toEqual(['Letter 5', 'Letter 4', 'Letter 3', 'Letter 2', 'Letter 1'])
    const [five, four] = await listed('?folders=archive')
    expect((await listed(`?folders=archive&before=${four.id}`)).map((row) => row.id)).toEqual([five.id])
    const paging = async (query: string) => (await fault('GET', inside(`/threads?${query}`))) as any[]
    expect(await paging('after=thr_none')).toEqual([404, 'not_found', 'The pagination cursor references an object that does not exist.'])
    expect((await paging(`after=${five.id}&before=${four.id}`))[2]).toBe('You can only pass one of `before` or `after` for pagination.')
    expect((await paging('after=2026-12-01'))[2]).toBe(
      'The `after` parameter must be a thread ID. To filter by date, use `GET /inboxes/:id/threads/search` with `start_date`.',
    )
    expect((await paging('before=2026-12-01'))[2]).toBe(
      'The `before` parameter must be a thread ID. To filter by date, use `GET /inboxes/:id/threads/search` with `end_date`.',
    )
    for (const limit of ['0', '101', 'ten', '-1', '1.5']) {
      expect((await paging(`limit=${limit}`))[2]).toBe('The pagination limit must be a number between 1 and 100.')
    }
    await call('POST', `${RESEND}/inboxes`, { email_address: SALES })
    const elsewhere = `${RESEND}/inboxes/${encodeURIComponent(SALES)}/threads`
    expect((await fault('GET', `${elsewhere}?after=${five.id}`))[0]).toBe(404)
    expect((await fault('GET', `${elsewhere}/${five.id}`))[2]).toBe('Thread not found.')
  })

  test('search what the emails say, who they are between and when they came', async () => {
    const { call, inside, arrive, clock, fault } = await ready(kind)
    clock.now = Date.parse('2026-12-10T10:00:00.000Z')
    await arrive({ subject: 'Invoice 1041', text: 'The invoice is wrong, please refund the order.', from: 'ada@sender.test', headers: [`To: ${SUPPORT}`, 'Cc: bo@sender.test'] })
    clock.now = Date.parse('2026-12-11T23:30:00.000Z')
    await arrive({ subject: 'Lunch', text: 'Shall we meet about the refund order?', from: 'cy@other.test', attachments: [{ id: 'f1', filename: 'menu.pdf', mimeType: 'application/pdf', size: 3, url: null }] })
    clock.now = Date.parse('2026-12-20T08:00:00.000Z')
    const found = async (query: string) => {
      const answer = await call('GET', inside(`/threads/search?${query}`))
      expect(answer.status).toBe(200)
      return answer.body.data
    }
    const names = async (query: string) => (await found(query)).map((thread: any) => thread.subject)
    const [first] = await found('query=refund+invoice')
    expect(Object.keys(first).sort()).toEqual([...LISTED_THREAD, 'matched_email_id'].sort())
    const { data } = (await call('GET', inside(`/threads/${first.id}/emails`))).body
    expect(first.matched_email_id).toBe(data[0].id)
    expect(await names('')).toEqual(['Lunch', 'Invoice 1041'])
    expect(await names('query=refund')).toEqual(['Lunch', 'Invoice 1041'])
    expect(await names(`query=${encodeURIComponent('"refund the order"')}`)).toEqual(['Invoice 1041'])
    expect(await names('query=refund+-invoice')).toEqual(['Lunch'])
    expect(await names(`query=${encodeURIComponent('refund -"the order"')}`)).toEqual(['Lunch'])
    expect(await names(`query=${encodeURIComponent('from:ada')}`)).toEqual([])
    expect(await names('from=ADA@,nobody')).toEqual(['Invoice 1041'])
    expect(await names('cc=bo@sender')).toEqual(['Invoice 1041'])
    expect(await names(`to=support&has_attachment=true`)).toEqual(['Lunch'])
    expect(await names('has_attachment=false')).toEqual(['Invoice 1041'])
    expect(await names('start_date=2026-12-11')).toEqual(['Lunch'])
    expect(await names('end_date=2026-12-10')).toEqual(['Invoice 1041'])
    expect(await names('start_date=2026-12-11&end_date=2026-12-11')).toEqual(['Lunch'])
    expect(await names('start_date=2026-12-10T10:00:00Z&end_date=2026-12-10T10:00:00')).toEqual(['Invoice 1041'])
    expect(await names(`end_date=${encodeURIComponent('2026-12-12T00:30:00+01:00')}`)).toEqual(['Lunch', 'Invoice 1041'])
    expect(await names(`end_date=${encodeURIComponent('2026-12-12T00:29:00+01:00')}`)).toEqual(['Invoice 1041'])
    expect(await names('folders=sent')).toEqual([])
    expect((await call('GET', inside(`/threads/search?limit=1&after=${first.id}`))).body).toMatchObject({ has_more: false, data: [] })

    const refused = async (query: string) => {
      const [status, name, message] = await fault('GET', inside(`/threads/search?${query}`))
      expect([status, name]).toEqual([422, 'validation_error'])
      return message
    }
    expect(await refused(`query=${'x'.repeat(300)}`)).toBe('The `query` parameter must be at most 256 characters, but received 300.')
    expect(await refused(`query=${Array(40).fill('x').join('+')}`)).toBe('The `query` parameter must contain at most 32 words, but received 40.')
    expect(await refused(`from=${Array(25).fill('x').join(',')}`)).toBe('The `from` parameter must contain at most 20 values, but received 25.')
    for (const day of ['yesterday', '2026-02-30', '2026-13-01', '', '2026-12-10T25:00:00Z', '10-12-2026']) {
      expect(await refused(`start_date=${day}`)).toBe('The `start_date` must be a valid ISO 8601 date.')
    }
    expect(await refused('start_date=2026-12-12&end_date=2026-12-11')).toBe('The `start_date` must be on or before the `end_date`.')
    expect(await refused('has_attachment=1')).toBe('The `has_attachment` parameter must be `true` or `false`.')
  })

  test('show the emails of a thread, and answer and forward them', async () => {
    const { call, inside, arrive, pass, listed, mailed, fault, id } = await ready(kind)
    const { messageId } = await arrive({ html: '<p>It has not come yet.</p>', headers: [`To: ${SUPPORT}, Bo <bo@sender.test>`, 'Cc: cy@sender.test'] })
    pass(HOUR)
    const [thread] = await listed()
    const emails = inside(`/threads/${thread.id}/emails`)
    const { body } = await call('GET', emails)
    expect(body).toMatchObject({ object: 'list', has_more: false })
    const [email] = body.data
    expect(Object.keys(email).sort()).toEqual(THREAD_EMAIL)
    expect(email).toMatchObject({
      direction: 'inbound',
      from: 'Grace <grace@sender.test>',
      subject: 'Where is my order?',
      message_id: messageId,
      html: '<p>It has not come yet.</p>',
      text: 'It has not come yet.',
      attachments: [],
      read: false,
    })
    expect((await call('GET', `${emails}/${email.id}`)).body).toEqual(email)
    const answered = await call(
      'POST',
      `${emails}/${email.id}/reply`,
      { html: '<p>On its way.</p>', reply_all: true, cc: 'Di <di@sender.test>', bcc: null, attachments: [{ filename: 'a.txt', content: btoa('hello'), content_type: 'text/plain' }], headers: { 'X-Ticket': '7' } },
      undefined,
      { 'idempotency-key': 'reply/1' },
    )
    expect([answered.status, answered.body]).toEqual([200, { id: expect.any(String) }])
    expect(answered.headers.get('idempotent-replayed')).toBeNull()
    const [sent] = mailed()
    expect([sent.to, sent.cc, sent.bcc]).toEqual([
      ['grace@sender.test'],
      ['bo@sender.test', 'cy@sender.test', 'di@sender.test'],
      undefined,
    ])
    expect(sent.headers).toMatchObject({ Subject: 'Re: Where is my order?', 'In-Reply-To': messageId, 'X-Ticket': '7' })
    const again = await call('POST', `${emails}/${email.id}/reply`, { html: '<p>On its way.</p>', reply_all: true, cc: 'Di <di@sender.test>', bcc: null, attachments: [{ filename: 'a.txt', content: btoa('hello'), content_type: 'text/plain' }], headers: { 'X-Ticket': '7' } }, undefined, { 'idempotency-key': 'reply/1' })
    expect([again.body, again.headers.get('idempotent-replayed')]).toEqual([answered.body, 'true'])
    expect((await fault('POST', `${emails}/${email.id}/reply`, { text: 'Other.' }, { 'idempotency-key': 'reply/1' }))[0]).toBe(409)
    expect((await fault('POST', `${emails}/${email.id}/reply`, { text: 'x' }, { 'idempotency-key': 'k'.repeat(300) })).slice(0, 2)).toEqual([400, 'invalid_idempotency_key'])
    expect(mailed()).toHaveLength(1)
    expect((await fault('POST', `${emails}/${email.id}/reply`, { text: '  ' }))[0]).toBe(422)
    expect((await fault('POST', `${emails}/${email.id}/reply`, { text: 'x', headers: { 'in-reply-to': '<a@b>' } }))[0]).toBe(422)
    expect(await fault('POST', `${emails}/in_none/reply`, { text: 'x' })).toEqual([404, 'not_found', 'Email not found.'])
    const passed = await call('POST', `${emails}/${answered.body.id}/forward`, { to: ['Ed <ed@sender.test>'], text: 'See below.' })
    expect(passed.status).toBe(200)
    const forwarded = mailed().at(-1)
    expect(forwarded.to).toEqual(['ed@sender.test'])
    expect(forwarded.headers.Subject).toBe('Fwd: Where is my order?')
    expect(forwarded.message).toContain('filename="a.txt"')
    expect((await fault('POST', `${emails}/${email.id}/forward`, { text: 'x' }))[2]).toStartWith('to')
    const first = await call('GET', `${emails}?limit=1`)
    expect(first.body).toMatchObject({ has_more: true, data: [{ id: email.id }] })
    const rest = await call('GET', `${emails}?limit=100&after=${email.id}`)
    expect(rest.body.has_more).toBe(false)
    expect(rest.body.data.map((row: any) => [row.id, row.direction, row.read])).toEqual([
      [answered.body.id, 'outbound', true],
      [passed.body.id, 'outbound', true],
    ])
    expect((await call('GET', `${emails}?before=${answered.body.id}`)).body.data.map((row: any) => row.id)).toEqual([email.id])
    expect(await fault('GET', `${emails}?after=in_none`)).toEqual([404, 'not_found', 'The pagination cursor references an object that does not exist.'])
    expect((await call('GET', `${RESEND}/inboxes/${id}`)).body.unread).toBe(1)
  })

  test('keep drafts, one reply for an email, and send them', async () => {
    const { call, inside, arrive, listed, mailed, fault } = await ready(kind)
    await arrive()
    const [thread] = await listed()
    const [email] = (await call('GET', inside(`/threads/${thread.id}/emails`))).body.data
    const drafts = inside('/drafts')
    const place = { thread_id: thread.id, reply_to_email_id: email.id }
    const reply = await call('POST', drafts, { ...place, to: null, text: 'One.' })
    expect([reply.status, reply.body]).toEqual([201, { object: 'inbox_draft', id: expect.stringMatching(/^dft_/) }])
    const draft = `/drafts/${reply.body.id}`
    const same = await call('POST', drafts, { ...place, text: 'Two.', attachments: [{ filename: 'a.txt', content: btoa('hello'), path: 'https://files.acme.test/ignored' }] })
    expect([same.status, same.body]).toEqual([200, reply.body])
    const read = (await call('GET', inside(draft))).body
    expect(read).toEqual({
      object: 'inbox_draft',
      id: reply.body.id,
      type: 'reply',
      to: ['grace@sender.test'],
      cc: [],
      bcc: [],
      subject: 'Re: Where is my order?',
      html: null,
      text: 'One.',
      thread_id: thread.id,
      reply_to_email_id: email.id,
      email_id: null,
      created_at: expect.any(String),
      updated_at: expect.any(String),
      attachments: [{ id: expect.any(String), filename: 'a.txt', content_type: 'application/octet-stream', size: 5 }],
    })
    expect((await call('GET', drafts)).body).toEqual({
      object: 'list',
      has_more: false,
      data: [
        {
          id: reply.body.id,
          type: 'reply',
          to: ['grace@sender.test'],
          cc: [],
          bcc: [],
          subject: 'Re: Where is my order?',
          snippet: 'One.',
          thread_id: thread.id,
          reply_to_email_id: email.id,
          updated_at: read.updated_at,
          attachments: read.attachments,
        },
      ],
    })
    expect((await listed())[0].has_draft).toBe(true)
    const change = await call('PATCH', inside(draft), { html: '<p>Three.</p>', subject: null, cc: 'Bo <bo@sender.test>', attachments: null })
    expect(change.body).toEqual({ object: 'inbox_draft', id: reply.body.id })
    expect((await call('GET', inside(draft))).body).toMatchObject({ html: '<p>Three.</p>', text: null, subject: null, cc: ['bo@sender.test'], attachments: [] })
    expect(await fault('PATCH', inside(draft), { html: null, to: [], cc: null })).toEqual([
      422,
      'validation_error',
      'A draft must keep at least one recipient or content field.',
    ])
    expect((await fault('PATCH', inside(draft), {}))[0]).toBe(422)
    const files = [{ filename: 'a.png', content: btoa('hello'), content_id: 'logo' }]
    expect((await fault('PATCH', inside(draft), { attachments: files })).slice(0, 2)).toEqual([422, 'invalid_attachment'])
    expect((await fault('PATCH', inside(draft), { attachments: [{ filename: 'a', path: 'https://files.acme.test/none' }] })).slice(0, 2)).toEqual([422, 'invalid_attachment'])
    const sent = await call('POST', inside(`${draft}/send`), undefined, undefined, { 'idempotency-key': 'send/1' })
    expect([sent.status, sent.body]).toEqual([200, { id: expect.any(String) }])
    expect(mailed()[0].headers).toMatchObject({ Subject: 'Re: Where is my order?', 'In-Reply-To': email.message_id })
    const replayed = await call('POST', inside(`${draft}/send`), undefined, undefined, { 'idempotency-key': 'send/1' })
    expect([replayed.body, replayed.headers.get('idempotent-replayed')]).toEqual([sent.body, 'true'])
    expect((await call('GET', inside(draft))).body).toMatchObject({ email_id: sent.body.id, html: '<p>Three.</p>' })
    for (const [method, path, body] of [['POST', `${draft}/send`, {}], ['PATCH', draft, { text: 'x' }], ['DELETE', draft, undefined]] as const) {
      expect((await fault(method, inside(path), body))[0]).toBe(409)
    }
    expect((await call('GET', drafts)).body.data).toEqual([])
    const second = await call('POST', drafts, place)
    expect(second.status).toBe(201)
    expect((await call('DELETE', inside(`/drafts/${second.body.id}`))).body).toEqual({ object: 'inbox_draft', id: second.body.id, deleted: true })
    expect(await fault('GET', inside(`/drafts/${second.body.id}`))).toEqual([404, 'not_found', 'Draft not found.'])
  })

  test('hold a draft of a new email to what Resend asks for', async () => {
    const { call, inside, arrive, listed, fault } = await ready(kind)
    await arrive()
    const [thread] = await listed()
    const [email] = (await call('GET', inside(`/threads/${thread.id}/emails`))).body.data
    const drafts = inside('/drafts')
    for (const body of [{}, { to: [], text: '  ' }, { to: null, subject: null, attachments: [] }]) {
      expect((await fault('POST', drafts, body)).slice(0, 2)).toEqual([422, 'validation_error'])
    }
    expect((await fault('POST', drafts, { thread_id: thread.id, text: 'x' }))[2]).toContain('`reply_to_email_id`')
    expect((await fault('POST', drafts, { reply_to_email_id: email.id, text: 'x' }))[2]).toContain('`thread_id`')
    expect((await fault('POST', drafts, { reply_to_email_id: email.id, thread_id: 'thr_none', text: 'x' }))[2]).toBe('Thread not found.')
    expect((await fault('POST', drafts, { reply_to_email_id: 'in_none', thread_id: thread.id, text: 'x' }))[2]).toBe('Email not found.')
    expect((await fault('POST', drafts, { to: 'not an address' })).slice(0, 2)).toEqual([422, 'validation_error'])
    const crowd = (from: number, count: number) => Array.from({ length: count }, (_, at) => `p${from + at}@sender.test`)
    expect((await fault('POST', drafts, { to: crowd(0, 30), cc: crowd(30, 21) }))[0]).toBe(422)
    const made = await call('POST', drafts, { to: 'Ada Lovelace <ada@sender.test>', cc: [] })
    expect(made.status).toBe(201)
    const one = inside(`/drafts/${made.body.id}`)
    expect((await call('GET', one)).body).toMatchObject({ type: 'standalone', to: ['ada@sender.test'], subject: null, html: null, text: null, thread_id: null, reply_to_email_id: null })
    expect((await fault('PATCH', one, { bcc: crowd(0, 50) }))[0]).toBe(422)
    expect((await fault('POST', `${one}/send`, {})).slice(0, 2)).toEqual([422, 'validation_error'])
    await call('PATCH', one, { subject: 'Hello', text: 'Hello Ada.' })
    const sent = await call('POST', `${one}/send`, { headers: null })
    expect(sent.status).toBe(200)
    expect((await call('GET', one)).body).toMatchObject({ type: 'standalone', email_id: sent.body.id, thread_id: null })
    const [opened] = await listed('?folders=sent')
    expect(opened).toMatchObject({ subject: 'Hello', folder: 'sent' })
    await call('POST', `${RESEND}/inboxes`, { email_address: SALES })
    const elsewhere = `${RESEND}/inboxes/${encodeURIComponent(SALES)}/drafts`
    expect((await fault('GET', `${elsewhere}/${made.body.id}`))[2]).toBe('Draft not found.')
    expect((await fault('POST', elsewhere, { thread_id: thread.id, reply_to_email_id: email.id, text: 'x' }))[2]).toBe('Thread not found.')
  })

  test('tell a webhook in the Resend format about all fourteen events in its shape', async () => {
    const { call, inside, arrive, listed, labelled, told, store, minutes, id } = await ready(kind)
    const events = [
      'inbox.created',
      'inbox.updated',
      'inbox.deleted',
      'inbox.thread.created',
      'inbox.thread.folder.updated',
      'inbox.thread.labels.updated',
      'inbox.thread.assigned',
      'inbox.thread.unassigned',
      'inbox.email.received',
      'inbox.email.sent',
      'inbox.draft.created',
      'inbox.draft.updated',
      'inbox.draft.sent',
      'inbox.draft.deleted',
    ]
    const hook = await call('POST', `${RESEND}/webhooks`, { endpoint: 'https://hooks.acme.test/in', events })
    expect([hook.status, hook.body.message]).toEqual([200, undefined])
    const other = await call('POST', `${RESEND}/inboxes`, { email_address: SALES })
    await call('PATCH', inside(), { name: 'Desk' })
    await arrive()
    const [thread] = await listed()
    const billing = await labelled('Billing')
    const at = inside(`/threads/${thread.id}`)
    const [email] = (await call('GET', `${at}/emails`)).body.data
    await call('POST', `${at}/labels`, { labels: [billing] })
    await call('PATCH', at, { folder: 'archive' })
    const native = fillPath(API_PATHS.DASHBOARD_THREAD, { id: thread.id })
    await call('PATCH', native, { assignee: 'grace@example.com' })
    await call('PATCH', native, { assignee: null })
    const place = { thread_id: thread.id, reply_to_email_id: email.id }
    const draft = await call('POST', inside('/drafts'), { ...place, text: 'One.' })
    await call('PATCH', inside(`/drafts/${draft.body.id}`), { text: 'Two.' })
    const sent = await call('POST', inside(`/drafts/${draft.body.id}/send`))
    const loose = await call('POST', inside('/drafts'), { subject: 'Loose' })
    await call('DELETE', inside(`/drafts/${loose.body.id}`))
    await call('DELETE', `${RESEND}/inboxes/${other.body.id}`)
    await minutes()
    const of = (type: string, find = (_data: any) => true) => {
      const body = told(type).find((each: any) => find(each.data))
      expect(Object.keys(body)).toEqual(['type', 'created_at', 'data'])
      return body.data
    }
    for (const type of events) expect(told(type).length).toBeGreaterThan(0)
    const keys = (data: any) => Object.keys(data).sort()
    expect(of('inbox.created')).toMatchObject({ source: 'dashboard', inbox_id: other.body.id, inbox: { object: 'inbox', email_address: SALES, unread: 0, drafts: 0 } })
    expect(of('inbox.updated').inbox).toEqual({ ...(await call('GET', inside())).body, unread: 0, drafts: 0, last_received: null })
    expect(of('inbox.deleted')).toEqual({ source: 'dashboard', inbox_id: other.body.id })
    const summary = { object: 'inbox_thread', id: thread.id, subject: 'Where is my order?', folder: 'inbox', labels: [], read: false }
    const { html: _html, text: _text, ...bare } = email
    for (const type of ['inbox.thread.created', 'inbox.email.received']) {
      expect(of(type)).toEqual({ source: 'system', inbox_id: id, thread_id: thread.id, email_id: email.id, thread: summary, email: bare })
    }
    const label = { id: billing, name: 'Billing', color: expect.any(String) }
    expect(of('inbox.thread.labels.updated')).toEqual({ added: [label], removed: [], source: 'dashboard', inbox_id: id, thread_id: thread.id, thread: { ...summary, labels: [label] } })
    const archived = { ...summary, labels: [label], folder: 'archive' }
    expect(of('inbox.thread.folder.updated')).toEqual({ from: 'inbox', to: 'archive', source: 'dashboard', inbox_id: id, thread_id: thread.id, thread: archived })
    expect(of('inbox.thread.assigned')).toEqual({ assignee_email: 'grace@example.com', assigned_by_email: expect.any(String), previous_assignee_email: null, source: 'dashboard', inbox_id: id, thread_id: thread.id, thread: archived })
    expect(of('inbox.thread.unassigned')).toEqual({ previous_assignee_email: 'grace@example.com', source: 'dashboard', inbox_id: id, thread_id: thread.id, thread: archived })
    const written = of('inbox.draft.created')
    expect(keys(written)).toEqual(['draft', 'draft_id', 'inbox_id', 'source', 'thread', 'thread_id'])
    expect(written.draft).toEqual({
      object: 'inbox_draft',
      id: draft.body.id,
      type: 'reply',
      to: ['grace@sender.test'],
      cc: [],
      bcc: [],
      subject: 'Re: Where is my order?',
      ...place,
      email_id: null,
      created_at: expect.any(String),
      updated_at: expect.any(String),
      attachments: [],
    })
    expect(keys(of('inbox.draft.updated'))).toEqual(keys(written))
    expect(of('inbox.draft.sent')).toMatchObject({ thread_id: thread.id, email_id: sent.body.id, draft_id: draft.body.id, draft: { email_id: sent.body.id }, email: { id: sent.body.id, direction: 'outbound' } })
    expect(of('inbox.email.sent')).toMatchObject({ source: 'system', email_id: sent.body.id, email: { direction: 'outbound', read: true, reply_to: [SUPPORT] } })
    expect(of('inbox.draft.deleted')).toEqual({ source: 'dashboard', inbox_id: id, draft_id: loose.body.id })
    expect(keys(of('inbox.draft.created', (data) => data.draft_id === loose.body.id))).toEqual(['draft', 'draft_id', 'inbox_id', 'source'])
    expect(await store.rows('webhook_deliveries', { workspaceId: WORKSPACE, limit: 1_000, offset: 0 })).not.toHaveLength(0)
  })
})

describe('the inboxes of the official Resend SDK, pointed at this API', () => {
  test('work from the first call to the last with the names Resend gave them', async () => {
    const { app, call, arrive, listed, pass } = await ready('memory')
    const key = await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Agent', access: 'full' })
    const real = globalThis.fetch
    globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) =>
      Promise.resolve(app.fetch(new Request(input, init), { COOKIE_DOMAIN: 'localhost' }))) as typeof fetch
    try {
      const resend = new Resend(key.body.token, { baseUrl: `${ORIGIN}${RESEND}` })
      const ok = <Data>({ data, error }: { data: Data | null; error: unknown }): Data => {
        expect(error).toBeNull()
        return data as Data
      }
      const { inboxes } = resend
      const inboxId = ok(await inboxes.create({ emailAddress: SALES, name: 'Sales', fromName: 'Acme Sales' })).id
      expect(ok(await inboxes.list()).data.map((inbox) => inbox.email_address)).toContain(SALES)
      expect(ok(await inboxes.get(SALES)).id).toBe(inboxId)
      ok(await inboxes.update(inboxId, { name: 'Sales team' }))
      ok(await inboxes.agent.update({ inboxId, instructions: 'Label leads.', actions: ['add_labels'] }))
      expect(ok(await inboxes.agent.get({ inboxId })).instructions).toBe('Label leads.')
      ok(await inboxes.agent.update({ inboxId, instructions: null }))
      const labelId = ok(await inboxes.labels.create({ inboxId, name: 'Lead', color: '#00AAFF' })).id
      ok(await inboxes.labels.update({ inboxId, labelId, name: 'Leads' }))
      expect(ok(await inboxes.labels.list({ inboxId })).data).toMatchObject([{ id: labelId, name: 'Leads' }])

      await arrive({ to: SALES, subject: 'A quote' })
      pass(HOUR)
      const [thread] = ok(await inboxes.threads.list({ inboxId, folders: ['inbox', 'archive'], read: false })).data
      const threadId = thread!.id
      ok(await inboxes.threads.labels.add({ inboxId, threadId, labels: [labelId] }))
      ok(await inboxes.threads.labels.set({ inboxId, threadId, labels: [labelId] }))
      const found = ok(await inboxes.threads.search({ inboxId, query: 'quote', labels: [labelId], hasAttachment: false, startDate: new Date(Date.now() - DAY).toISOString() }))
      const [email] = ok(await inboxes.threads.emails.list({ inboxId, threadId })).data
      expect(found.data[0]).toMatchObject({ id: threadId, matched_email_id: email!.id })
      const emailId = email!.id
      expect(ok(await inboxes.threads.emails.get({ inboxId, threadId, emailId })).subject).toBe('A quote')
      const sent = ok(
        await inboxes.threads.emails.reply(
          { inboxId, threadId, emailId, text: 'Here it is.', attachments: [{ filename: 'quote.txt', content: Buffer.from('100') }] },
          { idempotencyKey: 'quote/1' },
        ),
      )
      ok(await inboxes.threads.emails.forward({ inboxId, threadId, emailId: sent.id, to: 'boss@sender.test' }))
      const draftId = ok(await inboxes.drafts.create({ inboxId, threadId, replyToEmailId: emailId, text: 'And another.' })).id
      ok(await inboxes.drafts.update({ inboxId, draftId, text: 'And one more.' }))
      expect(ok(await inboxes.drafts.list({ inboxId })).data).toMatchObject([{ id: draftId, snippet: 'And one more.' }])
      expect(ok(await inboxes.drafts.get({ inboxId, draftId })).text).toBe('And one more.')
      ok(await inboxes.drafts.send({ inboxId, draftId }))
      const loose = ok(await inboxes.drafts.create({ inboxId, to: 'ada@sender.test', subject: 'Later' })).id
      ok(await inboxes.drafts.remove({ inboxId, draftId: loose }))
      expect(ok(await inboxes.threads.get({ inboxId, threadId })).folder).toBe('inbox')
      ok(await inboxes.threads.update({ inboxId, threadId, read: true, folder: 'archive' }))
      ok(await inboxes.threads.labels.remove({ inboxId, threadId, labelId }))
      ok(await inboxes.threads.remove({ inboxId, threadId }))
      ok(await inboxes.labels.remove({ inboxId, labelId }))
      ok(await inboxes.remove(inboxId))
      const gone = await inboxes.get(inboxId)
      expect(gone.error).toMatchObject({ statusCode: 404, name: 'not_found', message: 'Inbox not found.' })
      expect(await listed()).toEqual([])
    } finally {
      globalThis.fetch = real
    }
  })
})
