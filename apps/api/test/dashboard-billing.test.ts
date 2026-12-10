import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import { billingSignature, polarBilling } from '#api/lib/dashboard/billing-polar'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { demoSeed } from '#api/lib/dashboard/seed'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import type {
  DashboardBillingPort,
  DashboardCheckoutRequest,
  DashboardEnv,
  DashboardPorts,
} from '#api/types/interfaces/dashboard'

const ORIGIN = 'http://localhost'
const WORKSPACE = 'ws_demo'
const SECRET = 'polar_whs_a_secret_for_tests'
const ENV: DashboardEnv = {
  DASHBOARD_DEMO: 'on',
  COOKIE_DOMAIN: 'localhost',
  POLAR_ACCESS_TOKEN: 'polar_oat_test',
  POLAR_WEBHOOK_SECRET: SECRET,
  POLAR_PRO_PRODUCT_ID: 'prod_pro',
  POLAR_BUSINESS_PRODUCT_ID: 'prod_max',
  POLAR_PRO_YEARLY_PRODUCT_ID: 'prod_pro_year',
}

const billed = () => {
  const store = memoryDashboardStore(demoSeed(Date.now()))
  const real = polarBilling(ENV)!
  const asked: DashboardCheckoutRequest[] = []
  const billing: DashboardBillingPort = {
    ...real,
    checkout: async (request) => {
      asked.push(request)
      return `https://pay.test/checkout/${request.planId}`
    },
    portal: async (workspaceId, returnUrl) => `https://pay.test/portal/${workspaceId}?back=${returnUrl}`,
    invoices: async () => [
      { id: 'ord_1', number: 'INV-0001', createdAt: Date.UTC(2026, 10, 1), amountCents: 2000, currency: 'usd', paid: true, product: 'Pro' },
    ],
  }
  const ports: DashboardPorts = { ...dashboardPorts(), billing, appUrl: 'https://app.opensend.test' }
  const app = dashboardGroupApp({ store: () => store, ports: () => ports, auth: () => null, platform: () => null })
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
  const event = async (payload: unknown, secret: string = SECRET, at: number = Date.now()) => {
    const raw = JSON.stringify(payload)
    const seconds = String(Math.floor(at / 1000))
    const answer = await app.fetch(
      new Request(`${ORIGIN}${API_PATHS.DASHBOARD_BILLING_EVENTS}`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'webhook-id': 'msg_1',
          'webhook-timestamp': seconds,
          'webhook-signature': await billingSignature(secret, 'msg_1', seconds, raw),
        },
        body: raw,
      }),
      ENV,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  return { call, event, asked }
}

const subscription = (type: string, data: Record<string, unknown>) => ({
  type,
  data: {
    status: 'active',
    product_id: 'prod_pro',
    current_period_end: '2026-12-26T00:00:00Z',
    customer: { external_id: WORKSPACE },
    ...data,
  },
})

describe('billing on the dashboard group', () => {
  test('says which plans are sold and starts a checkout for the workspace', async () => {
    const { call, asked } = billed()
    const plans = await call('GET', API_PATHS.DASHBOARD_BILLING_PLANS)
    expect(plans.body.connected).toBe(true)
    expect(plans.body.interval).toBe(null)
    expect(plans.body.data.map((plan: any) => [plan.id, plan.sold, plan.soldYearly])).toEqual([
      ['free', false, false],
      ['pro', true, true],
      ['max', true, false],
    ])
    expect(plans.body.data.map((plan: any) => [plan.priceCents, plan.yearlyPriceCents, plan.extraEmailCents])).toEqual(
      ['free', 'pro', 'max'].map((id) => {
        const plan = DASHBOARD_PLANS[id as keyof typeof DASHBOARD_PLANS]
        return [plan.priceCents, plan.yearlyPriceCents, plan.extraEmailCents]
      }),
    )
    const checkout = await call('POST', API_PATHS.DASHBOARD_BILLING_CHECKOUT, { planId: 'pro' })
    expect(checkout.body).toEqual({ object: 'checkout', url: 'https://pay.test/checkout/pro' })
    expect(asked[0]).toMatchObject({
      workspaceId: WORKSPACE,
      planId: 'pro',
      interval: 'month',
      returnUrl: 'https://app.opensend.test/dashboard/settings',
    })
    await call('POST', API_PATHS.DASHBOARD_BILLING_CHECKOUT, { planId: 'pro', interval: 'year' })
    expect(asked[1]).toMatchObject({ planId: 'pro', interval: 'year' })
    const unsold = await call('POST', API_PATHS.DASHBOARD_BILLING_CHECKOUT, { planId: 'max', interval: 'year' })
    expect({ status: unsold.status, code: unsold.body.error.code }).toEqual({ status: 422, code: 'plan_unsold' })
    const free = await call('POST', API_PATHS.DASHBOARD_BILLING_CHECKOUT, { planId: 'free' })
    expect(free.status).toBe(422)
    expect(free.body.error.code).toBe('plan_unsold')
  })

  test('opens the portal and lists what was charged', async () => {
    const { call } = billed()
    const portal = await call('POST', API_PATHS.DASHBOARD_BILLING_PORTAL)
    expect(portal.body.url).toContain(`https://pay.test/portal/${WORKSPACE}`)
    const invoices = await call('GET', API_PATHS.DASHBOARD_BILLING_INVOICES)
    expect(invoices.body.data).toEqual([
      { object: 'invoice', id: 'ord_1', number: 'INV-0001', createdAt: '2026-11-01T00:00:00.000Z', amountCents: 2000, currency: 'usd', paid: true, product: 'Pro' },
    ])
  })

  test('moves the workspace to the paid plan when the payment service says so, and back when it ends', async () => {
    const { call, event } = billed()
    const paid = await event(subscription('subscription.active', {}))
    expect(paid).toEqual({ status: 200, body: { outcome: 'accepted' } })
    const after = await call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(after.body.plan).toMatchObject({ id: 'pro', name: 'Pro', interval: 'month', paidUntil: '2026-12-26T00:00:00.000Z' })
    expect(new Date(after.body.plan.renewsAt).getUTCDate()).toBe(1)
    expect(after.body.limits.find((limit: any) => limit.id === 'domains').limit).toBe(DASHBOARD_PLANS.pro.limits.domains)
    expect((await call('GET', API_PATHS.DASHBOARD_BILLING_PLANS)).body.interval).toBe('month')
    expect((await call('GET', API_PATHS.DASHBOARD_BILLING_PLANS)).body.data.find((plan: any) => plan.current).id).toBe('pro')

    await event(subscription('subscription.canceled', {}))
    expect((await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.plan.id).toBe('pro')

    await event(subscription('subscription.revoked', { status: 'canceled' }))
    const ended = await call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(ended.body.plan).toMatchObject({ id: 'free', interval: null, paidUntil: null })
    expect(ended.body.limits.find((limit: any) => limit.id === 'domains').limit).toBe(DASHBOARD_PLANS.free.limits.domains)
  })

  test('a subscription whose first payment is still on its way changes nothing, in either order', async () => {
    const { call, event } = billed()
    const early = await event(subscription('subscription.created', { status: 'incomplete' }))
    expect(early).toEqual({ status: 200, body: { outcome: 'ignored' } })
    await event(subscription('subscription.active', {}))
    expect((await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.plan.id).toBe('pro')
    for (const status of ['incomplete', 'incomplete_expired']) {
      const late = await event(subscription('subscription.updated', { status }))
      expect(late.body.outcome).toBe('ignored')
    }
    expect((await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.plan.id).toBe('pro')
    expect((await call('GET', API_PATHS.DASHBOARD_MEMBERS)).body.data.length).toBeGreaterThan(1)
  })

  test('a failed renewal takes the plan and keeps the team, and the end of the subscription removes the teammates', async () => {
    const { call, event } = billed()
    await event(subscription('subscription.active', {}))
    const team = (await call('GET', API_PATHS.DASHBOARD_MEMBERS)).body.data
    expect(team.length).toBeGreaterThan(1)
    for (const status of ['past_due', 'paused', 'trial_ended']) {
      await event(subscription('subscription.updated', { status }))
      expect((await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.plan.id).toBe('free')
      expect((await call('GET', API_PATHS.DASHBOARD_MEMBERS)).body.data).toHaveLength(team.length)
      await event(subscription('subscription.active', {}))
      expect((await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.plan.id).toBe('pro')
    }
    await event(subscription('subscription.canceled', {}))
    expect((await call('GET', API_PATHS.DASHBOARD_MEMBERS)).body.data).toHaveLength(team.length)

    await event(subscription('subscription.updated', { status: 'canceled' }))
    expect((await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.plan.id).toBe('free')
    const left = (await call('GET', API_PATHS.DASHBOARD_MEMBERS)).body.data
    expect(left.map((member: any) => member.role)).toEqual(['owner'])
  })

  test('the revoked event and the unpaid status end a subscription too', async () => {
    for (const ending of [
      subscription('subscription.revoked', { status: 'past_due' }),
      subscription('subscription.updated', { status: 'unpaid' }),
    ]) {
      const { call, event } = billed()
      await event(subscription('subscription.active', {}))
      await event(ending)
      expect((await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.plan.id).toBe('free')
      expect((await call('GET', API_PATHS.DASHBOARD_MEMBERS)).body.data.map((member: any) => member.role)).toEqual(['owner'])
    }
  })

  test('a subscription to the yearly product puts the workspace on the same plan, paid by the year', async () => {
    const { call, event } = billed()
    await event(subscription('subscription.active', { product_id: 'prod_pro_year', current_period_end: '2027-11-27T00:00:00Z' }))
    const after = await call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(after.body.plan).toMatchObject({ id: 'pro', interval: 'year', paidUntil: '2027-11-27T00:00:00.000Z' })
    expect(new Date(after.body.plan.renewsAt).getTime()).toBeLessThan(Date.now() + 32 * 86_400_000)
  })

  test('refuses an event that is not signed, is too old or is signed with another secret', async () => {
    const { call, event } = billed()
    expect((await event(subscription('subscription.active', {}), 'another secret')).status).toBe(401)
    expect((await event(subscription('subscription.active', {}), SECRET, Date.now() - 3_600_000)).status).toBe(401)
    expect((await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.plan.id).not.toBe('pro')
  })

  test('ignores an event about a product it does not sell or a workspace it does not know', async () => {
    const { event } = billed()
    expect((await event(subscription('subscription.active', { product_id: 'prod_other' }))).body.outcome).toBe('ignored')
    expect((await event(subscription('subscription.active', { customer: { external_id: 'ws_nobody' } }))).body.outcome).toBe('ignored')
    expect((await event({ type: 'order.paid', data: {} })).body.outcome).toBe('ignored')
  })
})
