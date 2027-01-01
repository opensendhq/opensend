import { afterEach, beforeEach, describe, expect, setSystemTime, spyOn, test } from 'bun:test'
import { moneyText } from '#api/constants/currency'
import { DASHBOARD_NOTICE_ASK_MS, DASHBOARD_NOTICE_TRIES } from '#api/constants/dashboard-notices'
import { DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import { stripePlanKey } from '#api/constants/stripe'
import { sendDueNotices } from '#api/lib/dashboard/notices-due'
import { slotsIn } from '#api/lib/dashboard/slots'
import type { DashboardPorts, DashboardSystemMail } from '#api/types/interfaces/dashboard'
import type { FakeStripeSubscription } from '#api/types/interfaces/fake-stripe'
import type { DashboardBillingInterval, DashboardPlanId } from '#api/types/types/dashboard-sets'
import { networkBack, STORES, stripeWorld, TAB, WORKSPACE } from '#api-test/stripe-world'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const NOW = Date.UTC(2026, 10, 9, 10, 1)
const OWNER = 'ada@example.com'
const PAPER = /https:\/\/invoice\.stripe\.test\/i\/(in_\d+)\/live_secret\?s=ap/
const FACT = /^([A-Z][a-z ]+): (.+)$/
const SEALED = 'live_secret'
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

const worldOf = async (kind: string = 'memory', tax: string = 'managed') => {
  setSystemTime(NOW)
  const world = await stripeWorld(kind, tax)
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
  const swapsCard = async (subscription: FakeStripeSubscription, card: string) => {
    const { default_payment_method } = subscription
    if (tax === 'managed') {
      subscription.default_payment_method = card
      stripe.tell('customer.subscription.updated', subscription, { default_payment_method })
    } else stripe.cards(subscription.customer, card)
    await world.deliver()
    expect(subscription.default_payment_method).toBe(card)
  }
  return {
    ...world, begins, due, later, letters, passesLimit, reminders, renews, rows, subjects, swapsCard,
  }
}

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

  test('a declined payment says when it is tried again, comes back twice while it is open, and ends with a receipt', async () => {
    const world = await worldOf(kind)
    const subscription = await world.begins()
    world.stripe.declines = true
    await world.renews(subscription)
    const bill = world.stripe.invoices.at(-1)!
    const [failed, ...others] = await world.letters()
    expect(others).toEqual([])
    expect(failed!.subject).toBe('The payment for Acme Mail did not go through')
    expect(factsOf(failed!)).toMatchObject({
      Invoice: bill.number!,
      For: 'Starter',
      'To pay': '$20.00',
      'Tried again on': '11 December 2026',
    })

    await world.later(3 * DAY)
    world.stripe.again(bill.id)
    await world.deliver()
    const [open, ...rest] = await world.letters()
    expect(rest).toEqual([])
    expect(open!.subject).toBe('The payment for Acme Mail is still open')
    expect(open!.text).toContain('The payment for the Starter plan of Acme Mail has not arrived yet.')
    expect(open!.text).toContain('If it cannot be taken at all, the plan ends')
    expect(factsOf(open!)).toMatchObject({ Invoice: bill.number!, 'To pay': '$20.00' })

    await world.later(3 * DAY)
    expect(await world.subjects()).toEqual(['The payment for Acme Mail is still open'])

    world.stripe.declines = false
    world.stripe.settles(bill.id)
    await world.deliver()
    const [paid, ...after] = await world.letters()
    expect(after).toEqual([])
    expect(paid!.subject).toBe('Acme Mail is back on the Starter plan')
    expect(factsOf(paid!)).toMatchObject({ Invoice: bill.number!, Total: '$20.00' })
    await world.later(8 * DAY)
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
    expect(await world.reminders('payment_open')).toHaveLength(2)
    await world.later(7 * DAY)
    expect(await world.subjects()).toEqual([])
    expect((await world.reminders('payment_open')).map(({ outcome }) => outcome)).toEqual(['passed', 'passed'])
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
    expect((await world.reminders('payment_open')).map(({ outcome }) => outcome).toSorted()).toEqual(['passed', 'waiting'])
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
    expect(factsOf(asks!)).toMatchObject({ Invoice: bill.number!, 'To pay': '$20.00' })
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
    const [refund, ...others] = await world.letters()
    expect(others).toEqual([])
    expect(refund!.subject).toBe('You get $12.50 back for Acme Mail')
    expect(factsOf(refund!)).toMatchObject({
      Invoice: world.stripe.invoices[0]!.number!,
      For: 'Pro',
      'Invoice total': '$60.00',
      'Paid back': '$12.50',
    })
    world.stripe.refunds(charge!.id, 750)
    await world.deliver()
    expect(await world.subjects()).toEqual(['You get $7.50 back for Acme Mail'])
    expect((await world.plan()).id).toBe('pro')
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
      'Change the card': TAB,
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
})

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
    for (let run = 1; run <= 2 * DASHBOARD_NOTICE_TRIES; run += 1) {
      await sendDueNotices(world.store, world.ports())
      await world.later(5 * MINUTE)
    }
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
    for (let run = 1; run <= 2 * DASHBOARD_NOTICE_TRIES; run += 1) {
      await sendDueNotices(world.store, world.ports())
      await world.later(5 * MINUTE)
    }
    const told = world.mails.splice(0).filter(({ to }) => to === OWNER)
    expect(told.map(({ subject }) => subject)).toEqual(['Your bank asks you to confirm the payment for Acme Mail'])
    expect(told[0]!.text).toContain(`Confirm the payment: ${TAB}`)
    expect(slotsIn(`${told[0]!.text}${told[0]!.html}`)).toEqual([])
  })

  test('is not waited for longer than a few seconds, and then not asked again in that minute', async () => {
    const world = await worldOf()
    await world.renews(await world.begins())
    world.stripe.refunds(world.stripe.charges[0]!.id, 100)
    await world.deliver()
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
