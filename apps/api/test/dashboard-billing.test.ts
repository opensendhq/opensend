import { describe, expect, test } from 'bun:test'
import { webhooks } from '@polar-sh/sdk/2026-10'
import type { models } from '@polar-sh/sdk/2026-10'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_PLAN_ORDER, DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import { applyBillingChange } from '#api/lib/dashboard/billing'
import { polarBilling } from '#api/lib/dashboard/billing-polar'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { polarSignature, polarSignatureBefore } from '#api/testing/polar-signature'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardPlanId } from '#api/types/types/dashboard-sets'
import type {
  DashboardBillingChange,
  DashboardBillingPort,
  DashboardCheckoutRequest,
  DashboardEnv,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'

const ORIGIN = 'http://localhost'
const WORKSPACE = 'ws_demo'
const SECRET = `whsec_${Buffer.from('a secret of 32 bytes for tests..').toString('base64')}`
const OTHER_SECRET = `whsec_${Buffer.from('another one of 32 bytes, for it.').toString('base64')}`
const ENV: DashboardEnv = {
  DASHBOARD_DEMO: 'on',
  COOKIE_DOMAIN: 'localhost',
  POLAR_ACCESS_TOKEN: 'polar_oat_test',
  POLAR_WEBHOOK_SECRET: SECRET,
  POLAR_STARTER_PRODUCT_ID: 'prod_starter',
  POLAR_PRO_PRODUCT_ID: 'prod_pro',
  POLAR_BUSINESS_PRODUCT_ID: 'prod_max',
  POLAR_PRO_YEARLY_PRODUCT_ID: 'prod_pro_year',
}

const billed = (store: DashboardStore = memoryDashboardStore(demoSeed(Date.now()))) => {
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
  const event = async (
    payload: unknown,
    secret: string = SECRET,
    at: number = Date.now(),
    signature: typeof polarSignature = polarSignature,
  ) => {
    const raw = JSON.stringify(payload)
    const seconds = String(Math.floor(at / 1000))
    const answer = await app.fetch(
      new Request(`${ORIGIN}${API_PATHS.DASHBOARD_BILLING_EVENTS}`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'webhook-id': 'msg_1',
          'webhook-timestamp': seconds,
          'webhook-signature': signature(secret, 'msg_1', seconds, raw),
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
      ['starter', true, false],
      ['pro', true, true],
      ['max', true, false],
    ])
    expect(plans.body.data.map((plan: any) => [plan.priceCents, plan.yearlyPriceCents, plan.extraEmailCents])).toEqual(
      DASHBOARD_PLAN_ORDER.map((id) => [DASHBOARD_PLANS[id].priceCents, DASHBOARD_PLANS[id].yearlyPriceCents, null]),
    )
    const checkout = await call('POST', API_PATHS.DASHBOARD_BILLING_CHECKOUT, { planId: 'pro' })
    expect(checkout.body).toEqual({ object: 'checkout', url: 'https://pay.test/checkout/pro' })
    expect(asked[0]).toMatchObject({
      workspaceId: WORKSPACE,
      planId: 'pro',
      interval: 'month',
      returnUrl: 'https://app.opensend.test/settings',
    })
    await call('POST', API_PATHS.DASHBOARD_BILLING_CHECKOUT, { planId: 'pro', interval: 'year' })
    expect(asked[1]).toMatchObject({ planId: 'pro', interval: 'year' })
    const unsold = await call('POST', API_PATHS.DASHBOARD_BILLING_CHECKOUT, { planId: 'max', interval: 'year' })
    expect({ status: unsold.status, code: unsold.body.error.code }).toEqual({ status: 422, code: 'plan_unsold' })
    const free = await call('POST', API_PATHS.DASHBOARD_BILLING_CHECKOUT, { planId: 'free' })
    expect(free.status).toBe(422)
    expect(free.body.error.code).toBe('plan_unsold')
  })

  test('a workspace that pays already changes plan on its billing page, so it never pays for two', async () => {
    const { call, event, asked } = billed()
    const checkout = async (planId: string) =>
      (await call('POST', API_PATHS.DASHBOARD_BILLING_CHECKOUT, { planId })).body.url
    const portal = `https://pay.test/portal/${WORKSPACE}?back=https://app.opensend.test/settings`
    await event(subscription('subscription.active', { product_id: 'prod_starter' }))
    expect((await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.plan).toMatchObject({ id: 'starter', name: 'Starter' })
    expect(await checkout('max')).toBe(portal)
    await event(subscription('subscription.updated', { product_id: 'prod_starter', status: 'past_due' }))
    expect((await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.plan.id).toBe('free')
    expect(await checkout('max')).toBe(portal)
    expect(asked).toEqual([])
    await event(subscription('subscription.revoked', { product_id: 'prod_starter', status: 'canceled' }))
    expect(await checkout('max')).toBe('https://pay.test/checkout/max')
    expect(asked).toHaveLength(1)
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
    expect(after.body.limits.find((limit: any) => limit.id === 'contacts').limit).toBe(DASHBOARD_PLANS.pro.limits.contacts)
    expect(after.body.limits.find((limit: any) => limit.id === 'domains')).toBeUndefined()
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

  test('a smaller plan chosen for the renewal is shown until it starts, and gone when it is called off', async () => {
    const { call, event } = billed()
    const plan = async () => (await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.plan
    const max = { product_id: 'prod_max', current_period_end: '2026-12-26T00:00:00Z' }
    const pending = (product_id: string | null) => ({
      pending_update: { id: 'pen_1', applies_at: '2026-12-26T00:00:00Z', product_id, seats: null, units: null },
    })
    await event(subscription('subscription.active', { ...max, pending_update: null }))
    expect(await plan()).toMatchObject({ id: 'max', next: null, endsAt: null, onHold: null })

    await event(subscription('subscription.updated', { ...max, ...pending('prod_starter') }))
    expect(await plan()).toMatchObject({
      id: 'max',
      next: { id: 'starter', name: 'Starter', interval: 'month', startsAt: '2026-12-26T00:00:00.000Z' },
    })
    await event(subscription('subscription.updated', { ...max, ...pending('prod_pro_year') }))
    expect((await plan()).next).toMatchObject({ id: 'pro', name: 'Pro', interval: 'year' })

    for (const nothing of [{ pending_update: null }, {}, pending(null), pending('prod_other'), pending('prod_max')]) {
      await event(subscription('subscription.updated', { ...max, ...pending('prod_starter') }))
      expect((await plan()).next).toMatchObject({ id: 'starter' })
      await event(subscription('subscription.updated', { ...max, ...nothing }))
      expect(await plan()).toMatchObject({ id: 'max', next: null })
    }

    await event(subscription('subscription.updated', { ...max, ...pending('prod_starter') }))
    await event(
      subscription('subscription.updated', {
        product_id: 'prod_starter',
        current_period_end: '2027-01-26T00:00:00Z',
        pending_update: null,
      }),
    )
    expect(await plan()).toMatchObject({ id: 'starter', next: null, paidUntil: '2027-01-26T00:00:00.000Z' })
  })

  test('a cancelled plan says when it ends, and no longer that it moves to another', async () => {
    const { call, event } = billed()
    const plan = async () => (await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.plan
    const pending_update = { id: 'pen_1', applies_at: '2026-12-26T00:00:00Z', product_id: 'prod_starter' }
    await event(subscription('subscription.active', { pending_update }))
    await event(subscription('subscription.canceled', { cancel_at_period_end: true, pending_update }))
    expect(await plan()).toMatchObject({ id: 'pro', endsAt: '2026-12-26T00:00:00.000Z', next: null })
    await event(subscription('subscription.uncanceled', { cancel_at_period_end: false }))
    expect(await plan()).toMatchObject({ id: 'pro', endsAt: null, next: null })
  })

  test('a plan whose payment failed says which plan waits, until it is paid or over', async () => {
    const { call, event } = billed()
    const plan = async () => (await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.plan
    await event(subscription('subscription.active', {}))
    await event(subscription('subscription.past_due', { status: 'past_due' }))
    expect(await plan()).toMatchObject({ id: 'free', onHold: { id: 'pro', name: 'Pro' }, interval: null })
    await event(subscription('subscription.active', {}))
    expect(await plan()).toMatchObject({ id: 'pro', onHold: null })
    await event(subscription('subscription.past_due', { status: 'past_due' }))
    await event(subscription('subscription.revoked', { status: 'canceled' }))
    expect(await plan()).toMatchObject({ id: 'free', onHold: null })
  })

  test('takes what the payment provider signs, as its own library does, with a new secret and an old one', async () => {
    const data: Pick<
      models.Subscription,
      'id' | 'status' | 'product_id' | 'current_period_end' | 'cancel_at_period_end' | 'metadata' | 'pending_update'
    > = {
      id: 'sub_1',
      status: 'active',
      product_id: 'prod_pro',
      current_period_end: '2027-01-26T00:00:00Z',
      cancel_at_period_end: false,
      metadata: { workspaceId: WORKSPACE },
      pending_update: null,
    }
    const payload = { type: 'subscription.active', timestamp: new Date().toISOString(), api_version: '2026-10', data }
    const raw = JSON.stringify(payload)
    const seconds = String(Math.floor(Date.now() / 1000))
    for (const signature of [polarSignature, polarSignatureBefore]) {
      const headers = {
        'webhook-id': 'msg_1',
        'webhook-timestamp': seconds,
        'webhook-signature': signature(SECRET, 'msg_1', seconds, raw),
      }
      expect((await webhooks.validateEvent(raw, headers, SECRET)).type).toBe('subscription.active')
      await expect(webhooks.validateEvent(raw, headers, OTHER_SECRET)).rejects.toThrow()
      const { call, event } = billed()
      const answer = await event(payload, SECRET, Date.now(), signature)
      expect([answer.status, answer.body.outcome]).toEqual([200, 'accepted'])
      expect((await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.plan).toMatchObject({ id: 'pro', paidUntil: '2027-01-26T00:00:00.000Z' })
    }
  })

  test('refuses an event that is not signed, is too old or is signed with another secret', async () => {
    const { call, event } = billed()
    expect((await event(subscription('subscription.active', {}), OTHER_SECRET)).status).toBe(401)
    expect((await event(subscription('subscription.active', {}), OTHER_SECRET, Date.now(), polarSignatureBefore)).status).toBe(401)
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

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(Date.now())),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(Date.now())),
}

describe.each(Object.keys(STORES))('events that come late or out of order, on the %s store', (kind) => {
  const told = (minutes: number): string => new Date(Date.UTC(2026, 11, 20, 12, minutes)).toISOString()

  const world = () => {
    const made = billed(STORES[kind]!())
    const say = async (minutes: number, type: string, data: Record<string, unknown>) =>
      (await made.event({ ...subscription(type, data), timestamp: told(minutes) })).body.outcome
    const plan = async () => (await made.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.plan
    const team = async () => (await made.call('GET', API_PATHS.DASHBOARD_MEMBERS)).body.data.length
    return { ...made, say, plan, team }
  }

  test('the end of an old subscription does not end the one that was paid after it', async () => {
    const { say, plan, team } = world()
    await say(0, 'subscription.active', { id: 'sub_old', product_id: 'prod_starter' })
    await say(10, 'subscription.active', { id: 'sub_new', product_id: 'prod_max' })
    const before = await team()
    expect(before).toBeGreaterThan(1)
    expect(await say(20, 'subscription.revoked', { id: 'sub_old', product_id: 'prod_starter', status: 'canceled' })).toBe('ignored')
    expect(await say(21, 'subscription.updated', { id: 'sub_old', product_id: 'prod_starter', status: 'past_due' })).toBe('ignored')
    expect((await plan()).id).toBe('max')
    expect(await team()).toBe(before)
    expect(await say(30, 'subscription.revoked', { id: 'sub_new', product_id: 'prod_max', status: 'canceled' })).toBe('accepted')
    expect((await plan()).id).toBe('free')
    expect(await team()).toBe(1)
  })

  test('an event that was sent before the last one changes nothing, and the same one again is fine', async () => {
    const { say, plan } = world()
    expect(await say(5, 'subscription.updated', { id: 'sub_1', product_id: 'prod_max' })).toBe('accepted')
    expect(await say(4, 'subscription.updated', { id: 'sub_1', product_id: 'prod_starter' })).toBe('ignored')
    expect(await say(3, 'subscription.updated', { id: 'sub_1', product_id: 'prod_max', status: 'past_due' })).toBe('ignored')
    expect((await plan()).id).toBe('max')
    expect(await say(5, 'subscription.active', { id: 'sub_1', product_id: 'prod_max' })).toBe('accepted')
    expect((await plan()).id).toBe('max')
    expect(await say(6, 'subscription.updated', { id: 'sub_1', product_id: 'prod_starter' })).toBe('accepted')
    expect((await plan()).id).toBe('starter')
  })

  test('two events at once leave the plan of the later one, whichever is worked on first', async () => {
    for (const order of [[7, 8], [8, 7]]) {
      const { say, plan } = world()
      await Promise.all(
        order.map((minutes) =>
          say(minutes, 'subscription.updated', { id: 'sub_1', product_id: minutes === 8 ? 'prod_max' : 'prod_starter' }),
        ),
      )
      expect((await plan()).id).toBe('max')
    }
  })

  test('an older event that was read first and written last does not win', async () => {
    const store = STORES[kind]!()
    const change = (planId: DashboardPlanId, toldAt: number): DashboardBillingChange => ({
      workspaceId: WORKSPACE,
      planId,
      interval: 'month',
      active: true,
      ended: false,
      renewsAt: Date.UTC(2027, 0, 20),
      subscriptionId: 'sub_1',
      toldAt,
    })
    const now = Date.UTC(2026, 11, 20, 12)
    let slipped = false
    const line = new Proxy(store, {
      get: (target, name) => {
        const held = Reflect.get(target, name)
        if (name !== 'amend') return typeof held === 'function' ? held.bind(target) : held
        return async (...given: unknown[]) => {
          if (!slipped) {
            slipped = true
            expect(await applyBillingChange(store, now, change('max', now - 1))).toBe(true)
          }
          return held.apply(target, given)
        }
      },
    })
    expect(await applyBillingChange(line, now, change('starter', now - 2))).toBe(false)
    expect(slipped).toBe(true)
    expect((await store.get('workspaces', WORKSPACE, WORKSPACE))!.plan).toMatchObject({ id: 'max', toldAt: now - 1 })
  })

  test('a product this Worker was not told about changes nothing, not even for someone who pays', async () => {
    const { say, plan, team } = world()
    await say(0, 'subscription.active', { id: 'sub_1', product_id: 'prod_pro' })
    const before = await team()
    expect(await say(1, 'subscription.updated', { id: 'sub_1', product_id: 'prod_unheard_of' })).toBe('ignored')
    expect(await say(2, 'subscription.active', { id: 'sub_1', product_id: 'prod_unheard_of' })).toBe('ignored')
    expect((await plan()).id).toBe('pro')
    expect(await team()).toBe(before)
  })

  test('the workspace the checkout was opened for gets the plan, whoever the customer is', async () => {
    const { say, plan } = world()
    const outcome = await say(0, 'subscription.active', {
      id: 'sub_1',
      metadata: { workspaceId: WORKSPACE },
      customer: { external_id: 'ws_of_somebody_else' },
    })
    expect(outcome).toBe('accepted')
    expect((await plan()).id).toBe('pro')
  })
})
