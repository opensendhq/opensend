import { beforeEach, describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { dashboardPlanOffer } from '#api/constants/dashboard-plans'
import {
  DASHBOARD_SANDBOX_DOMAIN,
  DASHBOARD_SANDBOX_GRACE_MS,
  DASHBOARD_TEST_KEY_PREFIX,
  dashboardSandboxAddress,
} from '#api/constants/dashboard-sandbox'
import { DASHBOARD_SANDBOX_OUTCOMES } from '#api/constants/dashboard-sets'
import { advanceAutomations } from '#api/lib/dashboard/automation-engine'
import { advanceDueBroadcasts } from '#api/lib/dashboard/broadcast-send'
import { dashboardPlatform } from '#api/lib/dashboard/platform'
import { dashboardPorts, platformPortsOf } from '#api/lib/dashboard/ports'
import { advanceSandbox } from '#api/lib/dashboard/sandbox'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { fakePlatform } from '#api/testing/fake-platform'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardEnv, DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const ORIGIN = 'http://localhost'
const OWNER = 'nm_live_owner'
const WORKSPACE = 'ws_demo'
const ENV: DashboardEnv = {
  DASHBOARD_DEMO: 'on',
  COOKIE_DOMAIN: 'localhost',
  NEXTMAIL_API_KEY: OWNER,
  NEXTMAIL_API_URL: 'https://platform.test',
  API_URL: 'https://api.opensend.test',
  AUTH_SECRET: 'a secret that is long enough to seal with',
}
const OFFLINE: DashboardEnv = {
  DASHBOARD_DEMO: 'on',
  COOKIE_DOMAIN: 'localhost',
  API_URL: 'https://api.opensend.test',
  AUTH_SECRET: 'a secret that is long enough to seal with',
}

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(Date.now())),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(Date.now())),
}

let makeStore = STORES.memory!

const world = (env: DashboardEnv = ENV) => {
  const store = makeStore()
  const api = fakePlatform(OWNER, Date.now)
  const clock = { now: Date.now() }
  const posts: { url: string; body: string }[] = []
  const base: DashboardPorts = {
    ...dashboardPorts(),
    now: () => clock.now,
    post: async (url, body) => {
      posts.push({ url, body })
      return { status: 200 }
    },
  }
  const platform = env.NEXTMAIL_API_KEY
    ? dashboardPlatform(env, store, base, { fetcher: api.fetcher, maxRetries: 0 })
    : null
  const ports: DashboardPorts = {
    ...base,
    ...platformPortsOf(platform, env, store),
    apiUrl: 'https://api.opensend.test',
    sign: (value) => signedWith(ENV.AUTH_SECRET ?? '', value),
  }
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => null,
    platform: () => platform,
  })
  const call = async (method: string, path: string, body?: unknown, token?: string) => {
    const answer = await app.fetch(
      new Request(`${ORIGIN}${path}`, {
        method,
        headers: {
          ...(body === undefined ? {} : { 'content-type': 'application/json' }),
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      env,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  const told = () => posts.map((post) => JSON.parse(post.body) as { type: string; data: any })
  const usage = async () => (await store.get('workspaces', WORKSPACE, WORKSPACE))!.usage
  const testKey = async () =>
    (await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Sandbox', mode: 'test' })).body
      .token as string
  const automation = async (body: Record<string, unknown>) => {
    const made = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, { settings: { reentry: 'always' }, ...body })
    expect(made.status).toBe(200)
    const live = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id: made.body.id }))
    expect(live.body.status).toBe('active')
    return made.body.id as string
  }
  const runs = async (automationId: string) =>
    (await call('GET', fillPath(API_PATHS.DASHBOARD_RUNS, { automationId }))).body.data as any[]
  const event = (name: string, email: string) => call('POST', API_PATHS.DASHBOARD_EVENT_SEND, { name, email })
  const tests = async () => (await call('GET', `${API_PATHS.DASHBOARD_EMAILS}?mode=test`)).body.data as any[]
  const settle = () => {
    clock.now += DASHBOARD_SANDBOX_GRACE_MS + 1
    return advanceSandbox(store, ports)
  }
  return { store, api, call, ports, clock, told, usage, testKey, automation, runs, event, tests, settle }
}

const address = dashboardSandboxAddress
const one = (id: string) => fillPath(API_PATHS.DASHBOARD_EMAIL, { id })
const letter = { from: 'Acme <hello@mail.example.com>', subject: 'Hi', text: 'Hello' }

describe.each(Object.keys(STORES))('the sandbox on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('makes a test key that only sends, and tells the two modes apart', async () => {
    const { call } = world()
    const made = await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Sandbox', mode: 'test' })
    expect(made.status).toBe(200)
    expect(made.body).toMatchObject({ mode: 'test', access: 'sending' })
    expect(made.body.token.startsWith(DASHBOARD_TEST_KEY_PREFIX)).toBe(true)
    expect(made.body.preview.startsWith(DASHBOARD_TEST_KEY_PREFIX)).toBe(true)

    const wide = await call('POST', API_PATHS.DASHBOARD_API_KEYS, {
      name: 'Too much',
      mode: 'test',
      access: 'full',
    })
    expect(wide.status).toBe(422)
    expect(wide.body.error.code).toBe('key_test_access')

    const live = await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Server' })
    expect(live.body.mode).toBe('live')
    expect(live.body.token.startsWith(DASHBOARD_TEST_KEY_PREFIX)).toBe(false)

    const tests = await call('GET', `${API_PATHS.DASHBOARD_API_KEYS}?mode=test`)
    expect(tests.body.data.every((key: any) => key.mode === 'test')).toBe(true)
    expect(tests.body.data.some((key: any) => key.id === made.body.id)).toBe(true)
    expect(tests.body.data.some((key: any) => key.id === live.body.id)).toBe(false)
  })

  test('simulates what a test key sends: nothing leaves, nothing is counted, the events fire', async () => {
    const { call, api, told, usage, testKey } = world()
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/mail' })
    const token = await testKey()
    const before = await usage()
    const metrics = (await call('GET', API_PATHS.DASHBOARD_METRICS)).body

    const sent = await call(
      'POST',
      API_PATHS.DASHBOARD_EMAILS,
      { from: 'dev@not-verified.example', to: 'ada@example.com', subject: 'Hi', text: 'Hello' },
      token,
    )
    expect(sent.status).toBe(200)
    expect(sent.body).toMatchObject({ mode: 'test', status: 'queued', domain: 'not-verified.example' })
    expect(api.state.emails).toHaveLength(0)

    const read = await call('GET', one(sent.body.id), undefined, token)
    expect(read.body.status).toBe('delivered')
    expect(read.body.events.map((event: any) => event.type)).toEqual(['queued', 'sent', 'delivered'])

    const events = told()
    expect(events.map((event) => event.type)).toEqual(['email.sent', 'email.delivered'])
    expect(events.every((event) => event.data.mode === 'test')).toBe(true)
    expect(events.every((event) => event.data.emailId === sent.body.id)).toBe(true)

    const after = await usage()
    expect(after.transactional ?? 0).toBe(before.transactional ?? 0)
    expect(after.test).toBe((before.test ?? 0) + 1)
    expect((await call('GET', API_PATHS.DASHBOARD_METRICS)).body).toEqual(metrics)
  })

  test('lets a test key see the emails of the sandbox and no others', async () => {
    const { call, testKey } = world()
    const token = await testKey()
    const real = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, to: 'ada@example.com' })
    expect(real.body.mode).toBe('live')
    const test = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, to: 'ada@example.com' }, token)

    const mine = await call('GET', API_PATHS.DASHBOARD_EMAILS, undefined, token)
    expect(mine.body.data.map((email: any) => email.id)).toEqual([test.body.id])
    expect((await call('GET', one(real.body.id), undefined, token)).status).toBe(404)

    const all = await call('GET', API_PATHS.DASHBOARD_EMAILS)
    expect(all.body.data.some((email: any) => email.id === real.body.id)).toBe(true)
    expect(all.body.data.some((email: any) => email.id === test.body.id)).toBe(true)
    const tests = await call('GET', `${API_PATHS.DASHBOARD_EMAILS}?mode=test`)
    expect(tests.body.data.map((email: any) => email.id)).toEqual([test.body.id])
    const lives = await call('GET', `${API_PATHS.DASHBOARD_EMAILS}?mode=live`)
    expect(lives.body.data.some((email: any) => email.id === test.body.id)).toBe(false)

    expect((await call('GET', API_PATHS.DASHBOARD_DOMAINS, undefined, token)).status).toBe(403)
  })

  test('ends a test address the way its name says, with any key', async () => {
    const { call, api, told } = world()
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/mail' })
    const ends: Record<string, { status: string; last: string }> = {
      [DASHBOARD_SANDBOX_OUTCOMES.DELIVERED]: { status: 'delivered', last: 'email.delivered' },
      [DASHBOARD_SANDBOX_OUTCOMES.OPENED]: { status: 'opened', last: 'email.opened' },
      [DASHBOARD_SANDBOX_OUTCOMES.CLICKED]: { status: 'clicked', last: 'email.clicked' },
      [DASHBOARD_SANDBOX_OUTCOMES.DELAYED]: { status: 'delivered', last: 'email.delivered' },
      [DASHBOARD_SANDBOX_OUTCOMES.COMPLAINED]: { status: 'complained', last: 'email.complained' },
      [DASHBOARD_SANDBOX_OUTCOMES.BOUNCED]: { status: 'bounced', last: 'email.bounced' },
      [DASHBOARD_SANDBOX_OUTCOMES.SUPPRESSED]: { status: 'failed', last: 'email.failed' },
      [DASHBOARD_SANDBOX_OUTCOMES.FAILED]: { status: 'failed', last: 'email.failed' },
    }
    for (const outcome of Object.values(DASHBOARD_SANDBOX_OUTCOMES)) {
      const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, to: address(outcome) })
      expect(sent.status).toBe(200)
      expect(sent.body.mode).toBe('test')
      const read = await call('GET', one(sent.body.id))
      expect(read.body.status).toBe(ends[outcome]!.status)
      expect(told().at(-1)).toMatchObject({ type: ends[outcome]!.last, data: { emailId: sent.body.id } })
    }
    const delayed = told().filter((event) => event.type === 'email.delayed')
    expect(delayed).toHaveLength(1)
    expect(api.state.emails).toHaveLength(0)

    const labelled = await call('POST', API_PATHS.DASHBOARD_EMAILS, {
      ...letter,
      to: `bounced+signup-flow@${DASHBOARD_SANDBOX_DOMAIN}`,
    })
    expect((await call('GET', one(labelled.body.id))).body.status).toBe('bounced')

    const foreign = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, to: 'complained@resend.dev' })
    expect(foreign.body.mode).toBe('test')
    expect((await call('GET', one(foreign.body.id))).body.status).toBe('complained')
    const stranger = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, to: 'someone@resend.dev' })
    expect(stranger.body.mode).toBe('live')
    expect(api.state.emails).toHaveLength(1)
  })

  test('refuses a test address beside a real one, a name it does not know, and an unverified sender', async () => {
    const { call, api, testKey } = world()
    const mixed = await call('POST', API_PATHS.DASHBOARD_EMAILS, {
      ...letter,
      to: [address('delivered'), 'ada@example.com'],
    })
    expect(mixed.status).toBe(422)
    expect(mixed.body.error.code).toBe('sandbox_mixed')

    const unknown = await call('POST', API_PATHS.DASHBOARD_EMAILS, {
      ...letter,
      to: `hello@${DASHBOARD_SANDBOX_DOMAIN}`,
    })
    expect(unknown.status).toBe(422)
    expect(unknown.body.error.code).toBe('sandbox_address')
    expect(unknown.body.error.message).toContain(address('bounced'))

    const unverified = await call('POST', API_PATHS.DASHBOARD_EMAILS, {
      from: 'dev@not-verified.example',
      to: address('delivered'),
      subject: 'Hi',
      text: 'Hello',
    })
    expect(unverified.body.error.code).toBe('email_domain_missing')

    const both = await call(
      'POST',
      API_PATHS.DASHBOARD_EMAILS,
      { ...letter, to: [address('bounced'), 'ada@example.com'] },
      await testKey(),
    )
    expect(both.status).toBe(200)
    expect((await call('GET', one(both.body.id))).body.status).toBe('bounced')
    expect(api.state.emails).toHaveLength(0)
  })

  test('holds a scheduled test email until its time, and lets it be moved and cancelled', async () => {
    const { call, store, ports, clock, usage, testKey } = world()
    const token = await testKey()
    const at = new Date(clock.now + 3_600_000).toISOString()
    const held = await call(
      'POST',
      API_PATHS.DASHBOARD_EMAILS,
      { ...letter, to: address('complained'), scheduledAt: at },
      token,
    )
    expect(held.body).toMatchObject({ status: 'scheduled', mode: 'test' })
    expect(await advanceSandbox(store, ports)).toBe(0)

    const later = new Date(clock.now + 7_200_000).toISOString()
    const moved = await call('PATCH', one(held.body.id), { scheduledAt: later }, token)
    expect(moved.status).toBe(200)
    clock.now += 3_600_001
    expect(await advanceSandbox(store, ports)).toBe(0)
    expect((await call('GET', one(held.body.id))).body.status).toBe('scheduled')

    clock.now += 3_600_001
    expect(await advanceSandbox(store, ports)).toBe(1)
    const read = await call('GET', one(held.body.id))
    expect(read.body.status).toBe('complained')
    expect(read.body.events.map((event: any) => event.type).slice(-3)).toEqual([
      'sent',
      'delivered',
      'complained',
    ])
    expect(await advanceSandbox(store, ports)).toBe(0)

    const second = await call(
      'POST',
      API_PATHS.DASHBOARD_EMAILS,
      { ...letter, to: address('delivered'), scheduledAt: new Date(clock.now + 3_600_000).toISOString() },
      token,
    )
    const counted = (await usage()).test
    const cancelled = await call(
      'POST',
      fillPath(API_PATHS.DASHBOARD_EMAIL_CANCEL, { id: second.body.id }),
      undefined,
      token,
    )
    expect(cancelled.body.status).toBe('canceled')
    expect((await usage()).test).toBe((counted ?? 0) - 1)
    clock.now += 3_600_001
    expect(await advanceSandbox(store, ports)).toBe(0)
    expect((await call('GET', one(second.body.id))).body.status).toBe('canceled')
  })

  test('sends the real emails of a batch and simulates its test ones', async () => {
    const { call, api, usage } = world()
    const before = await usage()
    const batch = await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, {
      emails: [
        { ...letter, to: 'ada@example.com' },
        { ...letter, to: address('bounced') },
        { ...letter, to: 'grace@example.com' },
      ],
    })
    expect(batch.status).toBe(200)
    expect(batch.body.sent).toBe(3)
    expect(api.state.emails.map((mail) => (mail.body.to as string[])[0])).toEqual([
      'ada@example.com',
      'grace@example.com',
    ])
    const [first, second, third] = batch.body.data as { id: string }[]
    expect((await call('GET', one(first!.id))).body.mode).toBe('live')
    expect((await call('GET', one(second!.id))).body).toMatchObject({ mode: 'test', status: 'bounced' })
    expect((await call('GET', one(third!.id))).body.mode).toBe('live')
    const after = await usage()
    expect((after.transactional ?? 0) - (before.transactional ?? 0)).toBe(2)
    expect((after.test ?? 0) - (before.test ?? 0)).toBe(1)
  })

  test('gives test emails an allowance of their own, as large as the plan, and stops there', async () => {
    const { call, store, usage, testKey } = world()
    const token = await testKey()
    const workspace = (await store.get('workspaces', WORKSPACE, WORKSPACE))!
    const limit = dashboardPlanOffer('free')!.limits.transactional!
    await store.put('workspaces', {
      ...workspace,
      plan: { ...workspace.plan, id: 'free' },
      usage: { ...workspace.usage, test: limit - 1, transactional: limit },
    })
    const last = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, to: 'ada@example.com' }, token)
    expect(last.status).toBe(200)
    const over = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, to: 'ada@example.com' }, token)
    expect(over.body.error.code).toBe('sandbox_limit')
    expect((await usage()).test).toBe(limit)

    const real = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, to: 'ada@example.com' })
    expect(real.body.error.code).toBe('email_limit')
  })

  test('never lets a test email start an automation, so a test cannot set off real mail', async () => {
    const { call, api, store, ports, testKey } = world()
    const echo = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
      name: 'Follow up',
      trigger: { kind: 'event', event: 'email.delivered' },
      settings: { reentry: 'always' },
      steps: [{ id: 'echo', kind: 'send_email', from: letter.from, subject: 'Echo', html: '<p>Echo</p>' }],
    })
    expect(echo.status).toBe(200)
    const live = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id: echo.body.id }))
    expect(live.body.status).toBe('active')
    const runs = async () =>
      (await call('GET', fillPath(API_PATHS.DASHBOARD_RUNS, { automationId: echo.body.id }))).body.data

    const keyed = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, to: 'ada@example.com' }, await testKey())
    expect((await call('GET', one(keyed.body.id))).body.status).toBe('delivered')
    const addressed = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, to: address('opened') })
    expect((await call('GET', one(addressed.body.id))).body.status).toBe('opened')
    await advanceAutomations(store, ports)

    expect(await runs()).toHaveLength(0)
    expect(api.state.emails).toHaveLength(0)
  })

  test('keeps a test address in an audience away from the platform when a broadcast goes out', async () => {
    const { call, api, store, ports, clock, usage } = world()
    const audience = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Readers' })).body
    for (const email of ['ada@example.com', address('delivered')]) {
      await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email, audienceIds: [audience.id] })
    }
    const before = await usage()
    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, {
      name: 'News',
      subject: 'News',
      audienceId: audience.id,
      from: 'news@mail.example.com',
      text: 'Hello',
    })
    await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }), {})
    await advanceDueBroadcasts(store, ports)
    await advanceDueBroadcasts(store, ports)

    expect(api.state.emails.map((mail) => (mail.body.to as string[])[0])).toEqual(['ada@example.com'])
    const sent = await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: draft.body.id }))
    expect(sent.body).toMatchObject({ status: 'sent', recipients: 2, failed: 0 })
    const tests = await call('GET', `${API_PATHS.DASHBOARD_EMAILS}?mode=test`)
    expect(tests.body.data).toHaveLength(1)
    expect(tests.body.data[0].status).toBe('queued')

    expect(await advanceSandbox(store, ports)).toBe(0)
    clock.now += DASHBOARD_SANDBOX_GRACE_MS + 1
    expect(await advanceSandbox(store, ports)).toBe(1)
    expect((await call('GET', one(tests.body.data[0].id))).body.status).toBe('delivered')
    const after = await usage()
    expect((after.marketing ?? 0) - (before.marketing ?? 0)).toBe(1)
    expect((after.test ?? 0) - (before.test ?? 0)).toBe(1)
  })

  test('keeps received mail from a test key', async () => {
    const { call, store, clock, testKey } = world()
    const token = await testKey()
    await store.put('inbound', {
      id: 'in_private',
      workspaceId: WORKSPACE,
      createdAt: clock.now,
      updatedAt: clock.now,
      from: 'grace@example.com',
      fromName: 'Grace',
      to: 'support@mail.example.com',
      subject: 'The contract',
      text: 'Signed and attached.',
      html: null,
      truncated: false,
      spam: false,
      size: 120,
      domain: 'mail.example.com',
      messageId: '<contract@example.com>',
      providerId: 'rm_private',
      attachments: [],
    })
    const received = fillPath(API_PATHS.DASHBOARD_INBOUND_EMAIL, { id: 'in_private' })

    const listed = await call('GET', API_PATHS.DASHBOARD_INBOUND, undefined, token)
    expect(listed.status).toBe(403)
    expect(listed.body.error.code).toBe('forbidden')
    const read = await call('GET', received, undefined, token)
    expect(read.status).toBe(403)
    expect(JSON.stringify([listed.body, read.body])).not.toContain('contract')

    const all = await call('GET', API_PATHS.DASHBOARD_INBOUND)
    expect(all.body.data.map((email: any) => email.id)).toContain('in_private')
    expect((await call('GET', received)).body.subject).toBe('The contract')
  })

  test('keeps the idempotency keys of the sandbox apart from the real ones', async () => {
    const { call, api, testKey } = world()
    const token = await testKey()
    const order = { ...letter, to: 'ada@example.com', idempotencyKey: 'order-7' }
    const simulated = await call('POST', API_PATHS.DASHBOARD_EMAILS, order, token)
    expect(simulated.body.mode).toBe('test')
    const real = await call('POST', API_PATHS.DASHBOARD_EMAILS, order)
    expect(real.body.mode).toBe('live')
    expect(real.body.id).not.toBe(simulated.body.id)
    expect(api.state.emails).toHaveLength(1)
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, order, token)).body.id).toBe(simulated.body.id)

    const invoice = { ...letter, to: 'grace@example.com', text: 'Your invoice', idempotencyKey: 'invoice-8' }
    const live = await call('POST', API_PATHS.DASHBOARD_EMAILS, invoice)
    const probe = await call('POST', API_PATHS.DASHBOARD_EMAILS, invoice, token)
    expect(probe.body.id).not.toBe(live.body.id)
    expect(probe.body.mode).toBe('test')
    expect(api.state.emails).toHaveLength(2)

    const batch = { emails: [{ ...letter, to: 'linus@example.com' }], idempotencyKey: 'batch-9' }
    const tested = await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, batch, token)
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, batch)
    expect(sent.body.data[0].id).not.toBe(tested.body.data[0].id)
    expect(api.state.emails).toHaveLength(3)
  })

  test('lets the simulated events of a test email start no automation', async () => {
    const { api, automation, runs, event, tests, settle } = world()
    await automation({
      name: 'Welcome',
      trigger: { kind: 'event', event: 'sandbox.joined' },
      steps: [{ id: 'hello', kind: 'send_email', from: letter.from, subject: 'Hello', html: '<p>Hello</p>' }],
    })
    const alert = await automation({
      name: 'Bounce alert',
      trigger: { kind: 'event', event: 'email.bounced' },
      steps: [
        { id: 'tell', kind: 'send_email', from: letter.from, to: 'ops@acme.example', subject: 'A bounce', html: '<p>A bounce</p>' },
      ],
    })
    expect((await event('sandbox.joined', address('bounced'))).body.started).toBe(1)
    await settle()

    const hello = (await tests()).find((email) => email.subject === 'Hello')
    expect(hello).toMatchObject({ status: 'bounced', to: [address('bounced')] })
    expect(await runs(alert)).toHaveLength(0)
    expect(api.state.emails).toHaveLength(0)
  })

  test('keeps everything a run for a test address sends in the sandbox, and lets its own events move it on', async () => {
    const { api, automation, runs, event, tests, settle } = world()
    const flow = await automation({
      name: 'Onboarding',
      trigger: { kind: 'event', event: 'sandbox.onboarded' },
      steps: [
        { id: 'hello', kind: 'send_email', from: letter.from, subject: 'Hello', html: '<p>Hello</p>', next: 'read' },
        { id: 'read', kind: 'wait_for_event', event: 'email.opened', amount: 1, unit: 'days', yes: 'tell', no: null },
        { id: 'tell', kind: 'send_email', from: letter.from, to: 'ops@acme.example', subject: 'Read', html: '<p>Read</p>' },
      ],
    })
    expect((await event('sandbox.onboarded', address('opened'))).body.started).toBe(1)
    await settle()

    const [run] = await runs(flow)
    expect(run.status).toBe('completed')
    const told = (await tests()).find((email) => email.subject === 'Read')
    expect(told).toMatchObject({ mode: 'test', to: ['ops@acme.example'] })
    expect(api.state.emails).toHaveLength(0)
  })

  test('never lets a simulated event move on a run for a real address', async () => {
    const { api, automation, runs, event, settle } = world()
    const watch = await automation({
      name: 'Delivery check',
      trigger: { kind: 'event', event: 'sandbox.watched' },
      steps: [
        { id: 'arrived', kind: 'wait_for_event', event: 'email.delivered', amount: 1, unit: 'days', yes: 'thanks', no: null },
        { id: 'thanks', kind: 'send_email', from: letter.from, subject: 'Arrived', html: '<p>Arrived</p>' },
      ],
    })
    await automation({
      name: 'Notice',
      trigger: { kind: 'event', event: 'sandbox.noticed' },
      steps: [
        { id: 'tell', kind: 'send_email', from: letter.from, to: 'ops@acme.example', subject: 'Notice', html: '<p>Notice</p>' },
      ],
    })
    expect((await event('sandbox.watched', 'ops@acme.example')).body.started).toBe(1)
    expect((await event('sandbox.noticed', address('delivered'))).body.started).toBe(1)
    await settle()

    const [run] = await runs(watch)
    expect(run.status).toBe('waiting')
    expect(api.state.emails).toHaveLength(0)
  })

  test('shows the allowance of test emails beside the limits of the plan', async () => {
    const { call, usage, testKey } = world()
    await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, to: 'ada@example.com' }, await testKey())
    const workspace = (await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body
    const used = (await usage()).test
    expect(used).toBeGreaterThan(0)
    const transactional = workspace.limits.find((limit: any) => limit.id === 'transactional')
    expect(workspace.limits.find((limit: any) => limit.id === 'test')).toEqual({
      id: 'test',
      used,
      limit: transactional.limit,
    })
    expect(workspace.usage.find((entry: any) => entry.id === 'test')).toEqual({ id: 'test', used })
  })

  test('says the mode of every email of a batch, and none for a refused one', async () => {
    const { call } = world()
    const batch = await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, {
      validation: 'permissive',
      emails: [
        { ...letter, to: 'ada@example.com' },
        { ...letter, to: address('delivered') },
        { ...letter, to: [address('delivered'), 'ada@example.com'] },
      ],
    })
    expect(batch.status).toBe(200)
    expect(batch.body.data.map((item: any) => item.mode)).toEqual(['live', 'test', null])
    expect(batch.body.data[2].error.code).toBe('sandbox_mixed')
  })

  test('sends a broadcast to test addresses when no sending service is connected', async () => {
    const { call, store, ports, tests, settle } = world(OFFLINE)
    const testers = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Testers' })).body
    const readers = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Readers' })).body
    for (const email of [address('delivered'), address('opened')]) {
      await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email, audienceIds: [testers.id] })
    }
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'ada@example.com', audienceIds: [readers.id] })
    const broadcast = async (audienceId: string) => {
      const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, {
        name: 'Trial',
        subject: 'Trial',
        audienceId,
        from: 'news@mail.example.com',
        text: 'Hello',
      })
      const sent = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }), {})
      expect(sent.status).toBe(200)
      return draft.body.id as string
    }
    const read = async (id: string) => (await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id }))).body
    const simulated = await broadcast(testers.id)
    const waiting = await broadcast(readers.id)
    await advanceDueBroadcasts(store, ports)

    expect(await read(simulated)).toMatchObject({ status: 'sent', recipients: 2, failed: 0 })
    expect((await read(waiting)).status).toBe('scheduled')
    expect(await tests()).toHaveLength(2)
    await settle()
    expect((await tests()).map((email) => email.status).sort()).toEqual(['delivered', 'opened'])
  })

  test('lets a run for a test address go on once the real allowance is spent', async () => {
    const { call, api, store, automation, runs, event, tests } = world()
    const flow = await automation({
      name: 'Receipt',
      trigger: { kind: 'event', event: 'sandbox.paid' },
      steps: [{ id: 'receipt', kind: 'send_email', from: letter.from, subject: 'Receipt', html: '<p>Thanks</p>' }],
    })
    const workspace = (await store.get('workspaces', WORKSPACE, WORKSPACE))!
    const free = dashboardPlanOffer('free')!.limits
    await store.put('workspaces', {
      ...workspace,
      plan: { ...workspace.plan, id: 'free' },
      usage: { ...workspace.usage, transactional: free.transactional!, marketing: free.marketing! },
    })
    expect((await event('sandbox.paid', address('delivered'))).body.started).toBe(1)

    const [run] = await runs(flow)
    expect(run.status).toBe('completed')
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id: flow }))).body.status).toBe('active')
    expect((await tests()).map((email) => email.subject)).toContain('Receipt')
    expect(api.state.emails).toHaveLength(0)
  })

  test('lets a test key preview a broadcast or a template to test addresses only', async () => {
    const { call, api, testKey } = world()
    const token = await testKey()
    const audience = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Readers' })).body
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, {
      email: 'ada@example.com',
      firstName: 'Ada',
      audienceIds: [audience.id],
    })
    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, {
      name: 'News',
      subject: 'News for {{first_name}}',
      audienceId: audience.id,
      from: 'news@mail.example.com',
      html: '<p>Hello {{first_name}}</p>',
    })
    const broadcast = fillPath(API_PATHS.DASHBOARD_BROADCAST_TEST, { id: draft.body.id })

    const probe = await call('POST', broadcast, { to: 'ada@example.com' }, token)
    expect(probe.status).toBe(403)
    expect(JSON.stringify(probe.body)).not.toContain('Ada')
    expect((await call('POST', broadcast, { to: [address('delivered'), 'ada@example.com'] }, token)).status).toBe(403)
    const preview = await call('POST', broadcast, { to: address('delivered') }, token)
    expect(preview.status).toBe(200)
    expect(preview.body.mode).toBe('test')

    const template = fillPath(API_PATHS.DASHBOARD_TEMPLATE_TEST, { id: 'tmpl_06' })
    expect((await call('POST', template, { to: 'ada@example.com', from: letter.from }, token)).status).toBe(403)
    const sample = await call('POST', template, { to: address('delivered'), from: letter.from }, token)
    expect(sample.status).toBe(200)
    expect(sample.body.mode).toBe('test')
    expect(api.state.emails).toHaveLength(0)
  })
})

describe('the sandbox migration', () => {
  test('marks the keys and the emails made before the sandbox as live, and leaves a test one alone', async () => {
    const db = sqliteD1()
    const store = d1DashboardStore(db)
    const insert = db.raw.query(
      'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
    const row = (id: string, more: Record<string, unknown> = {}) =>
      JSON.stringify({ id, workspaceId: 'ws_a', createdAt: 1, updatedAt: 1, ...more })
    insert.run('api_keys', 'ws_a', 'key_old', 1, 1, '', row('key_old', { name: 'Old', access: 'full' }))
    insert.run('api_keys', 'ws_a', 'key_test', 1, 1, '', row('key_test', { name: 'New', access: 'sending', mode: 'test' }))
    insert.run('emails', 'ws_a', 'em_old', 1, 1, '', row('em_old', { subject: 'Old', status: 'delivered' }))
    insert.run('emails', 'ws_a', 'em_test', 1, 1, '', row('em_test', { subject: 'New', status: 'bounced', mode: 'test' }))
    insert.run('domains', 'ws_a', 'dom_old', 1, 1, '', row('dom_old', { name: 'mail.example.com' }))
    expect((await store.get('api_keys', 'ws_a', 'key_old'))?.mode).toBeUndefined()

    const backfill = readFileSync(
      join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations', '0025_sandbox.sql'),
      'utf8',
    )
    db.raw.exec(backfill)
    db.raw.exec(backfill)
    expect((await store.get('api_keys', 'ws_a', 'key_old'))?.mode).toBe('live')
    expect((await store.get('api_keys', 'ws_a', 'key_test'))?.mode).toBe('test')
    expect((await store.get('emails', 'ws_a', 'em_old'))?.mode).toBe('live')
    expect((await store.get('emails', 'ws_a', 'em_old'))?.subject).toBe('Old')
    expect((await store.get('emails', 'ws_a', 'em_test'))?.mode).toBe('test')
    expect((await store.get('domains', 'ws_a', 'dom_old')) as unknown as Record<string, unknown>).not.toHaveProperty('mode')
    const lives = await store.list('emails', { workspaceId: 'ws_a', filters: { mode: 'live' }, limit: 10, offset: 0 })
    expect(lives.rows.map((email) => email.id)).toEqual(['em_old'])
  })
})
