import { beforeEach, describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { MockLanguageModelV3 } from 'ai/test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_GLOBAL_SCOPE } from '#api/constants/dashboard'
import { DASHBOARD_AI_THROTTLE_KIND } from '#api/constants/dashboard-automations'
import {
  DASHBOARD_DOCS_AI_STEPS,
  DASHBOARD_DOCS_CAP_SETTINGS,
  DASHBOARD_DOCS_LOOP_STEPS,
  DASHBOARD_DOCS_SHARES_STEPS,
} from '#api/constants/dashboard-docs-automations'
import {
  DASHBOARD_FREE_AI_STEPS_PER_DAY,
  DASHBOARD_MOST_AI_STEPS_PER_DAY,
} from '#api/constants/dashboard-plans'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { DASHBOARD_SANDBOX_DOMAIN } from '#api/constants/dashboard-sandbox'
import { fillPath } from '#api/constants/paths'
import { choiceOf, plainAnswer } from '#api/lib/dashboard/automation-ai'
import { advanceAutomations } from '#api/lib/dashboard/automation-engine'
import { handOverHeldEmails } from '#api/lib/dashboard/email-holds'
import { emailMoved } from '#api/lib/dashboard/email-move'
import { dashboardPlatform } from '#api/lib/dashboard/platform'
import { dashboardHash, dashboardPorts, platformPortsOf } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { settleBillingChange } from '#api/lib/dashboard/workspace-orders'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { fakePlatform } from '#api/testing/fake-platform'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardEnv,
  DashboardPorts,
  DashboardSeed,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardPlanId } from '#api/types/types/dashboard-sets'

const ORIGIN = 'http://localhost'
const OWNER = 'nm_live_owner'
const WORKSPACE = 'ws_demo'
const NOW = Date.UTC(2026, 10, 27, 10, 0, 0)
const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const SENDER = 'Acme <hello@mail.example.com>'
const ENV: DashboardEnv = {
  DASHBOARD_DEMO: 'on',
  COOKIE_DOMAIN: 'localhost',
  NEXTMAIL_API_KEY: OWNER,
  NEXTMAIL_API_URL: 'https://platform.test',
  API_URL: 'https://api.opensend.test',
  AUTH_SECRET: 'a secret that is long enough to seal with',
}

type Generated = Awaited<ReturnType<MockLanguageModelV3['doGenerate']>>

type Said = { text?: string; fail?: boolean }

type Script = Said[] | ((prompt: string) => Said)

const bare = (): DashboardSeed => {
  const seed = demoSeed(NOW)
  return {
    workspace: seed.workspace,
    rows: {
      members: seed.rows.members,
      domains: seed.rows.domains,
      audiences: seed.rows.audiences,
      templates: seed.rows.templates,
    },
  }
}

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(bare()),
  d1: () => d1DashboardStore(sqliteD1(), bare),
}

let makeStore = STORES.memory!

const promptOf = (options: any): string =>
  options.prompt
    .filter((message: any) => message.role === 'user')
    .flatMap((message: any) => message.content.map((part: any) => part.text))
    .join('')

const systemOf = (options: any): string =>
  options.prompt.find((message: any) => message.role === 'system')?.content ?? ''

const scripted = (answers: Script) => {
  const asked: any[] = []
  const model = new MockLanguageModelV3({
    doGenerate: async (options): Promise<Generated> => {
      const said =
        typeof answers === 'function'
          ? answers(promptOf(options))
          : (answers[Math.min(asked.length, answers.length - 1)] ?? {})
      asked.push(options)
      if (said.fail) throw new Error('the model is down')
      return {
        content: said.text === undefined ? [] : [{ type: 'text', text: said.text }],
        finishReason: { unified: 'stop', raw: undefined },
        usage: {
          inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
          outputTokens: { total: 1, text: 1, reasoning: 0 },
        },
        warnings: [],
      }
    },
  })
  return { model, asked }
}

const world = (answers: Script | null = null) => {
  const store = makeStore()
  const api = fakePlatform(OWNER, Date.now)
  const clock = { now: NOW }
  const script = answers ? scripted(answers) : null
  const posts: { url: string; body: any; headers: Record<string, string> }[] = []
  const chosen: string[] = []
  const base: DashboardPorts = {
    ...dashboardPorts(),
    now: () => clock.now,
    post: async (url, body, headers) => {
      posts.push({ url, body: JSON.parse(body), headers })
      return { status: 200 }
    },
  }
  const platform = dashboardPlatform(ENV, store, base, { fetcher: api.fetcher, maxRetries: 0 })
  const ports: DashboardPorts = {
    ...base,
    ...platformPortsOf(platform, ENV),
    apiUrl: ENV.API_URL ?? null,
    sign: (value) => signedWith(ENV.AUTH_SECRET ?? '', value),
    model: script
      ? async (choice) => {
          chosen.push(choice ?? 'none')
          return script.model
        }
      : null,
  }
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => null,
    platform: () => platform,
  })
  const call = async (method: string, path: string, body?: unknown) => {
    const answer = await app.fetch(
      new Request(`${ORIGIN}${path}`, {
        method,
        headers: body === undefined ? {} : { 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      ENV,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  const tick = () => advanceAutomations(store, ports)
  const later = async (ms: number) => {
    clock.now += ms
    return tick()
  }
  const sent = () => api.state.emails.map((mail) => mail.body as any)
  const keys = () => api.state.emails.map((mail) => mail.idempotencyKey)
  const event = (name: string, email: string, data?: Record<string, unknown>) =>
    call('POST', API_PATHS.DASHBOARD_EVENT_SEND, { name, email, data })
  const made = async (body: Record<string, unknown>) => {
    const answer = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, body)
    expect(answer.status).toBe(200)
    return answer.body
  }
  const publish = (id: string) => call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id }))
  const built = async (body: Record<string, unknown>) => {
    const draft = await made(body)
    const published = await publish(draft.id)
    expect(published.body.error?.message).toBeUndefined()
    expect(published.body.status).toBe('active')
    return draft.id as string
  }
  const got = async (id: string) =>
    (await call('GET', fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id }))).body
  const update = (id: string, body: Record<string, unknown>) =>
    call('PATCH', fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id }), body)
  const runs = async (automationId: string) =>
    (await call('GET', fillPath(API_PATHS.DASHBOARD_RUNS, { automationId }))).body.data as any[]
  const run = async (automationId: string, id: string) =>
    (await call('GET', fillPath(API_PATHS.DASHBOARD_RUN, { automationId, id }))).body
  const contact = async (email: string, properties: Record<string, unknown> = {}) =>
    (await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email, properties })).body
  return {
    store,
    api,
    ports,
    clock,
    posts,
    chosen,
    script,
    call,
    tick,
    later,
    sent,
    keys,
    event,
    made,
    publish,
    built,
    got,
    update,
    runs,
    run,
    contact,
  }
}

const mail = (id: string, subject: string, next?: string | null, extra: Record<string, unknown> = {}) => ({
  id,
  kind: 'send_email',
  from: SENDER,
  subject,
  html: `<p>${subject}</p>`,
  ...(next === undefined ? {} : { next }),
  ...extra,
})

const on = (event: string) => ({ kind: 'event', event })

const problemsOf = (body: any): string[] =>
  body.problems.map((problem: any) => `${problem.step ?? '-'}:${problem.field}:${problem.code}`)

const messagesOf = (body: any): string[] => body.problems.map((problem: any) => problem.message)

describe('choosing among the answers of a model', () => {
  test('takes the choice the answer names, as it is written in the step', () => {
    expect(choiceOf('Billing.', ['billing', 'support'])).toBe('billing')
    expect(choiceOf('**SUPPORT**', ['billing', 'support'])).toBe('support')
    expect(choiceOf('It is a feature request', ['bug', 'feature request'])).toBe('feature request')
    expect(choiceOf('sales lead', ['sales', 'sales lead'])).toBe('sales lead')
    expect(choiceOf('this is a sales lead', ['sales', 'sales lead'])).toBe('sales lead')
  })

  test('takes none when the answer names none, or more than one', () => {
    expect(choiceOf('none', ['billing', 'support'])).toBeNull()
    expect(choiceOf('billing or support', ['billing', 'support'])).toBeNull()
    expect(choiceOf('unsupported', ['support'])).toBeNull()
    expect(choiceOf('', ['billing'])).toBeNull()
  })

  test('drops the quotes around an answer and keeps it within its length', () => {
    expect(plainAnswer('  "Hello there."  ')).toBe('Hello there.')
    expect(plainAnswer('“Done”')).toBe('Done')
    expect(plainAnswer('x'.repeat(5000))).toHaveLength(2000)
  })
})

describe.each(Object.keys(STORES))('the features of automations on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('the flows and the rules the docs show are valid', async () => {
    const { made } = world([{ text: 'billing' }])
    for (const steps of [DASHBOARD_DOCS_SHARES_STEPS, DASHBOARD_DOCS_LOOP_STEPS, DASHBOARD_DOCS_AI_STEPS]) {
      const draft = await made({ name: 'Docs', trigger: on('x'), settings: DASHBOARD_DOCS_CAP_SETTINGS, steps })
      expect(draft.problems).toEqual([])
    }
  })

  test('a split into shares sends each person down one share, always the same one', async () => {
    const { built, event, sent, got, runs, run } = world()
    const id = await built({
      name: 'Three ways',
      trigger: on('user.signed_up'),
      steps: [
        {
          id: 'test',
          kind: 'split',
          shares: [
            { name: 'A', percent: 34, to: 'a' },
            { name: 'B', percent: 33, to: 'b' },
            { name: 'C', percent: 33, to: 'c' },
          ],
        },
        mail('a', 'Version A', null),
        mail('b', 'Version B', null),
        mail('c', 'Version C', null),
      ],
    })
    const view = await got(id)
    expect(view.steps[0]).toEqual({
      id: 'test',
      kind: 'split',
      shares: [
        { name: 'A', percent: 34, to: 'a' },
        { name: 'B', percent: 33, to: 'b' },
        { name: 'C', percent: 33, to: 'c' },
      ],
    })
    expect(view.problems).toEqual([])
    for (let index = 0; index < 60; index += 1) await event('user.signed_up', `p${index}@example.com`)
    const subjects = new Set(sent().map((mail) => mail.subject))
    expect(subjects).toEqual(new Set(['Version A', 'Version B', 'Version C']))
    const [first] = await runs(id)
    const detail = (await run(id, first.id)).steps[0]
    expect(detail).toMatchObject({ id: 'test', outcome: 'yes' })
    expect(detail.detail).toMatch(/^Took the share [ABC]\.$/)
    const counts = (await got(id)).stepStats.find((step: any) => step.id === 'test')
    expect(counts).toMatchObject({ entered: 60, done: 60, yes: 60 })
  })

  test('says what is wrong with the shares of a split', async () => {
    const { made } = world()
    const draft = await made({
      name: 'Bad shares',
      trigger: on('x'),
      steps: [
        { id: 'few', kind: 'split', shares: [{ name: 'A', percent: 99 }], next: 'sum' },
        {
          id: 'sum',
          kind: 'split',
          shares: [
            { name: 'A', percent: 50 },
            { name: 'a', percent: 40 },
            { name: '', percent: 5 },
          ],
        },
        { id: 'both', kind: 'split', percent: 50, shares: [{ name: 'A', percent: 50 }, { name: 'B', percent: 50 }] },
        { id: 'none', kind: 'split' },
      ],
    })
    expect(problemsOf(draft)).toEqual(
      expect.arrayContaining([
        'few:shares:invalid',
        'sum:shares.1.name:invalid',
        'sum:shares.2.name:missing',
        'sum:shares:invalid',
        'both:percent:invalid',
        'none:percent:missing',
      ]),
    )
    expect(messagesOf(draft)).toEqual(
      expect.arrayContaining([
        'A split into shares needs at least two of them.',
        'The shares of a split have to add up to 100.',
        'Two shares of one split cannot have the same name.',
        'A split takes a percent or shares, not both.',
      ]),
    )
  })

  test('a loop sends the run back a set number of times, with a new email each time, then goes on', async () => {
    const { built, event, later, sent, keys, runs, run, got } = world()
    const id = await built({
      name: 'Nudge',
      trigger: on('trial.started'),
      steps: [
        mail('remind', 'Have you tried it, {{first_name}}?'),
        { id: 'pause', kind: 'delay', amount: 1, unit: 'days' },
        { id: 'again', kind: 'loop', back: 'remind', times: 2, next: 'done' },
        mail('done', 'That was the last nudge', null),
      ],
    })
    const view = await got(id)
    expect(view.problems).toEqual([])
    expect(view.steps.find((step: any) => step.id === 'again')).toEqual({
      id: 'again',
      kind: 'loop',
      back: 'remind',
      times: 2,
      next: 'done',
    })
    await event('trial.started', 'ada@example.com', { first_name: 'Ada' })
    expect(sent().map((mail) => mail.subject)).toEqual(['Have you tried it, Ada?'])
    await later(DAY + MINUTE)
    await later(DAY + MINUTE)
    await later(DAY + MINUTE)
    expect(sent().map((mail) => mail.subject)).toEqual([
      'Have you tried it, Ada?',
      'Have you tried it, Ada?',
      'Have you tried it, Ada?',
      'That was the last nudge',
    ])
    expect(new Set(keys()).size).toBe(4)
    const [done] = await runs(id)
    expect(done.status).toBe('completed')
    const outcomes = (await run(id, done.id)).steps
      .filter((step: any) => step.id === 'again')
      .map((step: any) => `${step.outcome}:${step.detail}`)
    expect(outcomes).toEqual([
      'yes:Went back, pass 1 of 2.',
      'yes:Went back, pass 2 of 2.',
      'no:Went on after going back 2 times.',
    ])
    const counts = Object.fromEntries((await got(id)).stepStats.map((step: any) => [step.id, step]))
    expect(counts.remind).toMatchObject({ entered: 3, sent: 3 })
    expect(counts.again).toMatchObject({ entered: 3, yes: 2, no: 1 })
    expect(counts.done).toMatchObject({ entered: 1, sent: 1 })
  })

  test('a loop counts again from the start each time the run comes back to it', async () => {
    const { built, event, later, sent } = world()
    await built({
      name: 'Nested',
      trigger: on('go'),
      steps: [
        mail('week', 'Week'),
        mail('day', 'Day'),
        { id: 'rest', kind: 'delay', amount: 1, unit: 'days' },
        { id: 'days', kind: 'loop', back: 'day', times: 1, next: 'pause' },
        { id: 'pause', kind: 'delay', amount: 1, unit: 'days' },
        { id: 'weeks', kind: 'loop', back: 'week', times: 1, next: null },
      ],
    })
    await event('go', 'ada@example.com')
    for (let day = 0; day < 8; day += 1) await later(DAY + MINUTE)
    expect(sent().map((mail) => mail.subject)).toEqual(['Week', 'Day', 'Day', 'Week', 'Day', 'Day'])
  })

  test('a webhook step in a loop tells the endpoint on every pass', async () => {
    const { built, event, later, posts, call } = world()
    const hook = await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, {
      url: 'https://example.com/hooks',
      events: ['automation.step'],
    })
    await built({
      name: 'Ping',
      trigger: on('go'),
      steps: [
        { id: 'ping', kind: 'webhook', webhookId: hook.body.id },
        { id: 'pause', kind: 'delay', amount: 1, unit: 'hours' },
        { id: 'again', kind: 'loop', back: 'ping', times: 2, next: null },
      ],
    })
    await event('go', 'ada@example.com')
    await later(HOUR + MINUTE)
    await later(HOUR + MINUTE)
    const steps = posts.filter((post) => post.body.type === 'automation.step')
    expect(steps).toHaveLength(3)
    expect(new Set(steps.map((post) => post.body.id)).size).toBe(3)
  })

  test('refuses a loop that could send a burst, or that has nowhere to go back to', async () => {
    const { made } = world()
    const draft = await made({
      name: 'Loops',
      trigger: on('x'),
      steps: [
        mail('a', 'A', 'b'),
        { id: 'b', kind: 'loop', back: 'a', times: 3, next: 'c' },
        { id: 'c', kind: 'loop', back: 'd', times: 2, next: 'd' },
        mail('d', 'D', 'e'),
        { id: 'e', kind: 'loop', back: 'nowhere', next: 'f' },
        { id: 'f', kind: 'loop', times: 2, next: 'g' },
        mail('g', 'G', 'h'),
        { id: 'h', kind: 'wait_until', date: '{{at}}', next: 'i' },
        { id: 'i', kind: 'loop', back: 'g', times: 2, next: null },
      ],
    })
    expect(problemsOf(draft)).toEqual(
      expect.arrayContaining([
        'b:back:invalid',
        'c:back:invalid',
        'e:back:unknown_step',
        'e:times:missing',
        'f:back:missing',
        'i:back:invalid',
      ]),
    )
    expect(messagesOf(draft)).toEqual(
      expect.arrayContaining([
        'A loop needs a wait on every way round, such as a delay, so it never sends a burst.',
        'The step d does not lead to this loop, so the loop cannot go back to it.',
      ]),
    )
    expect(problemsOf(draft).some((problem) => problem.endsWith(':loop'))).toBe(false)
    const cycle = await made({
      name: 'Cycle',
      trigger: on('x'),
      steps: [mail('a', 'A', 'b'), { id: 'b', kind: 'delay', amount: 1, unit: 'days', next: 'a' }],
    })
    expect(messagesOf(cycle)).toContain('The step a leads back to itself. Go back with a loop step.')
  })

  test('a test run goes round a loop once', async () => {
    const { made, call, sent } = world()
    const draft = await made({
      name: 'Tested loop',
      trigger: on('x'),
      steps: [
        mail('remind', 'Reminder'),
        { id: 'pause', kind: 'delay', amount: 1, unit: 'days' },
        { id: 'again', kind: 'loop', back: 'remind', times: 5, next: null },
      ],
    })
    const tested = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_TEST, { id: draft.id }), {
      email: 'me@example.com',
    })
    expect(tested.body.status).toBe('completed')
    expect(tested.body.steps.map((step: any) => `${step.id}:${step.outcome}`)).toEqual([
      'remind:sent',
      'pause:skipped',
      'again:no',
    ])
    expect(tested.body.steps[2].detail).toBe('A test goes round a loop once.')
    expect(sent().map((mail) => mail.subject)).toEqual(['[Test] Reminder'])
  })

  test('an AI step writes a value that later steps use, and asks the model with the slots filled', async () => {
    const { built, event, tick, sent, runs, run, script } = world([{ text: '"Welcome aboard, <b>Ada</b>!"' }])
    const id = await built({
      name: 'Personal',
      trigger: on('order.paid'),
      steps: [
        {
          id: 'write',
          kind: 'ask_ai',
          prompt: 'Write one line for {{first_name}}, who bought {{product}}.',
          save: 'opening',
        },
        mail('thanks', '{{opening}}', null, { html: '<p>{{opening}}</p>' }),
      ],
    })
    await event('order.paid', 'ada@example.com', { first_name: 'Ada', product: 'a kettle' })
    expect(sent()).toHaveLength(0)
    const [waiting] = await runs(id)
    expect(waiting).toMatchObject({ status: 'waiting', stepId: 'write' })
    expect((await run(id, waiting.id)).steps.at(-1).detail).toBe('Waiting for its turn to ask the model.')
    expect((await tick()).advanced).toBe(1)
    expect(script!.asked).toHaveLength(1)
    expect(promptOf(script!.asked[0])).toBe('Write one line for Ada, who bought a kettle.')
    expect(systemOf(script!.asked[0])).toContain('one step of an email automation')
    expect(sent()).toHaveLength(1)
    expect(sent()[0]).toMatchObject({
      subject: 'Welcome aboard, <b>Ada</b>!',
      html: '<p>Welcome aboard, &lt;b&gt;Ada&lt;/b&gt;!</p>',
    })
    const [done] = await runs(id)
    const detail = await run(id, done.id)
    expect(detail.status).toBe('completed')
    expect(detail.data.opening).toBe('Welcome aboard, <b>Ada</b>!')
    expect(detail.steps[0]).toMatchObject({ id: 'write', outcome: 'done', detail: 'Saved the answer as opening.' })
  })

  test('an AI step with choices saves the choice, and a branch follows it', async () => {
    const { built, event, tick, sent, script } = world((prompt) =>
      prompt.includes('charged') ? { text: 'Billing.' } : { text: 'I am not sure' },
    )
    await built({
      name: 'Route replies',
      trigger: on('ticket.opened'),
      steps: [
        {
          id: 'sort',
          kind: 'ask_ai',
          prompt: 'Which team should answer this message: {{message}}',
          save: 'team',
          choices: ['billing', 'support'],
        },
        {
          id: 'route',
          kind: 'branch',
          branches: [
            { name: 'Billing', conditions: [{ kind: 'data', field: 'team', operator: 'equals', value: 'billing' }], to: 'billing' },
            { name: 'Support', conditions: [{ kind: 'data', field: 'team', operator: 'equals', value: 'support' }], to: 'support' },
          ],
          no: 'unsure',
        },
        mail('billing', 'Billing will answer', null),
        mail('support', 'Support will answer', null),
        mail('unsure', 'We will find the right person', null),
      ],
    })
    await event('ticket.opened', 'ada@example.com', { message: 'I was charged twice' })
    await event('ticket.opened', 'linus@example.com', { message: 'Hello?' })
    await tick()
    expect(systemOf(script!.asked[0])).toContain('Answer with exactly one of these choices, written as it is here: billing, support.')
    expect(sent().map((mail) => `${mail.to[0]}:${mail.subject}`).sort()).toEqual([
      'ada@example.com:Billing will answer',
      'linus@example.com:We will find the right person',
    ])
  })

  test('says what an AI step lacks, and refuses to publish while no model is connected', async () => {
    const { made, publish } = world()
    const draft = await made({
      name: 'Asking',
      trigger: on('x'),
      steps: [
        { id: 'empty', kind: 'ask_ai', next: 'named' },
        { id: 'named', kind: 'ask_ai', prompt: 'Hi', save: 'email', next: 'one' },
        { id: 'one', kind: 'ask_ai', prompt: 'Hi', save: 'pick', choices: ['only'], next: 'twice' },
        { id: 'twice', kind: 'ask_ai', prompt: 'Hi', save: 'pick', choices: ['yes', 'Yes'], next: null },
      ],
    })
    expect(problemsOf(draft)).toEqual(
      expect.arrayContaining([
        'empty:prompt:missing',
        'empty:save:missing',
        'named:save:invalid',
        'one:choices:invalid',
        'twice:choices.1:invalid',
      ]),
    )
    const fine = await made({
      name: 'Fine',
      trigger: on('x'),
      steps: [{ id: 'ask', kind: 'ask_ai', prompt: 'Hi', save: 'answer' }],
    })
    expect(fine.problems).toEqual([])
    const refused = await publish(fine.id)
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toContain(
      'Step ask: No model is connected, so the AI step cannot run.',
    )
  })

  test('an AI step pauses the automation when the model goes away, and tries again when it fails', async () => {
    const connected = world([{ fail: true }])
    const id = await connected.built({
      name: 'Flaky',
      trigger: on('go'),
      steps: [{ id: 'ask', kind: 'ask_ai', prompt: 'Say hi', save: 'hi' }, mail('hi', '{{hi}}', null)],
    })
    await connected.event('go', 'ada@example.com')
    await connected.tick()
    const [retrying] = await connected.runs(id)
    expect(retrying.status).toBe('waiting')
    await connected.later(5 * MINUTE + 1)
    await connected.later(15 * MINUTE + 1)
    await connected.later(HOUR + 1)
    const [failed] = await connected.runs(id)
    expect(failed).toMatchObject({ status: 'failed', reason: 'step_failed', detail: 'The model could not be reached.' })
    expect(connected.script!.asked).toHaveLength(4)
    expect((await connected.run(id, failed.id)).steps).toMatchObject([{ outcome: 'failed', detail: failed.detail }])

    connected.ports.model = null
    await connected.event('go', 'linus@example.com')
    await connected.tick()
    const paused = await connected.got(id)
    expect(paused).toMatchObject({ status: 'paused', pausedReason: 'model' })
    expect(paused.pausedDetail).toBe('No model is connected, so the AI step cannot run.')
  })

  test('an AI step fails a run whose prompt names a value it does not have', async () => {
    const { built, event, tick, runs, script } = world([{ text: 'Hi' }])
    const id = await built({
      name: 'Missing',
      trigger: on('go'),
      steps: [{ id: 'ask', kind: 'ask_ai', prompt: 'Greet {{nickname}}', save: 'hi' }],
    })
    await event('go', 'ada@example.com')
    await tick()
    const [failed] = await runs(id)
    expect(failed).toMatchObject({ status: 'failed', reason: 'missing_variable' })
    expect(script!.asked).toHaveLength(0)
  })

  const busy = async (planId: string, asked: number, answers: Script = [{ text: 'Hi' }]) => {
    const made = world(answers)
    const { store, clock, built } = made
    const at = { at: clock.now, set: { 'plan.id': planId, 'usage.transactional': 0, 'usage.marketing': 0 } }
    expect(await store.amend('workspaces', WORKSPACE, WORKSPACE, at)).not.toBeNull()
    const id = await built({
      name: 'Busy',
      trigger: on('go'),
      steps: [{ id: 'ask', kind: 'ask_ai', prompt: 'Say hi', save: 'hi' }, mail('hi', '{{hi}}', null)],
    })
    const window = Math.floor(clock.now / DAY)
    const who = await dashboardHash(`${DASHBOARD_AI_THROTTLE_KIND}:${WORKSPACE}`)
    await store.put('throttles', {
      id: `${DASHBOARD_AI_THROTTLE_KIND}:${who}:${window}`,
      workspaceId: DASHBOARD_GLOBAL_SCOPE,
      createdAt: clock.now,
      updatedAt: clock.now,
      count: asked,
    })
    const midnight = (window + 1) * DAY
    const settles = (plan: DashboardPlanId) =>
      settleBillingChange(store, made.ports, {
        workspaceId: WORKSPACE,
        planId: plan,
        interval: 'month',
        active: true,
        renewsAt: clock.now + 30 * DAY,
      })
    return { ...made, id, midnight, settles }
  }

  test('an AI step waits for the next day once the workspace has asked the model the most a day allows', async () => {
    const { id, midnight, event, tick, runs, run, clock, later, sent, script } = await busy('pro', DASHBOARD_MOST_AI_STEPS_PER_DAY)
    await event('go', 'ada@example.com')
    await tick()
    const [waiting] = await runs(id)
    expect(waiting.status).toBe('waiting')
    expect(waiting.wakeAt).toBe(new Date(midnight).toISOString())
    expect((await run(id, waiting.id)).steps.at(-1).detail).toBe(
      `This workspace is past the 500 AI steps a day its plan allows. It goes on ${new Date(midnight).toISOString()}.`,
    )
    expect(script!.asked).toHaveLength(0)
    await later(midnight - clock.now + MINUTE)
    expect(script!.asked).toHaveLength(1)
    expect(sent().map((mail) => mail.subject)).toEqual(['Hi'])
  })

  test('the free plan has fewer AI steps a day, and the last of them still runs', async () => {
    expect([DASHBOARD_FREE_AI_STEPS_PER_DAY, DASHBOARD_MOST_AI_STEPS_PER_DAY]).toEqual([20, 500])
    const { id, midnight, event, tick, runs, run, call, sent, script } = await busy('free', DASHBOARD_FREE_AI_STEPS_PER_DAY - 1)
    await event('go', 'ada@example.com')
    await tick()
    expect(sent().map((mail) => mail.to)).toEqual([['ada@example.com']])
    await event('go', 'grace@example.com')
    await tick()
    const waiting = (await runs(id)).find((each) => each.email === 'grace@example.com')
    expect([waiting.status, waiting.wakeAt]).toEqual(['waiting', new Date(midnight).toISOString()])
    const said = `This workspace is past the 20 AI steps a day its plan allows. It goes on ${new Date(midnight).toISOString()}, or at once on a larger plan.`
    expect((await run(id, waiting.id)).steps.at(-1).detail).toBe(said)
    const tested = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_TEST, { id }), { email: 'me@example.com' })
    expect([tested.body.status, tested.body.steps.at(-1).detail]).toEqual(['failed', said])
    expect(script!.asked).toHaveLength(1)
  })

  test('a run that waits for the next day goes on at once on a larger plan, and nothing else is woken', async () => {
    const { id, midnight, settles, built, event, tick, later, runs, run, sent, script } = await busy('free', DASHBOARD_FREE_AI_STEPS_PER_DAY)
    const patient = await built({
      name: 'Patient',
      trigger: on('go'),
      steps: [{ id: 'pause', kind: 'delay', amount: 3, unit: 'days' }, mail('later', 'Later', null)],
    })
    await event('go', 'ada@example.com')
    await tick()
    const [waiting] = await runs(id)
    const [resting] = await runs(patient)
    expect(waiting.wakeAt).toBe(new Date(midnight).toISOString())
    await later(HOUR)
    expect(script!.asked).toHaveLength(0)
    expect(await settles('starter')).toBe(true)
    await later(MINUTE)
    expect(script!.asked).toHaveLength(1)
    expect(sent().map((mail) => mail.subject)).toEqual(['Hi'])
    expect((await run(id, waiting.id)).status).toBe('completed')
    expect((await runs(patient))[0]).toEqual(resting)
  })

  test('a model that is down after such a wait is asked again later, and the run ends once', async () => {
    const { id, midnight, clock, event, tick, later, runs, sent, script } = await busy('free', DASHBOARD_FREE_AI_STEPS_PER_DAY, [
      { fail: true },
      { text: 'Hi' },
    ])
    await event('go', 'ada@example.com')
    await tick()
    await later(midnight - clock.now + MINUTE)
    expect(script!.asked).toHaveLength(1)
    expect(sent()).toHaveLength(0)
    await later(6 * MINUTE)
    expect(script!.asked).toHaveLength(2)
    expect(sent().map((mail) => mail.subject)).toEqual(['Hi'])
    expect((await runs(id)).map((each) => each.status)).toEqual(['completed'])
  })

  test('a test run asks the model at once', async () => {
    const { made, call, sent, script } = world([{ text: 'Hello from the model' }])
    const draft = await made({
      name: 'Tested AI',
      trigger: on('x'),
      steps: [{ id: 'ask', kind: 'ask_ai', prompt: 'Say hello', save: 'hello' }, mail('hi', '{{hello}}', null)],
    })
    const tested = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_TEST, { id: draft.id }), {
      email: 'me@example.com',
    })
    expect(tested.body.status).toBe('completed')
    expect(script!.asked).toHaveLength(1)
    expect(sent().map((mail) => mail.subject)).toEqual(['[Test] Hello from the model'])
  })

  test('an AI step asks the model it names, and the standard one when it names none', async () => {
    const { built, event, tick, chosen, call } = world([{ text: 'Hello there' }])
    await built({
      name: 'Models',
      trigger: on('go'),
      steps: [
        { id: 'quick', kind: 'ask_ai', prompt: 'Say hi', save: 'quick', model: 'fast' },
        { id: 'usual', kind: 'ask_ai', prompt: 'Say hi again', save: 'usual', next: null },
      ],
    })
    await event('go', 'ada@example.com')
    await tick()
    await tick()
    expect(chosen).toEqual(['fast', 'standard'])
    const refused = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
      name: 'Unknown model',
      trigger: on('go'),
      steps: [{ id: 'ask', kind: 'ask_ai', prompt: 'Hi', save: 'x', model: 'smartest' }],
    })
    expect(refused.status).toBe(422)
    expect(JSON.stringify(refused.body)).toContain('steps.0.model')
  })

  test('enters the members already in an audience, a chunk a minute, through the conditions of the trigger', async () => {
    const { built, call, tick, runs, got } = world()
    const club = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Club' })).body
    for (let index = 0; index < 60; index += 1) {
      await call('POST', API_PATHS.DASHBOARD_CONTACTS, {
        email: `member${index}@example.com`,
        audienceIds: [club.id],
        properties: { plan: index < 3 ? 'free' : 'pro' },
        ...(index >= 58 ? { status: 'unsubscribed' } : {}),
      })
    }
    const id = await built({
      name: 'Members',
      trigger: {
        kind: 'event',
        event: 'contact.joined',
        audienceId: club.id,
        conditions: [{ kind: 'contact', field: 'plan', operator: 'equals', value: 'pro' }],
      },
      steps: [mail('hello', 'Hello', null)],
    })
    expect(await runs(id)).toHaveLength(0)
    const backfill = fillPath(API_PATHS.DASHBOARD_AUTOMATION_BACKFILL, { id })
    const started = await call('POST', backfill)
    expect(started.status).toBe(200)
    expect(started.body.backfill).toMatchObject({ status: 'running', checked: 0, entered: 0, finishedAt: null })
    const again = await call('POST', backfill)
    expect(again.body.backfill.startedAt).toBe(started.body.backfill.startedAt)
    await tick()
    expect((await got(id)).backfill).toMatchObject({ status: 'running', checked: 50, total: 60 })
    await tick()
    const done = (await got(id)).backfill
    expect(done).toMatchObject({ status: 'done', checked: 60, entered: 55, total: 60 })
    expect(done.finishedAt).not.toBeNull()
    const entered = (await call('GET', `${fillPath(API_PATHS.DASHBOARD_RUNS, { automationId: id })}?limit=100`)).body.data as any[]
    expect(entered).toHaveLength(55)
    expect(entered.every((each) => each.source === 'backfill')).toBe(true)
    await tick()
    expect((await got(id)).backfill.checked).toBe(60)
  })

  test('refuses entering people who already qualify when the trigger has none, or the automation is off', async () => {
    const { built, made, call } = world()
    const custom = await built({ name: 'Custom', trigger: on('order.paid'), steps: [mail('a', 'A', null)] })
    const refused = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_BACKFILL, { id: custom }))
    expect(refused.status).toBe(409)
    expect(refused.body.error.code).toBe('backfill_unsupported')
    const draft = await made({
      name: 'Draft',
      trigger: { kind: 'event', event: 'contact.created' },
      steps: [mail('a', 'A', null)],
    })
    const off = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_BACKFILL, { id: draft.id }))
    expect(off.status).toBe(409)
    expect(off.body.error.code).toBe('automation_off')
  })

  test('enters only the subscribed contacts for contact.subscribed, and those in any audience for contact.joined', async () => {
    const { built, call, tick, runs } = world()
    const club = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Club' })).body
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'in@example.com', audienceIds: [club.id] })
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'out@example.com' })
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'gone@example.com', status: 'unsubscribed' })
    const subscribed = await built({
      name: 'Subscribed',
      trigger: { kind: 'event', event: 'contact.subscribed' },
      steps: [mail('a', 'A', null)],
    })
    const joined = await built({
      name: 'Joined anywhere',
      trigger: { kind: 'event', event: 'contact.joined' },
      steps: [mail('b', 'B', null)],
    })
    await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_BACKFILL, { id: subscribed }))
    await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_BACKFILL, { id: joined }))
    await tick()
    expect((await runs(subscribed)).map((each) => each.email).sort()).toEqual(['in@example.com', 'out@example.com'])
    expect((await runs(joined)).map((each) => each.email)).toEqual(['in@example.com'])
  })

  test('holds the entering while the automation is paused, and goes on when it resumes', async () => {
    const { built, call, tick, got } = world()
    for (let index = 0; index < 70; index += 1) {
      await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: `person${index}@example.com` })
    }
    const id = await built({
      name: 'Everyone',
      trigger: { kind: 'event', event: 'contact.created' },
      steps: [mail('a', 'A', null)],
    })
    await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_BACKFILL, { id }))
    await tick()
    expect((await got(id)).backfill.checked).toBe(50)
    await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PAUSE, { id }), { runs: 'hold' })
    await tick()
    expect((await got(id)).backfill).toMatchObject({ status: 'running', checked: 50 })
    await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_RESUME, { id }))
    await tick()
    expect((await got(id)).backfill).toMatchObject({ status: 'done', checked: 70, entered: 70 })
    expect((await got(id)).stats.entered).toBe(70)
  })

  test('sends to one address and takes replies to one, whatever the data of the event holds', async () => {
    const { built, event, sent, runs, run } = world()
    const id = await built({
      name: 'Form',
      trigger: on('form'),
      settings: { reentry: 'always' },
      steps: [mail('team', 'Form', null, { to: '{{team}}', replyTo: '{{writer}}' })],
    })
    const twofold = [
      { team: 'team@example.com, stranger@evil.test', writer: 'ada@example.com' },
      { team: 'team@example.com\r\nBcc: stranger@evil.test', writer: 'ada@example.com' },
      { team: 'Team <team@example.com> stranger@evil.test', writer: 'ada@example.com' },
      { team: '', writer: 'ada@example.com' },
      { team: 'team@example.com', writer: 'ada@example.com, stranger@evil.test' },
      { team: 'team@example.com', writer: 'ada@example.com\r\nBcc: stranger@evil.test' },
    ]
    for (const [index, data] of twofold.entries()) await event('form', `person${index}@example.com`, data)
    expect(sent()).toHaveLength(0)
    const refused = await runs(id)
    expect(refused).toHaveLength(twofold.length)
    for (const each of refused) {
      const [step] = (await run(id, each.id)).steps
      expect([step.outcome, each.status]).toEqual(['failed', 'failed'])
      expect(step.detail).toContain('one email address')
    }

    await event('form', 'ada@example.com', { team: 'team@example.com', writer: 'Ada <ada@example.com>' })
    await event('form', 'tom@example.com', { team: 'Team <team@example.com>', writer: '' })
    expect(sent().map((each) => [each.to, each.replyTo])).toEqual([
      [['team@example.com'], 'Ada <ada@example.com>'],
      [['Team <team@example.com>'], undefined],
    ])
  })

  test('a frequency cap skips an email over it, counting the emails of every automation', async () => {
    const { built, event, sent, runs, run, contact } = world()
    await contact('ada@example.com')
    await built({ name: 'First', trigger: on('first'), steps: [mail('first', 'First', null)] })
    const capped = await built({
      name: 'Capped',
      trigger: on('second'),
      settings: { frequencyCap: { emails: 1, within: 1, unit: 'days', scope: 'workspace', action: 'skip' } },
      steps: [mail('second', 'Second'), mail('after', 'After the cap', null, { to: 'team@example.com' })],
    })
    await event('first', 'ada@example.com')
    await event('second', 'ada@example.com')
    expect(sent().map((mail) => mail.subject).sort()).toEqual(['After the cap', 'First'])
    const [done] = await runs(capped)
    const steps = (await run(capped, done.id)).steps
    expect(steps[0]).toMatchObject({
      id: 'second',
      outcome: 'skipped',
      detail: 'The frequency cap is reached: 1 email from automations in the last 1 day.',
    })
    expect(done.status).toBe('completed')
  })

  test('a frequency cap of one automation counts only its own emails, and can wait instead', async () => {
    const { built, event, sent, later, runs } = world()
    await built({ name: 'Other', trigger: on('go'), steps: [mail('other', 'Other', null)] })
    const own = await built({
      name: 'Own',
      trigger: on('go'),
      settings: {
        reentry: 'always',
        frequencyCap: { emails: 1, within: 2, unit: 'hours', scope: 'automation', action: 'wait' },
      },
      steps: [mail('own', 'Own', null)],
    })
    await event('go', 'ada@example.com')
    expect(sent().map((mail) => mail.subject).sort()).toEqual(['Other', 'Own'])
    await later(30 * MINUTE)
    await event('go', 'ada@example.com')
    const waiting = (await runs(own)).filter((each) => each.status === 'waiting')
    expect(waiting).toHaveLength(1)
    expect(waiting[0].wakeAt).toBe(new Date(NOW + 2 * HOUR).toISOString())
    await later(90 * MINUTE + 1)
    expect(sent().filter((mail) => mail.subject === 'Own')).toHaveLength(2)
  })

  test('a frequency cap over every email counts single emails, also the ones sent before it was published', async () => {
    const { built, publish, event, call, sent, runs, run, contact, store, clock } = world()
    await contact('ada@example.com')
    const single = (subject: string, extra: Record<string, unknown> = {}) =>
      call('POST', API_PATHS.DASHBOARD_EMAILS, {
        from: SENDER,
        to: 'ada@example.com',
        subject,
        html: `<p>${subject}</p>`,
        ...extra,
      })
    const noted = async () =>
      (await store.get(DASHBOARD_COLLECTIONS.AUTOMATION_SENDS, WORKSPACE, 'ada@example.com'))?.sent ?? null
    expect((await single('Long ago')).status).toBe(200)
    clock.now += 2 * DAY
    const at = clock.now
    const other = await built({ name: 'Other', trigger: on('welcome'), steps: [mail('welcome', 'Welcome', null)] })
    await event('welcome', 'ada@example.com')
    const before = (await single('Before')).body
    const planned = (await single('Planned', { scheduledAt: new Date(at + HOUR).toISOString() })).body
    expect(
      (await single('Sandbox', { to: `delivered@${DASHBOARD_SANDBOX_DOMAIN}` })).status,
    ).toBe(200)
    expect(await noted()).toEqual([{ at, automationId: other }])

    const capped = await built({
      name: 'Capped',
      trigger: on('go'),
      settings: {
        reentry: 'always',
        frequencyCap: { emails: 3, within: 1, unit: 'days', scope: 'all', action: 'skip' },
      },
      steps: [mail('hello', 'Hello', null)],
    })
    const counted = [
      { at, automationId: other },
      { at, automationId: null, emailId: before.id },
      { at: at + HOUR, automationId: null, emailId: planned.id },
    ]
    expect(await noted()).toEqual(counted)
    expect((await publish(capped)).status).toBe(200)
    expect(await noted()).toEqual(counted)

    await event('go', 'ada@example.com')
    expect(sent().filter((mail) => mail.subject === 'Hello')).toHaveLength(1)
    const receipt = (await single('Receipt')).body
    expect(await noted()).toEqual([
      ...counted.slice(0, 2),
      { at, automationId: capped },
      { at, automationId: null, emailId: receipt.id },
      counted[2],
    ])
    await event('go', 'ada@example.com')
    expect(sent().filter((mail) => mail.subject === 'Hello')).toHaveLength(1)
    const skipped = (
      await Promise.all((await runs(capped)).map(async (each) => (await run(capped, each.id)).steps[0]))
    ).find((step) => step.outcome === 'skipped')
    expect(skipped).toMatchObject({
      id: 'hello',
      detail: 'The frequency cap is reached: 4 emails in the last 1 day.',
    })
  })

  test('a frequency cap over every email counts a single email scheduled for later at its time, where it was moved to, and not once it is cancelled or failed', async () => {
    const { built, event, call, sent, contact, store, ports, clock } = world()
    const people = ['ada@example.com', 'bob@example.com', 'cy@example.com', 'dee@example.com', 'eve@example.com']
    for (const person of people) await contact(person)
    await built({
      name: 'Capped',
      trigger: on('go'),
      settings: { frequencyCap: { emails: 1, within: 1, unit: 'days', scope: 'all', action: 'skip' } },
      steps: [mail('hello', 'Hello', null)],
    })
    const noted = async (email: string) =>
      (await store.get(DASHBOARD_COLLECTIONS.AUTOMATION_SENDS, WORKSPACE, email))?.sent ?? null
    const planned = async (to: string) =>
      (
        await call('POST', API_PATHS.DASHBOARD_EMAILS, {
          from: SENDER,
          to,
          subject: 'Planned',
          html: '<p>Planned</p>',
          scheduledAt: new Date(NOW + 2 * HOUR).toISOString(),
        })
      ).body
    const greeted = (to: string) => sent().filter((mail) => mail.subject === 'Hello' && mail.to.includes(to))
    const emails: Record<string, any> = {}
    for (const person of people) emails[person] = await planned(person)
    expect(await noted('ada@example.com')).toEqual([
      { at: NOW + 2 * HOUR, automationId: null, emailId: emails['ada@example.com'].id },
    ])

    const moved = await call('PATCH', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: emails['cy@example.com'].id }), {
      scheduledAt: new Date(NOW + 5 * HOUR).toISOString(),
    })
    expect(moved.status).toBe(200)
    expect(await noted('cy@example.com')).toEqual([
      { at: NOW + 5 * HOUR, automationId: null, emailId: emails['cy@example.com'].id },
    ])
    const cancelled = await call('POST', fillPath(API_PATHS.DASHBOARD_EMAIL_CANCEL, { id: emails['dee@example.com'].id }))
    expect(cancelled.body.status).toBe('canceled')
    expect(await noted('dee@example.com')).toEqual([])

    await event('go', 'ada@example.com')
    expect(greeted('ada@example.com')).toHaveLength(1)

    clock.now = NOW + 3 * HOUR
    const failing = (await store.get('emails', WORKSPACE, emails['eve@example.com'].id))!
    await emailMoved(store, ports, failing, {
      id: 'evt_failed',
      type: 'email.failed',
      status: 'failed',
      at: clock.now,
      detail: 'Refused',
      recipients: 1,
    })
    expect(await noted('eve@example.com')).toEqual([])
    for (const person of ['bob@example.com', 'cy@example.com', 'dee@example.com', 'eve@example.com']) {
      await event('go', person)
    }
    expect(greeted('bob@example.com')).toHaveLength(0)
    expect(greeted('cy@example.com')).toHaveLength(1)
    expect(greeted('dee@example.com')).toHaveLength(1)
    expect(greeted('eve@example.com')).toHaveLength(1)
  })

  test('a frequency cap over every email counts an email held for its topic once, when it is handed over', async () => {
    const { built, call, contact, store, ports, clock } = world()
    await contact('ada@example.com')
    const news = (await call('POST', API_PATHS.DASHBOARD_TOPICS, { name: 'Product news' })).body
    await built({
      name: 'Capped',
      trigger: on('go'),
      settings: { frequencyCap: { emails: 1, within: 1, unit: 'days', scope: 'all', action: 'skip' } },
      steps: [mail('hello', 'Hello', null)],
    })
    const noted = async () =>
      (await store.get(DASHBOARD_COLLECTIONS.AUTOMATION_SENDS, WORKSPACE, 'ada@example.com'))?.sent ?? null
    const held = await call('POST', API_PATHS.DASHBOARD_EMAILS, {
      from: SENDER,
      to: 'ada@example.com',
      subject: 'News',
      html: '<p>News</p>',
      topicId: news.id,
      scheduledAt: new Date(NOW + HOUR).toISOString(),
    })
    expect(held.body.status).toBe('scheduled')
    expect(await noted()).toBeNull()
    expect(await handOverHeldEmails(store, ports)).toBe(0)
    clock.now = NOW + HOUR + MINUTE
    expect(await handOverHeldEmails(store, ports)).toBe(1)
    expect(await noted()).toEqual([{ at: NOW + HOUR + MINUTE, automationId: null, emailId: held.body.id }])
    clock.now += MINUTE
    expect(await handOverHeldEmails(store, ports)).toBe(0)
    expect(await noted()).toEqual([{ at: NOW + HOUR + MINUTE, automationId: null, emailId: held.body.id }])
  })

  test('a frequency cap over every email counts the emails of a broadcast', async () => {
    const { built, event, call, runs, run, store } = world()
    const club = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Club' })).body
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'ada@example.com', audienceIds: [club.id] })
    const capped = await built({
      name: 'Capped',
      trigger: on('go'),
      settings: { frequencyCap: { emails: 1, within: 1, unit: 'days', scope: 'all', action: 'skip' } },
      steps: [mail('hello', 'Hello', null)],
    })
    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, {
      name: 'News',
      subject: 'News',
      from: SENDER,
      audienceId: club.id,
      html: '<p>News</p>',
    })
    expect((await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }))).status).toBe(200)
    expect(
      (await store.get(DASHBOARD_COLLECTIONS.AUTOMATION_SENDS, WORKSPACE, 'ada@example.com'))?.sent,
    ).toEqual([{ at: NOW, automationId: null, emailId: expect.any(String) }])
    await event('go', 'ada@example.com')
    const [done] = await runs(capped)
    expect((await run(capped, done.id)).steps[0]).toMatchObject({
      outcome: 'skipped',
      detail: 'The frequency cap is reached: 1 email in the last 1 day.',
    })
  })

  test('a frequency cap of every automation does not count a single email', async () => {
    const { built, event, call, sent } = world()
    await built({
      name: 'Counts everything',
      trigger: on('other'),
      settings: { frequencyCap: { emails: 5, within: 1, unit: 'days', scope: 'all', action: 'skip' } },
      steps: [mail('x', 'X', null)],
    })
    await built({
      name: 'Automations only',
      trigger: on('go'),
      settings: { frequencyCap: { emails: 1, within: 1, unit: 'days', scope: 'workspace', action: 'skip' } },
      steps: [mail('hello', 'Hello', null)],
    })
    await call('POST', API_PATHS.DASHBOARD_EMAILS, {
      from: SENDER,
      to: 'ada@example.com',
      subject: 'Receipt',
      html: '<p>Receipt</p>',
    })
    await event('go', 'ada@example.com')
    expect(sent().filter((mail) => mail.subject === 'Hello')).toHaveLength(1)
  })

  test('says when a frequency cap looks back further than a year', async () => {
    const { made } = world()
    const draft = await made({
      name: 'Long cap',
      trigger: on('x'),
      settings: { frequencyCap: { emails: 1, within: 53, unit: 'weeks', scope: 'workspace', action: 'skip' } },
      steps: [mail('a', 'A', null)],
    })
    expect(problemsOf(draft)).toContain('-:settings.frequencyCap:invalid')
  })

  test('starts a weekly schedule at its time in the time zone of each person', async () => {
    const { built, call, clock, tick, runs, sent } = world()
    const club = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Club' })).body
    const people: Record<string, string | null> = {
      'tokyo@example.com': 'Asia/Tokyo',
      'ny@example.com': 'America/New_York',
      'plain@example.com': null,
      'samoa@example.com': 'Pacific/Pago_Pago',
    }
    for (const [email, zone] of Object.entries(people)) {
      await call('POST', API_PATHS.DASHBOARD_CONTACTS, {
        email,
        audienceIds: [club.id],
        properties: zone ? { timezone: zone } : {},
      })
    }
    const id = await built({
      name: 'Monday letter',
      trigger: { kind: 'schedule', every: 'week', days: ['mon'], time: '09:00', audienceId: club.id },
      settings: { timezone: 'UTC', timezoneProperty: 'timezone' },
      steps: [mail('monday', 'Monday', null)],
    })
    clock.now = Date.UTC(2026, 10, 29, 19, 0, 0) - 1
    await tick()
    expect(await runs(id)).toHaveLength(0)
    clock.now = Date.UTC(2026, 10, 29, 19, 0, 0)
    await tick()
    const starts = Object.fromEntries((await runs(id)).map((each) => [each.email, each.wakeAt]))
    expect(starts).toEqual({
      'tokyo@example.com': '2026-11-30T00:00:00.000Z',
      'plain@example.com': '2026-11-30T09:00:00.000Z',
      'ny@example.com': '2026-11-30T14:00:00.000Z',
      'samoa@example.com': '2026-11-30T20:00:00.000Z',
    })
    expect((await runs(id)).every((each) => each.status === 'waiting')).toBe(true)
    clock.now = Date.UTC(2026, 10, 30, 9, 0, 0)
    await tick()
    expect(sent().filter((mail) => mail.subject === 'Monday').map((mail) => mail.to[0]).sort()).toEqual([
      'plain@example.com',
      'tokyo@example.com',
    ])
    clock.now = Date.UTC(2026, 10, 30, 20, 0, 0)
    await tick()
    expect(sent().filter((mail) => mail.subject === 'Monday')).toHaveLength(4)
  })

  test('gives a person whose day starts after the next sweep their run at that sweep, once a day', async () => {
    const { built, call, clock, tick, runs } = world()
    const club = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Club' })).body
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, {
      email: 'samoa@example.com',
      audienceIds: [club.id],
      properties: { timezone: 'Pacific/Pago_Pago' },
    })
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'plain@example.com', audienceIds: [club.id] })
    const id = await built({
      name: 'Daily',
      trigger: { kind: 'schedule', every: 'day', time: '09:00', audienceId: club.id },
      settings: { timezone: 'UTC', timezoneProperty: 'timezone' },
      steps: [mail('daily', 'Daily', null)],
    })
    const startsBy = async () =>
      (await runs(id))
        .map((each) => `${each.email} ${each.wakeAt ?? each.status}`)
        .toSorted()
    const at = async (day: number, hour: number) => {
      clock.now = Date.UTC(2026, 10, day, hour, 0, 0)
      await tick()
    }
    await at(27, 19)
    expect(await startsBy()).toEqual(['plain@example.com 2026-11-28T09:00:00.000Z'])
    await at(28, 9)
    await at(28, 19)
    expect((await runs(id)).filter((each) => each.email === 'samoa@example.com').map((each) => each.wakeAt)).toEqual([
      '2026-11-28T20:00:00.000Z',
    ])
    await at(28, 20)
    await at(29, 9)
    await at(29, 19)
    const byPerson: Record<string, number> = {}
    for (const each of await runs(id)) byPerson[each.email] = (byPerson[each.email] ?? 0) + 1
    expect(byPerson).toEqual({ 'plain@example.com': 3, 'samoa@example.com': 2 })
  })

  test('starts a date trigger on the day and at the time of each person', async () => {
    const { built, call, clock, tick, runs } = world()
    const club = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Club' })).body
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, {
      email: 'tokyo@example.com',
      audienceIds: [club.id],
      properties: { timezone: 'Asia/Tokyo', renewal: '2026-11-28' },
    })
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, {
      email: 'plain@example.com',
      audienceIds: [club.id],
      properties: { renewal: '2026-11-28' },
    })
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, {
      email: 'later@example.com',
      audienceIds: [club.id],
      properties: { renewal: '2026-11-29' },
    })
    const id = await built({
      name: 'Renewal day',
      trigger: { kind: 'date', property: 'renewal', offsetDays: 0, time: '10:00', audienceId: club.id },
      settings: { timezone: 'UTC', timezoneProperty: 'timezone' },
      steps: [mail('renewal', 'Renewal', null)],
    })
    clock.now = Date.UTC(2026, 10, 27, 20, 0, 0)
    await tick()
    expect(Object.fromEntries((await runs(id)).map((each) => [each.email, each.wakeAt]))).toEqual({
      'tokyo@example.com': '2026-11-28T01:00:00.000Z',
      'plain@example.com': '2026-11-28T10:00:00.000Z',
    })
  })

  test('reads the sending hours in the time zone of each person, when the automation says so', async () => {
    const { built, event, contact, sent, runs } = world()
    await contact('tokyo@example.com', { timezone: 'Asia/Tokyo' })
    await contact('nowhere@example.com', { timezone: 'Mars/Olympus' })
    await contact('plain@example.com')
    const id = await built({
      name: 'Office hours',
      trigger: on('go'),
      settings: {
        window: { days: ['mon', 'tue', 'wed', 'thu', 'fri'], from: '09:00', to: '17:00' },
        timezoneProperty: 'timezone',
      },
      steps: [mail('hello', 'Hello', null)],
    })
    await event('go', 'tokyo@example.com')
    await event('go', 'nowhere@example.com')
    await event('go', 'plain@example.com')
    expect(sent().map((mail) => mail.to[0]).sort()).toEqual(['nowhere@example.com', 'plain@example.com'])
    const tokyo = (await runs(id)).find((each) => each.email === 'tokyo@example.com')
    expect(tokyo).toMatchObject({ status: 'waiting', wakeAt: '2026-11-30T00:00:00.000Z' })
  })

  test('waits for a time of day in the time zone of the person', async () => {
    const { built, event, contact, runs } = world()
    await contact('ada@example.com', { timezone: 'America/New_York' })
    const id = await built({
      name: 'Morning',
      trigger: on('go'),
      settings: { timezoneProperty: 'timezone' },
      steps: [{ id: 'morning', kind: 'wait_until', time: '08:00' }, mail('hello', 'Good morning', null)],
    })
    await event('go', 'ada@example.com')
    await event('go', 'linus@example.com', { timezone: 'Europe/Berlin' })
    const waits = Object.fromEntries((await runs(id)).map((each) => [each.email, each.wakeAt]))
    expect(waits['ada@example.com']).toBe('2026-11-27T13:00:00.000Z')
    expect(waits['linus@example.com']).toBe('2026-11-28T07:00:00.000Z')
  })

  test('keeps every published version, shows one, and restores one into the draft', async () => {
    const { built, update, publish, call, got } = world()
    const id = await built({
      name: 'Versions',
      trigger: on('first.event'),
      settings: { timezone: 'Europe/London' },
      steps: [mail('one', 'Version one', null)],
    })
    await update(id, {
      trigger: on('second.event'),
      settings: { timezone: 'Asia/Tokyo' },
      steps: [mail('two', 'Version two', null)],
    })
    expect((await publish(id)).body.version).toBe(2)
    const versions = fillPath(API_PATHS.DASHBOARD_AUTOMATION_VERSIONS, { id })
    const listed = await call('GET', versions)
    expect(listed.body).toMatchObject({ object: 'list', total: 2, hasMore: false })
    expect(listed.body.data.map((each: any) => [each.version, each.live, each.stepCount])).toEqual([
      [2, true, 1],
      [1, false, 1],
    ])
    expect(listed.body.data[1]).toMatchObject({
      object: 'automation_version',
      automationId: id,
      trigger: { kind: 'event', event: 'first.event' },
      settings: { timezone: 'Europe/London', frequencyCap: null, timezoneProperty: null },
      publishedAt: new Date(NOW).toISOString(),
    })
    const paged = await call('GET', `${versions}?limit=1&offset=1`)
    expect(paged.body.data.map((each: any) => each.version)).toEqual([1])
    expect(paged.body.hasMore).toBe(false)
    expect((await call('GET', `${versions}?limit=1`)).body.hasMore).toBe(true)

    const one = await call('GET', fillPath(API_PATHS.DASHBOARD_AUTOMATION_VERSION, { id, version: '1' }))
    expect(one.body.steps.map((step: any) => step.subject)).toEqual(['Version one'])
    const missing = await call('GET', fillPath(API_PATHS.DASHBOARD_AUTOMATION_VERSION, { id, version: '9' }))
    expect(missing.status).toBe(404)
    const draft = await call('GET', fillPath(API_PATHS.DASHBOARD_AUTOMATION_VERSION, { id, version: '0' }))
    expect(draft.status).toBe(422)

    const restored = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_RESTORE, { id, version: '1' }))
    expect(restored.body).toMatchObject({
      version: 2,
      changed: true,
      trigger: { event: 'first.event' },
      settings: { timezone: 'Europe/London' },
    })
    expect(restored.body.steps.map((step: any) => step.subject)).toEqual(['Version one'])
    expect((await got(id)).steps.map((step: any) => step.subject)).toEqual(['Version one'])
    expect((await publish(id)).body).toMatchObject({ version: 3, changed: false })
  })

  test('restores the steps of a version that kept no trigger, and leaves the trigger as it is', async () => {
    const { built, update, publish, store, call } = world()
    const id = await built({ name: 'Old', trigger: on('old.event'), steps: [mail('one', 'One', null)] })
    const flow = await store.get('automation_flows', WORKSPACE, `${id}.v1`)
    await store.put('automation_flows', { ...flow!, trigger: null, settings: null, publishedAt: null })
    await update(id, { trigger: on('new.event'), steps: [mail('two', 'Two', null)] })
    await publish(id)
    const listed = await call('GET', fillPath(API_PATHS.DASHBOARD_AUTOMATION_VERSIONS, { id }))
    expect(listed.body.data[1]).toMatchObject({ version: 1, trigger: null, settings: null, publishedAt: null })
    const restored = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_RESTORE, { id, version: '1' }))
    expect(restored.body.trigger).toEqual({ kind: 'event', event: 'new.event' })
    expect(restored.body.steps.map((step: any) => step.subject)).toEqual(['One'])
  })

  test('an email step built from blocks keeps its design and sends the HTML made from it', async () => {
    const { made, publish, update, event, sent, got } = world()
    const design = {
      body: [{ kind: 'Heading', text: 'Hi {{first_name}}' }, { kind: 'Text', text: 'Thanks for joining.' }],
    }
    const draft = await made({
      name: 'Designed',
      trigger: on('go'),
      steps: [{ id: 'hello', kind: 'send_email', from: SENDER, subject: 'Hello', design, html: '<p>replaced</p>' }],
    })
    const step = draft.steps[0]
    expect(step.design.body).toHaveLength(2)
    expect(step.design.body.every((block: any) => typeof block.id === 'string')).toBe(true)
    expect(step.html).toContain('Hi {{first_name}}')
    expect(step.html).not.toContain('replaced')
    expect(step.text).toContain('Thanks for joining.')
    expect(draft.problems).toEqual([])
    expect((await publish(draft.id)).body.status).toBe('active')
    await event('go', 'ada@example.com', { first_name: 'Ada' })
    expect(sent()[0].html).toContain('Hi Ada')
    const both = await update(draft.id, {
      steps: [{ id: 'hello', kind: 'send_email', from: SENDER, template: 'welcome', design }],
    })
    expect(problemsOf(both.body)).toContain('hello:design:invalid')
    const kept = await got(draft.id)
    expect(kept.steps[0].design.body).toHaveLength(2)
  })
})

describe('the migration that gives the state of an automation its new fields', () => {
  test('sets backfill and sweepLast to null on the rows that were there, once', async () => {
    const db = sqliteD1()
    const store = d1DashboardStore(db)
    const insert = db.raw.query(
      'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
    insert.run('automation_states', 'ws_a', 'auto_a', 1, 1, '', JSON.stringify({ id: 'auto_a', workspaceId: 'ws_a', dueAt: null }))
    insert.run(
      'automation_states',
      'ws_a',
      'auto_b',
      1,
      1,
      '',
      JSON.stringify({ id: 'auto_b', workspaceId: 'ws_a', sweepLast: '2026-12-01', backfill: { cursor: 5 } }),
    )
    const migration = readFileSync(
      join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations', '0043_automation_state_fields.sql'),
      'utf8',
    )
    db.raw.exec(migration)
    db.raw.exec(migration)
    expect(await store.get('automation_states', 'ws_a', 'auto_a')).toMatchObject({ backfill: null, sweepLast: null })
    expect(await store.get('automation_states', 'ws_a', 'auto_b')).toMatchObject({
      backfill: { cursor: 5 },
      sweepLast: '2026-12-01',
    })
  })
})

describe('the migration that keeps the trigger of a version', () => {
  test('gives the rows that were there the new fields, and the live version its trigger and rules', async () => {
    const db = sqliteD1()
    const store = d1DashboardStore(db)
    const insert = db.raw.query(
      'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
    const settings = { timezone: 'UTC', reentry: 'after_exit', reentryAfterDays: 0, window: null, exitOn: [], respectUnsubscribes: true }
    const trigger = { kind: 'event', event: 'go' }
    const automation = {
      id: 'auto_a',
      workspaceId: 'ws_a',
      createdAt: 1,
      updatedAt: 1,
      name: 'A',
      status: 'active',
      trigger,
      settings,
      version: 2,
      publishedAt: 5,
      live: { trigger, settings, waits: [] },
    }
    const draft = { ...automation, id: 'auto_b', status: 'draft', version: 0, publishedAt: null, live: null }
    insert.run('automations', 'ws_a', 'auto_a', 1, 1, 'a', JSON.stringify(automation))
    insert.run('automations', 'ws_a', 'auto_b', 1, 1, 'b', JSON.stringify(draft))
    for (const id of ['auto_a.draft', 'auto_a.v1', 'auto_a.v2', 'auto_b.draft']) {
      const [owner, version] = id.split('.')
      insert.run('automation_flows', 'ws_a', id, 1, 1, '', JSON.stringify({ id, workspaceId: 'ws_a', automationId: owner, version: version === 'draft' ? 0 : Number(version!.slice(1)), steps: [] }))
    }
    insert.run('automation_runs', 'ws_a', 'run_a', 1, 1, '', JSON.stringify({ id: 'run_a', workspaceId: 'ws_a', automationId: 'auto_a', log: [] }))
    const migration = readFileSync(
      join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations', '0040_automation_versions.sql'),
      'utf8',
    )
    db.raw.exec(migration)
    db.raw.exec(migration)
    expect(((await store.get('automations', 'ws_a', 'auto_a')) as any).settings).toMatchObject({ frequencyCap: null, timezoneProperty: null })
    expect(((await store.get('automations', 'ws_a', 'auto_a')) as any).live.settings).toMatchObject({ frequencyCap: null, timezoneProperty: null })
    expect(((await store.get('automations', 'ws_a', 'auto_b')) as any).live).toBeNull()
    expect(await store.get('automation_flows', 'ws_a', 'auto_a.v2')).toMatchObject({ trigger, settings: { ...settings, frequencyCap: null, timezoneProperty: null }, publishedAt: 5 })
    expect(await store.get('automation_flows', 'ws_a', 'auto_a.v1')).toMatchObject({ trigger: null, settings: null, publishedAt: null })
    expect(await store.get('automation_flows', 'ws_a', 'auto_a.draft')).toMatchObject({ trigger: null, settings: null, publishedAt: null })
    expect(await store.get('automation_runs', 'ws_a', 'run_a')).toMatchObject({ loops: {}, visits: {} })
  })
})
