import { beforeEach, describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_EMAIL_HANDED_DETAIL,
  DASHBOARD_EMAIL_HELD_DETAIL,
  DASHBOARD_EMAIL_SENDER_GONE,
  DASHBOARD_EMAIL_TOPIC_GONE,
  DASHBOARD_EMAIL_UNREACHED,
  DASHBOARD_HELD_PER_TICK,
} from '#api/constants/dashboard-email-holds'
import { DASHBOARD_EMAIL_SCHEDULED_DETAIL } from '#api/constants/dashboard-emails'
import { DASHBOARD_PLATFORM_SEND_KEY } from '#api/constants/dashboard-platform'
import { dashboardSandboxAddress } from '#api/constants/dashboard-sandbox'
import { DASHBOARD_EMAIL_STATUSES } from '#api/constants/dashboard-sets'
import { fillPath } from '#api/constants/paths'
import { handOverHeldEmails, heldFilesPrefixOf } from '#api/lib/dashboard/email-holds'
import { memoryFiles } from '#api/lib/dashboard/files'
import { uncountEmail } from '#api/lib/dashboard/plan-usage'
import { dashboardPlatform } from '#api/lib/dashboard/platform'
import { dashboardPorts, platformPortsOf } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { fakePlatform } from '#api/testing/fake-platform'
import { claimPlanOf, sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardEnv,
  DashboardPorts,
  DashboardSeed,
  DashboardStore,
} from '#api/types/interfaces/dashboard'

const ORIGIN = 'http://localhost'
const OWNER = 'nm_live_owner'
const WORKSPACE = 'ws_demo'
const NOW = Date.UTC(2026, 11, 12, 10, 0, 0)
const MINUTE = 60_000
const HOUR = 3_600_000
const DAY = 86_400_000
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

const world = (storage = true) => {
  const store = makeStore()
  const api = fakePlatform(OWNER, Date.now)
  const clock = { now: NOW }
  const posts: { url: string; body: string }[] = []
  const files = memoryFiles()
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
    files: storage ? files : null,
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
  const told = () =>
    posts
      .map((post) => JSON.parse(post.body) as { type: string; data: any })
      .filter((each) => each.type.startsWith('email.'))
  const usage = async () => (await store.get('workspaces', WORKSPACE, WORKSPACE))!.usage
  const sent = () => api.state.emails.map((mail) => mail.body as any)
  const sends = () =>
    api.state.calls.filter((each) => each.idempotencyKey?.startsWith(DASHBOARD_PLATFORM_SEND_KEY))
  const topic = async (name: string, extra: Record<string, unknown> = {}) =>
    (await call('POST', API_PATHS.DASHBOARD_TOPICS, { name, ...extra })).body
  const person = async (email: string, extra: Record<string, unknown> = {}) =>
    (await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email, ...extra })).body
  const choose = (id: string, topicId: string, choice: string) =>
    call('PATCH', fillPath(API_PATHS.DASHBOARD_CONTACT, { id }), { topics: { [topicId]: choice } })
  const testKey = async () =>
    (await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Sandbox', mode: 'test' })).body
      .token as string
  const read = async (id: string, token?: string) =>
    (await call('GET', fillPath(API_PATHS.DASHBOARD_EMAIL, { id }), undefined, token)).body
  const sentCount = async () =>
    (await call('GET', API_PATHS.DASHBOARD_METRICS)).body.totals.sent as number
  const later = (ms: number, over: DashboardPorts = ports) => {
    clock.now += ms
    return handOverHeldEmails(store, over)
  }
  return {
    store,
    api,
    ports,
    files,
    clock,
    call,
    told,
    usage,
    sent,
    sends,
    topic,
    person,
    choose,
    testKey,
    read,
    sentCount,
    later,
  }
}

const address = dashboardSandboxAddress
const EMAILS = API_PATHS.DASHBOARD_EMAILS
const one = (id: string) => fillPath(API_PATHS.DASHBOARD_EMAIL, { id })
const cancel = (id: string) => fillPath(API_PATHS.DASHBOARD_EMAIL_CANCEL, { id })
const letter = { from: SENDER, subject: 'News', text: 'Hello' }
const AT = new Date(NOW + HOUR).toISOString()
const kinds = (events: any[]) => events.map((each) => [each.type, each.detail])

describe.each(Object.keys(STORES))('a scheduled email on a topic on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('a slow service does not keep the rest of the schedule, and what is left goes in the next run', async () => {
    const { store, call, ports, clock, sends, topic, later } = world()
    const news = await topic('Product news')
    const ids: string[] = []
    for (let index = 0; index < 8; index += 1) {
      const made = await call('POST', EMAILS, { ...letter, to: `reader${index}@example.com`, topicId: news.id, scheduledAt: AT })
      expect(made.status).toBe(200)
      ids.push(made.body.id)
    }
    const deliver = ports.deliver!
    const slow: DashboardPorts = {
      ...ports,
      deliver: async (outgoing, tracking) => {
        clock.now += 8_000
        return deliver(outgoing, tracking)
      },
    }
    expect(await later(2 * HOUR, slow)).toBe(4)
    expect(clock.now - NOW - 2 * HOUR).toBe(32_000)
    expect(await later(0)).toBe(4)
    expect(sends()).toHaveLength(8)
    const handed = await Promise.all(ids.map((id) => store.get('emails', WORKSPACE, id)))
    expect(new Set(handed.map((row) => row?.providerId)).size).toBe(8)
    expect(handed.every((row) => row?.providerId)).toBe(true)
    expect(await later(HOUR)).toBe(0)
  })

  test('is held until its time and then goes to those who still get the topic', async () => {
    const { call, sent, usage, topic, person, choose, read, sentCount, later } = world()
    const news = await topic('Product news')
    await person('ada@example.com')
    const grace = await person('grace@example.com')
    await person('linus@example.com', { topics: { [news.id]: 'opt_out' } })
    const before = await usage()
    const counted = await sentCount()

    const made = await call('POST', EMAILS, {
      ...letter,
      to: ['ada@example.com', 'grace@example.com', 'linus@example.com'],
      topicId: news.id,
      scheduledAt: AT,
    })
    expect(made.status).toBe(200)
    expect(made.body).toMatchObject({
      status: 'scheduled',
      to: ['ada@example.com', 'grace@example.com'],
      scheduledAt: AT,
    })
    expect(made.body.events[0].detail).toBe(
      `${DASHBOARD_EMAIL_HELD_DETAIL} Left out by the topic Product news: linus@example.com (opted out).`,
    )
    expect(sent()).toHaveLength(0)
    expect((await usage()).transactional).toBe((before.transactional ?? 0) + 2)

    expect((await choose(grace.id, news.id, 'opt_out')).status).toBe(200)
    expect(await later(HOUR - MINUTE)).toBe(0)
    expect(sent()).toHaveLength(0)
    expect((await read(made.body.id)).status).toBe('scheduled')

    expect(await later(MINUTE)).toBe(1)
    expect(sent()).toHaveLength(1)
    const [out] = sent()
    expect(out.to).toEqual(['ada@example.com'])
    expect(out.scheduledAt).toBeUndefined()
    const shown = await read(made.body.id)
    expect(shown).toMatchObject({ status: 'queued', to: ['ada@example.com'], scheduledAt: AT })
    expect(kinds(shown.events)).toEqual([
      ['scheduled', made.body.events[0].detail],
      [
        'queued',
        `${DASHBOARD_EMAIL_HANDED_DETAIL} Left out by the topic Product news: grace@example.com (opted out).`,
      ],
    ])
    expect((await usage()).transactional).toBe((before.transactional ?? 0) + 1)
    expect(await sentCount()).toBe(counted + 1)

    expect(await later(MINUTE)).toBe(0)
    expect(sent()).toHaveLength(1)
  })

  test('keeps an email nobody gets any more as failed, tells the webhooks and gives its count back', async () => {
    const { call, sent, told, usage, topic, person, choose, read, sentCount, later } = world()
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/mail' })
    const news = await topic('Product news')
    const grace = await person('grace@example.com')
    await person('ada@example.com')
    const before = await usage()
    const counted = await sentCount()

    const made = await call('POST', EMAILS, {
      ...letter,
      to: 'grace@example.com',
      cc: 'ada@example.com',
      topicId: news.id,
      scheduledAt: AT,
    })
    expect(made.body.status).toBe('scheduled')
    expect((await usage()).transactional).toBe((before.transactional ?? 0) + 2)
    await choose(grace.id, news.id, 'opt_out')

    expect(await later(HOUR)).toBe(1)
    expect(sent()).toHaveLength(0)
    const why =
      'Not sent, because nobody it was for gets the topic Product news: grace@example.com (opted out).'
    const shown = await read(made.body.id)
    expect(shown).toMatchObject({
      status: 'failed',
      to: ['grace@example.com'],
      cc: ['ada@example.com'],
    })
    expect(shown.events.at(-1)).toMatchObject({ type: 'failed', detail: why })
    expect(told().map((each) => each.type)).toEqual(['email.scheduled', 'email.failed'])
    expect(told()[1]!.data).toMatchObject({ emailId: made.body.id, detail: why, mode: 'live' })
    expect((await usage()).transactional ?? 0).toBe(before.transactional ?? 0)
    expect(await sentCount()).toBe(counted)

    const stuck = await call('POST', cancel(made.body.id))
    expect(stuck.body.error.code).toBe('email_not_scheduled')
    expect(await later(MINUTE)).toBe(0)
  })

  test('sends to a reader who opted out and back in, and not to one it left out when accepted', async () => {
    const { call, sent, topic, person, choose, read, later } = world()
    const news = await topic('Product news')
    const grace = await person('grace@example.com')
    const linus = await person('linus@example.com', { topics: { [news.id]: 'opt_out' } })

    const made = await call('POST', EMAILS, {
      ...letter,
      to: ['grace@example.com', 'linus@example.com'],
      topicId: news.id,
      scheduledAt: AT,
    })
    expect(made.body.to).toEqual(['grace@example.com'])
    await choose(grace.id, news.id, 'opt_out')
    await choose(grace.id, news.id, 'opt_in')
    await choose(linus.id, news.id, 'opt_in')

    expect(await later(HOUR)).toBe(1)
    expect(sent().map((each) => each.to)).toEqual([['grace@example.com']])
    const shown = await read(made.body.id)
    expect(shown.events.at(-1)).toMatchObject({
      type: 'queued',
      detail: DASHBOARD_EMAIL_HANDED_DETAIL,
    })
  })

  test('sends nothing if its topic is gone all the same', async () => {
    const { store, call, sent, told, usage, topic, person, read, later } = world()
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/mail' })
    const news = await topic('Product news')
    await person('ada@example.com')
    const before = await usage()
    const made = await call('POST', EMAILS, {
      ...letter,
      to: 'ada@example.com',
      topicId: news.id,
      scheduledAt: AT,
    })
    const refused = await call('DELETE', fillPath(API_PATHS.DASHBOARD_TOPIC, { id: news.id }))
    expect(refused.body.error.code).toBe('topic_in_use')
    expect(await store.remove('topics', WORKSPACE, news.id)).toBe(true)

    expect(await later(HOUR)).toBe(1)
    expect(sent()).toHaveLength(0)
    const shown = await read(made.body.id)
    expect(shown.status).toBe('failed')
    expect(shown.events.at(-1)).toMatchObject({ type: 'failed', detail: DASHBOARD_EMAIL_TOPIC_GONE })
    expect(told().map((each) => each.type)).toEqual(['email.scheduled', 'email.failed'])
    expect((await usage()).transactional ?? 0).toBe(before.transactional ?? 0)
  })

  test('keeps its topic while it waits, and lets it go once the email is sent or cancelled', async () => {
    const { call, topic, person, later } = world()
    const news = await topic('Product news')
    const other = await topic('Deals')
    await person('ada@example.com')
    const remove = (id: string) => call('DELETE', fillPath(API_PATHS.DASHBOARD_TOPIC, { id }))
    const outcome = async (id: string) => {
      const answer = await remove(id)
      return { status: answer.status, code: answer.body.error?.code }
    }
    const inUse = { status: 409, code: 'topic_in_use' }
    await call('POST', EMAILS, { ...letter, to: 'ada@example.com', topicId: news.id, scheduledAt: AT })
    const second = await call('POST', EMAILS, {
      ...letter,
      to: 'ada@example.com',
      topicId: news.id,
      scheduledAt: new Date(NOW + 2 * HOUR).toISOString(),
    })
    expect(await outcome(news.id)).toEqual(inUse)
    expect((await remove(other.id)).body).toMatchObject({ id: other.id, deleted: true })

    expect(await later(HOUR)).toBe(1)
    expect(await outcome(news.id)).toEqual(inUse)

    expect((await call('POST', cancel(second.body.id))).body.status).toBe('canceled')
    expect((await remove(news.id)).body).toMatchObject({ object: 'topic', id: news.id, deleted: true })
  })

  test('keeps the topic of a broadcast that is scheduled and has not started', async () => {
    const { call, topic, person } = world()
    const news = await topic('Product news')
    const readers = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Readers' })).body
    await person('ada@example.com', { audienceIds: [readers.id] })
    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, {
      name: 'Later',
      subject: 'Later',
      from: SENDER,
      audienceId: readers.id,
      topicId: news.id,
      text: 'Later',
    })
    const send = fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id })
    expect((await call('POST', send, { scheduledAt: AT })).body.status).toBe('scheduled')
    const held = await call('DELETE', fillPath(API_PATHS.DASHBOARD_TOPIC, { id: news.id }))
    expect({ status: held.status, code: held.body.error.code }).toEqual({
      status: 409,
      code: 'topic_in_use',
    })
  })

  test('moves and cancels a held email without asking the platform', async () => {
    const { api, call, sent, usage, topic, person, read, later } = world()
    const news = await topic('Product news')
    await person('ada@example.com')
    const before = await usage()
    const made = await call('POST', EMAILS, {
      ...letter,
      to: 'ada@example.com',
      topicId: news.id,
      scheduledAt: AT,
    })
    const moved = new Date(NOW + 2 * HOUR).toISOString()
    const change = await call('PATCH', one(made.body.id), { scheduledAt: moved })
    expect(change.status).toBe(200)
    expect(change.body).toMatchObject({ status: 'scheduled', scheduledAt: moved })
    expect(api.state.moved).toEqual({})

    expect(await later(HOUR)).toBe(0)
    expect(sent()).toHaveLength(0)
    expect(await later(HOUR)).toBe(1)
    expect(sent()).toHaveLength(1)
    const late = await call('PATCH', one(made.body.id), {
      scheduledAt: new Date(NOW + 3 * HOUR).toISOString(),
    })
    expect(late.body.error.code).toBe('email_not_scheduled')

    const second = await call('POST', EMAILS, {
      ...letter,
      to: 'ada@example.com',
      topicId: news.id,
      scheduledAt: new Date(NOW + 4 * HOUR).toISOString(),
    })
    expect((await usage()).transactional).toBe((before.transactional ?? 0) + 2)
    const cancelled = await call('POST', cancel(second.body.id))
    expect(cancelled.body.status).toBe('canceled')
    expect(api.state.cancelled).toEqual([])
    expect((await usage()).transactional).toBe((before.transactional ?? 0) + 1)
    expect(await later(2 * HOUR)).toBe(0)
    expect(sent()).toHaveLength(1)
    expect((await read(second.body.id)).status).toBe('canceled')
  })

  test('hands an email over once, however often the job runs', async () => {
    const { store, ports, call, sent, topic, person, clock } = world()
    const news = await topic('Product news')
    await person('ada@example.com')
    await call('POST', EMAILS, { ...letter, to: 'ada@example.com', topicId: news.id, scheduledAt: AT })
    clock.now += HOUR
    const runs = await Promise.all([
      handOverHeldEmails(store, ports),
      handOverHeldEmails(store, ports),
    ])
    expect(runs.toSorted()).toEqual([0, 1])
    expect(await handOverHeldEmails(store, ports)).toBe(0)
    clock.now += 10 * MINUTE
    expect(await handOverHeldEmails(store, ports)).toBe(0)
    expect(sent()).toHaveLength(1)
  })

  test('tries again while the platform cannot be reached, with the same request and key', async () => {
    const { api, call, sent, sends, usage, topic, person, read, later } = world()
    const news = await topic('Product news')
    await person('ada@example.com')
    const before = await usage()
    const made = await call('POST', EMAILS, {
      ...letter,
      to: 'ada@example.com',
      topicId: news.id,
      scheduledAt: AT,
      idempotencyKey: 'news-1',
    })
    api.state.refuseSend = { status: 503, code: 'unavailable', message: 'Try again later.' }

    expect(await later(HOUR)).toBe(1)
    expect(sent()).toHaveLength(0)
    expect((await read(made.body.id)).status).toBe('queued')
    expect(await later(MINUTE)).toBe(1)
    api.state.down = true
    expect(await later(MINUTE)).toBe(1)
    api.state.down = false
    api.state.refuseSend = null
    expect(await later(MINUTE)).toBe(1)
    expect(sent()).toHaveLength(1)

    const tries = sends()
    expect(tries).toHaveLength(3)
    expect(new Set(tries.map((each) => each.idempotencyKey)).size).toBe(1)
    expect(new Set(tries.map((each) => JSON.stringify(each.body))).size).toBe(1)
    const shown = await read(made.body.id)
    expect(shown.status).toBe('queued')
    expect(kinds(shown.events).map(([type]) => type)).toEqual(['scheduled', 'queued'])
    expect((await usage()).transactional).toBe((before.transactional ?? 0) + 1)
    expect(await later(MINUTE)).toBe(0)
  })

  test('settles an email the platform took on a try whose answer was lost', async () => {
    const { api, store, call, sends, usage, topic, person, choose, sentCount, later } = world()
    const news = await topic('Product news')
    await person('ada@example.com')
    const grace = await person('grace@example.com')
    const before = await usage()
    const counted = await sentCount()
    const made = await call('POST', EMAILS, {
      ...letter,
      to: ['ada@example.com', 'grace@example.com'],
      topicId: news.id,
      scheduledAt: AT,
    })
    await choose(grace.id, news.id, 'opt_out')
    api.state.refuseSend = { status: 503, code: 'unavailable', message: 'Try again later.' }
    expect(await later(HOUR)).toBe(1)
    expect(sends()).toHaveLength(1)

    const row = await store.get('emails', WORKSPACE, made.body.id)
    expect(row?.status).toBe('queued')
    await store.put('emails', {
      ...row!,
      status: 'sent',
      events: [...row!.events, { type: 'sent', at: NOW + HOUR, detail: '' }],
    })
    api.state.refuseSend = null
    expect(await later(MINUTE)).toBe(1)
    expect(sends()).toHaveLength(1)
    expect(await store.get('held_emails', WORKSPACE, made.body.id)).toBeNull()
    expect((await usage()).transactional).toBe((before.transactional ?? 0) + 1)
    expect(await sentCount()).toBe(counted + 1)
    expect((await store.get('emails', WORKSPACE, made.body.id))?.status).toBe('sent')
  })

  test('lets go of one that was cancelled or failed while it waited, and counts nothing as sent', async () => {
    for (const status of [DASHBOARD_EMAIL_STATUSES.CANCELED, DASHBOARD_EMAIL_STATUSES.FAILED]) {
      const { api, store, call, sends, topic, person, sentCount, later } = world()
      const news = await topic('Product news')
      await person('ada@example.com')
      const made = await call('POST', EMAILS, { ...letter, to: 'ada@example.com', topicId: news.id, scheduledAt: AT })
      const counted = await sentCount()
      api.state.refuseSend = { status: 503, code: 'unavailable', message: 'Try again later.' }
      expect(await later(HOUR)).toBe(1)
      await store.put('emails', { ...(await store.get('emails', WORKSPACE, made.body.id))!, status })
      api.state.refuseSend = null
      expect(await later(MINUTE)).toBe(1)
      expect(sends()).toHaveLength(1)
      expect(await store.get('held_emails', WORKSPACE, made.body.id)).toBeNull()
      expect(await sentCount()).toBe(counted)
      expect((await store.get('emails', WORKSPACE, made.body.id))?.status).toBe(status)
    }
  })

  test('counts one the platform took when only its hold was left behind', async () => {
    const { api, store, call, sends, topic, person, sentCount, later } = world()
    const news = await topic('Product news')
    await person('ada@example.com')
    const made = await call('POST', EMAILS, { ...letter, to: 'ada@example.com', topicId: news.id, scheduledAt: AT })
    const counted = await sentCount()
    api.state.refuseSend = { status: 503, code: 'unavailable', message: 'Try again later.' }
    expect(await later(HOUR)).toBe(1)
    await store.put('emails', { ...(await store.get('emails', WORKSPACE, made.body.id))!, providerId: 'taken_1' })
    api.state.refuseSend = null
    expect(await later(MINUTE)).toBe(1)
    expect(sends()).toHaveLength(1)
    expect(await store.get('held_emails', WORKSPACE, made.body.id)).toBeNull()
    expect(await sentCount()).toBe(counted + 1)
  })

  test('leaves a hundred at a time, and the rest in the next minute', async () => {
    const { call, sends, topic, later } = world()
    const news = await topic('Product news')
    for (let reader = 0; reader <= DASHBOARD_HELD_PER_TICK; reader += 1) {
      const made = await call('POST', EMAILS, { ...letter, to: `reader${reader}@example.com`, topicId: news.id, scheduledAt: AT })
      expect(made.status).toBe(200)
    }
    expect(await later(HOUR)).toBe(DASHBOARD_HELD_PER_TICK)
    expect(await later(MINUTE)).toBe(1)
    expect(sends()).toHaveLength(DASHBOARD_HELD_PER_TICK + 1)
  })

  test('gives up a day after its time, and fails what the platform refuses', async () => {
    const { api, call, sent, told, usage, topic, person, read, later } = world()
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/mail' })
    const news = await topic('Product news')
    await person('ada@example.com')
    const before = await usage()
    const unreached = await call('POST', EMAILS, {
      ...letter,
      to: 'ada@example.com',
      topicId: news.id,
      scheduledAt: AT,
    })
    api.state.down = true
    expect(await later(HOUR)).toBe(1)
    expect(await later(DAY - MINUTE)).toBe(1)
    expect((await read(unreached.body.id)).status).toBe('queued')
    expect(await later(2 * MINUTE)).toBe(1)
    const failed = await read(unreached.body.id)
    expect(failed.status).toBe('failed')
    expect(failed.events.at(-1).detail).toBe(DASHBOARD_EMAIL_UNREACHED)
    expect((await usage()).transactional ?? 0).toBe(before.transactional ?? 0)

    api.state.down = false
    api.state.refuseSend = { status: 422, code: 'recipient_not_allowed', message: 'Suppressed.' }
    const refused = await call('POST', EMAILS, {
      ...letter,
      to: 'ada@example.com',
      topicId: news.id,
      scheduledAt: new Date(NOW + 2 * DAY).toISOString(),
    })
    expect(await later(DAY)).toBe(1)
    const shown = await read(refused.body.id)
    expect(shown.status).toBe('failed')
    expect(shown.events.at(-1).detail).toBe('Suppressed.')
    expect(sent()).toHaveLength(0)
    expect((await usage()).transactional ?? 0).toBe(before.transactional ?? 0)
    expect(told().map((each) => each.type)).toEqual([
      'email.scheduled',
      'email.failed',
      'email.scheduled',
      'email.failed',
    ])
  })

  test('waits for a domain that lost its verification for a while, and can be moved and cancelled meanwhile', async () => {
    const { store, call, sent, topic, read, later, clock } = world()
    const news = await topic('Product news')
    const made = []
    for (const name of ['ada', 'grace', 'linus']) {
      made.push((await call('POST', EMAILS, { ...letter, to: `${name}@example.com`, topicId: news.id, scheduledAt: AT })).body.id)
    }
    const [domain] = (await store.list('domains', { workspaceId: WORKSPACE, filters: { name: 'mail.example.com' }, limit: 1, offset: 0 })).rows
    const turned = (status: string) =>
      store.adjust('domains', WORKSPACE, domain!.id, { at: clock.now, set: { status } })
    await turned('pending')
    expect(await later(HOUR)).toBe(3)
    expect(sent()).toHaveLength(0)
    for (const id of made) expect((await read(id)).status).toBe('scheduled')
    expect((await call('POST', cancel(made[1]))).body.status).toBe('canceled')
    const moved = new Date(clock.now + HOUR).toISOString()
    expect((await call('PATCH', one(made[2]), { scheduledAt: moved })).body.scheduledAt).toBe(moved)
    await turned('failed')
    expect(await later(MINUTE)).toBe(0)
    expect(await later(5 * MINUTE)).toBe(1)
    expect(sent()).toHaveLength(0)
    await turned('verified')
    expect(await later(5 * MINUTE)).toBe(1)
    expect(sent().map((mail) => mail.to)).toEqual([['ada@example.com']])
    expect((await read(made[0])).status).toBe('queued')
    expect(await later(HOUR)).toBe(1)
    expect(sent().map((mail) => mail.to)).toEqual([['ada@example.com'], ['linus@example.com']])
  })

  test('is not sent once its domain was unverified for a day, and gives its count back', async () => {
    const { store, call, sent, usage, topic, read, later, clock } = world()
    const news = await topic('Product news')
    const before = await usage()
    const made = await call('POST', EMAILS, { ...letter, to: 'ada@example.com', topicId: news.id, scheduledAt: AT })
    const [domain] = (await store.list('domains', { workspaceId: WORKSPACE, filters: { name: 'mail.example.com' }, limit: 1, offset: 0 })).rows
    await store.adjust('domains', WORKSPACE, domain!.id, { at: clock.now, set: { status: 'pending' } })
    await later(HOUR)
    await later(DAY - MINUTE)
    expect((await read(made.body.id)).status).toBe('scheduled')
    await later(6 * MINUTE)
    const shown = await read(made.body.id)
    expect(shown.status).toBe('failed')
    expect(shown.events.at(-1).detail).toBe(DASHBOARD_EMAIL_SENDER_GONE)
    expect(sent()).toHaveLength(0)
    expect((await usage()).transactional ?? 0).toBe(before.transactional ?? 0)
    expect(await store.get('held_emails', WORKSPACE, made.body.id)).toBeNull()
  })

  test('is still sent when the database failed between its two writes', async () => {
    const { store, call, sent, topic, person, read, later } = world()
    const news = await topic('Product news')
    await person('ada@example.com')
    const made = await call('POST', EMAILS, { ...letter, to: 'ada@example.com', topicId: news.id, scheduledAt: AT })
    const replace = store.replace.bind(store)
    let broken = 0
    store.replace = (async (collection: string, ...rest: unknown[]) => {
      if (collection === 'emails' && broken === 0) {
        broken += 1
        throw new Error('the database was away')
      }
      return (replace as any)(collection, ...rest)
    }) as typeof store.replace
    await later(HOUR)
    expect(broken).toBe(1)
    expect((await read(made.body.id)).status).toBe('scheduled')
    expect(await store.get('held_emails', WORKSPACE, made.body.id)).toMatchObject({ letter: { headers: expect.any(Object) } })
    await later(10 * MINUTE)
    expect(sent()).toHaveLength(1)
    expect((await read(made.body.id)).status).toBe('queued')
    expect(await store.get('held_emails', WORKSPACE, made.body.id)).toBeNull()
  })

  test('leaves at its time however large it is', async () => {
    const { store, call, sent, topic, read, later } = world()
    const news = await topic('Product news')
    const large = '\u5b57'.repeat(199_000)
    const made = await call('POST', EMAILS, { from: SENDER, subject: 'News', html: `<p>${large}</p>`, text: large, to: 'ada@example.com', topicId: news.id, scheduledAt: AT })
    expect(made.status).toBe(200)
    expect(await store.get('held_emails', WORKSPACE, made.body.id)).toMatchObject({ letter: null })
    await later(HOUR)
    expect(sent()).toHaveLength(1)
    expect((await read(made.body.id)).status).toBe('queued')
  })

  test('waits for a sending service that is not connected', async () => {
    const { ports, call, sent, topic, person, read, later } = world()
    const news = await topic('Product news')
    await person('ada@example.com')
    const made = await call('POST', EMAILS, {
      ...letter,
      to: 'ada@example.com',
      topicId: news.id,
      scheduledAt: AT,
    })
    expect(await later(HOUR, { ...ports, deliver: null })).toBe(1)
    expect((await read(made.body.id)).status).toBe('scheduled')
    expect(await later(MINUTE)).toBe(1)
    expect(sent()).toHaveLength(1)
  })

  test('gives one contact left alone the link of the topic at its time', async () => {
    const { call, sent, topic, person, choose, later } = world()
    const news = await topic('Product news')
    await person('ada@example.com')
    const grace = await person('grace@example.com')
    const made = await call('POST', EMAILS, {
      ...letter,
      to: ['ada@example.com', 'grace@example.com'],
      topicId: news.id,
      scheduledAt: AT,
      html: '<a href="{{unsubscribe_url}}">Leave</a>',
      text: 'Leave: {{unsubscribe_url}}',
    })
    expect(made.body.html).toBe('<a href="#">Leave</a>')
    await choose(grace.id, news.id, 'opt_out')

    expect(await later(HOUR)).toBe(1)
    const [out] = sent()
    const link = String(out.headers['List-Unsubscribe']).slice(1, -1)
    expect(link).toMatch(LINK)
    expect(out.html).toBe(`<a href="${link}">Leave</a>`)
    expect(out.text).toBe(`Leave: ${link}`)
  })

  test('keeps the files of a held email until it is sent, and only while storage is there', async () => {
    const { store, files, call, sent, topic, person, later } = world()
    const news = await topic('Product news')
    await person('ada@example.com')
    const content = btoa('hello')
    const attachments = [
      { filename: 'note.txt', content, contentId: 'note' },
      { filename: 'menu.pdf', path: 'https://files.acme.test/menu.pdf' },
    ]
    const made = await call('POST', EMAILS, {
      ...letter,
      to: 'ada@example.com',
      topicId: news.id,
      scheduledAt: AT,
      attachments,
    })
    expect(made.body.attachments.map((each: any) => each.filename)).toEqual(['note.txt', 'menu.pdf'])
    const hold = await store.get('held_emails', WORKSPACE, made.body.id)
    const [key] = hold!.files.flatMap((file) => (file.key ? [file.key] : []))
    expect(key!.startsWith(heldFilesPrefixOf(WORKSPACE))).toBe(true)
    expect(await files.get(key!)).not.toBeNull()

    expect(await later(HOUR)).toBe(1)
    expect(sent()[0].attachments).toEqual([
      { filename: 'note.txt', content, contentId: 'note' },
      { url: 'https://files.acme.test/menu.pdf', filename: 'menu.pdf' },
    ])
    expect(await files.get(key!)).toBeNull()

    const dropped = await call('POST', EMAILS, {
      ...letter,
      to: 'ada@example.com',
      topicId: news.id,
      scheduledAt: new Date(NOW + 3 * HOUR).toISOString(),
      attachments,
    })
    const kept = await store.get('held_emails', WORKSPACE, dropped.body.id)
    const [other] = kept!.files.flatMap((file) => (file.key ? [file.key] : []))
    expect(await files.get(other!)).not.toBeNull()
    await call('POST', cancel(dropped.body.id))
    expect(await files.get(other!)).toBeNull()
    expect(await store.get('held_emails', WORKSPACE, dropped.body.id)).toBeNull()
  })

  test('schedules an email with a file as content at the platform while storage is not connected', async () => {
    const { store, call, sent, topic, person, later } = world(false)
    const news = await topic('Product news')
    await person('ada@example.com')
    const made = await call('POST', EMAILS, {
      ...letter,
      to: 'ada@example.com',
      topicId: news.id,
      scheduledAt: AT,
      attachments: [{ filename: 'note.txt', content: btoa('hello') }],
    })
    expect(made.body.status).toBe('scheduled')
    expect(made.body.events[0].detail).toBe(DASHBOARD_EMAIL_SCHEDULED_DETAIL)
    expect(sent()[0]).toMatchObject({ to: ['ada@example.com'], scheduledAt: AT })
    expect(await store.get('held_emails', WORKSPACE, made.body.id)).toBeNull()

    const plain = await call('POST', EMAILS, {
      ...letter,
      to: 'ada@example.com',
      topicId: news.id,
      scheduledAt: AT,
      attachments: [{ filename: 'menu.pdf', path: 'https://files.acme.test/menu.pdf' }],
    })
    expect(await store.get('held_emails', WORKSPACE, plain.body.id)).not.toBeNull()
    expect(await later(HOUR)).toBe(1)
    expect(sent()).toHaveLength(2)
  })

  test('holds a test email the same way, simulated, and draws on the test allowance once', async () => {
    const { api, store, call, usage, testKey, topic, person, choose, read, later } = world()
    const token = await testKey()
    const news = await topic('Product news')
    await person(address('delivered'))
    const bounced = await person(address('bounced'))
    const before = await usage()

    const made = await call(
      'POST',
      EMAILS,
      { ...letter, to: [address('delivered'), address('bounced')], topicId: news.id, scheduledAt: AT },
      token,
    )
    expect(made.body).toMatchObject({ status: 'scheduled', mode: 'test' })
    expect(await store.get('sandbox_runs', WORKSPACE, made.body.id)).toBeNull()
    expect((await usage()).test).toBe((before.test ?? 0) + 2)
    await choose(bounced.id, news.id, 'opt_out')

    expect(await later(HOUR)).toBe(1)
    const shown = await read(made.body.id, token)
    expect(shown).toMatchObject({ status: 'delivered', mode: 'test', to: [address('delivered')] })
    expect(await store.get('sandbox_runs', WORKSPACE, made.body.id)).toBeNull()
    expect((await usage()).test).toBe((before.test ?? 0) + 1)

    const nobody = await call(
      'POST',
      EMAILS,
      {
        ...letter,
        to: address('bounced'),
        topicId: news.id,
        scheduledAt: new Date(NOW + 2 * HOUR).toISOString(),
      },
      token,
    )
    expect(nobody.body.status).toBe('failed')
    const late = await call(
      'POST',
      EMAILS,
      {
        ...letter,
        to: address('delivered'),
        topicId: news.id,
        scheduledAt: new Date(NOW + 3 * HOUR).toISOString(),
      },
      token,
    )
    expect((await usage()).test).toBe((before.test ?? 0) + 2)
    const kept = await call('DELETE', fillPath(API_PATHS.DASHBOARD_TOPIC, { id: news.id }))
    expect(kept.body.error.code).toBe('topic_in_use')
    expect(await store.remove('topics', WORKSPACE, news.id)).toBe(true)
    expect(await later(2 * HOUR)).toBe(1)
    expect(await read(late.body.id, token)).toMatchObject({ status: 'failed', mode: 'test' })
    expect(await store.get('sandbox_runs', WORKSPACE, late.body.id)).toBeNull()
    expect((await usage()).test).toBe((before.test ?? 0) + 1)
    expect(api.state.emails).toHaveLength(0)
    expect((await usage()).transactional ?? 0).toBe(before.transactional ?? 0)
  })

  test('lets a hold wait a little for its email, then drops it', async () => {
    const { store, later } = world()
    await store.put('held_emails', {
      id: 'em_lost',
      workspaceId: WORKSPACE,
      createdAt: NOW,
      updatedAt: NOW,
      dueAt: NOW,
      topicId: null,
      html: null,
      text: 'Hello',
      files: [],
      dedupe: null,
      counted: 1,
      letter: null,
    })
    expect(await later(0)).toBe(1)
    expect(await store.get('held_emails', WORKSPACE, 'em_lost')).not.toBeNull()
    expect(await later(11 * MINUTE)).toBe(1)
    expect(await store.get('held_emails', WORKSPACE, 'em_lost')).toBeNull()
  })

  test('gives back part of a count, never below zero, and only for an email of this month', async () => {
    const { store, ports } = world()
    const email = { ...demoSeed(NOW).rows.emails![0]!, workspaceId: WORKSPACE, createdAt: NOW }
    await store.adjust('workspaces', WORKSPACE, WORKSPACE, {
      at: NOW,
      add: { 'usage.transactional': 10 },
    })
    const used = async () =>
      (await store.get('workspaces', WORKSPACE, WORKSPACE))!.usage.transactional ?? 0
    const base = await used()
    await uncountEmail(store, ports, email, 2)
    expect(await used()).toBe(base - 2)
    await uncountEmail(store, ports, email, 5)
    expect(await used()).toBe(base - 7)
    await uncountEmail(store, ports, { ...email, createdAt: NOW - 20 * DAY }, 1)
    expect(await used()).toBe(base - 7)
    await uncountEmail(store, ports, email, base)
    expect(await used()).toBe(0)
  })
})

describe('the migration of held emails', () => {
  test('puts them in the index the schedule claims due rows by', () => {
    const db = sqliteD1()
    expect(claimPlanOf(db, 'held_emails')).toContain('dashboard_rows_due')
    expect(claimPlanOf(db, 'held_emails')).not.toContain('SCAN dashboard_rows')
  })
})
