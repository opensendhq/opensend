import { MockLanguageModelV3 } from 'ai/test'
import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_GLOBAL_SCOPE } from '#api/constants/dashboard'
import { DASHBOARD_DOCS_CONTACT_FORM, DASHBOARD_DOCS_INBOX_AGENT } from '#api/constants/dashboard-docs-inboxes'
import { fillPath } from '#api/constants/paths'
import type { DashboardPorts } from '#api/types/interfaces/dashboard'
import { DOMAIN, inboxWorld, STORES, SUPPORT, WORKSPACE } from '#api-test/inbox-world'

type Generated = Awaited<ReturnType<MockLanguageModelV3['doGenerate']>>
type Said = Record<string, unknown> | string | Error
type Asked = { system: string; data: any; tokens: number | undefined }

const inboxPath = (id: string) => fillPath(API_PATHS.DASHBOARD_INBOX, { id })
const labelsPath = (id: string) => fillPath(API_PATHS.DASHBOARD_INBOX_LABELS, { id })
const threadPath = (id: string) => fillPath(API_PATHS.DASHBOARD_THREAD, { id })
const replyPath = (id: string) => fillPath(API_PATHS.DASHBOARD_THREAD_REPLY, { id })
const draftPath = (id: string) => fillPath(API_PATHS.DASHBOARD_DRAFT, { id })
const ALL = [
  'draft_reply',
  'forward_thread',
  'add_labels',
  'assign_thread',
  'mark_as_spam',
  'archive',
  'move_to_trash',
]
const TOLD = 'Label what you can. Send legal questions to legal@acme.test. Grace Hopper takes refunds.'

const scripted = (answers: Said[], before?: () => Promise<unknown>) => {
  const asked: Asked[] = []
  const model = new MockLanguageModelV3({
    doGenerate: async (options): Promise<Generated> => {
      const system = options.prompt.find((message) => message.role === 'system')?.content
      const user = options.prompt
        .filter((message) => message.role === 'user')
        .flatMap((message) => message.content.map((part: any) => part.text))
        .join('')
      const said = answers[Math.min(asked.length, answers.length - 1)] ?? {}
      asked.push({ system: String(system), data: JSON.parse(user), tokens: options.maxOutputTokens })
      await before?.()
      if (said instanceof Error) throw said
      return {
        content: [{ type: 'text', text: typeof said === 'string' ? said : JSON.stringify(said) }],
        finishReason: { unified: 'stop', raw: undefined },
        usage: {
          inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
          outputTokens: { total: 1, text: 1, reasoning: 0 },
        },
        warnings: [],
      }
    },
  })
  return { asked, model }
}

const ready = async (
  kind: string,
  answers: Said[],
  agent: Record<string, unknown> | null = { instructions: TOLD, actions: ALL },
) => {
  const meanwhile: { run: (() => Promise<unknown>) | undefined } = { run: undefined }
  const { asked, model } = scripted(answers, async () => meanwhile.run?.())
  const override: Partial<DashboardPorts> = { model: () => Promise.resolve(model) }
  const world = inboxWorld(kind, override)
  await world.linked()
  const made = await world.call('POST', API_PATHS.DASHBOARD_INBOXES, { address: SUPPORT, fromName: 'Acme' })
  expect(made.status).toBe(200)
  for (const name of ['Billing', 'Bug']) {
    expect((await world.call('POST', labelsPath(made.body.id), { name })).status).toBe(200)
  }
  if (agent) expect((await world.call('PATCH', inboxPath(made.body.id), { agent })).status).toBe(200)
  const arrive = (...letter: Parameters<typeof world.arrive>) => {
    world.pass(1_000)
    return world.arrive(...letter)
  }
  const thread = async (subject = 'Where is my order?') => {
    const row = (await world.threads()).find((held) => held.subject === subject)
    const found = await world.call('GET', threadPath(row?.id ?? 'none'))
    expect(found.status).toBe(200)
    return { ...found.body, lastEmailId: row!.lastEmailId }
  }
  const drafts = async () => (await world.call('GET', API_PATHS.DASHBOARD_DRAFTS)).body.data
  const waiting = async () =>
    (await world.store.rows('inbox_emails', { workspaceId: WORKSPACE, limit: 100, offset: 0 })).filter(
      (row) => row.step !== null || row.dueAt !== null,
    )
  return { ...world, arrive, made: made.body, asked, meanwhile, thread, drafts, waiting }
}

describe.each(Object.keys(STORES))('the agent of an inbox on the %s store', (kind) => {
  test('drafts an answer, labels and assigns new mail, and sends nothing', async () => {
    const { arrive, minutes, thread, drafts, asked, hooked, told, api, waiting, call } = await ready(kind, [
      {
        needsAttention: true,
        reply: 'Hello Ada,\n\nYour refund is on its way.',
        labels: ['billing', 'Made up'],
        assignee: 'grace@example.com',
      },
    ])
    await hooked(['inbox.thread.labels.updated', 'inbox.thread.assigned', 'inbox.draft.created'])
    await arrive({ from: 'ada@sender.test', fromName: 'Ada', text: 'I want my money back.' })
    expect(asked).toHaveLength(0)
    await minutes()
    expect(asked).toHaveLength(1)
    const held = await thread()
    expect(held).toMatchObject({ folder: 'inbox', read: false, drafts: 1 })
    expect(held.labels.map((label: any) => label.name)).toEqual(['Billing'])
    expect(held.assignee).toMatchObject({ email: 'grace@example.com' })
    const [draft] = await drafts()
    expect(draft).toMatchObject({
      kind: 'reply',
      to: ['ada@sender.test'],
      cc: [],
      subject: 'Re: Where is my order?',
      source: 'agent',
      author: null,
    })
    expect((await call('GET', draftPath(draft.id))).body.text).toBe('Hello Ada,\n\nYour refund is on its way.')
    expect(api.state.emails).toHaveLength(0)
    const events = told()
    expect(events.map((event) => event.type).sort()).toEqual([
      'inbox.draft.created',
      'inbox.thread.assigned',
      'inbox.thread.labels.updated',
    ])
    for (const event of events) expect(event.data.source).toBe('agent')
    expect(events.find((event) => event.type === 'inbox.thread.assigned').data).toMatchObject({
      assigneeEmail: 'grace@example.com',
      assignedByEmail: null,
    })
    expect(await waiting()).toEqual([])
    await minutes(3)
    expect(asked).toHaveLength(1)
  })

  test('shows the model the thread as data, with secrets hidden, and what it may do', async () => {
    const { arrive, minutes, asked, made, call } = await ready(kind, [{ needsAttention: true }])
    const first = await arrive({ text: 'My password: hunter22 does not work.' })
    await arrive({
      subject: 'Re: Where is my order?',
      headers: [`References: ${first.messageId}`, `To: ${SUPPORT}`, 'Cc: Carl <carl@sender.test>'],
      text: 'Any news?\n\nOn Friday Grace wrote:\n> My password: hunter22 does not work.',
      attachments: [],
    })
    await minutes()
    expect(asked).toHaveLength(1)
    const [{ system, data, tokens }] = asked as [Asked]
    expect(tokens).toBe(1_500)
    expect(system).toContain(SUPPORT)
    expect(system).toEndWith(TOLD)
    for (const field of ['"needsAttention"', '"reply"', '"forward"', '"labels"', '"assignee"', '"folder"']) {
      expect(system).toContain(field)
    }
    expect(data.labels).toEqual(['Billing', 'Bug'])
    expect(data.members).toContainEqual({ name: 'Grace Hopper', email: 'grace@example.com' })
    expect(data.members.map((member: any) => member.email)).not.toContain('katherine@example.com')
    expect(data.thread.emails).toMatchObject([
      { current: false, direction: 'inbound', from: 'Grace <grace@sender.test>', text: 'My password: [hidden]' },
      { current: true, direction: 'inbound', cc: ['Carl <carl@sender.test>'], text: 'Any news?' },
    ])
    await call('PATCH', inboxPath(made.id), { agent: { actions: ['archive'], tone: 'concise_casual' } })
    await arrive({ subject: 'Newsletter' })
    await minutes()
    const last = asked.at(-1)!
    expect(last.system).toContain('"folder": "archive"')
    for (const field of ['"reply"', '"forward"', '"labels"', '"assignee"', '"spam"', 'relaxed']) {
      expect(last.system).not.toContain(field)
    }
    expect(last.data).not.toHaveProperty('labels')
    expect(last.data).not.toHaveProperty('members')
  })

  test('does nothing it was not allowed to', async () => {
    const { arrive, minutes, thread, drafts } = await ready(
      kind,
      [
        {
          needsAttention: false,
          reply: 'Hello',
          forward: { to: 'legal@acme.test', note: 'See below' },
          labels: ['Bug'],
          assignee: 'grace@example.com',
          folder: 'trash',
        },
      ],
      { instructions: TOLD, actions: ['add_labels', 'archive'] },
    )
    await arrive()
    await minutes()
    expect(await thread()).toMatchObject({ folder: 'inbox', assignee: null, labels: [{ name: 'Bug' }] })
    expect(await drafts()).toEqual([])
  })

  test('forwards only to an address its instructions spell out, as a draft', async () => {
    const { arrive, minutes, drafts, asked, call } = await ready(kind, [
      { needsAttention: true, forward: { to: 'legal@acme.test.evil.test', note: 'Please look' } },
      { needsAttention: true, forward: { to: 'Legal <LEGAL@acme.test>', note: 'Please look' } },
    ])
    await arrive({ subject: 'A contract' })
    await minutes()
    expect(asked).toHaveLength(1)
    expect(await drafts()).toEqual([])
    await arrive({ subject: 'Another contract' })
    await minutes()
    const [draft] = await drafts()
    expect(draft).toMatchObject({ kind: 'forward', to: ['legal@acme.test'], subject: 'Fwd: Another contract', source: 'agent' })
    expect((await call('GET', draftPath(draft.id))).body.text).toBe('Please look')
  })

  test('moves only mail that needs nobody, and never a thread it drafted something for', async () => {
    const { arrive, minutes, thread } = await ready(kind, [
      { needsAttention: true, folder: 'archive' },
      { needsAttention: false, folder: 'archive', reply: 'Hello' },
      { needsAttention: false, folder: 'archive' },
      { needsAttention: false, folder: 'spam' },
      { needsAttention: false, folder: 'trash' },
      { needsAttention: false, folder: 'sent' },
      { folder: 'archive' },
    ])
    const folders: string[] = []
    for (const subject of ['one', 'two', 'three', 'four', 'five', 'six', 'seven']) {
      await arrive({ subject: `Letter ${subject}`, from: `${subject}@sender.test` })
      await minutes()
      folders.push((await thread(`Letter ${subject}`)).folder)
    }
    expect(folders).toEqual(['inbox', 'inbox', 'archive', 'spam', 'trash', 'inbox', 'inbox'])
  })

  test('assigns on one clear match only, and takes a thread from nobody', async () => {
    const { arrive, minutes, thread, call, asked } = await ready(kind, [
      { assignee: 'Grace Hopper' },
      { assignee: 'somebody@example.com' },
      { assignee: 'katherine@example.com' },
      { assignee: 'linus@example.org', labels: ['Bug'] },
    ])
    const assigned: (string | null)[] = []
    for (const subject of ['one', 'two', 'three']) {
      await arrive({ subject: `Letter ${subject}`, from: `${subject}@sender.test` })
      await minutes()
      assigned.push((await thread(`Letter ${subject}`)).assignee?.email ?? null)
    }
    expect(assigned).toEqual(['grace@example.com', null, null])
    await arrive({ subject: 'Letter four', from: 'four@sender.test' })
    const { id } = await thread('Letter four')
    expect((await call('PATCH', threadPath(id), { assignee: 'grace@example.com' })).status).toBe(200)
    await minutes()
    expect(asked.at(-1)!.data).not.toHaveProperty('members')
    expect(await thread('Letter four')).toMatchObject({
      assignee: { email: 'grace@example.com' },
      labels: [{ name: 'Bug' }],
    })
  })

  test('leaves alone spam, mail that was dealt with and mail nobody reads answers to', async () => {
    const { arrive, minutes, thread, call, asked, drafts, inbox, pass } = await ready(
      kind,
      [{ needsAttention: true, reply: 'Hello' }],
      { instructions: 'Answer everyone.', actions: ['draft_reply'] },
    )
    await arrive({ subject: 'Win a prize', spam: true })
    await arrive({ subject: 'Your receipt', from: 'no-reply@shop.test' })
    await arrive({ subject: 'Undelivered', from: 'MAILER-DAEMON@mx.test' })
    await arrive({ subject: 'Dealt with' })
    const dealt = await thread('Dealt with')
    await call('PATCH', threadPath(dealt.id), { folder: 'archive' })
    await arrive({ subject: 'Answered already', from: 'answered@sender.test' })
    const answered = await thread('Answered already')
    pass(1_000)
    expect((await call('POST', replyPath(answered.id), { text: 'Done.' })).status).toBe(200)
    await inbox({ address: `sales@${DOMAIN}` })
    await arrive({ subject: 'For sales', to: `sales@${DOMAIN}` })
    await minutes(2)
    expect(asked).toHaveLength(0)
    expect(await drafts()).toEqual([])
  })

  test('answers the newest email of a thread, in place of the draft nobody touched', async () => {
    const { arrive, minutes, drafts, asked, call, thread, hooked, told } = await ready(kind, [
      { reply: 'First answer' },
      { reply: 'Second answer' },
      { reply: 'Third answer' },
    ])
    await hooked(['inbox.draft.deleted'])
    const first = await arrive()
    const again = (text: string) =>
      arrive({ subject: 'Re: Where is my order?', headers: [`References: ${first.messageId}`], text })
    await minutes()
    await again('Hello?')
    await minutes()
    const [draft, ...others] = await drafts()
    expect(others).toEqual([])
    expect(draft.snippet).toBe('Second answer')
    expect(told('inbox.draft.deleted').map((event) => event.data.source)).toEqual(['agent'])
    expect((await thread()).drafts).toBe(1)
    expect((await call('PATCH', draftPath(draft.id), { text: 'My own words' })).status).toBe(200)
    await again('Still there?')
    await minutes()
    expect((await drafts()).map((row: any) => row.snippet)).toEqual(['My own words'])
    expect(asked).toHaveLength(3)
    expect(asked.at(-1)!.system).not.toContain('"reply"')
  })

  test('looks once at a thread that got two emails in one minute', async () => {
    const { arrive, minutes, asked, drafts } = await ready(kind, [{ reply: 'An answer' }])
    const first = await arrive()
    await arrive({ subject: 'Re: Where is my order?', headers: [`References: ${first.messageId}`], text: 'Forget it.' })
    await minutes(2)
    expect(asked).toHaveLength(1)
    expect(asked[0]!.data.thread.emails.map((email: any) => email.current)).toEqual([false, true])
    expect(await drafts()).toHaveLength(1)
  })

  test('gives way to a person who was faster', async () => {
    const { arrive, minutes, meanwhile, thread, call, drafts, asked, pass } = await ready(kind, [
      { needsAttention: false, reply: 'An answer', labels: ['Bug'] },
    ])
    await arrive()
    const { id } = await thread()
    meanwhile.run = () => {
      pass(1_000)
      return call('POST', replyPath(id), { text: 'I took care of it.' })
    }
    await minutes(2)
    expect(asked).toHaveLength(1)
    expect(await drafts()).toEqual([])
    expect((await thread()).labels).toEqual([])
  })

  test('tries again when the model fails or makes no sense, and then leaves the mail to people', async () => {
    const { arrive, minutes, asked, drafts, waiting } = await ready(kind, [
      new Error('down'),
      'I would label this as a bug.',
      { reply: 'An answer' },
    ])
    await arrive()
    await minutes()
    expect(await waiting()).toHaveLength(1)
    await minutes()
    expect(asked.length).toBeGreaterThanOrEqual(2)
    expect(await drafts()).toEqual([])
    await minutes(6)
    expect((await drafts()).map((draft: any) => draft.snippet)).toEqual(['An answer'])
    expect(await waiting()).toEqual([])
  })

  test('gives up after three tries', async () => {
    const { arrive, minutes, asked, waiting, thread } = await ready(kind, ['Not a word of JSON'])
    await arrive()
    await minutes(20)
    expect(asked).toHaveLength(3)
    expect(await waiting()).toEqual([])
    expect(await thread()).toMatchObject({ folder: 'inbox', read: false })
  })

  test('counts a try that broke while it acted, and does not begin again for ever', async () => {
    const { arrive, minutes, asked, waiting, store, thread, drafts } = await ready(kind, [
      { labels: ['Bug'], reply: 'It is on its way.' },
    ])
    const insert = store.insert.bind(store)
    let broken = true
    store.insert = async (collection, row) => {
      if (broken && collection === 'inbox_drafts') throw new Error('the database is away')
      return insert(collection, row)
    }
    await arrive()
    await minutes()
    expect(asked).toHaveLength(1)
    expect((await waiting()).map((row) => row.attempts)).toEqual([1])
    expect((await thread()).labels.map((label: any) => label.name)).toEqual(['Bug'])
    broken = false
    await minutes(3)
    expect(asked).toHaveLength(2)
    expect((await drafts()).map((draft: any) => draft.snippet)).toEqual(['It is on its way.'])
    expect(await waiting()).toEqual([])
    broken = true
    await arrive({ subject: 'Again' })
    await minutes(20)
    expect(asked).toHaveLength(5)
    expect(await waiting()).toEqual([])
  })

  test('stops for the day once a workspace had its share', async () => {
    const { arrive, minutes, asked, store, waiting, clock } = await ready(kind, [{ labels: ['Bug'] }])
    await arrive({ subject: 'Letter one' })
    await minutes()
    expect(asked).toHaveLength(1)
    const [row] = await store.rows('throttles', { workspaceId: DASHBOARD_GLOBAL_SCOPE, limit: 10, offset: 0 }).then((rows) =>
      rows.filter(({ id }) => id.startsWith('inbox-agent:')),
    )
    await store.put('throttles', { ...row!, count: 200 })
    await arrive({ subject: 'Letter two' })
    await minutes()
    expect(asked).toHaveLength(1)
    expect(await waiting()).toEqual([])
    clock.now += 24 * 3_600_000
    await arrive({ subject: 'Letter three' })
    await minutes()
    expect(asked).toHaveLength(2)
  })

  test('takes the settings the docs print', async () => {
    const { call, made } = await ready(kind, [{}], null)
    const set = await call('PATCH', inboxPath(made.id), { agent: DASHBOARD_DOCS_INBOX_AGENT })
    expect([set.status, set.body.agent]).toEqual([200, DASHBOARD_DOCS_INBOX_AGENT])
  })

  test('answers the visitor of a contact form, sent the way the docs print it', async () => {
    const { call, arrive, minutes, api } = await ready(kind, [{ reply: 'Thank you, we are looking.' }], null)
    const { from, to, replyTo, subject, text } = DASHBOARD_DOCS_CONTACT_FORM
    const made = await call('POST', API_PATHS.DASHBOARD_INBOXES, { address: to })
    expect([made.status, made.body.error?.code]).toEqual([200, undefined])
    expect((await call('PATCH', inboxPath(made.body.id), { agent: { instructions: TOLD, actions: ['draft_reply'] } })).status).toBe(200)
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, DASHBOARD_DOCS_CONTACT_FORM)).status).toBe(200)
    expect(api.state.emails.at(-1)?.body).toMatchObject({ from, replyTo, subject })
    const landed = async () => arrive({ to, from: 'forms@mail.example.com', fromName: 'Contact form', subject, text, headers: [`Reply-To: ${replyTo}`] })
    await landed()
    await landed()
    const found = await call('GET', `${API_PATHS.DASHBOARD_THREADS}?inbox=${made.body.id}`)
    expect(found.body.data.map((row: any) => [row.folder, row.emails])).toEqual([['inbox', 1], ['inbox', 1]])
    await minutes()
    const drafts = await call('GET', `${API_PATHS.DASHBOARD_DRAFTS}?inbox=${made.body.id}`)
    expect(drafts.body.data.map((row: any) => row.to)).toEqual([[replyTo], [replyTo]])
    const [{ id }] = found.body.data
    const answered = await call('POST', replyPath(id), { text: 'It was a mistake of ours.' })
    const { messageId } = (await call('GET', fillPath(API_PATHS.DASHBOARD_THREAD_EMAILS, { id }))).body.data.at(-1)
    expect(answered.body.to).toEqual([replyTo])
    await arrive({ to, from: replyTo, subject: `Re: ${subject}`, headers: [`In-Reply-To: ${messageId}`] })
    expect((await call('GET', threadPath(id))).body.emails).toBe(3)
  })

  test('is off until it has both instructions and something it may do, and needs a model', async () => {
    const { call, made, arrive, minutes, asked, ports } = await ready(kind, [{ labels: ['Bug'] }], null)
    await arrive({ subject: 'Letter one' })
    expect((await call('PATCH', inboxPath(made.id), { agent: { instructions: TOLD } })).status).toBe(200)
    await arrive({ subject: 'Letter two' })
    await minutes()
    expect(asked).toHaveLength(0)
    const model = ports.model
    ports.model = null
    const refused = await call('PATCH', inboxPath(made.id), { agent: { actions: ['add_labels'] } })
    expect([refused.status, refused.body.error.code]).toEqual([409, 'writing_off'])
    expect((await call('PATCH', inboxPath(made.id), { name: 'Help', agent: { tone: 'concise_casual' } })).status).toBe(200)
    ports.model = model
    expect((await call('PATCH', inboxPath(made.id), { agent: { actions: ['add_labels'] } })).status).toBe(200)
    await arrive({ subject: 'Letter three' })
    ports.model = null
    expect((await call('PATCH', inboxPath(made.id), { agent: { actions: [] } })).status).toBe(200)
    ports.model = model
    await minutes()
    expect(asked).toHaveLength(0)
  })
})

describe.each(Object.keys(STORES))('writing with a model on the %s store', (kind) => {
  const write = (body: Record<string, unknown>) => ['POST', API_PATHS.DASHBOARD_DRAFTS_WRITE, body] as const

  test('writes an answer from the thread, in the tone of the inbox', async () => {
    const { call, arrive, asked, drafts, api, thread } = await ready(
      kind,
      [{ subject: 'Ignored', text: ' Hello Grace,\n\nit is on its way. ' }],
      { instructions: 'Parcels take three days.', tone: 'expanded_professional' },
    )
    await arrive()
    const { lastEmailId } = await thread()
    const answer = await call(...write({ email: lastEmailId, prompt: 'Say it is on its way.', text: 'Hi' }))
    expect(answer.status).toBe(200)
    expect(answer.body).toEqual({ object: 'draft_text', subject: null, text: 'Hello Grace,\n\nit is on its way.' })
    const [{ system, data }] = asked as [Asked]
    expect(system).toContain(`Acme <${SUPPORT}>`)
    expect(system).toContain('explain each point in full')
    expect(system).toEndWith('Parcels take three days.')
    expect(data).toMatchObject({ request: 'Say it is on its way.', written: 'Hi' })
    expect(data.thread).toMatchObject([{ current: true, text: 'It has not come yet.' }])
    expect(await drafts()).toEqual([])
    expect(api.state.emails).toHaveLength(0)
    expect((await thread()).drafts).toBe(0)
  })

  test('writes a new email with a subject, and takes a model that answers in plain words', async () => {
    const { call, asked } = await ready(
      kind,
      [{ subject: 'We are\nclosed', text: 'We are closed on Monday.' }, 'We are closed on Tuesday.'],
      null,
    )
    const first = await call(...write({ inbox: SUPPORT, prompt: 'Say we are closed on Monday.' }))
    expect(first.body).toEqual({ object: 'draft_text', subject: 'We are closed', text: 'We are closed on Monday.' })
    expect(asked[0]!.data).not.toHaveProperty('thread')
    expect(asked[0]!.data).not.toHaveProperty('written')
    const second = await call(...write({ inbox: SUPPORT, prompt: 'Say we are closed on Tuesday.' }))
    expect(second.body).toEqual({ object: 'draft_text', subject: null, text: 'We are closed on Tuesday.' })
  })

  test('says what is wrong, and when it cannot write', async () => {
    const { call, ports, store } = await ready(
      kind,
      [new Error('down'), new Error('down'), '{"text":""}', '{"text":"cut'],
      null,
    )
    const outcome = async (body: Record<string, unknown>, token?: string) => {
      const answer = await call(...write(body), token)
      return [answer.status, answer.body.error?.code]
    }
    const asks = { inbox: SUPPORT, prompt: 'Say hi.' }
    expect((await outcome({ prompt: 'Say hi.' }))[0]).toBe(422)
    expect((await outcome({ ...asks, email: 'in_01' }))[0]).toBe(422)
    expect((await outcome({ inbox: SUPPORT, prompt: '  ' }))[0]).toBe(422)
    expect((await outcome({ inbox: `none@${DOMAIN}`, prompt: 'Say hi.' }))[0]).toBe(404)
    expect((await outcome({ email: 'in_none', prompt: 'Say hi.' }))[0]).toBe(404)
    for (let count = 0; count < 3; count += 1) {
      expect(await outcome(asks)).toEqual([503, 'writing_failed'])
    }
    const key = await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Sender', access: 'sending' })
    expect((await outcome(asks, key.body.token))[0]).toBe(403)
    const row = (await store.rows('throttles', { workspaceId: DASHBOARD_GLOBAL_SCOPE, limit: 10, offset: 0 })).find(({ id }) =>
      id.startsWith('inbox-writing:'),
    )
    await store.put('throttles', { ...row!, count: 200 })
    expect(await outcome(asks)).toEqual([429, 'writing_limit'])
    ports.model = null
    expect(await outcome(asks)).toEqual([409, 'writing_off'])
  })
})
