import { afterEach, describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_PLAN_ORDER, DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import { applyBillingChange } from '#api/lib/dashboard/billing'
import { formNode, formNodes } from '#api/testing/fake-stripe-form'
import type { DashboardBillingChange } from '#api/types/interfaces/dashboard'
import type { DashboardBillingInterval, DashboardPlanId } from '#api/types/types/dashboard-sets'
import { whileItStops } from '#api-test/plan-that-stops'
import { networkBack, STORES, stripeWorld, TAB, WORKSPACE } from '#api-test/stripe-world'

const HOUR = 3_600_000
const DAY = 86_400_000
const { starter, pro, max } = DASHBOARD_PLANS
const INTERVALS: DashboardBillingInterval[] = ['month', 'year']

afterEach(networkBack)

const periodEnd = (subscription: { items: { data: { current_period_end: number; price: { recurring: { usage_type: string } } }[] } }) =>
  subscription.items.data.find(({ price }) => price.recurring.usage_type === 'licensed')!.current_period_end * 1000

describe('billing on the dashboard group', () => {
  test('says which plans are sold, by the month and by the year, and what the emails past a limit cost', async () => {
    const { call } = await stripeWorld()
    const plans = await call('GET', API_PATHS.DASHBOARD_BILLING_PLANS)
    expect(plans.body.connected).toBe(true)
    expect(plans.body.interval).toBe(null)
    expect(plans.body.data.map((plan: any) => [plan.id, plan.sold, plan.soldYearly])).toEqual([
      ['free', false, false],
      ['starter', true, true],
      ['pro', true, true],
      ['max', true, true],
    ])
    expect(plans.body.data.map((plan: any) => [plan.priceCents, plan.yearlyPriceCents, plan.extraEmailCents])).toEqual(
      DASHBOARD_PLAN_ORDER.map((id) => [DASHBOARD_PLANS[id].priceCents, DASHBOARD_PLANS[id].yearlyPriceCents, DASHBOARD_PLANS[id].extraEmailCents]),
    )
  })

  test('starts a checkout for the workspace, with the extra emails beside the plan', async () => {
    const { checkout, row, stripe } = await stripeWorld()
    const answer = await checkout('pro')
    expect(answer.body.object).toBe('checkout')
    const { asked } = stripe.sessionOf(answer.body.url) as any
    const [customer] = stripe.customers
    expect((await row()).customerId).toBe(customer!.id)
    expect(customer!.metadata).toEqual({ workspaceId: WORKSPACE })
    const keyOf = (id: unknown) => stripe.prices.find((price) => price.id === id)?.lookup_key
    expect(formNodes(asked.line_items).map(({ price, quantity }) => [keyOf(price), quantity])).toEqual([
      ['plan_pro_month', '1'],
      ['extra_emails_pro', undefined],
    ])
    expect(asked).toMatchObject({
      mode: 'subscription',
      customer: customer!.id,
      client_reference_id: WORKSPACE,
      success_url: `${TAB}&bought=1`,
      cancel_url: TAB,
      adaptive_pricing: { enabled: 'false' },
      subscription_data: {
        billing_mode: { type: 'flexible' },
        metadata: { workspaceId: WORKSPACE, planId: 'pro', interval: 'month' },
      },
    })
    expect(asked.custom_text).toBeUndefined()
    const unsold = await checkout('free')
    expect([unsold.status, unsold.body.error.code]).toEqual([422, 'plan_unsold'])
  })

  test('a plan the workspace has or moves to already is refused, and any other choice leads to the billing tab', async () => {
    const world = await stripeWorld()
    await world.buys('pro')
    const answered = async (planId: DashboardPlanId, interval?: DashboardBillingInterval) => {
      const { status, body } = await world.checkout(planId, interval)
      return status === 200 ? body.url : [status, body.error.code]
    }
    const none = [409, 'plan_current']
    expect(await answered('pro')).toEqual(none)
    expect(await answered('pro', 'year')).toBe(`${TAB}&plan=pro&interval=year`)
    await world.moves('starter')
    expect(await answered('starter')).toEqual(none)
    expect(await answered('pro')).toBe(`${TAB}&plan=pro&interval=month`)
    await world.moves('free')
    expect(await answered('pro')).toBe(`${TAB}&plan=pro&interval=month`)
  })

  test('a workspace has one customer, however often somebody looks at the checkout, and one open checkout', async () => {
    const { checkout, stripe } = await stripeWorld()
    const first = await checkout('pro')
    const second = await checkout('max')
    await Promise.all([checkout('pro'), checkout('starter')])
    expect(stripe.customers).toHaveLength(1)
    expect(stripe.sessions.filter(({ status }) => status === 'open').length).toBeLessThanOrEqual(2)
    expect(() => stripe.sessionOf(first.body.url)).toThrow()
    expect(() => stripe.sessionOf(second.body.url)).toThrow()
  })

  test('two people who start the first checkout in the same moment share the customer that was kept', async () => {
    const { checkout, row, stripe } = await stripeWorld()
    const [one, other] = await Promise.all([checkout('pro'), checkout('max')])
    const kept = (await row()).customerId
    const customers = [one, other].flatMap(({ body }) => stripe.sessions.filter(({ url }) => url === body.url).map(({ customer }) => customer))
    expect(new Set(customers).size).toBeLessThanOrEqual(1)
    if (customers[0]) expect(customers[0]).toBe(kept!)
  })

  test('a year is one price at the checkout, says what follows monthly, and gets the extra emails once it is paid', async () => {
    const { buys, checkout, plan, stripe } = await stripeWorld()
    const { asked } = stripe.sessionOf((await checkout('pro', 'year')).body.url) as any
    expect(formNodes(asked.line_items)).toHaveLength(1)
    const message = formNode(formNode(asked.custom_text).submit).message as string
    expect(message).toContain('$0.60')
    const subscription = await buys('pro', 'year')
    expect(subscription.items.data.map(({ price }) => price.lookup_key)).toEqual(['plan_pro_year', 'extra_emails_pro'])
    expect(await plan()).toMatchObject({ id: 'pro', interval: 'year', extraEmailCents: pro.extraEmailCents, stopsAtLimit: false })
    const [yearly, monthly] = subscription.items.data
    expect(yearly!.current_period_end - yearly!.current_period_start).toBeGreaterThan(364 * 86_400)
    expect(monthly!.current_period_end - monthly!.current_period_start).toBeLessThan(32 * 86_400)
  })

  test('a plan with no price for extra emails is sold without them, and stops at its limit', async () => {
    await whileItStops('starter', async () => {
      for (const interval of INTERVALS) {
        const { buys, checkout, plan, stripe } = await stripeWorld()
        const { asked } = stripe.sessionOf((await checkout('starter', interval)).body.url) as any
        expect(asked.custom_text).toBeUndefined()
        expect(asked.line_items).toHaveLength(1)
        expect(stripe.prices.map(({ lookup_key }) => lookup_key)).not.toContain('extra_emails_starter')
        const subscription = await buys('starter', interval)
        expect(subscription.items.data.map(({ price }) => price.lookup_key)).toEqual([`plan_starter_${interval}`])
        expect(await plan()).toMatchObject({ id: 'starter', extraEmailCents: null, stopsAtLimit: true })
      }
    })
  })

  test('takes the tax the way the settings say', async () => {
    const automatic = await stripeWorld('memory', 'automatic')
    const taxed = automatic.stripe.sessionOf((await automatic.checkout('pro', 'year')).body.url) as any
    expect(taxed.asked).toMatchObject({
      automatic_tax: { enabled: 'true' },
      tax_id_collection: { enabled: 'true' },
      customer_update: { address: 'auto', name: 'auto' },
      billing_address_collection: 'required',
    })
    const managed = await stripeWorld('memory', 'managed')
    for (const interval of INTERVALS) {
      const sold = await managed.checkout('pro', interval)
      expect(sold.status).toBe(200)
      expect((managed.stripe.sessionOf(sold.body.url) as any).asked.managed_payments).toEqual({ enabled: 'true' })
    }
    const unheard = await stripeWorld('memory', 'something')
    expect((unheard.stripe.sessionOf((await unheard.checkout('pro')).body.url) as any).asked.automatic_tax).toBeUndefined()
  })

  test('a workspace that pays already is sent to its own page to confirm the move, so it never pays for two', async () => {
    const { buys, checkout, stripe } = await stripeWorld()
    await buys('starter')
    const sessions = stripe.sessions.length
    expect((await checkout('max', 'year')).body.url).toBe(`${TAB}&plan=max&interval=year`)
    const unsold = await checkout('free')
    expect([unsold.status, unsold.body.error.code]).toEqual([422, 'plan_unsold'])
    expect(stripe.sessions).toHaveLength(sessions)
  })

  test('nor does one whose payment is so fresh that its event has not arrived yet', async () => {
    const { checkout, deliver, plan, stripe } = await stripeWorld()
    stripe.pays((await checkout('pro')).body.url)
    expect((await plan()).id).toBe('growth')
    expect((await checkout('max')).body.url).toBe(`${TAB}&bought=1`)
    expect(stripe.sessions.filter(({ status }) => status === 'open')).toEqual([])
    await deliver()
    expect((await plan()).id).toBe('pro')
  })

  test('a plan the payment service has no price for yet is not sold, until it has one', async () => {
    const { checkout, stripe } = await stripeWorld()
    const held = stripe.prices.find(({ lookup_key }) => lookup_key === 'plan_pro_year')!
    held.active = false
    const unsold = await checkout('pro', 'year')
    expect([unsold.status, unsold.body.error.code]).toEqual([422, 'plan_unsold'])
    held.active = true
    expect((await checkout('pro', 'year')).status).toBe(200)
  })

  test('opens the billing page and lists what was charged, once there is a customer', async () => {
    const { buys, call, jump, stripe } = await stripeWorld()
    const early = await call('POST', API_PATHS.DASHBOARD_BILLING_PORTAL)
    expect([early.status, early.body.error.code]).toEqual([409, 'not_subscribed'])
    expect((await call('GET', API_PATHS.DASHBOARD_BILLING_INVOICES)).body.data).toEqual([])
    const subscription = await buys('pro')
    const portal = await call('POST', API_PATHS.DASHBOARD_BILLING_PORTAL)
    expect(portal.body.url).toContain(subscription.customer)
    const opened = stripe.calls.findLast(({ path }) => path === '/v1/billing_portal/sessions')!
    expect(opened.form).toEqual({ customer: subscription.customer, return_url: TAB, configuration: stripe.portals[0]!.id })
    stripe.uses.push({ identifier: 'one', event_name: 'extra_emails', customer: subscription.customer, value: 2_500, at: Math.floor(Date.now() / 1000) + 60 })
    await jump(periodEnd(subscription) + HOUR)
    const invoices = await call('GET', API_PATHS.DASHBOARD_BILLING_INVOICES)
    expect(invoices.body.data.map(({ object, amountCents, currency, paid, product }: any) => [object, amountCents, currency, paid, product])).toEqual([
      ['invoice', pro.priceCents + 150, 'usd', true, 'Pro, Extra emails'],
      ['invoice', pro.priceCents, 'usd', true, 'Pro'],
    ])
    expect(invoices.body.data.every(({ number }: any) => number.length > 0)).toBe(true)
  })

  test('sells nothing and says so while a value of the payment service is missing', async () => {
    const world = await stripeWorld()
    for (const missing of [{ STRIPE_SECRET_KEY: ' ' }, { STRIPE_WEBHOOK_SECRET: ' ' }]) {
      const held = { ...world.env }
      Object.assign(world.env, missing)
      const plans = (await world.call('GET', API_PATHS.DASHBOARD_BILLING_PLANS)).body
      expect([plans.connected, plans.data.some((plan: any) => plan.sold || plan.soldYearly)]).toEqual([false, false])
      for (const answer of [
        await world.checkout('pro'),
        await world.call('POST', API_PATHS.DASHBOARD_BILLING_PORTAL),
        await world.preview('max'),
        await world.moves('max'),
      ]) {
        expect(answer.body.error.code).toBe('billing_off')
      }
      expect((await world.call('GET', API_PATHS.DASHBOARD_BILLING_INVOICES)).body.data).toEqual([])
      expect((await world.post({ id: 'evt_1', type: 'invoice.paid', data: { object: {} } })).status).toBe(401)
      Object.assign(world.env, held)
    }
    expect(world.stripe.calls).toEqual([])
  })
})

describe.each(Object.keys(STORES))('a subscription and its events, on the %s store', (kind) => {
  test('moves the workspace to the paid plan when the payment service says so, and back when it ends', async () => {
    const { buys, call, deliver, jump, plan, stripe } = await stripeWorld(kind)
    const subscription = await buys('pro')
    const paidUntil = new Date(periodEnd(subscription)).toISOString()
    const after = await call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(after.body.plan).toMatchObject({ id: 'pro', name: 'Pro', interval: 'month', paidUntil, owes: false, onHold: null })
    expect(new Date(after.body.plan.renewsAt).getUTCDate()).toBe(1)
    expect(after.body.limits.find((limit: any) => limit.id === 'contacts').limit).toBe(pro.limits.contacts)
    expect(after.body.limits.find((limit: any) => limit.id === 'domains')).toBeUndefined()
    const plans = (await call('GET', API_PATHS.DASHBOARD_BILLING_PLANS)).body
    expect([plans.interval, plans.data.find((entry: any) => entry.current).id]).toEqual(['month', 'pro'])

    stripe.cancels(subscription.id)
    await deliver()
    expect(await plan()).toMatchObject({ id: 'pro', endsAt: paidUntil })
    stripe.keeps(subscription.id)
    await deliver()
    expect(await plan()).toMatchObject({ id: 'pro', endsAt: null })
    stripe.cancels(subscription.id)
    await deliver()
    await jump(periodEnd(subscription))
    const ended = await call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(ended.body.plan).toMatchObject({ id: 'free', interval: null, paidUntil: null })
    expect(ended.body.limits.find((limit: any) => limit.id === 'domains').limit).toBe(DASHBOARD_PLANS.free.limits.domains)
  })

  test('the events of a purchase leave the same plan in every order, and again', async () => {
    for (const order of [(events: object[]) => events, (events: object[]) => events.toReversed()]) {
      const { checkout, deliver, plan, post, row, stripe } = await stripeWorld(kind)
      stripe.pays((await checkout('max')).body.url)
      await deliver(order)
      expect((await plan()).id).toBe('max')
      const kept = (await row()).plan
      for (const event of stripe.events) expect((await post(event)).status).toBe(200)
      expect(await row().then(({ plan: held }) => ({ ...held, toldAt: 0 }))).toEqual({ ...kept, toldAt: 0 })
    }
  })

  test('the plan is paid until the day a renewal is paid, not until the day it is due', async () => {
    const { buys, deliver, jump, plan, stripe } = await stripeWorld(kind)
    const subscription = await buys('pro')
    const first = periodEnd(subscription)
    await jump(first)
    expect(stripe.invoices.at(-1)!.status).toBe('draft')
    expect((await plan()).paidUntil).toBe(new Date(first).toISOString())
    await jump(first + HOUR)
    expect(stripe.invoices.at(-1)!.status).toBe('paid')
    await deliver()
    expect((await plan()).paidUntil).toBe(new Date(periodEnd(subscription)).toISOString())
    expect(periodEnd(subscription)).toBeGreaterThan(first)
  })

  test('a failed renewal holds the plan and keeps the team, and paying it brings the plan back', async () => {
    const { buys, call, checkout, deliver, jump, plan, stripe } = await stripeWorld(kind)
    const subscription = await buys('pro')
    const team = async () => (await call('GET', API_PATHS.DASHBOARD_MEMBERS)).body.data.length
    const before = await team()
    expect(before).toBeGreaterThan(1)
    stripe.declines = true
    await jump(periodEnd(subscription))
    expect((await plan()).id).toBe('pro')
    await jump(Date.now() + HOUR)
    expect(subscription.status).toBe('past_due')
    expect(await plan()).toMatchObject({ id: 'free', onHold: { id: 'pro', name: 'Pro' }, interval: null })
    expect(await team()).toBe(before)
    expect((await checkout('max')).body.url).toContain(subscription.customer)
    stripe.settles(subscription.latest_invoice!)
    await deliver()
    expect(await plan()).toMatchObject({ id: 'pro', onHold: null })
    expect(await team()).toBe(before)
  })

  test('when the last try has failed the plan is over, whichever way the payment service is set to end it', async () => {
    for (const status of ['unpaid', 'canceled']) {
      const { buys, call, deliver, jump, plan, stripe } = await stripeWorld(kind)
      const subscription = await buys('pro')
      stripe.declines = true
      await jump(periodEnd(subscription) + HOUR)
      await jump(Date.now() + 14 * DAY)
      expect(await plan()).toMatchObject({ id: 'free', onHold: { id: 'pro' } })
      stripe.givesUp = true
      stripe.again(stripe.invoices.at(-1)!.id)
      if (status === 'canceled') stripe.gives(subscription.id, status)
      await deliver()
      expect(await plan()).toMatchObject({ id: 'free', onHold: null })
      expect(subscription.status).toBe('canceled')
      expect((await call('GET', API_PATHS.DASHBOARD_MEMBERS)).body.data.map((member: any) => member.role)).toEqual(['owner'])
    }
  })

  test('a plan on hold can be cancelled at once, and cannot be moved to another before it is paid', async () => {
    const { buys, jump, moves, plan, preview, stripe } = await stripeWorld(kind)
    const subscription = await buys('pro')
    stripe.declines = true
    await jump(periodEnd(subscription) + HOUR)
    const larger = await preview('max')
    expect([larger.status, larger.body.error.code]).toEqual([409, 'plan_overdue'])
    expect((await preview('free')).body).toMatchObject({ starts: 'now', dueCents: 0 })
    expect((await moves('free')).status).toBe(200)
    expect(await plan()).toMatchObject({ id: 'free', onHold: null })
    expect(subscription.status).toBe('canceled')
  })

  test('the end of an old subscription does not end the one that was paid after it', async () => {
    const { buys, checkout, deliver, plan, stripe } = await stripeWorld(kind)
    const old = await buys('starter')
    stripe.gives(old.id, 'canceled')
    stripe.told()
    const { workspaceId } = old.metadata
    const again = { ...structuredClone(old), id: 'sub_new', status: 'active', metadata: { workspaceId: workspaceId! } }
    stripe.subscriptions.push(again)
    await checkout('max')
    const event = (id: string) => ({ id: `evt_${id}`, type: 'customer.subscription.updated', data: { object: { id, object: 'subscription' } } })
    stripe.events.push(event('sub_new') as never)
    await deliver()
    expect((await plan()).id).toBe('starter')
    stripe.events.push(event(old.id) as never)
    expect(await deliver()).toEqual(['ignored'])
    expect((await plan()).id).toBe('starter')
  })

  test('an older reading that was started first and written last does not win', async () => {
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

  test('refuses an event that is not signed, is too old, is from the future or is signed with another secret', async () => {
    const { buys, plan, post, stripe } = await stripeWorld(kind)
    const subscription = await buys('pro')
    stripe.gives(subscription.id, 'canceled')
    const [event] = stripe.told()
    expect((await post(event!, 'whsec_another_one_that_is_long_enough')).status).toBe(401)
    expect((await post(event!, undefined, Date.now() - HOUR)).status).toBe(401)
    expect((await post(event!, undefined, Date.now() + HOUR)).status).toBe(401)
    expect((await plan()).id).toBe('pro')
    expect((await post(event!)).body.outcome).toBe('accepted')
    expect((await plan()).id).toBe('free')
  })

  test('an event that cannot be looked up is refused, so that it is sent again, and is taken the next time', async () => {
    const { checkout, plan, post, stripe } = await stripeWorld(kind)
    stripe.pays((await checkout('pro')).body.url)
    const [event] = stripe.told()
    stripe.down = true
    expect((await post(event!)).status).toBe(503)
    expect((await plan()).id).toBe('growth')
    stripe.down = false
    expect((await post(event!)).status).toBe(200)
    expect((await plan()).id).toBe('pro')
  })

  test('ignores what is not ours: another subscription of the account, an unknown workspace, an event about nothing', async () => {
    const { buys, deliver, plan, post, stripe } = await stripeWorld(kind)
    const ours = await buys('pro')
    const other = { ...structuredClone(ours), id: 'sub_other', metadata: {} }
    const lost = { ...structuredClone(ours), id: 'sub_lost', metadata: { workspaceId: 'ws_nobody' } }
    stripe.subscriptions.push(other, lost)
    for (const id of ['sub_other', 'sub_lost']) {
      const told = { id: 'evt_1', type: 'customer.subscription.updated', data: { object: { id, object: 'subscription' } } }
      expect((await post(told)).body.outcome).toBe('ignored')
    }
    expect((await post({ id: 'evt_2', type: 'charge.refunded', data: { object: { id: 'ch_1', object: 'charge' } } })).body.outcome).toBe('ignored')
    expect((await post({})).body.outcome).toBe('ignored')
    await deliver()
    expect((await plan()).id).toBe('pro')
  })

  test('a price of an older time still says which plan it is, and one nobody marked changes nothing', async () => {
    const { buys, deliver, plan, stripe } = await stripeWorld(kind)
    const subscription = await buys('pro')
    const item = subscription.items.data[0]!
    item.price = { ...item.price, id: 'price_old', lookup_key: null, unit_amount: 5_000, unit_amount_decimal: '5000', metadata: { planId: 'max' } }
    stripe.gives(subscription.id, 'active')
    await deliver()
    expect((await plan()).id).toBe('max')
    item.price = { ...item.price, metadata: {} }
    stripe.gives(subscription.id, 'active')
    expect(await deliver()).toEqual(['ignored'])
    expect((await plan()).id).toBe('max')
  })

  test('a plan that was moved by hand at the payment service gets the extra emails that belong to it', async () => {
    const { buys, deliver, plan, stripe } = await stripeWorld(kind)
    const subscription = await buys('pro')
    const priceOf = (key: string) => stripe.prices.find(({ lookup_key }) => lookup_key === key)!
    subscription.items.data[0]!.price = priceOf('plan_max_month')
    stripe.gives(subscription.id, 'active')
    await deliver()
    expect(await plan()).toMatchObject({ id: 'max', extraEmailCents: max.extraEmailCents })
    expect(subscription.items.data.map(({ price }) => price.lookup_key)).toEqual(['plan_max_month', 'extra_emails_max'])
    subscription.items.data[0]!.price = priceOf('plan_starter_month')
    stripe.gives(subscription.id, 'active')
    await deliver()
    expect(await plan()).toMatchObject({ id: 'starter', extraEmailCents: starter.extraEmailCents })
    expect(subscription.items.data.map(({ price }) => price.lookup_key)).toEqual(['plan_starter_month', 'extra_emails_starter'])
    await whileItStops('starter', async () => {
      stripe.gives(subscription.id, 'active')
      await deliver()
      expect(await plan()).toMatchObject({ id: 'starter', extraEmailCents: null })
      expect(subscription.items.data.map(({ price }) => price.lookup_key)).toEqual(['plan_starter_month'])
    })
  })

  test('a year goes by: the extra emails are billed each month, and the plan once', async () => {
    const { buys, jump, onward, plan, stripe } = await stripeWorld(kind)
    const subscription = await buys('pro', 'year')
    const until = (await plan()).paidUntil
    const ends = periodEnd(subscription)
    await jump(Date.now() + DAY)
    while (stripe.nextAt()! < ends) {
      await onward()
      expect(await plan()).toMatchObject({ id: 'pro', interval: 'year', paidUntil: until, owes: false })
    }
    await jump(ends + HOUR)
    expect(Date.parse((await plan()).paidUntil)).toBe(periodEnd(subscription))
    expect(stripe.charges.map(({ amount }) => amount)).toEqual([pro.yearlyPriceCents, pro.yearlyPriceCents])
  })
})
