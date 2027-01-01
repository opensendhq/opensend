import { afterEach, beforeEach, describe, expect, mock, setSystemTime, spyOn, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_FREE_PLAN } from '#api/constants/dashboard-defaults'
import { DASHBOARD_PLAN_MOVE_CLAIM, DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import { DASHBOARD_PAYMENT_ON_ITS_WAY } from '#api/constants/dashboard-refusals'
import { FAKE_STRIPE_BAD_CARD } from '#api/constants/fake-stripe'
import { STRIPE_USAGE_TYPES } from '#api/constants/stripe'
import { sendDueNotices } from '#api/lib/dashboard/notices-due'
import type { DashboardBillingInterval, DashboardPlanId } from '#api/types/types/dashboard-sets'
import { networkBack, STORES, stripeWorld, WORKSPACE } from '#api-test/stripe-world'

const MINUTE = 60_000
const HOUR = 3_600_000
const DAY = 24 * HOUR
const NOW = Date.UTC(2026, 10, 9, 10, 1)
const { starter, pro, max } = DASHBOARD_PLANS

const logs = { error: [] as unknown[][], warn: [] as unknown[][] }

beforeEach(() => {
  logs.error = []
  logs.warn = []
  spyOn(console, 'error').mockImplementation((...told: unknown[]) => void logs.error.push(told))
  spyOn(console, 'warn').mockImplementation((...told: unknown[]) => void logs.warn.push(told))
})

afterEach(() => {
  networkBack()
  mock.restore()
})

const toldOf = (calls: unknown[][], event: string) =>
  calls.filter((call) => call.includes(event)).map((call) => call.at(-1))

const isoOf = (at: number) => new Date(at).toISOString()

const heldBack = (wanted: (call: string) => boolean) => {
  const inner = globalThis.fetch
  const reached = Promise.withResolvers<void>()
  const opened = Promise.withResolvers<void>()
  let used = false
  globalThis.fetch = Object.assign(
    async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = new Request(input, init)
      const text = decodeURIComponent(await request.clone().text())
      if (!used && wanted(`${request.method} ${new URL(request.url).pathname} ${text}`)) {
        used = true
        reached.resolve()
        await opened.promise
      }
      return inner(request)
    },
    { preconnect: () => undefined },
  )
  return { arrived: reached.promise, open: () => opened.resolve() }
}

const freshWorld = async (kind: string, tax: string = 'managed') => {
  setSystemTime(NOW)
  const world = await stripeWorld(kind, tax)
  const { plan } = await world.row()
  await world.store.adjust('workspaces', WORKSPACE, WORKSPACE, {
    at: Date.now(),
    set: { plan: { ...DASHBOARD_FREE_PLAN, renewsAt: plan.renewsAt }, usage: {} },
  })
  return world
}

const worldOf = async (
  kind: string,
  planId: DashboardPlanId,
  interval: DashboardBillingInterval = 'month',
  tax: string = 'managed',
) => {
  const world = await freshWorld(kind, tax)
  const { stripe, store } = world
  const subscription = await world.buys(planId, interval)
  const endOf = (usage: string) =>
    subscription.items.data.find(({ price }) => price.recurring.usage_type === usage)!.current_period_end * 1000
  const planEnds = () => endOf(STRIPE_USAGE_TYPES.LICENSED)
  const monthEnds = () => endOf(STRIPE_USAGE_TYPES.METERED)
  const later = (ms: number) => world.jump(Date.now() + ms)
  const spends = async (extra: number) => {
    const { plan: held, usage } = await world.row()
    const left = held.limits.transactional! - (usage.transactional ?? 0)
    expect(await world.sends(Math.max(0, left) + extra)).toBe(true)
    await later(20 * MINUTE)
  }
  const past = async (at: number) => {
    await world.jump(at)
    await later(HOUR)
  }
  const letters = async (): Promise<[string, string][]> => {
    await sendDueNotices(store, world.ports())
    return world.mails.splice(0).map(({ subject, text }) => [subject, text])
  }
  const code = (answer: { status: number; body: any }) => [answer.status, answer.body.error?.code]
  const keys = () => subscription.items.data.map(({ price }) => price.lookup_key)
  const statuses = () => stripe.invoices.map(({ status }) => status)
  const charged = () => stripe.charges.map(({ amount }) => amount)
  const change = (to: string, by: string = 'month') =>
    world.call('POST', API_PATHS.DASHBOARD_BILLING_CHANGE, { planId: to, interval: by })
  return {
    ...world, change, charged, code, keys, later, letters, monthEnds, past, planEnds, spends,
    statuses, subscription,
  }
}

describe.each(Object.keys(STORES))('a payment that takes a day, on the %s store', (kind) => {
  test('leaves the plan on, and the month counts as paid once it went through', async () => {
    const world = await worldOf(kind, 'pro')
    const ends = world.planEnds()
    world.stripe.processes = true
    await world.past(ends)
    const renewal = world.stripe.invoices.at(-1)!
    expect(renewal).toMatchObject({ status: 'open', attempted: true })
    expect(world.stripe.inProcess(renewal.id)).toBe(true)
    world.stripe.gives(world.subscription.id, 'active')
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'pro', onHold: null, owes: false, paidUntil: isoOf(ends) })
    const asked = await world.preview('max')
    expect(world.code(asked)).toEqual([409, 'plan_overdue'])
    expect(asked.body.error.message).toBe(DASHBOARD_PAYMENT_ON_ITS_WAY.message)
    await world.later(26 * HOUR)
    expect(renewal.status).toBe('paid')
    expect(await world.plan()).toMatchObject({ id: 'pro', onHold: null, paidUntil: isoOf(world.planEnds()) })
    expect((await world.preview('max')).status).toBe(200)
    expect((await world.letters()).map(([subject]) => subject).join()).not.toContain('could not')
  })

  test('puts the plan on hold when it is refused after all', async () => {
    const world = await worldOf(kind, 'pro')
    world.stripe.processes = true
    await world.past(world.planEnds())
    expect((await world.plan()).id).toBe('pro')
    world.stripe.declines = true
    await world.later(26 * HOUR)
    expect(world.subscription.status).toBe('past_due')
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: { id: 'pro' } })
  })

  test('does not keep anybody from cancelling, or from staying after all', async () => {
    const world = await worldOf(kind, 'pro')
    world.stripe.processes = true
    await world.past(world.planEnds())
    expect((await world.moves('free')).body).toMatchObject({ starts: 'renewal', startsAt: isoOf(world.planEnds()) })
    expect(world.subscription).toMatchObject({ status: 'active', cancel_at: world.planEnds() / 1000 })
    expect((await world.moves('pro')).body.starts).toBe('kept')
    expect(world.subscription).toMatchObject({ status: 'active', cancel_at: null })
    await world.later(26 * HOUR)
    expect(await world.plan()).toMatchObject({ id: 'pro', endsAt: null })
    expect(world.charged()).toEqual([pro.priceCents, pro.priceCents])
  })

  test('leaves a larger plan on that was started before the renewal was taken', async () => {
    const world = await worldOf(kind, 'pro')
    world.stripe.processes = true
    await world.jump(world.planEnds())
    await world.later(5 * MINUTE)
    const [, renewal] = world.stripe.invoices
    expect((await world.moves('max', 'year')).body.starts).toBe('now')
    await world.later(HOUR)
    expect(world.subscription.latest_invoice).not.toBe(renewal!.id)
    expect(renewal).toMatchObject({ status: 'open', attempted: true })
    world.stripe.gives(world.subscription.id, 'active')
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'max', interval: 'year', onHold: null })
    world.stripe.declines = true
    await world.later(26 * HOUR)
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: { id: 'max' } })
  })

  test('counts as refused while Stripe does not say how it stands, and the log says so', async () => {
    const world = await worldOf(kind, 'pro')
    world.stripe.processes = true
    await world.jump(world.planEnds())
    await world.later(5 * MINUTE)
    await world.moves('max', 'year')
    await world.later(HOUR)
    const [, renewal] = world.stripe.invoices
    world.stripe.gives(world.subscription.id, 'active')
    const back = world.fails(/invoice_payments/, 403)
    await world.deliver()
    back()
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: { id: 'max' } })
    expect(toldOf(logs.error, 'billing_payment_unread')).toContainEqual(
      expect.objectContaining({ invoiceId: renewal!.id, status: 403 }),
    )
    world.stripe.gives(world.subscription.id, 'active')
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'max', onHold: null })
  })

  test('does not keep anybody from choosing a smaller plan for later', async () => {
    const world = await worldOf(kind, 'pro')
    world.stripe.processes = true
    await world.past(world.planEnds())
    expect(world.code(await world.preview('max'))).toEqual([409, 'plan_overdue'])
    expect((await world.moves('starter')).body.starts).toBe('renewal')
    await world.later(26 * HOUR)
    expect(await world.plan()).toMatchObject({ id: 'pro', onHold: null, next: { id: 'starter' } })
  })

  test('that somebody makes by hand keeps a plan on hold from being ended', async () => {
    const world = await worldOf(kind, 'pro')
    Object.assign(world.stripe, { declines: true, givesUp: true })
    await world.past(world.planEnds())
    const renewal = world.stripe.invoices.at(-1)!
    while (world.stripe.nextAt()! < world.planEnds()) await world.onward()
    await world.jump(world.planEnds() - HOUR)
    Object.assign(world.stripe, { declines: false, givesUp: false })
    world.stripe.tries(renewal.id)
    await world.later(2 * HOUR)
    expect(world.stripe.inProcess(renewal.id)).toBe(true)
    expect(world.subscription.status).toBe('unpaid')
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: { id: 'pro' } })
    await world.later(25 * HOUR)
    expect(renewal.status).toBe('paid')
    expect(world.subscription.status).not.toBe('canceled')
  })

  test('for a plan on hold keeps anybody from ending that plan', async () => {
    const world = await worldOf(kind, 'starter')
    world.stripe.declines = true
    await world.past(world.planEnds())
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: { id: 'starter' } })
    world.stripe.declines = false
    world.stripe.tries(world.stripe.invoices.at(-1)!.id)
    const refused = await world.change('free')
    expect(world.code(refused)).toEqual([409, 'plan_overdue'])
    expect(refused.body.error.message).toBe(DASHBOARD_PAYMENT_ON_ITS_WAY.message)
    await world.later(26 * HOUR)
    expect(world.subscription.status).toBe('active')
    expect(await world.plan()).toMatchObject({ id: 'starter', onHold: null })
  })

  test('for a year leaves the plan on hold until it arrives, whatever Stripe calls the plan meanwhile', async () => {
    const world = await worldOf(kind, 'starter', 'year')
    world.stripe.asks = true
    await world.past(world.planEnds())
    const bill = world.stripe.invoices.at(-1)!
    await world.past(world.monthEnds())
    expect([bill.status, world.subscription.status]).toEqual(['open', 'active'])
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: { id: 'starter' } })
    while ((await world.letters()).length > 0) continue
    Object.assign(world.stripe, { asks: false, processes: true })
    world.stripe.swaps(world.subscription.id, NEW_CARD)
    await world.deliver()
    expect(world.stripe.inProcess(bill.id)).toBe(true)
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: { id: 'starter' } })
    expect(await world.letters()).toEqual([])
    await world.later(26 * HOUR)
    expect(bill.status).toBe('paid')
    expect(await world.plan()).toMatchObject({ id: 'starter', onHold: null, paidUntil: isoOf(world.planEnds()) })
    const told = await world.letters()
    expect(new Set(told.map(([subject]) => subject))).toEqual(new Set(['Acme Mail is back on the Starter plan']))
    for (const [, text] of told) expect(text).toContain('It is paid until 9 November 2028.')
  })

  test.each(['managed', ''])('for the month before has the month after it billed as well, tax "%s"', async (tax) => {
    const world = await worldOf(kind, 'starter', 'month', tax)
    Object.assign(world.stripe, { declines: true, givesUp: true })
    await world.past(world.planEnds())
    const december = world.stripe.invoices.at(-1)!
    const turns = world.planEnds()
    Object.assign(world.stripe, { declines: false, givesUp: false, processes: true })
    await world.jump(turns - 12 * HOUR)
    await world.letters()
    world.stripe.tries(december.id)
    await world.deliver()
    await world.jump(turns + MINUTE)
    const january = world.stripe.invoices.at(-1)!
    expect([december.status, january.status, january.auto_advance]).toEqual(['open', 'draft', false])
    await world.jump(turns + 15 * HOUR)
    expect(december.status).toBe('paid')
    expect((await world.plan()).id).toBe('starter')
    const back = await world.letters()
    expect(new Set(back.map(([subject]) => subject))).toEqual(new Set(['Acme Mail is back on the Starter plan']))
    for (const [, text] of back) {
      expect(text).toContain('The payment for its current period is on its way.')
      expect(text).not.toContain('paid until')
    }
    await world.later(30 * HOUR)
    expect(january.status).toBe('paid')
    expect(world.charged()).toEqual([starter.priceCents, starter.priceCents, starter.priceCents])
    expect(await world.plan()).toMatchObject({ id: 'starter', paidUntil: isoOf(world.planEnds()) })
    const renewed = await world.letters()
    expect(new Set(renewed.map(([subject]) => subject))).toEqual(new Set(['The Starter plan of Acme Mail renewed']))
    for (const [, text] of renewed) expect(text).toContain('It is now paid until 9 February 2027.')
  })

  test('for the last extra emails of a plan that is over is owed only once it is refused', async () => {
    const world = await worldOf(kind, 'pro')
    await world.spends(50_000)
    await world.moves('free')
    world.stripe.processes = true
    const ends = world.planEnds()
    await world.jump(ends)
    await world.later(HOUR)
    const last = world.stripe.invoices.at(-1)!
    expect(world.stripe.inProcess(last.id)).toBe(true)
    world.stripe.tell('customer.subscription.deleted', world.subscription)
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'free', owes: false })
    world.stripe.declines = true
    await world.later(26 * HOUR)
    expect(await world.plan()).toMatchObject({ id: 'free', owes: true })
  })

  test('for a larger plan leaves that plan on', async () => {
    const world = await worldOf(kind, 'pro')
    await world.later(5 * DAY)
    expect((await world.change('max')).status).toBe(200)
    const invoice = world.stripe.invoices.at(-1)!
    Object.assign(invoice, { status: 'open', attempted: true })
    for (const event of world.stripe.told().filter(({ type }) => type.startsWith('customer.subscription'))) {
      expect((await world.post(event)).status).toBe(200)
    }
    expect(await world.plan()).toMatchObject({ id: 'max', onHold: null, owes: false })
    world.stripe.settles(invoice.id)
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'max', onHold: null })
  })

  test('for extra emails owes nothing yet, and owes them once it is refused', async () => {
    const world = await worldOf(kind, 'pro', 'year')
    await world.spends(50_000)
    world.stripe.processes = true
    await world.past(world.monthEnds())
    world.stripe.gives(world.subscription.id, 'active')
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'pro', owes: false, stopsAtLimit: false })
    world.stripe.declines = true
    await world.later(26 * HOUR)
    expect(await world.plan()).toMatchObject({ id: 'pro', owes: true, stopsAtLimit: true })
    world.stripe.gives(world.subscription.id, 'active')
    await world.deliver()
    expect((await world.plan()).owes).toBe(true)
  })

  const SLOWLY: Record<string, (world: Awaited<ReturnType<typeof worldOf>>, invoiceId: string) => void> = {
    'by hand': (world, invoiceId) => {
      world.stripe.tries(invoiceId)
      world.stripe.tell('customer.subscription.updated', world.subscription)
    },
    'with a card for the plan alone': (world) => world.stripe.swaps(world.subscription.id, 'pm_slow'),
    'with another usual card': (world) => {
      world.stripe.cards(world.subscription.customer, 'pm_slow')
      world.stripe.tell('customer.subscription.updated', world.subscription)
    },
  }

  describe.each(['managed', ''])('where the tax is "%s"', (tax) => {
    test.each(Object.keys(SLOWLY))('for extra emails that were refused is settled only once it arrives, %s', async (way) => {
      const world = await worldOf(kind, 'pro', 'year', tax)
      await world.spends(50_000)
      world.stripe.declines = true
      await world.past(world.monthEnds())
      const bill = world.stripe.invoices.at(-1)!
      expect(await world.plan()).toMatchObject({ id: 'pro', owes: true })
      await world.letters()
      Object.assign(world.stripe, { declines: false, processes: true })
      SLOWLY[way]!(world, bill.id)
      await world.deliver()
      expect(world.stripe.inProcess(bill.id)).toBe(true)
      expect(await world.plan()).toMatchObject({ id: 'pro', owes: true, stopsAtLimit: true })
      expect(await world.letters()).toEqual([])
      await world.later(26 * HOUR)
      expect(bill.status).toBe('paid')
      expect(await world.plan()).toMatchObject({ id: 'pro', owes: false, stopsAtLimit: false })
      const subjects = (await world.letters()).map(([subject]) => subject)
      expect([...new Set(subjects)]).toEqual(['The extra emails of Acme Mail are settled'])
    })
  })
})

describe.each(Object.keys(STORES))('a payment that is tried once, on the %s store', (kind) => {
  const refusedOnce = async (planId: DashboardPlanId, interval: DashboardBillingInterval = 'month') => {
    const world = await worldOf(kind, planId, interval)
    while (world.stripe.nextAt()! < world.planEnds()) await world.onward()
    Object.assign(world.stripe, { declines: true, givesUp: true })
    await world.past(world.planEnds())
    expect(world.subscription.status).toBe('unpaid')
    return world
  }

  test.each<DashboardBillingInterval>(['month', 'year'])(
    'holds a plan by the %s and does not end it, so it can still be paid',
    async (interval) => {
      const world = await refusedOnce('pro', interval)
      const members = async () => (await world.call('GET', API_PATHS.DASHBOARD_MEMBERS)).body.data.length
      const team = await members()
      expect(await world.plan()).toMatchObject({ id: 'free', onHold: { id: 'pro' } })
      expect(await members()).toBe(team)
      await world.later(5 * DAY)
      expect(await world.plan()).toMatchObject({ id: 'free', onHold: { id: 'pro' } })
      Object.assign(world.stripe, { declines: false, givesUp: false })
      world.stripe.settles(world.stripe.invoices.at(-1)!.id)
      await world.deliver()
      expect(world.subscription.status).toBe('active')
      expect(await world.plan()).toMatchObject({ id: 'pro', interval, onHold: null })
    },
  )

  test.each<DashboardBillingInterval>(['month', 'year'])(
    'ends a plan by the %s with the next invoice when nobody paid by then, and that one is not collected',
    async (interval) => {
      const world = await refusedOnce('pro', interval)
      const { name } = await world.row()
      await world.letters()
      const before = world.charged().length
      await world.jump(world.monthEnds())
      expect(world.subscription.status).toBe('canceled')
      expect(await world.plan()).toMatchObject({ id: 'free', onHold: null, owes: false })
      expect((await world.letters()).map(([subject]) => subject)).toContain(`The Pro plan of ${name} has ended`)
      Object.assign(world.stripe, { declines: false, givesUp: false })
      await world.later(2 * DAY)
      expect(world.charged()).toHaveLength(before)
      expect(world.statuses()).not.toContain('open')
      expect((await world.checkout('starter')).status).toBe(200)
    },
  )

  test('for extra emails never ends a year that is paid for, and the next ones are collected as before', async () => {
    const world = await worldOf(kind, 'max', 'year')
    await world.spends(50_000)
    Object.assign(world.stripe, { declines: true, givesUp: true })
    await world.past(world.monthEnds())
    const [, owed] = world.stripe.invoices
    expect(world.subscription.status).toBe('unpaid')
    expect(await world.plan()).toMatchObject({ id: 'max', onHold: null, owes: true })
    Object.assign(world.stripe, { declines: false, givesUp: false })
    await world.jump(world.monthEnds())
    expect(world.stripe.invoices.at(-1)).toMatchObject({ status: 'draft', auto_advance: true })
    world.stripe.settles(owed!.id)
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'max', onHold: null, owes: false })
    await world.later(HOUR)
    expect(world.statuses()).toEqual(['paid', 'paid', 'paid'])
    expect(world.subscription.status).toBe('active')
    expect(world.charged()).toEqual([max.yearlyPriceCents, max.extraEmailCents! * 50])
  })

  test('for extra emails does not make the year after free', async () => {
    const world = await worldOf(kind, 'max', 'year')
    await world.spends(50_000)
    Object.assign(world.stripe, { declines: true, givesUp: true })
    await world.past(world.monthEnds())
    const [, owed] = world.stripe.invoices
    const renews = world.planEnds()
    while (world.stripe.nextAt()! < renews) await world.onward()
    expect(await world.plan()).toMatchObject({ id: 'max', onHold: null, owes: true })
    world.stripe.gives(world.subscription.id, 'unpaid')
    await world.past(renews)
    expect(world.stripe.invoices.at(-1)).toMatchObject({ status: 'open', attempted: true })
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: { id: 'max' } })
    await world.jump(world.monthEnds())
    expect(world.subscription.status).toBe('canceled')
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: null, owes: true })
    expect(owed!.status).toBe('open')
    expect(world.charged()).toEqual([max.yearlyPriceCents])
  })

  test('for extra emails takes the year after as soon as a card works again', async () => {
    const world = await worldOf(kind, 'max', 'year')
    await world.spends(50_000)
    Object.assign(world.stripe, { declines: true, givesUp: true })
    await world.past(world.monthEnds())
    const renews = world.planEnds()
    while (world.stripe.nextAt()! < renews) await world.onward()
    world.stripe.gives(world.subscription.id, 'unpaid')
    Object.assign(world.stripe, { declines: false, givesUp: false })
    await world.past(renews)
    expect(world.charged()).toEqual([max.yearlyPriceCents, max.yearlyPriceCents])
    expect(world.subscription.status).toBe('active')
    expect(await world.plan()).toMatchObject({ id: 'max', onHold: null, owes: true, paidUntil: isoOf(world.planEnds()) })
  })
})

describe.each(Object.keys(STORES))('extra emails of a month nobody paid for, on the %s store', (kind) => {
  test('are not billed once the plan is over, and the log says which invoice was left', async () => {
    const world = await worldOf(kind, 'pro')
    await world.jump(world.planEnds())
    await world.spends(20_000)
    Object.assign(world.stripe, { declines: true, givesUp: true })
    await world.later(HOUR)
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: { id: 'pro' } })
    await world.jump(world.planEnds())
    const left = world.stripe.invoices.find(({ status }) => status === 'draft')!
    expect(world.subscription.status).toBe('canceled')
    expect(toldOf(logs.warn, 'billing_draft_left')).toContainEqual(
      expect.objectContaining({ invoiceId: left.id }),
    )
    Object.assign(world.stripe, { declines: false, givesUp: false })
    await world.later(3 * DAY)
    expect(left).toMatchObject({ status: 'draft', auto_advance: false })
    expect(world.charged()).toEqual([pro.priceCents])
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: null, owes: false })
    expect((await world.checkout('starter')).status).toBe(200)
  })
})

type Late = Awaited<ReturnType<typeof worldOf>>

const NEW_CARD = 'pm_new'

const NEW_CARDS: Record<string, (world: Late) => void> = {
  'for the plan': ({ stripe, subscription }) => stripe.swaps(subscription.id, NEW_CARD),
  'as the usual one': ({ stripe, subscription }) => stripe.cards(subscription.customer, NEW_CARD),
  'for the plan and as the usual one': ({ stripe, subscription }) => {
    stripe.swaps(subscription.id, NEW_CARD)
    stripe.cards(subscription.customer, NEW_CARD)
  },
  'as the usual one, in place of the one of the plan': ({ stripe, subscription }) => {
    stripe.cards(subscription.customer, NEW_CARD)
    stripe.swaps(subscription.id, null)
  },
}

const ORDERS: Record<string, (events: object[]) => object[]> = {
  'in order': (events) => events,
  'the last first': (events) => events.toReversed(),
}

describe.each(Object.keys(STORES))('a new card for a plan on hold, on the %s store', (kind) => {
  const heldPlan = async (tax: string, once: boolean) => {
    const world = await worldOf(kind, 'starter', 'month', tax)
    world.subscription.default_payment_method = FAKE_STRIPE_BAD_CARD
    world.stripe.givesUp = once
    await world.past(world.planEnds())
    expect(world.subscription.status).toBe(once ? 'unpaid' : 'past_due')
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: { id: 'starter' } })
    return { ...world, bill: world.stripe.invoices.at(-1)! }
  }
  const team = async (world: Late) =>
    (await world.call('GET', API_PATHS.DASHBOARD_MEMBERS)).body.data.length as number
  const quietly = async (world: Late) => {
    await world.letters()
    await world.letters()
  }

  describe.each(['managed', ''])('with tax %p', (tax) => {
    describe.each(Object.keys(ORDERS))('told %s', (order) => {
      test.each(Object.keys(NEW_CARDS))('%s pays it on every day the letters ask for it', async (way) => {
        for (const once of [true, false]) {
          for (const days of [2, 8, 13, 20, 27]) {
            const world = await heldPlan(tax, once)
            const members = await team(world)
            await world.later(days * DAY)
            await quietly(world)
            NEW_CARDS[way]!(world)
            await world.deliver(ORDERS[order])
            expect([once, days, world.bill.status, world.subscription.status]).toEqual([once, days, 'paid', 'active'])
            expect(world.charged()).toEqual([starter.priceCents, starter.priceCents])
            expect(await world.plan()).toMatchObject({ id: 'starter', onHold: null, owes: false })
            expect(await team(world)).toBe(members)
            const { name } = await world.row()
            const told = (await world.letters()).map(([subject]) => subject)
            expect(new Set(told)).toEqual(new Set([`${name} is back on the Starter plan`]))
          }
        }
      })

      test.each(Object.keys(NEW_CARDS))('%s in the moment the plan ends either keeps it or costs nothing', async (way) => {
        for (const first of ['the card', 'the last try']) {
          const world = await heldPlan(tax, false)
          await world.later(14 * DAY)
          await quietly(world)
          const tries = () => world.stripe.again(world.bill.id)
          world.stripe.givesUp = true
          if (first === 'the last try') tries()
          NEW_CARDS[way]!(world)
          await world.deliver(ORDERS[order])
          const isKept = world.subscription.status === 'active'
          expect([first, world.bill.status, world.charged().length]).toEqual([first, isKept ? 'paid' : 'void', isKept ? 2 : 1])
          expect(await world.plan()).toMatchObject(isKept ? { id: 'starter', onHold: null } : { id: 'free', onHold: null })
          if (first === 'the card') expect(isKept).toBe(true)
        }
      })
    })

    test('is tried once, and again only when it is another one', async () => {
      const world = await heldPlan(tax, false)
      const tries = () => world.stripe.calls.filter(({ path }) => path === `/v1/invoices/${world.bill.id}/pay`).length
      world.stripe.declines = true
      for (const [place, way] of Object.keys(NEW_CARDS).slice(0, 3).entries()) {
        world.stripe.cards(world.subscription.customer, `pm_before_${place}`)
        world.stripe.swaps(world.subscription.id, `pm_before_${place}`)
        world.stripe.told()
        world.stripe.calls.length = 0
        NEW_CARDS[way]!(world)
        await world.deliver()
        expect([way, tries()]).toEqual([way, 1])
        expect(world.bill.status).toBe('open')
      }
    })

    test('is not tried beside a payment that is still on its way', async () => {
      const world = await heldPlan(tax, false)
      for (const way of Object.keys(NEW_CARDS)) {
        world.stripe.cards(world.subscription.customer, 'pm_before')
        world.stripe.swaps(world.subscription.id, 'pm_before')
        world.stripe.told()
        world.stripe.tries(world.bill.id)
        world.stripe.calls.length = 0
        NEW_CARDS[way]!(world)
        await world.deliver()
        expect(world.stripe.calls.filter(({ path }) => path.endsWith('/pay'))).toEqual([])
        expect(world.bill.status).toBe('open')
      }
    })
  })

  test('a try that fails on the page of the invoice leaves the plan on hold, for as long as it can be paid', async () => {
    const world = await heldPlan('managed', true)
    for (const days of [8, 6, 7, 6]) {
      await world.later(days * DAY)
      world.stripe.tell('invoice.payment_failed', world.bill)
      await world.deliver()
      expect(world.subscription.status).toBe('unpaid')
      expect(world.bill.status).toBe('open')
      expect(await world.plan()).toMatchObject({ id: 'free', onHold: { id: 'starter' } })
    }
    world.stripe.settles(world.bill.id)
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'starter', onHold: null })
  })

  test('a plan that is over is not charged for, and money that came for it after all is named in the log', async () => {
    const world = await heldPlan('managed', true)
    world.stripe.gives(world.subscription.id, 'canceled')
    const ended = world.stripe.told()
    await world.later(MINUTE)
    NEW_CARDS['as the usual one']!(world)
    await world.deliver()
    expect(world.charged()).toEqual([starter.priceCents])
    world.stripe.settles(world.bill.id)
    await world.deliver()
    for (const event of ended) expect((await world.post(event)).status).toBe(200)
    expect(toldOf(logs.error, 'billing_paid_after_end')).toEqual([
      {
        customerId: world.subscription.customer,
        subscriptionId: world.subscription.id,
        invoiceId: world.bill.id,
        cents: starter.priceCents,
      },
    ])
    expect((await world.plan()).id).toBe('free')
  })

  test('a payment that arrives in the second we end the plan is named in the log as well', async () => {
    const world = await heldPlan('managed', true)
    await world.jump(world.planEnds() - MINUTE)
    setSystemTime(world.planEnds())
    world.stripe.turns()
    const inner = globalThis.fetch
    globalThis.fetch = Object.assign(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const request = new Request(input, init)
        if (request.method === 'DELETE') {
          world.stripe.settles(world.bill.id)
          setSystemTime(Date.now() + 2_000)
        }
        return inner(request)
      },
      { preconnect: () => undefined },
    )
    await world.deliver()
    globalThis.fetch = inner
    expect([world.bill.status, world.subscription.status]).toEqual(['paid', 'canceled'])
    expect(world.bill.status_transitions.paid_at!).toBeLessThan(world.subscription.ended_at!)
    expect(toldOf(logs.error, 'billing_paid_after_end')).toContainEqual({
      customerId: world.subscription.customer,
      subscriptionId: world.subscription.id,
      invoiceId: world.bill.id,
      cents: starter.priceCents,
    })
    expect((await world.plan()).id).toBe('free')
  })

  test('the last extra emails of an old plan are tried on the card of the plan that took its place', async () => {
    const world = await worldOf(kind, 'pro')
    await world.spends(50_000)
    world.subscription.default_payment_method = FAKE_STRIPE_BAD_CARD
    expect((await world.change('free')).status).toBe(200)
    await world.past(world.planEnds())
    await world.later(2 * HOUR)
    const owed = world.stripe.invoices.at(-1)!
    expect([owed.status, owed.amount_due]).toEqual(['open', pro.extraEmailCents! * 50])
    expect((await world.plan()).owes).toBe(true)
    const begun = { id: 'sub_again', status: 'active', created: Math.floor(Date.now() / 1000), latest_invoice: null }
    const again = { ...structuredClone(world.subscription), ...begun, ended_at: null, cancel_at: null, canceled_at: null }
    world.stripe.subscriptions.push(again)
    world.stripe.swaps(again.id, NEW_CARD)
    await world.deliver()
    expect(owed.status).toBe('paid')
    expect(await world.plan()).toMatchObject({ id: 'pro', owes: false })
  })
})

describe.each(Object.keys(STORES))('an invoice that was written off, on the %s store', (kind) => {
  test('counts as one nobody paid: the plan is on hold, and ends when the next one is due', async () => {
    const world = await worldOf(kind, 'pro')
    Object.assign(world.stripe, { declines: true, givesUp: true })
    await world.past(world.planEnds())
    const renewal = world.stripe.invoices.at(-1)!
    world.stripe.writesOff(renewal.id)
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: { id: 'pro' } })
    world.stripe.gives(world.subscription.id, 'unpaid')
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: { id: 'pro' } })
    await world.jump(world.monthEnds())
    expect(world.subscription.status).toBe('canceled')
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: null })
  })

  test('for extra emails stops extra emails until the next one is paid, and never the plan', async () => {
    const world = await worldOf(kind, 'pro', 'year')
    await world.spends(50_000)
    Object.assign(world.stripe, { declines: true, givesUp: true })
    await world.past(world.monthEnds())
    const [, extra] = world.stripe.invoices
    world.stripe.writesOff(extra!.id)
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'pro', onHold: null, owes: true })
    Object.assign(world.stripe, { declines: false, givesUp: false })
    await world.past(world.monthEnds())
    expect(world.subscription.status).toBe('active')
    expect(await world.plan()).toMatchObject({ id: 'pro', onHold: null, owes: false })
  })

  test('long ago does not end a plan that went on since', async () => {
    const world = await worldOf(kind, 'pro')
    Object.assign(world.stripe, { declines: true })
    await world.past(world.planEnds())
    world.stripe.writesOff(world.stripe.invoices.at(-1)!.id)
    Object.assign(world.stripe, { declines: false })
    await world.past(world.planEnds())
    expect(await world.plan()).toMatchObject({ id: 'pro', onHold: null })
    Object.assign(world.stripe, { declines: true, givesUp: true })
    await world.past(world.planEnds())
    expect(world.statuses()).toEqual(['paid', 'uncollectible', 'paid', 'open'])
    expect(world.subscription.status).toBe('unpaid')
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: { id: 'pro' } })
  })
})

describe.each(Object.keys(STORES))('a paid year, on the %s store', (kind) => {
  test('is not cut to a month when it is cancelled the way that cuts it', async () => {
    const world = await worldOf(kind, 'pro', 'year')
    const ends = world.planEnds()
    const { name } = await world.row()
    world.stripe.cuts(world.subscription.id)
    expect(world.subscription).toMatchObject({ cancel_at: world.monthEnds() / 1000, cancel_at_period_end: true })
    expect(world.stripe.pending).toHaveLength(1)
    await world.deliver()
    expect(world.subscription).toMatchObject({ cancel_at: ends / 1000, cancel_at_period_end: false })
    expect(world.stripe.pending).toEqual([])
    expect(await world.plan()).toMatchObject({ id: 'pro', endsAt: isoOf(ends), paidUntil: isoOf(ends) })
    const told = (await world.letters()).filter(([, text]) => text.includes('was cancelled'))
    expect(told.length).toBeGreaterThan(0)
    for (const [, text] of told) {
      expect(text).toContain(`The Pro plan of ${name} was cancelled. It runs until 9 November 2027`)
    }
    await world.spends(10_000)
    await world.past(world.monthEnds())
    expect(await world.plan()).toMatchObject({ id: 'pro', endsAt: isoOf(ends) })
    while (world.stripe.nextAt()! < ends) await world.onward()
    await world.jump(ends)
    expect(world.subscription.status).toBe('canceled')
    expect(world.charged()).toEqual([pro.yearlyPriceCents, pro.extraEmailCents! * 10])
    expect(world.stripe.customers[0]!.balance).toBe(0)
  })

  test('that Stripe will not give back is told to the log, and the plan says the day it ends', async () => {
    const world = await worldOf(kind, 'pro', 'year')
    world.stripe.cuts(world.subscription.id)
    const month = world.monthEnds()
    const back = world.fails(/^POST \/v1\/subscriptions\//, 400)
    await world.deliver()
    back()
    expect(await world.plan()).toMatchObject({ id: 'pro', endsAt: isoOf(month) })
    expect(toldOf(logs.error, 'billing_year_cut')[0]).toMatchObject({ subscriptionId: world.subscription.id, status: 400 })
  })

  test.each([503, 429, 401])('is asked for again while Stripe does not answer (%p), also with a smaller plan after it', async (status) => {
    for (const steps of [/^POST \/v1\/subscriptions\//, /^POST \/v1\/subscription_schedules\/[^/]+\/release$/]) {
      const world = await worldOf(kind, 'pro', 'year')
      const ends = world.planEnds()
      if (steps.source.includes('release')) await world.moves('starter')
      world.stripe.cuts(world.subscription.id)
      const event = world.stripe.told().at(-1)!
      const back = world.fails(steps, status)
      expect((await world.post(event)).status).toBe(503)
      expect(await world.plan()).toMatchObject({ endsAt: null })
      back()
      expect((await world.post(event)).status).toBe(200)
      expect(await world.plan()).toMatchObject({ endsAt: isoOf(ends) })
      expect(toldOf(logs.error, 'billing_year_cut')).toEqual([])
    }
  })

  test('is whole again too when somebody stays before we heard of it', async () => {
    const world = await worldOf(kind, 'pro', 'year')
    world.stripe.cuts(world.subscription.id)
    world.stripe.keeps(world.subscription.id)
    expect(world.stripe.pending).toHaveLength(1)
    await world.deliver()
    expect(world.stripe.pending).toEqual([])
    expect(world.subscription).toMatchObject({ cancel_at: null, cancel_at_period_end: false })
    await world.past(world.monthEnds())
    expect(world.charged()).toEqual([pro.yearlyPriceCents])
    expect(world.stripe.customers[0]!.balance).toBe(0)
  })

  test('is not cut either while a smaller plan is planned for after it', async () => {
    const world = await worldOf(kind, 'pro', 'year')
    const ends = world.planEnds()
    await world.moves('starter')
    world.stripe.cuts(world.subscription.id)
    await world.deliver()
    expect(world.subscription).toMatchObject({ schedule: null, cancel_at: ends / 1000, cancel_at_period_end: false })
    expect(world.stripe.pending).toEqual([])
    expect(await world.plan()).toMatchObject({ id: 'pro', next: null, endsAt: isoOf(ends) })
  })

  test('keeps a credit that somebody gave by hand', async () => {
    const world = await worldOf(kind, 'pro', 'year')
    world.stripe.cuts(world.subscription.id)
    const [cut] = world.stripe.pending
    const given = { ...cut!, id: 'ii_given', proration: false }
    const other = { ...cut!, id: 'ii_other', parent: { subscription_details: { subscription: 'sub_other', metadata: {} } } }
    world.stripe.pending.push(given, other)
    await world.deliver()
    expect(world.stripe.pending.map(({ id }) => id)).toEqual(['ii_given', 'ii_other'])
  })

  test('and a month that is cancelled that way ends with the month', async () => {
    const world = await worldOf(kind, 'pro')
    const ends = world.planEnds()
    world.stripe.cuts(world.subscription.id)
    await world.deliver()
    expect(world.subscription).toMatchObject({ cancel_at: ends / 1000, cancel_at_period_end: true })
    expect(await world.plan()).toMatchObject({ id: 'pro', endsAt: isoOf(ends) })
  })
})

describe.each(Object.keys(STORES))('two changes at once, one of them made at the payment service, on the %s store', (kind) => {
  const elsewhere = async (world: Awaited<ReturnType<typeof worldOf>>, planId: string, interval?: string) => {
    await world.store.remove('idempotency', WORKSPACE, DASHBOARD_PLAN_MOVE_CLAIM)
    return world.change(planId, interval)
  }

  test('a cancellation that read the plan before a larger one started ends the larger one, when it is over', async () => {
    const world = await worldOf(kind, 'starter')
    await world.jump(world.planEnds() - 3 * DAY)
    const gate = heldBack((call) => call.startsWith('POST /v1/subscriptions/') && call.includes('cancel_at='))
    const cancelling = world.change('free')
    await gate.arrived
    expect((await elsewhere(world, 'max', 'year')).body.starts).toBe('now')
    const ends = world.planEnds()
    gate.open()
    expect((await cancelling).status).toBe(200)
    await world.deliver()
    expect(ends - Date.now()).toBeGreaterThan(360 * DAY)
    expect(await world.plan()).toMatchObject({ id: 'max', interval: 'year', endsAt: isoOf(ends) })
  })

  test('a larger plan that read the plan before a cancellation goes on', async () => {
    const world = await worldOf(kind, 'starter')
    await world.later(5 * DAY)
    const gate = heldBack((call) => call.startsWith('POST /v1/subscriptions/') && call.includes('items[0]'))
    const moving = world.change('max')
    await gate.arrived
    expect((await elsewhere(world, 'free')).body.starts).toBe('renewal')
    expect(world.subscription.cancel_at).not.toBeNull()
    gate.open()
    expect((await moving).body.starts).toBe('now')
    await world.deliver()
    expect(world.subscription.cancel_at).toBeNull()
    expect(await world.plan()).toMatchObject({ id: 'max', endsAt: null })
  })

  test('a smaller plan chosen while a larger one is made is not planned in the middle of what was paid', async () => {
    const world = await worldOf(kind, 'pro')
    await world.jump(world.planEnds() - 3 * DAY)
    const gate = heldBack((call) => call.startsWith('POST /v1/subscription_schedules '))
    const smaller = world.change('starter')
    await gate.arrived
    expect((await elsewhere(world, 'max', 'year')).body.starts).toBe('now')
    gate.open()
    expect(world.code(await smaller)).toEqual([503, 'plan_unsure'])
    await world.deliver()
    expect(world.subscription.schedule).toBeNull()
    expect(await world.plan()).toMatchObject({ id: 'max', interval: 'year', next: null, endsAt: null })
    await world.later(4 * DAY)
    expect(await world.plan()).toMatchObject({ id: 'max', interval: 'year' })
    expect(world.stripe.customers[0]!.balance).toBe(0)
  })
})

describe.each(Object.keys(STORES))('the price of extra emails beside a plan, on the %s store', (kind) => {
  const bought = async () => {
    const world = await freshWorld(kind)
    const subscription = world.stripe.pays((await world.checkout('pro', 'year')).body.url)
    const wanted = new Set(world.stripe.hooks.flatMap(({ enabled_events }) => enabled_events as string[]))
    const events = world.stripe.told().filter(({ type }) => wanted.has(type))
    const change = (planId: string, interval: string = 'month') =>
      world.call('POST', API_PATHS.DASHBOARD_BILLING_CHANGE, { planId, interval })
    const keys = () => subscription.items.data.map(({ price }) => price.lookup_key)
    const post = async (event: object) => expect((await world.post(event)).status).toBe(200)
    return { ...world, change, events, keys, post, subscription }
  }

  test('is that of the plan alone when a larger plan starts while the first one is being added', async () => {
    const world = await bought()
    const [first, ...rest] = world.events
    const gate = heldBack((call) => call.startsWith('POST /v1/subscription_items '))
    const handled = world.post(first!)
    await gate.arrived
    expect((await world.change('max')).body.starts).toBe('now')
    gate.open()
    await handled
    for (const event of rest) await world.post(event)
    await world.deliver()
    expect(world.keys().toSorted()).toEqual(['extra_emails_max', 'plan_max_month'])
    expect(await world.sends(max.limits.transactional! + 100_000)).toBe(true)
    await world.jump(Date.now() + 20 * MINUTE)
    await world.jump(world.subscription.items.data[0]!.current_period_end * 1000)
    await world.jump(Date.now() + HOUR)
    const lines = world.stripe.invoices.at(-1)!.lines.data
    expect(lines.reduce((sum, { amount }) => sum + amount, 0)).toBe(max.priceCents + max.extraEmailCents! * 100)
  })

  test('is added although a smaller plan is planned meanwhile, which stays planned', async () => {
    const world = await bought()
    const [first, ...rest] = world.events
    const gate = heldBack((call) => call.startsWith('POST /v1/subscription_items '))
    const handled = world.post(first!)
    await gate.arrived
    expect((await world.change('starter')).body.starts).toBe('renewal')
    gate.open()
    await handled
    for (const event of rest) await world.post(event)
    await world.deliver()
    expect(world.keys()).toEqual(['plan_pro_year', 'extra_emails_pro'])
    expect(await world.plan()).toMatchObject({ id: 'pro', next: { id: 'starter' } })
    expect(world.stripe.schedules[0]!.phases).toHaveLength(2)
  })

  test('is not mistaken for a count somebody sells beside the plan', async () => {
    const world = await bought()
    for (const event of world.events) await world.post(event)
    await world.deliver()
    const [, extra] = world.subscription.items.data
    const price = { ...extra!.price, id: 'price_calls', product: 'calls', lookup_key: 'calls', metadata: {} }
    world.subscription.items.data.push({ ...extra!, id: 'si_calls', price })
    world.stripe.gives(world.subscription.id, 'active')
    await world.deliver()
    expect(world.keys()).toEqual(['plan_pro_year', 'extra_emails_pro', 'calls'])
    expect((await world.change('max', 'year')).body.starts).toBe('now')
    await world.deliver()
    expect(world.keys()).toEqual(['plan_max_year', 'extra_emails_max', 'calls'])
  })
})

describe.each(Object.keys(STORES))('the price of a larger plan, on the %s store', (kind) => {
  test('is the same when the plan of today was to end', async () => {
    const world = await worldOf(kind, 'starter')
    await world.later(5 * DAY)
    const shown = (await world.preview('max', 'year')).body
    expect(shown.dueCents).toBeGreaterThan(max.yearlyPriceCents - starter.priceCents)
    await world.moves('free')
    expect((await world.preview('max', 'year')).body).toMatchObject({ dueCents: shown.dueCents, starts: 'now' })
    const moved = await world.moves('max', 'year', shown.dueCents)
    expect(moved.body).toMatchObject({ dueCents: shown.dueCents })
    expect(world.charged().at(-1)).toBe(shown.dueCents)
    expect(await world.plan()).toMatchObject({ id: 'max', interval: 'year', endsAt: null })
  })
})
