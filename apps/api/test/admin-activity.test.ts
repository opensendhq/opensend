import { afterEach, beforeEach, describe, expect, mock, setSystemTime, spyOn, test } from 'bun:test'
import { ADMIN_API_PATHS } from '#api/constants/admin-api-paths'
import { ADMIN_ERROR_CODES } from '#api/constants/admin-contract'
import { ADMIN_SQL } from '#api/constants/admin-data'
import { ADMIN_WORLD } from '#api/constants/admin-world'
import { DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import { fillPath } from '#api/constants/paths'
import { forgetAdminAccessKeys } from '#api/lib/admin/access-keys'
import { adminPolarOf } from '#api/lib/admin/billing'
import { accessTeam, adminWorld } from '#api/testing/admin-world'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { AdminBillingPort } from '#api/types/interfaces/admin'
import type { AdminCallAnswer, AdminWorldOptions } from '#api/types/interfaces/admin-world'

const access = await accessTeam()
const realFetch = globalThis.fetch
const HOUR = 3_600_000
const DAY = 24 * HOUR
const NOW = Date.UTC(2026, 11, 12, 12, 0, 0)

type World = ReturnType<typeof adminWorld>
type Browser = ReturnType<World['browser']>

let logged: unknown[][] = []

beforeEach(() => {
  forgetAdminAccessKeys()
  setSystemTime(new Date(NOW))
  globalThis.fetch = mock(async () => Response.json(access.published)) as unknown as typeof fetch
  logged = []
  spyOn(console, 'warn').mockImplementation((...args: unknown[]) => void logged.push(args))
  spyOn(console, 'error').mockImplementation((...args: unknown[]) => void logged.push(args))
})

afterEach(() => {
  globalThis.fetch = realFetch
  setSystemTime()
  mock.restore()
  forgetAdminAccessKeys()
})

const worldAt = async (options: AdminWorldOptions = {}): Promise<World> =>
  adminWorld({ token: await access.tokenFor({ expiresIn: '48h' }), admins: [ADMIN_WORLD.ADA], ...options })

const person = (world: World, id: string, email: string, name: string): void => {
  world.db.raw
    .query(
      'INSERT INTO auth_users (id, name, email, email_verified, image, created_at, updated_at, two_factor_enabled, admin) VALUES (?1, ?2, ?3, 1, NULL, ?4, ?4, 0, 0)',
    )
    .run(id, name, email, NOW - 30 * DAY)
}

const row = (
  world: World,
  collection: string,
  workspaceId: string,
  id: string,
  createdAt: number,
  data: Record<string, unknown>,
): void => {
  world.db.raw
    .query(
      'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?1, ?2, ?3, ?4, ?4, ?5, ?6)',
    )
    .run(collection, workspaceId, id, createdAt, '', JSON.stringify({ id, workspaceId, createdAt, updatedAt: createdAt, ...data }))
}

const event = (world: World, id: string, userId: string, at: number, data: Record<string, unknown>): void =>
  row(world, 'activity', '_', id, at, {
    userId,
    activeWorkspaceId: null,
    path: null,
    query: null,
    via: null,
    outcome: null,
    subjectId: null,
    ip: '198.51.100.10',
    countryCode: 'DE',
    city: 'Berlin',
    userAgent: 'TEST_AGENT',
    browser: 'chrome',
    system: 'macos',
    device: 'desktop',
    ...data,
  })

const workspace = (world: World, id: string, name: string, plan: Record<string, unknown>): void =>
  row(world, 'workspaces', id, id, NOW - 20 * DAY, {
    name,
    slug: name.toLowerCase(),
    plan: { name: 'Stored', limits: {}, renewsAt: NOW + 10 * DAY, ...plan },
    usage: {},
    billingEmail: 'billing@acme.test',
  })

const get = (browser: Browser, path: string, query: Record<string, string | number> = {}) => {
  const params = new URLSearchParams(Object.entries(query).map(([name, value]): [string, string] => [name, String(value)]))
  const search = params.toString()
  return browser.call('GET', search ? `${path}?${search}` : path)
}

const idsOf = (answer: AdminCallAnswer): string[] => answer.body.data.map((entry: { id: string }) => entry.id)

const USER_ACTIVITY = (id: string): string => fillPath(ADMIN_API_PATHS.USER_ACTIVITY, { id })
const ACTIVITY = (id: string): string => fillPath(ADMIN_API_PATHS.ACTIVITY, { id })
const BILLING = (id: string): string => fillPath(ADMIN_API_PATHS.WORKSPACE_BILLING, { id })

const seeded = async (options: AdminWorldOptions = {}): Promise<{ world: World; ada: Browser }> => {
  const world = await worldAt(options)
  person(world, 'u_lin', 'lin@example.com', 'Lin Park')
  person(world, 'u_omar', 'omar@example.com', 'Omar Haddad')
  workspace(world, 'ws_acme', 'Acme', { id: 'pro', interval: 'month', paidUntil: NOW + 20 * DAY })
  event(world, 'act_page', 'u_lin', NOW - 3 * HOUR, {
    kind: 'page',
    name: '/dashboard/domains',
    path: '/dashboard/domains',
    query: 'page=2',
    surface: 'dashboard',
    visitId: 'vis_1',
  })
  event(world, 'act_click', 'u_lin', NOW - 3 * HOUR + 1000, {
    kind: 'click',
    name: 'Add domain',
    path: '/dashboard/domains',
    activeWorkspaceId: 'ws_acme',
    target: { tag: 'button', label: 'Add domain', href: null, fields: null, checked: null },
    details: { x: 10, y: 20, button: 0 },
  })
  event(world, 'act_action', 'u_lin', NOW - HOUR, {
    kind: 'action',
    name: 'domains.create',
    activeWorkspaceId: 'ws_acme',
    via: 'dashboard',
    outcome: 'done',
    subjectId: 'dom_1',
    details: { effect: 'write', input: { name: 'acme.test', secret: 'SHOULD_NOT_SHOW' }, errorCode: null, keyName: null },
  })
  event(world, 'act_omar', 'u_omar', NOW - HOUR, { kind: 'click', name: 'Something else' })
  const ada = world.browser()
  expect((await ada.signIn(ADMIN_WORLD.ADA)).status).toBe(200)
  return { world, ada }
}

describe('the activity of one person', () => {
  test('is listed newest first, theirs alone, with the workspace it happened in', async () => {
    const { ada } = await seeded()
    const answer = await get(ada, USER_ACTIVITY('u_lin'))
    expect(answer.status).toBe(200)
    expect(idsOf(answer)).toEqual(['act_action', 'act_click', 'act_page'])
    expect(answer.body.total).toBe(3)
    const [action, click] = answer.body.data
    expect(action).toMatchObject({ kind: 'action', name: 'domains.create', via: 'dashboard', outcome: 'done', subjectId: 'dom_1' })
    expect(click).toMatchObject({ workspaceId: 'ws_acme', workspaceName: 'Acme', city: 'Berlin', browser: 'chrome' })
  })

  test('narrows by kind and by a search of the page, the label, the method or an ID', async () => {
    const { ada } = await seeded()
    expect(idsOf(await get(ada, USER_ACTIVITY('u_lin'), { kind: 'click' }))).toEqual(['act_click'])
    expect(idsOf(await get(ada, USER_ACTIVITY('u_lin'), { q: 'ADD' }))).toEqual(['act_click'])
    expect(idsOf(await get(ada, USER_ACTIVITY('u_lin'), { q: 'dom_1' }))).toEqual(['act_action'])
    expect(idsOf(await get(ada, USER_ACTIVITY('u_lin'), { q: 'domains' }))).toEqual(['act_action', 'act_click', 'act_page'])
    const page = await get(ada, USER_ACTIVITY('u_lin'), { limit: 1, offset: 1 })
    expect([idsOf(page), page.body.total]).toEqual([['act_click'], 3])
    const wrong = await get(ada, USER_ACTIVITY('u_lin'), { kind: 'everything' })
    expect([wrong.status, wrong.body.error.code, wrong.body.error.field]).toEqual([400, ADMIN_ERROR_CODES.ADMIN_BAD_REQUEST, 'kind'])
  })

  test('one event comes whole, with what the person did around it and no secret', async () => {
    const { ada } = await seeded()
    const answer = await get(ada, ACTIVITY('act_click'))
    expect(answer.status).toBe(200)
    expect(answer.body).toMatchObject({
      id: 'act_click',
      userId: 'u_lin',
      userEmail: 'lin@example.com',
      kind: 'click',
      target: { tag: 'button', label: 'Add domain', fields: [] },
      details: { x: 10, y: 20, button: 0 },
      workspaceName: 'Acme',
    })
    expect(answer.body.around.map((entry: { id: string }) => entry.id)).toEqual(['act_page'])
    const page = await get(ada, ACTIVITY('act_page'))
    expect(page.body.around.map((entry: { id: string }) => entry.id)).toEqual(['act_click'])
    expect(page.body).toMatchObject({ visitId: 'vis_1', query: 'page=2', surface: 'dashboard' })
    const action = await get(ada, ACTIVITY('act_action'))
    expect(action.body.details).toEqual({
      effect: 'write',
      input: { name: 'acme.test', secret: '[hidden]' },
      errorCode: null,
      keyName: null,
    })
    expect(JSON.stringify(action.body)).not.toContain('SHOULD_NOT_SHOW')
    expect((await get(ada, ACTIVITY('act_nothing'))).status).toBe(404)
  })

  test('is refused to someone who is not signed in, and each read is logged', async () => {
    const { world, ada } = await seeded()
    expect((await get(world.browser(), USER_ACTIVITY('u_lin'))).status).toBe(401)
    logged = []
    await get(ada, ACTIVITY('act_page'))
    const reads = logged.filter((entry) => entry[1] === 'data_read').map((entry) => entry[2])
    expect<unknown>(reads).toEqual([{ admin: ADMIN_WORLD.ADA, path: ADMIN_API_PATHS.ACTIVITY, id: 'act_page' }])
  })
})

const polarAnswers = {
  orders: {
    items: [
      {
        id: 'ord_2',
        created_at: '2026-12-01T10:00:00Z',
        invoice_number: 'INV-2',
        product: { name: 'Pro' },
        billing_reason: 'subscription_cycle',
        status: 'paid',
        paid: true,
        currency: 'usd',
        total_amount: 2000,
        tax_amount: 0,
        refunded_amount: 0,
      },
      {
        id: 'ord_1',
        created_at: '2026-11-01T10:00:00Z',
        invoice_number: 'INV-1',
        product: { name: 'Pro' },
        billing_reason: 'subscription_create',
        status: 'partially_refunded',
        paid: true,
        currency: 'usd',
        total_amount: 2000,
        tax_amount: 0,
        refunded_amount: 500,
      },
      { id: 'ord_0', created_at: '2026-10-01T10:00:00Z', status: 'pending', paid: false, currency: 'eur', total_amount: 900 },
    ],
    pagination: { total_count: 3, max_page: 1 },
  },
  subscriptions: {
    items: [
      { id: 'sub_old', product: { name: 'Pro' }, status: 'canceled', amount: 2000, currency: 'usd', recurring_interval: 'month', started_at: '2026-01-01T00:00:00Z', ended_at: '2026-03-01T00:00:00Z' },
      { id: 'sub_now', product: { name: 'Pro' }, status: 'active', amount: 2000, currency: 'usd', recurring_interval: 'month', started_at: '2026-11-01T10:00:00Z', current_period_end: '2027-01-01T10:00:00Z', cancel_at_period_end: false },
    ],
    pagination: { total_count: 2, max_page: 1 },
  },
  customer: { id: 'cus_1', email: 'billing@acme.test', name: 'Acme', billing_address: { country: 'DE' }, created_at: '2026-11-01T09:00:00Z' },
}

const fakePolar = (asked: string[] = []): AdminBillingPort => ({
  orders: async (id) => (asked.push(`orders:${id}`), polarAnswers.orders),
  subscriptions: async (id) => (asked.push(`subscriptions:${id}`), polarAnswers.subscriptions),
  customer: async (id) => (asked.push(`customer:${id}`), polarAnswers.customer),
})


describe('the billing of a workspace', () => {
  test('without Polar shows the plan, its price and the extra emails reported, and says Polar is not connected', async () => {
    const { world, ada } = await seeded()
    row(world, 'usage_reports', 'ws_acme', 'use_sent', NOW - DAY, { limitId: 'transactional', units: 4, dueAt: null })
    row(world, 'usage_reports', 'ws_acme', 'use_waiting', NOW - HOUR, { limitId: 'marketing', units: 2, dueAt: NOW + HOUR })
    const answer = await get(ada, BILLING('ws_acme'))
    expect(answer.status).toBe(200)
    expect(answer.body).toMatchObject({
      connected: false,
      reachable: true,
      priceCents: DASHBOARD_PLANS.pro.priceCents,
      extraEmailCents: DASHBOARD_PLANS.pro.extraEmailCents,
      customer: null,
      orders: [],
    })
    expect(answer.body.usage.map((entry: { id: string; reported: boolean }) => [entry.id, entry.reported])).toEqual([
      ['use_waiting', false],
      ['use_sent', true],
    ])
    expect((await get(ada, BILLING('ws_nothing'))).status).toBe(404)
  })

  test('with Polar lists the customer, the subscriptions, the payments and what was paid in each currency', async () => {
    const asked: string[] = []
    const { ada } = await seeded({ billing: fakePolar(asked) })
    const answer = await get(ada, BILLING('ws_acme'))
    expect(answer.status).toBe(200)
    expect(asked.toSorted()).toEqual(['customer:ws_acme', 'orders:ws_acme', 'subscriptions:ws_acme'])
    expect(answer.body.customer).toEqual({
      id: 'cus_1',
      email: 'billing@acme.test',
      name: 'Acme',
      country: 'DE',
      createdAt: '2026-11-01T09:00:00.000Z',
    })
    expect(answer.body.subscriptions.map((entry: { id: string }) => entry.id)).toEqual(['sub_now', 'sub_old'])
    expect(answer.body.orders.map((entry: { id: string; reason: string | null }) => [entry.id, entry.reason])).toEqual([
      ['ord_2', 'subscription_cycle'],
      ['ord_1', 'subscription_create'],
      ['ord_0', null],
    ])
    expect(answer.body.totals).toEqual([{ currency: 'usd', paidCents: 4000, refundedCents: 500, orders: 2 }])
    expect([answer.body.ordersShown, answer.body.ordersTotal]).toEqual([3, 3])
  })

  test('when Polar does not answer, the plan is still shown and the failure is logged', async () => {
    const failing: AdminBillingPort = {
      orders: async () => {
        throw new Error('Polar answered 500.')
      },
      subscriptions: async () => polarAnswers.subscriptions,
      customer: async () => polarAnswers.customer,
    }
    const { ada } = await seeded({ billing: failing })
    const answer = await get(ada, BILLING('ws_acme'))
    expect(answer.body).toMatchObject({ connected: true, reachable: false, priceCents: DASHBOARD_PLANS.pro.priceCents, orders: [] })
    expect(logged.some((entry) => entry[1] === 'billing_unreachable')).toBe(true)
  })

  test('the reader asks Polar with the token, by the workspace as the external customer', async () => {
    const calls: Request[] = []
    globalThis.fetch = mock(async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = new Request(input, init)
      calls.push(request)
      if (new URL(request.url).pathname.includes('/customers/external/')) return new Response(null, { status: 404 })
      return Response.json({ items: [], pagination: { total_count: 0, max_page: 1 } })
    }) as unknown as typeof fetch
    expect(adminPolarOf({})).toBeNull()
    const polar = adminPolarOf({ POLAR_ACCESS_TOKEN: 'polar_token', POLAR_SERVER: 'sandbox' })
    if (!polar) throw new Error('no reader')
    expect(await polar.customer('ws_acme')).toBeNull()
    await polar.orders('ws_acme')
    const [customer, orders] = calls
    expect(customer?.url).toBe('https://sandbox-api.polar.sh/v1/customers/external/ws_acme')
    expect(orders?.headers.get('authorization')).toBe('Bearer polar_token')
    const url = new URL(orders?.url ?? '')
    expect([url.origin, url.pathname, url.searchParams.get('external_customer_id'), url.searchParams.get('sorting')]).toEqual([
      'https://sandbox-api.polar.sh',
      '/v1/orders/',
      'ws_acme',
      '-created_at',
    ])
    await adminPolarOf({ POLAR_ACCESS_TOKEN: 'polar_token' })?.subscriptions('ws_acme')
    expect(new URL(calls[2]?.url ?? '').host).toBe('api.polar.sh')
  })
})

describe('how the activity reads are planned', () => {
  const planOf = (sql: string, values: (string | number)[]): string => {
    const db = sqliteD1()
    const steps = db.raw.query(`EXPLAIN QUERY PLAN ${sql}`).all(...values) as { detail: string }[]
    return steps.map((step) => step.detail).join(' | ')
  }

  test('the activity of a person walks its own index by time and sorts nothing', () => {
    const plan = planOf(`${ADMIN_SQL.ACTIVITY}${ADMIN_SQL.WHERE}${ADMIN_SQL.ACTIVITY_USER}${ADMIN_SQL.ACTIVITY_ORDER}`, ['u_1', 25, 0])
    expect(plan).toContain('dashboard_rows_activity_user')
    expect(plan).not.toContain('TEMP B-TREE')
    expect(planOf(ADMIN_SQL.ACTIVITY_BEFORE, ['u_1', 0, 1, 'act_1', 15])).toContain('dashboard_rows_activity_user')
    expect(planOf(ADMIN_SQL.ACTIVITY_AFTER, ['u_1', 0, 1, 'act_1', 15])).toContain('dashboard_rows_activity_user')
    expect(planOf(ADMIN_SQL.ACTIVITY_ONE, ['_', 'act_1'])).not.toContain('SCAN a')
  })
})
