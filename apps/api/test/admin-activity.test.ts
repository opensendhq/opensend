import { afterEach, beforeEach, describe, expect, mock, setSystemTime, spyOn, test } from 'bun:test'
import { ADMIN_API_PATHS } from '#api/constants/admin-api-paths'
import { ADMIN_ERROR_CODES } from '#api/constants/admin-contract'
import { ADMIN_SQL } from '#api/constants/admin-data'
import { ADMIN_WORLD } from '#api/constants/admin-world'
import { DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import { fillPath } from '#api/constants/paths'
import { forgetAdminAccessKeys } from '#api/lib/admin/access-keys'
import { adminStripeOf } from '#api/lib/admin/billing'
import { stripeBilling } from '#api/lib/dashboard/billing-stripe'
import { checkoutLookOf } from '#api/lib/dashboard/checkout-look'
import { accessTeam, adminWorld } from '#api/testing/admin-world'
import { fakeStripe } from '#api/testing/fake-stripe'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { AdminCallAnswer, AdminWorldOptions } from '#api/types/interfaces/admin-world'
import type { DashboardPlanId } from '#api/types/types/dashboard-sets'
import { filled } from '#api-test/stripe-world'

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

const workspace = (
  world: World,
  id: string,
  name: string,
  plan: Record<string, unknown>,
  more: Record<string, unknown> = {},
): void =>
  row(world, 'workspaces', id, id, NOW - 20 * DAY, {
    ...more,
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
const WORKSPACE = (id: string): string => fillPath(ADMIN_API_PATHS.WORKSPACE, { id })
const BILLING = (id: string): string => fillPath(ADMIN_API_PATHS.WORKSPACE_BILLING, { id })

const seeded = async (
  options: AdminWorldOptions = {},
  more: Record<string, unknown> = {},
): Promise<{ world: World; ada: Browser }> => {
  const world = await worldAt(options)
  person(world, 'u_lin', 'lin@example.com', 'Lin Park')
  person(world, 'u_omar', 'omar@example.com', 'Omar Haddad')
  workspace(world, 'ws_acme', 'Acme', { id: 'pro', interval: 'month', paidUntil: NOW + 20 * DAY }, more)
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

const STARTED = NOW - 42 * DAY

const paying = async () => {
  const stripe = fakeStripe()
  const published = globalThis.fetch
  globalThis.fetch = Object.assign(
    (input: RequestInfo | URL, init?: RequestInit) =>
      new Request(input).url.startsWith('https://api.stripe.com/') ? stripe.fetcher(input, init) : published(input, init),
    { preconnect: () => undefined },
  )
  await filled(stripe)
  const port = stripeBilling({ STRIPE_SECRET_KEY: stripe.key, STRIPE_WEBHOOK_SECRET: stripe.hookSecret })!
  const known = { workspaceId: 'ws_acme', email: 'billing@acme.test', name: 'Acme' }
  setSystemTime(STARTED)
  const customerId = await port.customer(known)
  const buys = async (planId: DashboardPlanId) => {
    const url = await port.checkout({ ...known, customerId, planId, interval: 'month', returnUrl: 'https://a.test', backUrl: 'https://a.test', look: checkoutLookOf({ appUrl: null }) })
    return stripe.pays(url!)
  }
  const at = (time: number): void => {
    setSystemTime(time)
    stripe.turns()
  }
  const old = await buys('starter')
  at(STARTED + DAY)
  stripe.gives(old.id, 'canceled')
  const now = await buys('pro')
  at(STARTED + 2 * DAY)
  await port.report({ id: 'use_1', customerId, at: Date.now(), count: 12_345 })
  at(STARTED + 33 * DAY)
  const [charge] = stripe.charges
  stripe.refunds(charge!.id, 500)
  setSystemTime(NOW)
  const billing = adminStripeOf({ STRIPE_SECRET_KEY: stripe.key })!
  return { stripe, billing, customerId, old, now }
}

describe('the billing of a workspace', () => {
  test('without Stripe shows the plan, its price and what extra emails cost, and says Stripe is not connected', async () => {
    const { ada } = await seeded()
    const answer = await get(ada, BILLING('ws_acme'))
    expect(answer.status).toBe(200)
    expect(answer.body).toEqual({
      connected: false,
      reachable: true,
      priceCents: DASHBOARD_PLANS.pro.priceCents,
      extraEmailCents: DASHBOARD_PLANS.pro.extraEmailCents,
      extra: { emails: 0, cents: 0, limit: null },
      customer: null,
      subscriptions: [],
      orders: [],
      ordersMore: false,
      totals: [],
      usage: [],
    })
    expect((await get(ada, BILLING('ws_nothing'))).status).toBe(404)
  })

  test('shows the price of a year for a plan paid by the year, and none for a plan that is not sold', async () => {
    const { world, ada } = await seeded()
    workspace(world, 'ws_year', 'Yearly', { id: 'pro', interval: 'year' })
    workspace(world, 'ws_hand', 'By hand', { id: 'growth', interval: null })
    const { yearlyPriceCents, extraEmailCents } = DASHBOARD_PLANS.pro
    expect((await get(ada, BILLING('ws_year'))).body).toMatchObject({ priceCents: yearlyPriceCents, extraEmailCents })
    expect((await get(ada, BILLING('ws_hand'))).body).toMatchObject({ priceCents: null, extraEmailCents: null })
  })

  test('counts the extra emails of the month and what they cost so far, and none once that month is over', async () => {
    const { world, ada } = await seeded()
    const past = (id: string, renewsAt: number): void =>
      row(world, 'workspaces', id, id, NOW - 20 * DAY, {
        name: id,
        slug: id,
        plan: { id: 'pro', name: 'Pro', limits: {}, interval: 'year', renewsAt },
        usage: { transactional: 104_200, extra: 4_200, extraCost: 4_200 * 60 },
      })
    past('ws_running', NOW + DAY)
    past('ws_turned', NOW)
    expect((await get(ada, BILLING('ws_running'))).body.extra).toEqual({ emails: 4_200, cents: 252, limit: null })
    expect((await get(ada, BILLING('ws_turned'))).body.extra).toEqual({ emails: 0, cents: 0, limit: null })
    row(world, 'workspaces', 'ws_capped', 'ws_capped', NOW - 20 * DAY, {
      name: 'ws_capped',
      slug: 'ws_capped',
      plan: { id: 'pro', name: 'Pro', limits: {}, interval: 'month', renewsAt: NOW + DAY },
      usage: {},
      extraLimit: 10_000,
    })
    expect((await get(ada, BILLING('ws_capped'))).body.extra).toEqual({ emails: 0, cents: 0, limit: 10_000 })
  })

  test('with Stripe lists the customer, the subscriptions, the invoices with what was given back, and what was paid', async () => {
    const { billing, customerId, old, now } = await paying()
    const { ada } = await seeded({ billing }, { customerId })
    const { status, body } = await get(ada, BILLING('ws_acme'))
    expect(status).toBe(200)
    expect(body.customer).toEqual({
      id: customerId,
      email: 'billing@acme.test',
      name: 'Acme',
      country: null,
      createdAt: new Date(STARTED).toISOString(),
    })
    const { starter, pro } = DASHBOARD_PLANS
    expect(body.subscriptions.map(({ id, product, status, amountCents, interval, endsAt }: any) => [id, product, status, amountCents, interval, endsAt])).toEqual([
      [now.id, 'Pro', 'active', pro.priceCents, 'month', null],
      [old.id, 'Starter', 'canceled', starter.priceCents, 'month', null],
    ])
    const extra = Math.round(12_345 * 0.06)
    expect(body.orders.map(({ product, reason, status, paid, totalCents, refundedCents }: any) => [product, reason, status, paid, totalCents, refundedCents])).toEqual([
      ['Pro, Extra emails', 'subscription_cycle', 'paid', true, pro.priceCents + extra, 0],
      ['Pro', 'subscription_create', 'paid', true, pro.priceCents, 0],
      ['Starter', 'subscription_create', 'partially_refunded', true, starter.priceCents, 500],
    ])
    expect(body.totals).toEqual([
      { currency: 'usd', paidCents: 2 * pro.priceCents + extra + starter.priceCents, refundedCents: 500, orders: 3 },
    ])
    expect([body.connected, body.reachable, body.ordersMore]).toEqual([true, true, false])
  })

  test('says when a plan was cancelled and ends, and when an invoice was given back whole', async () => {
    const { stripe, billing, customerId, now } = await paying()
    stripe.cancels(now.id)
    stripe.refunds(stripe.charges[0]!.id, DASHBOARD_PLANS.starter.priceCents - 500)
    const { ada } = await seeded({ billing }, { customerId })
    const { body } = await get(ada, BILLING('ws_acme'))
    expect(body.subscriptions[0]).toMatchObject({ status: 'active', endsAt: body.subscriptions[0].periodEnd, endedAt: null })
    expect(body.orders.at(-1)).toMatchObject({ status: 'refunded', refundedCents: DASHBOARD_PLANS.starter.priceCents })
  })

  test('a workspace that never started a payment has no customer, and Stripe is not asked', async () => {
    const { stripe, billing } = await paying()
    const { ada } = await seeded({ billing })
    stripe.calls.length = 0
    expect((await get(ada, BILLING('ws_acme'))).body).toMatchObject({ connected: true, reachable: true, customer: null, orders: [] })
    expect(stripe.calls).toEqual([])
  })

  test('lists what was reported of the extra emails, what waits and what was lost, newest first', async () => {
    const { world, ada } = await seeded()
    const report = (id: string, at: number, data: Record<string, unknown>) =>
      row(world, 'usage_reports', 'ws_acme', id, at, { customerId: 'cus_1', at, tries: 1, ...data })
    report('use_1', NOW - 3 * HOUR, { count: 700, dueAt: null })
    report('use_2', NOW - 40 * DAY, { count: 300, dueAt: null, lost: true })
    report('use_3', NOW - HOUR, { count: 20, dueAt: NOW + HOUR })
    row(world, 'usage_reports', 'ws_other', 'use_4', NOW, { count: 5, dueAt: null })
    expect((await get(ada, BILLING('ws_acme'))).body.usage).toEqual([
      { id: 'use_3', at: new Date(NOW - HOUR).toISOString(), emails: 20, state: 'waiting' },
      { id: 'use_1', at: new Date(NOW - 3 * HOUR).toISOString(), emails: 700, state: 'reported' },
      { id: 'use_2', at: new Date(NOW - 40 * DAY).toISOString(), emails: 300, state: 'lost' },
    ])
  })

  test('when Stripe does not answer, the plan is still shown and the failure is logged without the key', async () => {
    const { stripe, billing, customerId } = await paying()
    const { ada } = await seeded({ billing }, { customerId })
    stripe.down = true
    const answer = await get(ada, BILLING('ws_acme'))
    expect(answer.body).toMatchObject({ connected: true, reachable: false, priceCents: DASHBOARD_PLANS.pro.priceCents, orders: [] })
    expect(logged.some((entry) => entry[1] === 'billing_unreachable')).toBe(true)
    expect(JSON.stringify(logged)).not.toContain(stripe.key)
  })

  test('a customer that was deleted at Stripe is shown as none, and what it paid stays', async () => {
    const { stripe, billing, customerId } = await paying()
    const { ada } = await seeded({ billing }, { customerId })
    const before = (await get(ada, BILLING('ws_acme'))).body
    stripe.customers.find(({ id }) => id === customerId)!.deleted = true
    const { customer, orders, totals, reachable } = (await get(ada, BILLING('ws_acme'))).body
    expect([customer, reachable]).toEqual([null, true])
    expect({ orders, totals }).toEqual({ orders: before.orders, totals: before.totals })
    stripe.calls.length = 0
    await billing.mailTo(customerId, 'money@acme.test')
    expect(stripe.calls.map(({ method }) => method)).toEqual(['GET'])
  })

  test('an address Stripe has already is not written again', async () => {
    const { stripe, billing, customerId } = await paying()
    stripe.calls.length = 0
    await billing.mailTo(customerId, 'billing@acme.test')
    expect(stripe.calls.map(({ method }) => method)).toEqual(['GET'])
  })

  test('what is not paid is in the list and in no total, and so is what costs nothing', async () => {
    const { stripe, billing, customerId } = await paying()
    const { ada } = await seeded({ billing }, { customerId })
    const { orders, totals } = (await get(ada, BILLING('ws_acme'))).body
    stripe.bills(customerId, 4_000, 'open')
    stripe.bills(customerId, 0, 'paid')
    const answer = (await get(ada, BILLING('ws_acme'))).body
    expect(answer.orders).toHaveLength(orders.length + 2)
    expect(answer.orders.filter(({ paid }: any) => !paid).map(({ status, totalCents }: any) => [status, totalCents])).toEqual([
      ['open', 4_000],
    ])
    expect(answer.totals).toEqual(totals)
  })

  test('a subscription whose price is none of ours is listed without the name of a plan', async () => {
    const { billing, customerId, now } = await paying()
    const { ada } = await seeded({ billing }, { customerId })
    for (const { price } of now.items.data) price.metadata = {}
    expect((await get(ada, BILLING('ws_acme'))).body.subscriptions[0]).toMatchObject({
      id: now.id,
      product: null,
      status: 'active',
      amountCents: DASHBOARD_PLANS.pro.priceCents,
      interval: 'month',
    })
  })

  test('what was taken off an invoice before it was paid counts nowhere', async () => {
    const { stripe, billing, customerId } = await paying()
    const { ada } = await seeded({ billing }, { customerId })
    const { totals, orders } = (await get(ada, BILLING('ws_acme'))).body
    const invoice = stripe.invoices.find(({ id }) => id === orders[0].id)!
    invoice.pre_payment_credit_notes_amount = 700
    const answer = (await get(ada, BILLING('ws_acme'))).body
    expect(answer.orders[0].totalCents).toBe(orders[0].totalCents - 700)
    expect(answer.totals[0].paidCents).toBe(totals[0].paidCents - 700)
  })

  test('a new billing address reaches Stripe first, and is not saved without it', async () => {
    const { stripe, billing, customerId } = await paying()
    const { ada } = await seeded({ billing }, { customerId })
    const settings = fillPath(ADMIN_API_PATHS.WORKSPACE_SETTINGS, { id: 'ws_acme' })
    const { name, billingEmail, replyTo, requireTwoFactor } = (await get(ada, WORKSPACE('ws_acme'))).body
    const before = { name, billingEmail, replyTo, requireTwoFactor }
    const after = { ...before, billingEmail: 'money@acme.test' }
    const customer = stripe.customers.find(({ id }) => id === customerId)!
    stripe.down = true
    const refused = await ada.call('POST', settings, { before, after })
    expect([refused.status, refused.body.error.code, refused.body.error.field]).toEqual([
      503,
      'admin_billing_unreachable',
      'billingEmail',
    ])
    expect((await get(ada, WORKSPACE('ws_acme'))).body.billingEmail).toBe(billingEmail)
    expect(logged.some((entry) => entry[1] === 'billing_unreachable')).toBe(true)
    stripe.down = false
    stripe.calls.length = 0
    expect((await ada.call('POST', settings, { before, after })).body.billingEmail).toBe('money@acme.test')
    expect(customer.email).toBe('money@acme.test')
    expect(stripe.calls.filter(({ method }) => method === 'POST').map(({ path }) => path)).toEqual([
      `/v1/customers/${customerId}`,
    ])
    stripe.calls.length = 0
    const renamed = await ada.call('POST', settings, { before: after, after: { ...after, name: 'Acme Labs' } })
    expect([renamed.status, stripe.calls.length]).toEqual([200, 0])
  })

  test('the billing address of a workspace that never paid is saved, and Stripe is not asked', async () => {
    const { stripe, billing } = await paying()
    const { ada } = await seeded({ billing })
    const { name, billingEmail, replyTo, requireTwoFactor } = (await get(ada, WORKSPACE('ws_acme'))).body
    const before = { name, billingEmail, replyTo, requireTwoFactor }
    stripe.calls.length = 0
    const saved = await ada.call('POST', fillPath(ADMIN_API_PATHS.WORKSPACE_SETTINGS, { id: 'ws_acme' }), {
      before,
      after: { ...before, billingEmail: 'money@acme.test' },
    })
    expect([saved.status, saved.body.billingEmail, stripe.calls.length]).toEqual([200, 'money@acme.test', 0])
  })

  test('the reader is there with a key alone and only ever reads', async () => {
    expect(adminStripeOf({})).toBeNull()
    expect(adminStripeOf({ STRIPE_SECRET_KEY: ' ' })).toBeNull()
    const { stripe, billing, customerId } = await paying()
    stripe.calls.length = 0
    await billing.read(customerId)
    expect(stripe.calls.map(({ method, path }) => `${method} ${path}`).toSorted()).toEqual([
      'GET /v1/charges',
      `GET /v1/customers/${customerId}`,
      'GET /v1/invoices',
      'GET /v1/subscriptions',
    ])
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
