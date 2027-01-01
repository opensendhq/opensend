import type { DashboardEnv, DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import { dashboardPorts, platformPortsOf } from '#api/lib/dashboard/ports'
import type { DashboardHost } from '#api/types/interfaces/dashboard-host'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { DASHBOARD_HOST_NONE } from '#api/constants/dashboard-host'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { dashboardPlatform } from '#api/lib/dashboard/platform'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { noteDashboardHost } from '#api/lib/dashboard/host'
import { fakePlatform } from '#api/testing/fake-platform'
import { API_PATHS } from '#api/constants/api-paths'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import { describe, expect, test } from 'bun:test'
import { fillPath } from '#api/constants/paths'

const KEY = 'nm_live_owner'
const WORKSPACE = 'ws_demo'
const DAY = 86_400_000
const ADA = 'ada@example.com'
const BOB = 'bob@example.com'
const CY = 'cy@example.com'
const SENDER = 'hello@mail.example.com'
const STATISTICS = API_PATHS.DASHBOARD_METRICS_STATISTICS
const SECRET = 'a secret that is long enough to seal with'
const ENV: DashboardEnv = {
  DASHBOARD_DEMO: 'on',
  COOKIE_DOMAIN: 'localhost',
  SELF_HOSTED: 'on',
  NEXTMAIL_API_KEY: KEY,
  NEXTMAIL_API_URL: 'https://platform.test',
  API_URL: 'https://api.opensend.test',
  AUTH_SECRET: SECRET,
}

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(Date.now())),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(Date.now())),
}

const WAYS: Record<string, { env: DashboardEnv; host: Partial<DashboardHost> }> = {
  'the engine': {
    env: { ...ENV, PLATFORM_TENANCY: '' },
    host: { engine: true, running: 'engine' },
  },
  'a key of ones own': {
    env: { ...ENV, PLATFORM_TENANCY: 'shared' },
    host: { running: 'platform' },
  },
}

const world = (kind: string, env: DashboardEnv, host: Partial<DashboardHost>) => {
  const store = STORES[kind]!()
  noteDashboardHost(store, { ...DASHBOARD_HOST_NONE, ...host })
  const clock = { now: Date.now() }
  const api = fakePlatform(KEY, () => clock.now)
  const base: DashboardPorts = {
    ...dashboardPorts(),
    now: () => clock.now,
    post: async () => ({ status: 200 }),
  }
  const platform = dashboardPlatform(env, store, base, { fetcher: api.fetcher, maxRetries: 0 })
  const ports: DashboardPorts = {
    ...base,
    ...platformPortsOf(platform, env, store),
    apiUrl: 'https://api.opensend.test',
    sign: (value) => signedWith(SECRET, value),
  }
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => null,
    platform: () => platform,
  })
  const asked = async (method: string, path: string, text?: string, headers: HeadersInit = {}) => {
    const answer = await app.fetch(
      new Request(`http://localhost${path}`, { method, headers, body: text }),
      env,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  const send = async (to: string[], rest: Record<string, unknown> = {}) => {
    const letter = {
      from: `Acme <${SENDER}>`,
      to,
      subject: 'Hi',
      text: 'Hello',
      tags: { test: 'ways' },
      ...rest,
    }
    const sent = await asked('POST', API_PATHS.DASHBOARD_EMAILS, JSON.stringify(letter), {
      'content-type': 'application/json',
    })
    expect(sent.status).toBe(200)
    return (await store.get('emails', WORKSPACE, sent.body.id))!
  }
  let told = 0
  const event = async (emailId: string | null, type: string, recipients: string[] | number) => {
    told += 1
    const text = JSON.stringify({
      id: `evt_${told}`,
      type,
      createdAt: new Date(clock.now).toISOString(),
      data: { emailId, recipients, tags: {} },
    })
    const path = fillPath(API_PATHS.DASHBOARD_PLATFORM_EVENTS, { workspaceId: WORKSPACE })
    const headers = await api.signed(api.state.hooks[0]?.secret ?? 'none', text, clock.now)
    return (await asked('POST', path, text, headers)).status
  }
  const figures = async (query: string = '') =>
    (await asked('GET', `${STATISTICS}?sender=${SENDER}&tag=test:ways${query}`)).body
  const analytics = () => api.state.calls.filter(({ path }) => path.startsWith('/analytics'))
  return { store, clock, ports, send, event, figures, analytics }
}

describe.each(Object.keys(STORES))(
  'the statistics of a server of ones own, on the %s store',
  (kind) => {
    test.each(Object.keys(WAYS))(
      'are counted here with %s, each recipient by itself',
      async (way) => {
        const { env, host } = WAYS[way]!
        const { store, ports, send, event, figures, analytics } = world(kind, env, host)
        expect(ports.statistics?.countsHere).toBe(true)
        const { id, providerId } = await send([ADA, BOB], { cc: [CY] })
        expect(await event(providerId, 'email.queued', 3)).toBe(200)
        expect(await event(providerId, 'email.delivered', [ADA])).toBe(200)
        expect(await event(providerId, 'email.bounced', [BOB])).toBe(200)
        expect(await event(providerId, 'email.delivered', [CY])).toBe(200)
        expect(await event(providerId, 'email.complained', [CY])).toBe(200)
        expect((await store.get('emails', WORKSPACE, id))!.outcomes).toEqual({
          [ADA]: 'delivered',
          [BOB]: 'bounced',
          [CY]: 'complained',
        })
        const { connected, totals } = await figures()
        expect(connected).toBe(true)
        expect(totals).toMatchObject({
          sent: 1,
          recipients: 3,
          delivered: 1,
          bounced: 1,
          complained: 1,
          pending: 0,
        })
        expect(analytics()).toHaveLength(0)
      },
    )

    test('still know an email that the engine deleted long ago', async () => {
      const { env, host } = WAYS['the engine']!
      const { clock, send, event, figures } = world(kind, env, host)
      const { providerId } = await send([ADA])
      await event(providerId, 'email.delivered', [ADA])
      const day = new Date(clock.now).toISOString().slice(0, 10)
      clock.now += 90 * DAY
      const { series, totals } = await figures('&range=all')
      expect(totals).toMatchObject({ sent: 1, recipients: 1, delivered: 1 })
      expect(series.filter((point: any) => point.sent > 0)).toHaveLength(1)
      expect(JSON.stringify(series.find((point: any) => point.sent > 0))).toContain(day)
    })
  },
)

describe('the statistics of our cloud', () => {
  test('are asked of the platform, whose figures are its own', () => {
    const { ports } = world('memory', { ...ENV, SELF_HOSTED: '', PLATFORM_TENANCY: '' }, {})
    expect(ports.statistics?.countsHere).toBe(false)
  })
})
