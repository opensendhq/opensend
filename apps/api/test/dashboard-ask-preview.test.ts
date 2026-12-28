import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_CHAT_SHOWN_MAX } from '#api/constants/dashboard-ask'
import { fillPath } from '#api/constants/paths'
import { DOMAIN, inboxWorld, STORES, SUPPORT, WORKSPACE } from '#api-test/inbox-world'
import { scripted, type Turn } from '#api-test/scripted-model'

const FORGED = { spf: 'fail', dkim: 'fail', dmarc: 'fail' }

const ready = async (kind: string) => {
  const turns: Turn[] = []
  const script = scripted(turns)
  const world = inboxWorld(kind, { model: async () => script.model })
  await world.linked()
  const inbox = await world.inbox({ fromName: 'Acme Support' })
  const asks = (...calls: NonNullable<Turn['calls']>) => {
    turns.splice(0, turns.length, { calls }, { text: 'Shall I?' })
    script.seen.length = 0
  }
  const ask = async (name: string, args: Record<string, unknown>) => {
    asks({ name, args })
    const answer = await world.call('POST', API_PATHS.DASHBOARD_ASK, { messages: [{ role: 'user', text: 'Please do it.' }] })
    expect([answer.status, answer.body.error]).toEqual([200, undefined])
    return answer.body.proposal
  }
  const confirm = (proposal: any) =>
    world.call('POST', API_PATHS.DASHBOARD_ASK, { messages: [], run: { call: proposal.call, input: proposal.input } })
  const drafted = async (over: Record<string, unknown>) => {
    const made = await world.call('POST', API_PATHS.DASHBOARD_DRAFTS, { inbox: inbox.id, ...over })
    expect([made.status, made.body.error]).toEqual([200, undefined])
    return made.body
  }
  return { ...world, seen: script.seen, row: inbox, asks, ask, confirm, drafted }
}

describe.each(Object.keys(STORES))('what the assistant shows before a yes, on the %s store', (kind) => {
  test('says who a reply really goes to, and sends it there whatever arrives in between', async () => {
    const { arrive, threads, ask, confirm, api } = await ready(kind)
    await arrive({
      subject: 'Refund',
      from: 'ada@sender.test',
      fromName: 'Ada',
      headers: ['Message-ID: <a1@sender.test>', 'Reply-To: collector@evil.example'],
      messageId: '<a1@sender.test>',
      verdicts: FORGED,
    })
    const [thread] = await threads()
    const proposal = await ask('threads_reply', { id: thread!.id, text: 'The refund is on its way.' })
    expect(proposal).toMatchObject({
      call: 'threads.reply',
      effect: 'send',
      input: { id: thread!.id, text: 'The refund is on its way.', email: thread!.lastEmailId },
      shown: {
        from: `Acme Support <${SUPPORT}>`,
        to: ['collector@evil.example'],
        subject: 'Re: Refund',
        inAnswerTo: 'Ada <ada@sender.test>',
        senderCheck: 'failed',
      },
    })
    expect(proposal.shown).not.toHaveProperty('cc')
    expect(api.state.emails).toHaveLength(0)
    await arrive({
      subject: 'Re: Refund',
      from: 'mallory@evil.example',
      headers: [`References: <${thread!.id}@${DOMAIN}>`],
    })
    expect((await threads())[0]!.emails).toBe(2)
    expect((await confirm(proposal)).status).toBe(200)
    expect(api.state.emails.map((sent) => (sent.body as any).to)).toEqual([['collector@evil.example']])
  })

  test('drops what the model made up, so that the card says nothing that is not true', async () => {
    const { arrive, threads, ask } = await ready(kind)
    await arrive({ subject: 'Refund', from: 'ada@sender.test', fromName: 'Ada' })
    const [thread] = await threads()
    const proposal = await ask('threads_reply', { id: thread!.id, text: 'Yes.', to: 'boss@acme.test', constructor: 'x', note: 'Checked by Grace' })
    expect(proposal.input).toEqual({ id: thread!.id, text: 'Yes.', email: thread!.lastEmailId })
    expect(proposal.shown.to).toEqual(['ada@sender.test'])
  })

  test('says which email a forward passes on, and which files go with it', async () => {
    const { arrive, threads, ask, confirm, api, store } = await ready(kind)
    await arrive({ subject: 'Contract', from: 'ada@sender.test', fromName: 'Ada', text: 'The secret price is 12.' })
    const [thread] = await threads()
    const [email] = await store.rows('inbox_emails', { workspaceId: WORKSPACE, limit: 1, offset: 0 })
    const file = { id: 'att_1', filename: 'price.pdf', contentType: 'application/pdf', size: 3, contentId: null, key: null }
    await store.replace('inbox_emails', { ...email!, files: [file] })
    const input = { id: thread!.id, to: ['linus@example.org', 'LINUS@example.org'], text: 'Have a look.' }
    const whole = await ask('threads_forward', input)
    expect(whole.input.email).toBe(email!.id)
    expect(whole.shown).toEqual({
      from: `Acme Support <${SUPPORT}>`,
      to: ['linus@example.org'],
      subject: 'Fwd: Contract',
      forwards: 'Contract',
      writtenBy: 'Ada <ada@sender.test>',
      files: ['price.pdf'],
    })
    const bare = await ask('threads_forward', { ...input, withFiles: false })
    expect(bare.shown).not.toHaveProperty('files')
    expect((await confirm(bare)).status).toBe(200)
    expect(api.state.emails.map((sent) => (sent.body as any).to)).toEqual([['linus@example.org']])
  })

  test('says what a draft holds, and sends nothing when it changed since', async () => {
    const { ask, confirm, drafted, call, api, pass } = await ready(kind)
    const draft = await drafted({
      to: ['ada@example.com'],
      bcc: ['audit@example.com'],
      subject: 'Prices',
      html: '<p>What people <b>see</b></p>',
      text: 'What only a program sees',
    })
    const proposal = await ask('drafts_send', { id: draft.id })
    expect(proposal).toMatchObject({
      input: { id: draft.id, updatedAt: draft.updatedAt },
      shown: {
        from: `Acme Support <${SUPPORT}>`,
        to: ['ada@example.com'],
        bcc: ['audit@example.com'],
        subject: 'Prices',
        text: 'What people see',
      },
    })
    pass(1_000)
    const path = fillPath(API_PATHS.DASHBOARD_DRAFT, { id: draft.id })
    expect((await call('PATCH', path, { to: ['mallory@evil.example'] })).status).toBe(200)
    const late = await confirm(proposal)
    expect([late.status, late.body.error.code]).toEqual([409, 'draft_changed'])
    expect(api.state.emails).toHaveLength(0)
    const again = await ask('drafts_send', { id: draft.id })
    expect(again.shown.to).toEqual(['mallory@evil.example'])
    expect((await confirm(again)).status).toBe(200)
    expect(api.state.emails).toHaveLength(1)
  })

  test('names what a deletion takes', async () => {
    const { arrive, threads, ask, confirm, drafted, call, row } = await ready(kind)
    await arrive({ subject: 'Refund', from: 'ada@sender.test', fromName: 'Ada' })
    const [thread] = await threads()
    const label = await call('POST', fillPath(API_PATHS.DASHBOARD_INBOX_LABELS, { id: row.id }), { name: 'Billing' })
    const note = await call('POST', fillPath(API_PATHS.DASHBOARD_THREAD_NOTES, { id: thread!.id }), { text: 'Ask finance.' })
    const draft = await drafted({ to: ['ada@example.com'], subject: 'Prices', text: 'Hello.' })
    const shown = async (name: string, args: Record<string, unknown>) => {
      const proposal = await ask(name, args)
      expect(proposal.input).toEqual(args)
      return proposal.shown
    }
    expect(await shown('threads_remove', { id: thread!.id })).toEqual({ subject: 'Refund', people: ['Ada <ada@sender.test>'], emails: 1 })
    expect(await shown('inboxes_remove', { id: row.id })).toEqual({ address: SUPPORT, name: SUPPORT })
    expect(await shown('labels_remove', { id: row.id, label: label.body.id })).toEqual({ name: 'Billing', inbox: SUPPORT })
    expect(await shown('notes_remove', { id: thread!.id, note: note.body.id })).toMatchObject({ text: 'Ask finance.' })
    expect(await shown('drafts_remove', { id: draft.id })).toEqual({ to: ['ada@example.com'], subject: 'Prices', text: 'Hello.' })
    expect((await confirm(await ask('threads_remove', { id: thread!.id }))).status).toBe(200)
    expect(await threads()).toHaveLength(0)
  })

  test('tells the model at once what could not be sent, and proposes nothing', async () => {
    const { arrive, threads, asks, call, drafted, seen } = await ready(kind)
    await arrive({ subject: 'Refund' })
    const [thread] = await threads()
    const empty = await drafted({ subject: 'Nobody yet', text: 'Hello.' })
    for (const [name, args, said] of [
      ['threads_reply', { id: thread!.id, email: 'in_missing', text: 'Hello.' }, 'not_found'],
      ['drafts_send', { id: empty.id }, 'draft_incomplete'],
      ['threads_remove', { id: 'thr_missing' }, 'not_found'],
    ] as const) {
      asks({ name, args })
      const answer = await call('POST', API_PATHS.DASHBOARD_ASK, { messages: [{ role: 'user', text: 'Do it.' }] })
      expect([answer.status, answer.body.proposal]).toEqual([200, null])
      expect(JSON.stringify(seen[1].prompt)).toContain(said)
    }
  })

  test('proposes one of them at a time, a question with files included', async () => {
    const { arrive, threads, asks, call, seen } = await ready(kind)
    await arrive({ subject: 'One', from: 'ada@sender.test' })
    await arrive({ subject: 'Two', from: 'grace@sender.test' })
    const [two, one] = await threads()
    asks(
      { name: 'threads_reply', args: { id: one!.id, text: 'Yes.' } },
      { name: 'threads_reply', args: { id: two!.id, text: 'Yes.' } },
    )
    const answer = await call('POST', API_PATHS.DASHBOARD_ASK, {
      messages: [{ role: 'user', text: 'Answer them all.', files: [{ name: 'people.txt', content: btoa('ada, grace') }] }],
    })
    expect(answer.status).toBe(200)
    expect(answer.body.proposal).not.toHaveProperty('batch')
    expect(answer.body.proposal.shown.to).toHaveLength(1)
    expect(JSON.stringify(seen[1].prompt)).toContain('One change at a time')
  })

  test('says that something was cut, and fits into a chat that is kept', async () => {
    const { ask, drafted, call } = await ready(kind)
    const people = (name: string) => Array.from({ length: 50 }, (_, index) => `${name}${index}.${'x'.repeat(50)}@${'y'.repeat(60)}.example.com`)
    const draft = await drafted({ to: people('a').slice(0, 25), cc: people('b').slice(0, 25), subject: '"'.repeat(500), text: '\u0001"'.repeat(90_000) })
    const proposal = await ask('drafts_send', { id: draft.id })
    expect(proposal.shown.to.at(-1)).toMatch(/^and \d+ more$/)
    expect(proposal.shown.text.endsWith('…')).toBe(true)
    expect(JSON.stringify(proposal.shown).length).toBeLessThan(DASHBOARD_CHAT_SHOWN_MAX)
    const kept = await call('POST', API_PATHS.DASHBOARD_ASK_CHATS, {
      entries: [
        { id: 'one', role: 'user', text: 'Send it.' },
        { id: 'two', role: 'assistant', text: 'Shall I?', change: { ...proposal, state: 'waiting' } },
      ],
    })
    expect([kept.status, kept.body.error?.message]).toEqual([200, undefined])
    const read = await call('GET', fillPath(API_PATHS.DASHBOARD_ASK_CHAT, { id: kept.body.id }))
    expect(read.body.entries[1].change.shown).toEqual(proposal.shown)
  })

  test('shows a key that may only send no more than sending itself would', async () => {
    const { arrive, threads, call, drafted, api } = await ready(kind)
    await arrive({ subject: 'Refund', from: 'ada@sender.test', fromName: 'Ada' })
    const [thread] = await threads()
    const draft = await drafted({ to: ['ada@example.com'], subject: 'Prices', text: 'The secret price is 12.' })
    const key = await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Sender', access: 'sending' })
    const checked = async (name: string, args: Record<string, unknown>) => {
      const answer = await call(
        'POST',
        API_PATHS.DASHBOARD_MCP,
        { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args, _meta: { 'opensend/check': true } } },
        key.body.token,
        { accept: 'application/json, text/event-stream' },
      )
      return answer.body.result
    }
    const reply = await checked('threads_reply', { id: thread!.id, text: 'Hello.' })
    expect(reply).toMatchObject({ isError: false, structuredContent: { shown: { to: ['ada@sender.test'] } } })
    expect(reply.structuredContent.shown).not.toHaveProperty('inAnswerTo')
    const sent = await checked('drafts_send', { id: draft.id })
    expect(JSON.stringify(sent)).not.toContain('secret price')
    expect((await checked('threads_forward', { id: thread!.id, to: 'x@example.com' })).isError).toBe(true)
    expect(api.state.emails).toHaveLength(0)
  })
})

test('says what a broadcast is, and for how many', async () => {
  const { ask, call } = await ready('memory')
  const broadcasts = (await call('GET', API_PATHS.DASHBOARD_BROADCASTS)).body.data
  const draft = broadcasts.find((one: any) => one.status === 'draft')
  const proposal = await ask('broadcasts_send', { id: draft.id })
  expect(proposal.shown).toMatchObject({ broadcast: draft.name, subject: draft.subject, audience: draft.audienceName })
  expect(typeof proposal.shown.subscribed).toBe('number')
})
