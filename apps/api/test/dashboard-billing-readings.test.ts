import { afterEach, describe, expect, mock, spyOn, test } from 'bun:test'
import { DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import { DASHBOARD_PLAN_STARTS } from '#api/constants/dashboard-sets'
import { changeBilling } from '#api/lib/dashboard/billing'
import { extraPast, extraRateOf } from '#api/lib/dashboard/extra-emails'
import { demoSeed } from '#api/lib/dashboard/seed'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { isReplayed, isTurnedDown, stripeSettingsOf } from '#api/lib/dashboard/stripe-client'
import { collectedAfterAll, debtsLeft } from '#api/lib/dashboard/stripe-customer'
import { cardToldOf } from '#api/lib/dashboard/stripe-invoice'
import {
  stripeCancelsAt,
  stripeChoiceOf,
  stripeInvoiceLabel,
  stripeItemsOf,
} from '#api/lib/dashboard/stripe-read'
import { scheduleSettings } from '#api/lib/dashboard/stripe-steps'
import {
  cardChangedOf,
  stripeActive,
  stripeChangeOf,
  stripeEnded,
  stripeOwes,
  stripePlanUnpaid,
} from '#api/lib/dashboard/stripe-subscription'
import {
  laterPhases,
  moveNowParams,
  planStartOf,
} from '#api/lib/dashboard/stripe-switch'
import type { DashboardBillingChange } from '#api/types/interfaces/dashboard'
import type { StripeHeld, StripePlanChoice } from '#api/types/interfaces/stripe'
import type { DashboardBillingInterval } from '#api/types/types/dashboard-sets'
import type { StripeInvoice, StripeSchedule, StripeSubscription } from '#api/types/types/stripe'

const DAY = 86_400
const YEAR = 365 * DAY
const START = 1_793_000_000
const END = START + 30 * DAY
const { pro, max } = DASHBOARD_PLANS

afterEach(() => {
  mock.restore()
})

const planItem = (planId: string, interval: string = 'month') => ({
  id: 'si_plan',
  current_period_start: START,
  current_period_end: END,
  price: { id: `price_${planId}`, metadata: { planId }, recurring: { interval, usage_type: 'licensed' } },
})

const extraItem = (planId: string) => ({
  id: 'si_extra',
  current_period_start: START,
  current_period_end: END,
  price: {
    id: `price_extra_${planId}`,
    product: 'extra_emails',
    metadata: { planId },
    recurring: { interval: 'month', usage_type: 'metered' },
  },
})

const subscriptionOf = (extra: object = {}): StripeSubscription =>
  ({
    id: 'sub_1',
    customer: 'cus_1',
    status: 'active',
    metadata: { workspaceId: 'ws_1', planId: 'pro', interval: 'month' },
    items: { data: [planItem('pro'), extraItem('pro')] },
    schedule: null,
    latest_invoice: null,
    cancel_at: null,
    cancel_at_period_end: false,
    ...extra,
  }) as never

const line = (product: string, amount: number, start: number = 0) => ({
  amount,
  pricing: { price_details: { product } },
  period: { start, end: start + YEAR },
})

const PLAN = line('plan_pro', pro.priceCents)
const NO_EXTRA = line('extra_emails', 0)
const EXTRA = line('extra_emails', 600)

const HOUR_AGO = Math.floor(Date.now() / 1_000) - 3_600

const bill = (lines: object[], extra: object = {}): StripeInvoice =>
  ({
    id: 'in_1',
    status: 'open',
    created: HOUR_AGO,
    attempted: true,
    billing_reason: 'subscription_cycle',
    lines: { data: lines },
    ...extra,
  }) as never

const heldOf = (
  status: string,
  open: StripeInvoice[],
  older: StripeInvoice[] = [],
  paying: string[] = [],
  newest: string | null = null,
): StripeHeld => ({
  subscription: subscriptionOf({ status, latest_invoice: newest }),
  open,
  older,
  paying,
  confirming: [],
})

describe('what a subscription and its open bills say of a plan', () => {
  const untried = { attempted: false }
  const old = { created: HOUR_AGO - 8 * DAY }
  const cases: [string, StripeHeld, string[]][] = [
    ['paid for', heldOf('active', []), ['active']],
    ['in a trial somebody gave it', heldOf('trialing', []), ['active']],
    ['whose renewal is out and not tried yet', heldOf('active', [bill([PLAN, NO_EXTRA], untried)]), ['active']],
    ['whose renewal was refused', heldOf('past_due', [bill([PLAN, NO_EXTRA])]), ['unpaid']],
    ['whose renewal was refused with extra emails on it', heldOf('past_due', [bill([PLAN, EXTRA])]), ['unpaid']],
    ['whose renewal is being paid', heldOf('active', [bill([PLAN, EXTRA])], [], ['in_1']), ['active']],
    ['that is late and is being paid', heldOf('past_due', [bill([PLAN, EXTRA])], [], ['in_1']), ['unpaid']],
    ['that was given up on and is being paid', heldOf('unpaid', [bill([PLAN], old)], [], ['in_1']), ['unpaid']],
    ['whose month before was never paid', heldOf('active', [bill([PLAN, EXTRA])]), ['unpaid']],
    ['whose renewal nobody tried to take', heldOf('past_due', [bill([PLAN, EXTRA], untried)]), ['unpaid']],
    ['that is late with no bill to show for it', heldOf('past_due', []), ['active']],
    ['whose extra emails are being paid', heldOf('active', [bill([EXTRA])], [], ['in_1']), ['active']],
    ['whose extra emails were refused', heldOf('past_due', [bill([EXTRA])]), ['active', 'owes']],
    ['whose extra emails were refused to the last', heldOf('unpaid', [bill([EXTRA], old)]), ['active', 'owes']],
    ['whose extra emails were refused and whose next year is out', heldOf('unpaid', [bill([EXTRA], old), bill([PLAN], untried)]), ['active', 'owes']],
    ['that cost nothing and whose extra emails were refused', heldOf('active', [bill([line('plan_pro', 0), EXTRA])]), ['active', 'owes']],
    ['whose extra emails are out and not tried yet', heldOf('active', [bill([EXTRA], untried)]), ['active']],
    ['that was given up on after the first refusal', heldOf('unpaid', [bill([PLAN, EXTRA])]), ['unpaid']],
    ['that was given up on', heldOf('unpaid', [bill([PLAN, NO_EXTRA], old)]), ['ended', 'unpaid']],
    ['that was given up on with extra emails on the bill', heldOf('unpaid', [bill([PLAN, EXTRA], old)]), ['ended', 'unpaid', 'owes']],
    ['whose bill was written off', heldOf('unpaid', [bill([PLAN, NO_EXTRA], { ...old, status: 'uncollectible' })]), ['ended', 'unpaid']],
    ['whose bill was tried once and can still be paid', heldOf('unpaid', [bill([PLAN], { ...old, attempt_count: 1 })], [], [], 'in_1'), ['unpaid']],
    ['whose bill was tried once and another one came after it', heldOf('unpaid', [bill([PLAN], { ...old, attempt_count: 1 })], [], [], 'in_2'), ['ended', 'unpaid']],
    ['whose bill was tried again and again', heldOf('unpaid', [bill([PLAN], { ...old, attempt_count: 4 })], [], [], 'in_1'), ['ended', 'unpaid']],
    ['whose bill was tried again and again within the week', heldOf('unpaid', [bill([PLAN], { attempt_count: 4 })], [], [], 'in_1'), ['unpaid']],
    ['whose bill was written off after one try', heldOf('unpaid', [bill([PLAN], { ...old, attempt_count: 1, status: 'uncollectible' })], [], [], 'in_1'), ['ended', 'unpaid']],
    ['that is late for long and still tried', heldOf('past_due', [bill([PLAN, NO_EXTRA], old)]), ['unpaid']],
    ['that is over', heldOf('canceled', []), ['ended']],
    ['that is over with its last bill refused', heldOf('canceled', [bill([EXTRA])]), ['ended', 'owes']],
    ['that is over with its last bill not tried yet', heldOf('canceled', [bill([EXTRA], untried)]), ['ended']],
    ['that is over with its last bill being paid', heldOf('canceled', [bill([EXTRA])], [], ['in_1']), ['ended']],
    ['beside extra emails an older one left', heldOf('active', [], [bill([EXTRA])]), ['active', 'owes']],
    ['beside extra emails an older one left that are being paid', heldOf('active', [], [bill([EXTRA])], ['in_1']), ['active']],
    ['beside a month of an older one that nobody used', heldOf('active', [], [bill([PLAN, NO_EXTRA])]), ['active']],
  ]

  test.each(cases)('one %s', (_name, held, said) => {
    const facts = {
      active: stripeActive(held),
      ended: stripeEnded(held),
      unpaid: stripePlanUnpaid(held),
      owes: stripeOwes(held),
    }
    expect(Object.entries(facts).flatMap(([fact, holds]) => (holds ? [fact] : []))).toEqual(said)
  })
})

describe('what an event about a subscription changes', () => {
  const changeOf = (extra: object) =>
    stripeChangeOf({ subscription: subscriptionOf(extra), open: [], older: [], paying: [], confirming: [] }, 7)
  const waiting = { billing_reason: 'subscription_create', status: 'open', lines: { data: [PLAN] } }
  const phases = [
    { start_date: START, end_date: END },
    { start_date: END, metadata: { planId: 'starter', interval: 'month' } },
  ]
  const schedule = { id: 'sub_sched_1', current_phase: { start_date: START, end_date: END }, phases }

  test.each([
    ['one made by hand, for no workspace', { metadata: {} }],
    ['one that sells something else', { items: { data: [planItem('gold')] } }],
    ['one whose checkout is not done', { status: 'incomplete' }],
    ['one whose checkout ran out', { status: 'incomplete_expired' }],
    ['one whose first payment takes days', { latest_invoice: waiting }],
  ])('nothing for %s', (_name, extra) => {
    expect(changeOf(extra)).toBeNull()
  })

  test('the plan, how it is paid and until when', () => {
    expect(changeOf({})).toEqual({
      workspaceId: 'ws_1',
      subscriptionId: 'sub_1',
      customerId: 'cus_1',
      toldAt: 7,
      planId: 'pro',
      interval: 'month',
      active: true,
      ended: false,
      overdue: false,
      owes: false,
      arriving: false,
      settling: false,
      cancelsAt: null,
      next: null,
      renewsAt: END * 1_000,
      turnsAt: END * 1_000,
      billsAt: END * 1_000,
    })
  })

  test('the plan that comes next, unless the plan ends before it', () => {
    const next = { planId: 'starter', interval: 'month', startsAt: END * 1_000 }
    expect(changeOf({ schedule })).toMatchObject({ cancelsAt: null, next })
    expect(changeOf({ schedule, cancel_at: END })).toMatchObject({ cancelsAt: END * 1_000, next: null })
  })

  test('a renewal that is not paid yet does not count as paid until its end', () => {
    const renewal = (start: number, status: string) =>
      bill([line('plan_pro', pro.priceCents, start), NO_EXTRA], { status, attempted: false })
    expect(changeOf({ latest_invoice: renewal(START, 'draft') })).toMatchObject({ renewsAt: START * 1_000, turnsAt: END * 1_000 })
    expect(changeOf({ latest_invoice: renewal(START, 'paid') })!.renewsAt).toBe(END * 1_000)
    for (const earlier of [START - 140, START - YEAR]) {
      expect(changeOf({ latest_invoice: renewal(earlier, 'draft') })!.renewsAt).toBe(END * 1_000)
    }
    expect(changeOf({ latest_invoice: bill([EXTRA], { status: 'draft' }) })!.renewsAt).toBe(END * 1_000)
  })
})

describe('when a plan ends', () => {
  const [plan] = subscriptionOf().items.data

  test.each([
    ['never, when nobody cancelled it', {}, null],
    ['on a day somebody chose', { cancel_at: START + DAY }, START + DAY],
    ['with what is paid', { cancel_at_period_end: true }, END],
  ])('%s', (_name, extra, ends) => {
    expect(stripeCancelsAt(subscriptionOf(extra), plan!)).toBe(ends === null ? null : ends * 1_000)
  })
})

describe('what an event says of the card that pays', () => {
  const told = (type: string, now: object, before: object) =>
    cardToldOf({ type, data: { object: { metadata: { workspaceId: 'ws_1' }, ...now }, previous_attributes: before } } as never)
  const own = (card: string | null) => ({ default_payment_method: card })
  const usual = (card: string | null) => ({ invoice_settings: own(card) })
  const PLAN_CHANGED = 'customer.subscription.updated'
  const PERSON_CHANGED = 'customer.updated'

  test.each<[string, string, object, object, string | null]>([
    ['another one for the plan', PLAN_CHANGED, own('pm_new'), own('pm_old'), 'pm_new'],
    ['the first one for the plan alone', PLAN_CHANGED, own('pm_new'), own(null), 'pm_new'],
    ['that the one for the plan alone was taken away', PLAN_CHANGED, own(null), own('pm_old'), 'pm_old:gone'],
    ['another usual one', PERSON_CHANGED, usual('pm_new'), usual('pm_old'), 'pm_new'],
    ['that the usual one was taken away', PERSON_CHANGED, usual(null), usual('pm_old'), 'pm_old:gone'],
    ['nothing where the plan changed in another way', PLAN_CHANGED, own('pm_old'), { status: 'past_due' }, null],
    ['nothing where the person changed in another way', PERSON_CHANGED, usual('pm_old'), { email: 'ada@example.com' }, null],
    ['nothing where an invoice changed', 'invoice.updated', own('pm_new'), own('pm_old'), null],
  ])('%s', (_name, type, now, before, id) => {
    expect(told(type, now, before)).toEqual(id === null ? null : { id, workspaceId: 'ws_1' })
    expect(told(type, { ...now, metadata: {} }, before)).toBeNull()
  })
})

describe('what a subscription is made of', () => {
  const partsOf = (...data: object[]) => {
    const items = stripeItemsOf(subscriptionOf({ items: { data } }))
    return items && [items.plan.price.id, items.extra?.price.id, items.surplus.map(({ price }) => price.id)]
  }
  const another = { ...extraItem('pro'), price: { ...extraItem('pro').price, id: 'price_calls', product: 'calls' } }

  test.each([
    ['the plan alone', [planItem('pro')], ['price_pro', undefined, []]],
    ['the plan and its extra emails', [planItem('pro'), extraItem('pro')], ['price_pro', 'price_extra_pro', []]],
    ['the price of the plan before, while there is no other', [planItem('max'), extraItem('pro')], ['price_max', 'price_extra_pro', []]],
    ['two prices for extra emails, one of them of the plan', [planItem('max'), extraItem('pro'), extraItem('max')], ['price_max', 'price_extra_max', ['price_extra_pro']]],
    ['two prices, none of them of the plan', [planItem('max'), extraItem('pro'), extraItem('starter')], ['price_max', 'price_extra_pro', ['price_extra_starter']]],
    ['a count of something else, which is not ours', [planItem('pro'), another], ['price_pro', undefined, []]],
    ['nothing we sell', [another], null],
  ])('%s', (_name, items, parts) => {
    expect(partsOf(...items)).toEqual(parts as never)
  })
})

describe('when another plan starts', () => {
  const choice = (planId: string, interval: string) => ({ planId, interval }) as StripePlanChoice

  test.each([
    ['pro', 'month', 'pro', 'month', 'kept'],
    ['pro', 'month', 'pro', 'year', 'now'],
    ['pro', 'month', 'max', 'month', 'now'],
    ['pro', 'year', 'max', 'month', 'now'],
    ['pro', 'year', 'pro', 'month', 'renewal'],
    ['pro', 'month', 'starter', 'month', 'renewal'],
    ['pro', 'month', 'starter', 'year', 'renewal'],
    ['pro', 'month', 'free', 'year', 'renewal'],
  ])('%s by the %s to %s by the %s: %s', (from, by, to, then, starts) => {
    expect(planStartOf(choice(from, by), choice(to, then))).toBe(starts as never)
  })

  test.each([
    ['pro', 'month', { planId: 'pro', interval: 'month' }],
    ['max', 'year', { planId: 'max', interval: 'year' }],
    ['free', 'month', null],
    ['gold', 'month', null],
    ['pro', 'week', null],
    [undefined, undefined, null],
  ])('a price marked %p by the %p is %p', (planId, interval, sold) => {
    expect(stripeChoiceOf(planId, interval)).toEqual(sold as never)
  })
})

describe('what a move to another plan asks for', () => {
  const to: StripePlanChoice = { planId: 'max', interval: 'month' }
  const moveOf = (items: object[], extra: object = {}) => {
    const subscription = subscriptionOf({ items: { data: items }, ...extra })
    const starts = DASHBOARD_PLAN_STARTS.NOW
    return { subscription, items: stripeItemsOf(subscription)!, to, later: null, unpaid: false, starts }
  }
  const plan = { id: 'si_plan', price: 'price_max' }

  test.each([
    ['another price for the extra emails', [planItem('pro'), extraItem('pro')], 'price_extra_max', [{ id: 'si_extra', price: 'price_extra_max' }]],
    ['nothing more when that price stays', [planItem('pro'), extraItem('max')], 'price_extra_max', []],
    ['a price for them where there was none', [planItem('pro')], 'price_extra_max', [{ price: 'price_extra_max' }]],
    ['no price for them any more', [planItem('pro'), extraItem('pro')], null, [{ id: 'si_extra', deleted: true }]],
    ['nothing for them', [planItem('pro')], null, []],
  ])('%s', (_name, items, extra, more) => {
    const params = moveNowParams({ ...moveOf(items), cancels: false }, { plan: 'price_max', extra })
    expect(params.items).toEqual([plan, ...more])
    expect(params).toMatchObject({ billing_cycle_anchor: { type: 'now' }, metadata: { planId: 'max', interval: 'month' } })
    expect(params).not.toHaveProperty('proration_date')
  })

  test('that the plan goes on, whether or not we know of a day it was to end', () => {
    for (const cancels of [true, false]) {
      const params = moveNowParams({ ...moveOf([planItem('pro')]), cancels }, { plan: 'price_max', extra: null })
      expect(params.cancel_at).toBe('')
      expect(params).not.toHaveProperty('cancel_at_period_end')
    }
  })

  test('and later, that the plan of today stays as it is with what somebody took off it', () => {
    const given = (kind: string, id: string | object) => ({ coupon: null, discount: null, promotion_code: null, [kind]: id })
    const today = {
      start_date: START,
      end_date: END,
      items: [
        { price: 'price_pro', quantity: 1, discounts: [given('coupon', 'half')] },
        { price: { id: 'price_extra_pro' }, discounts: [] },
      ],
      discounts: [given('discount', { id: 'di_1' }), given('promotion_code', 'promo_1')],
    }
    const past = { ...today, start_date: START - DAY, end_date: START, discounts: [given('coupon', 'old')] }
    const schedule = { current_phase: { start_date: START, end_date: END }, phases: [past, today] }
    const subscription = subscriptionOf()
    const phasesOf = (held: object, extra: string | null, interval: DashboardBillingInterval = 'month') =>
      laterPhases(held as StripeSchedule, subscription, stripeItemsOf(subscription)!, { planId: 'max', interval }, { plan: 'price_max', extra })
    const discounts = [{ discount: 'di_1' }, { promotion_code: 'promo_1' }]
    const { metadata } = subscription
    const now = {
      items: [
        { price: 'price_pro', quantity: 1, discounts: [{ coupon: 'half' }] },
        { price: 'price_extra_pro' },
      ],
      start_date: START,
      end_date: END,
      metadata,
      discounts,
    }
    const later = {
      discounts,
      items: [{ price: 'price_max', quantity: 1 }, { price: 'price_extra_max' }],
      duration: { interval: 'month', interval_count: 1 },
      proration_behavior: 'create_prorations',
      metadata: { ...metadata, planId: 'max', interval: 'month' },
    }
    expect(phasesOf(schedule, 'price_extra_max')).toEqual([now, later] as never)
    expect(phasesOf(schedule, null)[1]!.items).toEqual([{ price: 'price_max', quantity: 1 }])
    expect(phasesOf(schedule, null, 'year')[1]).toMatchObject({ billing_cycle_anchor: 'phase_start' })
    expect(phasesOf({ current_phase: null, phases: [today] }, 'price_extra_max')).toEqual([now, later] as never)
  })
})

describe('the terms a planned plan is given', () => {
  const settingsOf = (tax: boolean, card?: string) => ({
    default_settings: { automatic_tax: { enabled: tax }, ...(card ? { default_payment_method: card } : {}) },
  })

  test.each<[string, object, string | undefined, object]>([
    ['the card of the plan of today', { default_payment_method: 'pm_1' }, undefined, settingsOf(false, 'pm_1')],
    ['the card somebody has just changed to', { default_payment_method: 'pm_1' }, 'pm_2', settingsOf(false, 'pm_2')],
    ['no card where the plan has none of its own', { default_payment_method: null }, undefined, settingsOf(false)],
    ['the tax of the plan of today', { automatic_tax: { enabled: true } }, undefined, settingsOf(true)],
    ['nothing where the payment service sells it itself', { managed_payments: { enabled: true } }, 'pm_2', {}],
  ])('are %s', (_name, extra, card, settings) => {
    const subscription = subscriptionOf({ automatic_tax: { enabled: false }, ...extra })
    expect(scheduleSettings(subscription, card)).toEqual(settings)
  })
})

describe('what is still owed of a bill once its plan is over', () => {
  const MONTH = { ...line('plan_pro', 2_000), id: 'il_plan' }
  const NOTHING = { ...line('plan_pro', 0), id: 'il_zero' }
  const EMAILS = { ...line('extra_emails', 600), id: 'il_extra' }
  const ours = { subscription_details: { subscription: 'sub_1', metadata: { workspaceId: 'ws_1' } } }
  const taxed = (held: object, amount: number, tax_behavior: string) => ({ ...held, taxes: [{ amount, tax_behavior }] })
  const cut = (held: object, amount: number) => ({ ...held, discount_amounts: [{ amount }] })

  const settledOf = async (lines: object[], amount_remaining: number, extra: object = {}, fault?: object) => {
    const asked: unknown[][] = []
    const client = {
      creditNotes: {
        create: async (params: object) => {
          asked.push(['note', params])
          if (fault) throw fault
        },
      },
      invoices: { voidInvoice: async (id: string) => void asked.push(['void', id]) },
    }
    const invoice = bill(lines, { parent: ours, amount_remaining, pre_payment_credit_notes_amount: 0, ...extra })
    const left = await debtsLeft(client as never, [invoice])
    return { asked, owed: left.length > 0 }
  }

  test.each<[string, object[], number, number, boolean]>([
    ['nothing of it was paid', [MONTH, NOTHING, EMAILS], 2_600, 0, true],
    ['credit had paid for the extra emails', [MONTH, EMAILS], 2_000, 0, false],
    ['credit had paid for a part of the month too', [MONTH, EMAILS], 1_600, 400, false],
    ['tax came on top', [taxed(MONTH, 400, 'exclusive'), taxed(EMAILS, 120, 'exclusive')], 2_120, 280, false],
    ['the tax was in the price', [taxed(MONTH, 333, 'inclusive'), EMAILS], 1_600, 400, false],
    ['half of it was given', [cut(MONTH, 1_000), cut(EMAILS, 300)], 800, 200, false],
  ])('the month is taken off it when %s', async (_name, lines, remaining, back, owed) => {
    const note = {
      invoice: 'in_1',
      reason: 'order_change',
      lines: [{ type: 'invoice_line_item', invoice_line_item: 'il_plan', amount: 2_000 }],
      ...(back > 0 ? { credit_amount: back } : {}),
    }
    expect(await settledOf(lines, remaining)).toEqual({ asked: [['note', note]], owed })
  })

  test.each<[string, object[], object, unknown[][], boolean]>([
    ['with extra emails alone is owed as it is', [EMAILS], {}, [], true],
    ['whose month was taken off already is owed as it is', [MONTH, EMAILS], { pre_payment_credit_notes_amount: 2_000 }, [], true],
    ['of a month nobody used is written off', [MONTH, NOTHING], {}, [['void', 'in_1']], false],
    ['somebody made by hand is nothing of ours', [MONTH, EMAILS], { parent: null }, [], false],
  ])('one %s', async (_name, lines, extra, asked, owed) => {
    expect(await settledOf(lines, 600, extra)).toEqual({ asked, owed })
  })

  test('all of it where the payment service will not take the month off, and it is asked again where it cannot answer', async () => {
    const told = spyOn(console, 'error').mockImplementation(() => undefined)
    expect((await settledOf([MONTH, EMAILS], 2_600, {}, { statusCode: 400 })).owed).toBe(true)
    expect(told.mock.calls.flat()).toContain('billing_plan_not_taken_off')
    await expect(settledOf([MONTH, EMAILS], 2_600, {}, { statusCode: 503 })).rejects.toEqual({ statusCode: 503 })
  })

  test('is collected by itself again only where nobody tried and nobody would', async () => {
    const asked: unknown[] = []
    const client = { invoices: { update: async (id: string, params: object) => void asked.push([id, params]) } }
    const bills = [
      { id: 'in_stopped', attempted: false, auto_advance: false },
      { id: 'in_refused', attempted: true, auto_advance: false },
      { id: 'in_on_its_way', attempted: false, auto_advance: true },
    ]
    await collectedAfterAll(client as never, bills as never)
    expect(asked).toEqual([['in_stopped', { auto_advance: true }]])
  })
})

describe('what an email past the number costs', () => {
  test.each<[string, string | undefined, object, number | null]>([
    ['on a plan that is paid for', 'cus_1', { id: 'pro', subscriptionId: 'sub_1' }, pro.extraEmailCents],
    ['on one that owes', 'cus_1', { id: 'pro', subscriptionId: 'sub_1', owes: true }, null],
    ['on one that was given, with nothing to bill it on', 'cus_1', { id: 'pro' }, null],
    ['on one with nobody to bill', undefined, { id: 'pro', subscriptionId: 'sub_1' }, null],
    ['on the free one', 'cus_1', { id: 'free', subscriptionId: 'sub_1' }, null],
    ['on one that is not sold any more', 'cus_1', { id: 'growth', subscriptionId: 'sub_1' }, null],
  ])('%s', (_name, customerId, plan, rate) => {
    expect(extraRateOf({ customerId, plan } as never)).toBe(rate)
  })

  test('is counted from the number on, and never where there is no number', () => {
    expect([99, 100, 103].map((used) => extraPast(100, used))).toEqual([0, 0, 3])
    expect(extraPast(undefined, 103)).toBe(0)
  })
})

describe('what a change does to the plan a workspace has', () => {
  const TODAY = Date.UTC(2026, 10, 9)
  const UNTIL = Date.UTC(2026, 10, 29)
  const PLAN_ROW = { id: 'pro', name: 'Pro', limits: pro.limits, renewsAt: Date.UTC(2026, 11, 1) }
  const HAS = { ...PLAN_ROW, interval: 'month', paidUntil: UNTIL, subscriptionId: 'sub_1' }
  const HELD = { ...PLAN_ROW, id: 'free', name: 'Free', held: 'pro', subscriptionId: 'sub_1' }
  const UNPAID: Partial<DashboardBillingChange> = { active: false, overdue: true }
  const OVER: Partial<DashboardBillingChange> = { active: false, ended: true }
  const SAID: DashboardBillingChange = {
    workspaceId: 'ws_demo',
    subscriptionId: 'sub_1',
    customerId: 'cus_1',
    planId: 'pro',
    interval: 'month',
    active: true,
    ended: false,
    overdue: false,
    owes: false,
    cancelsAt: null,
    next: null,
    renewsAt: UNTIL,
  }
  const nextOf = (planId: string, interval: string) => ({ planId, interval, startsAt: UNTIL }) as never

  const changed = async (had: object, says: Partial<DashboardBillingChange>, known: string | null = 'cus_1') => {
    const store = memoryDashboardStore(demoSeed(TODAY))
    await store.adjust('workspaces', 'ws_demo', 'ws_demo', { at: TODAY, set: { plan: had, customerId: known } })
    const outcome = await changeBilling(store, TODAY, { ...SAID, ...says })
    const { plan, customerId } = (await store.get('workspaces', 'ws_demo', 'ws_demo'))!
    return { event: outcome!.event, plan, customerId }
  }

  test.each<[string, object, Partial<DashboardBillingChange>, string | null]>([
    ['the same again', HAS, {}, null],
    ['a year in place of months', HAS, { interval: 'year' }, 'changed'],
    ['another plan', HAS, { planId: 'max' }, 'changed'],
    ['a day it ends on', HAS, { cancelsAt: UNTIL }, 'cancelled'],
    ['the same day again', { ...HAS, cancelsAt: UNTIL }, { cancelsAt: UNTIL }, null],
    ['nothing about the day it ends on', { ...HAS, cancelsAt: UNTIL }, { cancelsAt: undefined }, null],
    ['that it goes on after all', { ...HAS, cancelsAt: UNTIL }, {}, 'kept'],
    ['that it is paid for longer', HAS, { renewsAt: Date.UTC(2026, 11, 29) }, 'renewed'],
    ['a payment that failed', HAS, UNPAID, 'failed'],
    ['the same failure again', HELD, UNPAID, null],
    ['a payment that arrived late', HELD, {}, 'recovered'],
    ['a pause', HAS, { active: false }, null],
    ['its end', HAS, OVER, 'ended'],
    ['the end of a plan on hold', HELD, OVER, 'ended'],
    ['extra emails nobody paid for', HAS, { owes: true }, 'owed'],
    ['extra emails that were paid late', { ...HAS, owes: true }, {}, 'settled'],
  ])('one that says %s', async (_name, had, says, event) => {
    expect((await changed(had, says)).event).toBe(event as never)
  })

  test('is that nothing stays of what it was', async () => {
    const { limits } = DASHBOARD_PLANS.free
    const free = { id: 'free', name: 'Free', limits, renewsAt: PLAN_ROW.renewsAt }
    const had = { ...HAS, owes: true, cancelsAt: UNTIL }
    expect((await changed(had, {})).plan).toEqual(HAS as never)
    expect((await changed(had, { ...UNPAID, owes: true })).plan).toEqual({ ...free, held: 'pro', subscriptionId: 'sub_1' })
    expect((await changed(had, OVER)).plan).toEqual(free)
    expect((await changed(had, { ...OVER, owes: true })).plan).toEqual({ ...free, owes: true })
  })

  test('is that another plan is planned, unless it is the same one, or this one ends or is not paid', async () => {
    const plannedOf = async (says: Partial<DashboardBillingChange>) => (await changed(HAS, says)).plan.next
    expect(await plannedOf({ next: nextOf('starter', 'month') })).toEqual(nextOf('starter', 'month'))
    expect(await plannedOf({ next: nextOf('pro', 'year') })).toEqual(nextOf('pro', 'year'))
    expect(await plannedOf({ next: nextOf('pro', 'month') })).toBeUndefined()
    expect(await plannedOf({ next: nextOf('starter', 'month'), cancelsAt: UNTIL })).toBeUndefined()
    expect(await plannedOf({ next: nextOf('starter', 'month'), ...UNPAID })).toBeUndefined()
  })

  test('is that a plan paid for under another number takes its place, though the end of this one was never told', async () => {
    for (const had of [HAS, HELD]) {
      const { plan } = await changed(had, { subscriptionId: 'sub_2', planId: 'max' })
      expect(plan).toMatchObject({ id: 'max', subscriptionId: 'sub_2' })
      expect(plan.held).toBeUndefined()
    }
  })

  test('is nothing when a payment fails for a plan the workspace never got', async () => {
    const free = { id: 'free', name: 'Free', limits: DASHBOARD_PLANS.free.limits, renewsAt: PLAN_ROW.renewsAt }
    expect(await changed(free, UNPAID)).toEqual({ event: null, plan: free, customerId: 'cus_1' })
  })

  test('is that a workspace with no customer yet learns who it is, whatever is said of the plan', async () => {
    for (const says of [{}, UNPAID, OVER]) expect((await changed(HAS, says, null)).customerId).toBe('cus_1')
  })

  test('is that another customer is taken with a plan that is paid for, and with no other', async () => {
    expect((await changed(HAS, { customerId: 'cus_2' })).customerId).toBe('cus_2')
    expect((await changed(HAS, { customerId: 'cus_2', ...UNPAID })).customerId).toBe('cus_1')
    expect((await changed(HAS, { customerId: 'cus_2', ...OVER })).customerId).toBe('cus_1')
  })
})

describe('what a bill is called', () => {
  test.each([
    ['its plan', [PLAN, NO_EXTRA], 'Pro'],
    ['its plan and what came on top', [PLAN, EXTRA], 'Pro, Extra emails'],
    ['the extra emails alone', [EXTRA], 'Extra emails'],
    ['the plan somebody moved to, not the one that was given back', [line('plan_pro', -900), line('plan_max', max.priceCents)], 'Max'],
    ['the plan that cost nothing', [line('plan_pro', 0), NO_EXTRA], 'Pro'],
    ['nothing, for what we do not sell', [line('gift_pro', 100), line('plan_gold', 100), { amount: 100, pricing: null }], ''],
    ['nothing, with nothing on it', [], ''],
  ])('%s', (_name, lines, called) => {
    expect(stripeInvoiceLabel(bill(lines))).toBe(called)
  })
})

describe('what an answer of the payment service means', () => {
  test.each([
    ['a refused card', { type: 'StripeCardError', statusCode: 402 }, true],
    ['a wrong question', { statusCode: 400 }, true],
    ['the same question still being answered', { statusCode: 409 }, false],
    ['a fault of its own', { statusCode: 500 }, false],
    ['no answer', { type: 'StripeConnectionError' }, false],
    ['nothing at all', undefined, false],
    ['null', null, false],
    ['a text', 'x', false],
  ])('%s', (_name, cause, isNo) => {
    expect(isTurnedDown(cause)).toBe(isNo)
    expect(isReplayed(cause)).toBe(false)
  })

  test('an answer that was kept from an earlier question says so', () => {
    expect(isReplayed({ headers: { 'idempotent-replayed': 'true' } })).toBe(true)
    expect(isReplayed({ headers: {} })).toBe(false)
  })

  test.each([
    ['another card', 'customer.updated', { invoice_settings: { default_payment_method: null } }, 'cus_1'],
    ['another text on its bills', 'customer.updated', { invoice_settings: { footer: null } }, ''],
    ['no settings before', 'customer.updated', { invoice_settings: null }, ''],
    ['another name', 'customer.updated', { name: 'Acme' }, ''],
    ['another event', 'customer.created', { invoice_settings: { default_payment_method: null } }, ''],
  ])('a customer with %s', (_name, type, before, customer) => {
    const data = { object: { id: 'cus_1' }, previous_attributes: before }
    expect(cardChangedOf({ type, data } as never)).toBe(customer)
  })
})

describe('who works out the tax', () => {
  const taxOf = (tax?: string) =>
    stripeSettingsOf({ STRIPE_SECRET_KEY: 'sk_test_1', STRIPE_WEBHOOK_SECRET: 'whsec_1', STRIPE_TAX: tax })!.tax

  test('is one of three words, and any other is told to the log and works out none', () => {
    const warned = spyOn(console, 'warn').mockImplementation(() => undefined)
    expect([taxOf(), taxOf(''), taxOf(' automatic '), taxOf('managed')]).toEqual(['', '', 'automatic', 'managed'])
    expect(warned).not.toHaveBeenCalled()
    expect(taxOf('yes')).toBe('')
    expect(warned.mock.calls.flat()).toContain('billing_tax_unknown')
  })
})
