import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { DOMAIN, HOUR, inboxWorld, STORES, SUPPORT, WORKSPACE } from '#api-test/inbox-world'

const MINUTE = 60_000
const FILE_AT = 'https://files.platform.test/'

const inboxPath = (id: string) => fillPath(API_PATHS.DASHBOARD_INBOX, { id })
const threadPath = (id: string) => fillPath(API_PATHS.DASHBOARD_THREAD, { id })
const emailsPath = (id: string) => fillPath(API_PATHS.DASHBOARD_THREAD_EMAILS, { id })
const replyPath = (id: string) => fillPath(API_PATHS.DASHBOARD_THREAD_REPLY, { id })
const forwardPath = (id: string) => fillPath(API_PATHS.DASHBOARD_THREAD_FORWARD, { id })
const draftPath = (id: string) => fillPath(API_PATHS.DASHBOARD_DRAFT, { id })
const sendPath = (id: string) => fillPath(API_PATHS.DASHBOARD_DRAFT_SEND, { id })

const ready = async (kind: string) => {
  const world = inboxWorld(kind)
  const domainId = await world.linked()
  const made = await world.call('POST', API_PATHS.DASHBOARD_INBOXES, {
    address: SUPPORT,
    name: 'Support',
    fromName: 'Acme Support',
  })
  expect(made.status).toBe(200)
  const held = async () => {
    const [thread] = (await world.call('GET', API_PATHS.DASHBOARD_THREADS)).body.data
    const emails = (await world.call('GET', emailsPath(thread.id))).body.data
    return { thread, emails, email: emails.at(-1) }
  }
  const mailed = () => world.api.state.emails.map((mail) => mail.body as any)
  const keyed = async (over: Record<string, unknown> = {}) => {
    const key = await world.call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Backend', access: 'sending', ...over })
    expect(key.status).toBe(200)
    return key.body.token as string
  }
  const attached = (count: number, size = 3) =>
    Array.from({ length: count }, (_, index) => {
      const url = `${FILE_AT}${index}`
      world.platformFiles.hold(url, new Uint8Array(size).fill(65 + (index % 26)))
      return { id: `f${index}`, filename: `file-${index}.txt`, mimeType: 'text/plain', size, url }
    })
  const refusal = (answer: { status: number; body: any }) => [answer.status, answer.body.error?.code]
  return { ...world, domainId, made: made.body, held, mailed, keyed, attached, refusal }
}

describe.each(Object.keys(STORES))('a reply on the %s store', (kind) => {
  test('goes from the inbox to who wrote, in the thread, and stays there', async () => {
    const { call, arrive, held, mailed, hooked, told, pass, store } = await ready(kind)
    await hooked(['inbox.email.sent', 'inbox.thread.created'])
    const { messageId } = await arrive({ headers: ['References: <first@sender.test>', `To: ${SUPPORT}`] })
    pass(HOUR)
    const { thread } = await held()
    const answer = await call('POST', replyPath(thread.id), { text: 'It is on its way.', html: '<p>It is on its way.</p>' })
    expect(answer.status).toBe(200)
    expect(answer.body).toMatchObject({
      object: 'thread_email',
      threadId: thread.id,
      direction: 'outbound',
      from: `Acme Support <${SUPPORT}>`,
      to: ['grace@sender.test'],
      subject: 'Re: Where is my order?',
      read: true,
      source: 'dashboard',
      author: 'Ada Lovelace',
    })
    const [letter] = mailed()
    expect(letter.to).toEqual(['grace@sender.test'])
    expect(letter.headers).toMatchObject({
      From: `Acme Support <${SUPPORT}>`,
      'Reply-To': SUPPORT,
      Subject: 'Re: Where is my order?',
      'In-Reply-To': messageId,
      References: `<${thread.id}@${DOMAIN}> <first@sender.test> ${messageId}`,
    })
    const after = await held()
    expect(after.thread).toMatchObject({ id: thread.id, emails: 2, folder: 'inbox', from: `Acme Support <${SUPPORT}>` })
    expect(after.email).toMatchObject({ id: answer.body.id, html: '<p>It is on its way.</p>', status: 'queued' })
    expect((await store.get('emails', WORKSPACE, answer.body.id))?.subject).toBe('Re: Where is my order?')
    const [sent] = told('inbox.email.sent')
    expect(sent.data).toMatchObject({
      source: 'dashboard',
      threadId: thread.id,
      emailId: answer.body.id,
      email: { id: answer.body.id, direction: 'outbound', read: true },
      thread: { id: thread.id, folder: 'inbox' },
    })
    expect(sent.data.email).not.toHaveProperty('html')
    await arrive({ subject: 'Re: Where is my order?', from: 'other@sender.test', headers: [`References: ${letter.headers.References} <lost@amazonses.test>`, `To: ${SUPPORT}`] })
    expect((await held()).thread).toMatchObject({ id: thread.id, emails: 3, read: false })
  })

  test('goes to the address they asked for answers at, and to everyone when told to', async () => {
    const { call, arrive, held, mailed } = await ready(kind)
    await arrive({
      headers: [
        'Reply-To: Desk <desk@sender.test>',
        `To: Support <${SUPPORT}>, "Bo, the second" <bo@sender.test>`,
        'Cc: cy@sender.test, DESK@sender.test',
      ],
    })
    const { thread } = await held()
    await call('POST', replyPath(thread.id), { text: 'One.' })
    await call('POST', replyPath(thread.id), { email: (await held()).emails[0].id, text: 'All.', replyAll: true, cc: ['di@sender.test', 'BO@sender.test'], bcc: 'ed@sender.test' })
    const [one, all] = mailed()
    expect([one.to, one.cc, one.bcc]).toEqual([['desk@sender.test'], undefined, undefined])
    expect([all.to, all.cc, all.bcc]).toEqual([
      ['desk@sender.test'],
      ['bo@sender.test', 'cy@sender.test', 'di@sender.test'],
      ['ed@sender.test'],
    ])
    const own = await call('POST', replyPath(thread.id), { text: 'And one more thing.' })
    expect([own.body.to, own.body.cc]).toEqual([['desk@sender.test'], []])
    const again = await call('POST', replyPath(thread.id), { text: 'For all.', replyAll: true, email: (await held()).emails[2].id })
    expect([again.body.to, again.body.cc]).toEqual([
      ['desk@sender.test'],
      ['bo@sender.test', 'cy@sender.test', 'di@sender.test'],
    ])
  })

  test('takes files, and keeps them with the thread', async () => {
    const { call, arrive, held, mailed, platformFiles, app } = await ready(kind)
    await arrive()
    const { thread } = await held()
    platformFiles.hold('https://files.acme.test/terms.pdf', new TextEncoder().encode('%PDF-1.4 terms'))
    const answer = await call('POST', replyPath(thread.id), {
      text: 'See the files.',
      attachments: [
        { filename: 'note.txt', content: btoa('hello'), contentType: 'text/plain' },
        { filename: 'terms.pdf', path: 'https://files.acme.test/terms.pdf' },
      ],
    })
    expect(answer.body.attachments).toMatchObject([
      { filename: 'note.txt', size: 5, mimeType: 'text/plain' },
      { filename: 'terms.pdf', size: 14 },
    ])
    expect(mailed()[0].message).toContain(btoa('hello'))
    expect(mailed()[0].message).toContain('filename="terms.pdf"')
    const [note] = (await held()).email.attachments
    const got = await app.fetch(new Request(note.downloadUrl.replace('https://api.opensend.test', 'http://localhost')), {})
    expect(await got.text()).toBe('hello')
    const gone = await call('POST', replyPath(thread.id), { text: 'x', attachments: [{ filename: 'a', path: 'https://files.acme.test/none' }] })
    expect([gone.status, gone.body.error.code]).toEqual([422, 'file_unreadable'])
    const large = await call('POST', replyPath(thread.id), { text: 'x', attachments: [{ filename: 'a', content: btoa('a'.repeat(10 * 1024 * 1024 + 3)) }] })
    expect(large.body.error.code).toBe('attachments_too_large')
    expect(mailed()).toHaveLength(1)
  })

  test('is sent once for one key', async () => {
    const { call, arrive, held, mailed, refusal } = await ready(kind)
    await arrive()
    const { thread } = await held()
    const keyed = (body: Record<string, unknown>, key = 'k-1') =>
      call('POST', replyPath(thread.id), body, undefined, { 'idempotency-key': key })
    const first = await keyed({ text: 'Once.' })
    const second = await keyed({ text: 'Once.' })
    expect(second.body).toEqual(first.body)
    expect(refusal(await keyed({ text: 'Twice.' }))).toEqual([409, 'idempotency_mismatch'])
    expect((await keyed({ text: 'Twice.' }, 'k-2')).status).toBe(200)
    expect(mailed()).toHaveLength(2)
    expect((await held()).thread.emails).toBe(3)
  })

  test('is refused without a text, without anybody to answer, or by the platform', async () => {
    const { call, arrive, held, api, refusal } = await ready(kind)
    await arrive({ from: SUPPORT, fromName: null })
    const { thread } = await held()
    const reply = (body: Record<string, unknown>) => call('POST', replyPath(thread.id), body)
    expect(refusal(await reply({ text: '  ' }))).toEqual([422, 'email_no_body'])
    expect(refusal(await reply({ text: 'Hello.' }))).toEqual([422, 'reply_no_recipient'])
    expect((await reply({ text: 'Hello.', headers: { 'in-reply-to': '<a@b.test>' } })).status).toBe(422)
    expect((await reply({ text: 'Hello.', subject: 'a\nb' })).status).toBe(422)
    await arrive({ subject: 'Another', from: 'ada@sender.test' })
    const next = await held()
    api.state.refuseSend = { status: 422, code: 'nope', message: 'Not today.' }
    expect(refusal(await call('POST', replyPath(next.thread.id), { text: 'Hello.' }))).toEqual([422, 'send_refused'])
    expect((await held()).thread.emails).toBe(1)
    expect(refusal(await call('POST', replyPath(next.thread.id), { text: 'Hello.', email: (await call('GET', emailsPath(thread.id))).body.data[0].id }))).toEqual([404, 'not_found'])
    expect(refusal(await call('POST', replyPath('thr_none'), { text: 'Hello.' }))).toEqual([404, 'not_found'])
  })

  test('works with a key that may only send, on the domain it may send from', async () => {
    const { call, arrive, held, keyed, domainId, linked, refusal } = await ready(kind)
    await arrive()
    const { thread } = await held()
    const own = await keyed({ domainId })
    const other = await keyed({ domainId: await linked('other.acme.test') })
    const answer = await call('POST', replyPath(thread.id), { text: 'By a program.' }, own)
    expect(answer.body).toMatchObject({ source: 'api', author: 'Backend' })
    expect(refusal(await call('POST', replyPath(thread.id), { text: 'By another.' }, other))[1]).toBe('key_domain')
    expect((await call('GET', threadPath(thread.id), undefined, own)).status).toBe(403)
  })

  test('still joins where the platform takes no raw message, and brings a thread back from the trash', async () => {
    const { call, arrive, held, api, mailed } = await ready(kind)
    api.state.rawMissing = true
    await arrive()
    const { thread } = await held()
    await call('PATCH', threadPath(thread.id), { folder: 'trash' })
    const answer = await call('POST', replyPath(thread.id), { text: 'Hello.' })
    expect(answer.status).toBe(200)
    expect(mailed()[0].headers).toBeUndefined()
    expect((await call('GET', threadPath(thread.id))).body).toMatchObject({ folder: 'inbox', emails: 2, deletesAt: null })
    await call('PATCH', threadPath(thread.id), { folder: 'archive' })
    await call('POST', replyPath(thread.id), { text: 'Again.' })
    expect((await call('GET', threadPath(thread.id))).body.folder).toBe('archive')
  })
})

describe.each(Object.keys(STORES))('a forward on the %s store', (kind) => {
  test('sends the email on under a note, with its files', async () => {
    const { call, arrive, held, mailed, attached } = await ready(kind)
    await arrive({
      fromName: 'Grace & Co <b>',
      html: '<!DOCTYPE html><html><head><title>Hi</title></head><body class="x"><p>It has <i>not</i> come.</p></body></html>',
      attachments: attached(12),
    })
    const { thread } = await held()
    const answer = await call('POST', forwardPath(thread.id), { to: 'linus@example.org', text: 'Can you look?' })
    expect(answer.status).toBe(200)
    expect(answer.body).toMatchObject({ to: ['linus@example.org'], subject: 'Fwd: Where is my order?' })
    expect(answer.body.attachments).toHaveLength(12)
    const after = await held()
    expect(after.email.html).toContain('<div>Can you look?</div><br><div>---------- Forwarded message ----------<br>From: Grace &amp; Co b &lt;grace@sender.test&gt;')
    expect(after.email.html).toContain('<p>It has <i>not</i> come.</p>')
    expect(after.email.html).not.toMatch(/<html|<body|<title|doctype/i)
    expect(after.email.text).toStartWith('Can you look?\n\n---------- Forwarded message ----------\nFrom: Grace')
    expect(after.email.text).toContain('It has not come yet.')
    expect(mailed()[0].message.match(/Content-Disposition: attachment/g)).toHaveLength(12)
    const bare = await call('POST', forwardPath(thread.id), {
      email: after.emails[0].id,
      to: ['linus@example.org', 'ada@example.com'],
      withFiles: false,
      attachments: [{ filename: 'mine.txt', content: btoa('mine') }],
    })
    expect(bare.body.attachments).toMatchObject([{ filename: 'mine.txt' }])
    const own = await call('POST', forwardPath(thread.id), { email: bare.body.id, to: 'bo@example.com' })
    expect(own.body.attachments).toMatchObject([{ filename: 'mine.txt', size: 4 }])
    expect(mailed()[2].message).toContain(btoa('mine'))
  })

  test('carries nothing of a stranger that could change the note or ask for something', async () => {
    const { call, arrive, held, mailed } = await ready(kind)
    await arrive({
      html: '<style>div:first-child{display:none}</style><!-- hidden --><p style="position:fixed;color:red">Look</p><form action="https://evil.example"><input name="password"><button>Sign in</button></form><script>steal()</script>',
    })
    const { thread } = await held()
    expect((await call('POST', forwardPath(thread.id), { to: 'linus@example.org', text: 'Is this real?' })).status).toBe(200)
    const { html } = (await held()).email
    expect(html).toContain('<div>Is this real?</div>')
    expect(html).toEndWith('<div><p style="color:red">Look</p>Sign in</div>')
    expect(JSON.stringify(mailed()[0])).not.toMatch(/display:none|evil\.example|steal\(|position|hidden/)
  })

  test('names the pictures of an email in a way that is safe to write into a letter', async () => {
    const { call, arrive, held, mailed, attached } = await ready(kind)
    const [first, second, third] = attached(3)
    await arrive({
      headers: ['References: <first@sender.test>'],
      html: '<img src="cid:a b(c)"><img src="cid:logo@x"><img src="cid:z>\r\nX-Evil: 1">',
      attachments: [
        { ...first, contentId: 'a b(c)', inline: true },
        { ...second, contentId: 'logo@x', inline: true },
        { ...third, contentId: 'z>\r\nX-Evil: 1', inline: true },
      ],
    })
    const { thread } = await held()
    const answer = await call('POST', forwardPath(thread.id), {
      to: 'linus@example.org',
      attachments: [{ filename: 'mine.png', content: btoa('mine'), contentId: 'logo@x' }],
    })
    expect(answer.status).toBe(200)
    const { html } = (await held()).email
    expect(html).toContain('<img src="cid:a-b-c-"><img src="cid:logo@x">')
    const { message } = mailed()[0]
    expect(message.match(/^Content-ID: .*$/gm)?.map((line: string) => line.trim())).toEqual([
      'Content-ID: <a-b-c->',
      'Content-ID: <logo@x>',
      'Content-ID: <z---X-Evil--1>',
    ])
    expect(message).not.toMatch(/^X-Evil/m)
    expect(message.match(/Content-Disposition: attachment/g)).toHaveLength(1)
  })

  test('says so when a file or the text is not there any more, and asks for a key that may read', async () => {
    const { call, arrive, held, attached, keyed, refusal, store, mailed, files } = await ready(kind)
    await arrive({ attachments: attached(1) })
    const { thread, email } = await held()
    expect(refusal(await call('POST', forwardPath(thread.id), { to: 'bo@example.com' }, await keyed()))).toEqual([403, 'forbidden'])
    const row = await store.get('inbound', WORKSPACE, email.id)
    await files.remove([(row!.attachments[0] as any).key])
    expect(refusal(await call('POST', forwardPath(thread.id), { to: 'bo@example.com' }))[1]).toBe('forward_file')
    expect((await call('POST', forwardPath(thread.id), { to: 'bo@example.com', withFiles: false })).status).toBe(200)
    await store.remove('inbound', WORKSPACE, email.id)
    expect(refusal(await call('POST', forwardPath(thread.id), { email: email.id, to: 'bo@example.com' }))[1]).toBe('forward_body')
    expect((await call('POST', forwardPath(thread.id), { text: 'Nobody.' })).status).toBe(422)
    expect(mailed()).toHaveLength(1)
  })
})

describe.each(Object.keys(STORES))('a draft on the %s store', (kind) => {
  test('is written, changed, listed and deleted', async () => {
    const { call, hooked, told, made, pass, refusal } = await ready(kind)
    await hooked(['inbox.draft.created', 'inbox.draft.updated', 'inbox.draft.deleted'])
    const draft = await call('POST', API_PATHS.DASHBOARD_DRAFTS, { inbox: SUPPORT, subject: 'Hello', text: 'A first line.' })
    expect(draft.body).toMatchObject({
      object: 'draft',
      inboxId: made.id,
      kind: 'new',
      threadId: null,
      to: [],
      subject: 'Hello',
      snippet: 'A first line.',
      source: 'dashboard',
      author: 'Ada Lovelace',
      sentId: null,
    })
    pass(MINUTE)
    const second = await call('POST', API_PATHS.DASHBOARD_DRAFTS, { inbox: made.id, to: 'ada@example.com' })
    pass(MINUTE)
    const changed = await call('PATCH', draftPath(draft.body.id), { to: ['ada@example.com', 'bo@example.com'], html: '<p>New <b>text</b>.</p>' })
    expect(changed.body).toMatchObject({ subject: 'Hello', text: null, html: '<p>New <b>text</b>.</p>', snippet: 'New text.' })
    expect(changed.body.updatedAt > draft.body.updatedAt).toBe(true)
    expect(changed.body.createdAt).toBe(draft.body.createdAt)
    const list = async (query = '') => (await call('GET', `${API_PATHS.DASHBOARD_DRAFTS}${query}`)).body
    expect((await list(`?inbox=${SUPPORT}`)).data.map((row: any) => row.id)).toEqual([draft.body.id, second.body.id])
    expect((await list('?limit=1')).total).toBe(2)
    expect((await call('GET', inboxPath(made.id))).body.drafts).toBe(2)
    expect((await call('PATCH', draftPath(draft.body.id), {})).status).toBe(422)
    expect((await call('PATCH', draftPath(draft.body.id), { subject: '', to: [], html: null })).body).toMatchObject({ subject: '', to: [], html: null, text: null })
    expect((await call('DELETE', draftPath(draft.body.id))).body).toEqual({ object: 'draft', id: draft.body.id, deleted: true })
    expect(refusal(await call('GET', draftPath(draft.body.id)))).toEqual([404, 'not_found'])
    expect((await list()).data.map((row: any) => row.id)).toEqual([second.body.id])
    expect(told().map(({ type, data }) => [type, data.draftId === draft.body.id, 'draft' in data, 'thread' in data])).toEqual([
      ['inbox.draft.created', true, true, false],
      ['inbox.draft.created', false, true, false],
      ['inbox.draft.updated', true, true, false],
      ['inbox.draft.updated', true, true, false],
      ['inbox.draft.deleted', true, false, false],
    ])
    expect(told()[0].data.draft).not.toHaveProperty('text')
    for (const wrong of [{}, { inbox: SUPPORT }, { subject: 'Hello' }, { inbox: SUPPORT, kind: 'reply', text: 'x' }, { email: 'in_x', kind: 'new', text: 'x' }]) {
      expect((await call('POST', API_PATHS.DASHBOARD_DRAFTS, wrong)).status).toBe(422)
    }
    expect((await call('POST', API_PATHS.DASHBOARD_DRAFTS, { email: 'in_none', text: 'x' })).status).toBe(404)
  })

  test('that answers an email exists once, whoever starts it', async () => {
    const { call, arrive, held, mailed } = await ready(kind)
    await arrive({ headers: [`To: ${SUPPORT}, bo@sender.test`] })
    const { thread, email } = await held()
    const start = (body: Record<string, unknown> = {}) => call('POST', API_PATHS.DASHBOARD_DRAFTS, { email: email.id, ...body })
    const both = await Promise.all([start({ text: 'Mine.', replyAll: true }), start({ text: 'Yours.', replyAll: true })])
    expect(both.map((answer) => answer.status)).toEqual([200, 200])
    expect(both[0]!.body.id).toBe(both[1]!.body.id)
    expect(both[0]!.body).toMatchObject({
      kind: 'reply',
      emailId: email.id,
      threadId: thread.id,
      to: ['grace@sender.test'],
      cc: ['bo@sender.test'],
      subject: 'Re: Where is my order?',
    })
    const whole = async () => (await call('GET', threadPath(thread.id))).body
    expect(await whole()).toMatchObject({ drafts: 1, openDrafts: [{ id: both[0]!.body.id }] })
    const forward = await start({ kind: 'forward', to: 'linus@example.org' })
    expect(forward.body).toMatchObject({ kind: 'forward', subject: 'Fwd: Where is my order?' })
    expect((await whole()).drafts).toBe(2)
    await call('DELETE', draftPath(both[0]!.body.id))
    const next = await start({ to: [], text: 'Third.' })
    expect(next.body.id).not.toBe(both[0]!.body.id)
    expect(next.body.to).toEqual([])
    expect((await whole()).drafts).toBe(2)
    await call('PATCH', draftPath(next.body.id), { to: 'grace@sender.test' })
    expect((await call('POST', sendPath(next.body.id))).status).toBe(200)
    expect(mailed()).toHaveLength(1)
    const after = await start({ text: 'Fourth.' })
    expect(after.body.id).not.toBe(next.body.id)
    expect((await whole()).drafts).toBe(2)
    await call('DELETE', threadPath(thread.id))
    expect((await call('GET', draftPath(after.body.id))).status).toBe(404)
  })

  test('that forwards an email can leave its files behind, with the pictures they were shown as', async () => {
    const { call, arrive, held, attached, mailed, files, store, refusal } = await ready(kind)
    await arrive({
      html: `<p>Look.</p><img src="cid:photo" alt="Read more >"><IMG alt='"' SRC='CID:photo'><img src="https://acme.test/logo.png">`,
      attachments: attached(2),
    })
    const { email } = await held()
    const start = (body: Record<string, unknown>) =>
      call('POST', API_PATHS.DASHBOARD_DRAFTS, { email: email.id, kind: 'forward', to: 'bo@example.com', ...body })
    const draft = await start({ text: 'See below.' })
    expect(draft.body).toMatchObject({ withFiles: true, attachments: [] })
    const row = await store.get('inbound', WORKSPACE, email.id)
    await files.remove([(row!.attachments[0] as any).key])
    expect(refusal(await call('POST', sendPath(draft.body.id)))).toEqual([409, 'forward_file'])
    expect((await call('PATCH', draftPath(draft.body.id), { withFiles: false })).body.withFiles).toBe(false)
    expect((await call('PATCH', draftPath(draft.body.id), { text: 'Read this.' })).body.withFiles).toBe(false)
    const sent = await call('POST', sendPath(draft.body.id))
    expect(sent.status).toBe(200)
    expect(sent.body.attachments).toEqual([])
    const { html } = (await held()).email
    expect(html).toContain('<div>Read this.</div>')
    expect(html).toContain('<div><p>Look.</p><img src="https://acme.test/logo.png"></div>')
    expect(mailed()).toHaveLength(1)
    const own = await start({ withFiles: false, attachments: [{ filename: 'mine.txt', content: btoa('mine') }] })
    expect(own.body).toMatchObject({ withFiles: false, attachments: [{ filename: 'mine.txt' }] })
    expect((await call('POST', sendPath(own.body.id))).body.attachments).toMatchObject([{ filename: 'mine.txt' }])
    const reply = await call('POST', API_PATHS.DASHBOARD_DRAFTS, { email: email.id, text: 'Hello.', withFiles: false })
    expect(reply.body).toMatchObject({ kind: 'reply', withFiles: null })
  })

  test('is sent once, joins its thread and can still be read', async () => {
    const { call, arrive, held, mailed, hooked, told, refusal, made } = await ready(kind)
    await hooked(['inbox.draft.sent', 'inbox.email.sent'])
    const { messageId } = await arrive()
    const { thread, email } = await held()
    const draft = await call('POST', API_PATHS.DASHBOARD_DRAFTS, { email: email.id, text: 'On its way.', cc: 'bo@example.com' })
    const both = await Promise.all([call('POST', sendPath(draft.body.id)), call('POST', sendPath(draft.body.id))])
    expect(both.map((answer) => answer.status).sort()).toEqual([200, 409])
    const sent = both.find((answer) => answer.status === 200)!.body
    expect(sent).toMatchObject({ threadId: thread.id, to: ['grace@sender.test'], cc: ['bo@example.com'] })
    expect(mailed()).toHaveLength(1)
    expect(mailed()[0].headers).toMatchObject({ 'In-Reply-To': messageId })
    expect((await call('GET', draftPath(draft.body.id))).body).toMatchObject({ sentId: sent.id, text: 'On its way.' })
    expect((await call('GET', API_PATHS.DASHBOARD_DRAFTS)).body.data).toEqual([])
    expect((await call('GET', inboxPath(made.id))).body.drafts).toBe(0)
    expect((await held()).thread).toMatchObject({ emails: 2, drafts: 0 })
    expect(told('inbox.draft.sent').map(({ data }) => data)).toMatchObject([
      { source: 'dashboard', draftId: draft.body.id, emailId: sent.id, threadId: thread.id, email: { id: sent.id } },
    ])
    expect(told('inbox.email.sent')).toHaveLength(1)
    for (const answer of [
      await call('POST', sendPath(draft.body.id)),
      await call('PATCH', draftPath(draft.body.id), { text: 'Late.' }),
      await call('DELETE', draftPath(draft.body.id)),
    ]) {
      expect(refusal(answer)).toEqual([409, 'draft_sent'])
    }
  })

  test('of a new email opens a thread in Sent, which an answer brings to Inbox as well', async () => {
    const { call, arrive, mailed, pass } = await ready(kind)
    const draft = await call('POST', API_PATHS.DASHBOARD_DRAFTS, { inbox: SUPPORT, to: 'grace@sender.test', subject: 'Your order', text: 'It shipped.' })
    const sent = await call('POST', sendPath(draft.body.id), { headers: { 'X-Order': '42' } })
    const folder = async (name: string) => (await call('GET', `${API_PATHS.DASHBOARD_THREADS}?folder=${name}`)).body.data
    expect(await folder('sent')).toMatchObject([{ id: sent.body.threadId, subject: 'Your order', read: true }])
    const { headers } = mailed()[0]
    expect(headers).toMatchObject({ References: `<${sent.body.threadId}@${DOMAIN}>`, 'X-Order': '42' })
    expect(headers).not.toHaveProperty('In-Reply-To')
    pass(HOUR)
    await arrive({ subject: 'Re: Your order', headers: [`References: ${headers.References}`, `To: ${SUPPORT}`] })
    const both = [{ id: sent.body.threadId, folder: 'inbox', emails: 2, read: false }]
    expect(await folder('inbox')).toMatchObject(both)
    expect(await folder('sent')).toMatchObject(both)
  })

  test('is not sent while something is missing, and is open again after a failed send', async () => {
    const { call, api, mailed, refusal } = await ready(kind)
    const draft = await call('POST', API_PATHS.DASHBOARD_DRAFTS, { inbox: SUPPORT, subject: 'Hello' })
    const send = () => call('POST', sendPath(draft.body.id))
    expect(refusal(await send())).toEqual([422, 'draft_incomplete'])
    await call('PATCH', draftPath(draft.body.id), { to: 'ada@example.com' })
    expect(refusal(await send())).toEqual([422, 'draft_incomplete'])
    await call('PATCH', draftPath(draft.body.id), { text: 'Hello Ada.', subject: '' })
    expect(refusal(await send())).toEqual([422, 'draft_incomplete'])
    await call('PATCH', draftPath(draft.body.id), { subject: 'Hello' })
    api.state.refuseSend = { status: 422, code: 'nope', message: 'Not today.' }
    expect(refusal(await send())).toEqual([422, 'send_refused'])
    expect((await call('PATCH', draftPath(draft.body.id), { text: 'Hello again, Ada.' })).status).toBe(200)
    api.state.refuseSend = null
    expect((await send()).status).toBe(200)
    expect(mailed()).toHaveLength(1)
  })

  test('goes to fifty people at most, and an answer without a subject keeps the one of its thread', async () => {
    const { call, arrive, held, mailed, refusal } = await ready(kind)
    await arrive()
    const { email } = await held()
    const crowd = (from: number, count: number) => Array.from({ length: count }, (_, at) => `p${from + at}@sender.test`)
    const many = [422, 'email_recipients_many']
    expect(refusal(await call('POST', API_PATHS.DASHBOARD_DRAFTS, { inbox: SUPPORT, to: crowd(0, 30), cc: crowd(30, 21) }))).toEqual(many)
    const answers = []
    for (const kindOf of ['reply', 'forward']) {
      const draft = await call('POST', API_PATHS.DASHBOARD_DRAFTS, { email: email.id, kind: kindOf, to: crowd(0, 50), subject: '', text: 'Hello.' })
      expect(draft.body.subject).toBe('')
      expect(refusal(await call('PATCH', draftPath(draft.body.id), { bcc: 'one.more@sender.test' }))).toEqual(many)
      answers.push((await call('POST', sendPath(draft.body.id))).status)
    }
    expect(answers).toEqual([200, 200])
    expect(mailed().map((mail) => mail.headers.Subject)).toEqual(['Re: Where is my order?', 'Fwd: Where is my order?'])
  })

  test('whose send was cut off can be sent again, changed or deleted, and goes out once', async () => {
    const { call, store, mailed, pass, clock, refusal } = await ready(kind)
    const write = async (subject: string) =>
      (await call('POST', API_PATHS.DASHBOARD_DRAFTS, { inbox: SUPPORT, to: 'ada@example.com', subject, text: 'Hello.' })).body.id
    const cutOff = async (id: string) => {
      const row = await store.get('inbox_drafts', WORKSPACE, id)
      await store.put('inbox_drafts', { ...row!, state: 'sending', openIn: row!.inboxId, sentAt: null, sentId: null, html: null, text: 'Hello.', updatedAt: clock.now })
    }
    const one = await write('One')
    expect((await call('POST', sendPath(one))).status).toBe(200)
    await cutOff(one)
    expect(refusal(await call('POST', sendPath(one)))).toEqual([409, 'draft_sent'])
    expect(refusal(await call('PATCH', draftPath(one), { text: 'No.' }))).toEqual([409, 'draft_sent'])
    pass(3 * MINUTE)
    expect((await call('POST', sendPath(one))).status).toBe(200)
    expect(mailed()).toHaveLength(1)
    const two = await write('Two')
    await cutOff(two)
    pass(3 * MINUTE)
    expect((await call('PATCH', draftPath(two), { text: 'Changed.' })).body.text).toBe('Changed.')
    await cutOff(two)
    pass(3 * MINUTE)
    expect((await call('DELETE', draftPath(two))).status).toBe(200)
  })

  test('keeps its files until it is sent or deleted', async () => {
    const { call, files, mailed, app, refusal, store } = await ready(kind)
    const text = (value: string) => ({ filename: `${value}.txt`, content: btoa(value), contentType: 'text/plain' })
    const draft = await call('POST', API_PATHS.DASHBOARD_DRAFTS, { inbox: SUPPORT, to: 'ada@example.com', subject: 'Files', text: 'See them.', attachments: [text('one'), text('two')] })
    const [one, two] = draft.body.attachments
    expect(one).toMatchObject({ filename: 'one.txt', mimeType: 'text/plain', size: 3 })
    const got = await app.fetch(new Request(one.downloadUrl.replace('https://api.opensend.test', 'http://localhost')), {})
    expect(await got.text()).toBe('one')
    const swapped = await call('PATCH', draftPath(draft.body.id), { attachments: [text('three'), { id: two.id }] })
    expect(swapped.body.attachments.map((file: any) => file.filename)).toEqual(['three.txt', 'two.txt'])
    expect(refusal(await call('PATCH', draftPath(draft.body.id), { attachments: [{ id: two.id }, { id: two.id }] }))).toEqual([409, 'draft_file'])
    expect(refusal(await call('PATCH', draftPath(draft.body.id), { attachments: [{ id: one.id }] }))).toEqual([409, 'draft_file'])
    const kept = await store.rows('stored_files', { workspaceId: WORKSPACE, limit: 100, offset: 0 })
    expect(kept).toHaveLength(2)
    const sent = await call('POST', sendPath(draft.body.id))
    expect(sent.body.attachments.map((file: any) => file.filename)).toEqual(['three.txt', 'two.txt'])
    expect(mailed()[0].message).toContain(btoa('three'))
    const other = await call('POST', API_PATHS.DASHBOARD_DRAFTS, { inbox: SUPPORT, attachments: [text('four')] })
    await call('DELETE', draftPath(other.body.id))
    expect(await store.rows('stored_files', { workspaceId: WORKSPACE, limit: 100, offset: 0 })).toHaveLength(2)
    expect(await files.removeUnder(`inboxes/${WORKSPACE}/`)).toBe(2)
  })

  test('that forwards takes the email and its files along when it is sent', async () => {
    const { call, arrive, held, mailed, attached } = await ready(kind)
    await arrive({ attachments: attached(2) })
    const { email } = await held()
    const draft = await call('POST', API_PATHS.DASHBOARD_DRAFTS, { email: email.id, kind: 'forward', to: 'linus@example.org' })
    expect(draft.body).toMatchObject({ text: null, html: null, attachments: [] })
    const sent = await call('POST', sendPath(draft.body.id))
    expect(sent.body.attachments).toHaveLength(2)
    expect(mailed()[0].message).toContain('---------- Forwarded message ----------')
  })

  test('that forwarded files offers them only while they are kept', async () => {
    const { app, call, arrive, held, attached, refusal } = await ready(kind)
    await arrive({ attachments: attached(2) })
    const { thread, email } = await held()
    const draft = await call('POST', API_PATHS.DASHBOARD_DRAFTS, {
      email: email.id,
      kind: 'forward',
      to: 'linus@example.org',
      attachments: [{ filename: 'mine.txt', content: btoa('mine') }],
    })
    const sent = await call('POST', sendPath(draft.body.id))
    expect(sent.status).toBe(200)
    const forwarded = async () => (await held()).email.attachments
    const status = async ({ downloadUrl }: any) =>
      (await app.fetch(new Request(downloadUrl.replace('https://api.opensend.test', 'http://localhost')), {})).status
    const before = await forwarded()
    expect(before).toHaveLength(3)
    expect(await Promise.all(before.map(status))).toEqual([200, 200, 200])
    const removed = await call('PATCH', fillPath(API_PATHS.DASHBOARD_INBOUND_EMAIL, { id: email.id }), {
      removeAttachments: [before[0].id],
    })
    expect(removed.status).toBe(200)
    const after = await forwarded()
    expect(after.map(({ filename }: any) => filename)).toEqual(before.map(({ filename }: any) => filename))
    expect(after[0]).toMatchObject({ downloadUrl: null, inlineUrl: null })
    expect(await Promise.all(after.slice(1).map(status))).toEqual([200, 200])
    const again = { email: sent.body.id, to: 'bo@example.com' }
    expect(refusal(await call('POST', forwardPath(thread.id), again))).toEqual([409, 'forward_file'])
    expect((await call('POST', forwardPath(thread.id), { ...again, withFiles: false })).status).toBe(200)
    expect((await call('DELETE', fillPath(API_PATHS.DASHBOARD_INBOUND_EMAIL, { id: email.id }))).status).toBe(200)
    const [first] = (await call('GET', emailsPath(thread.id))).body.data
    expect(first.id).toBe(sent.body.id)
    expect(first.attachments.map(({ downloadUrl }: any) => downloadUrl === null)).toEqual([true, true, false])
  })

  test('is made once for one key', async () => {
    const { call, refusal } = await ready(kind)
    const make = (subject: string) =>
      call('POST', API_PATHS.DASHBOARD_DRAFTS, { inbox: SUPPORT, subject }, undefined, { 'idempotency-key': 'd-1' })
    const first = await make('Hello')
    expect((await make('Hello')).body.id).toBe(first.body.id)
    expect(refusal(await make('Other'))).toEqual([409, 'idempotency_mismatch'])
    expect((await call('GET', API_PATHS.DASHBOARD_DRAFTS)).body.total).toBe(1)
  })
})
