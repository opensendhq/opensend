import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { DOMAIN, HOUR, inboxWorld, STORES, SUPPORT, WORKSPACE } from '#api-test/inbox-world'

const FILE_AT = 'https://files.platform.test/'
const FORGED = { spf: 'pass', dkim: 'gray', dmarc: 'fail', arc: null }
const UNSAID = { spf: 'gray', dkim: 'gray', dmarc: 'gray', arc: null }

const emailsPath = (id: string) => fillPath(API_PATHS.DASHBOARD_THREAD_EMAILS, { id })
const replyPath = (id: string) => fillPath(API_PATHS.DASHBOARD_THREAD_REPLY, { id })
const forwardPath = (id: string) => fillPath(API_PATHS.DASHBOARD_THREAD_FORWARD, { id })
const threadPath = (id: string) => fillPath(API_PATHS.DASHBOARD_THREAD, { id })
const sendPath = (id: string) => fillPath(API_PATHS.DASHBOARD_DRAFT_SEND, { id })
const inboundPath = (id: string) => fillPath(API_PATHS.DASHBOARD_INBOUND_EMAIL, { id })

const ready = async (kind: string) => {
  const world = inboxWorld(kind)
  await world.linked()
  await world.inbox()
  const listed = async () => (await world.call('GET', API_PATHS.DASHBOARD_THREADS)).body.data
  const read = async (id: string) => (await world.call('GET', emailsPath(id))).body.data
  return { ...world, listed, read }
}

describe.each(Object.keys(STORES))('who wrote an email, on the %s store', (kind) => {
  test('is said in every answer, from what the mail servers found', async () => {
    const { arrive, call, listed, read, hooked, told } = await ready(kind)
    await hooked(['inbox.email.received'])
    const cases = [
      ['verified', {}],
      ['failed', { verdicts: FORGED }],
      ['unknown', { verdicts: { ...FORGED, arc: 'pass' } }],
      ['unknown', { verdicts: UNSAID }],
      ['unknown', { verdicts: { ...UNSAID, dkim: 'pass' } }],
      ['verified', { verdicts: { ...UNSAID, spf: 'pass' } }],
      ['verified', { verdicts: { ...UNSAID, spf: 'pass' }, envelopeFrom: 'bounce@mail.sender.test' }],
      ['unknown', { verdicts: { ...UNSAID, spf: 'pass' }, envelopeFrom: 'bounce@othersender.test' }],
      ['unknown', { verdicts: { ...UNSAID, spf: 'pass' }, envelopeFrom: null }],
      [null, { verdicts: null }],
    ] as const
    for (const [index, [, letter]] of cases.entries()) {
      await arrive({ subject: `Case ${index}`, ...letter })
    }
    const threads = await listed()
    expect(threads).toHaveLength(cases.length)
    for (const [index, [check]] of cases.entries()) {
      const thread = threads.find(({ subject }: { subject: string }) => subject === `Case ${index}`)
      const [email] = await read(thread.id)
      expect([index, email.senderCheck, email.newcomer]).toEqual([index, check, false])
      const received = await call('GET', inboundPath(email.id))
      expect([index, received.body.senderCheck]).toEqual([index, check])
      const event = told('inbox.email.received').find((body) => body.data.emailId === email.id)
      expect([index, event.data.email.senderCheck]).toEqual([index, check])
    }
    const list = await call('GET', API_PATHS.DASHBOARD_INBOUND)
    expect(list.body.data[0]).toHaveProperty('senderCheck')
  })

  test('decides whether a subject alone is enough to join a conversation', async () => {
    const { arrive, listed, read, pass } = await ready(kind)
    await arrive({ subject: 'Invoice 42', from: 'ada@example.org', fromName: 'Ada' })
    pass(HOUR)
    for (const verdicts of [FORGED, UNSAID, null]) {
      await arrive({
        subject: 'Re: Invoice 42',
        from: 'ada@example.org',
        fromName: 'Ada',
        envelopeFrom: 'x@evil.example',
        verdicts,
        headers: ['Reply-To: ada.example@evil.example', `To: ${SUPPORT}`],
      })
    }
    expect((await listed()).map((thread: any) => thread.emails)).toEqual([1, 1, 1, 1])
    await arrive({ subject: 'Re: Invoice 42', from: 'ada@example.org', fromName: 'Ada' })
    const threads = await listed()
    expect(threads.map((thread: any) => thread.emails).sort()).toEqual([1, 1, 1, 2])
    const joined = threads.find((thread: any) => thread.emails === 2)
    expect((await read(joined.id)).map((email: any) => email.senderCheck)).toEqual(['verified', 'verified'])
  })

  test('keeps an answer known by its subject out of a thread that unverified mail got into', async () => {
    const { arrive, listed } = await ready(kind)
    const letter = { subject: 'Invoice 42', from: 'ada@example.org', fromName: 'Ada' }
    await arrive(letter)
    const [thread] = await listed()
    await arrive({ ...letter, verdicts: UNSAID, headers: [`References: <${thread.id}@${DOMAIN}>`] })
    expect((await listed()).map(({ emails }: any) => emails)).toEqual([2])
    await arrive({ ...letter, subject: 'Re: Invoice 42' })
    expect((await listed()).map(({ emails }: any) => emails).sort()).toEqual([1, 2])
  })

  test('is marked when somebody new writes into a thread, once', async () => {
    const { arrive, listed, read, call, pass, api } = await ready(kind)
    await arrive({ from: 'ada@example.org', fromName: 'Ada' })
    const [thread] = await listed()
    await call('POST', replyPath(thread.id), { text: 'Here you go.' })
    const mark = `<${thread.id}@${DOMAIN}>`
    expect(JSON.stringify(api.state.emails.at(-1)?.body)).toContain(thread.id)
    pass(HOUR)
    const headers = [`References: ${mark}`, `To: ${SUPPORT}`]
    await arrive({ subject: 'Hi', from: 'mallory@evil.example', fromName: 'Ada', headers })
    pass(HOUR)
    await arrive({ subject: 'Hi', from: 'mallory@evil.example', fromName: 'Ada', headers })
    await arrive({ subject: 'Hi', from: 'ada@example.org', fromName: 'Ada', headers })
    const emails = await read(thread.id)
    expect(emails.map((email: any) => [email.direction, email.newcomer])).toEqual([
      ['inbound', false],
      ['outbound', false],
      ['inbound', true],
      ['inbound', false],
      ['inbound', false],
    ])
  })

  test('is not the team because an email names the address of the inbox', async () => {
    const { arrive, listed, read } = await ready(kind)
    await arrive({ subject: 'One', from: SUPPORT, fromName: 'Support', verdicts: null })
    await arrive({ subject: 'Two', from: SUPPORT, fromName: 'Support', verdicts: FORGED })
    for (const thread of await listed()) {
      const [email] = await read(thread.id)
      expect(email).toMatchObject({ direction: 'inbound', author: null, source: 'system' })
      expect(['unknown', 'failed']).toContain(email.senderCheck)
    }
  })

  test('shows in the address, whatever the name says', async () => {
    const { arrive, listed, read, store } = await ready(kind)
    const long = 'Ada '.repeat(300)
    await arrive({
      subject: 'One\r\nBcc: x@evil.example\u202E',
      from: 'mallory@evil.example',
      fromName: `${long}\u202E<ada@example.org>`,
      messageId: '<one@evil.example> injected <two@evil.example>',
    })
    const [thread] = await listed()
    const [email] = await read(thread.id)
    expect(email.from.length).toBeLessThan(260)
    expect(email.from.endsWith(' <mallory@evil.example>')).toBe(true)
    expect(email.subject).toBe('One Bcc: x@evil.example')
    expect(email.messageId).toBe('<one@evil.example>')
    await arrive({ subject: 'Two', from: 'mallory@evil.example', fromName: 'ada@example.org' })
    for (const [index, name] of ['ada\u200B@\uFEFFexample.org', 'ada\uFF20example.org', 'Ada \uFE6B example.org'].entries()) {
      await arrive({ subject: `Alike ${index}`, from: 'mallory@evil.example', fromName: name })
    }
    const threads = await listed()
    const peopleOf = (subject: string) => threads.find((one: any) => one.subject === subject).people
    expect(peopleOf('Two')).toEqual(['mallory@evil.example'])
    expect(peopleOf('Alike 0')).toEqual(['mallory@evil.example'])
    expect(peopleOf('Alike 1')).toEqual(['mallory@evil.example'])
    expect(peopleOf('Alike 2')).toEqual(['Ada \uFE6B example.org <mallory@evil.example>'])
    const kept = await store.get('inbound', WORKSPACE, email.id)
    expect(kept?.from).toBe('mallory@evil.example')
    expect(kept?.fromName).toStartWith('Ada Ada')
    await arrive({ subject: 'Three', from: 'mallory@evil.example', fromName: '\u202Egro.elpmaxe@ada\u200B' })
    const [turned] = await store.rows('inbound', { workspaceId: WORKSPACE, limit: 1, offset: 0 })
    expect(turned?.fromName).toBe('gro.elpmaxe@ada')
  })
})

describe.each(Object.keys(STORES))('an email with a virus on the %s store', (kind) => {
  test('is kept without any of its files, and says why', async () => {
    const { arrive, listed, read, call, platformFiles, store } = await ready(kind)
    platformFiles.hold(`${FILE_AT}0`, new TextEncoder().encode('MZ virus'))
    await arrive({
      verdicts: { virus: 'fail' },
      spam: true,
      html: '<p>Look <img src="cid:a@b"></p>',
      headers: ['Cc: bo@sender.test', `To: ${SUPPORT}`],
      attachments: [
        { id: 'f0', filename: 'invoice.exe', mimeType: 'image/png', size: 8, url: `${FILE_AT}0`, contentId: 'a@b' },
        { id: 'f1', filename: 'small.txt', mimeType: 'text/plain', size: 5, content: btoa('hello') },
      ],
    })
    const [thread] = (await call('GET', `${API_PATHS.DASHBOARD_THREADS}?folder=spam`)).body.data
    expect(await listed()).toEqual([])
    const [email] = await read(thread.id)
    expect(email.text).toBe('It has not come yet.')
    expect(email.cc).toEqual(['bo@sender.test'])
    const reason = 'A virus was found in this email, so none of its files were kept.'
    expect(email.attachments).toMatchObject([
      { filename: 'invoice.exe', downloadUrl: null, inlineUrl: null, reason },
      { filename: 'small.txt', downloadUrl: null, inlineUrl: null, reason },
    ])
    const received = await call('GET', inboundPath(email.id))
    expect(received.body.files.map((file: any) => [file.state, file.reason])).toEqual([
      ['not_kept', reason],
      ['not_kept', reason],
    ])
    expect((await store.get('inbound', WORKSPACE, email.id))?.raw).toBeNull()
    const kept = await store.rows('stored_files', { workspaceId: WORKSPACE, limit: 10, offset: 0 })
    expect(kept.filter(({ key }) => key)).toEqual([])
    expect(platformFiles.calls).not.toContain(`${FILE_AT}0`)
  })
})

describe.each(Object.keys(STORES))('who may send from an inbox, on the %s store', (kind) => {
  const FORBIDDEN = [403, 'forbidden']
  const ONCE = { 'idempotency-key': 'once' }

  const keys = async () => {
    const world = inboxWorld(kind)
    const domainId = await world.linked()
    const otherId = await world.linked('other.acme.test')
    await world.inbox()
    const { call, store, api } = world
    const keyed = async (over: Record<string, unknown>) => {
      const made = await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Backend', ...over })
      expect(made.status).toBe(200)
      return made.body.token as string
    }
    await world.arrive()
    const [thread] = (await call('GET', API_PATHS.DASHBOARD_THREADS)).body.data
    const [email] = (await call('GET', emailsPath(thread.id))).body.data
    const drafted = async (over: Record<string, unknown>) => {
      const made = await call('POST', API_PATHS.DASHBOARD_DRAFTS, { email: email.id, text: 'Hello.', ...over })
      expect(made.status).toBe(200)
      return made.body.id as string
    }
    const states: string[] = []
    const amend = store.amend.bind(store)
    store.amend = (async (...given: Parameters<typeof store.amend>) => {
      if (given[0] === 'inbox_drafts') states.push(String((given[3] as any).set?.state))
      return amend(...given)
    }) as typeof store.amend
    return {
      ...world,
      thread,
      email,
      drafted,
      states,
      full: await keyed({ access: 'full' }),
      sending: await keyed({ access: 'sending' }),
      own: await keyed({ access: 'sending', domainId }),
      other: await keyed({ access: 'sending', domainId: otherId }),
      mailed: () => api.state.emails.length,
      refusal: (answer: { status: number; body: any }) => [answer.status, answer.body.error?.code],
    }
  }

  test('is asked before anything is looked up further or changed', async () => {
    const { call, thread, email, drafted, states, own, other, mailed, refusal } = await keys()
    const draft = await drafted({})
    const refused = await call('POST', replyPath(thread.id), { text: 'Hi.' }, other)
    expect(refusal(refused)[1]).toBe('key_domain')
    for (const id of [email.id, 'inb_none']) {
      const answer = await call('POST', replyPath(thread.id), { text: 'Hi.', email: id }, other)
      expect(refusal(answer)).toEqual(refusal(refused))
    }
    const seen = { updatedAt: '2020-01-01T00:00:00.000Z' }
    for (const body of [{}, seen]) {
      expect(refusal(await call('POST', sendPath(draft), body, other))[1]).toBe('key_domain')
    }
    expect(states).toEqual([])
    expect(refusal(await call('POST', sendPath(draft), seen, own))).toEqual([409, 'draft_changed'])
    expect((await call('POST', sendPath(draft), {}, own)).status).toBe(200)
    expect(refusal(await call('POST', sendPath(draft), {}, other))[1]).toBe('key_domain')
    expect(refusal(await call('POST', sendPath(draft), {}, own))[1]).toBe('draft_sent')
    expect(mailed()).toBe(1)
  })

  test('is asked again when a send is repeated with its key', async () => {
    const { call, thread, drafted, full, sending, own, other, mailed, refusal } = await keys()
    const answer = { text: 'We got it.' }
    const first = await call('POST', replyPath(thread.id), answer, full, ONCE)
    expect(first.status).toBe(200)
    expect(refusal(await call('POST', replyPath(thread.id), answer, other, ONCE))[1]).toBe('key_domain')
    for (const token of [own, sending, full]) {
      expect((await call('POST', replyPath(thread.id), answer, token, ONCE)).body).toEqual(first.body)
    }

    const draft = await drafted({ kind: 'forward', to: 'bo@example.com' })
    expect(refusal(await call('POST', sendPath(draft), {}, sending, ONCE))).toEqual(FORBIDDEN)
    const sent = await call('POST', sendPath(draft), {}, full, ONCE)
    expect(sent.status).toBe(200)
    for (const token of [sending, own, other]) {
      expect(refusal(await call('POST', sendPath(draft), {}, token, ONCE))).toEqual(FORBIDDEN)
    }
    expect((await call('POST', sendPath(draft), {}, full, ONCE)).body).toEqual(sent.body)

    const forward = { to: 'bo@example.com' }
    const passed = await call('POST', forwardPath(thread.id), forward, full, ONCE)
    expect(passed.status).toBe(200)
    expect(refusal(await call('POST', forwardPath(thread.id), forward, sending, ONCE))).toEqual(FORBIDDEN)
    expect(mailed()).toBe(3)
  })

  test('answers a rightful repeat even when the thread is gone by then', async () => {
    const { call, thread, full, own, other, mailed, refusal } = await keys()
    const answer = { text: 'We got it.' }
    const first = await call('POST', replyPath(thread.id), answer, full, ONCE)
    await call('PATCH', threadPath(thread.id), { folder: 'trash' })
    expect((await call('DELETE', threadPath(thread.id))).status).toBe(200)
    expect((await call('POST', replyPath(thread.id), answer, own, ONCE)).body).toEqual(first.body)
    expect(refusal(await call('POST', replyPath(thread.id), answer, other, ONCE))[1]).toBe('key_domain')
    expect(mailed()).toBe(1)
  })

  test('holds for an email of the email API that is asked for again', async () => {
    const { call, full, own, other, mailed, refusal } = await keys()
    const letter = { from: SUPPORT, to: 'grace@example.com', subject: 'Hello', text: 'Hi.' }
    const first = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter, full, ONCE)
    expect(first.status).toBe(200)
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter, own, ONCE)).body.id).toBe(first.body.id)
    expect(refusal(await call('POST', API_PATHS.DASHBOARD_EMAILS, letter, other, ONCE))[1]).toBe('key_domain')
    expect(mailed()).toBe(1)
  })
})
