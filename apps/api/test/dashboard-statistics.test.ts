import { beforeEach, describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_ROLE_SCOPES } from '#api/constants/dashboard'
import {
  DASHBOARD_PLATFORM_KEY_SCOPES,
  DASHBOARD_PLATFORM_OWNER_SCOPES,
  DASHBOARD_PLATFORM_STATISTICS_SCOPE,
} from '#api/constants/dashboard-platform'
import { runDashboardMethod } from '#api/lib/dashboard/method'
import { dashboardPlatform } from '#api/lib/dashboard/platform'
import { dashboardPorts, platformPortsOf } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { metricsInspect } from '#api/lib/dashboard/statistics'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { fakePlatform } from '#api/testing/fake-platform'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardActor,
  DashboardEnv,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'

const ORIGIN = 'http://localhost'
const OWNER = 'nm_live_owner'
const NOW = Date.UTC(2026, 11, 12, 10, 30)
const DAY = 86_400_000
const TOMORROW = '2026-12-13T00:00:00.000Z'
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
const STATISTICS = API_PATHS.DASHBOARD_METRICS_STATISTICS
const letter = { from: 'Acme <hello@mail.example.com>', to: 'ada@example.com', subject: 'Hi', text: 'Hello' }

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(Date.now())),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(Date.now())),
}

let makeStore = STORES.memory!

const ownerOf = (workspaceId: string): DashboardActor => ({
  kind: 'session',
  workspaceId,
  userId: 'user_owner',
  keyId: null,
  name: 'Ada',
  email: 'ada@example.com',
  image: null,
  role: 'owner',
  scopes: DASHBOARD_ROLE_SCOPES.owner,
  domainId: null,
  mode: 'live',
})

const world = (env: DashboardEnv = ENV, ownerScopes?: readonly string[]) => {
  const store = makeStore()
  const clock = { now: NOW }
  const api = fakePlatform(OWNER, () => clock.now, ownerScopes)
  const base: DashboardPorts = {
    ...dashboardPorts(),
    now: () => clock.now,
    post: async () => ({ status: 200 }),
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
  const statistics = (query: string = '', token?: string) =>
    call('GET', `${STATISTICS}${query ? `?${query}` : ''}`, undefined, token)
  const made = (method: string, path: string) =>
    api.state.calls.filter((one) => one.method === method && one.path.split('?')[0]!.startsWith(path))
  const send = async (body: Record<string, unknown>) => {
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, ...body })
    expect(sent.status).toBe(200)
    return sent.body
  }
  return { store, api, call, statistics, made, send, platform, ports, clock }
}

describe.each(Object.keys(STORES))('the platform statistics on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('answers what the platform measured for the workspace, a point for every day of the period', async () => {
    const { api, statistics, made, send } = world()
    await send({})
    await send({ to: ['bob@example.com', 'cy@example.com'] })
    api.state.outcomes['ada@example.com'] = 'delivered'
    api.state.outcomes['bob@example.com'] = 'bounced'
    api.state.outcomes['cy@example.com'] = 'complained'
    const tenant = api.state.emails[0]!.key
    api.state.suppressions.push(
      { object: 'suppression', id: 'sup_a', workspace: api.state.keys[tenant]!, email: 'gone@example.com', reason: 'bounce', detail: null, removable: true, createdAt: '2026-12-01T10:00:00.000Z' },
      { object: 'suppression', id: 'sup_b', workspace: 'pw_someone_else', email: 'theirs@example.com', reason: 'complaint', detail: null, removable: false, createdAt: '2026-12-01T10:00:00.000Z' },
    )

    const month = await statistics()
    expect(month.status).toBe(200)
    expect(month.body).toMatchObject({
      object: 'statistics',
      connected: true,
      grain: 'day',
      from: new Date(Date.parse(TOMORROW) - 30 * DAY).toISOString(),
      to: TOMORROW,
      totals: { sent: 2, recipients: 3, delivered: 1, bounced: 1, complained: 1, failed: 0, uncertain: 0, pending: 0 },
      kinds: [{ kind: 'transactional', sent: 2 }],
      senders: [{ address: 'hello@mail.example.com', sent: 2 }],
      suppressed: [{ reason: 'bounce', addresses: 1 }],
    })
    expect(month.body.series).toHaveLength(30)
    expect(month.body.series.at(-1)).toEqual({
      start: '2026-12-12T00:00:00.000Z',
      sent: 2,
      delivered: 1,
      bounced: 1,
      complained: 1,
      failed: 0,
    })
    expect(month.body.series.slice(0, -1).every((point: any) => point.sent === 0)).toBe(true)

    const asked = made('GET', '/analytics/sending')
    expect(asked.every((one) => one.key === tenant)).toBe(true)
    const query = new URL(`${ORIGIN}${asked.at(-1)!.path}`).searchParams
    expect(Object.fromEntries(query)).toEqual({
      since: month.body.from,
      until: TOMORROW,
      grain: 'day',
      offsetMinutes: '0',
    })
    expect(JSON.stringify(month.body)).not.toContain(api.state.keys[tenant]!)
  })

  test('gives the key of the workspace the scope to read statistics once, the first time they are read', async () => {
    const { api, statistics, made, send } = world()
    await send({})
    const tenant = api.state.emails[0]!.key
    expect(api.state.scopes[tenant]).toEqual(DASHBOARD_PLATFORM_KEY_SCOPES)

    expect((await statistics()).status).toBe(200)
    expect(made('GET', '/analytics/sending')).toHaveLength(2)
    expect(made('GET', '/keys/self')).toHaveLength(1)
    const [granted] = made('PATCH', '/keys/')
    expect(granted!.key).toBe(OWNER)
    expect(granted!.path).toContain(`workspaceId=${api.state.keys[tenant]}`)
    expect(api.state.scopes[tenant]).toEqual([...DASHBOARD_PLATFORM_KEY_SCOPES, DASHBOARD_PLATFORM_STATISTICS_SCOPE])

    expect((await statistics()).status).toBe(200)
    expect(made('GET', '/analytics/sending')).toHaveLength(3)
    expect(made('PATCH', '/keys/')).toHaveLength(1)
  })

  test('two workspaces never see each other\'s figures', async () => {
    const { api, statistics, send, platform, store, ports } = world()
    await send({})
    const other = 'ws_other'
    const otherKey = await platform!.keyFor(other)
    const client = await platform!.client()
    await client.emails.send(
      { from: 'Other <news@other.example>', to: ['zed@example.com', 'yan@example.com'], subject: 'Theirs', text: 'Theirs' },
      { apiKey: otherKey },
    )
    api.state.suppressions.push(
      { object: 'suppression', id: 'sup_o', workspace: api.state.keys[otherKey]!, email: 'old@other.example', reason: 'manual', detail: null, removable: true, createdAt: '2026-12-01T10:00:00.000Z' },
    )

    const ours = (await statistics()).body
    expect(ours.totals).toMatchObject({ sent: 1, recipients: 1 })
    expect(ours.senders).toEqual([{ address: 'hello@mail.example.com', sent: 1 }])
    expect(ours.suppressed).toEqual([])

    const theirs = await runDashboardMethod(metricsInspect, { actor: ownerOf(other), store, ports }, {})
    expect(theirs.totals).toMatchObject({ sent: 1, recipients: 2 })
    expect(theirs.senders).toEqual([{ address: 'news@other.example', sent: 1 }])
    expect(theirs.suppressed).toEqual([{ reason: 'manual', addresses: 1 }])
  })

  test('are counted here when every workspace shares one key, and the platform is never asked for them', async () => {
    const { statistics, made, send } = world({ ...ENV, PLATFORM_TENANCY: 'shared' })
    await send({})
    const answer = await statistics('range=week')
    expect(answer.status).toBe(200)
    expect(answer.body).toMatchObject({
      object: 'statistics',
      connected: true,
      from: new Date(Date.parse(TOMORROW) - 7 * DAY).toISOString(),
      to: TOMORROW,
      grain: 'day',
      totals: {
        sent: 1,
        recipients: 1,
        delivered: 0,
        bounced: 0,
        complained: 0,
        failed: 0,
        uncertain: 0,
        pending: 1,
      },
      kinds: [{ kind: 'transactional', sent: 1 }],
      senders: [{ address: 'hello@mail.example.com', sent: 1 }],
      timezone: null,
    })
    expect(answer.body.series).toHaveLength(7)
    expect(answer.body.series.at(-1)).toMatchObject({ sent: 1, delivered: 0 })
    expect(made('GET', '/analytics')).toHaveLength(0)
  })

  test('says sending is not connected when there is no platform at all', async () => {
    const { statistics } = world(OFFLINE)
    const answer = await statistics()
    expect(answer.status).toBe(200)
    expect(answer.body).toMatchObject({ connected: false, series: [], senders: [] })
    expect(answer.body.totals.sent).toBe(0)
    expect((await statistics('grain=minute&range=week')).status).toBe(422)
  })

  test('says so when the platform cannot be reached or will not link the workspace', async () => {
    const down = world()
    down.api.state.down = true
    const unreachable = await down.statistics()
    expect(unreachable.status).toBe(503)
    expect(unreachable.body.error.code).toBe('platform_unreachable')

    const refused = world()
    refused.api.state.refuseProfiles = { status: 403, code: 'workspace_limit', message: 'No more workspaces.' }
    const unlinked = await refused.statistics()
    expect(unlinked.status).toBe(409)
    expect(unlinked.body.error.code).toBe('platform_link_refused')
    expect(unlinked.body.error.message).toContain('workspace_limit')

    const full = world()
    full.api.state.refuseProfiles = { status: 422, code: 'workspace_limit_reached', message: 'No room.' }
    const roomless = await full.statistics()
    expect(roomless.status).toBe(409)
    expect(roomless.body.error.code).toBe('platform_workspaces_full')
  })

  test('a refusal of the platform is a refusal of its own, with the platform\'s sentence', async () => {
    const { api, statistics, send } = world()
    await send({})
    api.state.refuseAnalytics = { status: 400, code: 'invalid_parameter', message: 'That window is not one the platform reads.' }
    const refused = await statistics()
    expect(refused.status).toBe(503)
    expect(refused.body.error.code).toBe('statistics_refused')
    expect(refused.body.error.message).toBe(
      'The sending platform would not give its statistics. That window is not one the platform reads.',
    )
  })

  test('with an owner key that cannot read statistics, it says which scope is missing, keeps sending and does not insist', async () => {
    const without = DASHBOARD_PLATFORM_OWNER_SCOPES.filter((scope) => scope !== DASHBOARD_PLATFORM_STATISTICS_SCOPE)
    const { api, statistics, made, send } = world(ENV, without)
    await send({})
    const refused = await statistics()
    expect(refused.status).toBe(503)
    expect(refused.body.error.code).toBe('statistics_refused')
    expect(refused.body.error.message).toContain(`"${DASHBOARD_PLATFORM_STATISTICS_SCOPE}"`)
    expect(made('PATCH', '/keys/')).toHaveLength(1)
    expect(api.state.scopes[api.state.emails[0]!.key]).toEqual(DASHBOARD_PLATFORM_KEY_SCOPES)

    expect((await statistics()).body.error.code).toBe('statistics_refused')
    expect(made('PATCH', '/keys/')).toHaveLength(1)
    await send({ to: 'bob@example.com' })
    expect(api.state.emails).toHaveLength(2)
  })

  test('narrows the figures by sender, recipient and tag, and leaves the suppression list out then', async () => {
    const { api, statistics, send } = world()
    await send({ tags: { campaign: 'welcome' } })
    await send({ to: ['bob@example.com', 'ada@example.com'], tags: { campaign: 'winter' } })
    await send({ from: 'Acme <news@mail.example.com>', to: 'cy@example.com' })
    api.state.suppressions.push(
      { object: 'suppression', id: 'sup_a', workspace: api.state.keys[api.state.emails[0]!.key]!, email: 'gone@example.com', reason: 'bounce', detail: null, removable: true, createdAt: '2026-12-01T10:00:00.000Z' },
    )
    const sent = async (query: string) => (await statistics(query)).body

    expect((await sent('')).totals).toMatchObject({ sent: 3, recipients: 4 })
    expect((await sent('')).suppressed).toEqual([{ reason: 'bounce', addresses: 1 }])

    const fromNews = await sent('sender=News@Mail.Example.com')
    expect(fromNews.totals).toMatchObject({ sent: 1, recipients: 1 })
    expect(fromNews.senders).toEqual([{ address: 'news@mail.example.com', sent: 1 }])
    expect(fromNews.suppressed).toEqual([])

    const toAda = await sent('recipient=ada@example.com')
    expect(toAda.totals).toMatchObject({ sent: 2, recipients: 2 })
    expect(toAda.suppressed).toEqual([])

    expect((await sent('tag=campaign')).totals.sent).toBe(2)
    expect((await sent('tag=campaign:welcome')).totals).toMatchObject({ sent: 1, recipients: 1 })
    expect((await sent('tag=campaign:summer')).totals.sent).toBe(0)
    expect((await sent('tag=campaign')).suppressed).toEqual([])

    const badSender = await statistics('sender=not-an-address')
    expect(badSender.status).toBe(422)
    expect(badSender.body.error.message).toContain('sender')
    const badTag = await statistics('tag=two%20words')
    expect(badTag.status).toBe(422)
    expect(badTag.body.error.message).toContain('tag')
    const reserved = await statistics('tag=opensend_email:em_1')
    expect(reserved.status).toBe(422)
    expect(reserved.body.error.message).toContain('used by the service')
  })

  test('cuts the days in a time zone, from midnight to midnight there, and says so', async () => {
    const { statistics, made, send, clock } = world()
    clock.now = Date.UTC(2026, 11, 11, 23, 30)
    await send({})
    clock.now = NOW
    const utc = await statistics('range=week')
    expect(utc.body.timezone).toBeNull()
    expect(utc.body.series.find((point: any) => point.sent === 1)?.start).toBe('2026-12-11T00:00:00.000Z')
    const berlin = await statistics('range=week&timezone=Europe/Berlin')
    expect(berlin.status).toBe(200)
    expect(berlin.body).toMatchObject({
      timezone: 'Europe/Berlin',
      from: '2026-12-05T23:00:00.000Z',
      to: '2026-12-12T23:00:00.000Z',
    })
    expect(berlin.body.series).toHaveLength(7)
    expect(berlin.body.series.find((point: any) => point.sent === 1)?.start).toBe('2026-12-11T23:00:00.000Z')
    const query = new URL(`${ORIGIN}${made('GET', '/analytics/sending').at(-1)!.path}`).searchParams
    expect(query.get('timeZone')).toBe('Europe/Berlin')
  })

  test('makes a day of the summer time change 25 hours long, and a minute series of it no longer', async () => {
    const { statistics, send, clock } = world()
    clock.now = Date.UTC(2026, 9, 25, 22, 30)
    await send({})
    clock.now = NOW
    const change = await statistics('range=custom&from=2026-10-24&to=2026-10-26&timezone=Europe/Berlin')
    expect(change.status).toBe(200)
    expect(change.body.series.map((point: any) => point.start)).toEqual([
      '2026-10-23T22:00:00.000Z',
      '2026-10-24T22:00:00.000Z',
      '2026-10-25T23:00:00.000Z',
    ])
    expect(change.body.series.map((point: any) => point.sent)).toEqual([0, 1, 0])
    expect(change.body.to).toBe('2026-10-26T23:00:00.000Z')
    const minutes = await statistics('range=custom&from=2026-10-25&to=2026-10-25&grain=minute&timezone=Europe/Berlin')
    expect(minutes.status).toBe(200)
    expect(minutes.body.series).toHaveLength(1440)
    expect(minutes.body.series.at(-1).start).toBe('2026-10-25T22:59:00.000Z')
  })

  test('refuses an offset or an unknown name for a time zone, naming timezone', async () => {
    const { statistics } = world()
    const offset = await statistics('timezone=%2B05:30')
    expect(offset.status).toBe(422)
    expect(offset.body.error.message).toContain('timezone')
    expect((await statistics('timezone=Mars/Olympus')).status).toBe(422)
  })

  test('narrows by several tags at once, an email counting only when it carries every one', async () => {
    const { statistics, made, send } = world()
    await send({ tags: { campaign: 'welcome', plan: 'pro' } })
    await send({ tags: { campaign: 'welcome', plan: 'free' } })
    await send({ tags: { plan: 'pro' } })
    const both = await statistics('tag=campaign:welcome,%20plan:pro')
    expect(both.status).toBe(200)
    expect(both.body.totals.sent).toBe(1)
    const query = new URL(`${ORIGIN}${made('GET', '/analytics/sending').at(-1)!.path}`).searchParams
    expect(query.get('tag')).toBe('campaign:welcome')
    expect(query.get('tags')).toBe('plan:pro')
    expect((await statistics('tag=campaign,plan')).body.totals.sent).toBe(2)
    const many = Array.from({ length: 11 }, (_, index) => `t${index}`).join(',')
    expect((await statistics(`tag=${many}`)).status).toBe(422)
  })

  test('takes UTC days from a platform that knows no time zone, and refuses several tags it would count by one', async () => {
    const { api, statistics, send } = world()
    api.state.analyticsWithoutZones = true
    await send({ tags: { campaign: 'welcome' } })
    const berlin = await statistics('range=week&timezone=Europe/Berlin')
    expect(berlin.status).toBe(200)
    expect(berlin.body.timezone).toBeNull()
    expect(berlin.body.series.at(-1)).toMatchObject({ start: '2026-12-12T00:00:00.000Z', sent: 1 })
    const several = await statistics('tag=campaign,plan')
    expect(several.body.error.code).toBe('statistics_refused')
    expect(several.body.error.message).toContain('one tag at a time')
  })

  test('counts by minute, hour or day, in whole days, and refuses a series too long to read', async () => {
    const { clock, statistics, send } = world()
    clock.now = NOW - 40 * DAY
    await send({ to: 'old@example.com' })
    clock.now = NOW
    await send({})
    const at = (query: string) => statistics(query)

    const hours = (await at('range=today&grain=hour')).body
    expect(hours).toMatchObject({ grain: 'hour', from: '2026-12-12T00:00:00.000Z', to: TOMORROW })
    expect(hours.series).toHaveLength(24)
    expect(hours.series[10]).toMatchObject({ start: '2026-12-12T10:00:00.000Z', sent: 1 })
    expect(hours.series.filter((point: any) => point.sent > 0)).toHaveLength(1)

    const minutes = (await at('range=today&grain=minute')).body
    expect(minutes.series).toHaveLength(1440)
    expect(minutes.series[630]).toMatchObject({ start: '2026-12-12T10:30:00.000Z', sent: 1 })

    expect((await at('range=month')).body.totals.sent).toBe(1)
    const year = (await at('range=year')).body
    expect(year.series).toHaveLength(365)
    expect(year.totals.sent).toBe(2)
    const all = (await at('range=all')).body
    expect(all.from).toBe(year.from)
    expect(all.totals.sent).toBe(2)
    expect((await at('range=month&grain=hour')).body.series).toHaveLength(720)

    const custom = (await at('range=custom&from=2026-11-01&to=2026-11-03')).body
    expect(custom).toMatchObject({ from: '2026-11-01T00:00:00.000Z', to: '2026-11-04T00:00:00.000Z' })
    expect(custom.series).toHaveLength(3)
    expect(custom.series[1]).toMatchObject({ start: '2026-11-02T00:00:00.000Z', sent: 1 })
    expect(custom.totals.sent).toBe(1)

    const tooFine = await at('range=week&grain=minute')
    expect(tooFine.status).toBe(422)
    expect(tooFine.body.error.message.startsWith('grain:')).toBe(true)
    expect((await at('range=year&grain=hour')).status).toBe(422)
    const tooLong = await at('range=custom&from=2025-01-01&to=2026-01-01')
    expect(tooLong.status).toBe(422)
    expect(tooLong.body.error.message.startsWith('from:')).toBe(true)
    const backwards = await at('range=custom&from=2026-12-01&to=2026-11-01')
    expect(backwards.status).toBe(422)
    expect(backwards.body.error.code).toBe('range_invalid')
    expect((await at('grain=week')).status).toBe(422)
  })

  test('a test key gets what it gets from the metrics, and test emails never reach the figures', async () => {
    const { call, statistics, send, api } = world()
    const token = (await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Sandbox', mode: 'test' })).body.token as string
    const metrics = await call('GET', API_PATHS.DASHBOARD_METRICS, undefined, token)
    const refused = await statistics('', token)
    expect(refused.status).toBe(metrics.status)
    expect(refused.status).toBe(403)
    expect(refused.body.error.code).toBe(metrics.body.error.code)

    const tested = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, to: 'someone@example.com' }, token)
    expect(tested.status).toBe(200)
    expect(tested.body.mode).toBe('test')
    await send({})
    expect(api.state.emails).toHaveLength(1)
    expect((await statistics()).body.totals).toMatchObject({ sent: 1, recipients: 1 })
  })
})
