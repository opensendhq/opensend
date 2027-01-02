import { afterEach, beforeEach, describe, expect, setSystemTime, spyOn, test } from 'bun:test'
import { moneyText } from '#api/constants/currency'
import { DASHBOARD_NOTICE_ASK_MS, DASHBOARD_NOTICE_INVOICE_TRIES } from '#api/constants/dashboard-notices'
import { DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import { stripePlanKey } from '#api/constants/stripe'
import { sendDueNotices } from '#api/lib/dashboard/notices-due'
import { slotsIn } from '#api/lib/dashboard/slots'
import { stripeClientOf } from '#api/lib/dashboard/stripe-read'
import type { DashboardPorts, DashboardStore, DashboardSystemMail } from '#api/types/interfaces/dashboard'
import type { FakeStripeSubscription } from '#api/types/interfaces/fake-stripe'
import type { DashboardBillingInterval, DashboardPlanId } from '#api/types/types/dashboard-sets'
import {
  networkBack,
  PAYMENTS_TAB,
  STORES,
  stripeWorld,
  TAB,
  WORKSPACE,
} from '#api-test/stripe-world'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const NOW = Date.UTC(2026, 10, 9, 10, 1)
const OWNER = 'ada@example.com'
const PAPER = /https:\/\/invoice\.stripe\.test\/i\/(in_\d+)\/live_secret\?s=ap/
const FACT = /^([A-Z][a-z ]+): (.+)$/
const SEALED = 'live_secret'
const STILL_OPEN = 'The payment for the Starter plan of Acme Mail is still open'
const { starter } = DASHBOARD_PLANS

const logs = { error: [] as unknown[][], warn: [] as unknown[][] }

beforeEach(() => {
  logs.error = []
  logs.warn = []
  spyOn(console, 'error').mockImplementation((...told: unknown[]) => void logs.error.push(told))
  spyOn(console, 'warn').mockImplementation((...told: unknown[]) => void logs.warn.push(told))
})

afterEach(networkBack)

const endOf = ({ items }: FakeStripeSubscription, at: number = 0) =>
  items.data.at(at)!.current_period_end * 1_000

const factsOf = ({ text }: DashboardSystemMail): Record<string, string> =>
  Object.fromEntries(
    text.split('\n').flatMap((line) => {
      const [, label, value] = FACT.exec(line) ?? []
      return label && value ? [[label, value.replace(/ \(http.+\)$/, '')]] : []
    }),
  )

const worldOf = async (
  kind: string = 'memory',
  tax: string = 'managed',
  through?: (store: DashboardStore) => DashboardStore,
) => {
  setSystemTime(NOW)
  const world = await stripeWorld(kind, tax, through)
  const { store, stripe } = world
  const due = async (ports: DashboardPorts = world.ports()) => {
    for (let run = 0; run < 3; run += 1) await sendDueNotices(store, ports)
  }
  const letters = async (to: string = OWNER) => {
    await due()
    const batch = world.mails.splice(0)
    for (const { subject, text, html, kept } of batch) {
      expect(slotsIn([subject, text, html].join('\n'))).toEqual([])
      expect([kept?.subject, kept?.text, kept?.html].join('\n')).not.toContain(SEALED)
    }
    return batch.filter((mail) => mail.to === to)
  }
  const subjects = async () => (await letters()).map(({ subject }) => subject)
  const later = (ms: number) => world.jump(Date.now() + ms)
  const rows = async () =>
    (await store.list('notices', { workspaceId: WORKSPACE, limit: 200, offset: 0 })).rows
  const reminders = async (named: string) =>
    (await rows()).filter(({ kind: held, to }) => held === named && to === '')
  const begins = async (planId: DashboardPlanId = 'starter', interval: DashboardBillingInterval = 'month') => {
    const subscription = await world.buys(planId, interval)
    await later(6 * MINUTE)
    await letters()
    return subscription
  }
  const renews = async (subscription: FakeStripeSubscription) => {
    await world.jump(endOf(subscription))
    await later(2 * HOUR)
  }
  const passesLimit = async (count: number) => {
    const { plan } = await world.row()
    await world.used({ transactional: plan.limits.transactional! })
    await world.sends(count)
  }
  const refusedRenewal = async (planId: DashboardPlanId = 'starter') => {
    const subscription = await begins(planId)
    stripe.declines = true
    await renews(subscription)
    return { subscription, bill: stripe.invoices.at(-1)! }
  }
  const swapsCard = async (subscription: FakeStripeSubscription, card: string) => {
    if (tax === 'managed') stripe.swaps(subscription.id, card)
    else stripe.cards(subscription.customer, card)
    await world.deliver()
    expect(subscription.default_payment_method).toBe(card)
  }
  return {
    ...world, begins, due, later, letters, passesLimit, refusedRenewal, reminders, renews, rows, subjects, swapsCard,
  }
}

type World = Awaited<ReturnType<typeof worldOf>>

describe.each(Object.keys(STORES))('the letters about payments, on the %s store', (kind) => {
  test('a purchase and each renewal come with their invoice, and no second letter thanks for the same one', async () => {
    const world = await worldOf(kind)
    world.stripe.taxed = 19
    const subscription = await world.buys('pro')
    const [started, ...others] = await world.letters()
    expect(others).toEqual([])
    expect(started!.subject).toBe('Acme Mail is on the Pro plan')
    expect(factsOf(started!)).toMatchObject({
      Invoice: world.stripe.invoices[0]!.number!,
      For: 'Pro',
      'Tax included': '$11.40',
      Total: '$71.40',
    })
    expect(factsOf(started!)).not.toHaveProperty('Charged')
    expect(PAPER.exec(started!.html ?? '')?.[1]).toBe(world.stripe.invoices[0]!.id)
    expect(started!.text).toContain(`Open billing: ${TAB}`)
    expect(started!.aboutWorkspaceId).toBe(WORKSPACE)
    await world.later(6 * MINUTE)
    expect(await world.subjects()).toEqual([])

    await world.renews(subscription)
    const [renewed, ...more] = await world.letters()
    expect(more).toEqual([])
    expect(renewed!.subject).toBe('The Pro plan of Acme Mail renewed')
    expect(factsOf(renewed!)).toMatchObject({ Invoice: world.stripe.invoices[1]!.number!, Total: '$71.40' })
    await world.later(6 * MINUTE)
    expect(await world.subjects()).toEqual([])
    expect(logs.error).toEqual([])
  })

  test('the billing address gets every one of them too', async () => {
    const world = await worldOf(kind)
    await world.buys('starter')
    await world.due()
    expect(world.mails.map(({ to, subject }) => [to, subject]).toSorted()).toEqual([
      [OWNER, 'Acme Mail is on the Starter plan'],
      ['billing@example.com', 'Acme Mail is on the Starter plan'],
    ])
  })

  test('a declined payment says when it is tried again and how long the plan is kept, comes back while it is open, and ends with a receipt', async () => {
    const world = await worldOf(kind)
    const { bill } = await world.refusedRenewal()
    const [failed, ...others] = await world.letters()
    expect(others).toEqual([])
    expect(failed!.subject).toBe('The payment for Acme Mail did not go through')
    expect(factsOf(failed!)).toMatchObject({
      Invoice: bill.number!,
      For: 'Starter',
      'To pay': '$20.00',
      'Tried again on': '11 December 2026',
    })
    const deadline =
      'If it is not paid by 15 December 2026, the plan can end any day after that, and teammates and open invitations are removed then.'
    expect(failed!.text).toContain(deadline)

    await world.later(3 * DAY)
    world.stripe.again(bill.id)
    await world.deliver()
    const [open, ...rest] = await world.letters()
    expect(rest).toEqual([])
    expect(open!.subject).toBe(STILL_OPEN)
    expect(open!.text).toContain('The payment for the Starter plan of Acme Mail has not arrived yet.')
    expect(open!.text).toContain(deadline)
    expect(factsOf(open!)).toMatchObject({ Invoice: bill.number!, 'To pay': '$20.00' })

    await world.later(3 * DAY)
    const [last] = await world.letters()
    expect([last!.subject, last!.text.includes(deadline)]).toEqual([STILL_OPEN, true])
    for (const week of [1, 2, 3]) {
      await world.later(6 * DAY)
      expect([week, await world.subjects()]).toEqual([week, []])
      await world.later(DAY)
      const [late, ...more] = await world.letters()
      expect([late!.subject, more]).toEqual([STILL_OPEN, []])
      expect(late!.text).toContain('The plan can end any day now, and teammates and open invitations are removed then.')
      expect(late!.text).not.toContain('If it is not paid by')
    }

    world.stripe.declines = false
    world.stripe.settles(bill.id)
    await world.deliver()
    const [paid, ...after] = await world.letters()
    expect(after).toEqual([])
    expect(paid!.subject).toBe('Acme Mail is back on the Starter plan')
    expect(paid!.text).toContain('The payment for Acme Mail arrived, and it is back on the Starter plan.')
    expect(factsOf(paid!)).toMatchObject({ Invoice: bill.number!, Total: '$20.00' })
    await world.later(6 * MINUTE)
    expect(await world.subjects()).toEqual([])
  })

  test('once it is paid, no letter says that it is still open', async () => {
    const world = await worldOf(kind)
    const subscription = await world.begins()
    world.stripe.declines = true
    await world.renews(subscription)
    await world.letters()
    world.stripe.declines = false
    world.stripe.settles(world.stripe.invoices.at(-1)!.id)
    await world.deliver()
    expect(await world.subjects()).toEqual(['Acme Mail is back on the Starter plan'])
    expect(await world.reminders('payment_open')).toHaveLength(5)
    await world.later(7 * DAY)
    expect(await world.subjects()).toEqual([])
    expect((await world.reminders('payment_open')).map(({ outcome }) => outcome).toSorted()).toEqual([
      'passed', 'passed', 'waiting', 'waiting', 'waiting',
    ])
  })

  test.each(['paid', 'on its way'])('no letter calls a payment open that is %s at Stripe, whatever our own row still says', async (state) => {
    const world = await worldOf(kind)
    const subscription = await world.begins()
    world.stripe.declines = true
    await world.renews(subscription)
    const { id } = world.stripe.invoices.at(-1)!
    expect(await world.subjects()).toEqual(['The payment for Acme Mail did not go through'])
    await world.later(3 * DAY - HOUR)
    if (state === 'paid') world.stripe.settles(id)
    else world.stripe.tries(id)
    world.stripe.told()
    expect((await world.plan()).onHold).toBeTruthy()
    await world.later(HOUR)
    expect(await world.subjects()).toEqual([])
    expect((await world.reminders('payment_open')).map(({ outcome }) => outcome).toSorted()).toEqual([
      'passed', 'waiting', 'waiting', 'waiting', 'waiting',
    ])
  })

  test('a bank that asks for a confirmation has a letter of its own, which opens the invoice, and none says that it failed', async () => {
    const world = await worldOf(kind)
    const subscription = await world.begins()
    world.stripe.asks = true
    await world.renews(subscription)
    const bill = world.stripe.invoices.at(-1)!
    const [asks, ...others] = await world.letters()
    expect(others).toEqual([])
    expect(asks!.subject).toBe('Your bank asks you to confirm the payment for Acme Mail')
    expect(asks!.text).toContain('The payment for the Starter plan of Acme Mail is not done yet')
    expect(asks!.text).toContain(`Confirm the payment: ${bill.hosted_invoice_url}`)
    expect(asks!.text).toContain('If it is not paid by 15 December 2026, the plan can end any day after that')
    expect(factsOf(asks!)).toMatchObject({ Invoice: bill.number!, 'To pay': '$20.00' })
    expect(factsOf(asks!)).not.toHaveProperty('Tried again on')
    await world.later(DAY)
    world.stripe.again(bill.id)
    await world.deliver()
    expect(await world.subjects()).toEqual([])

    world.stripe.asks = false
    world.stripe.settles(bill.id)
    await world.deliver()
    expect(await world.subjects()).toEqual(['Acme Mail is back on the Starter plan'])
  })

  test.each(['event', 'payment'])('that the bank asks is seen without the %s too', async (unseen) => {
    const world = await worldOf(kind)
    const subscription = await world.begins()
    world.stripe.asks = true
    if (unseen === 'event') {
      for (const hook of world.stripe.hooks) {
        hook.enabled_events = (hook.enabled_events as string[]).filter(
          (type) => type !== 'invoice.payment_action_required',
        )
      }
    } else world.fails(/^GET \/v1\/invoice_payments$/, 403)
    await world.renews(subscription)
    expect(await world.subjects()).toEqual(['Your bank asks you to confirm the payment for Acme Mail'])
  })

  test('the extra emails of a yearly plan are told three days before their bill, and that bill has a receipt', async () => {
    const world = await worldOf(kind)
    world.stripe.taxed = 19
    const subscription = await world.begins('pro', 'year')
    await world.passesLimit(3_000)
    const bills = endOf(subscription, -1)
    await world.jump(bills - 3 * DAY - MINUTE)
    await world.later(0)
    expect((await world.subjects()).filter((subject) => subject.includes('extra emails'))).toEqual([])
    await world.later(MINUTE)
    const [ahead, ...others] = await world.letters()
    expect(others).toEqual([])
    expect(ahead!.subject).toBe('The next invoice of Acme Mail has extra emails on it')
    expect(ahead!.text).toContain('It is made on 9 December 2026, and the payment is taken that day.')
    expect(factsOf(ahead!)).toMatchObject({
      For: 'Extra emails',
      'Tax included': '$0.34',
      'Total so far': '$2.14',
    })
    expect(ahead!.text).not.toContain('Tax is added')

    await world.jump(bills)
    await world.later(2 * HOUR)
    expect(await world.subjects()).toEqual([])
    await world.later(6 * MINUTE)
    const bill = world.stripe.invoices.at(-1)!
    const [receipt, ...more] = await world.letters()
    expect(more).toEqual([])
    expect(receipt!.subject).toBe(`Invoice ${bill.number} of Acme Mail is paid`)
    expect(receipt!.text).toContain(`See the invoice: ${bill.hosted_invoice_url}`)
    expect(factsOf(receipt!)).toMatchObject({ For: 'Extra emails', Total: '$2.14' })
  })

  test('a month with no extra emails says nothing about a bill, neither before it nor after', async () => {
    const world = await worldOf(kind)
    const subscription = await world.begins('pro', 'year')
    await world.jump(endOf(subscription, -1))
    await world.later(HOUR * 3)
    expect(await world.subjects()).toEqual([])
    expect((await world.reminders('bill_ahead')).map(({ outcome }) => outcome).toSorted()).toEqual(['passed', 'waiting'])
  })

  test('a monthly plan without extra emails has no letter ahead of its renewal', async () => {
    const world = await worldOf(kind)
    const subscription = await world.begins('pro')
    await world.jump(endOf(subscription) - 3 * DAY + MINUTE)
    expect(await world.subjects()).toEqual([])
    expect((await world.reminders('bill_ahead')).map(({ outcome }) => outcome)).toEqual(['passed'])
  })

  test('an invoice that is not found again is not thanked for', async () => {
    const world = await worldOf(kind)
    const subscription = await world.begins('pro', 'year')
    await world.passesLimit(3_000)
    await world.later(DAY)
    await world.jump(endOf(subscription, -1))
    await world.later(2 * HOUR)
    await world.letters()
    expect(world.stripe.invoices.pop()).toMatchObject({ status: 'paid', total: 180 })
    await world.later(6 * MINUTE)
    expect(await world.subjects()).toEqual([])
    const receipts = (await world.rows()).filter(({ kind: held, to }) => held === 'invoice_paid' && to !== '')
    expect(receipts.map(({ outcome }) => outcome)).toEqual(['passed', 'passed'])
  })

  test('a plan that was changed by hand, with no bill for it, does not name the last one', async () => {
    const world = await worldOf(kind)
    const subscription = await world.begins()
    await world.later(5 * DAY)
    const [item] = subscription.items.data
    item!.price = world.stripe.prices.find(({ lookup_key }) => lookup_key === stripePlanKey('pro', 'month'))!
    world.stripe.tell('customer.subscription.updated', subscription)
    await world.deliver()
    const [changed, ...others] = await world.letters()
    expect(others).toEqual([])
    expect(changed!.subject).toContain('Pro')
    expect(factsOf(changed!)).toEqual({ 'Open billing': TAB })
  })

  test('an amount too small to be charged has no thanks, and the next invoice says where it came from', async () => {
    const world = await worldOf(kind)
    const subscription = await world.begins('pro', 'year')
    await world.passesLimit(500)
    await world.jump(endOf(subscription, -1) - 3 * DAY)
    expect((await world.subjects()).filter((subject) => subject.includes('next invoice'))).toEqual([])
    await world.jump(endOf(subscription, -1))
    await world.later(3 * HOUR)
    await world.later(6 * MINUTE)
    const small = world.stripe.invoices.at(-1)!
    expect([small.status, small.total, small.amount_due]).toEqual(['paid', 30, 0])
    expect(await world.subjects()).toEqual([])
    expect((await world.rows()).filter((row) => row.kind === 'invoice_paid' && row.to !== '')).toMatchObject([
      { values: { invoiceId: small.id }, outcome: 'passed' },
      { values: { invoiceId: small.id }, outcome: 'passed' },
    ])

    await world.passesLimit(2_000)
    await world.later(DAY)
    await world.jump(endOf(subscription, -1))
    await world.later(3 * HOUR)
    await world.later(6 * MINUTE)
    const receipt = (await world.letters()).find(({ subject }) => subject.startsWith('Invoice'))
    expect(factsOf(receipt!)).toMatchObject({
      Total: '$1.20',
      'Left from an earlier invoice': '$0.30',
      Charged: '$1.50',
    })
    expect(factsOf(receipt!)).not.toHaveProperty('Paid from credit')
  })

  test('a refund says how much of which invoice comes back, and a second one only what it adds', async () => {
    const world = await worldOf(kind)
    await world.begins('pro')
    const [charge] = world.stripe.charges
    world.stripe.refunds(charge!.id, 1_250)
    expect(await world.deliver()).toEqual(['accepted'])
    expect(await world.subjects()).toEqual([])
    await world.later(6 * MINUTE)
    const [refund, ...others] = await world.letters()
    expect(others).toEqual([])
    expect(refund!.subject).toBe('You get $12.50 back for Acme Mail')
    expect(factsOf(refund!)).toMatchObject({
      Invoice: world.stripe.invoices[0]!.number!,
      For: 'Pro',
      'Invoice total': '$60.00',
      'Paid back': '$12.50',
      'Open billing': PAYMENTS_TAB,
    })
    expect(refund!.text).toContain('Nothing else changes: the Pro plan goes on.')
    world.stripe.refunds(charge!.id, 750)
    await world.deliver()
    await world.later(6 * MINUTE)
    expect(await world.subjects()).toEqual(['You get $7.50 back for Acme Mail'])
    expect((await world.plan()).id).toBe('pro')
  })

  test.each([
    ['ended at once', (world: World, { id }: FakeStripeSubscription) => world.stripe.gives(id, 'canceled'), ['The Pro plan of Acme Mail has ended']],
    ['cancelled', (world: World, { id }: FakeStripeSubscription) => world.stripe.cancels(id), ['The Pro plan of Acme Mail ends on 9 December 2026']],
  ])('a refund never says that a plan goes on that is %s with it', async (_name, ends, told) => {
    for (const isFirst of [true, false]) {
      const world = await worldOf(kind)
      const subscription = await world.begins('pro')
      const steps = [
        () => ends(world, subscription),
        () => void world.stripe.refunds(world.stripe.charges[0]!.id, 1_250),
      ]
      for (const step of isFirst ? steps : steps.toReversed()) {
        step()
        await world.deliver()
        await world.later(MINUTE)
      }
      expect(await world.subjects()).toEqual(told)
      await world.later(6 * MINUTE)
      const [refund, ...others] = await world.letters()
      expect([refund!.subject, others]).toEqual(['You get $12.50 back for Acme Mail', []])
      expect(refund!.text).not.toContain('goes on')
    }
  })

  test('the second part of a refund is told right when Stripe does not say what was paid back before', async () => {
    const world = await worldOf(kind)
    await world.begins('pro')
    const [charge] = world.stripe.charges
    world.stripe.refunds(charge!.id, 1_250, false)
    await world.deliver()
    await world.later(6 * MINUTE)
    expect(await world.subjects()).toEqual(['You get $12.50 back for Acme Mail'])
    world.stripe.refunds(charge!.id, 750, false)
    await world.deliver()
    await world.later(6 * MINUTE)
    expect(await world.subjects()).toEqual(['You get $7.50 back for Acme Mail'])
  })

  test('a refund names the money that comes back: the one the customer paid in', async () => {
    const world = await worldOf(kind)
    world.stripe.shows = { currency: 'jpy', rate: 1.5 }
    await world.begins('pro')
    const [charge] = world.stripe.charges
    world.stripe.refunds(charge!.id, 2_000)
    await world.deliver()
    await world.later(6 * MINUTE)
    const [part] = await world.letters()
    expect(part!.subject).toBe(`You get ${moneyText(3_000, 'jpy')} back for Acme Mail`)
    expect(factsOf(part!)).toMatchObject({
      'Invoice total': '$60.00',
      Charged: moneyText(9_000, 'jpy'),
      'Paid back': moneyText(3_000, 'jpy'),
    })
    expect(part!.subject).toContain('3,000')

    world.stripe.refunds(charge!.id, 4_000)
    await world.deliver()
    await world.later(6 * MINUTE)
    expect(await world.subjects()).toEqual([`You get ${moneyText(6_000, 'jpy')} back for Acme Mail`])
  })

  test.each(['managed', ''])('a card is told a month before it expires, once, and a new one makes it quiet (tax: %p)', async (tax) => {
    const world = await worldOf(kind, tax)
    const subscription = await world.buys('starter', 'year')
    const card = subscription.default_payment_method!
    world.stripe.expires(card, 3, 2027)
    await world.later(6 * MINUTE)
    await world.letters()
    const ends = Date.UTC(2027, 3, 1)
    await world.jump(ends - 30 * DAY - MINUTE)
    expect(await world.subjects()).toEqual([])
    await world.later(MINUTE)
    const [told, ...others] = await world.letters()
    expect(others).toEqual([])
    expect(told!.subject).toBe('The card that pays for Acme Mail expires soon')
    expect(factsOf(told!)).toEqual({
      Card: 'Visa ending in 4242',
      'Valid until the end of': 'March 2027',
      'Plan paid until': '9 November 2027',
      'Change the card': PAYMENTS_TAB,
    })
    expect(told!.kept?.text).not.toContain('4242')
    await world.later(DAY)
    expect(await world.subjects()).toEqual([])

    world.stripe.expires('pm_new', 8, 2031)
    await world.swapsCard(subscription, 'pm_new')
    await world.later(6 * MINUTE)
    expect(await world.subjects()).toEqual([])
    const waiting = (await world.reminders('card_expiring')).filter(({ outcome }) => outcome === 'waiting')
    expect(waiting.map(({ dueAt }) => dueAt)).toEqual([Date.UTC(2031, 8, 1) - 30 * DAY])
  })

  test.each(['managed', ''])('a card that was replaced before the month came is not told (tax: %p)', async (tax) => {
    const world = await worldOf(kind, tax)
    const subscription = await world.buys('starter', 'year')
    world.stripe.expires(subscription.default_payment_method!, 3, 2027)
    await world.later(6 * MINUTE)
    await world.letters()
    world.stripe.expires('pm_new', 8, 2031)
    await world.swapsCard(subscription, 'pm_new')
    await world.jump(Date.UTC(2027, 3, 1) - 29 * DAY)
    expect(await world.subjects()).toEqual([])
  })

  test('a card that expires after a cancelled plan is over is nobody’s concern', async () => {
    const world = await worldOf(kind)
    const subscription = await world.buys('starter')
    world.stripe.expires(subscription.default_payment_method!, 12, 2026)
    world.stripe.cancels(subscription.id)
    await world.deliver()
    await world.later(6 * MINUTE)
    await world.letters()
    await world.jump(Date.UTC(2027, 0, 1) - 30 * DAY)
    expect((await world.plan()).endsAt).toBe(new Date(endOf(subscription)).toISOString())
    expect((await world.subjects()).filter((subject) => subject.includes('card'))).toEqual([])
    expect(new Set((await world.reminders('card_expiring')).map(({ outcome }) => outcome))).toEqual(new Set(['passed']))
  })

  test('a card whose month is over already is not called one that expires soon', async () => {
    const world = await worldOf(kind)
    const subscription = await world.buys('starter')
    await world.letters()
    world.stripe.expires(subscription.default_payment_method!, 10, 2026)
    await world.later(6 * MINUTE)
    expect(await world.subjects()).toEqual([])
    expect((await world.reminders('card_expiring')).map(({ outcome }) => outcome)).toEqual(['passed'])
  })

  test('a cancelled plan hears a week before it ends, and one that was kept after all does not', async () => {
    for (const kept of [false, true]) {
      const world = await worldOf(kind)
      const subscription = await world.begins()
      world.stripe.cancels(subscription.id)
      await world.deliver()
      expect(await world.subjects()).toEqual(['The Starter plan of Acme Mail ends on 9 December 2026'])
      if (kept) {
        world.stripe.keeps(subscription.id)
        await world.deliver()
        expect(await world.subjects()).toEqual(['The Starter plan of Acme Mail continues'])
      }
      await world.jump(endOf(subscription) - 7 * DAY)
      const told = await world.letters()
      expect(told.map(({ subject }) => subject)).toEqual(
        kept ? [] : ['The Starter plan of Acme Mail ends in a week'],
      )
      if (!kept) expect(told[0]!.text).toContain('On that day the workspace goes back to the free plan.')
    }
  })

  test('a plan cancelled in its last days has one letter and not two', async () => {
    const world = await worldOf(kind)
    const subscription = await world.begins()
    await world.jump(endOf(subscription) - 9 * DAY)
    world.stripe.cancels(subscription.id)
    await world.deliver()
    expect(await world.subjects()).toEqual(['The Starter plan of Acme Mail ends on 9 December 2026'])
    await world.jump(endOf(subscription) - DAY)
    expect(await world.subjects()).toEqual([])
  })

  test('a payment in the customer’s own money says what was charged, and credit says what it paid', async () => {
    const world = await worldOf(kind)
    world.stripe.shows = { currency: 'jpy', rate: 1.5 }
    const subscription = await world.buys('pro')
    const [started] = await world.letters()
    expect(factsOf(started!)).toMatchObject({ Total: '$60.00', Charged: moneyText(9_000, 'jpy') })
    expect(factsOf(started!).Charged).toContain('9,000')

    world.stripe.shows = null
    world.stripe.customers[0]!.balance = -2_500
    await world.renews(subscription)
    const [renewed] = await world.letters()
    expect(factsOf(renewed!)).toMatchObject({
      Total: '$60.00',
      'Paid from credit': '$25.00',
      Charged: '$35.00',
    })
  })

  test('the day an extra invoice is made moves with the plan, and only the day it has now is told', async () => {
    const world = await worldOf(kind)
    const subscription = await world.begins('pro')
    const before = endOf(subscription)
    await world.later(10 * DAY)
    await world.moves('pro', 'year')
    await world.later(6 * MINUTE)
    await world.letters()
    const now = endOf(subscription, -1)
    expect(now).toBeGreaterThan(before + DAY)
    await world.passesLimit(3_000)
    await world.jump(before - 3 * DAY + HOUR)
    expect((await world.subjects()).filter((subject) => subject.includes('next invoice'))).toEqual([])
    await world.jump(now - 3 * DAY + HOUR)
    const [ahead, ...others] = await world.letters()
    expect(others).toEqual([])
    expect(ahead!.subject).toBe('The next invoice of Acme Mail has extra emails on it')
    expect(ahead!.text).toContain('It is made on 19 December 2026')
  })

  test('once the plan is taken off an unpaid invoice, its letters name the extra emails alone', async () => {
    const world = await worldOf(kind)
    world.stripe.taxed = 19
    const subscription = await world.begins('pro')
    await world.passesLimit(50_000)
    await world.later(HOUR)
    world.stripe.declines = true
    await world.renews(subscription)
    const [failed] = await world.letters()
    expect(factsOf(failed!)).toMatchObject({ For: 'Pro, Extra emails', 'Tax included': '$17.10', 'To pay': '$107.10' })
    await world.moves('free')
    const [ended, ...others] = await world.letters()
    expect(others).toEqual([])
    expect(ended!.subject).toBe('The Pro plan of Acme Mail has ended')
    expect(ended!.text).toContain('It was not paid, and nothing is due for it any more.')
    expect(ended!.text).toContain('The payment for its last extra emails could not be taken. They stay due')
    await world.later(3 * DAY)
    const [open] = await world.letters()
    expect(open!.subject).toBe('The payment for the extra emails of Acme Mail is still open')
    expect(factsOf(open!)).toMatchObject({ For: 'Extra emails', 'To pay': '$35.70' })
    expect(factsOf(open!)).not.toHaveProperty('Tax included')
    expect(open!.text).not.toContain('plan can end')
  })

  test('cancelling, keeping and cancelling again on one day are three letters', async () => {
    const world = await worldOf(kind)
    await world.begins('pro')
    const ends = 'The Pro plan of Acme Mail ends on 9 December 2026'
    await world.moves('free')
    expect(await world.subjects()).toEqual([ends])
    await world.later(MINUTE)
    await world.moves('pro')
    const [kept] = await world.letters()
    expect(kept!.subject).toBe('The Pro plan of Acme Mail continues')
    expect(kept!.text).toContain('The cancellation of the Pro plan of Acme Mail was undone.')
    await world.later(MINUTE)
    await world.moves('free')
    expect(await world.subjects()).toEqual([ends])
  })

  const heardBetween = (world: World, step: RegExp) => {
    const inner = globalThis.fetch
    const heard: Promise<number>[] = []
    globalThis.fetch = Object.assign(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const request = new Request(input, init)
        if (heard.length === 0 && step.test(`${request.method} ${new URL(request.url).pathname}`)) {
          const wanted = new Set(world.stripe.hooks.flatMap(({ enabled_events }) => enabled_events as string[]))
          const events = world.stripe.told().filter(({ type }) => wanted.has(type))
          world.naps.length = 0
          heard.push(...events.map(async (event) => (await world.post(event)).status))
          while (world.naps.length < heard.length) await new Promise((done) => setTimeout(done, 1))
        }
        return inner(request)
      },
      { preconnect: () => undefined },
    )
    return async () => {
      globalThis.fetch = inner
      return Promise.all(heard)
    }
  }

  const betweens: [string, string, { id: string; next?: object | null; cancels?: boolean }, string[]][] = [
    ['a larger plan', 'max', { id: 'max' }, ['Acme Mail is now on the Max plan']],
    ['the cancellation', 'free', { id: 'pro', cancels: true }, ['The Pro plan of Acme Mail ends on 9 December 2026']],
    ['a larger plan that the card does not pay', 'max refused', { id: 'pro', next: { id: 'starter' } }, []],
  ]

  test.each(betweens)('a smaller plan that gives way to %s is not told as undone, though Stripe tells of each step', async (_name, to, left, told) => {
    const world = await worldOf(kind)
    await world.begins('pro')
    await world.moves('starter')
    await world.later(6 * MINUTE)
    await world.letters()
    const [planId, refused] = to.split(' ')
    world.stripe.declines = refused !== undefined
    const answered = heardBetween(world, /^POST \/v1\/subscriptions\/[^/]+$/)
    const { status } = await world.moves(planId!)
    expect(status).toBe(refused ? 409 : 200)
    const posted = await answered()
    expect(posted.length).toBeGreaterThan(0)
    expect(new Set(posted)).toEqual(new Set([200]))
    await world.deliver()
    await world.later(6 * MINUTE)
    expect(await world.subjects()).toEqual(told)
    const plan = await world.plan()
    expect(plan).toMatchObject({ id: left.id, next: left.next ?? null })
    expect(plan.endsAt !== null).toBe(left.cancels === true)
  })

  test('a payment that arrives while the plan is read is told once, and with the right day', async () => {
    const world = await worldOf(kind)
    const subscription = await world.begins()
    world.stripe.declines = true
    await world.renews(subscription)
    await world.letters()
    world.stripe.declines = false
    const bill = world.stripe.invoices.at(-1)!
    const inner = globalThis.fetch
    const paid = Promise.withResolvers<void>()
    const lists: string[] = []
    globalThis.fetch = Object.assign(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const request = new Request(input, init)
        const { pathname, searchParams } = new URL(request.url)
        if (pathname === '/v1/invoices' && searchParams.get('status') === 'open') {
          lists.push(pathname)
          await paid.promise
        }
        const answer = await inner(request)
        if (pathname === `/v1/subscriptions/${subscription.id}` && bill.status === 'open') {
          world.stripe.settles(bill.id)
          paid.resolve()
        }
        return answer
      },
      { preconnect: () => undefined },
    )
    world.stripe.tell('customer.subscription.updated', subscription)
    const [event] = world.stripe.told()
    expect((await world.post(event!)).status).toBe(200)
    globalThis.fetch = inner
    expect((await world.row()).plan).toMatchObject({ id: 'starter', paidUntil: endOf(subscription) })
    await world.deliver()
    await world.later(6 * MINUTE)
    const [back, ...others] = await world.letters()
    expect(others).toEqual([])
    expect(back!.subject).toBe('Acme Mail is back on the Starter plan')
    expect(factsOf(back!)).toMatchObject({ Invoice: bill.number })
    expect(lists).toHaveLength(2)
  })

  test.each(['free', 'starter'])('a move to %s that is undone in the hour after a renewal names the day the plan renews next', async (to) => {
    const world = await worldOf(kind)
    const subscription = await world.begins('pro')
    await world.jump(endOf(subscription))
    await world.later(10 * MINUTE)
    expect((await world.moves(to)).status).toBe(200)
    await world.letters()
    await world.later(10 * MINUTE)
    expect((await world.moves('pro')).status).toBe(200)
    const kept = (await world.letters()).find(({ subject }) => subject === 'The Pro plan of Acme Mail continues')
    expect(kept?.text).toContain('It renews on 9 January 2027.')
  })

  test('a cancelled plan that is to change to a smaller one is told in one letter, with the day it changes', async () => {
    const world = await worldOf(kind)
    await world.begins('pro')
    await world.moves('free')
    await world.letters()
    await world.later(DAY)
    const answered = heardBetween(world, /^POST \/v1\/subscription_schedules$/)
    expect((await world.moves('starter')).status).toBe(200)
    expect(new Set(await answered())).toEqual(new Set([200]))
    await world.deliver()
    const [kept, ...others] = await world.letters()
    expect(others).toEqual([])
    expect(kept!.text).toContain('The cancellation of the Pro plan of Acme Mail was undone.')
    expect(kept!.text).toContain('Starter')
    expect(await world.plan()).toMatchObject({ id: 'pro', endsAt: null, next: { id: 'starter' } })
  })

  test('a change that broke off halfway is heard of once nobody is at it any more', async () => {
    const world = await worldOf(kind)
    await world.begins('pro')
    await world.moves('starter')
    await world.letters()
    const subscription = world.stripe.subscriptions[0]!
    const { store } = world
    const at = Date.now()
    await store.remove('idempotency', WORKSPACE, 'plan_move')
    await store.insert('idempotency', {
      id: 'plan_move', workspaceId: WORKSPACE, createdAt: at, updatedAt: at, count: 1, fingerprint: 'max:month', answer: null,
    })
    await (await stripeClientOf(world.stripe.key)).subscriptionSchedules.release(subscription.schedule!)
    const event = world.stripe.told().at(-1)!
    expect(await world.post(event)).toEqual({ status: 503, body: { outcome: 'unavailable' } })
    expect((await world.plan()).next).toMatchObject({ id: 'starter' })
    expect(await world.letters()).toEqual([])
    await world.later(3 * MINUTE)
    expect((await world.post(event)).status).toBe(200)
    expect((await world.plan()).next).toBeNull()
    expect((await world.letters())[0]!.text).toContain('The planned change of the Pro plan of Acme Mail was undone.')
  })

  test('a smaller plan that is planned, undone and planned again is told each time, and on its day once', async () => {
    const world = await worldOf(kind)
    const subscription = await world.begins('pro')
    await world.moves('starter')
    const [planned, ...others] = await world.letters()
    expect(others).toEqual([])
    expect(planned!.subject).toBe('The Pro plan of Acme Mail changes to Starter on 9 December 2026')
    expect(planned!.text).toContain('A month of Starter costs $20.00 before tax, and the payment is taken that day.')
    expect(planned!.text).toContain('To keep the plan as it is, open the billing page before 9 December 2026.')
    await world.later(MINUTE)
    await world.moves('pro')
    const [kept] = await world.letters()
    expect(kept!.subject).toBe('The Pro plan of Acme Mail continues')
    expect(kept!.text).toContain('The planned change of the Pro plan of Acme Mail was undone.')
    expect(kept!.text).toContain('It renews on 9 December 2026.')
    await world.later(MINUTE)
    await world.moves('starter')
    expect(await world.subjects()).toEqual(['The Pro plan of Acme Mail changes to Starter on 9 December 2026'])

    await world.jump(endOf(subscription))
    expect(await world.subjects()).toEqual(['Acme Mail is now on the Starter plan'])
    await world.later(2 * HOUR)
    expect(await world.subjects()).toEqual([])
    await world.later(6 * MINUTE)
    const bill = world.stripe.invoices.at(-1)!
    const [receipt, ...more] = await world.letters()
    expect(more).toEqual([])
    expect(receipt!.subject).toBe(`Invoice ${bill.number} of Acme Mail is paid`)
    expect(factsOf(receipt!)).toMatchObject({ For: 'Starter', Total: '$20.00' })
    await world.renews(subscription)
    expect(await world.subjects()).toEqual(['The Starter plan of Acme Mail renewed'])
  })

  test.each([
    ['a smaller plan', 'starter', 'year'],
    ['payment by the month', 'pro', 'month'],
  ] as [string, DashboardPlanId, DashboardBillingInterval][])(
    'a year with %s planned after it, cancelled on the page of the payment service, ends with the year in its one letter',
    async (_name, planId, interval) => {
      const world = await worldOf(kind)
      const subscription = await world.begins('pro', 'year')
      await world.moves(planId, interval)
      expect(await world.subjects()).toHaveLength(1)
      await world.later(MINUTE)
      world.stripe.cuts(subscription.id)
      await world.deliver()
      const [cancelled, ...more] = await world.letters()
      expect(more).toEqual([])
      expect(cancelled!.subject).toBe('The Pro plan of Acme Mail ends on 9 November 2027')
      await world.later(DAY)
      expect(await world.subjects()).toEqual([])
      expect((await world.plan()).endsAt).toBe(new Date(Date.UTC(2027, 10, 9, 10, 1)).toISOString())
    },
  )

  test('a plan that comes back names the invoice that was just paid, and not one that has its letter already', async () => {
    const world = await worldOf(kind)
    const subscription = await world.begins()
    await world.jump(endOf(subscription) + MINUTE)
    const renewal = world.stripe.invoices.at(-1)!
    expect(renewal.status).toBe('draft')
    await world.moves('max')
    const change = world.stripe.invoices.at(-1)!
    const [changed, ...others] = await world.letters()
    expect(others).toEqual([])
    expect([changed!.subject, factsOf(changed!).Invoice]).toEqual(['Acme Mail is now on the Max plan', change.number!])
    world.stripe.declines = true
    await world.later(2 * HOUR)
    expect(await world.subjects()).toEqual(['The payment for Acme Mail did not go through'])
    expect((await world.plan()).onHold).toBeTruthy()
    world.stripe.declines = false
    world.stripe.settles(renewal.id)
    await world.deliver()
    const [back, ...more] = await world.letters()
    expect(more).toEqual([])
    expect([back!.subject, factsOf(back!).Invoice]).toEqual(['Acme Mail is back on the Max plan', renewal.number!])
    await world.later(HOUR)
    expect(await world.subjects()).toEqual([])
  })

  test('a payment that arrives before the letter about its refusal leaves only the good news', async () => {
    for (const asks of [false, true]) {
      const world = await worldOf(kind)
      const subscription = await world.begins()
      if (asks) world.stripe.asks = true
      else world.stripe.declines = true
      await world.renews(subscription)
      world.stripe.asks = false
      world.stripe.declines = false
      world.stripe.settles(world.stripe.invoices.at(-1)!.id)
      await world.deliver()
      expect(await world.subjects()).toEqual(['Acme Mail is back on the Starter plan'])
    }
  })

  test('a plan that comes back because its invoice was called off thanks for no payment', async () => {
    const world = await worldOf(kind)
    const { bill } = await world.refusedRenewal()
    await world.letters()
    await world.later(DAY)
    world.stripe.voids(bill.id)
    await world.deliver()
    const [back, ...others] = await world.letters()
    expect(others).toEqual([])
    expect(back!.subject).toBe('Acme Mail is back on the Starter plan')
    expect(back!.text).toContain('Acme Mail is back on the Starter plan.\nIt is paid until')
    expect(back!.text).not.toContain('arrived')
    expect(factsOf(back!)).toEqual({ 'Open billing': TAB })
  })

  test('an invoice that is written off keeps the plan on hold, and no letter asks for it any more', async () => {
    const world = await worldOf(kind)
    const { bill } = await world.refusedRenewal()
    await world.letters()
    await world.later(DAY)
    world.stripe.writesOff(bill.id)
    await world.deliver()
    expect(await world.subjects()).toEqual([])
    await world.later(6 * DAY)
    expect(await world.subjects()).toEqual([])
  })

  test('a change that leaves credit says what is kept, and not a total below zero', async () => {
    const world = await worldOf(kind)
    await world.begins('starter', 'year')
    await world.later(10 * DAY)
    await world.letters()
    await world.moves('pro', 'month')
    const [changed, ...others] = await world.letters()
    expect(others).toEqual([])
    expect(changed!.subject).toBe('Acme Mail is now on the Pro plan')
    const { total } = world.stripe.invoices.at(-1)!
    expect(total).toBeLessThan(0)
    expect(factsOf(changed!)).toMatchObject({ 'Kept for your next invoices': moneyText(-total, 'usd') })
    expect(factsOf(changed!)).not.toHaveProperty('Total')
    await world.later(6 * MINUTE)
    expect(await world.subjects()).toEqual([])
  })

  test('a plan that ended says why', async () => {
    const early = await worldOf(kind)
    const held = await early.begins()
    early.stripe.gives(held.id, 'canceled')
    await early.deliver()
    const [cut] = await early.letters()
    expect(cut!.text).toContain('It was ended before the time you paid for was over. If you did not ask for that, reply to this email.')

    const over = await worldOf(kind)
    const cancelled = await over.begins()
    over.stripe.cancels(cancelled.id)
    await over.deliver()
    await over.letters()
    await over.jump(endOf(cancelled))
    const ended = (await over.letters()).find(({ subject }) => subject.endsWith('has ended'))
    expect(ended!.text).toContain('It was cancelled, and the time you paid for is over.')
  })

  test.each(['managed', ''])('a new card pays what is open, the plan and the extra emails alike (tax: %p)', async (tax) => {
    const world = await worldOf(kind, tax)
    const { subscription, bill } = await world.refusedRenewal()
    await world.letters()
    await world.later(DAY)
    world.stripe.declines = false
    await world.swapsCard(subscription, 'pm_new')
    expect(bill.status).toBe('paid')
    expect(await world.subjects()).toEqual(['Acme Mail is back on the Starter plan'])

    const yearly = await worldOf(kind, tax)
    const year = await yearly.begins('pro', 'year')
    await yearly.passesLimit(3_000)
    await yearly.later(HOUR)
    yearly.stripe.declines = true
    await yearly.jump(endOf(year, -1))
    await yearly.later(2 * HOUR)
    await yearly.letters()
    const extras = yearly.stripe.invoices.at(-1)!
    expect([extras.status, (await yearly.plan()).owes]).toEqual(['open', true])
    yearly.stripe.declines = false
    await yearly.swapsCard(year, 'pm_new')
    expect([extras.status, (await yearly.plan()).owes]).toEqual(['paid', false])
    const [settled, ...more] = await yearly.letters()
    expect([settled!.subject, more]).toEqual(['The extra emails of Acme Mail are settled', []])
    expect(settled!.text).toContain(`Open billing: ${PAYMENTS_TAB}`)
  })

  test('a new card that is refused as well changes nothing, and the event is answered', async () => {
    const world = await worldOf(kind)
    const { subscription, bill } = await world.refusedRenewal()
    await world.letters()
    await world.swapsCard(subscription, 'pm_new')
    expect(bill.status).toBe('open')
    expect(logs.warn.some((told) => told.includes('billing_invoice_still_open'))).toBe(true)
    expect(await world.subjects()).toEqual([])
  })

  test('extra emails that stay unpaid are brought up twice, and a plan up to four weeks', async () => {
    const world = await worldOf(kind)
    const year = await world.begins('pro', 'year')
    await world.passesLimit(3_000)
    await world.later(HOUR)
    world.stripe.declines = true
    await world.jump(endOf(year, -1))
    await world.later(2 * HOUR)
    const [unpaid] = await world.letters()
    expect(unpaid!.subject).toBe('The extra emails of Acme Mail are not paid')
    expect(unpaid!.text).not.toContain('plan can end')
    expect(await world.reminders('payment_open')).toHaveLength(2)
    await world.later(3 * DAY)
    const [open] = await world.letters()
    expect(open!.subject).toBe('The payment for the extra emails of Acme Mail is still open')
    expect(open!.text).not.toContain('invitations are removed')
  })

  test('the first letter of a plan that Link sells says whose receipt and whose name on the statement that is', async () => {
    for (const [tax, says] of [['managed', true], ['', false]] as const) {
      const world = await worldOf(kind, tax)
      await world.buys('starter')
      const [started] = await world.letters()
      expect(started!.text.includes('on the statement of your card the payment starts with LINK.COM*')).toBe(says)
    }
  })

  test('the billing address hears why it gets a letter that nobody can turn off, and the owner does not', async () => {
    const world = await worldOf(kind)
    await world.refusedRenewal()
    await world.due()
    const told = Object.fromEntries(
      world.mails.splice(0).filter(({ subject }) => subject.includes('did not go through')).map(({ to, text }) => [to, text]),
    )
    const why = 'This address is the billing email of Acme Mail.'
    expect(Object.keys(told).toSorted()).toEqual([OWNER, 'billing@example.com'])
    expect(told['billing@example.com']).toContain(why)
    expect(told[OWNER]).not.toContain(why)
    expect(told[OWNER]).not.toContain('turned off')
  })
})

const breaksOff = (broken: { times: number }, methods: string[]) => (store: DashboardStore): DashboardStore =>
  new Proxy(store, {
    get: (target, name) => {
      const value: unknown = Reflect.get(target, name)
      if (typeof value !== 'function') return value
      return (...asked: unknown[]) => {
        if (broken.times === 0 || asked[0] !== 'notices' || !methods.includes(String(name))) {
          return value.apply(target, asked)
        }
        broken.times -= 1
        return Promise.reject(new Error('D1_ERROR: Network connection lost.'))
      }
    },
  })

describe.each(Object.keys(STORES))('a database that breaks off for a moment, on the %s store', (kind) => {
  const QUEUES = ['insert', 'insertMany']

  test('loses no letter about a plan, its payments or its reminders', async () => {
    const broken = { times: 0 }
    const world = await worldOf(kind, 'managed', breaksOff(broken, QUEUES))
    broken.times = 1
    const subscription = await world.buys('pro', 'year')
    expect(await world.subjects()).toEqual(['Acme Mail is on the Pro plan'])
    expect(await world.reminders('renewal_ahead')).toHaveLength(1)
    broken.times = 1
    await world.moves('free')
    expect((await world.subjects())[0]).toContain('The Pro plan of Acme Mail ends on')
    broken.times = 1
    await world.moves('pro', 'year')
    expect(await world.subjects()).toEqual(['The Pro plan of Acme Mail continues'])
    world.stripe.declines = true
    await world.jump(endOf(subscription))
    await world.later(2 * HOUR)
    broken.times = 0
    await world.letters()
    world.stripe.declines = false
    broken.times = 1
    world.stripe.settles(world.stripe.invoices.at(-1)!.id)
    await world.deliver()
    expect(await world.subjects()).toEqual(['Acme Mail is back on the Pro plan'])
    expect(broken.times).toBe(0)
  })

  test('has Stripe post a refund and a new card once more, and each is told then', async () => {
    const broken = { times: 0 }
    const world = await worldOf(kind, 'managed', breaksOff(broken, QUEUES))
    world.stripe.expires('pm_new', 11, 2026)
    const subscription = await world.begins('pro')
    const hooked = async (type: string) => {
      const [event, ...others] = world.stripe.told().filter((told) => told.type === type)
      expect(others).toEqual([])
      broken.times = 100
      expect((await world.post(event!)).status).toBe(500)
      broken.times = 0
      expect(await world.subjects()).toEqual([])
      expect((await world.post(event!)).status).toBe(200)
      await world.later(6 * MINUTE)
    }
    world.stripe.refunds(world.stripe.charges.at(-1)!.id, 1_250)
    await hooked('charge.refunded')
    expect(await world.subjects()).toEqual(['You get $12.50 back for Acme Mail'])
    world.stripe.swaps(subscription.id, 'pm_new')
    await hooked('customer.subscription.updated')
    expect(await world.subjects()).toEqual(['The card that pays for Acme Mail expires soon'])
  })

  test('sends no letter twice because its row could not be written once', async () => {
    const world = await worldOf(kind)
    await world.begins('pro')
    await world.moves('free')
    const broken = { times: 1 }
    await sendDueNotices(breaksOff(broken, ['adjust'])(world.store), world.ports())
    expect(broken.times).toBe(0)
    await world.later(6 * MINUTE)
    expect(await world.subjects()).toEqual(['The Pro plan of Acme Mail ends on 9 December 2026'])
  })
})

const waitsInVain = async (world: World) => {
  const seen: number[] = []
  const begun = Date.now()
  for (let run = 0; run < 20; run += 1) {
    await sendDueNotices(world.store, world.ports())
    if (world.mails.length > 0 && seen.length === 0) seen.push((Date.now() - begun) / MINUTE)
    await world.later(5 * MINUTE)
  }
  const named = (await world.rows()).filter(({ to, values }) => to !== '' && values.invoiceId)
  expect(named.map(({ tries }) => tries)).toContain(DASHBOARD_NOTICE_INVOICE_TRIES)
  expect(seen[0]).toBeLessThanOrEqual(45)
}

describe('a payment service that does not answer', () => {
  test('holds back the letters with an invoice, and no other', async () => {
    const world = await worldOf()
    await world.renews(await world.begins())
    await world.later(6 * MINUTE)
    await world.letters()
    await world.used({ transactional: starter.limits.transactional! - 1 })
    await world.sends(1)
    world.stripe.refunds(world.stripe.charges[0]!.id, 100)
    world.stripe.refunds(world.stripe.charges[1]!.id, 200)
    await world.deliver()
    await world.later(6 * MINUTE)
    const back = world.fails(/^GET \/v1\/invoices\//)
    const answers = await world.letters()
    expect(answers.map(({ subject }) => subject)).toEqual([
      `Acme Mail has used all ${starter.limits.transactional!.toLocaleString('en-US')} emails from your app of this month`,
    ])
    const held = (await world.rows()).filter(({ kind, to }) => kind === 'payment_refunded' && to !== '')
    expect(held.map(({ outcome }) => outcome)).toEqual(['waiting', 'waiting', 'waiting', 'waiting'])
    expect(held.map(({ tries }) => tries).toSorted()).toEqual([0, 0, 1, 1])
    back()
    await world.later(6 * MINUTE)
    const told = await world.letters()
    expect(told.map(({ subject }) => subject).toSorted()).toEqual([
      'You get $1.00 back for Acme Mail',
      'You get $2.00 back for Acme Mail',
    ])
    for (const mail of told) expect(factsOf(mail)).toHaveProperty('Invoice')
  })

  test('is waited for, and after the last try the letter goes without its invoice', async () => {
    const world = await worldOf()
    await world.buys('starter')
    world.fails(/^GET \/v1\/invoices\//)
    await world.later(0)
    await waitsInVain(world)
    const told = world.mails.splice(0).filter(({ to }) => to === OWNER)
    expect(told.map(({ subject }) => subject)).toEqual(['Acme Mail is on the Starter plan'])
    expect(factsOf(told[0]!)).toEqual({ 'Open billing': TAB })
    expect(slotsIn(`${told[0]!.text}${told[0]!.html}`)).toEqual([])
    expect(logs.warn.some((told) => told.includes('notice_without_invoice'))).toBe(true)
  })

  test('leaves a letter that opens the invoice with a way to the billing page', async () => {
    const world = await worldOf()
    const subscription = await world.begins()
    world.stripe.asks = true
    await world.renews(subscription)
    world.fails(/^GET \/v1\/invoices\//)
    await waitsInVain(world)
    const told = world.mails.splice(0).filter(({ to }) => to === OWNER)
    expect(told.map(({ subject }) => subject)).toEqual(['Your bank asks you to confirm the payment for Acme Mail'])
    expect(told[0]!.text).toContain(`Confirm the payment: ${TAB}`)
    expect(slotsIn(`${told[0]!.text}${told[0]!.html}`)).toEqual([])
  })

  test('is waited for a whole day before a receipt is given up, since it says nothing without its invoice', async () => {
    const world = await worldOf()
    const subscription = await world.begins('pro', 'year')
    await world.passesLimit(3_000)
    await world.later(HOUR)
    await world.jump(endOf(subscription, -1))
    await world.later(2 * HOUR)
    const back = world.fails(/^GET \/v1\/invoices\//)
    for (let run = 0; run < 54; run += 1) {
      expect(await world.subjects()).toEqual([])
      await world.later(10 * MINUTE)
    }
    back()
    await world.later(16 * HOUR)
    expect((await world.subjects()).map((subject) => subject.replace(/INV_\d+/, 'INV'))).toEqual([
      'Invoice INV of Acme Mail is paid',
    ])
  })

  test.each([429, 401, 503])('that answers %p for a moment is asked again, and no letter is given up for it', async (status) => {
    const world = await worldOf()
    const subscription = await world.begins('pro', 'year')
    await world.passesLimit(3_000)
    await world.later(HOUR)
    const back = world.fails(/\/v1\/invoices\/create_preview/, status)
    await world.jump(endOf(subscription, -1) - 3 * DAY + MINUTE)
    expect(await world.subjects()).toEqual([])
    expect((await world.reminders('bill_ahead')).map(({ outcome }) => outcome)).toEqual(['waiting'])
    back()
    await world.later(6 * MINUTE)
    expect(await world.subjects()).toEqual(['The next invoice of Acme Mail has extra emails on it'])
  })

  test.each([429, 401, 503])('that answers %p to a refund has the event posted again, and the letter names its invoice', async (status) => {
    for (const asked of [/\/v1\/invoice_payments/, /\/v1\/refunds/]) {
      const world = await worldOf()
      await world.begins('pro')
      world.stripe.refunds(world.stripe.charges.at(-1)!.id, 1_250, false)
      const event = world.stripe.told().find(({ type }) => type === 'charge.refunded')!
      const back = world.fails(asked, status)
      expect((await world.post(event)).status).toBe(503)
      back()
      expect((await world.post(event)).status).toBe(200)
      await world.later(6 * MINUTE)
      const [refund, ...others] = await world.letters()
      expect([refund!.subject, others]).toEqual(['You get $12.50 back for Acme Mail', []])
      expect(factsOf(refund!)).toHaveProperty('Invoice')
    }
  })

  test('is not waited for longer than a few seconds, and then not asked again in that minute', async () => {
    const world = await worldOf()
    await world.renews(await world.begins())
    world.stripe.refunds(world.stripe.charges[0]!.id, 100)
    await world.deliver()
    await world.later(6 * MINUTE)
    const ports = world.ports()
    const asked: string[] = []
    const waits: unknown[] = []
    const silent: DashboardPorts = {
      ...ports,
      billing: {
        ...ports.billing!,
        invoice: (id) => {
          asked.push(id)
          return new Promise(() => undefined)
        },
      },
    }
    const timer = spyOn(globalThis, 'setTimeout').mockImplementation(((run: () => void, ms: number) => {
      waits.push(ms)
      queueMicrotask(run)
      return 0
    }) as unknown as typeof setTimeout)
    await sendDueNotices(world.store, silent)
    timer.mockRestore()
    expect(waits).toEqual([DASHBOARD_NOTICE_ASK_MS])
    expect(asked).toHaveLength(1)
    expect(world.mails.splice(0)).toEqual([])
    await world.later(6 * MINUTE)
    expect((await world.subjects()).toSorted()).toEqual([
      'The Starter plan of Acme Mail renewed',
      'You get $1.00 back for Acme Mail',
    ])
  })

  test('is asked for one invoice once, however many addresses its letter goes to', async () => {
    const world = await worldOf()
    await world.buys('starter')
    world.stripe.calls.length = 0
    await sendDueNotices(world.store, world.ports())
    expect(world.mails).toHaveLength(2)
    expect(world.stripe.calls.filter(({ path }) => path.startsWith('/v1/invoices/'))).toHaveLength(1)
  })
})
