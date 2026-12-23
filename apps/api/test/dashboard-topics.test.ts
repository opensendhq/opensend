import { beforeEach, describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { dashboardSandboxAddress } from '#api/constants/dashboard-sandbox'
import { fillPath } from '#api/constants/paths'
import { advanceAutomations } from '#api/lib/dashboard/automation-engine'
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
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const ORIGIN = 'http://localhost'
const OWNER = 'nm_live_owner'
const WORKSPACE = 'ws_demo'
const NOW = Date.UTC(2026, 11, 11, 10, 0, 0)
const HOUR = 3_600_000
const SENDER = 'Acme <hello@mail.example.com>'
const LINK = /^https:\/\/api\.opensend\.test\/v1\/unsubscribe\//
const ENV: DashboardEnv = {
  DASHBOARD_DEMO: 'on',
  COOKIE_DOMAIN: 'localhost',
  NEXTMAIL_API_KEY: OWNER,
  NEXTMAIL_API_URL: 'https://platform.test',
  API_URL: 'https://api.opensend.test',
  AUTH_SECRET: 'a secret that is long enough to seal with',
}

const bare = (): DashboardSeed => {
  const seed = demoSeed(NOW)
  return {
    workspace: seed.workspace,
    rows: {
      members: seed.rows.members,
      domains: seed.rows.domains,
      audiences: seed.rows.audiences,
    },
  }
}

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(bare()),
  d1: () => d1DashboardStore(sqliteD1(), bare),
}

let makeStore = STORES.memory!

const world = () => {
  const store = makeStore()
  const api = fakePlatform(OWNER, Date.now)
  const clock = { now: NOW }
  const posts: { url: string; body: string }[] = []
  const base: DashboardPorts = {
    ...dashboardPorts(),
    now: () => clock.now,
    post: async (url, body) => {
      posts.push({ url, body })
      return { status: 200 }
    },
  }
  const platform = dashboardPlatform(ENV, store, base, { fetcher: api.fetcher, maxRetries: 0 })
  const ports: DashboardPorts = {
    ...base,
    ...platformPortsOf(platform, ENV, store),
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
      ENV,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  const page = async (method: string, link: string, form?: string) => {
    const answer = await app.fetch(
      new Request(`${ORIGIN}${new URL(link).pathname}`, {
        method,
        headers: form === undefined ? {} : { 'content-type': 'application/x-www-form-urlencoded' },
        body: form,
      }),
      ENV,
    )
    return { status: answer.status, text: await answer.text() }
  }
  const told = () =>
    posts
      .map((post) => JSON.parse(post.body) as { type: string; data: any })
      .filter((each) => each.type.startsWith('email.'))
  const usage = async () => (await store.get('workspaces', WORKSPACE, WORKSPACE))!.usage
  const sent = () => api.state.emails.map((mail) => mail.body as any)
  const topic = async (name: string, extra: Record<string, unknown> = {}) =>
    (await call('POST', API_PATHS.DASHBOARD_TOPICS, { name, ...extra })).body
  const person = async (email: string, extra: Record<string, unknown> = {}) =>
    (await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email, ...extra })).body
  const reader = async (id: string) =>
    (await call('GET', fillPath(API_PATHS.DASHBOARD_CONTACT, { id }))).body
  const testKey = async () =>
    (await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Sandbox', mode: 'test' })).body
      .token as string
  const built = async (body: Record<string, unknown>) => {
    const made = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, body)
    expect(made.body.error?.message).toBeUndefined()
    const live = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id: made.body.id }))
    expect(live.body.error?.message).toBeUndefined()
    expect(live.body.status).toBe('active')
    return made.body.id as string
  }
  const event = (name: string, email: string, data?: Record<string, unknown>) =>
    call('POST', API_PATHS.DASHBOARD_EVENT_SEND, { name, email, data })
  const runs = async (automationId: string) =>
    (await call('GET', fillPath(API_PATHS.DASHBOARD_RUNS, { automationId }))).body.data as any[]
  const run = async (automationId: string, id: string) =>
    (await call('GET', fillPath(API_PATHS.DASHBOARD_RUN, { automationId, id }))).body
  const runOf = async (automationId: string, email: string) => {
    const found = (await runs(automationId)).find((each) => each.email === email)
    return run(automationId, found.id)
  }
  const later = async (ms: number) => {
    clock.now += ms
    return advanceAutomations(store, ports)
  }
  return { app, store, api, ports, clock, call, page, told, usage, sent, topic, person, reader, testKey, built, event, runs, runOf, later }
}

const address = dashboardSandboxAddress
const EMAILS = API_PATHS.DASHBOARD_EMAILS
const BATCH = API_PATHS.DASHBOARD_EMAIL_BATCH
const one = (id: string) => fillPath(API_PATHS.DASHBOARD_EMAIL, { id })
const letter = { from: SENDER, subject: 'News', text: 'Hello' }
const tokenOf = (link: string): string[] => new URL(link).pathname.split('/').pop()!.split('.')
const mail = (id: string, subject: string, extra: Record<string, unknown> = {}) => ({
  id,
  kind: 'send_email',
  from: SENDER,
  subject,
  html: `<p>${subject}</p>`,
  ...extra,
})
const on = (name: string) => ({ kind: 'event', event: name })

describe.each(Object.keys(STORES))('a topic on a single email on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('sends to those who get the topic, and says who was left out and why', async () => {
    const { call, sent, usage, topic, person } = world()
    const news = await topic('Product news')
    await person('ada@example.com')
    await person('grace@example.com', { topics: { [news.id]: 'opt_out' } })
    await person('linus@example.com', { status: 'unsubscribed' })

    const unknown = await call('POST', EMAILS, { ...letter, to: 'ada@example.com', topicId: 'top_nope' })
    expect({ status: unknown.status, code: unknown.body.error.code }).toEqual({ status: 422, code: 'topic_missing' })
    expect(sent()).toHaveLength(0)

    const before = await usage()
    const made = await call('POST', EMAILS, {
      ...letter,
      to: ['ada@example.com', 'Grace@Example.com'],
      cc: 'linus@example.com',
      bcc: ['new@example.com'],
      topicId: news.id,
    })
    expect(made.status).toBe(200)
    expect(made.body).toMatchObject({
      status: 'queued',
      mode: 'live',
      topicId: news.id,
      to: ['ada@example.com'],
      cc: [],
      bcc: ['new@example.com'],
    })
    expect(made.body.events[0]).toMatchObject({
      type: 'queued',
      detail:
        'Accepted by the API and queued. Left out by the topic Product news: Grace@Example.com (opted out), linus@example.com (unsubscribed).',
    })
    const [out] = sent()
    expect(out).toMatchObject({ to: ['ada@example.com'], bcc: ['new@example.com'] })
    expect(out.cc).toBeUndefined()
    expect(out.headers).toBeUndefined()
    expect((await usage()).transactional).toBe((before.transactional ?? 0) + 2)
    expect((await usage()).marketing ?? 0).toBe(before.marketing ?? 0)

    expect((await call('GET', one(made.body.id))).body.topicId).toBe(news.id)
    const listed = await call('GET', EMAILS)
    expect(listed.body.data.find((each: any) => each.id === made.body.id).topicId).toBe(news.id)

    const plain = await call('POST', EMAILS, { ...letter, to: 'grace@example.com' })
    expect(plain.body).toMatchObject({ status: 'queued', topicId: null, to: ['grace@example.com'] })
    expect(plain.body.events[0].detail).toBe('Accepted by the API and queued.')
  })

  test('lets an address that is no contact follow what the topic says for someone who never chose', async () => {
    const { call, sent, topic, person } = world()
    const news = await topic('Product news')
    const deals = await topic('Deals', { defaultSubscription: 'opt_out' })

    const open = await call('POST', EMAILS, { ...letter, to: 'stranger@example.com', topicId: news.id })
    expect(open.body).toMatchObject({ status: 'queued', to: ['stranger@example.com'] })
    expect(open.body.events[0].detail).toBe('Accepted by the API and queued.')

    const closed = await call('POST', EMAILS, { ...letter, to: 'stranger@example.com', topicId: deals.id })
    expect(closed.status).toBe(200)
    expect(closed.body).toMatchObject({ status: 'failed', to: ['stranger@example.com'] })
    expect(closed.body.events.map((each: any) => [each.type, each.detail])).toEqual([
      ['failed', 'Not sent, because nobody it was for gets the topic Deals: stranger@example.com (not opted in).'],
    ])

    await person('ada@example.com', { topics: { [deals.id]: 'opt_in' } })
    await person('grace@example.com')
    const chosen = await call('POST', EMAILS, {
      ...letter,
      to: ['ada@example.com', 'grace@example.com', 'stranger@example.com'],
      topicId: deals.id,
    })
    expect(chosen.body.to).toEqual(['ada@example.com'])
    expect(chosen.body.events[0].detail).toBe(
      'Accepted by the API and queued. Left out by the topic Deals: grace@example.com (not opted in), stranger@example.com (not opted in).',
    )
    expect(sent().map((each) => each.to)).toEqual([['stranger@example.com'], ['ada@example.com']])
  })

  test('finds a contact from before ids were made from the address', async () => {
    const { call, store, sent, topic } = world()
    const news = await topic('Product news')
    await store.put('contacts', {
      id: 'con_before',
      workspaceId: WORKSPACE,
      createdAt: NOW,
      updatedAt: NOW,
      email: 'old@example.com',
      firstName: 'Old',
      lastName: '',
      status: 'subscribed',
      unsubscribedAt: null,
      properties: {},
      audienceIds: [],
      topics: { [news.id]: 'opt_out' },
    })
    const made = await call('POST', EMAILS, { ...letter, to: ['old@example.com', 'ada@example.com'], topicId: news.id })
    expect(made.body.to).toEqual(['ada@example.com'])
    expect(made.body.events[0].detail).toContain('old@example.com (opted out)')
    expect(sent()).toHaveLength(1)
  })

  test('keeps an email nobody on the topic gets as failed: never sent, never counted, never refused', async () => {
    const { call, sent, usage, told, topic, person } = world()
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/mail' })
    const news = await topic('Product news')
    await person('ada@example.com')
    await person('grace@example.com', { topics: { [news.id]: 'opt_out' } })
    const before = await usage()
    const metrics = (await call('GET', API_PATHS.DASHBOARD_METRICS)).body
    const why = 'Not sent, because nobody it was for gets the topic Product news: grace@example.com (opted out).'
    const body = { ...letter, to: 'grace@example.com', cc: 'ada@example.com', topicId: news.id, idempotencyKey: 'once-1' }

    const failed = await call('POST', EMAILS, body)
    expect(failed.status).toBe(200)
    expect(failed.body).toMatchObject({
      status: 'failed',
      mode: 'live',
      topicId: news.id,
      to: ['grace@example.com'],
      cc: ['ada@example.com'],
    })
    expect(failed.body.events.map((each: any) => [each.type, each.detail])).toEqual([['failed', why]])
    expect(sent()).toHaveLength(0)
    const after = await usage()
    expect(after.transactional ?? 0).toBe(before.transactional ?? 0)
    expect(after.marketing ?? 0).toBe(before.marketing ?? 0)
    expect((await call('GET', API_PATHS.DASHBOARD_METRICS)).body).toEqual(metrics)

    const events = told()
    expect(events.map((each) => each.type)).toEqual(['email.failed'])
    expect(events[0]!.data).toMatchObject({ emailId: failed.body.id, to: ['grace@example.com'], mode: 'live', detail: why })

    const again = await call('POST', EMAILS, body)
    expect(again.body.id).toBe(failed.body.id)
    expect((await call('GET', EMAILS)).body.total).toBe(1)
    expect(told()).toHaveLength(1)
    expect((await call('GET', one(failed.body.id))).body.status).toBe('failed')
    const stuck = await call('POST', fillPath(API_PATHS.DASHBOARD_EMAIL_CANCEL, { id: failed.body.id }))
    expect({ status: stuck.status, code: stuck.body.error.code }).toEqual({ status: 409, code: 'email_not_scheduled' })
  })

  test('tells the webhooks after the answer when the request can defer work', async () => {
    const { app, call, told, topic, person } = world()
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/mail' })
    const news = await topic('Product news')
    await person('grace@example.com', { topics: { [news.id]: 'opt_out' } })
    const waiting: Promise<unknown>[] = []
    const answer = await app.fetch(
      new Request(`${ORIGIN}${EMAILS}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...letter, to: 'grace@example.com', topicId: news.id }),
      }),
      ENV,
      {
        waitUntil: (work: Promise<unknown>) => void waiting.push(work),
        passThroughOnException: () => undefined,
        props: {},
      },
    )
    const body = (await answer.json()) as any
    expect(body).toMatchObject({ status: 'failed', to: ['grace@example.com'] })
    expect(waiting.length).toBeGreaterThan(0)
    await Promise.all(waiting)
    expect(told().map((each) => [each.type, each.data.emailId])).toEqual([['email.failed', body.id]])
  })

  test('lists such an email in a batch with its id, as failed, and refuses nothing for it', async () => {
    const { call, sent, told, topic, person } = world()
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/mail' })
    const news = await topic('Product news')
    await person('ada@example.com')
    await person('grace@example.com', { topics: { [news.id]: 'opt_out' } })
    const fine = { ...letter, to: 'ada@example.com', topicId: news.id }
    const nobody = { ...letter, to: 'grace@example.com', topicId: news.id }
    const half = { ...letter, to: ['ada@example.com', 'grace@example.com'], topicId: news.id }
    const wrong = { ...letter, from: 'dev@not-verified.example', to: 'ada@example.com' }
    const shape = (item: any) => [item.index, item.id === null, item.status === 'failed', item.error?.code ?? null]

    const strict = await call('POST', BATCH, { emails: [fine, nobody, half] })
    expect(strict.status).toBe(200)
    expect(strict.body).toMatchObject({ sent: 2, failed: 1 })
    expect(strict.body.data.map(shape)).toEqual([
      [0, false, false, null],
      [1, false, true, 'topic_opted_out'],
      [2, false, false, null],
    ])
    expect(strict.body.data[1]).toMatchObject({ status: 'failed', mode: 'live' })
    expect(strict.body.data[1].error.message).toBe(
      'Not sent, because nobody it was for gets the topic Product news: grace@example.com (opted out).',
    )
    expect(sent().map((each) => each.to)).toEqual([['ada@example.com'], ['ada@example.com']])
    const kept = await call('GET', one(strict.body.data[1].id))
    expect(kept.body).toMatchObject({ status: 'failed', to: ['grace@example.com'], topicId: news.id })
    expect((await call('GET', one(strict.body.data[2].id))).body.events[0].detail).toContain('grace@example.com (opted out)')
    expect(told().map((each) => each.type)).toEqual(['email.failed'])

    const total = (await call('GET', EMAILS)).body.total
    const refused = await call('POST', BATCH, { emails: [nobody, wrong] })
    expect({ status: refused.status, code: refused.body.error.code }).toEqual({ status: 422, code: 'email_domain_missing' })
    expect(refused.body.error.message.startsWith('Email 1:')).toBe(true)
    const stray = await call('POST', BATCH, { emails: [fine, { ...fine, topicId: 'top_nope' }] })
    expect({ status: stray.status, code: stray.body.error.code }).toEqual({ status: 422, code: 'topic_missing' })
    expect((await call('GET', EMAILS)).body.total).toBe(total)
    expect(sent()).toHaveLength(2)

    const permissive = await call('POST', BATCH, { validation: 'permissive', emails: [wrong, nobody, fine] })
    expect(permissive.status).toBe(200)
    expect(permissive.body).toMatchObject({ sent: 1, failed: 2 })
    expect(permissive.body.data.map(shape)).toEqual([
      [0, true, false, 'email_domain_missing'],
      [1, false, true, 'topic_opted_out'],
      [2, false, false, null],
    ])
    expect(sent()).toHaveLength(3)
  })

  test('checks a scheduled email when the API accepts it', async () => {
    const { call, clock, sent, topic, person } = world()
    const news = await topic('Product news')
    await person('ada@example.com')
    await person('grace@example.com', { topics: { [news.id]: 'opt_out' } })
    const at = new Date(clock.now + HOUR).toISOString()

    const held = await call('POST', EMAILS, { ...letter, to: ['ada@example.com', 'grace@example.com'], topicId: news.id, scheduledAt: at })
    expect(held.body).toMatchObject({ status: 'scheduled', to: ['ada@example.com'], scheduledAt: at })
    expect(held.body.events[0]).toMatchObject({
      type: 'scheduled',
      detail:
        'Scheduled. It is sent at the time you set, to those who still get its topic then. Left out by the topic Product news: grace@example.com (opted out).',
    })
    expect(sent()).toHaveLength(0)

    const never = await call('POST', EMAILS, { ...letter, to: 'grace@example.com', topicId: news.id, scheduledAt: at })
    expect(never.status).toBe(200)
    expect(never.body).toMatchObject({ status: 'failed', scheduledAt: at })
    expect(never.body.events.map((each: any) => each.type)).toEqual(['failed'])
    expect(sent()).toHaveLength(0)
    const moved = await call('PATCH', one(never.body.id), { scheduledAt: new Date(clock.now + 2 * HOUR).toISOString() })
    expect(moved.body.error.code).toBe('email_not_scheduled')
  })

  test('holds the same rules in the sandbox, for a test key and for test addresses', async () => {
    const { call, api, store, usage, testKey, topic, person } = world()
    const token = await testKey()
    const news = await topic('Product news')
    const deals = await topic('Deals', { defaultSubscription: 'opt_out' })
    await person(address('delivered'), { topics: { [news.id]: 'opt_out' } })
    const before = await usage()

    const kept = await call('POST', EMAILS, { ...letter, to: [address('delivered'), address('bounced')], topicId: news.id }, token)
    expect(kept.body).toMatchObject({ mode: 'test', topicId: news.id, to: [address('bounced')] })
    expect(kept.body.events[0].detail).toContain(`${address('delivered')} (opted out)`)
    expect((await call('GET', one(kept.body.id), undefined, token)).body.status).toBe('bounced')

    const none = await call('POST', EMAILS, { ...letter, to: address('delivered'), topicId: deals.id }, token)
    expect(none.body).toMatchObject({ status: 'failed', mode: 'test', to: [address('delivered')] })
    expect(none.body.events.map((each: any) => each.type)).toEqual(['failed'])
    expect(await store.get('sandbox_runs', WORKSPACE, none.body.id)).toBeNull()
    expect((await call('GET', one(none.body.id), undefined, token)).body.status).toBe('failed')

    const real = await call('POST', EMAILS, { ...letter, to: 'stranger@example.com', topicId: deals.id }, token)
    expect(real.body).toMatchObject({ status: 'failed', mode: 'test' })

    const live = await call('POST', EMAILS, { ...letter, to: address('delivered'), topicId: news.id })
    expect(live.body).toMatchObject({ status: 'failed', mode: 'test' })
    const through = await call('POST', EMAILS, { ...letter, to: address('opened'), topicId: news.id })
    expect(through.body).toMatchObject({ mode: 'test', to: [address('opened')] })
    expect((await call('GET', one(through.body.id))).body.status).toBe('opened')

    const after = await usage()
    expect(after.test).toBe((before.test ?? 0) + 2)
    expect(after.transactional ?? 0).toBe(before.transactional ?? 0)
    expect(api.state.emails).toHaveLength(0)
  })

  test('gives one contact a link that takes them out of the topic only, and nobody else a link', async () => {
    const { call, page, sent, topic, person, reader } = world()
    const news = await topic('Product news')
    const ada = await person('ada@example.com')
    await person('grace@example.com')
    const html = '<p>Hi</p><a href="{{unsubscribe_url}}">Leave</a>'

    const made = await call('POST', EMAILS, { ...letter, to: 'ada@example.com', topicId: news.id, html, text: 'Leave: {{unsubscribe_url}}' })
    const [out] = sent()
    const link = String(out.headers['List-Unsubscribe']).slice(1, -1)
    expect(link).toMatch(LINK)
    expect(tokenOf(link)).toHaveLength(4)
    expect(tokenOf(link)[2]).toBe(news.id)
    expect(out.headers['List-Unsubscribe-Post']).toBe('List-Unsubscribe=One-Click')
    expect(out.html).toBe(`<p>Hi</p><a href="${link}">Leave</a>`)
    expect(out.text).toBe(`Leave: ${link}`)
    expect(made.body.html).toBe(out.html)
    expect(made.body.headers).toEqual({})

    const shown = await page('GET', link)
    expect(shown.status).toBe(200)
    expect(shown.text).toContain('Product news')
    const left = await page('POST', link, 'List-Unsubscribe=One-Click')
    expect(left.text).toContain('You will not get Product news from us any more.')
    expect(await reader(ada.id)).toMatchObject({ status: 'subscribed', topics: { [news.id]: 'opt_out' } })
    const after = await call('POST', EMAILS, { ...letter, to: 'ada@example.com', topicId: news.id })
    expect(after.body.status).toBe('failed')

    await call('POST', EMAILS, { ...letter, to: ['grace@example.com', 'stranger@example.com'], topicId: news.id, html: '<a href="{{unsubscribe_url}}">Leave</a>', text: 'Leave: {{unsubscribe_url}}.' })
    const pair = sent().at(-1)
    expect(pair.to).toEqual(['grace@example.com', 'stranger@example.com'])
    expect(pair.headers).toBeUndefined()
    expect(pair.html).toBe('<a href="#">Leave</a>')
    expect(pair.text).toBe('Leave: .')

    await call('POST', EMAILS, { ...letter, to: 'stranger@example.com', topicId: news.id, text: 'Leave: {{unsubscribe_url}}.' })
    expect(sent().at(-1).headers).toBeUndefined()
    expect(sent().at(-1).text).toBe('Leave: .')

    await call('POST', EMAILS, { ...letter, to: 'grace@example.com', cc: 'stranger@example.com', topicId: news.id })
    expect(sent().at(-1).headers).toBeUndefined()

    await call('POST', EMAILS, { ...letter, to: 'grace@example.com', topicId: news.id, headers: { 'list-unsubscribe': '<https://acme.test/u>' }, text: 'Leave: {{unsubscribe_url}}' })
    const own = sent().at(-1)
    expect(own.headers).toEqual({ 'list-unsubscribe': '<https://acme.test/u>' })
    expect(own.text.slice('Leave: '.length)).toMatch(LINK)

    await call('POST', EMAILS, { ...letter, to: 'grace@example.com', text: 'Keep {{unsubscribe_url}}' })
    expect(sent().at(-1).text).toBe('Keep {{unsubscribe_url}}')
    expect(sent().at(-1).headers).toBeUndefined()
  })

  test('fills the link of a template by itself when the email is on a topic', async () => {
    const { call, sent, topic, person } = world()
    const news = await topic('Product news')
    await person('grace@example.com')
    const template = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, {
      name: 'News',
      alias: 'news',
      subject: 'News for {{NAME}}',
      html: '<p>Hi {{NAME}}</p><a href="{{unsubscribe_url}}">Leave</a>',
    })
    await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: template.body.id }))
    const input = { from: SENDER, to: 'grace@example.com', template: { id: 'news', variables: { NAME: 'Grace' } } }

    const bareSend = await call('POST', EMAILS, input)
    expect(bareSend.body.error.code).toBe('template_variable_missing')
    expect(bareSend.body.error.message).toContain('unsubscribe_url')

    const made = await call('POST', EMAILS, { ...input, topicId: news.id })
    expect(made.status).toBe(200)
    const [out] = sent()
    const link = String(out.headers['List-Unsubscribe']).slice(1, -1)
    expect(out.html).toBe(`<p>Hi Grace</p><a href="${link}">Leave</a>`)
    expect(out.subject).toBe('News for Grace')
  })

  test('puts the topic of a broadcast on each of its copies', async () => {
    const { call, topic, person } = world()
    const news = await topic('Product news')
    await person('ada@example.com', { audienceIds: ['aud_01'] })
    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'News', subject: 'News', from: SENDER, audienceId: 'aud_01', topicId: news.id, text: 'News.' })
    await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }))
    const listed = await call('GET', EMAILS)
    expect(listed.body.data.map((each: any) => [each.to, each.topicId])).toEqual([[['ada@example.com'], news.id]])
  })
})

describe.each(Object.keys(STORES))('a topic on the email of an automation on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('refuses a topic that does not exist when a flow is saved and when it is published', async () => {
    const { call, store, topic } = world()
    const news = await topic('Product news')
    const steps = (topicId: string) => [mail('news', 'News', { topicId })]
    const stray = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, { name: 'News', trigger: on('news.ready'), steps: steps('top_nope') })
    expect({ status: stray.status, code: stray.body.error.code }).toEqual({ status: 422, code: 'topic_missing' })
    expect(stray.body.error.message).toBe('There is no topic with that id. It is named by the step news.')

    const made = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, { name: 'News', trigger: on('news.ready'), steps: steps(news.id) })
    expect(made.status).toBe(200)
    expect(made.body.steps[0].topicId).toBe(news.id)
    const path = fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id: made.body.id })
    const changed = await call('PATCH', path, { steps: steps('top_nope') })
    expect(changed.body.error.code).toBe('topic_missing')
    expect((await call('GET', path)).body.steps[0].topicId).toBe(news.id)

    await store.remove('topics', WORKSPACE, news.id)
    const early = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id: made.body.id }))
    expect({ status: early.status, code: early.body.error.code }).toEqual({ status: 422, code: 'automation_incomplete' })
    expect(early.body.error.message).toContain('Step news: There is no topic with that id.')
  })

  test('keeps a topic that a draft or a published flow names', async () => {
    const { call, built, topic } = world()
    const news = await topic('Product news')
    const deals = await topic('Deals')
    const spare = await topic('Spare')
    const gone = (id: string) => call('DELETE', fillPath(API_PATHS.DASHBOARD_TOPIC, { id }))
    const id = await built({ name: 'News', trigger: on('news.ready'), steps: [mail('news', 'News', { topicId: news.id })] })
    const path = fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id })

    expect((await gone(spare.id)).body).toMatchObject({ object: 'topic', deleted: true })
    const held = await gone(news.id)
    expect({ status: held.status, code: held.body.error.code }).toEqual({ status: 409, code: 'topic_in_use' })
    expect(held.body.error.message).toContain('an automation')

    await call('PATCH', path, { steps: [mail('news', 'News', { topicId: deals.id })] })
    expect((await gone(news.id)).body.error.code).toBe('topic_in_use')
    expect((await gone(deals.id)).body.error.code).toBe('topic_in_use')

    await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id }))
    expect((await gone(news.id)).body).toMatchObject({ object: 'topic', id: news.id, deleted: true })
    await call('PATCH', path, { steps: [mail('news', 'News')] })
    expect((await gone(deals.id)).body.error.code).toBe('topic_in_use')
    await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id }))
    expect((await gone(deals.id)).body).toMatchObject({ object: 'topic', id: deals.id, deleted: true })
  })

  test('skips the step for a person who does not get the topic, and lets the run go on', async () => {
    const { call, page, built, event, sent, runOf, topic, person, reader, usage } = world()
    const news = await topic('Product news')
    const deals = await topic('Deals', { defaultSubscription: 'opt_out' })
    const ada = await person('ada@example.com', { firstName: 'Ada' })
    await person('grace@example.com', { topics: { [news.id]: 'opt_out' } })
    await person('linus@example.com', { status: 'unsubscribed' })
    const id = await built({
      name: 'Receipts and news',
      trigger: on('order.paid'),
      settings: { respectUnsubscribes: false },
      steps: [mail('news', 'News', { topicId: news.id }), mail('deal', 'A deal', { topicId: deals.id }), mail('receipt', 'Your receipt')],
    })
    const before = await usage()

    await event('order.paid', 'ada@example.com')
    const toAda = sent()
    expect(toAda.map((each) => each.subject)).toEqual(['News', 'Your receipt'])
    const link = String(toAda[0].headers['List-Unsubscribe']).slice(1, -1)
    expect(link).toMatch(LINK)
    expect(tokenOf(link)).toHaveLength(4)
    expect(tokenOf(link)[2]).toBe(news.id)
    expect(toAda[0].headers['List-Unsubscribe-Post']).toBe('List-Unsubscribe=One-Click')
    expect(toAda[0].html).toContain(`<a href="${link}">Unsubscribe</a>`)
    expect(toAda[0].stream).not.toBe('broadcast')
    expect(toAda[1].headers).toBeUndefined()
    const adaRun = await runOf(id, 'ada@example.com')
    expect(adaRun.status).toBe('completed')
    expect(adaRun.steps.map((step: any) => [step.id, step.outcome, step.detail])).toEqual([
      ['news', 'sent', ''],
      ['deal', 'skipped', 'Skipped, because they do not get the topic Deals (not opted in).'],
      ['receipt', 'sent', ''],
    ])
    const rows = (await call('GET', EMAILS)).body.data
    expect(rows.find((each: any) => each.subject === 'News').topicId).toBe(news.id)
    expect(rows.find((each: any) => each.subject === 'Your receipt').topicId).toBeNull()
    const after = await usage()
    expect(after.transactional).toBe((before.transactional ?? 0) + 2)
    expect(after.marketing ?? 0).toBe(before.marketing ?? 0)

    expect((await page('POST', link, 'List-Unsubscribe=One-Click')).text).toContain('You will not get Product news from us any more.')
    expect(await reader(ada.id)).toMatchObject({ status: 'subscribed', topics: { [news.id]: 'opt_out' } })

    await event('order.paid', 'grace@example.com')
    await event('order.paid', 'linus@example.com')
    await event('order.paid', 'stranger@example.com')
    expect(sent().slice(2).map((each) => [each.to[0], each.subject])).toEqual([
      ['grace@example.com', 'Your receipt'],
      ['linus@example.com', 'Your receipt'],
      ['stranger@example.com', 'News'],
      ['stranger@example.com', 'Your receipt'],
    ])
    expect(sent().find((each) => each.to[0] === 'stranger@example.com' && each.subject === 'News').headers).toBeUndefined()
    const graceRun = await runOf(id, 'grace@example.com')
    expect(graceRun.status).toBe('completed')
    expect(graceRun.steps.map((step: any) => [step.id, step.outcome, step.detail]).slice(0, 2)).toEqual([
      ['news', 'skipped', 'Skipped, because they do not get the topic Product news (opted out).'],
      ['deal', 'skipped', 'Skipped, because they do not get the topic Deals (not opted in).'],
    ])
    expect((await runOf(id, 'linus@example.com')).steps[0]).toMatchObject({
      outcome: 'skipped',
      detail: 'Skipped, because they do not get the topic Product news (unsubscribed).',
    })
    expect((await runOf(id, 'stranger@example.com')).steps.map((step: any) => step.outcome)).toEqual(['sent', 'skipped', 'sent'])

    const stats = (await call('GET', fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id }))).body
    expect(stats.stats).toMatchObject({ entered: 4, completed: 4, failed: 0, sent: 6 })
    expect(stats.stepStats.find((step: any) => step.id === 'news')).toMatchObject({ entered: 4, sent: 2, skipped: 2 })
    expect(stats.stepStats.find((step: any) => step.id === 'deal')).toMatchObject({ entered: 4, sent: 0, skipped: 4 })
  })

  test('ends the run of an unsubscribed contact as before when the automation respects unsubscribes', async () => {
    const { call, built, event, later, sent, runOf, usage, topic, person } = world()
    const news = await topic('Product news')
    const ada = await person('ada@example.com')
    await person('grace@example.com')
    await person('linus@example.com', { topics: { [news.id]: 'opt_out' } })
    const id = await built({
      name: 'News',
      trigger: on('news.ready'),
      steps: [{ id: 'pause', kind: 'delay', amount: 1, unit: 'hours' }, mail('news', 'News', { topicId: news.id })],
    })
    const before = await usage()
    await event('news.ready', 'ada@example.com')
    await event('news.ready', 'grace@example.com')
    await event('news.ready', 'linus@example.com')
    await call('PATCH', fillPath(API_PATHS.DASHBOARD_CONTACT, { id: ada.id }), { status: 'unsubscribed' })
    await later(HOUR + 60_000)
    expect(await runOf(id, 'ada@example.com')).toMatchObject({ status: 'exited', reason: 'unsubscribed' })
    expect(await runOf(id, 'linus@example.com')).toMatchObject({ status: 'completed', reason: null })
    expect((await runOf(id, 'linus@example.com')).steps.at(-1)).toMatchObject({ id: 'news', outcome: 'skipped' })
    expect(sent().map((each) => each.to[0])).toEqual(['grace@example.com'])
    const [out] = sent()
    expect(tokenOf(String(out.headers['List-Unsubscribe']).slice(1, -1))[2]).toBe(news.id)
    expect(out.stream).toBe('broadcast')
    const after = await usage()
    expect(after.marketing).toBe((before.marketing ?? 0) + 1)
    expect(after.transactional ?? 0).toBe(before.transactional ?? 0)
  })

  test('sends to nobody once the topic is gone, and respects a choice made after the run began', async () => {
    const { store, built, event, later, sent, runOf, topic, person } = world()
    const news = await topic('Product news')
    const id = await built({
      name: 'Later news',
      trigger: on('news.ready'),
      settings: { respectUnsubscribes: false },
      steps: [{ id: 'pause', kind: 'delay', amount: 1, unit: 'hours' }, mail('news', 'News', { topicId: news.id }), mail('after', 'After')],
    })
    await event('news.ready', 'stranger@example.com')
    await event('news.ready', 'ada@example.com')
    await person('stranger@example.com', { topics: { [news.id]: 'opt_out' } })
    await later(HOUR + 60_000)
    const lettersTo = (address: string) =>
      sent().flatMap((each) => (each.to[0] === address ? [each.subject] : []))
    expect(lettersTo('stranger@example.com')).toEqual(['After'])
    expect(lettersTo('ada@example.com')).toEqual(['News', 'After'])
    expect(sent()).toHaveLength(3)
    expect((await runOf(id, 'stranger@example.com')).steps[1]).toMatchObject({
      id: 'news',
      outcome: 'skipped',
      detail: 'Skipped, because they do not get the topic Product news (opted out).',
    })

    await event('news.ready', 'grace@example.com')
    await store.remove('topics', WORKSPACE, news.id)
    await later(HOUR + 60_000)
    const run = await runOf(id, 'grace@example.com')
    expect(run.status).toBe('completed')
    expect(run.steps.map((step: any) => [step.id, step.outcome, step.detail]).slice(1)).toEqual([
      ['news', 'skipped', 'Skipped, because the topic of this email is gone.'],
      ['after', 'sent', ''],
    ])
    expect(sent().at(-1)).toMatchObject({ to: ['grace@example.com'], subject: 'After' })
  })

  test('leaves the topic out of a test run and of a step with an address of its own', async () => {
    const { call, built, event, sent, topic, person } = world()
    const news = await topic('Product news')
    await person('grace@example.com', { topics: { [news.id]: 'opt_out' } })
    const id = await built({
      name: 'Notices',
      trigger: on('order.paid'),
      settings: { respectUnsubscribes: false },
      steps: [mail('team', 'An order', { topicId: news.id, to: 'team@example.com' }), mail('news', 'News', { topicId: news.id })],
    })
    await event('order.paid', 'grace@example.com')
    expect(sent().map((each) => [each.to[0], each.subject])).toEqual([['team@example.com', 'An order']])
    expect(sent()[0].headers).toBeUndefined()
    expect((await call('GET', EMAILS)).body.data[0].topicId).toBeNull()

    const tried = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_TEST, { id }), { email: 'grace@example.com' })
    expect(tried.body.steps.map((step: any) => step.outcome)).toEqual(['sent', 'sent'])
    expect(sent().slice(1).map((each) => [each.to[0], each.subject])).toEqual([
      ['team@example.com', '[Test] An order'],
      ['grace@example.com', '[Test] News'],
    ])
    expect(sent().at(-1).headers).toBeUndefined()
  })
})

describe.each(Object.keys(STORES))('the fallback of a property in an automation on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('fills a slot with the value of the contact first and the fallback second', async () => {
    const { call, built, event, sent, runOf, person } = world()
    await call('POST', API_PATHS.DASHBOARD_CONTACT_PROPERTIES, { key: 'plan', fallback: 'free' })
    await call('POST', API_PATHS.DASHBOARD_CONTACT_PROPERTIES, { key: 'seats', type: 'number' })
    await person('ada@example.com', { firstName: 'Ada', properties: { plan: 'pro' } })
    await person('grace@example.com', { firstName: 'Grace' })
    const id = await built({
      name: 'Plans',
      trigger: on('plan.checked'),
      settings: { respectUnsubscribes: false },
      steps: [
        mail('plan', '{{first_name}} is on {{plan}}', {
          html: '<p>You are on {{plan}}.</p>',
          text: 'You are on {{plan}}.',
          replyTo: '{{plan}}@mail.example.com',
        }),
      ],
    })
    await event('plan.checked', 'ada@example.com')
    await event('plan.checked', 'grace@example.com')
    await event('plan.checked', 'stranger@example.com')
    await event('plan.checked', 'linus@example.com', { plan: 'team' })
    expect(sent().map((each) => [each.to[0], each.subject, each.text, each.replyTo])).toEqual([
      ['ada@example.com', 'Ada is on pro', 'You are on pro.', 'pro@mail.example.com'],
      ['grace@example.com', 'Grace is on free', 'You are on free.', 'free@mail.example.com'],
      ['stranger@example.com', 'is on free', 'You are on free.', 'free@mail.example.com'],
      ['linus@example.com', 'is on team', 'You are on team.', 'team@mail.example.com'],
    ])
    expect((await runOf(id, 'grace@example.com')).status).toBe('completed')

    const strict = await built({
      name: 'Seats',
      trigger: on('seats.checked'),
      settings: { respectUnsubscribes: false },
      steps: [mail('seats', 'You have {{seats}} seats')],
    })
    await event('seats.checked', 'grace@example.com')
    const failed = await runOf(strict, 'grace@example.com')
    expect(failed).toMatchObject({ status: 'failed', reason: 'missing_variable' })
    expect(failed.detail).toContain('No value for seats.')
  })

  test('fills the values of a step and the slots of other steps, and puts the default of a template first', async () => {
    const { call, store, built, event, sent, person, reader } = world()
    await call('POST', API_PATHS.DASHBOARD_CONTACT_PROPERTIES, { key: 'plan', fallback: 'free' })
    await call('POST', API_PATHS.DASHBOARD_CONTACT_PROPERTIES, { key: 'city', fallback: 'your city' })
    const grace = await person('grace@example.com', { firstName: 'Grace' })
    const template = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, {
      name: 'Plan',
      alias: 'plan',
      subject: '{{LINE}}',
      html: '<p>{{plan}} in {{city}}</p>',
      defaults: { plan: 'starter' },
    })
    await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: template.body.id }))
    await built({
      name: 'Plans',
      trigger: on('plan.checked'),
      settings: { respectUnsubscribes: false },
      steps: [
        { id: 'note', kind: 'send_email', from: SENDER, template: 'plan', variables: { LINE: 'On {{plan}}' } },
        { id: 'tell', kind: 'send_event', event: 'plan.told', data: { plan: '{{plan}}' } },
        { id: 'keep', kind: 'update_contact', properties: { seen_plan: '{{plan}}' } },
      ],
    })
    await event('plan.checked', 'grace@example.com')
    const [out] = sent()
    expect(out.subject).toBe('On free')
    expect(out.html).toBe('<p>starter in your city</p>')
    const logged = await store.list('event_logs', { workspaceId: WORKSPACE, filters: { name: 'plan.told' }, limit: 10, offset: 0 })
    expect(logged.rows.map((row) => row.data)).toEqual([{ plan: 'free' }])
    expect((await reader(grace.id)).properties).toEqual({ seen_plan: 'free' })
  })

  test('never takes a fallback for the value of a contact in a condition, a branch or a trigger', async () => {
    const { call, built, event, sent, runOf, person } = world()
    await call('POST', API_PATHS.DASHBOARD_CONTACT_PROPERTIES, { key: 'plan', fallback: 'free' })
    await person('ada@example.com', { properties: { plan: 'free' } })
    await person('grace@example.com')
    const isFree = { kind: 'contact', field: 'plan', operator: 'equals', value: 'free' }
    const hasPlan = { kind: 'contact', field: 'plan', operator: 'exists' }
    const id = await built({
      name: 'Upsell',
      trigger: on('plan.checked'),
      settings: { respectUnsubscribes: false },
      steps: [
        { id: 'free', kind: 'condition', conditions: [isFree], yes: 'upsell', no: 'split' },
        mail('upsell', 'Try pro on {{plan}}', { next: null }),
        {
          id: 'split',
          kind: 'branch',
          branches: [
            { name: 'Free', conditions: [isFree], to: 'upsell' },
            { name: 'Any plan', conditions: [hasPlan], to: 'upsell' },
          ],
          no: 'same',
        },
        { id: 'same', kind: 'condition', conditions: [{ kind: 'data', field: 'tier', operator: 'equals', value: '{{plan}}' }], yes: 'upsell', no: 'thanks' },
        mail('thanks', 'Thanks on {{plan}}', { next: null }),
      ],
    })
    await event('plan.checked', 'ada@example.com')
    await event('plan.checked', 'grace@example.com', { tier: 'free' })
    await event('plan.checked', 'stranger@example.com', { tier: 'free' })
    expect(sent().map((each) => [each.to[0], each.subject])).toEqual([
      ['ada@example.com', 'Try pro on free'],
      ['grace@example.com', 'Thanks on free'],
      ['stranger@example.com', 'Thanks on free'],
    ])
    expect((await runOf(id, 'ada@example.com')).steps.map((step: any) => [step.id, step.outcome])).toEqual([
      ['free', 'yes'],
      ['upsell', 'sent'],
    ])
    for (const email of ['grace@example.com', 'stranger@example.com']) {
      expect((await runOf(id, email)).steps.map((step: any) => [step.id, step.outcome])).toEqual([
        ['free', 'no'],
        ['split', 'no'],
        ['same', 'no'],
        ['thanks', 'sent'],
      ])
    }

    const gated = await built({
      name: 'Only free',
      trigger: { ...on('plan.gated'), conditions: [isFree] },
      settings: { respectUnsubscribes: false },
      steps: [mail('note', 'For the free plan')],
    })
    expect((await event('plan.gated', 'grace@example.com')).body.started).toBe(0)
    expect((await event('plan.gated', 'ada@example.com')).body.started).toBe(1)
    expect((await runOf(gated, 'ada@example.com')).status).toBe('completed')
  })
})

describe('the migration that gives an email its topic', () => {
  test('writes no topic on the emails that were there, and leaves one that has a topic alone', async () => {
    const db = sqliteD1()
    const store = d1DashboardStore(db)
    const insert = db.raw.query(
      'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
    const row = (id: string, more: Record<string, unknown> = {}) =>
      JSON.stringify({ id, workspaceId: 'ws_a', createdAt: 1, updatedAt: 1, ...more })
    insert.run('emails', 'ws_a', 'em_old', 1, 1, '', row('em_old', { subject: 'Old', status: 'delivered' }))
    insert.run('emails', 'ws_a', 'em_new', 1, 1, '', row('em_new', { subject: 'New', status: 'queued', topicId: 'top_1' }))
    insert.run('broadcasts', 'ws_a', 'bc_old', 1, 1, '', row('bc_old', { name: 'Old' }))
    expect((await store.get('emails', 'ws_a', 'em_old')) as unknown as Record<string, unknown>).not.toHaveProperty('topicId')

    const backfill = readFileSync(
      join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations', '0036_email_topics.sql'),
      'utf8',
    )
    db.raw.exec(backfill)
    db.raw.exec(backfill)
    const old = (await store.get('emails', 'ws_a', 'em_old')) as unknown as Record<string, unknown>
    expect(old).toHaveProperty('topicId')
    expect(old.topicId).toBeNull()
    expect(old.subject).toBe('Old')
    expect((await store.get('emails', 'ws_a', 'em_new'))?.topicId).toBe('top_1')
    expect((await store.get('broadcasts', 'ws_a', 'bc_old')) as unknown as Record<string, unknown>).not.toHaveProperty('topicId')
  })
})
