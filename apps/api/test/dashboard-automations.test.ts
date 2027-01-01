import { beforeEach, describe, expect, test } from 'bun:test'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { advanceAutomations } from '#api/lib/dashboard/automation-engine'
import { automationOf, automationSession, flowOf } from '#api/lib/dashboard/automation-session'
import { depthOfReceived, echoExpected } from '#api/lib/dashboard/mail-loops'
import { dashboardPlatform } from '#api/lib/dashboard/platform'
import { dashboardPorts, platformPortsOf } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { fakePlatform } from '#api/testing/fake-platform'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardEnv,
  DashboardPorts,
  DashboardSeed,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'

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
const OFFLINE: DashboardEnv = { DASHBOARD_DEMO: 'on', COOKIE_DOMAIN: 'localhost' }
const EVENTS = fillPath(API_PATHS.DASHBOARD_PLATFORM_EVENTS, { workspaceId: WORKSPACE })
const STARTERS = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../../../packages/app/constants/dashboard-automation-starters.ts',
)
const SUPPLIED = new Set(['from', 'trigger.audienceId'])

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

const world = (env: DashboardEnv = ENV) => {
  const store = makeStore()
  const api = fakePlatform(OWNER, Date.now)
  const clock = { now: NOW }
  const posts: { url: string; body: any; headers: Record<string, string> }[] = []
  const base: DashboardPorts = {
    ...dashboardPorts(),
    now: () => clock.now,
    post: async (url, body, headers) => {
      posts.push({ url, body: JSON.parse(body), headers })
      return { status: 200 }
    },
  }
  const platform = env.NEXTMAIL_API_KEY
    ? dashboardPlatform(env, store, base, { fetcher: api.fetcher, maxRetries: 0 })
    : null
  const ports: DashboardPorts = {
    ...base,
    ...platformPortsOf(platform, env),
    apiUrl: env.API_URL ?? null,
    sign: (value) => signedWith(env.AUTH_SECRET ?? '', value),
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
      env,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  const told = async (payload: unknown) => {
    const text = JSON.stringify(payload)
    const headers = await api.signed(api.state.hooks[0]?.secret ?? 'none', text)
    const answer = await app.fetch(new Request(`${ORIGIN}${EVENTS}`, { method: 'POST', headers, body: text }), env)
    const heard = { status: answer.status, body: (await answer.json()) as any }
    expect(heard).toEqual({ status: 200, body: { outcome: 'accepted' } })
    return heard
  }
  const tick = () => advanceAutomations(store, ports)
  const later = async (ms: number) => {
    clock.now += ms
    return tick()
  }
  const sent = () => api.state.emails.map((mail) => mail.body as any)
  const event = (name: string, email: string, data?: Record<string, unknown>, extra: Record<string, unknown> = {}) =>
    call('POST', API_PATHS.DASHBOARD_EVENT_SEND, { name, email, data, ...extra })
  const built = async (body: Record<string, unknown>) => {
    const made = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, body)
    expect(made.status).toBe(200)
    const published = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id: made.body.id }))
    expect(published.body.error?.message).toBeUndefined()
    expect(published.body.status).toBe('active')
    return made.body.id as string
  }
  const got = (id: string) => call('GET', fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id }))
  const runs = async (automationId: string, query = '') =>
    (await call('GET', `${fillPath(API_PATHS.DASHBOARD_RUNS, { automationId })}${query}`)).body.data as any[]
  const run = async (automationId: string, id: string) =>
    (await call('GET', fillPath(API_PATHS.DASHBOARD_RUN, { automationId, id }))).body
  const contact = async (audienceId: string, email: string, extra: Record<string, unknown> = {}) =>
    (await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email, audienceIds: [audienceId], ...extra })).body
  return { store, api, ports, clock, posts, call, told, tick, later, sent, event, built, got, runs, run, contact }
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

const on = (event: string, extra: Record<string, unknown> = {}) => ({ kind: 'event', event, ...extra })

describe.each(Object.keys(STORES))('automations on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('an event walks the runs it started for fifteen seconds, and leaves the rest to the schedule', async () => {
    const { clock, built, event, runs, tick, sent } = world()
    const ids: string[] = []
    for (const name of ['One', 'Two', 'Three']) {
      ids.push(await built({ name, trigger: on('user.signed_up'), steps: [mail('hello', name, null)] }))
    }
    let base = clock.now
    Object.defineProperty(clock, 'now', {
      get: () => base + sent().length * 20_000,
      set: (value: number) => {
        base = value
      },
    })
    const heard = await event('user.signed_up', 'grace@example.com')
    expect(heard.body).toMatchObject({ started: 3 })
    expect(sent()).toHaveLength(1)
    for (let minute = 0; minute < 3; minute += 1) await tick()
    expect(sent().map((letter) => letter.subject).toSorted()).toEqual(['One', 'Three', 'Two'])
    for (const id of ids) expect((await runs(id)).map((run) => run.status)).toEqual(['completed'])
  })

  test('keeps a draft, says what is missing, and publishes only when nothing blocks', async () => {
    const { call, got } = world()
    const made = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
      name: 'Welcome',
      steps: [{ id: 'hello', kind: 'send_email' }, { id: 'pause', kind: 'delay' }],
    })
    expect(made.status).toBe(200)
    expect(made.body).toMatchObject({ object: 'automation', status: 'draft', version: 0, changed: false, stepCount: 2 })
    expect(made.body.steps.map((step: any) => [step.id, step.next])).toEqual([['hello', 'pause'], ['pause', null]])
    expect(made.body.settings).toMatchObject({ timezone: 'UTC', reentry: 'after_exit', respectUnsubscribes: true })
    const fields = made.body.problems.map((problem: any) => `${problem.step ?? 'trigger'}:${problem.field}`)
    expect(fields).toEqual(['trigger:trigger.event', 'hello:from', 'hello:subject', 'hello:html', 'pause:amount', 'pause:unit'])
    expect(made.body.problems.every((problem: any) => problem.blocking)).toBe(true)

    const path = fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id: made.body.id })
    const publish = fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id: made.body.id })
    const early = await call('POST', publish)
    expect(early.status).toBe(422)
    expect(early.body.error.code).toBe('automation_incomplete')
    expect(early.body.error.message).toContain('The name of the event is missing.')

    const elsewhere = await call('PATCH', path, {
      trigger: on('user.signed_up'),
      steps: [mail('hello', 'Welcome', null, { from: 'Acme <hello@not-ours.test>' })],
    })
    expect(elsewhere.body.problems).toEqual([])
    const unverified = await call('POST', publish)
    expect(unverified.status).toBe(422)
    expect(unverified.body.error.message).toContain('Step hello: The sender is not on a verified domain')

    await call('PATCH', path, { steps: [mail('hello', 'Welcome', null)] })
    const live = await call('POST', publish)
    expect(live.body).toMatchObject({ status: 'active', version: 1, changed: false })
    expect(live.body.publishedAt).toBe(new Date(NOW).toISOString())

    expect((await call('PATCH', path, { name: 'Welcome series' })).body.changed).toBe(false)
    const edited = await call('PATCH', path, { steps: [mail('hello', 'Welcome back', null)] })
    expect(edited.body).toMatchObject({ name: 'Welcome series', changed: true, version: 1 })
    expect((await call('POST', publish)).body).toMatchObject({ version: 2, changed: false })
    expect((await got(made.body.id)).body.steps[0].subject).toBe('Welcome back')
  })

  test('takes a page of up to 100 versions, as every list does, and answers 20 at most a page', async () => {
    const { call } = world()
    const made = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, { name: 'Many versions', trigger: on('user.signed_up') })
    const path = fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id: made.body.id })
    const publish = fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id: made.body.id })
    for (let round = 1; round <= 23; round += 1) {
      await call('PATCH', path, { steps: [mail('hello', `Welcome ${round}`, null)] })
      expect((await call('POST', publish)).body.version).toBe(round)
    }
    const versions = fillPath(API_PATHS.DASHBOARD_AUTOMATION_VERSIONS, { id: made.body.id })
    const first = await call('GET', `${versions}?limit=100`)
    expect(first.status).toBe(200)
    expect(first.body).toMatchObject({ total: 23, hasMore: true })
    expect(first.body.data.map((version: any) => version.version)).toEqual(Array.from({ length: 20 }, (_, index) => 23 - index))
    const rest = await call('GET', `${versions}?limit=100&offset=20`)
    expect(rest.body).toMatchObject({ total: 23, hasMore: false })
    expect(rest.body.data.map((version: any) => version.version)).toEqual([3, 2, 1])
    expect((await call('GET', `${versions}?limit=101`)).status).toBe(422)
  })

  test('refuses a flow it could never run', async () => {
    const { call } = world()
    const twice = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
      name: 'Twice',
      steps: [mail('a', 'One'), mail('a', 'Two')],
    })
    expect(twice.status).toBe(422)
    expect(twice.body.error.message).toContain('Two steps have the same id.')
    const dashed = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, { name: 'Dash', steps: [mail('a-b', 'One')] })
    expect(dashed.status).toBe(422)
    const looped = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
      name: 'Loop',
      trigger: on('x'),
      steps: [mail('a', 'One', 'b'), mail('b', 'Two', 'a'), mail('c', 'Three', 'nowhere')],
    })
    const codes = looped.body.problems.map((problem: any) => `${problem.step}:${problem.code}:${problem.blocking}`)
    expect(codes).toContain('a:loop:true')
    expect(codes).toContain('c:unknown_step:true')
    expect(codes).toContain('c:unreachable:false')
    const zone = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, { name: 'Zone', settings: { timezone: 'Mars/Phobos' } })
    expect(zone.status).toBe(422)
    expect(zone.body.error.message).toContain('not a time zone')
  })

  test('an event starts a run that sends, waits and goes on when the schedule runs', async () => {
    const { built, event, sent, runs, tick, later, got } = world()
    const id = await built({
      name: 'Welcome',
      trigger: on('user.signed_up'),
      steps: [
        mail('welcome', 'Hi {{first_name}}', undefined, { html: '<p>Your plan is {{plan}}</p>' }),
        { id: 'pause', kind: 'delay', amount: 2, unit: 'days' },
        mail('second', 'Still there, {{first_name}}?'),
      ],
    })
    const receipt = await event('user.signed_up', 'Ada@Example.com', { first_name: 'Ada', plan: '<pro>' })
    expect(receipt.body).toMatchObject({ object: 'event_receipt', name: 'user.signed_up', email: 'ada@example.com', started: 1, resumed: 0, exited: 0 })
    expect(sent()).toHaveLength(1)
    expect(sent()[0]).toMatchObject({ to: ['ada@example.com'], subject: 'Hi Ada', html: '<p>Your plan is &lt;pro&gt;</p>' })

    const [waiting] = await runs(id)
    expect(waiting).toMatchObject({ status: 'waiting', stepId: 'pause', source: 'user.signed_up', email: 'ada@example.com' })
    expect(waiting.wakeAt).toBe(new Date(NOW + 2 * DAY).toISOString())
    expect((await tick()).advanced).toBe(0)
    expect((await later(2 * DAY - MINUTE)).advanced).toBe(0)
    expect((await later(2 * MINUTE)).advanced).toBe(1)
    expect(sent().map((each) => each.subject)).toEqual(['Hi Ada', 'Still there, Ada?'])

    const [done] = await runs(id)
    expect(done).toMatchObject({ status: 'completed', stepId: null, reason: null, wakeAt: null })
    const view = (await got(id)).body
    expect(view.stats).toMatchObject({ entered: 1, active: 0, completed: 1, sent: 2 })
    const steps = Object.fromEntries(view.stepStats.map((step: any) => [step.id, step]))
    expect(steps.welcome).toMatchObject({ entered: 1, done: 1, sent: 1 })
    expect(steps.pause).toMatchObject({ entered: 1, here: 0, done: 1 })
    expect(steps.second).toMatchObject({ entered: 1, sent: 1 })
  })

  test('a condition reads what happened to an email of the run, and the steps count it', async () => {
    const { built, event, told, store, later, sent, got } = world()
    const id = await built({
      name: 'Follow up',
      trigger: on('user.signed_up'),
      steps: [
        mail('welcome', 'Welcome'),
        { id: 'pause', kind: 'delay', amount: 1, unit: 'days' },
        { id: 'opened', kind: 'condition', conditions: [{ kind: 'email', step: 'welcome', status: 'opened' }], yes: 'thanks', no: 'nudge' },
        mail('thanks', 'Thanks for reading', null),
        mail('nudge', 'Did you miss this?', null),
      ],
    })
    await event('user.signed_up', 'ada@example.com')
    await event('user.signed_up', 'linus@example.com')
    const emails = await store.list('emails', { workspaceId: WORKSPACE, limit: 10, offset: 0 })
    const first = emails.rows.find((row) => row.to[0] === 'ada@example.com')!
    expect(first.automation).toMatchObject({ id, stepId: 'welcome', depth: 0 })
    const about = { emailId: first.providerId, recipients: ['ada@example.com'] }
    await told({ id: 'evt_o1', type: 'email.opened', createdAt: new Date(NOW).toISOString(), data: about })
    await told({ id: 'evt_o2', type: 'email.opened', createdAt: new Date(NOW).toISOString(), data: about })
    expect((await later(DAY + MINUTE)).advanced).toBe(2)
    const after = sent().slice(2).map((each) => `${each.to[0]}:${each.subject}`).sort()
    expect(after).toEqual(['ada@example.com:Thanks for reading', 'linus@example.com:Did you miss this?'])
    const steps = Object.fromEntries((await got(id)).body.stepStats.map((step: any) => [step.id, step]))
    expect(steps.welcome).toMatchObject({ sent: 2, opened: 1 })
    expect(steps.opened).toMatchObject({ entered: 2, yes: 1, no: 1 })
  })

  test('waits for an event that fits, and takes the other path when it does not come', async () => {
    const { built, event, runs, later, sent } = world()
    const id = await built({
      name: 'Cart',
      trigger: on('cart.abandoned'),
      steps: [
        {
          id: 'paid',
          kind: 'wait_for_event',
          event: 'order.paid',
          amount: 7,
          unit: 'days',
          conditions: [{ kind: 'data', field: 'cart', operator: 'equals', value: '{{cart}}' }],
          yes: 'big',
          no: 'remind',
        },
        { id: 'big', kind: 'condition', conditions: [{ kind: 'waited', event: 'order.paid', field: 'total', operator: 'greater_or_equal', value: 100 }], yes: 'vip', no: null },
        mail('vip', 'You are a VIP', null),
        mail('remind', 'Your cart is waiting', null),
      ],
    })
    await event('cart.abandoned', 'ada@example.com', { cart: 'c1' })
    await event('cart.abandoned', 'linus@example.com', { cart: 'c2' })
    expect((await runs(id, '?status=waiting')).length).toBe(2)
    expect((await event('order.paid', 'ada@example.com', { cart: 'other', total: 500 })).body.resumed).toBe(0)
    expect((await event('order.paid', 'ada@example.com', { cart: 'c1', total: 120 })).body.resumed).toBe(1)
    expect(sent().map((each) => each.subject)).toEqual(['You are a VIP'])
    const ada = (await runs(id)).find((run) => run.email === 'ada@example.com')
    expect(ada).toMatchObject({ status: 'completed' })
    expect((await later(7 * DAY + MINUTE)).advanced).toBe(1)
    expect(sent().map((each) => `${each.to[0]}:${each.subject}`)).toEqual(['ada@example.com:You are a VIP', 'linus@example.com:Your cart is waiting'])
  })

  test('lets a person in once at a time, once ever or every time, as the rule says', async () => {
    const { built, event, later, call } = world()
    const flow = (name: string, settings: Record<string, unknown>) =>
      built({ name, trigger: on(name), settings, steps: [mail('hi', 'Hi'), { id: 'pause', kind: 'delay', amount: 1, unit: 'days' }] })
    await flow('after', {})
    await flow('once', { reentry: 'once' })
    await flow('always', { reentry: 'always' })
    await flow('cooled', { reentryAfterDays: 3 })
    const started = async (name: string) => (await event(name, 'ada@example.com')).body.started
    expect([await started('after'), await started('after')]).toEqual([1, 0])
    expect([await started('once'), await started('once')]).toEqual([1, 0])
    expect([await started('always'), await started('always')]).toEqual([1, 1])
    expect([await started('cooled'), await started('cooled')]).toEqual([1, 0])
    await later(DAY + MINUTE)
    expect(await started('after')).toBe(1)
    expect(await started('once')).toBe(0)
    expect(await started('cooled')).toBe(0)
    await later(3 * DAY)
    expect(await started('cooled')).toBe(1)

    const keyed = { name: 'always', email: 'grace@example.com', idempotencyKey: 'signup-7' }
    const one = await call('POST', API_PATHS.DASHBOARD_EVENT_SEND, keyed)
    const again = await call('POST', API_PATHS.DASHBOARD_EVENT_SEND, keyed)
    expect(again.body).toEqual(one.body)
    expect(one.body.started).toBe(1)
  })

  test('pauses three ways: hold, finish and cancel', async () => {
    const { built, event, later, call, runs, sent, got } = world()
    const flow = (name: string) =>
      built({ name, trigger: on(name), steps: [{ id: 'pause', kind: 'delay', amount: 1, unit: 'days' }, mail('after', `After ${name}`)] })
    const pause = (id: string, runsMode?: string) =>
      call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PAUSE, { id }), runsMode ? { runs: runsMode } : undefined)
    const hold = await flow('hold')
    const finish = await flow('finish')
    const cancel = await flow('cancel')
    for (const name of ['hold', 'finish', 'cancel']) await event(name, 'ada@example.com')
    expect((await pause(hold)).body).toMatchObject({ status: 'paused', pausedReason: 'manual' })
    expect((await pause(finish, 'finish')).body.status).toBe('paused')
    expect((await pause(cancel, 'cancel')).body.status).toBe('paused')
    expect((await pause(cancel)).status).toBe(409)
    expect((await event('finish', 'linus@example.com')).body.started).toBe(0)

    await later(DAY + MINUTE)
    expect(sent().map((each) => each.subject)).toEqual(['After finish'])
    expect((await runs(hold))[0]).toMatchObject({ status: 'waiting', wakeAt: null })
    expect((await runs(finish))[0]).toMatchObject({ status: 'completed' })
    expect((await runs(cancel))[0]).toMatchObject({ status: 'canceled', reason: 'automation_stopped' })
    expect((await got(cancel)).body.stats).toMatchObject({ active: 0, canceled: 1 })

    const resumed = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_RESUME, { id: hold }))
    expect(resumed.body).toMatchObject({ status: 'active', pausedReason: null })
    expect((await later(MINUTE)).advanced).toBe(1)
    expect(sent().map((each) => each.subject)).toEqual(['After finish', 'After hold'])
    expect((await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_RESUME, { id: hold }))).status).toBe(409)
  })

  test('an exit event takes people out, wherever they are', async () => {
    const { built, event, runs, later, sent } = world()
    const id = await built({
      name: 'Nurture',
      trigger: on('trial.started'),
      settings: { exitOn: ['plan.upgraded'] },
      steps: [{ id: 'pause', kind: 'delay', amount: 3, unit: 'days' }, mail('offer', 'Upgrade today')],
    })
    await event('trial.started', 'ada@example.com')
    await event('trial.started', 'linus@example.com')
    expect((await event('plan.upgraded', 'ada@example.com')).body).toMatchObject({ started: 0, exited: 1 })
    const ada = (await runs(id)).find((run) => run.email === 'ada@example.com')
    expect(ada).toMatchObject({ status: 'exited', reason: 'goal' })
    await later(3 * DAY + MINUTE)
    expect(sent().map((each) => each.to[0])).toEqual(['linus@example.com'])
  })

  test('an event reads a few automations at a time, and reaches every one that listens, waits or ends on it', async () => {
    const { built, event, later, sent, store } = world()
    const many = 19
    for (let index = 0; index < many; index += 1) {
      await built({
        name: `Paid ${index}`,
        trigger: on('order.paid'),
        steps: [mail('thanks', `Thanks ${index}`)],
      })
    }
    await built({
      name: 'Waits',
      trigger: on('cart.left'),
      steps: [{ id: 'paid', kind: 'wait_for_event', event: 'order.paid', yes: 'good', no: null }, mail('good', 'Good')],
    })
    await built({
      name: 'Ends',
      trigger: on('cart.left'),
      settings: { exitOn: ['order.paid'] },
      steps: [{ id: 'pause', kind: 'delay', amount: 1, unit: 'days' }, mail('nudge', 'Still there?')],
    })
    expect((await event('cart.left', 'ada@example.com')).body.started).toBe(2)
    const read: number[] = []
    const { list, walk } = store
    store.list = async (collection, query) => {
      const page = await list(collection, query)
      if (collection === 'automations') read.push(page.rows.length)
      return page
    }
    store.walk = async (collection, given) => {
      const rows = await walk(collection, given)
      if (collection === 'automations') read.push(rows.length)
      return rows
    }
    expect((await event('order.paid', 'ada@example.com')).body).toMatchObject({
      started: many,
      resumed: 1,
      exited: 1,
    })
    expect(Math.max(...read)).toBe(8)
    for (let minute = 0; minute < 6; minute += 1) await later(MINUTE)
    await later(2 * DAY)
    expect(sent().map((each) => each.subject).toSorted()).toEqual(
      [...Array.from({ length: many }, (_, index) => `Thanks ${index}`), 'Good'].toSorted(),
    )
    expect(Math.max(...read)).toBe(8)
  })

  test('a minute keeps few automations in memory, however many of them have someone waiting', async () => {
    const { store, ports } = world()
    const session = automationSession(store, ports)
    for (let index = 0; index < 40; index += 1) {
      await automationOf(session, WORKSPACE, `au_${index}`)
      await flowOf(session, WORKSPACE, `au_${index}`, 1)
    }
    expect([session.automations.size, session.flows.size]).toEqual([6, 6])
    const again = automationOf(session, WORKSPACE, 'au_39')
    expect(automationOf(session, WORKSPACE, 'au_39')).toBe(again)
  })
})

describe.each(Object.keys(STORES))('what automations do to people on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('respects unsubscribes for marketing, and sends what always has to arrive', async () => {
    const { built, event, contact, sent, runs, call, later, store } = world()
    const news = await built({
      name: 'News',
      trigger: on('news.ready'),
      steps: [mail('one', 'News for {{first_name}}'), { id: 'pause', kind: 'delay', amount: 1, unit: 'days' }, mail('two', 'More news')],
    })
    await built({
      name: 'Receipts',
      trigger: on('order.paid'),
      settings: { respectUnsubscribes: false },
      steps: [mail('receipt', 'Your receipt')],
    })
    const ada = await contact('aud_01', 'ada@example.com', { firstName: 'Ada' })
    await contact('aud_01', 'linus@example.com', { status: 'unsubscribed' })
    expect((await event('news.ready', 'linus@example.com')).body.started).toBe(0)
    expect((await event('news.ready', 'ada@example.com')).body.started).toBe(1)
    const [first] = sent()
    expect(first.subject).toBe('News for Ada')
    expect(first.headers['List-Unsubscribe']).toMatch(/^<https:\/\/api\.opensend\.test\/v1\/unsubscribe\//)
    expect(first.html).toContain('Unsubscribe</a>')
    expect(first.stream).toBe('broadcast')
    const usage = async () => (await store.get('workspaces', WORKSPACE, WORKSPACE))!.usage
    const before = await usage()

    await call('PATCH', fillPath(API_PATHS.DASHBOARD_CONTACT, { id: ada.id }), { status: 'unsubscribed' })
    await later(DAY + MINUTE)
    expect(sent()).toHaveLength(1)
    expect((await runs(news))[0]).toMatchObject({ status: 'exited', reason: 'unsubscribed' })

    expect((await event('order.paid', 'linus@example.com')).body.started).toBe(1)
    const receipt = sent().at(-1)
    expect(receipt.subject).toBe('Your receipt')
    expect(receipt.headers?.['List-Unsubscribe']).toBeUndefined()
    expect(receipt.html).not.toContain('Unsubscribe')
    const after = await usage()
    expect(after.transactional! - before.transactional!).toBe(1)
    expect(after.marketing).toBe(before.marketing)
  })

  test('holds an email for the sending hours, and waits until a time of day', async () => {
    const { built, event, runs, later, sent, clock } = world()
    const id = await built({
      name: 'Office hours',
      trigger: on('lead.created'),
      settings: { timezone: 'Europe/Berlin', window: { days: ['mon', 'tue', 'wed', 'thu'], from: '09:00', to: '17:00' } },
      steps: [mail('hello', 'Hello'), { id: 'tuesday', kind: 'wait_until', time: '08:30', days: ['tue'] }, mail('again', 'Hello again')],
    })
    await event('lead.created', 'ada@example.com')
    expect(sent()).toHaveLength(0)
    const [held] = await runs(id)
    expect(held).toMatchObject({ status: 'waiting', stepId: 'hello' })
    expect(held.wakeAt).toBe('2026-11-30T08:00:00.000Z')
    clock.now = Date.parse('2026-11-30T08:01:00.000Z')
    await later(0)
    expect(sent().map((each) => each.subject)).toEqual(['Hello'])
    const [waiting] = await runs(id)
    expect(waiting).toMatchObject({ status: 'waiting', stepId: 'tuesday' })
    expect(waiting.wakeAt).toBe('2026-12-01T07:30:00.000Z')
    clock.now = Date.parse('2026-12-01T07:31:00.000Z')
    await later(0)
    expect(sent().map((each) => each.subject)).toEqual(['Hello'])
    expect((await runs(id))[0]).toMatchObject({ status: 'waiting', stepId: 'again', wakeAt: '2026-12-01T08:00:00.000Z' })
    clock.now = Date.parse('2026-12-01T08:00:30.000Z')
    await later(0)
    expect(sent().map((each) => each.subject)).toEqual(['Hello', 'Hello again'])
  })

  test('changes contacts and audiences, tells a webhook, and lets one automation start another', async () => {
    const { built, call, contact, posts, runs, store, sent } = world()
    const hook = await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/crm', events: ['automation.step'] })
    const lead = await built({
      name: 'Lead',
      trigger: on('lead.scored'),
      settings: { respectUnsubscribes: false },
      steps: [
        { id: 'mark', kind: 'update_contact', firstName: 'Ada', properties: { score: 5, source: '{{source}}', old: null }, subscription: 'subscribed' },
        { id: 'move', kind: 'add_to_audience', audienceId: 'aud_02' },
        { id: 'leave', kind: 'remove_from_audience', audienceId: 'aud_01' },
        { id: 'tell', kind: 'webhook', name: 'Tell the CRM', webhookId: hook.body.id },
      ],
    })
    await built({
      name: 'Joined updates',
      trigger: on('contact.joined', { audienceId: 'aud_02' }),
      steps: [mail('hi', 'Welcome to product updates, {{first_name}}')],
    })
    await built({
      name: 'Left the newsletter',
      trigger: on('contact.left', { audienceId: 'aud_01' }),
      settings: { respectUnsubscribes: false },
      steps: [mail('bye', 'You left the newsletter, {{first_name}}')],
    })
    const stray = await built({
      name: 'New in updates',
      trigger: on('contact.created', { audienceId: 'aud_02' }),
      steps: [mail('new', 'New here')],
    })
    const before = await store.get('audiences', WORKSPACE, 'aud_02')
    const old = await store.get('audiences', WORKSPACE, 'aud_01')
    const ada = await contact('aud_01', 'ada@example.com', { properties: { old: 'yes', plan: 'free' } })
    const receipt = await call('POST', API_PATHS.DASHBOARD_EVENT_SEND, { name: 'lead.scored', contactId: ada.id, data: { source: 'webinar' } })
    expect(receipt.body).toMatchObject({ started: 1, email: 'ada@example.com', contactId: ada.id })

    const [run] = await runs(lead)
    expect(run.status).toBe('completed')
    const detail = (await call('GET', fillPath(API_PATHS.DASHBOARD_RUN, { automationId: lead, id: run.id }))).body
    expect(detail.steps.map((step: any) => `${step.id}:${step.outcome}`)).toEqual(['mark:done', 'move:done', 'leave:done', 'tell:done'])
    const moved = await store.get('contacts', WORKSPACE, ada.id)
    expect(moved).toMatchObject({
      firstName: 'Ada',
      status: 'subscribed',
      audienceIds: ['aud_02'],
      properties: { plan: 'free', score: 5, source: 'webinar' },
    })
    expect(moved!.properties.old).toBeUndefined()
    expect((await store.get('audiences', WORKSPACE, 'aud_02'))!.contacts).toBe(before!.contacts + 1)
    expect((await store.get('audiences', WORKSPACE, 'aud_01'))!.contacts).toBe(old!.contacts)
    expect((await store.get('memberships', WORKSPACE, `aud_02.${ada.id}`))).toMatchObject({ email: 'ada@example.com', firstName: 'Ada' })
    expect(await store.get('memberships', WORKSPACE, `aud_01.${ada.id}`)).toBeNull()
    expect(await runs(stray)).toHaveLength(0)

    const [post] = posts
    expect(post!.headers['opensend-event']).toBe('automation.step')
    expect(post!.body.data).toMatchObject({ automationId: lead, step: 'Tell the CRM', email: 'ada@example.com', data: { source: 'webinar' } })
    expect(sent().map((each) => each.subject).sort()).toEqual([
      'Welcome to product updates, Ada',
      'You left the newsletter, Ada',
    ])
  })

  test('ends a run for good when its own step sets off its exit', async () => {
    const { built, contact, event, runs, got, sent } = world()
    const id = await built({
      name: 'Goodbye',
      trigger: on('account.closed'),
      settings: { exitOn: ['contact.unsubscribed'], respectUnsubscribes: false },
      steps: [{ id: 'stop', kind: 'update_contact', subscription: 'unsubscribed' }, mail('bye', 'Goodbye')],
    })
    await contact('aud_01', 'ada@example.com')
    await event('account.closed', 'ada@example.com')
    expect((await runs(id))[0]).toMatchObject({ status: 'exited', reason: 'goal' })
    expect(sent()).toHaveLength(0)
    expect((await got(id)).body.stats).toMatchObject({ entered: 1, exited: 1, active: 0, completed: 0 })
  })

  test('deletes the contact and ends there', async () => {
    const { built, contact, event, runs, store } = world()
    const id = await built({
      name: 'Forget me',
      trigger: on('privacy.erase'),
      steps: [{ id: 'erase', kind: 'delete_contact' }],
    })
    const ada = await contact('aud_03', 'ada@example.com')
    await event('privacy.erase', 'ada@example.com')
    expect(await store.get('contacts', WORKSPACE, ada.id)).toBeNull()
    expect((await runs(id))[0]).toMatchObject({ status: 'completed', contactId: null })
    expect((await event('privacy.erase', 'nobody@example.com')).body.started).toBe(1)
  })

  test('splits people in stable shares', async () => {
    const { built, event, got } = world()
    const id = await built({
      name: 'Experiment',
      trigger: on('experiment.start'),
      settings: { reentry: 'always' },
      steps: [{ id: 'half', kind: 'split', percent: 50, yes: 'a', no: 'b' }, mail('a', 'Variant A', null), mail('b', 'Variant B', null)],
    })
    for (let index = 0; index < 40; index += 1) await event('experiment.start', `person${index}@example.com`)
    const steps = Object.fromEntries((await got(id)).body.stepStats.map((step: any) => [step.id, step]))
    expect(steps.half.yes + steps.half.no).toBe(40)
    expect(steps.half.yes).toBeGreaterThan(8)
    expect(steps.half.no).toBeGreaterThan(8)
    expect(steps.a.sent).toBe(steps.half.yes)
  })

  test('runs for everyone in an audience on a schedule, and on a date of each contact', async () => {
    const { built, contact, later, sent, clock, got } = world()
    await contact('aud_03', 'ada@example.com', { firstName: 'Ada', properties: { trial_ends_at: '2026-12-05' } })
    await contact('aud_03', 'grace@example.com', { properties: { trial_ends_at: '2026-12-20T00:00:00Z' } })
    await contact('aud_03', 'linus@example.com', { status: 'unsubscribed', properties: { trial_ends_at: '2026-12-05' } })
    const digest = await built({
      name: 'Digest',
      trigger: { kind: 'schedule', audienceId: 'aud_03', every: 'day', time: '12:00' },
      steps: [mail('digest', 'Today for {{first_name}}')],
    })
    await built({
      name: 'Trial',
      trigger: { kind: 'date', audienceId: 'aud_03', property: 'trial_ends_at', offsetDays: -7, time: '09:00' },
      steps: [mail('remind', 'Your trial ends in a week')],
    })
    expect((await later(HOUR)).swept).toBe(0)
    clock.now = Date.parse('2026-11-27T12:00:30.000Z')
    const noon = await later(0)
    expect(noon).toMatchObject({ swept: 2, advanced: 2 })
    expect(sent().map((each) => `${each.to[0]}:${each.subject}`).sort()).toEqual(['ada@example.com:Today for Ada', 'grace@example.com:Today for'])
    clock.now = Date.parse('2026-11-28T09:00:30.000Z')
    expect(await later(0)).toMatchObject({ swept: 1, advanced: 1 })
    expect(sent().at(-1)).toMatchObject({ to: ['ada@example.com'], subject: 'Your trial ends in a week' })
    clock.now = Date.parse('2026-11-28T12:00:30.000Z')
    expect((await later(0)).swept).toBe(2)
    expect((await got(digest)).body.stats).toMatchObject({ entered: 4, completed: 4, sent: 4 })
  })

  test('walks the draft in a test run, without waiting, counting or touching anyone', async () => {
    const { call, contact, sent, store, got } = world()
    const made = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
      name: 'Onboarding',
      trigger: on('user.signed_up'),
      steps: [
        mail('hello', 'Hello {{first_name}}'),
        { id: 'pause', kind: 'delay', amount: 3, unit: 'days' },
        { id: 'mark', kind: 'update_contact', properties: { onboarded: true } },
        { id: 'paid', kind: 'wait_for_event', event: 'order.paid', yes: null, no: 'last' },
        mail('last', 'One more thing', null),
      ],
    })
    const ada = await contact('aud_01', 'ada@example.com', { firstName: 'Ada' })
    const test = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_TEST, { id: made.body.id }), { email: 'ada@example.com' })
    expect(test.status).toBe(200)
    expect(test.body).toMatchObject({ object: 'automation_run', status: 'completed', test: true, source: 'test', contactId: ada.id })
    expect(test.body.steps.map((step: any) => `${step.id}:${step.outcome}`)).toEqual(['hello:sent', 'pause:skipped', 'mark:skipped', 'paid:no', 'last:sent'])
    expect(sent().map((each) => each.subject)).toEqual(['[Test] Hello Ada', '[Test] One more thing'])
    expect((await store.get('contacts', WORKSPACE, ada.id))!.properties).toEqual({})
    const view = (await got(made.body.id)).body
    expect(view.status).toBe('draft')
    expect(view.stats).toMatchObject({ entered: 0, sent: 0, active: 0 })
    const listed = await call('GET', fillPath(API_PATHS.DASHBOARD_RUNS, { automationId: made.body.id }))
    expect(listed.body.data).toHaveLength(1)
    const empty = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, { name: 'Empty' })
    const refused = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_TEST, { id: empty.body.id }), { email: 'ada@example.com' })
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toContain('Add at least one step.')
  })

  test('pauses itself when a sender stops working, and goes on after the fix', async () => {
    const { built, event, store, got, runs, call, later, sent } = world()
    const id = await built({ name: 'Fragile', trigger: on('ping'), steps: [mail('hello', 'Hello')] })
    const domain = await store.get('domains', WORKSPACE, 'dom_01')
    await store.put('domains', { ...domain!, status: 'pending' })
    expect((await event('ping', 'ada@example.com')).body.started).toBe(1)
    expect(sent()).toHaveLength(0)
    const paused = (await got(id)).body
    expect(paused).toMatchObject({ status: 'paused', pausedReason: 'sender' })
    expect(paused.pausedDetail).toContain('not on a verified domain')
    expect((await runs(id))[0]).toMatchObject({ status: 'running', stepId: 'hello' })
    expect((await event('ping', 'linus@example.com')).body.started).toBe(0)
    await store.put('domains', domain!)
    await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_RESUME, { id }))
    expect((await later(MINUTE)).advanced).toBe(1)
    expect(sent().map((each) => each.to[0])).toEqual(['ada@example.com'])
    expect((await got(id)).body.stats).toMatchObject({ entered: 1, completed: 1, active: 0 })
  })

  test('fails the one run that lacks a value, and says which', async () => {
    const { built, event, runs, got, sent } = world()
    const id = await built({ name: 'Receipt', trigger: on('order.paid'), steps: [mail('receipt', 'Order {{order_id}}'), mail('more', 'More')] })
    await event('order.paid', 'ada@example.com')
    await event('order.paid', 'linus@example.com', { order_id: 1042 })
    const all = await runs(id)
    const failed = all.find((run) => run.email === 'ada@example.com')
    expect(failed).toMatchObject({ status: 'failed', reason: 'missing_variable' })
    expect(failed.detail).toContain('No value for order_id.')
    expect(sent().map((each) => each.subject)).toEqual(['Order 1042', 'More'])
    expect((await got(id)).body.stats).toMatchObject({ entered: 2, failed: 1, completed: 1, active: 0 })
  })

  test('uses a published template with values of its own', async () => {
    const { built, event, sent, call } = world()
    await built({
      name: 'Templated',
      trigger: on('order.paid'),
      steps: [{ id: 'receipt', kind: 'send_email', from: SENDER, template: 'monthly-receipt', variables: { MONTH: 'November', PRICE: '{{total}} EUR' } }],
    })
    await event('order.paid', 'ada@example.com', { total: 49 })
    expect(sent()[0]).toMatchObject({ subject: 'Your receipt for November', html: '<p>Total: 49 EUR</p>' })
    const draft = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
      name: 'Draft template',
      trigger: on('x'),
      steps: [{ id: 'digest', kind: 'send_email', from: SENDER, template: 'weekly-digest' }],
    })
    const refused = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id: draft.body.id }))
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toContain('no published template')
  })

  test('takes the sender, the reply address, the plain text and the defaults of its template', async () => {
    const { built, event, sent, call } = world()
    const path = fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: 'tmpl_04' })
    const bare = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
      name: 'No sender anywhere',
      trigger: on('order.paid'),
      steps: [{ id: 'receipt', kind: 'send_email', template: 'monthly-receipt' }],
    })
    expect(bare.body.problems.filter((problem: any) => problem.blocking)).toEqual([])
    const refused = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id: bare.body.id }))
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toContain('receipt')

    await call('PATCH', path, {
      text: 'Total: {{PRICE}}',
      from: SENDER,
      replyTo: 'billing@mail.example.com',
      defaults: { MONTH: 'this month', PRICE: 'nothing' },
    })
    await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: 'tmpl_04' }))
    await built({
      name: 'Templated sender',
      trigger: on('order.paid'),
      steps: [{ id: 'receipt', kind: 'send_email', template: 'monthly-receipt', variables: { PRICE: '{{total}} EUR' } }],
    })
    await event('order.paid', 'ada@example.com', { total: 49 })
    expect(sent()[0]).toMatchObject({
      from: SENDER,
      replyTo: 'billing@mail.example.com',
      subject: 'Your receipt for this month',
      html: '<p>Total: 49 EUR</p>',
      text: 'Total: 49 EUR',
    })
    await built({
      name: 'Own sender wins',
      trigger: on('order.refunded'),
      steps: [{ id: 'note', kind: 'send_email', from: 'Refunds <refunds@mail.example.com>', replyTo: 'refunds@mail.example.com', text: 'Refunded.', template: 'monthly-receipt' }],
    })
    await event('order.refunded', 'ada@example.com')
    expect(sent()[1]).toMatchObject({
      from: 'Refunds <refunds@mail.example.com>',
      replyTo: 'refunds@mail.example.com',
      subject: 'Your receipt for this month',
      html: '<p>Total: nothing</p>',
      text: 'Refunded.',
    })
  })

  test('gives an email the reply address of its step, then of its template, then of the workspace', async () => {
    const { built, event, sent, call } = world()
    await call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { replyTo: 'help@mail.example.com' })
    await built({ name: 'Plain', trigger: on('a.happened'), steps: [mail('one', 'One')] })
    await event('a.happened', 'ada@example.com')
    expect(sent()[0]).toMatchObject({ subject: 'One', replyTo: 'help@mail.example.com' })

    await built({
      name: 'Templated without one',
      trigger: on('b.happened'),
      steps: [{ id: 'two', kind: 'send_email', from: SENDER, template: 'monthly-receipt', variables: { MONTH: 'May', PRICE: '1' } }],
    })
    await event('b.happened', 'ada@example.com')
    expect(sent()[1]).toMatchObject({ subject: 'Your receipt for May', replyTo: 'help@mail.example.com' })

    await call('PATCH', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: 'tmpl_04' }), { replyTo: 'billing@mail.example.com' })
    await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: 'tmpl_04' }))
    await event('b.happened', 'grace@example.com')
    expect(sent()[2]).toMatchObject({ to: ['grace@example.com'], replyTo: 'billing@mail.example.com' })

    await built({ name: 'Its own', trigger: on('c.happened'), steps: [mail('three', 'Three', undefined, { replyTo: 'me@mail.example.com' })] })
    await event('c.happened', 'ada@example.com')
    expect(sent()[3]).toMatchObject({ subject: 'Three', replyTo: 'me@mail.example.com' })

    await call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { replyTo: '' })
    await event('a.happened', 'grace@example.com')
    expect(sent()[4]!.replyTo).toBeUndefined()
  })

  test('starts when a contact changes or subscribes again, and says what changed', async () => {
    const { built, call, contact, sent, runs } = world()
    const audience = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Customers' })).body
    const upgraded = await built({
      name: 'Upgraded',
      trigger: on('contact.updated', {
        conditions: [
          { kind: 'data', field: 'changed', operator: 'contains', value: 'plan' },
          { kind: 'contact', field: 'plan', operator: 'equals', value: 'pro' },
        ],
      }),
      steps: [mail('thanks', 'Thanks for upgrading, {{first_name}}')],
      settings: { reentry: 'always' },
    })
    const back = await built({ name: 'Welcome back', trigger: on('contact.subscribed'), steps: [mail('again', 'Good to have you back')] })
    const ada = await contact(audience.id, 'ada@example.com', { firstName: 'Ada', properties: { plan: 'free' } })
    const path = fillPath(API_PATHS.DASHBOARD_CONTACT, { id: ada.id })

    await call('PATCH', path, { lastName: 'Lovelace' })
    await call('PATCH', path, { properties: { plan: 'free' } })
    expect(sent()).toHaveLength(0)
    await call('PATCH', path, { properties: { plan: 'pro' } })
    expect(sent().map((each) => each.subject)).toEqual(['Thanks for upgrading, Ada'])
    const [run] = await runs(upgraded)
    expect(run).toMatchObject({ source: 'contact.updated', status: 'completed' })
    await call('PATCH', path, { properties: { seats: 3 } })
    expect(sent()).toHaveLength(1)

    await call('PATCH', path, { status: 'unsubscribed' })
    expect(await runs(back)).toHaveLength(0)
    await call('PATCH', path, { status: 'subscribed' })
    expect(sent().map((each) => each.subject)).toEqual(['Thanks for upgrading, Ada', 'Good to have you back'])
  })

  test('a step that updates a contact tells the automations that listen, and a chain of them ends', async () => {
    const { built, call, contact, event, sent, runs } = world()
    const audience = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Customers' })).body
    await contact(audience.id, 'ada@example.com', { properties: { visits: 0 } })
    await built({
      name: 'Marks the order',
      trigger: on('order.paid', { audienceId: audience.id }),
      steps: [{ id: 'mark', kind: 'update_contact', properties: { last_order: '{{order_id}}' } }],
    })
    const loop = await built({
      name: 'Counts every change',
      trigger: on('contact.updated'),
      steps: [
        { id: 'touch', kind: 'update_contact', properties: { touched: '{{email}} at {{changed}}' }, next: 'note' },
        mail('note', 'Something changed'),
      ],
      settings: { reentry: 'always', respectUnsubscribes: false },
    })
    await event('order.paid', 'ada@example.com', { order_id: '1042' })
    const started = await runs(loop)
    expect(started.length).toBeGreaterThan(0)
    expect(started.length).toBeLessThan(5)
    expect(sent().length).toBe(started.length)
  })

  test('waits for a date the event carries, a while before it, and never waits for one that has passed', async () => {
    const { built, call, event, sent, later, runs, clock } = world()
    const id = await built({
      name: 'Reminder',
      trigger: on('booking.made'),
      steps: [
        { id: 'hold', kind: 'wait_until', date: '{{starts_at}}', amount: 1, unit: 'days', before: true, next: 'remind' },
        mail('remind', 'Tomorrow: {{what}}'),
      ],
      settings: { reentry: 'always' },
    })
    await event('booking.made', 'ada@example.com', { starts_at: new Date(NOW + 3 * DAY).toISOString(), what: 'Haircut' })
    expect(sent()).toHaveLength(0)
    const [waiting] = await runs(id)
    expect(waiting).toMatchObject({ status: 'waiting', wakeAt: new Date(NOW + 2 * DAY).toISOString() })
    await later(2 * DAY - MINUTE)
    expect(sent()).toHaveLength(0)
    await later(2 * MINUTE)
    expect(sent().map((each) => each.subject)).toEqual(['Tomorrow: Haircut'])

    await event('booking.made', 'grace@example.com', { starts_at: new Date(NOW).toISOString(), what: 'Dentist' })
    expect(sent().map((each) => each.subject)).toEqual(['Tomorrow: Haircut', 'Tomorrow: Dentist'])
    await event('booking.made', 'linus@example.com', { what: 'Nothing' })
    const lost = (await runs(id)).find((each) => each.email === 'linus@example.com')
    expect(lost).toMatchObject({ status: 'failed', reason: 'missing_variable' })
    expect(sent()).toHaveLength(2)

    const day = await built({
      name: 'On the day',
      trigger: on('trial.started'),
      steps: [{ id: 'hold', kind: 'wait_until', date: '{{ends_on}}', time: '09:00', next: 'ends' }, mail('ends', 'Your trial ends today')],
      settings: { timezone: 'Europe/Berlin' },
    })
    const ends = new Date(NOW + 5 * DAY).toISOString().slice(0, 10)
    await event('trial.started', 'ada@example.com', { ends_on: ends })
    const [held] = await runs(day)
    expect(new Date(held.wakeAt).toISOString().slice(0, 10)).toBe(ends)
    expect(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit' }).format(new Date(held.wakeAt))).toBe('09:00')

    const seconds = await built({
      name: 'Unix time',
      trigger: on('renewal.due'),
      steps: [{ id: 'hold', kind: 'wait_until', date: '{{at}}', amount: 2, unit: 'hours', next: 'late' }, mail('late', 'Renewed')],
    })
    const due = Math.floor((clock.now + DAY) / 1000)
    await event('renewal.due', 'ada@example.com', { at: due })
    const [timed] = await runs(seconds)
    expect(Date.parse(timed.wakeAt)).toBe(due * 1000 + 2 * HOUR)

    const loose = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
      name: 'Half an offset',
      trigger: on('x'),
      steps: [{ id: 'hold', kind: 'wait_until', date: '{{at}}', amount: 2 }],
    })
    expect(loose.body.problems.map((problem: any) => problem.field)).toContain('unit')
    const bare = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, { name: 'Nothing to wait for', trigger: on('x'), steps: [{ id: 'hold', kind: 'wait_until' }] })
    expect(bare.body.problems.map((problem: any) => problem.field)).toContain('time')
  })

  test('never sends an email with no subject or no message', async () => {
    const { built, call, event, sent, got, runs } = world()
    const published = async (body: Record<string, unknown>) => {
      const made = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, body)
      await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: made.body.id }))
      return made.body.alias as string
    }
    const drafted = async (name: string, step: Record<string, unknown>) => {
      const made = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, { name, trigger: on(name), steps: [{ id: 'hi', kind: 'send_email', from: SENDER, ...step }] })
      return {
        id: made.body.id as string,
        publish: () => call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id: made.body.id })),
      }
    }

    const silent = await drafted('silent', { template: await published({ name: 'No subject', html: '<p>Hello</p>' }) })
    const refused = await silent.publish()
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toContain('no subject')
    await call('PATCH', fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id: silent.id }), {
      steps: [{ id: 'hi', kind: 'send_email', from: SENDER, template: 'no-subject', subject: 'Hello' }],
    })
    expect((await silent.publish()).body.status).toBe('active')

    const blank = await drafted('blank', { template: await published({ name: 'No message', subject: 'Hi' }) })
    const empty = await blank.publish()
    expect(empty.status).toBe(422)
    expect(empty.body.error.message).toContain('no message')

    const id = await built({
      name: 'Emptied later',
      trigger: on('order.paid'),
      steps: [{ id: 'receipt', kind: 'send_email', from: SENDER, template: 'monthly-receipt', variables: { MONTH: 'November', PRICE: '1' } }],
    })
    await call('PATCH', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: 'tmpl_04' }), { html: '' })
    await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: 'tmpl_04' }))
    await event('order.paid', 'ada@example.com')
    expect(sent()).toHaveLength(0)
    const held = (await got(id)).body
    expect(held).toMatchObject({ status: 'paused', pausedReason: 'template' })
    expect(held.pausedDetail).toContain('no subject or no message')
    expect(await runs(id)).toHaveLength(1)

    const quiet = await built({ name: 'Empty for one', trigger: on('note'), steps: [mail('note', '{{title}}')] })
    await event('note', 'ada@example.com', { title: ' ' })
    const [lost] = await runs(quiet)
    expect(lost).toMatchObject({ status: 'failed', reason: 'step_failed' })
    expect(sent()).toHaveLength(0)
  })

  test('a step sends an event of its own, which is recorded and starts what listens for it', async () => {
    const { built, call, event, sent, runs, run } = world()
    const listener = await built({ name: 'Listens', trigger: on('trial.converted'), steps: [mail('thanks', 'Welcome to {{plan}}')] })
    const sender = await built({
      name: 'Sends',
      trigger: on('order.paid'),
      steps: [
        { id: 'tell', kind: 'send_event', event: 'trial.converted', data: { plan: '{{plan}}', seats: 3 }, next: 'after' },
        mail('after', 'Receipt'),
      ],
    })
    const waiter = await built({
      name: 'Waits',
      trigger: on('signup'),
      steps: [{ id: 'hold', kind: 'wait_for_event', event: 'trial.converted', amount: 1, unit: 'days', yes: 'yay', no: null }, mail('yay', 'It arrived')],
    })
    await event('signup', 'ada@example.com')
    await event('order.paid', 'ada@example.com', { plan: 'Pro' })
    expect(sent().map((each) => each.subject).sort()).toEqual(['It arrived', 'Receipt', 'Welcome to Pro'])
    const [started] = await runs(listener)
    expect(started).toMatchObject({ source: 'trial.converted', status: 'completed' })
    expect((await runs(waiter))[0]).toMatchObject({ status: 'completed' })
    const [origin] = await runs(sender)
    expect((await run(sender, origin.id)).steps.map((step: any) => [step.id, step.outcome])).toEqual([['tell', 'done'], ['after', 'sent']])

    const seen = await call('GET', fillPath(API_PATHS.DASHBOARD_EVENT, { id: 'trial.converted' }))
    expect(seen.body).toMatchObject({ name: 'trial.converted', received: 1 })
    expect(seen.body.recent[0]).toMatchObject({ email: 'ada@example.com', data: { plan: 'Pro', seats: 3 }, started: 1, resumed: 1 })

    const tried = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_TEST, { id: sender }), { email: 'test@example.com', data: { plan: 'Pro' } })
    expect(tried.body.steps[0]).toMatchObject({ id: 'tell', outcome: 'skipped' })
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_EVENT, { id: 'trial.converted' }))).body.received).toBe(1)

    const reserved = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, { name: 'Reserved', trigger: on('x'), steps: [{ id: 'tell', kind: 'send_event', event: 'contact.created' }] })
    expect(reserved.body.problems.find((problem: any) => problem.field === 'event').message).toContain('built-in')
    const nameless = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, { name: 'Nameless', trigger: on('x'), steps: [{ id: 'tell', kind: 'send_event' }] })
    expect(nameless.body.problems.map((problem: any) => [problem.field, problem.code])).toContainEqual(['event', 'missing'])

    await call('POST', API_PATHS.DASHBOARD_EVENTS, { name: 'invoice.made', schema: { amount: 'number' } })
    const typed = await built({ name: 'Typed', trigger: on('go'), steps: [{ id: 'tell', kind: 'send_event', event: 'invoice.made', data: { amount: '{{amount}}' } }], settings: { reentry: 'always' } })
    await event('go', 'ada@example.com', { amount: 'lots' })
    expect((await runs(typed))[0]).toMatchObject({ status: 'failed', reason: 'step_failed' })
    await event('go', 'ada@example.com', { amount: '12' })
    const invoice = await call('GET', fillPath(API_PATHS.DASHBOARD_EVENT, { id: 'invoice.made' }))
    expect(invoice.body.received).toBe(1)
    expect(invoice.body.recent[0].data).toEqual({ amount: 12 })

    const loop = await built({ name: 'Loop', trigger: on('ping'), steps: [{ id: 'again', kind: 'send_event', event: 'ping' }], settings: { reentry: 'always' } })
    await event('ping', 'ada@example.com')
    const rounds = await runs(loop)
    expect(rounds.length).toBeGreaterThan(1)
    expect(rounds.length).toBeLessThan(6)
  })

  test('tries a failed run again from the step it failed at, and keeps the counts right', async () => {
    const { built, call, contact, event, sent, runs, run, got, tick } = world()
    const audience = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Customers' })).body
    const ada = await contact(audience.id, 'ada@example.com', { firstName: 'Ada' })
    const grace = await contact(audience.id, 'grace@example.com', { firstName: 'Grace' })
    const id = await built({
      name: 'Plan mail',
      trigger: on('plan.checked', { audienceId: audience.id }),
      steps: [mail('first', 'Hello'), mail('plan', 'Your plan is {{plan}}'), mail('last', 'Bye')],
    })
    const retry = (automationId: string, runId: string) =>
      call('POST', fillPath(API_PATHS.DASHBOARD_RUN_RETRY, { automationId, id: runId }))
    const counts = async () => {
      const view = (await got(id)).body
      const steps = Object.fromEntries(view.stepStats.map((step: any) => [step.id, step]))
      return { stats: view.stats, plan: steps.plan }
    }
    const setPlan = (person: any) =>
      call('PATCH', fillPath(API_PATHS.DASHBOARD_CONTACT, { id: person.id }), { properties: { plan: 'Pro' } })

    await event('plan.checked', 'ada@example.com')
    expect(sent().map((each) => each.subject)).toEqual(['Hello'])
    const [failed] = await runs(id)
    expect(failed).toMatchObject({ status: 'failed', reason: 'missing_variable' })
    const before = await counts()
    expect(before.stats).toMatchObject({ entered: 1, active: 0, failed: 1, completed: 0, sent: 1 })
    expect(before.plan).toMatchObject({ entered: 1, failed: 1 })

    const again = await retry(id, failed.id)
    expect(again.status).toBe(200)
    expect(again.body).toMatchObject({ id: failed.id, status: 'failed', reason: 'missing_variable' })
    expect(await counts()).toEqual(before)
    expect(sent()).toHaveLength(1)

    await setPlan(ada)
    const done = await retry(id, failed.id)
    expect(done.body).toMatchObject({ status: 'completed', reason: null })
    expect(sent().map((each) => each.subject)).toEqual(['Hello', 'Your plan is Pro', 'Bye'])
    expect(done.body.steps.map((step: any) => [step.id, step.outcome])).toEqual([
      ['first', 'sent'],
      ['plan', 'failed'],
      ['plan', 'failed'],
      ['plan', 'sent'],
      ['last', 'sent'],
    ])
    const after = await counts()
    expect(after.stats).toMatchObject({ entered: 1, active: 0, failed: 0, completed: 1, sent: 3 })
    expect(after.plan).toMatchObject({ entered: 1, failed: 0, done: 1, sent: 1 })

    const over = await retry(id, failed.id)
    expect(over.status).toBe(409)
    expect(over.body.error.code).toBe('run_not_failed')
    expect((await retry('auto_none', failed.id)).status).toBe(404)

    await event('plan.checked', 'grace@example.com')
    const lost = (await runs(id)).find((each) => each.email === 'grace@example.com')
    expect(lost.status).toBe('failed')
    await setPlan(grace)
    await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PAUSE, { id }), { runs: 'hold' })
    const parked = await retry(id, lost.id)
    expect(parked.body).toMatchObject({ status: 'running', wakeAt: null })
    expect((await counts()).stats).toMatchObject({ active: 1, failed: 0 })
    expect(sent()).toHaveLength(4)
    await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_RESUME, { id }))
    await tick()
    expect((await run(id, lost.id)).status).toBe('completed')
    expect(sent().map((each) => each.subject).slice(4)).toEqual(['Your plan is Pro', 'Bye'])
    expect((await counts()).stats).toMatchObject({ entered: 2, active: 0, failed: 0, completed: 2, sent: 6 })
  })

  test('says of a step whose service never answered that it could not be reached, once it is given up', async () => {
    const { api, built, event, later, runs, run, sent } = world()
    const id = await built({ name: 'Receipt', trigger: on('order.paid'), steps: [mail('receipt', 'Your receipt')] })
    api.state.down = true
    await event('order.paid', 'ada@example.com')
    for (const minutes of [5, 15]) await later(minutes * MINUTE + 1)
    const [going] = await runs(id)
    expect(going.status).toBe('running')
    await later(HOUR + 1)
    const detail = 'The sending provider could not be reached.'
    expect(await run(id, going.id)).toMatchObject({ status: 'failed', detail, steps: [{ outcome: 'failed', detail }] })
    expect(sent()).toHaveLength(0)
  })

  test('a branch takes the first path that holds, or the otherwise path', async () => {
    const { built, call, event, sent, runs, run, got } = world()
    const plan = (value: string) => [{ kind: 'data', field: 'plan', operator: 'equals', value }]
    const id = await built({
      name: 'By plan',
      trigger: on('plan.changed'),
      steps: [
        {
          id: 'plan',
          kind: 'branch',
          branches: [
            { name: 'Pro', conditions: plan('pro'), to: 'pro' },
            { name: 'Team', conditions: plan('team'), to: 'team' },
            { name: 'Big', match: 'any', conditions: [{ kind: 'data', field: 'seats', operator: 'greater_than', value: 10 }, ...plan('max')], to: 'big' },
          ],
          no: 'other',
        },
        mail('pro', 'Welcome to Pro', null),
        mail('team', 'Welcome to Team', null),
        mail('big', 'A big one', null),
        mail('other', 'Thanks anyway', null),
      ],
      settings: { reentry: 'always' },
    })
    await event('plan.changed', 'ada@example.com', { plan: 'team' })
    await event('plan.changed', 'grace@example.com', { plan: 'pro', seats: 50 })
    await event('plan.changed', 'linus@example.com', { plan: 'free', seats: 50 })
    await event('plan.changed', 'alan@example.com', { plan: 'free' })
    expect(sent().map((each) => each.subject)).toEqual(['Welcome to Team', 'Welcome to Pro', 'A big one', 'Thanks anyway'])

    const all = await runs(id)
    const stepsOf = async (email: string) => (await run(id, all.find((each) => each.email === email).id)).steps
    expect((await stepsOf('ada@example.com'))[0]).toMatchObject({ id: 'plan', kind: 'branch', outcome: 'yes', detail: 'Took the path Team.' })
    expect((await stepsOf('grace@example.com'))[0]).toMatchObject({ outcome: 'yes', detail: 'Took the path Pro.' })
    expect((await stepsOf('alan@example.com')).map((step: any) => [step.id, step.outcome])).toEqual([['plan', 'no'], ['other', 'sent']])
    const counts = Object.fromEntries((await got(id)).body.stepStats.map((step: any) => [step.id, step]))
    expect(counts.plan).toMatchObject({ yes: 3, no: 1 })

    const open = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
      name: 'Open ends',
      trigger: on('x'),
      steps: [{ id: 'pick', kind: 'branch', branches: [{ name: 'One', conditions: plan('a') }, { name: 'Two', conditions: plan('b') }] }, mail('after', 'After')],
    })
    expect(open.body.steps[0]).toMatchObject({ no: null, branches: [{ name: 'One', to: null }, { name: 'Two', to: null }] })
    expect(open.body.steps[0].next).toBeUndefined()
    expect(open.body.problems.map((problem: any) => `${problem.step}:${problem.code}`)).toEqual(['after:unreachable'])

    const bad = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
      name: 'Bad branches',
      trigger: on('x'),
      steps: [
        { id: 'one', kind: 'branch', branches: [{ name: 'Only', conditions: plan('a') }], no: 'two' },
        {
          id: 'two',
          kind: 'branch',
          branches: [
            { name: '', conditions: plan('a') },
            { name: 'Same', conditions: [] },
            { name: 'same', conditions: [{ kind: 'data', field: 'plan' }], to: 'nowhere' },
            { name: 'Back', conditions: plan('b'), to: 'three' },
          ],
        },
        { id: 'three', kind: 'delay', amount: 1, unit: 'days', next: 'two' },
      ],
    })
    const problems = bad.body.problems.map((problem: any) => `${problem.step}:${problem.field}:${problem.code}`)
    expect(problems).toContain('one:branches:invalid')
    expect(problems).toContain('two:branches.0.name:missing')
    expect(problems).toContain('two:branches.1.conditions:missing')
    expect(problems).toContain('two:branches.2.name:invalid')
    expect(problems).toContain('two:branches.2.conditions.0.operator:missing')
    expect(problems).toContain('two:branches.2.to:unknown_step')
    expect(problems).toContain('two:branches.3.to:loop')
    expect(problems).toContain('three:next:loop')
    expect((await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id: bad.body.id }))).status).toBe(422)
    const many = Array.from({ length: 9 }, (_, index) => ({ name: `Path ${index}`, conditions: plan('a') }))
    expect((await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, { name: 'Too many', trigger: on('x'), steps: [{ id: 'pick', kind: 'branch', branches: many }] })).status).toBe(422)
  })

  test('starts from what happens to mail: a bounce, and a message that arrives', async () => {
    const { api, built, call, contact, told, store, sent, runs } = world()
    const bounce = await built({
      name: 'Bounce cleanup',
      trigger: on('email.bounced'),
      settings: { respectUnsubscribes: false },
      steps: [{ id: 'stop', kind: 'update_contact', subscription: 'unsubscribed', properties: { bounced: true } }],
    })
    const reply = await built({
      name: 'Auto reply',
      trigger: on('email.received'),
      settings: { respectUnsubscribes: false },
      steps: [mail('thanks', 'We got your message', null, { html: '<p>About: {{subject}}</p>' })],
    })
    const ada = await contact('aud_01', 'ada@example.com')
    const letter = await call('POST', API_PATHS.DASHBOARD_EMAILS, { from: SENDER, to: 'ada@example.com', subject: 'Hi', text: 'Hello' })
    const row = await store.get('emails', WORKSPACE, letter.body.id)
    await told({ id: 'evt_b1', type: 'email.bounced', createdAt: new Date().toISOString(), data: { emailId: row!.providerId, recipients: ['ada@example.com'], diagnostic: '550 no such user' } })
    expect((await runs(bounce))[0]).toMatchObject({ status: 'completed', source: 'email.bounced', email: 'ada@example.com' })
    expect(await store.get('contacts', WORKSPACE, ada.id)).toMatchObject({ status: 'unsubscribed', properties: { bounced: true } })

    await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'in.acme.test' })
    const asks = (serial: number) =>
      told({
        id: `evt_r${serial}`,
        type: 'email.routed',
        createdAt: new Date().toISOString(),
        data: { routedMessageId: `rm_${serial}`, messageId: `<m${serial}@sender.test>`, from: 'Grace@Sender.test', to: 'support@in.acme.test', recipient: 'support@in.acme.test', subject: 'Invoice?', content: { text: 'Hello' } },
      })
    await asks(1)
    expect((await runs(reply))[0]).toMatchObject({ status: 'completed', email: 'grace@sender.test', source: 'email.received' })
    const answer = sent().at(-1)
    expect(answer).toMatchObject({ to: ['grace@sender.test'], subject: 'We got your message' })
    expect(answer.message).toContain('<p>About: Invoice?</p>')
    expect(answer.headers).toMatchObject({
      'Auto-Submitted': 'auto-replied',
      'In-Reply-To': '<m1@sender.test>',
      References: '<m1@sender.test>',
    })

    api.state.rawMissing = true
    await asks(2)
    expect(sent().at(-1)).toMatchObject({ html: '<p>About: Invoice?</p>', headers: { 'Auto-Submitted': 'auto-replied' } })
  })

  const arrivals = (told: (payload: unknown) => Promise<unknown>) => {
    let serial = 0
    return (from: string, to: string) => {
      serial += 1
      return told({
        id: `evt_in_${serial}`,
        type: 'email.routed',
        createdAt: new Date().toISOString(),
        data: { routedMessageId: `rm_${serial}`, messageId: `<m${serial}@sender.test>`, from, to, recipient: to, subject: 'Help', content: { text: 'Hello' } },
      })
    }
  }

  const receiving = async (given: ReturnType<typeof world>) => {
    await given.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'in.acme.test' })
    return arrivals(given.told)
  }

  test('one mail that claims to come from the workspace itself does not make it answer itself for ever', async () => {
    const given = world()
    const { built, sent, contact, runs } = given
    const arrives = await receiving(given)
    const tag = { id: 'tag', kind: 'update_contact', properties: { wrote: true } }
    const reply = await built({ name: 'Auto reply', trigger: on('email.received'), steps: [mail('thanks', 'We got it', 'tag'), tag] })
    await contact('aud_01', 'hello@mail.example.com')
    await arrives('hello@mail.example.com', 'support@in.acme.test')
    for (let round = 0; round < 40 && sent().length > round; round += 1) {
      await arrives('hello@mail.example.com', sent().at(-1).to[0])
    }
    expect(sent()).toHaveLength(4)
    expect((await runs(reply))[0]).toMatchObject({ status: 'completed', email: 'hello@mail.example.com' })
  })

  test('a mail an automation sends to an address it receives at is part of the same chain', async () => {
    const given = world()
    const { built, sent } = given
    const arrives = await receiving(given)
    await built({ name: 'Pass on', trigger: on('email.received'), steps: [mail('pass', 'New mail', null, { to: 'Team <team@in.acme.test>' })] })
    await arrives('grace@sender.test', 'support@in.acme.test')
    for (let round = 0; round < 12 && sent().length > round; round += 1) {
      await arrives('hello@mail.example.com', 'team@in.acme.test')
    }
    expect(sent()).toHaveLength(4)
    await arrives('grace@sender.test', 'support@in.acme.test')
    expect(sent()).toHaveLength(5)
  })

  test('two automatic answers stop writing to each other, and the rest of the run goes on', async () => {
    const given = world()
    const { built, sent, runs, later, contact, store } = given
    const arrives = await receiving(given)
    const tag = { id: 'tag', kind: 'update_contact', properties: { wrote: true } }
    const reply = await built({ name: 'Auto reply', trigger: on('email.received'), steps: [mail('thanks', 'We got it', 'tag'), tag] })
    const robot = await contact('aud_01', 'robot@sender.test')
    for (let round = 0; round < 25; round += 1) await arrives('robot@sender.test', 'support@in.acme.test')
    expect(sent()).toHaveLength(10)
    expect(sent()[0].headers).toMatchObject({ 'Auto-Submitted': 'auto-replied' })
    const [last] = await runs(reply)
    expect(last).toMatchObject({ status: 'completed', email: 'robot@sender.test' })
    expect(await store.get('contacts', WORKSPACE, robot.id)).toMatchObject({ properties: { wrote: true } })
    expect((await store.list('inbound', { workspaceId: WORKSPACE, limit: 50, offset: 0, filters: { from: 'robot@sender.test' } })).total).toBe(25)
    await arrives('grace@sender.test', 'support@in.acme.test')
    expect(sent()).toHaveLength(11)
    await later(2 * HOUR)
    await arrives('robot@sender.test', 'support@in.acme.test')
    expect(sent()).toHaveLength(12)
    for (let hour = 0; hour < 5; hour += 1) {
      await later(2 * HOUR)
      for (let round = 0; round < 6; round += 1) await arrives('robot@sender.test', 'support@in.acme.test')
    }
    expect(sent().filter((each) => each.to[0] === 'robot@sender.test')).toHaveLength(20)
    await later(24 * HOUR)
    await arrives('robot@sender.test', 'support@in.acme.test')
    expect(sent()).toHaveLength(22)
  })

  test('long sweeps leave the runs of the same minute their time, and go on in the next', async () => {
    const { store, ports, clock, built, contact, event, sent, runs } = world()
    await contact('aud_03', 'ada@example.com', { properties: { trial_ends_at: '2026-12-05' } })
    const dated: string[] = []
    for (let index = 0; index < 8; index += 1) {
      dated.push(
        await built({
          name: `Trial ${index}`,
          trigger: { kind: 'date', audienceId: 'aud_03', property: 'trial_ends_at', offsetDays: -7, time: '09:00' },
          steps: [mail('remind', `Trial ${index}`)],
        }),
      )
    }
    const receipt = await built({ name: 'Receipt', trigger: on('order.paid'), steps: [{ id: 'pause', kind: 'delay', amount: 1, unit: 'minutes' }, mail('receipt', 'Your receipt')] })
    clock.now = Date.parse('2026-11-28T08:59:30.000Z')
    await event('order.paid', 'grace@example.com')
    clock.now = Date.parse('2026-11-28T09:00:40.000Z')
    const walk = store.walk.bind(store)
    const list = store.list.bind(store)
    const slowly = (collection: string) => {
      if (collection === 'memberships' || collection === 'contacts') clock.now += 6_000
    }
    store.walk = (async (collection: string, ...rest: unknown[]) => {
      slowly(collection)
      return (walk as any)(collection, ...rest)
    }) as typeof store.walk
    store.list = (async (collection: string, ...rest: unknown[]) => {
      slowly(collection)
      return (list as any)(collection, ...rest)
    }) as typeof store.list
    const begun = clock.now
    const first = await advanceAutomations(store, ports)
    expect(first.swept).toBeGreaterThan(0)
    expect(first.swept).toBeLessThan(8)
    expect(clock.now - begun).toBeLessThan(60_000)
    expect(sent().map((each) => each.subject)).toContain('Your receipt')
    expect((await runs(receipt))[0].status).toBe('completed')
    store.walk = walk
    store.list = list
    const waiting = await store.getMany('automation_states', WORKSPACE, dated)
    expect(waiting.filter((state) => state.dueAt === Date.parse('2026-11-28T09:00:00.000Z'))).toHaveLength(8 - first.swept)
    for (let minute = 0; minute < 3; minute += 1) {
      clock.now += MINUTE
      await advanceAutomations(store, ports)
    }
    expect(sent().map((each) => each.subject).toSorted()).toEqual([...dated.map((_, index) => `Trial ${index}`), 'Your receipt'])
  })

  test('says before it is published that a step takes one address, and lets a value fill it', async () => {
    const { call } = world()
    const steps = (extra: Record<string, unknown>) => ({ steps: [mail('hi', 'Hi', null, extra)] })
    const made = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, { name: 'Tell the team', trigger: on('go'), ...steps({ to: 'team@example.com, sales@example.com' }) })
    const wrong = (field: string) => [expect.objectContaining({ step: 'hi', field, blocking: true, message: 'This takes one email address. Add a step for each further one.' })]
    expect(made.body.problems).toEqual(wrong('to'))
    const path = fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id: made.body.id })
    const publish = fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id: made.body.id })
    const refusedNow = await call('POST', publish)
    expect({ status: refusedNow.status, code: refusedNow.body.error.code }).toEqual({ status: 422, code: 'automation_incomplete' })
    expect((await call('PATCH', path, steps({ replyTo: 'nobody' }))).body.problems).toEqual(wrong('replyTo'))
    for (const extra of [{ to: 'Team <team@example.com>' }, { to: '{{owner}}' }, { to: '{{owner}}@example.com', replyTo: 'Ben @ Acme, Inc. <ben@example.com>' }, {}]) {
      expect((await call('PATCH', path, steps(extra))).body.problems).toEqual([])
      expect((await call('POST', publish)).status).toBe(200)
    }
  })

  test('an answer is known again wherever it arrives, in whichever workspace', async () => {
    const { store, ports, clock } = world()
    const way = { from: 'Support <support@one.example>', to: 'help@two.example' }
    await echoExpected(store, ports, way, 2)
    expect(await depthOfReceived(store, ports, { from: 'support@one.example', to: 'help@two.example' })).toBe(2)
    expect(await depthOfReceived(store, ports, { from: 'help@two.example', to: 'support@one.example' })).toBe(0)
    expect(await depthOfReceived(store, ports, { from: 'someone@one.example', to: 'help@two.example' })).toBe(0)
    clock.now += 24 * HOUR
    expect(await depthOfReceived(store, ports, way)).toBe(0)
  })

  test('mail of an automation that answers nothing is not marked as an answer', async () => {
    const { built, event, sent } = world()
    await built({ name: 'Welcome', trigger: on('go'), steps: [mail('hi', 'Hi')] })
    await event('go', 'ada@example.com')
    expect(sent()[0].headers ?? {}).not.toHaveProperty('Auto-Submitted')
  })

  test('stops a chain of automations that keep starting each other', async () => {
    const { built, event, told, store, sent } = world()
    await built({ name: 'First', trigger: on('go'), settings: { reentry: 'always' }, steps: [mail('one', 'One')] })
    await built({ name: 'Echo', trigger: on('email.delivered'), settings: { reentry: 'always' }, steps: [mail('echo', 'Echo')] })
    await event('go', 'ada@example.com')
    for (let round = 0; round < 8; round += 1) {
      const emails = await store.list('emails', { workspaceId: WORKSPACE, limit: 50, offset: 0 })
      const fresh = emails.rows.filter((row) => row.status !== 'delivered')
      for (const row of fresh) {
        await told({ id: `evt_d_${row.id}`, type: 'email.delivered', createdAt: new Date().toISOString(), data: { emailId: row.providerId, recipients: row.to } })
      }
    }
    expect(sent().map((each) => each.subject)).toEqual(['One', 'Echo', 'Echo', 'Echo'])
  })

  test('one event does not grow into thousands of runs, and only the person it is about is held back', async () => {
    const { built, event, store, later, runs, run, clock } = world()
    const again = (name: string) => ({ id: name, kind: 'send_event', event: 'x', data: { from: name } })
    const id = await built({
      name: 'Multiplies',
      trigger: on('x'),
      settings: { reentry: 'always' },
      steps: Array.from({ length: 60 }, (_, index) => again(`s${index}`)),
    })
    await event('x', 'ada@example.com')
    for (let minute = 0; minute < 12; minute += 1) await later(MINUTE)
    const held = async (collection: DashboardCollection) =>
      (await store.list(collection, { workspaceId: WORKSPACE, limit: 1, offset: 0 })).total
    const grown = { runs: await held('automation_runs'), events: await held('event_logs') }
    expect(grown.runs + grown.events).toBeGreaterThan(50)
    expect(grown.runs + grown.events).toBeLessThan(120)
    const all = await runs(id, '?limit=100')
    expect(all.every((each) => each.status === 'completed')).toBe(true)
    const last = await run(id, all.at(-1).id)
    expect(last.steps.at(-1)).toMatchObject({ outcome: 'skipped' })
    expect(last.steps.at(-1).detail).toContain('100 events and runs for this person')

    const linus = await event('x', 'linus@example.com')
    expect(linus.body.started).toBe(1)
    for (let minute = 0; minute < 3; minute += 1) await later(MINUTE)
    expect((await held('event_logs')) - grown.events).toBeGreaterThan(10)

    clock.now += 2 * HOUR
    const before = await held('event_logs')
    await event('x', 'ada@example.com')
    await later(MINUTE)
    expect((await held('event_logs')) - before).toBeGreaterThan(10)
  })

  test('two flows of one person never go at once, so together they keep to a cap', async () => {
    const { built, event, store, ports, clock } = world()
    const busy = new Map<string, number>()
    let most = 0
    let people = 0
    const deliver = ports.deliver!
    const watched: DashboardPorts = {
      ...ports,
      deliver: async (letter, tracking) => {
        const [to = ''] = letter.email.to
        busy.set(to, (busy.get(to) ?? 0) + 1)
        most = Math.max(most, busy.get(to) ?? 0)
        people = Math.max(people, [...busy.values()].filter((count) => count > 0).length)
        await new Promise((resolve) => setTimeout(resolve, 2))
        busy.set(to, (busy.get(to) ?? 0) - 1)
        return deliver(letter, tracking)
      },
    }
    for (const name of ['One', 'Two', 'Three']) {
      await built({ name, trigger: on('go'), steps: [{ id: 'pause', kind: 'delay', amount: 1, unit: 'minutes' }, mail('hi', name)] })
    }
    for (const address of ['ada@example.com', 'linus@example.com', 'grace@example.com']) await event('go', address)
    clock.now += 2 * MINUTE
    expect((await advanceAutomations(store, watched)).advanced).toBe(9)
    expect(most).toBe(1)
    expect(people).toBeGreaterThan(1)
  })

  test('counts every step of a long flow, however many moved in one minute', async () => {
    const { built, event, store, later } = world()
    const id = await built({
      name: 'Long',
      trigger: on('go'),
      steps: [
        { id: 'pause', kind: 'delay', amount: 1, unit: 'minutes' },
        ...Array.from({ length: 150 }, (_, index) => ({ id: `s${index}`, kind: 'update_contact', properties: { plan: `p${index}` } })),
      ],
    })
    const other = await built({ name: 'Short', trigger: on('go'), steps: [{ id: 'pause', kind: 'delay', amount: 1, unit: 'minutes' }, mail('hi', 'Hi')] })
    for (let index = 0; index < 6; index += 1) {
      await event('go', `person${index}@example.com`)
      if (index < 5) await later(MINUTE)
    }
    for (let minute = 0; minute < 8; minute += 1) await later(MINUTE)
    const state = await store.get('automation_states', WORKSPACE, id)
    expect(state?.completed).toBe(6)
    expect(Object.keys(state?.steps ?? {})).toHaveLength(151)
    expect(Object.values(state?.steps ?? {}).every((step) => Object.values(step).includes(6))).toBe(true)
    expect((await store.get('automation_states', WORKSPACE, other))?.completed).toBe(6)
  })

  test('runs there was no time for are handed back at once, for the next minute', async () => {
    const { built, event, store, ports, clock } = world()
    const id = await built({ name: 'Slow', trigger: on('go'), steps: [{ id: 'pause', kind: 'delay', amount: 1, unit: 'minutes' }, mail('hi', 'Hi')] })
    for (let index = 0; index < 30; index += 1) await event('go', `person${index}@example.com`)
    clock.now += 2 * MINUTE
    const deliver = ports.deliver!
    const slow: DashboardPorts = {
      ...ports,
      deliver: async (letter, tracking) => {
        clock.now += 10_000
        return deliver(letter, tracking)
      },
    }
    const first = await advanceAutomations(store, slow)
    expect(first.advanced).toBeLessThan(12)
    const waiting = async () =>
      (await store.list('automation_runs', { workspaceId: WORKSPACE, filters: { status: 'waiting' }, limit: 100, offset: 0 })).rows
    const left = await waiting()
    expect(left).toHaveLength(30 - first.advanced)
    expect(left.every((row) => row.dueAt !== null && row.dueAt <= clock.now)).toBe(true)
    expect((await advanceAutomations(store, ports)).advanced).toBe(30 - first.advanced)
    expect(await waiting()).toHaveLength(0)
    expect((await store.get('automation_states', WORKSPACE, id))?.completed).toBe(30)
  })

  test('keeps the runs, and takes one person out when asked', async () => {
    const { built, event, call, runs, later, sent, got } = world()
    const id = await built({ name: 'Slow', trigger: on('start'), steps: [{ id: 'pause', kind: 'delay', amount: 1, unit: 'hours' }, mail('after', 'After')] })
    const other = await built({ name: 'Other', trigger: on('other'), steps: [mail('x', 'X')] })
    await event('start', 'ada@example.com', { plan: 'pro' })
    await event('start', 'linus@example.com')
    expect((await runs(id, '?q=linus'))).toHaveLength(1)
    expect((await runs(id, '?status=completed'))).toHaveLength(0)
    const ada = (await runs(id)).find((run) => run.email === 'ada@example.com')
    const path = { automationId: id, id: ada.id }
    const detail = await call('GET', fillPath(API_PATHS.DASHBOARD_RUN, path))
    expect(detail.body).toMatchObject({ data: { plan: 'pro' }, status: 'waiting' })
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_RUN, { automationId: other, id: ada.id }))).status).toBe(404)
    const cancelled = await call('POST', fillPath(API_PATHS.DASHBOARD_RUN_CANCEL, path))
    expect(cancelled.body).toMatchObject({ status: 'canceled', reason: 'canceled', stepId: null })
    expect((await call('POST', fillPath(API_PATHS.DASHBOARD_RUN_CANCEL, path))).body.error.code).toBe('run_ended')
    await later(HOUR + MINUTE)
    expect(sent().map((each) => each.to[0])).toEqual(['linus@example.com'])
    expect((await got(id)).body.stats).toMatchObject({ entered: 2, canceled: 1, completed: 1, active: 0 })
    expect((await event('start', 'ada@example.com')).body.started).toBe(1)
  })

  test('enrols a person by hand, under the same rule for entering again', async () => {
    const { built, call, contact } = world()
    const draft = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, { name: 'Draft', trigger: { kind: 'manual' }, steps: [mail('a', 'A')] })
    const enroll = (id: string, body: Record<string, unknown>) => call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_ENROLL, { id }), body)
    expect((await enroll(draft.body.id, { email: 'ada@example.com' })).body.error.code).toBe('automation_off')
    const id = await built({ name: 'By hand', trigger: { kind: 'manual' }, steps: [mail('a', 'Hi {{first_name}}'), { id: 'pause', kind: 'delay', amount: 1, unit: 'days' }] })
    const ada = await contact('aud_01', 'ada@example.com', { firstName: 'Ada' })
    const run = await enroll(id, { contactId: ada.id, data: { plan: 'pro' } })
    expect(run.body).toMatchObject({ object: 'automation_run', status: 'waiting', source: 'manual', email: 'ada@example.com', contactId: ada.id })
    expect((await enroll(id, { email: 'ada@example.com' })).body.error.code).toBe('run_exists')
    expect((await enroll(id, {})).body.error.code).toBe('person_missing')
    expect((await enroll(id, { contactId: 'con_nobody' })).body.error.code).toBe('contact_missing')
  })

  test('defines events, checks their data, and shows what was received', async () => {
    const { call, event } = world()
    const defined = await call('POST', API_PATHS.DASHBOARD_EVENTS, { name: 'order.paid', schema: { total: 'number', paid_at: 'date', gift: 'boolean' } })
    expect(defined.body).toMatchObject({ object: 'event', id: 'evt_order.paid', name: 'order.paid', received: 0 })
    expect((await call('POST', API_PATHS.DASHBOARD_EVENTS, { name: 'order.paid' })).body.error.code).toBe('event_taken')
    expect((await call('POST', API_PATHS.DASHBOARD_EVENTS, { name: 'email.opened' })).status).toBe(422)
    const wrong = await event('order.paid', 'ada@example.com', { total: 'a lot' })
    expect(wrong.status).toBe(422)
    expect(wrong.body.error).toMatchObject({ code: 'event_data', message: 'The data does not fit the schema of the event. total has to be a number.' })
    const good = await event('order.paid', 'ada@example.com', { total: '49', paid_at: '2026-11-27', gift: 'true', note: 'kept' })
    expect(good.body.data).toEqual({ total: 49, paid_at: '2026-11-27T00:00:00.000Z', gift: true, note: 'kept' })
    expect((await event('signup', 'ada@example.com')).status).toBe(200)
    expect((await call('POST', API_PATHS.DASHBOARD_EVENT_SEND, { name: 'signup' })).body.error.code).toBe('person_missing')

    const listed = await call('GET', API_PATHS.DASHBOARD_EVENTS)
    expect(listed.body.data.map((each: any) => `${each.name}:${each.received}`).sort()).toEqual(['order.paid:1', 'signup:1'])
    const byName = await call('GET', fillPath(API_PATHS.DASHBOARD_EVENT, { id: 'order.paid' }))
    expect(byName.body).toMatchObject({ id: 'evt_order.paid', received: 1 })
    expect(byName.body.recent).toHaveLength(1)
    expect(byName.body.recent[0]).toMatchObject({ object: 'event_receipt', email: 'ada@example.com', started: 0 })
    const loosened = await call('PATCH', fillPath(API_PATHS.DASHBOARD_EVENT, { id: 'evt_order.paid' }), { schema: null })
    expect(loosened.body.schema).toBeNull()
    expect((await event('order.paid', 'ada@example.com', { total: 'a lot' })).status).toBe(200)
    const gone = await call('DELETE', fillPath(API_PATHS.DASHBOARD_EVENT, { id: 'signup' }))
    expect(gone.body).toEqual({ object: 'event', id: 'evt_signup', deleted: true })
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_EVENT, { id: 'signup' }))).status).toBe(404)
  })

  test('tells the endpoints of the workspace when a person enters and when a run ends', async () => {
    const { built, call, event, posts } = world()
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/runs', events: ['automation.entered', 'automation.finished'] })
    const id = await built({ name: 'Quick', trigger: on('go'), steps: [{ id: 'leave', kind: 'exit' }] })
    await event('go', 'ada@example.com')
    expect(posts.map((post) => post.body.type)).toEqual(['automation.entered', 'automation.finished'])
    expect(posts[1]!.body.data).toMatchObject({ automationId: id, automation: 'Quick', email: 'ada@example.com', status: 'exited', reason: 'exit_step' })
  })

  test('copies an automation into a draft, and deletes one with its runs ending', async () => {
    const { built, call, event, later, runs, got, store } = world()
    const id = await built({ name: 'Original', trigger: on('go'), steps: [{ id: 'pause', kind: 'delay', amount: 1, unit: 'days' }, mail('after', 'After')] })
    const copy = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_DUPLICATE, { id }))
    expect(copy.body).toMatchObject({ name: 'Original (copy)', status: 'draft', version: 0, stepCount: 2 })
    expect(copy.body.id).not.toBe(id)
    expect((await got(copy.body.id)).body.steps.map((step: any) => step.id)).toEqual(['pause', 'after'])
    await event('go', 'ada@example.com')
    const [waiting] = await runs(id)
    const removed = await call('DELETE', fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id }))
    expect(removed.body).toEqual({ object: 'automation', id, deleted: true })
    expect((await got(id)).status).toBe(404)
    await later(DAY + MINUTE)
    expect(await store.get('automation_runs', WORKSPACE, waiting.id)).toMatchObject({
      status: 'exited',
      reason: 'automation_deleted',
      dueAt: null,
    })
  })
})

describe('automations with no sending provider', () => {
  test('still run: the email is stored and stays queued', async () => {
    makeStore = STORES.memory!
    const { built, event, call, runs } = world(OFFLINE)
    const id = await built({ name: 'Local', trigger: on('go'), steps: [mail('hello', 'Hello')] })
    await event('go', 'ada@example.com')
    const [run] = await runs(id)
    expect(run.status).toBe('completed')
    const detail = await call('GET', fillPath(API_PATHS.DASHBOARD_RUN, { automationId: id, id: run.id }))
    expect(detail.body.steps[0]).toMatchObject({ outcome: 'sent', detail: 'Stored and queued. No sending provider is connected.' })
    const email = await call('GET', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: detail.body.steps[0].emailId }))
    expect(email.body).toMatchObject({ status: 'queued', subject: 'Hello', to: ['ada@example.com'] })
  })
})

describe('the starters the dashboard offers', () => {
  test('are drafts the API takes, and publish once a sender and an audience are given', async () => {
    makeStore = STORES.memory!
    const DASHBOARD_AUTOMATION_STARTERS = (await import(STARTERS)).DASHBOARD_AUTOMATION_STARTERS()
    expect(DASHBOARD_AUTOMATION_STARTERS.length).toBeGreaterThan(8)
    for (const starter of DASHBOARD_AUTOMATION_STARTERS) {
      const { call, got } = world()
      const made = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, { name: starter.name, ...starter.draft })
      expect({ starter: starter.id, status: made.status, error: made.body.error?.message }).toEqual({ starter: starter.id, status: 200, error: undefined })
      const missing = made.body.problems.filter((problem: any) => problem.blocking).map((problem: any) => problem.field)
      const steps = made.body.steps.length
      expect({ starter: starter.id, missing: missing.filter((field: string) => !SUPPLIED.has(field)) }).toEqual({ starter: starter.id, missing: steps === 0 ? ['trigger.event', 'steps'] : [] })
      if (steps === 0) continue
      const filled = await call('PATCH', fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id: made.body.id }), {
        trigger: missing.includes('trigger.audienceId') ? { ...made.body.trigger, audienceId: 'aud_01' } : made.body.trigger,
        steps: made.body.steps.map((step: any) => (step.kind === 'send_email' ? { ...step, from: SENDER } : step)),
      })
      expect({ starter: starter.id, problems: filled.body.problems.filter((problem: any) => problem.blocking) }).toEqual({ starter: starter.id, problems: [] })
      const published = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id: made.body.id }))
      expect({ starter: starter.id, status: published.body.status, error: published.body.error?.message }).toEqual({ starter: starter.id, status: 'active', error: undefined })
      expect((await got(made.body.id)).body.version).toBe(1)
    }
  })

  test('the failed payment starter stops writing once the payment goes through', async () => {
    makeStore = STORES.memory!
    const DASHBOARD_AUTOMATION_STARTERS = (await import(STARTERS)).DASHBOARD_AUTOMATION_STARTERS()
    const starter = DASHBOARD_AUTOMATION_STARTERS.find((each: any) => each.id === 'failed_payment')
    const { built, event, later, runs, sent } = world()
    const id = await built({
      name: starter.name,
      ...starter.draft,
      steps: starter.draft.steps.map((step: any) => (step.kind === 'send_email' ? { ...step, from: SENDER } : step)),
    })
    await event('payment.failed', 'ada@example.com')
    await event('payment.failed', 'grace@example.com')
    expect(sent().map((mail) => mail.subject)).toEqual(['Your payment did not go through', 'Your payment did not go through'])
    await later(3 * DAY + MINUTE)
    expect(sent().filter((mail) => mail.subject === 'Your payment is still open')).toHaveLength(2)
    const paid = await event('payment.succeeded', 'ada@example.com')
    expect(paid.body.exited).toBe(1)
    await later(4 * DAY + MINUTE)
    expect(sent().filter((mail) => mail.subject === 'Last notice before your account is paused').map((mail) => mail.to)).toEqual([['grace@example.com']])
    expect((await runs(id)).map((run) => [run.email, run.status, run.reason]).sort()).toEqual([
      ['ada@example.com', 'exited', 'goal'],
      ['grace@example.com', 'completed', null],
    ])
  })
})

describe.each(Object.keys(STORES))('a step that sends a template built from blocks on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('sends what the design makes, with the values of the step and a link that is checked', async () => {
    const { built, event, sent, call } = world()
    const made = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, {
      name: 'Order made from blocks',
      alias: 'order-blocks',
      subject: 'Order {{ORDER}}',
      design: {
        body: [
          { kind: 'Heading', text: 'Thanks, {{NAME}}' },
          { kind: 'Text', text: 'Your order {{ORDER}} is on its way.' },
          { kind: 'Button', href: '{{URL}}', text: 'Follow it' },
        ],
      },
    })
    expect(made.status).toBe(200)
    await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: made.body.id }))
    await built({
      name: 'Order from blocks',
      trigger: on('order.shipped'),
      steps: [
        {
          id: 'note',
          kind: 'send_email',
          from: SENDER,
          template: 'order-blocks',
          variables: { NAME: '{{buyer}}', ORDER: '{{order_id}}', URL: '{{link}}' },
        },
      ],
    })
    await event('order.shipped', 'ada@example.com', { buyer: 'Ada & co', order_id: 1042, link: 'https://example.com/orders/1042?from=mail&x=1' })
    await event('order.shipped', 'grace@example.com', { buyer: 'Grace', order_id: 1043, link: 'javascript:alert(1)' })
    const [first, second] = sent()
    expect(first.subject).toBe('Order 1042')
    expect(first.html.startsWith('<!DOCTYPE html')).toBe(true)
    expect(first.html).toContain('Thanks, Ada &amp; co</h1>')
    expect(first.html).toContain('Your order 1042 is on its way.</p>')
    expect(first.html).toContain('<a href="https://example.com/orders/1042?from=mail&amp;x=1"')
    expect(first.html).not.toContain('{{')
    expect(first.text).toBe('Thanks, Ada & co\n\nYour order 1042 is on its way.\n\nFollow it https://example.com/orders/1042?from=mail&x=1')
    expect(second.html).toContain('<a href="#"')
    expect(second.html).not.toContain('javascript:')
  })
})
