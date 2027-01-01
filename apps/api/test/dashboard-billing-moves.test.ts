import { afterEach, describe, expect, mock, setSystemTime, spyOn, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_BILLING_CENTS_OFF,
  DASHBOARD_PLAN_MOVE_CLAIM,
  DASHBOARD_PLAN_MOVE_LEASE_MS,
  DASHBOARD_PLANS,
} from '#api/constants/dashboard-plans'
import { DASHBOARD_PLAN_MOVING } from '#api/constants/dashboard-refusals'
import { sendDueNotices } from '#api/lib/dashboard/notices-due'
import type { FakeStripeInvoice } from '#api/types/interfaces/fake-stripe'
import type {
  DashboardBillingInterval,
  DashboardPlanId,
  DashboardPlanStart,
} from '#api/types/types/dashboard-sets'
import { networkBack, STORES, stripeWorld, WORKSPACE } from '#api-test/stripe-world'

const DAY = 86_400_000
const HOUR = 3_600_000
const NOW = Date.UTC(2026, 10, 9, 10, 1)
const { starter, pro, max } = DASHBOARD_PLANS

afterEach(() => {
  networkBack()
  mock.restore()
})

const keysOf = (subscription: { items: { data: { price: { lookup_key: string | null } }[] } }) =>
  subscription.items.data.map(({ price }) => price.lookup_key)

const worldOf = async (
  kind: string,
  planId: DashboardPlanId,
  interval: DashboardBillingInterval = 'month',
) => {
  setSystemTime(NOW)
  const world = await stripeWorld(kind)
  const subscription = await world.buys(planId, interval)
  const invoices = (): FakeStripeInvoice[] =>
    world.stripe.invoices.filter(({ billing_reason }) => billing_reason === 'subscription_update')
  const ends = (): number => {
    const plan = subscription.items.data.find(({ price }) => price.recurring.usage_type === 'licensed')
    return plan!.current_period_end * 1000
  }
  const later = async (ms: number) => world.jump(Date.now() + ms)
  const code = (answer: { status: number; body: any }) => [answer.status, answer.body.error?.code]
  return { ...world, code, ends, invoices, later, subscription }
}

describe.each(Object.keys(STORES))('moving from one plan to another, on the %s store', (kind) => {
  test('a larger plan starts at once and costs what the preview said', async () => {
    const world = await worldOf(kind, 'pro')
    await world.later(10 * DAY)
    const shown = await world.preview('max')
    expect(shown.status).toBe(200)
    expect(shown.body).toMatchObject({
      object: 'plan_change',
      planId: 'max',
      interval: 'month',
      starts: 'now',
      creditCents: 0,
      priceCents: max.priceCents,
      extraEmailCents: max.extraEmailCents,
      currency: 'usd',
    })
    expect(Math.abs(Date.parse(shown.body.startsAt) - Date.now())).toBeLessThan(5_000)
    expect(shown.body.dueCents).toBeGreaterThan(max.priceCents - pro.priceCents)
    expect(shown.body.dueCents).toBeLessThan(max.priceCents)
    expect(world.invoices()).toEqual([])
    expect((await world.plan()).id).toBe('pro')

    const moved = await world.moves('max', 'month', shown.body.dueCents)
    expect(moved.body).toEqual({ ...shown.body, startsAt: expect.any(String) })
    expect(world.invoices().map(({ total, status }) => [total, status])).toEqual([[shown.body.dueCents, 'paid']])
    expect(await world.plan()).toMatchObject({ id: 'max', interval: 'month', next: null, extraEmailCents: max.extraEmailCents })
    expect(keysOf(world.subscription)).toEqual(['plan_max_month', 'extra_emails_max'])
    expect(world.subscription.metadata).toMatchObject({ planId: 'max', interval: 'month', workspaceId: 'ws_demo' })
    expect(Date.parse((await world.plan()).paidUntil) - Date.now()).toBeGreaterThan(27 * DAY)
    await world.jump(world.ends())
    await world.later(HOUR)
    expect(world.stripe.invoices.at(-1)).toMatchObject({ total: max.priceCents, status: 'paid' })
  })

  test('a larger plan for an hour with its whole number costs a month of it, and the month after is paid again', async () => {
    const world = await worldOf(kind, 'pro')
    await world.jump(world.ends() - HOUR)
    const { dueCents } = (await world.moves('max')).body
    expect(dueCents).toBeGreaterThan(max.priceCents - 100)
    expect(await world.sends(max.limits.transactional!)).toBe(true)
    expect((await world.workspace()).extra.emails).toBe(0)
    await world.later(HOUR)
    expect(await world.plan()).toMatchObject({ id: 'max', next: null })
    expect(Date.parse((await world.plan()).paidUntil) - Date.now()).toBeGreaterThan(27 * DAY)
  })

  test('a discount somebody was given stays when a smaller plan is planned, and once it starts', async () => {
    const world = await worldOf(kind, 'max')
    world.stripe.coupons.push({ id: 'ten', object: 'coupon', percent_off: 10 })
    world.subscription.discounts = ['di_ten']
    expect((await world.moves('starter')).status).toBe(200)
    expect(world.subscription.discounts).toEqual(['di_ten'])
    await world.jump(world.ends())
    await world.later(HOUR)
    expect(await world.plan()).toMatchObject({ id: 'starter' })
    expect(world.subscription.discounts).toEqual(['di_ten'])
    expect(world.stripe.invoices.at(-1)).toMatchObject({ total: starter.priceCents * 0.9, status: 'paid' })
  })

  test('from months to a year starts at once, with a new year from today', async () => {
    const world = await worldOf(kind, 'pro')
    await world.later(10 * DAY)
    const shown = await world.preview('pro', 'year')
    expect(shown.body).toMatchObject({ starts: 'now', interval: 'year', priceCents: pro.yearlyPriceCents })
    expect(shown.body.dueCents).toBeGreaterThan(pro.yearlyPriceCents - pro.priceCents)
    expect(shown.body.dueCents).toBeLessThan(pro.yearlyPriceCents)
    expect((await world.moves('pro', 'year', shown.body.dueCents)).status).toBe(200)
    const plan = await world.plan()
    expect(plan).toMatchObject({ id: 'pro', interval: 'year' })
    expect(Date.parse(plan.paidUntil) - Date.now()).toBeGreaterThan(364 * DAY)
    expect(keysOf(world.subscription)).toEqual(['plan_pro_year', 'extra_emails_pro'])
  })

  test('a smaller plan starts at the renewal, costs nothing now and is shown until then', async () => {
    const world = await worldOf(kind, 'max')
    const ends = world.ends()
    const shown = await world.preview('starter')
    expect(shown.body).toMatchObject({
      starts: 'renewal',
      dueCents: 0,
      creditCents: 0,
      priceCents: starter.priceCents,
      extraEmailCents: starter.extraEmailCents,
    })
    expect(Date.parse(shown.body.startsAt)).toBe(ends)
    expect((await world.moves('starter', 'month', shown.body.dueCents)).status).toBe(200)
    expect(await world.plan()).toMatchObject({
      id: 'max',
      next: { id: 'starter', name: 'Starter', interval: 'month', startsAt: new Date(ends).toISOString() },
    })
    expect(world.invoices()).toEqual([])

    await world.jump(ends)
    expect(await world.plan()).toMatchObject({ id: 'starter', next: null, extraEmailCents: starter.extraEmailCents, stopsAtLimit: false })
    expect(keysOf(world.subscription)).toEqual(['plan_starter_month', 'extra_emails_starter'])
    await world.later(HOUR)
    const last = world.stripe.invoices.at(-1)!
    expect([last.total, last.status]).toEqual([starter.priceCents, 'paid'])
    expect(world.subscription.schedule).toBe(null)
    expect(Date.parse((await world.plan()).paidUntil)).toBe(world.ends())
  })

  test('a smaller plan whose first payment fails is the one on hold, and the one the letter names', async () => {
    const world = await worldOf(kind, 'max')
    await world.moves('pro')
    await sendDueNotices(world.store, world.ports())
    world.mails.length = 0
    world.stripe.declines = true
    await world.jump(world.ends() + HOUR)
    expect(keysOf(world.subscription)).toEqual(['plan_pro_month', 'extra_emails_pro'])
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: { id: 'pro', name: 'Pro' }, next: null })
    await sendDueNotices(world.store, world.ports())
    expect(world.mails.length).toBeGreaterThan(0)
    for (const { subject, text } of world.mails) {
      expect(`${subject} ${text}`).toContain('Pro')
      expect(`${subject} ${text}`).not.toContain('Max')
    }
    world.stripe.settles(world.subscription.latest_invoice!)
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'pro', onHold: null })
  })

  test('from a year back to months waits for the end of the year, and keeps the extra emails', async () => {
    const world = await worldOf(kind, 'pro', 'year')
    const ends = world.ends()
    expect((await world.moves('pro', 'month')).body).toMatchObject({ starts: 'renewal', dueCents: 0 })
    expect((await world.plan()).next).toMatchObject({ id: 'pro', interval: 'month' })
    while (world.stripe.nextAt()! < ends) await world.onward()
    expect((await world.plan()).interval).toBe('year')
    await world.jump(ends)
    expect(await world.plan()).toMatchObject({ id: 'pro', interval: 'month', next: null })
    expect(keysOf(world.subscription)).toEqual(['plan_pro_month', 'extra_emails_pro'])
  })

  test('the plan it has calls a planned move off', async () => {
    const world = await worldOf(kind, 'max')
    await world.moves('starter')
    const kept = await world.moves('max')
    expect(kept.body).toMatchObject({ starts: 'kept', dueCents: 0 })
    expect(await world.plan()).toMatchObject({ id: 'max', next: null, endsAt: null })
    expect(world.subscription.schedule).toBe(null)
    const again = await world.moves('max')
    expect(world.code(again)).toEqual([409, 'plan_current'])
  })

  test('a planned move is replaced by another one, a larger plan and a cancellation', async () => {
    const world = await worldOf(kind, 'pro')
    await world.moves('starter')
    expect(world.code(await world.moves('starter'))).toEqual([409, 'plan_current'])
    expect((await world.moves('max')).body.starts).toBe('now')
    expect(await world.plan()).toMatchObject({ id: 'max', next: null })
    await world.moves('pro')
    expect((await world.plan()).next).toMatchObject({ id: 'pro' })
    await world.moves('starter')
    expect((await world.plan()).next).toMatchObject({ id: 'starter' })
    await world.moves('free')
    expect(await world.plan()).toMatchObject({ id: 'max', next: null, endsAt: new Date(world.ends()).toISOString() })
  })

  test('choosing free cancels at the end of what is paid, and the plan it has keeps it', async () => {
    const world = await worldOf(kind, 'pro')
    const ends = world.ends()
    const shown = await world.preview('free')
    expect(shown.body).toMatchObject({ planId: 'free', starts: 'renewal', dueCents: 0, priceCents: 0, startsAt: new Date(ends).toISOString() })
    await world.moves('free')
    expect(await world.plan()).toMatchObject({ id: 'pro', endsAt: new Date(ends).toISOString() })
    expect(world.code(await world.moves('free'))).toEqual([409, 'plan_current'])
    expect((await world.moves('pro')).body.starts).toBe('kept')
    expect(await world.plan()).toMatchObject({ id: 'pro', endsAt: null })
    await world.moves('free')
    await world.jump(ends)
    expect(await world.plan()).toMatchObject({ id: 'free', endsAt: null, interval: null, paidUntil: null })
    expect(world.subscription.status).toBe('canceled')
    expect((await world.call('GET', API_PATHS.DASHBOARD_MEMBERS)).body.data.map((member: any) => member.role)).toEqual(['owner'])
  })

  test('a larger or a smaller plan takes a cancellation back', async () => {
    const wants: [DashboardPlanId, DashboardPlanStart][] = [['max', 'now'], ['starter', 'renewal']]
    for (const [to, starts] of wants) {
      const world = await worldOf(kind, 'pro')
      await world.moves('free')
      expect((await world.moves(to)).body.starts).toBe(starts)
      const plan = await world.plan()
      expect(plan.endsAt).toBe(null)
      expect(starts === 'now' ? plan.id : plan.next.id).toBe(to)
    }
  })

  test('a card that is refused changes nothing, and a move that was planned stays planned', async () => {
    const world = await worldOf(kind, 'pro')
    await world.moves('starter')
    world.stripe.declines = true
    const refused = await world.moves('max')
    expect(world.code(refused)).toEqual([409, 'payment_refused'])
    expect(world.invoices()).toEqual([])
    expect(await world.plan()).toMatchObject({ id: 'pro', next: { id: 'starter' }, onHold: null })
    expect(keysOf(world.subscription)).toEqual(['plan_pro_month', 'extra_emails_pro'])
    world.stripe.declines = false
    expect((await world.moves('max')).status).toBe(200)
    expect(await world.plan()).toMatchObject({ id: 'max', next: null })
  })

  test('an answer that is lost on its way is asked for again and charged once', async () => {
    const world = await worldOf(kind, 'pro')
    const shown = await world.preview('max')
    const path = `/v1/subscriptions/${world.subscription.id}`
    world.stripe.drops.push(`POST ${path}`)
    const answer = await world.moves('max', 'month', shown.body.dueCents)
    expect(answer.body).toEqual({ ...shown.body, startsAt: expect.any(String) })
    expect(world.stripe.calls.filter((call) => call.method === 'POST' && call.path === path)).toHaveLength(2)
    expect(world.invoices()).toHaveLength(1)
    expect((await world.plan()).id).toBe('max')
  })

  test('a button pressed twice moves the plan once', async () => {
    const world = await worldOf(kind, 'pro')
    const { dueCents } = (await world.preview('max')).body
    const answers = await Promise.all([1, 2].map(() => world.call('POST', API_PATHS.DASHBOARD_BILLING_CHANGE, { planId: 'max', dueCents })))
    await world.deliver()
    expect(answers.map(({ status }) => status)).toEqual([200, 200])
    expect(world.invoices()).toHaveLength(1)
    expect((await world.plan()).id).toBe('max')
  })

  test('two people who choose another plan each at the same moment make one move, and the second looks again', async () => {
    const world = await worldOf(kind, 'starter')
    const shown = Object.fromEntries(
      await Promise.all(['pro', 'max'].map(async (planId) => [planId, (await world.preview(planId)).body.dueCents])),
    )
    const change = (planId: string) =>
      world.call('POST', API_PATHS.DASHBOARD_BILLING_CHANGE, { planId, dueCents: shown[planId] })
    const answers = await Promise.all([change('pro'), change('max')])
    await world.deliver()
    expect(answers.map(({ status }) => status).toSorted()).toEqual([200, 409])
    const [won, lost] = answers.toSorted((one, other) => one.status - other.status)
    expect(world.code(lost!)).toEqual([409, 'amount_changed'])
    expect(lost!.body.error.message).toBe(DASHBOARD_PLAN_MOVING.message)
    expect((await world.plan()).id).toBe(won!.body.planId)
    expect(world.invoices().map(({ total }) => total)).toEqual([won!.body.dueCents])
    const other = won!.body.planId === 'pro' ? 'max' : 'starter'
    expect((await world.moves(other)).status).toBe(200)
  })

  test('a change that never came to an end is in the way of nobody after two minutes', async () => {
    const world = await worldOf(kind, 'starter')
    const at = Date.now()
    await world.store.insert('idempotency', {
      id: DASHBOARD_PLAN_MOVE_CLAIM, workspaceId: WORKSPACE, createdAt: at, updatedAt: at, count: 1, fingerprint: 'pro:month', answer: null,
    })
    expect(world.code(await world.moves('max'))).toEqual([409, 'amount_changed'])
    await world.later(DASHBOARD_PLAN_MOVE_LEASE_MS)
    expect((await world.moves('max')).status).toBe(200)
    expect((await world.plan()).id).toBe('max')
  })

  test('a move that was refused leaves the way free for another one at once', async () => {
    const world = await worldOf(kind, 'starter')
    world.stripe.declines = true
    expect(world.code(await world.moves('max'))).toEqual([409, 'payment_refused'])
    world.stripe.declines = false
    expect((await world.moves('pro')).status).toBe(200)
  })

  test('a service that is down says that it is not certain, and a preview that nothing was charged', async () => {
    const world = await worldOf(kind, 'pro')
    world.stripe.down = true
    expect(world.code(await world.preview('max'))).toEqual([503, 'billing_unreachable'])
    expect(world.code(await world.call('POST', API_PATHS.DASHBOARD_BILLING_CHANGE, { planId: 'max' }))).toEqual([503, 'plan_unsure'])
    world.stripe.down = false
    expect((await world.plan()).id).toBe('pro')
  })

  test('a move that costs more by now than was shown charges nothing, and goes through at the new amount', async () => {
    const world = await worldOf(kind, 'pro')
    await world.later(DAY)
    const shown = (await world.preview('max')).body
    await world.later(DAY)
    const refused = await world.moves('max', 'month', shown.dueCents)
    expect(world.code(refused)).toEqual([409, 'amount_changed'])
    expect(refused.body.error.message).toContain('nothing was charged and nothing changed')
    expect([(await world.plan()).id, world.invoices()]).toEqual(['pro', []])
    const anew = (await world.preview('max')).body
    expect(anew.dueCents).toBeGreaterThan(shown.dueCents + DASHBOARD_BILLING_CENTS_OFF)
    expect((await world.moves('max', 'month', anew.dueCents)).body.dueCents).toBe(anew.dueCents)
    expect(world.invoices().map(({ total }) => total)).toEqual([anew.dueCents])
  })

  test('a cent or two that the seconds add do not stop a move', async () => {
    const world = await worldOf(kind, 'pro')
    await world.later(DAY)
    const { dueCents } = (await world.preview('max')).body
    expect(world.code(await world.moves('max', 'month', dueCents - DASHBOARD_BILLING_CENTS_OFF - 1))).toEqual([409, 'amount_changed'])
    expect((await world.moves('max', 'month', dueCents - DASHBOARD_BILLING_CENTS_OFF)).status).toBe(200)
  })

  test('a move that costs less by now, since the plan was renewed meanwhile, is made for less', async () => {
    const world = await worldOf(kind, 'pro')
    await world.jump(world.ends() - 10 * 60_000)
    const shown = (await world.preview('max')).body
    await world.later(20 * 60_000)
    const moved = await world.moves('max', 'month', shown.dueCents)
    expect(moved.status).toBe(200)
    expect(moved.body.dueCents).toBeLessThan(shown.dueCents)
  })

  test('a move nobody showed a price for is made at what it costs', async () => {
    const world = await worldOf(kind, 'pro')
    await world.later(DAY)
    expect((await world.moves('max')).status).toBe(200)
    expect(world.code(await world.call('POST', API_PATHS.DASHBOARD_BILLING_CHANGE, { planId: 'max', interval: 'year', dueCents: -1 }))[0]).toBe(422)
  })

  test('a workspace that pays for nothing has nothing to move', async () => {
    const world = await stripeWorld(kind)
    for (const planId of ['max', 'free']) {
      const answer = await world.preview(planId)
      expect([answer.status, answer.body.error.code]).toEqual([409, 'not_subscribed'])
    }
  })

  test('only a signed-in person moves a plan: a key may neither look nor spend', async () => {
    const world = await worldOf(kind, 'pro')
    const made = await world.call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Leaked', access: 'full' })
    const key = made.body.token ?? made.body.key ?? made.body.secret
    expect(typeof key).toBe('string')
    expect((await world.call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, key)).status).toBe(200)
    const looked = await world.call('GET', `${API_PATHS.DASHBOARD_BILLING_CHANGE}?planId=max`, undefined, key)
    const spent = await world.call('POST', API_PATHS.DASHBOARD_BILLING_CHANGE, { planId: 'max' }, key)
    const left = await world.call('POST', API_PATHS.DASHBOARD_BILLING_CHANGE, { planId: 'free' }, key)
    expect([looked.status, spent.status, left.status]).toEqual([403, 403, 403])
    expect(world.invoices()).toEqual([])
    expect((await world.plan()).id).toBe('pro')
  })
})

describe.each(Object.keys(STORES))('a move that fails half way, on the %s store', (kind) => {
  const SCHEDULES = /^POST \/v1\/subscription_schedules/
  const cancelledMax = async () => {
    const world = await worldOf(kind, 'max')
    await world.moves('free')
    await sendDueNotices(world.store, world.ports())
    return { ...world, endsAt: new Date(world.ends()).toISOString() }
  }
  const plannedMax = async () => {
    const world = await worldOf(kind, 'max')
    await world.moves('starter')
    const { next } = await world.plan()
    expect(next).toMatchObject({ id: 'starter' })
    return { ...world, next }
  }
  const charged = (world: { stripe: { charges: { amount: number }[] } }) =>
    world.stripe.charges.map(({ amount }) => amount)

  test.each([503, 429, 400])('leaves a cancellation as it was when the smaller plan is answered with %i', async (status) => {
    const world = await cancelledMax()
    const letters = world.mails.length
    const back = world.fails(SCHEDULES, status)
    expect((await world.moves('starter')).status).toBe(503)
    back()
    expect(await world.plan()).toMatchObject({ id: 'max', endsAt: world.endsAt, next: null })
    await sendDueNotices(world.store, world.ports())
    expect(world.mails).toHaveLength(letters)
    await world.jump(world.ends() + 1_000)
    await world.later(2 * HOUR)
    expect((await world.plan()).id).toBe('free')
    expect(charged(world)).toEqual([max.priceCents])
  })

  test('and when the schedule was made and only its answer was lost', async () => {
    const world = await cancelledMax()
    world.stripe.breaks.push('POST /v1/subscription_schedules')
    expect((await world.moves('starter')).status).toBe(503)
    expect(world.subscription.schedule).toBe(null)
    expect(await world.plan()).toMatchObject({ id: 'max', endsAt: world.endsAt, next: null })
    expect((await world.moves('starter')).status).toBe(200)
    expect(await world.plan()).toMatchObject({ id: 'max', endsAt: null, next: { id: 'starter' } })
  })

  test('a refused card leaves a cancellation as it was too', async () => {
    const wants: [DashboardPlanId, DashboardBillingInterval][] = [['max', 'year'], ['pro', 'month']]
    for (const [planId, interval] of wants) {
      const world = await worldOf(kind, planId === 'max' ? 'max' : 'starter')
      await world.moves('free')
      const { endsAt } = await world.plan()
      world.stripe.declines = true
      expect(world.code(await world.moves(planId, interval))).toEqual([409, 'payment_refused'])
      expect((await world.plan()).endsAt).toBe(endsAt)
      expect(world.invoices()).toEqual([])
    }
  })

  test('replaces a planned plan in one step, so there is never a moment without one', async () => {
    const world = await plannedMax()
    const { id } = world.stripe.schedules[0]!
    const back = world.fails(SCHEDULES, 400)
    expect((await world.moves('pro')).status).toBe(503)
    back()
    expect((await world.plan()).next).toEqual(world.next)
    world.stripe.breaks.push(`POST /v1/subscription_schedules/${id}`)
    expect((await world.moves('pro')).status).toBe(200)
    expect((await world.plan()).next).toMatchObject({ id: 'pro', startsAt: world.next.startsAt })
    expect(world.stripe.schedules).toHaveLength(1)
    await world.jump(world.ends())
    await world.later(HOUR)
    expect((await world.plan()).id).toBe('pro')
    expect(charged(world)).toEqual([max.priceCents, pro.priceCents])
  })

  test('puts a planned plan back when the cancellation after it is not taken', async () => {
    const world = await plannedMax()
    const back = world.fails(new RegExp(`^POST /v1/subscriptions/${world.subscription.id}$`))
    expect((await world.moves('free')).status).toBe(503)
    back()
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'max', endsAt: null, next: world.next })
    await world.jump(world.ends())
    await world.later(HOUR)
    expect((await world.plan()).id).toBe('starter')
    expect(charged(world)).toEqual([max.priceCents, starter.priceCents])
  })

  test.each<[string, number, number]>([
    ['three lost answers', 3, 0],
    ['a failure told after it was done', 0, 1],
    ['a failure that was told twice after it was done', 1, 1],
  ])(
    'a year that was charged stays and is asked for once, after %s',
    async (_name, drops, breaks) => {
      const world = await worldOf(kind, 'pro')
      const month = world.ends()
      await world.moves('starter')
      const path = `POST /v1/subscriptions/${world.subscription.id}`
      world.stripe.calls.length = 0
      world.stripe.breaks.push(...Array(breaks).fill(path))
      world.stripe.drops.push(...Array(drops).fill(path))
      const moved = await world.moves('pro', 'year')
      expect(moved.status).toBe(200)
      const [invoice] = world.invoices()
      expect(moved.body.dueCents).toBe(invoice!.total)
      const asks = world.stripe.calls.filter(({ method, path: at }) => `${method} ${at}` === path)
      expect(new Set(asks.map(({ once }) => once)).size).toBe(1)
      expect(await world.plan()).toMatchObject({ id: 'pro', interval: 'year', next: null })
      await world.jump(month + 1_000)
      await world.later(2 * HOUR)
      expect(await world.plan()).toMatchObject({ id: 'pro', interval: 'year', next: null })
      expect(keysOf(world.subscription)).toEqual(['plan_pro_year', 'extra_emails_pro'])
      expect(charged(world)).toEqual([pro.priceCents, invoice!.total])
    },
  )

  test('says that it is not certain, and tells the log what was lost, when nothing can be put back', async () => {
    const world = await plannedMax()
    const errors = spyOn(console, 'error').mockImplementation(() => undefined)
    const inner = globalThis.fetch
    globalThis.fetch = Object.assign(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const request = new Request(input, init)
        const answer = await inner(request)
        if (new URL(request.url).pathname.endsWith('/release')) world.stripe.down = true
        return answer
      },
      { preconnect: () => undefined },
    )
    const answer = await world.call('POST', API_PATHS.DASHBOARD_BILLING_CHANGE, { planId: 'free' })
    expect(world.code(answer)).toEqual([503, 'plan_unsure'])
    const facts = errors.mock.calls.find((call) => call.includes('billing_move_lost'))?.at(-1)
    expect(facts).toMatchObject({
      subscriptionId: world.subscription.id,
      to: { planId: 'free' },
      later: { planId: 'starter', interval: 'month' },
      cancels: false,
    })
    world.stripe.down = false
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'max', next: null, endsAt: null })
  })
})

describe.each(Object.keys(STORES))('what the payment service is asked for a move, on the %s store', (kind) => {
  const asked = async (planId: DashboardPlanId = 'pro') => {
    const world = await worldOf(kind, planId)
    const path = `/v1/subscriptions/${world.subscription.id}`
    const asks = (to: string) => world.call('POST', API_PATHS.DASHBOARD_BILLING_CHANGE, { planId: to })
    const lost = (method: string) => world.stripe.drops.push(...Array(3).fill(`${method} ${path}`))
    const waits = async () => {
      world.stripe.declines = true
      await world.jump(world.ends())
      await world.later(HOUR)
      expect(await world.plan()).toMatchObject({ id: 'free', onHold: { id: 'pro' } })
    }
    return { ...world, asks, lost, path, waits }
  }

  test('is the plan and the price of its extra emails in one, before anything was heard of it', async () => {
    const world = await asked()
    expect((await world.asks('max')).status).toBe(200)
    expect(keysOf(world.subscription)).toEqual(['plan_max_month', 'extra_emails_max'])
    expect((await world.plan()).id).toBe('pro')
    await world.deliver()
    expect((await world.plan()).id).toBe('max')
  })

  test('is asked once when the card is refused', async () => {
    const world = await asked()
    world.stripe.declines = true
    world.stripe.calls.length = 0
    expect(world.code(await world.asks('max'))).toEqual([409, 'payment_refused'])
    expect(world.stripe.calls.filter(({ method, path }) => method === 'POST' && path === world.path)).toHaveLength(1)
  })

  test.each<[number, string]>([[400, 'billing_unreachable'], [409, 'plan_unsure'], [500, 'plan_unsure']])(
    'and answered with %i is said to be %s, and can be made afterwards',
    async (status, said) => {
      const world = await asked()
      const errors = spyOn(console, 'error').mockImplementation(() => undefined)
      const back = world.fails(new RegExp(`^POST ${world.path}$`), status)
      expect(world.code(await world.moves('max'))).toEqual([503, said])
      expect(errors.mock.calls.filter((call) => call.includes('billing_move_lost'))).toEqual([])
      expect((await world.plan()).id).toBe('pro')
      back()
      expect((await world.moves('max')).status).toBe(200)
      expect((await world.plan()).id).toBe('max')
    },
  )

  test('is nothing for a plan that is over there, before that was heard here', async () => {
    const world = await asked()
    world.stripe.gives(world.subscription.id, 'canceled')
    for (const answer of [await world.preview('max'), await world.asks('max'), await world.asks('free')]) {
      expect(world.code(answer)).toEqual([409, 'not_subscribed'])
    }
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: null })
  })

  test('is nothing for a subscription whose price is none of ours', async () => {
    const world = await asked()
    for (const { price } of world.subscription.items.data) price.metadata = {}
    expect(world.code(await world.preview('max'))).toEqual([409, 'not_subscribed'])
    expect(world.code(await world.asks('max'))).toEqual([409, 'not_subscribed'])
  })

  test('puts back a planned plan that was let go for a larger one, though that answer never came', async () => {
    const world = await asked()
    await world.moves('starter')
    const [schedule] = world.stripe.schedules
    world.stripe.drops.push(...Array(3).fill(`POST /v1/subscription_schedules/${schedule!.id}/release`))
    expect(world.code(await world.moves('max'))).toEqual([503, 'plan_unsure'])
    expect(schedule!.status).toBe('released')
    expect(await world.plan()).toMatchObject({ id: 'pro', next: { id: 'starter' } })
    expect((await world.moves('max')).status).toBe(200)
    expect(await world.plan()).toMatchObject({ id: 'max', next: null })
  })

  test('to leave a plan on hold is not said to be done when it was turned down, though its end is planned', async () => {
    const world = await asked()
    await world.waits()
    world.stripe.cancels(world.subscription.id)
    await world.deliver()
    const back = world.fails(new RegExp(`^DELETE ${world.path}$`), 500)
    expect(world.code(await world.moves('free'))).toEqual([503, 'plan_unsure'])
    expect(await world.plan()).toMatchObject({ onHold: { id: 'pro' } })
    back()
    expect((await world.moves('free')).status).toBe(200)
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: null })
  })

  test('to leave a plan on hold ends it at once, also when its end was planned there', async () => {
    const world = await asked()
    await world.waits()
    world.stripe.cancels(world.subscription.id)
    await world.deliver()
    expect((await world.moves('free')).body).toMatchObject({ starts: 'now', dueCents: 0, creditCents: 0 })
    expect(world.subscription.status).toBe('canceled')
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: null })
  })

  test('to leave a plan on hold is done although every answer was lost', async () => {
    const world = await asked()
    await world.waits()
    world.lost('DELETE')
    const left = await world.moves('free')
    expect(left.status).toBe(200)
    expect(left.body).toMatchObject({ starts: 'now', dueCents: 0, creditCents: 0 })
    expect(world.subscription.status).toBe('canceled')
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: null })
  })

  test('to plan another one is done although every answer was lost, and costs nothing yet', async () => {
    const world = await asked('max')
    await world.moves('starter')
    const [schedule] = world.stripe.schedules
    world.stripe.drops.push(...Array(3).fill(`POST /v1/subscription_schedules/${schedule!.id}`))
    const moved = await world.moves('pro')
    expect(moved.status).toBe(200)
    expect(moved.body).toMatchObject({ starts: 'renewal', dueCents: 0, creditCents: 0 })
    expect((await world.plan()).next).toMatchObject({ id: 'pro' })
  })

  test('to call a planned plan off twice at once is done once, and nobody is refused', async () => {
    const world = await asked('max')
    await world.moves('starter')
    const answers = await Promise.all([world.asks('max'), world.asks('max')])
    await world.deliver()
    expect(answers.map(({ status }) => status)).toEqual([200, 200])
    expect(await world.plan()).toMatchObject({ id: 'max', next: null, endsAt: null })
  })

  test('to plan another one leaves nothing half planned behind', async () => {
    const world = await asked('max')
    const back = world.fails(/^POST \/v1\/subscription_schedules\/[^/]+$/, 400)
    expect(world.code(await world.moves('starter'))).toEqual([503, 'billing_unreachable'])
    expect(world.stripe.schedules.map(({ status }) => status)).toEqual(['released'])
    expect(world.subscription.schedule).toBe(null)
    back()
    expect((await world.moves('starter')).status).toBe(200)
    expect((await world.plan()).next).toMatchObject({ id: 'starter' })
  })
})

describe.each(Object.keys(STORES))('a planned plan and what else happens to it, on the %s store', (kind) => {
  test('is dropped when the plan is cancelled on the page of the payment service', async () => {
    const world = await worldOf(kind, 'max')
    const ends = world.ends()
    await world.moves('starter')
    world.stripe.cancels(world.subscription.id)
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'max', next: null, endsAt: new Date(ends).toISOString() })
    expect(world.subscription).toMatchObject({ schedule: null, cancel_at: ends / 1000 })
    expect((await world.moves('max')).body.starts).toBe('kept')
    expect(await world.plan()).toMatchObject({ id: 'max', next: null, endsAt: null })
  })

  test('is paid with the card and the tax the plan has now', async () => {
    const world = await stripeWorld(kind, 'automatic')
    const subscription = await world.buys('max')
    const { default_payment_method: card } = subscription
    expect(card).toMatch(/^pm_/)
    await world.moves('starter')
    expect(subscription).toMatchObject({ default_payment_method: card, automatic_tax: { enabled: true } })
    await world.jump(subscription.items.data[0]!.current_period_end * 1000)
    await world.jump(Date.now() + HOUR)
    expect(subscription).toMatchObject({ default_payment_method: card, automatic_tax: { enabled: true } })
    expect(world.stripe.invoices.map(({ status }) => status)).toEqual(['paid', 'paid'])
  })
})
