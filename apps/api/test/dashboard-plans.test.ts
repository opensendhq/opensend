import { beforeEach, describe, expect, test } from 'bun:test'
import { join } from 'node:path'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_BYTES_PER_GIGABYTE } from '#api/constants/dashboard-defaults'
import {
  DASHBOARD_PLAN_ORDER,
  DASHBOARD_PLANS,
  dashboardExtraCents,
  dashboardPlanCostCents,
  dashboardPlanFor,
  dashboardPlanMonthsFree,
} from '#api/constants/dashboard-plans'
import { fillPath } from '#api/constants/paths'
import { advanceAutomations } from '#api/lib/dashboard/automation-engine'
import { advanceDueBroadcasts } from '#api/lib/dashboard/broadcast-send'
import { dashboardPlatform } from '#api/lib/dashboard/platform'
import { billingDifferences, billingProductsWanted, billingUnitAmount } from '#api/lib/dashboard/billing-sync'
import { reportExtraEmails } from '#api/lib/dashboard/plan-usage'
import { dashboardPorts, platformPortsOf } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { fakePlatform } from '#api/testing/fake-platform'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardBillingPort,
  DashboardEnv,
  DashboardPorts,
  DashboardSeed,
  DashboardStore,
  DashboardUsageReport,
} from '#api/types/interfaces/dashboard'

const ORIGIN = 'http://localhost'
const OWNER = 'nm_live_owner'
const WORKSPACE = 'ws_demo'
const NOW = Date.UTC(2026, 10, 27, 10, 0, 0)
const DAY = 86_400_000
const SENDER = 'Acme <hello@mail.example.com>'
const FREE = DASHBOARD_PLANS.free
const PRO = DASHBOARD_PLANS.pro
const MAX = DASHBOARD_PLANS.max
const ENV: DashboardEnv = {
  DASHBOARD_DEMO: 'on',
  COOKIE_DOMAIN: 'localhost',
  NEXTMAIL_API_KEY: OWNER,
  NEXTMAIL_API_URL: 'https://platform.test',
  API_URL: 'https://api.opensend.test',
  AUTH_SECRET: 'a secret that is long enough to seal with',
}

const STORES: Record<string, (seed: DashboardSeed) => DashboardStore> = {
  memory: (seed) => memoryDashboardStore(seed),
  d1: (seed) => d1DashboardStore(sqliteD1(), () => seed),
}

let makeStore = STORES.memory!

const world = (planId: string, used: Record<string, number> = {}, connected = true) => {
  const seed = demoSeed(NOW)
  const store = makeStore({
    rows: { members: seed.rows.members, domains: seed.rows.domains },
    workspace: {
      ...seed.workspace,
      plan: { id: planId, name: 'Stale name', limits: { transactional: 1, domains: 1 }, renewsAt: Date.UTC(2026, 11, 1) },
      usage: used,
    },
  })
  const api = fakePlatform(OWNER, Date.now)
  const clock = { now: NOW }
  const reported: DashboardUsageReport[][] = []
  const failing = { on: false }
  const billing: DashboardBillingPort = {
    sold: () => true,
    usage: async (reports) => {
      if (failing.on) throw new Error('unreachable')
      reported.push(reports)
    },
    checkout: async () => 'https://pay.test/checkout',
    portal: async () => 'https://pay.test/portal',
    invoices: async () => [],
    read: async () => ({ verified: false, change: null }),
  }
  const base: DashboardPorts = { ...dashboardPorts(), now: () => clock.now, billing: connected ? billing : null }
  const platform = dashboardPlatform(ENV, store, base, { fetcher: api.fetcher, maxRetries: 0 })
  const ports: DashboardPorts = {
    ...base,
    ...platformPortsOf(platform, ENV),
    apiUrl: ENV.API_URL ?? null,
    sign: (value) => signedWith(ENV.AUTH_SECRET ?? '', value),
  }
  const app = dashboardGroupApp({ store: () => store, ports: () => ports, auth: () => null, platform: () => platform })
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
  const send = (to: string | string[], extra: Record<string, unknown> = {}) =>
    call('POST', API_PATHS.DASHBOARD_EMAILS, { from: SENDER, to, subject: 'Hello', text: 'Hello', ...extra })
  const workspace = async () => (await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body
  const limit = async (id: string) => (await workspace()).limits.find((each: any) => each.id === id)
  const waiting = async () =>
    (await store.list('usage_reports', { workspaceId: WORKSPACE, limit: 100, offset: 0 })).rows
  const tick = () => reportExtraEmails(store, ports)
  return { store, ports, api, clock, reported, failing, call, send, workspace, limit, waiting, tick }
}

describe('what a plan costs', () => {
  test('a year is cheaper than twelve months and the saving is read from the object', () => {
    expect(dashboardPlanMonthsFree(FREE)).toBe(0)
    expect(dashboardPlanMonthsFree(PRO)).toBe(12 - PRO.yearlyPriceCents / PRO.priceCents)
    expect(PRO.yearlyPriceCents).toBeLessThan(12 * PRO.priceCents)
    expect(MAX.yearlyPriceCents).toBeLessThan(12 * MAX.priceCents)
  })

  test('the plan that fits is the cheapest one that can send the volume', () => {
    const sent = (plan: typeof PRO) => plan.limits.transactional!
    expect(dashboardPlanFor('month', sent(FREE)).id).toBe('free')
    expect(dashboardPlanFor('month', sent(FREE) + 1).id).toBe('pro')
    expect(dashboardPlanFor('month', sent(PRO)).id).toBe('pro')
    expect(dashboardPlanFor('month', sent(MAX)).id).toBe('max')
    expect(dashboardPlanFor('month', sent(MAX) * 5).id).toBe('max')
    const extra = 25_000
    expect(dashboardPlanCostCents(PRO, 'month', sent(PRO) + extra)).toBe(PRO.priceCents + (extra / 1000) * PRO.extraEmailCents!)
    expect(dashboardPlanCostCents(PRO, 'year', sent(PRO))).toBe(Math.round(PRO.yearlyPriceCents / 12))
    expect(dashboardExtraCents(FREE, 10_000)).toBe(0)
    expect(dashboardExtraCents(PRO, 1)).toBe(1)
    const turning = [...Array(40).keys()].map((step) => sent(PRO) + step * 5_000).find((emails) => dashboardPlanFor('month', emails).id === 'max')!
    expect(turning).toBeGreaterThan(sent(PRO))
    expect(turning).toBeLessThan(sent(MAX))
  })
})

describe('the pricing page', () => {
  const APP = join(import.meta.dir, '../../../packages/app')
  const shown = (): { head: string[]; rows: string[][]; ids: string[] } => {
    const code = [
      `import { homepagePricingHead, homepagePricingRows } from ${JSON.stringify(join(APP, 'lib/homepage-pricing.ts'))}`,
      `import { HOMEPAGE_PRICING_TABLE_LIMITS } from ${JSON.stringify(join(APP, 'constants/homepage-pricing.ts'))}`,
      'console.log(JSON.stringify({ head: homepagePricingHead(), rows: homepagePricingRows(), ids: HOMEPAGE_PRICING_TABLE_LIMITS.map((limit) => limit.id) }))',
    ].join('\n')
    const run = Bun.spawnSync(['bun', '-e', code], {
      env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '' },
      cwd: APP,
    })
    const out = run.stdout.toString().trim()
    if (run.exitCode !== 0 || out === '') throw new Error(run.stderr.toString())
    return JSON.parse(out)
  }

  test('lists every limit of every plan from the plans object, storage written as the Usage tab writes it', () => {
    const { head, rows, ids } = shown()
    const plans = DASHBOARD_PLAN_ORDER.map((id) => DASHBOARD_PLANS[id])
    expect(head.slice(1)).toEqual(plans.map((plan) => plan.name))
    expect([...ids].sort()).toEqual(Object.keys(FREE.limits).sort())
    ids.forEach((id, index) => {
      expect(rows[index + 2]!.slice(1)).toEqual(
        plans.map((plan) => {
          const limit = plan.limits[id as keyof typeof plan.limits]
          if (limit === undefined) return 'Unlimited'
          return id === 'storage' ? `${limit / DASHBOARD_BYTES_PER_GIGABYTE} GB` : limit.toLocaleString('en')
        }),
      )
    })
    expect(rows.find((row) => row[0] === 'Storage')).toEqual(['Storage', '1 GB', '10 GB', '100 GB'])
  })
})

describe('what the payment service should hold', () => {
  test('one product for each paid plan and period, priced from the object', () => {
    const wanted = billingProductsWanted()
    expect(wanted.map((product) => [product.planId, product.interval, product.env])).toEqual([
      ['pro', 'month', 'POLAR_PRO_PRODUCT_ID'],
      ['pro', 'year', 'POLAR_PRO_YEARLY_PRODUCT_ID'],
      ['max', 'month', 'POLAR_BUSINESS_PRODUCT_ID'],
      ['max', 'year', 'POLAR_BUSINESS_YEARLY_PRODUCT_ID'],
    ])
    expect(wanted.map((product) => product.priceCents)).toEqual([PRO.priceCents, PRO.yearlyPriceCents, MAX.priceCents, MAX.yearlyPriceCents])
    expect(wanted[1]!.name).toBe(`${wanted[0]!.name}, yearly`)
    expect(Number(wanted[0]!.unitAmount) * 1000).toBeCloseTo(PRO.extraEmailCents!, 6)
    expect(billingUnitAmount(70)).toBe('0.07')
    expect(billingUnitAmount(45)).toBe('0.045')
    expect(billingUnitAmount(1000)).toBe('1')
  })

  test('a product is in step only when its period, its price and its rate for an extra email match', () => {
    const [monthly] = billingProductsWanted()
    const padded = `${monthly!.unitAmount}000000`
    expect(billingDifferences(monthly!, { interval: 'month', priceCents: monthly!.priceCents, unitAmount: padded })).toEqual([])
    expect(billingDifferences(monthly!, { interval: 'year', priceCents: 1500, unitAmount: null }).map((difference) => difference.what)).toEqual([
      'billing period',
      'price in cents',
      'cents for one extra email',
    ])
  })
})

describe.each(Object.keys(STORES))('what a plan allows, on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('the limits and the name come from the plans object, not from what the workspace row kept', async () => {
    const { workspace, limit } = world('free')
    expect((await workspace()).plan).toMatchObject({ id: 'free', name: 'Free', stopsAtLimit: true, extraEmailCents: null, interval: null })
    expect((await limit('transactional')).limit).toBe(FREE.limits.transactional)
    expect((await limit('domains')).limit).toBe(FREE.limits.domains)
    const paid = world('pro')
    expect((await paid.workspace()).plan).toMatchObject({ id: 'pro', name: 'Pro', stopsAtLimit: false, extraEmailCents: PRO.extraEmailCents })
    expect((await paid.limit('contacts')).limit).toBe(PRO.limits.contacts)
  })

  test('a plan of its own, which the object does not know, keeps the limits on its row and is never stopped', async () => {
    const { workspace, limit, send, waiting } = world('growth', { transactional: 5 })
    expect((await workspace()).plan).toMatchObject({ id: 'growth', name: 'Stale name', stopsAtLimit: false, extraEmailCents: null })
    expect((await limit('transactional')).limit).toBe(1)
    expect((await send('ada@example.com')).status).toBe(200)
    expect(await waiting()).toEqual([])
  })

  test('the counts of a month start again on the first of the next one', async () => {
    const { clock, limit, workspace, send } = world('free', { transactional: 40, marketing: 7, received: 3, requests: 9, storage: 1234, extra: 2 })
    expect((await limit('transactional')).used).toBe(40)
    expect((await workspace()).plan.renewsAt).toBe('2026-12-01T00:00:00.000Z')
    clock.now = Date.UTC(2026, 11, 1, 0, 0, 1)
    const turned = await workspace()
    expect(turned.plan.renewsAt).toBe('2027-01-01T00:00:00.000Z')
    expect(turned.limits.filter((each: any) => ['transactional', 'marketing', 'received', 'requests'].includes(each.id)).map((each: any) => each.used)).toEqual([0, 0, 0, 0])
    expect(turned.limits.find((each: any) => each.id === 'storage').used).toBe(1234)
    expect(turned.extra).toEqual({ emails: 0, cents: 0 })
    await send('ada@example.com')
    expect((await limit('transactional')).used).toBe(1)
  })
})

describe.each(Object.keys(STORES))('past the limit on a plan that stops, on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('sending is refused, by one email or by a batch, and starts again when the month turns', async () => {
    const left = 2
    const { send, call, limit, clock, api, waiting } = world('free', { transactional: FREE.limits.transactional! - left })
    const refusal = await send(['a@example.com', 'b@example.com', 'c@example.com'])
    expect({ status: refusal.status, code: refusal.body.error.code }).toEqual({ status: 403, code: 'email_limit' })
    const batch = await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, {
      emails: [
        { from: SENDER, to: 'a@example.com', subject: 'One', text: 'One' },
        { from: SENDER, to: ['b@example.com', 'c@example.com'], subject: 'Two', text: 'Two' },
      ],
    })
    expect(batch.status).toBe(403)
    expect(batch.body.error.code).toBe('email_limit')
    expect(api.state.emails).toHaveLength(0)
    expect((await send(['a@example.com', 'b@example.com'])).status).toBe(200)
    expect((await limit('transactional')).used).toBe(FREE.limits.transactional)
    expect((await send('d@example.com')).status).toBe(403)
    expect(await waiting()).toEqual([])
    clock.now += 5 * DAY
    expect((await send('d@example.com')).status).toBe(200)
    expect((await limit('transactional')).used).toBe(1)
  })

  test('a broadcast is refused when its audience is larger than what is left', async () => {
    const { call } = world('free', { marketing: FREE.limits.marketing! })
    const audience = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Readers' })).body
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'ada@example.com', audienceIds: [audience.id] })
    const made = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'News', subject: 'News', from: SENDER, audienceId: audience.id, html: '<p>News</p>' })
    const sent = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: made.body.id }), {})
    expect({ status: sent.status, code: sent.body.error?.code }).toEqual({ status: 403, code: 'email_limit' })
  })

  test('a broadcast that comes due with nothing left holds where it is and goes on next month', async () => {
    const { call, store, ports, clock, api } = world('free')
    const audience = await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Readers' })
    for (const email of ['ada@example.com', 'grace@example.com', 'alan@example.com']) {
      await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email, audienceIds: [audience.body.id] })
    }
    const made = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'News', subject: 'News', from: SENDER, audienceId: audience.body.id, html: '<p>News</p>' })
    const at = NOW + DAY
    const planned = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: made.body.id }), { scheduledAt: new Date(at).toISOString() })
    expect(planned.body.status).toBe('scheduled')
    await store.adjust('workspaces', WORKSPACE, WORKSPACE, { at: NOW, add: { 'usage.marketing': FREE.limits.marketing! - 2 } })
    clock.now = at + 1
    await advanceDueBroadcasts(store, ports)
    expect(api.state.emails).toHaveLength(2)
    await advanceDueBroadcasts(store, ports)
    expect(api.state.emails).toHaveLength(2)
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: made.body.id }))).body).toMatchObject({ status: 'sending', recipients: 2 })
    clock.now = Date.UTC(2026, 11, 1, 0, 5)
    await advanceDueBroadcasts(store, ports)
    expect(api.state.emails).toHaveLength(3)
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: made.body.id }))).body).toMatchObject({ status: 'sent', recipients: 3 })
    expect((await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.limits.find((each: any) => each.id === 'marketing').used).toBe(1)
  })

  test('an automation that would send with nothing left pauses itself and says why', async () => {
    const { call, store, ports } = world('free', { transactional: FREE.limits.transactional! })
    const made = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
      name: 'Welcome',
      trigger: { kind: 'event', event: 'user.signed_up' },
      steps: [{ id: 'hello', kind: 'send_email', from: SENDER, subject: 'Hello', html: '<p>Hello</p>' }],
    })
    await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id: made.body.id }))
    await call('POST', API_PATHS.DASHBOARD_EVENT_SEND, { name: 'user.signed_up', email: 'new@example.com' })
    await advanceAutomations(store, ports)
    const held = await call('GET', fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id: made.body.id }))
    expect(held.body).toMatchObject({ status: 'paused', pausedReason: 'limit' })
    expect(held.body.pausedDetail).toContain('no emails left this month')
    expect(held.body.stats).toMatchObject({ sent: 0, failed: 0 })
  })

  test('mail that arrives is never turned away', async () => {
    const { workspace } = world('free', { received: FREE.limits.received! + 10 })
    const view = await workspace()
    expect(view.limits.find((each: any) => each.id === 'received').used).toBe(FREE.limits.received! + 10)
    expect(view.extra).toEqual({ emails: 0, cents: 0 })
  })
})

describe.each(Object.keys(STORES))('past the limit on a plan that charges, on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('sending goes on, the extra emails are counted, queued and reported once', async () => {
    const { send, workspace, waiting, tick, reported, store } = world('pro', { transactional: PRO.limits.transactional! - 1 })
    const first = await send(['a@example.com', 'b@example.com', 'c@example.com'])
    expect(first.status).toBe(200)
    expect((await workspace()).extra).toEqual({ emails: 2, cents: dashboardExtraCents(PRO, 2) })
    expect((await waiting()).map((row) => [row.id, row.units, row.limitId, row.dueAt === null])).toEqual([[`use_${first.body.id}`, 2, 'transactional', false]])
    const second = await send('d@example.com')
    expect((await workspace()).extra.emails).toBe(3)
    expect(await tick()).toBe(2)
    expect(reported).toHaveLength(1)
    expect(reported[0]!.map((report) => [report.id, report.workspaceId, report.units]).sort()).toEqual(
      [[`use_${first.body.id}`, WORKSPACE, 2], [`use_${second.body.id}`, WORKSPACE, 1]].sort(),
    )
    expect(await tick()).toBe(0)
    expect((await store.list('usage_reports', { workspaceId: WORKSPACE, limit: 10, offset: 0 })).rows.map((row) => row.dueAt)).toEqual([null, null])
  })

  test('a report the payment service did not take is tried again after its lease', async () => {
    const { send, tick, reported, failing, clock } = world('pro', { transactional: PRO.limits.transactional! })
    await send('a@example.com')
    failing.on = true
    expect(await tick()).toBe(0)
    failing.on = false
    expect(await tick()).toBe(0)
    clock.now += 6 * 60_000
    expect(await tick()).toBe(1)
    expect(reported).toHaveLength(1)
  })

  test('an email scheduled for later is reported when it is due, and not at all once it is cancelled', async () => {
    const { send, call, waiting, tick, workspace, clock, reported } = world('pro', { transactional: PRO.limits.transactional! })
    const at = NOW + 2 * DAY
    const later = await send('a@example.com', { scheduledAt: new Date(at).toISOString() })
    expect(later.body.status).toBe('scheduled')
    expect((await waiting()).map((row) => row.dueAt)).toEqual([at])
    expect(await tick()).toBe(0)
    const kept = await send('b@example.com', { scheduledAt: new Date(at).toISOString() })
    const cancelled = await call('POST', fillPath(API_PATHS.DASHBOARD_EMAIL_CANCEL, { id: later.body.id }))
    expect(cancelled.body.status).toBe('canceled')
    expect((await waiting()).map((row) => row.id)).toEqual([`use_${kept.body.id}`])
    expect((await workspace()).extra.emails).toBe(1)
    clock.now = at + 1
    expect(await tick()).toBe(1)
    expect(reported.flat().map((report) => report.id)).toEqual([`use_${kept.body.id}`])
  })

  test('with no payment service the extra is counted and nothing is queued', async () => {
    const { send, workspace, waiting, tick } = world('max', { transactional: MAX.limits.transactional! }, false)
    expect((await send('a@example.com')).status).toBe(200)
    expect((await workspace()).extra).toEqual({ emails: 1, cents: dashboardExtraCents(MAX, 1) })
    expect(await waiting()).toEqual([])
    expect(await tick()).toBe(0)
  })
})
