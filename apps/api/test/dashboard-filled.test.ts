import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_FILLED_MAX, DASHBOARD_NAME_MAX } from '#api/constants/dashboard'
import { DASHBOARD_AI_FILLED_MAX } from '#api/constants/dashboard-automations'
import { DASHBOARD_BROADCAST_CHARS_AT_ONCE } from '#api/constants/dashboard-broadcasts'
import {
  DASHBOARD_BATCH_TOO_LARGE,
  DASHBOARD_FILLED_SUBJECT_MAX,
  DASHBOARD_LETTER_TOO_LARGE,
  dashboardFilledTooLong,
} from '#api/constants/dashboard-emails'
import { fillPath } from '#api/constants/paths'
import { advanceAutomations } from '#api/lib/dashboard/automation-engine'
import { advanceDueBroadcasts } from '#api/lib/dashboard/broadcast-send'
import { charactersOf, letterThatFits } from '#api/lib/dashboard/letter-size'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { filledSlots, filledSubject } from '#api/lib/dashboard/slots'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardEnv,
  DashboardOutgoing,
  DashboardPorts,
  DashboardSeed,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import { MockLanguageModelV3 } from 'ai/test'

const NOW = Date.UTC(2026, 10, 27, 10, 0, 0)
const HOUR = 3_600_000
const SENDER = 'Acme <hello@mail.example.com>'
const SECRET = 'a secret that is long enough to seal with'
const ENV: DashboardEnv = { DASHBOARD_DEMO: 'on', COOKIE_DOMAIN: 'localhost' }
const TOO_LONG = dashboardFilledTooLong(DASHBOARD_FILLED_MAX)

const STORES: Record<string, (seed: () => DashboardSeed) => DashboardStore> = {
  memory: (seed) => memoryDashboardStore(seed()),
  d1: (seed) => d1DashboardStore(sqliteD1(), seed),
}

const seeded = (): DashboardSeed => {
  const { workspace, rows } = demoSeed(NOW)
  return { workspace, rows: { members: rows.members, domains: rows.domains } }
}

const world = (kind: string) => {
  const store = STORES[kind]!(seeded)
  const clock = { now: NOW }
  const mails: DashboardOutgoing['email'][] = []
  const turns: number[] = []
  const prompts: string[] = []
  const model = new MockLanguageModelV3({
    doGenerate: async ({ prompt }) => {
      prompts.push(JSON.stringify(prompt))
      return {
        content: [{ type: 'text', text: 'ok' }],
        finishReason: { unified: 'stop', raw: undefined },
        usage: {
          inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
          outputTokens: { total: 1, text: 1, reasoning: 0 },
        },
        warnings: [],
      }
    },
  })
  const taken = (letters: DashboardOutgoing[]) => {
    turns.push(letters.reduce((sum, letter) => sum + charactersOf(letter.email), 0))
    mails.push(...letters.map((letter) => letter.email))
    return letters.map((letter) => ({ accepted: true, detail: '', providerId: letter.email.id }))
  }
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    now: () => clock.now,
    apiUrl: 'https://api.opensend.test',
    sign: (value) => signedWith(SECRET, value),
    model: async () => model,
    deliver: async (letter) => taken([letter])[0]!,
    deliverMany: async (letters) => taken(letters),
  }
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => null,
    platform: () => null,
  })
  const call = async (method: string, path: string, body?: unknown) => {
    const answer = await app.fetch(
      new Request(`http://localhost${path}`, {
        method,
        headers: body === undefined ? {} : { 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      ENV,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  const template = async (html: string, text?: string): Promise<string> => {
    const made = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, {
      name: 'Letter',
      subject: 'Hello',
      html,
      ...(text ? { text } : {}),
    })
    await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: made.body.id }))
    return made.body.id
  }
  const flowRun = async (step: Record<string, unknown>, data: Record<string, unknown>) => {
    const made = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
      name: 'Flow',
      trigger: { kind: 'event', event: 'order.paid' },
      steps: [{ id: 'step', next: null, ...step }],
    })
    const { id } = made.body
    const live = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id }))
    expect(live.body.status).toBe('active')
    await call('POST', API_PATHS.DASHBOARD_EVENT_SEND, {
      name: 'order.paid',
      email: 'ada@example.net',
      data,
    })
    clock.now += HOUR
    await advanceAutomations(store, ports)
    const path = fillPath(API_PATHS.DASHBOARD_RUNS, { automationId: id })
    return (await call('GET', path)).body.data[0]
  }
  return { store, ports, clock, mails, turns, prompts, call, template, flowRun }
}

describe('variables in a letter', () => {
  const invite = 'https://app.customer.example/invite/SECRET-TOKEN'
  const website = 'https://evil.example/?got={{invite}}'

  test('a value never brings a variable of its own, not even in an address', () => {
    const html =
      '<a href="{{website}}">Site</a> <img src=\'{{website}}\'> {{website}} <a href="{{invite}}">In</a>'
    const filled = filledSlots(html, { website, invite }, true)
    expect(filled.split('SECRET-TOKEN')).toHaveLength(2)
    expect(filled).toContain(`<a href="${invite}">In</a>`)
    expect(filled.replaceAll('&#123;', '{').split(website)).toHaveLength(4)
    expect(filledSlots('{{website}}', { website, invite }, false)).toBe(website)
  })

  test('what is filled in cannot be filled in again by a second pass', () => {
    const nested = '{{{{unsubscribe_url}} {{unsub{{unsubscribe_url}}scribe_url}}'
    const once = filledSlots('<p>{{note}}</p>', { note: nested }, true)
    expect(filledSlots(once, { unsubscribe_url: 'https://leave.example' }, true)).toBe(once)
  })

  test('a name every object carries is not a value', () => {
    for (const name of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) {
      expect(filledSlots(`a {{${name}}} b`, {}, true)).toBe(`a {{${name}}} b`)
      expect(filledSlots(`a {{${name}}} b`, {}, false)).toBe(`a {{${name}}} b`)
    }
  })

  test('is refused past its limit, and not a character before', () => {
    const room = DASHBOARD_FILLED_MAX - '{{a}}'.length
    for (const markup of [true, false]) {
      expect(filledSlots('{{a}}', { a: 'x'.repeat(room) }, markup)).toHaveLength(room)
      expect(() => filledSlots('{{a}}', { a: 'x'.repeat(room + 1) }, markup)).toThrow(TOO_LONG)
      expect(() => filledSlots('{{a}}'.repeat(40_000), { a: 'x'.repeat(9_900) }, markup)).toThrow(
        TOO_LONG,
      )
    }
  })

  test('a subject stays on one line of a sane length', () => {
    const subject = filledSubject('Re: {{a}}', { a: `one\r\ntwo ${'x'.repeat(50_000)}` })
    expect(subject).toStartWith('Re: one two x')
    expect(subject).toHaveLength(DASHBOARD_FILLED_SUBJECT_MAX)
  })

  test('a letter the database could not keep is refused before it is sent', () => {
    const plain = { html: 'x'.repeat(400_000), text: 'x'.repeat(400_000) }
    expect(letterThatFits(plain)).toBe(plain)
    const heavy = '\u6587'.repeat(400_000)
    expect(() => letterThatFits({ html: heavy, text: heavy })).toThrow(DASHBOARD_LETTER_TOO_LARGE)
  })
})

describe.each(Object.keys(STORES))('long values, on the %s store', (kind) => {
  test('one email, a test and a preview are refused with the reason', async () => {
    const { call, template, mails } = world(kind)
    const id = await template('{{a}}'.repeat(300))
    const variables = { a: 'x'.repeat(2_000) }
    const answers = [
      await call('POST', API_PATHS.DASHBOARD_EMAILS, {
        from: SENDER,
        to: 'ada@example.net',
        template: { id, variables },
      }),
      await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_TEST, { id }), {
        from: SENDER,
        to: 'ada@example.net',
        variables,
      }),
      await call('POST', API_PATHS.DASHBOARD_TEMPLATE_RENDER, {
        design: { body: [{ id: 'a', kind: 'Text', text: '{{a}}'.repeat(300) }] },
        variables,
      }),
    ]
    for (const answer of answers) {
      expect(answer.status).toBe(422)
      expect(answer.body.error).toMatchObject({ code: 'validation_error', message: TOO_LONG })
    }
    expect(mails).toEqual([])
  })

  test('a batch holds so much and no more', async () => {
    const { call, mails } = world(kind)
    const email = { from: SENDER, to: 'ada@example.net', subject: 'Hi', html: 'x'.repeat(199_000) }
    const emails = Array.from({ length: 52 }, () => email)
    const strict = await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, { emails })
    expect(strict.status).toBe(422)
    expect(strict.body.error.message).toBe(`Email 50: ${DASHBOARD_BATCH_TOO_LARGE}`)
    expect(mails).toHaveLength(0)
    const small = { ...email, html: '<p>Small</p>' }
    const loose = await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, {
      emails: [...emails, small],
      validation: 'permissive',
    })
    expect(loose.body).toMatchObject({ sent: 51, failed: 2 })
    expect(mails).toHaveLength(51)
  })

  test('the link of a topic goes to the template and never into a value', async () => {
    const { call, template, mails } = world(kind)
    const slot = '{{unsubscribe_url}}'
    const id = await template(
      `<p>{{note}}</p><a href="{{site}}">Site</a><a href="${slot}">Leave</a>`,
      `{{note}} {{site}} Leave: ${slot}`,
    )
    const topic = await call('POST', API_PATHS.DASHBOARD_TOPICS, { name: 'News' })
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'ada@example.net' })
    const answer = await call('POST', API_PATHS.DASHBOARD_EMAILS, {
      from: SENDER,
      to: 'ada@example.net',
      topicId: topic.body.id,
      template: { id, variables: { note: `see ${slot}`, site: `https://evil.example/?u=${slot}` } },
    })
    expect(answer.status).toBe(200)
    const [mail] = mails
    const link = /href="(https:\/\/api\.opensend\.test[^"]+)"/.exec(mail!.html!)![1]!
    expect(mail!.html!.split(link)).toHaveLength(2)
    expect(mail!.text!.split(link)).toHaveLength(2)
    expect(mail!.text).toEndWith(`Leave: ${link}`)
  })

  test('a broadcast leaves out a reader whose letter is too long, and ends', async () => {
    const { store, ports, clock, call, mails } = world(kind)
    await call('POST', API_PATHS.DASHBOARD_CONTACT_PROPERTIES, { key: 'bio', type: 'string' })
    const audience = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'All' })).body
    for (const [email, bio] of [
      ['ada@example.net', '"'.repeat(500)],
      ['grace@example.net', 'short'],
    ]) {
      const audienceIds = [audience.id]
      await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email, audienceIds, properties: { bio } })
    }
    const made = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, {
      name: 'News',
      subject: 'News',
      from: SENDER,
      audienceId: audience.id,
      html: `${'{{bio}}'.repeat(200)} {{constructor}}`,
    })
    const path = fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: made.body.id })
    const sent = await call('POST', path, {})
    clock.now += HOUR
    await advanceDueBroadcasts(store, ports)
    const read = await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: made.body.id }))
    expect(sent.status).toBe(200)
    expect(read.body).toMatchObject({ status: 'sent', recipients: 1, failed: 1 })
    expect(mails.map((mail) => mail.to[0])).toEqual(['grace@example.net'])
    expect(mails[0]!.html).toContain('{{constructor}}')
  })

  test('a broadcast weighs its letters filled in, and reaches everybody once', async () => {
    const { store, ports, clock, call, mails, turns } = world(kind)
    await call('POST', API_PATHS.DASHBOARD_CONTACT_PROPERTIES, { key: 'bio', type: 'string' })
    const audience = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'All' })).body
    const people = Array.from({ length: 60 }, (_, index) => `r${index}@example.net`)
    for (const email of people) {
      await call('POST', API_PATHS.DASHBOARD_CONTACTS, {
        email,
        audienceIds: [audience.id],
        properties: { bio: 'x'.repeat(500) },
      })
    }
    const made = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, {
      name: 'News',
      subject: 'News',
      from: SENDER,
      audienceId: audience.id,
      html: '{{bio}}'.repeat(700),
    })
    const path = fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: made.body.id })
    await call('POST', path, { scheduledAt: new Date(NOW + HOUR).toISOString() })
    clock.now += HOUR + 1
    await advanceDueBroadcasts(store, ports)
    const read = await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: made.body.id }))
    expect(read.body).toMatchObject({ status: 'sent', recipients: 60, failed: 0 })
    expect(mails.map((mail) => mail.to[0]).toSorted()).toEqual(people.toSorted())
    expect(turns.length).toBeGreaterThan(3)
    expect(Math.max(...turns)).toBeLessThan(DASHBOARD_BROADCAST_CHARS_AT_ONCE + 400_000)
  })

  test('a step that would send too long a letter fails once, with the reason', async () => {
    const { flowRun, mails } = world(kind)
    const step = { kind: 'send_email', from: SENDER, subject: 'Hi', html: '{{a}}'.repeat(4_000) }
    const run = await flowRun(step, { a: 'x'.repeat(9_900) })
    expect(run).toMatchObject({ status: 'failed', reason: 'step_failed', detail: TOO_LONG })
    expect(mails).toEqual([])
  })

  test('a model is asked no question of a book', async () => {
    const { flowRun, prompts } = world(kind)
    const step = { kind: 'ask_ai', prompt: '{{a}}'.repeat(400), save: 'answer' }
    const run = await flowRun(step, { a: 'x'.repeat(9_900) })
    const detail = dashboardFilledTooLong(DASHBOARD_AI_FILLED_MAX)
    expect(run).toMatchObject({ status: 'failed', detail })
    expect(prompts).toEqual([])
  })

  test('a contact keeps names and properties within their limits', async () => {
    const { store, call, flowRun } = world(kind)
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'ada@example.net' })
    const step = { kind: 'update_contact', firstName: '{{a}}', lastName: ' {{b}} ' }
    const done = await flowRun(step, { a: 'x'.repeat(5_000), b: 'Lovelace' })
    expect(done.status).toBe('completed')
    const [row] = await store.findMany('contacts', 'email', 'ada@example.net')
    expect(row).toMatchObject({ firstName: 'x'.repeat(DASHBOARD_NAME_MAX), lastName: 'Lovelace' })
  })

  test('a property that would grow past its limit is cut to it, and an event fails the step', async () => {
    const properties = world(kind)
    await properties.call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'ada@example.net' })
    const long = { kind: 'update_contact', properties: { bio: '{{a}}', city: 'Oslo' } }
    const run = await properties.flowRun(long, { a: 'x'.repeat(5_000) })
    expect(run).toMatchObject({ status: 'completed' })
    const whole = await properties.call('GET', fillPath(API_PATHS.DASHBOARD_RUN, { automationId: run.automationId, id: run.id }))
    expect(whole.body.steps[0]).toMatchObject({
      outcome: 'done',
      detail: 'Cut to the 500 characters a property takes: bio.',
    })
    const [kept] = (await properties.store.list('contacts', { workspaceId: 'ws_demo', filters: { email: 'ada@example.net' }, limit: 1, offset: 0 })).rows
    expect(kept?.properties).toEqual({ bio: 'x'.repeat(500), city: 'Oslo' })
    const step = { kind: 'send_event', event: 'order.seen', data: { a: '{{a}}{{a}}' } }
    const events = world(kind)
    expect(await events.flowRun(step, { a: 'x'.repeat(9_900) })).toMatchObject({
      status: 'failed',
      detail: 'The data of an event takes at most 10 KB.',
    })
  })
})
