import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ADMIN_ROLE_TRAILING_COMMA } from '#api/constants/admin-role'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_KEY_PREFIX } from '#api/constants/dashboard'
import {
  DASHBOARD_KEY_REQUESTS_BINDING,
  DASHBOARD_KEY_REQUESTS_LIMIT,
  DASHBOARD_KEY_REQUESTS_PERIOD_SECONDS,
  DASHBOARD_RETRY_AFTER_HEADER,
} from '#api/constants/dashboard-key-requests'
import { DASHBOARD_SEED_WORKSPACE } from '#api/constants/dashboard-seed'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_ERROR_CODES,
  DASHBOARD_KEY_ACCESS,
  DASHBOARD_MODES,
} from '#api/constants/dashboard-sets'
import { DASHBOARD_KEY_USED_STAMP_MS } from '#api/constants/dashboard-trips'
import { keyRequestsPort } from '#api/lib/dashboard/key-requests'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { demoSeed } from '#api/lib/dashboard/seed'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import type { DashboardEnv, DashboardRequestLimiter } from '#api/types/interfaces/dashboard'

const API_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const NOW = Date.UTC(2026, 11, 15, 9)
const WORKSPACE = DASHBOARD_SEED_WORKSPACE.id
const TOKEN = `${DASHBOARD_KEY_PREFIX}limits0123456789abcdef`

const counting = (allowed: number) => {
  const keys: string[] = []
  const limiter: DashboardRequestLimiter = {
    limit: async ({ key }) => {
      keys.push(key)
      return { success: keys.filter((seen) => seen === key).length <= allowed }
    },
  }
  return { keys, limiter }
}

const worldOf = async (env: DashboardEnv, clock = { now: NOW }) => {
  const store = memoryDashboardStore(demoSeed(NOW))
  const base = { ...dashboardPorts(), now: () => clock.now }
  await store.put(DASHBOARD_COLLECTIONS.API_KEYS, {
    id: 'key_limits',
    workspaceId: WORKSPACE,
    createdAt: NOW,
    updatedAt: NOW,
    name: 'Limits',
    access: DASHBOARD_KEY_ACCESS.FULL,
    mode: DASHBOARD_MODES.LIVE,
    hash: await base.hash(TOKEN),
    preview: 'limits',
    lastUsedAt: null,
    domainId: null,
    domain: null,
    expiresAt: null,
  })
  const app = dashboardGroupApp({
    store: () => store,
    ports: (given) => ({ ...base, keyRequests: keyRequestsPort(given) }),
    auth: () => null,
    platform: () => null,
  })
  const call = () =>
    app.fetch(
      new Request(`http://localhost${API_PATHS.DASHBOARD_API_KEYS}`, {
        headers: { authorization: `Bearer ${TOKEN}` },
      }),
      env,
    )
  const logs = async () =>
    (await store.list(DASHBOARD_COLLECTIONS.LOGS, { workspaceId: WORKSPACE, limit: 500, offset: 0 }))
      .total
  const used = async () => (await store.get(DASHBOARD_COLLECTIONS.API_KEYS, WORKSPACE, 'key_limits'))?.lastUsedAt
  return { call, logs, used }
}

describe('the requests of API keys', () => {
  test('past the limit a workspace gets 429 with the wait, and nothing is written for the refused request', async () => {
    const { keys, limiter } = counting(2)
    const world = await worldOf({ KEY_REQUESTS: limiter })
    const before = await world.logs()
    expect((await world.call()).status).toBe(200)
    expect((await world.call()).status).toBe(200)
    const refused = await world.call()
    expect(refused.status).toBe(429)
    expect(refused.headers.get(DASHBOARD_RETRY_AFTER_HEADER)).toBe(
      String(DASHBOARD_KEY_REQUESTS_PERIOD_SECONDS),
    )
    const body = (await refused.json()) as { error: { code: string; message: string } }
    expect(body.error.code).toBe(DASHBOARD_ERROR_CODES.RATE_LIMITED)
    expect(body.error.message).toContain(String(DASHBOARD_KEY_REQUESTS_LIMIT))
    expect(await world.logs()).toBe(before + 2)
    expect(new Set(keys)).toEqual(new Set([WORKSPACE]))
  })

  test('a Worker without the binding, such as a server of one\'s own, sets no limit', async () => {
    const world = await worldOf({})
    for (let index = 0; index < 5; index += 1) expect((await world.call()).status).toBe(200)
  })

  test('a key says when it was last used to the minute, so a busy one is not written for every request', async () => {
    const clock = { now: NOW }
    const world = await worldOf({}, clock)
    expect(await world.used()).toBeNull()
    await world.call()
    expect(await world.used()).toBe(NOW)
    clock.now = NOW + DASHBOARD_KEY_USED_STAMP_MS - 1
    await world.call()
    expect(await world.used()).toBe(NOW)
    clock.now = NOW + DASHBOARD_KEY_USED_STAMP_MS
    await world.call()
    expect(await world.used()).toBe(NOW + DASHBOARD_KEY_USED_STAMP_MS)
  })

  test('a limiter that fails lets the request through', async () => {
    const world = await worldOf({
      KEY_REQUESTS: {
        limit: async () => {
          throw new Error('the limiter is down')
        },
      },
    })
    expect((await world.call()).status).toBe(200)
  })

  test('every environment of the Worker binds the limiter with the numbers of the constants', () => {
    const config = JSON.parse(
      readFileSync(join(API_ROOT, 'wrangler.dashboard.jsonc'), 'utf8').replaceAll(
        ADMIN_ROLE_TRAILING_COMMA,
        '$1',
      ),
    )
    for (const where of [config, config.env.local, config.env.contributor]) {
      const [binding] = where.ratelimits
      expect([binding.name, binding.simple.limit, binding.simple.period]).toEqual([
        DASHBOARD_KEY_REQUESTS_BINDING,
        DASHBOARD_KEY_REQUESTS_LIMIT,
        DASHBOARD_KEY_REQUESTS_PERIOD_SECONDS,
      ])
    }
  })
})
