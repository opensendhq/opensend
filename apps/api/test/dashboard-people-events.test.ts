import { beforeEach, describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { RESEND_WEBHOOK_EVENTS } from '#api/constants/dashboard-imports'
import { DASHBOARD_WEBHOOK_TOLD_MAX } from '#api/constants/dashboard-webhooks'
import { advanceAutomations } from '#api/lib/dashboard/automation-engine'
import { unsubscribeLinkOf } from '#api/lib/dashboard/broadcast-send'
import { changeContact, contactByEmail } from '#api/lib/dashboard/contact-rows'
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
import type { DashboardWebhookEvent } from '#api/types/types/dashboard-sets'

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
const PEOPLE = [
  'contact.created',
  'contact.updated',
  'contact.deleted',
  'contact.topics.updated',
  'topic.created',
  'topic.updated',
  'topic.deleted',
]

const bare = (): DashboardSeed => {
  const seed = demoSeed(Date.now())
  return {
    workspace: seed.workspace,
    rows: { members: seed.rows.members, domains: seed.rows.domains, audiences: seed.rows.audiences },
  }
}

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(bare()),
  d1: () => d1DashboardStore(sqliteD1(), bare),
}

let makeStore = STORES.memory!

const world = (answer: (url: string) => number = () => 200) => {
  const store = makeStore()
  const api = fakePlatform(OWNER, Date.now)
  const posts: { url: string; body: any; headers: Record<string, string> }[] = []
  const base: DashboardPorts = {
    ...dashboardPorts(),
    post: async (url, body, headers) => {
      posts.push({ url, body: JSON.parse(body), headers })
      const status = answer(url)
      if (status === 0) throw new Error('nobody answered')
      return { status }
    },
  }
  const platform = dashboardPlatform(ENV, store, base, { fetcher: api.fetcher, maxRetries: 0 })
  const ports: DashboardPorts = {
    ...base,
    ...platformPortsOf(platform, ENV),
    apiUrl: ENV.API_URL ?? null,
    sign: (value) => signedWith(ENV.AUTH_SECRET ?? '', value),
  }
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => null,
    platform: () => platform,
  })
  const call = async (method: string, path: string, body?: unknown) => {
    const answered = await app.fetch(
      new Request(`${ORIGIN}${path}`, {
        method,
        headers: body === undefined ? {} : { 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      ENV,
    )
    return { status: answered.status, body: (await answered.json()) as any }
  }
  const page = async (link: string, form: string) => {
    const answered = await app.fetch(
      new Request(`${ORIGIN}${new URL(link).pathname}`, {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: form,
      }),
      ENV,
    )
    return answered.status
  }
  const hook = async (events?: string[], format?: string, url = 'https://example.com/people') =>
    (
      await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, {
        url,
        ...(events ? { events } : {}),
        ...(format ? { format } : {}),
      })
    ).body
  const crowd = async (made: { id: string }, count: number, events: DashboardWebhookEvent[]) => {
    const row = (await store.get('webhooks', WORKSPACE, made.id))!
    await store.putMany(
      'webhooks',
      Array.from({ length: count }, (_, index) => ({
        ...row,
        id: `wh_crowd_${index}`,
        url: `https://example.com/crowd/${index}`,
        createdAt: row.createdAt + index + 1,
        events,
      })),
    )
  }
  const told = (url = 'https://example.com/people') =>
    posts.filter((post) => post.url === url).map((post) => post.body)
  const types = (url?: string) =>
    told(url).map((body) => (typeof body.type === 'string' ? body.type : ''))
  const contact = (email: string, extra: Record<string, unknown> = {}) =>
    call('POST', API_PATHS.DASHBOARD_CONTACTS, { email, ...extra })
  const one = (id: string) => fillPath(API_PATHS.DASHBOARD_CONTACT, { id })
  const topic = async (name: string, extra: Record<string, unknown> = {}) =>
    (await call('POST', API_PATHS.DASHBOARD_TOPICS, { name, ...extra })).body
  return { store, ports, posts, call, page, hook, crowd, told, types, contact, one, topic }
}

describe.each(Object.keys(STORES))('webhook events for contacts and topics on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('tells a contact made, changed and deleted, with the contact as contacts.get answers it', async () => {
    const { hook, told, types, contact, call, one } = world()
    await hook(PEOPLE)
    const made = await contact('Ada@Example.com', { firstName: 'Ada', properties: { plan: 'pro' } })
    expect(made.status).toBe(200)
    expect(types()).toEqual(['contact.created'])
    const created = told()[0]
    expect(created.data).toEqual((await call('GET', one(made.body.id))).body)
    expect(created.data).toMatchObject({ object: 'contact', email: 'ada@example.com', firstName: 'Ada' })

    await call('PATCH', one(made.body.id), { lastName: 'Lovelace' })
    expect(types()).toEqual(['contact.created', 'contact.updated'])
    const after = (await call('GET', one(made.body.id))).body
    expect(told()[1].data).toEqual(after)
    expect(after.updatedAt >= after.createdAt).toBe(true)

    await call('PATCH', one(made.body.id), { lastName: 'Lovelace', properties: { plan: 'pro' } })
    expect(types()).toHaveLength(2)

    const last = (await call('GET', one(made.body.id))).body
    await call('DELETE', one(made.body.id))
    expect(types()).toEqual(['contact.created', 'contact.updated', 'contact.deleted'])
    expect(told()[2].data).toEqual(last)
  })

  test('tells the topics a contact chose apart from the rest, with only the topics that changed', async () => {
    const { hook, told, types, contact, call, one, topic } = world()
    const news = await topic('Product news')
    const tips = await topic('Tips', { defaultSubscription: 'opt_out' })
    await hook(PEOPLE)
    const ada = (await contact('ada@example.com', { topics: { [news.id]: 'opt_out' } })).body
    await call('PATCH', one(ada.id), { topics: { [tips.id]: 'opt_in' } })
    expect(types()).toEqual(['contact.created', 'contact.topics.updated'])
    expect(told()[1].data).toEqual({ id: ada.id, email: 'ada@example.com', topics: [{ id: tips.id, subscription: 'opt_in' }] })

    await call('PATCH', one(ada.id), { firstName: 'Ada', topics: { [news.id]: null, [tips.id]: 'opt_in' } })
    expect(types().slice(2)).toEqual(['contact.updated', 'contact.topics.updated'])
    expect(told()[3].data.topics).toEqual([{ id: news.id, subscription: 'opt_in' }])
  })

  test('tells when a contact joins or leaves an audience', async () => {
    const { hook, told, types, contact, call } = world()
    const club = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Club' })).body
    await hook(['contact.updated'])
    const ada = (await contact('ada@example.com')).body
    const member = fillPath(API_PATHS.DASHBOARD_AUDIENCE_CONTACT, { id: club.id, contact: ada.id })
    await call('POST', member)
    await call('POST', member)
    expect(types()).toEqual(['contact.updated'])
    expect(told()[0].data.audienceIds).toEqual([club.id])
    await call('DELETE', member)
    expect(types()).toEqual(['contact.updated', 'contact.updated'])
    expect(told()[1].data.audienceIds).toEqual([])
  })

  test('tells a topic made, changed and deleted, and nothing for a change that changes nothing', async () => {
    const { hook, told, types, call, topic } = world()
    await hook(['topic.created', 'topic.updated', 'topic.deleted'])
    const news = await topic('Product news', { description: 'Once a month.' })
    const path = fillPath(API_PATHS.DASHBOARD_TOPIC, { id: news.id })
    await call('PATCH', path, { name: 'News' })
    await call('PATCH', path, { name: 'News' })
    await call('DELETE', path)
    expect(types()).toEqual(['topic.created', 'topic.updated', 'topic.deleted'])
    expect(told()[0].data).toMatchObject({ object: 'topic', id: news.id, name: 'Product news', subscription: null })
    expect(told()[1].data.name).toBe('News')
    expect(told()[2].data).toMatchObject({ id: news.id, name: 'News' })
  })

  test('writes the events field for field as Resend does for an endpoint in its format', async () => {
    const { hook, told, contact, call, one, topic } = world()
    const club = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Club' })).body
    const news = await topic('Product news')
    await hook(PEOPLE, 'resend')
    const ada = (await contact('ada@example.com', { audienceIds: [club.id] })).body
    await call('PATCH', one(ada.id), { status: 'unsubscribed', topics: { [news.id]: 'opt_out' } })
    await call('PATCH', fillPath(API_PATHS.DASHBOARD_TOPIC, { id: news.id }), { description: 'Monthly.' })
    await call('DELETE', fillPath(API_PATHS.DASHBOARD_TOPIC, { id: news.id }))
    const bodies = told()
    expect(bodies.map((body) => body.type)).toEqual([
      'contact.created',
      'contact.updated',
      'contact.topics.updated',
      'topic.updated',
      'topic.deleted',
    ])
    const stored = (await call('GET', one(ada.id))).body
    expect(bodies[0]).toEqual({
      type: 'contact.created',
      created_at: expect.any(String),
      data: {
        id: ada.id,
        audience_id: club.id,
        segment_ids: [club.id],
        created_at: ada.createdAt,
        updated_at: ada.updatedAt,
        email: 'ada@example.com',
        first_name: null,
        last_name: null,
        unsubscribed: false,
      },
    })
    expect(bodies[1].data).toMatchObject({ id: ada.id, unsubscribed: true, updated_at: stored.updatedAt })
    expect(bodies[2].data).toEqual({ email: 'ada@example.com', topics: [{ id: news.id, subscription: 'opt_out' }] })
    expect(bodies[3].data).toEqual({
      id: news.id,
      name: 'Product news',
      description: 'Monthly.',
      default_subscription: 'opt_in',
      deleted: false,
      created_at: news.createdAt,
      updated_at: expect.any(String),
    })
  })

  test('says a topic is deleted in the Resend format', async () => {
    const { hook, told, call, topic } = world()
    await hook(['topic.deleted'], 'resend')
    const news = await topic('Product news')
    await call('DELETE', fillPath(API_PATHS.DASHBOARD_TOPIC, { id: news.id }))
    expect(told()).toHaveLength(1)
    expect(told()[0]).toMatchObject({ type: 'topic.deleted', data: { id: news.id, description: null, deleted: true } })
  })

  test('tells what the unsubscribe page changes: a topic, everything, a reason and subscribing again', async () => {
    const { hook, types, told, contact, ports, page, topic, store } = world()
    const news = await topic('Product news')
    await hook(PEOPLE)
    const ada = (await contact('ada@example.com')).body
    const onTopic = await unsubscribeLinkOf(ports, WORKSPACE, ada.id, news.id)
    expect(await page(onTopic, 'List-Unsubscribe=One-Click')).toBe(200)
    expect(types()).toEqual(['contact.created', 'contact.topics.updated'])
    expect(told()[1].data.topics).toEqual([{ id: news.id, subscription: 'opt_out' }])
    const everything = await unsubscribeLinkOf(ports, WORKSPACE, ada.id)
    expect(await page(everything, 'List-Unsubscribe=One-Click')).toBe(200)
    expect(types()[2]).toBe('contact.updated')
    expect(told()[2].data.status).toBe('unsubscribed')
    await page(everything, 'action=reason&reason=too_many_emails')
    expect(types()).toHaveLength(4)
    expect(types()[3]).toBe('contact.updated')
    expect(told()[3].data.unsubscribeReason).toBe('too_many_emails')
    await page(everything, 'action=reason&reason=too_many_emails')
    expect(types()).toHaveLength(4)
    await page(everything, 'action=subscribe')
    expect(types()).toHaveLength(5)
    expect(types()[4]).toBe('contact.updated')
    expect(told()[4].data).toMatchObject({ status: 'subscribed', unsubscribeReason: null })
    expect((await contactByEmail(store, WORKSPACE, 'ada@example.com'))?.status).toBe('subscribed')
  })

  test('tells what the steps of an automation change, as the methods do', async () => {
    const { hook, types, told, contact, call, store, ports } = world()
    const club = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Club' })).body
    await contact('ada@example.com')
    await hook(PEOPLE)
    const flow = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
      name: 'Tidy',
      trigger: { kind: 'event', event: 'tidy' },
      steps: [
        { id: 'mark', kind: 'update_contact', properties: { tidied: true } },
        { id: 'join', kind: 'add_to_audience', audienceId: club.id },
        { id: 'leave', kind: 'remove_from_audience', audienceId: club.id },
        { id: 'gone', kind: 'delete_contact' },
      ],
    })
    await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id: flow.body.id }))
    await call('POST', API_PATHS.DASHBOARD_EVENT_SEND, { name: 'tidy', email: 'ada@example.com' })
    await call('POST', API_PATHS.DASHBOARD_EVENT_SEND, { name: 'tidy', email: 'new@example.com' })
    await advanceAutomations(store, ports)
    const ada = told().filter((body) => body.data.email === 'ada@example.com').map((body) => body.type)
    expect(ada).toEqual(['contact.updated', 'contact.updated', 'contact.updated', 'contact.deleted'])
    const fresh = told().filter((body) => body.data.email === 'new@example.com').map((body) => body.type)
    expect(fresh).toEqual(['contact.created', 'contact.updated', 'contact.deleted'])
    expect(types()).toHaveLength(7)
  })

  test('a write with no one to tell, as the imports make, tells nothing', async () => {
    const { hook, types, contact, store } = world()
    await hook(PEOPLE)
    await contact('ada@example.com')
    const held = await contactByEmail(store, WORKSPACE, 'ada@example.com')
    await changeContact(store, Date.now(), held!, { firstName: 'Quiet' }, null)
    expect(types()).toEqual(['contact.created'])
  })

  test('an endpoint gets only the events it asked for, and a new one without a list gets them all', async () => {
    const { hook, types, contact } = world()
    await hook(['contact.deleted'], undefined, 'https://example.com/deleted')
    const every = await hook(undefined, undefined, 'https://example.com/every')
    expect(every.events).toEqual(expect.arrayContaining(PEOPLE))
    await contact('ada@example.com')
    expect(types('https://example.com/deleted')).toEqual([])
    expect(types('https://example.com/every')).toEqual(['contact.created'])
  })

  test('an endpoint is told although a full crowd of newer ones asked for something else', async () => {
    const { hook, crowd, types, contact, call, store, ports } = world()
    const oldest = await hook(['contact.created', 'automation.entered'])
    await crowd(oldest, DASHBOARD_WEBHOOK_TOLD_MAX, ['topic.deleted'])
    await contact('ada@example.com')
    expect(types()).toEqual(['contact.created'])
    const flow = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
      name: 'Greet',
      trigger: { kind: 'event', event: 'greet' },
      steps: [{ id: 'mark', kind: 'update_contact', properties: { greeted: true } }],
    })
    await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id: flow.body.id }))
    await call('POST', API_PATHS.DASHBOARD_EVENT_SEND, { name: 'greet', email: 'ada@example.com' })
    await advanceAutomations(store, ports)
    expect(types()).toEqual(['contact.created', 'automation.entered'])
  })

  test('one event is told to the newest endpoints that asked for it, up to the limit', async () => {
    const { hook, crowd, posts, types, contact } = world()
    const oldest = await hook(['contact.created'])
    await crowd(oldest, DASHBOARD_WEBHOOK_TOLD_MAX, ['contact.created'])
    await contact('ada@example.com')
    expect(posts).toHaveLength(DASHBOARD_WEBHOOK_TOLD_MAX)
    expect(types()).toEqual([])
  })

  test('a failing endpoint never fails the write, and its delivery is tried again later', async () => {
    const { hook, contact, call, one, store } = world(() => 0)
    const made = await hook(['contact.created'])
    const answer = await contact('ada@example.com')
    expect(answer.status).toBe(200)
    expect((await call('GET', one(answer.body.id))).status).toBe(200)
    const deliveries = await store.list('webhook_deliveries', { workspaceId: WORKSPACE, filters: { webhookId: made.id }, limit: 5, offset: 0 })
    expect(deliveries.rows.map((row) => [row.type, row.state, row.attempts])).toEqual([['contact.created', 'pending', 1]])
  })

  test('sends a sample of the first event an endpoint asked for, with the data that event carries', async () => {
    const { hook, told, call } = world()
    const sample = async (events: string[]) => {
      const made = await hook(events)
      return (await call('POST', fillPath(API_PATHS.DASHBOARD_WEBHOOK_TEST, { id: made.id }))).body
    }
    expect(await sample(['contact.created'])).toMatchObject({ type: 'contact.created', state: 'delivered' })
    expect((await sample(['topic.deleted'])).type).toBe('topic.deleted')
    expect((await sample(['contact.topics.updated'])).type).toBe('contact.topics.updated')
    expect(told()[0].data).toMatchObject({ object: 'contact', email: 'ada@example.com', test: true })
    expect(told()[1].data).toMatchObject({ object: 'topic', name: 'Product news' })
    expect(told()[2].data.topics).toEqual([{ id: 'top_test', subscription: 'opt_out' }])
  })
})

describe('coming from Resend', () => {
  test('keeps the contact and topic events of an endpoint, one to one', () => {
    for (const name of PEOPLE) expect(RESEND_WEBHOOK_EVENTS[name]).toBe(name as never)
    expect(RESEND_WEBHOOK_EVENTS['inbox.created']).toBeUndefined()
  })
})
