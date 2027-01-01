import { DASHBOARD_BILLING_INTERVALS } from '#api/constants/dashboard-sets'
import {
  FAKE_STRIPE_DISCOUNT,
  FAKE_STRIPE_LEAST_CENTS,
  FAKE_STRIPE_MINUTE_SECONDS,
} from '#api/constants/fake-stripe'
import { STRIPE_TAX_ON_TOP, STRIPE_USAGE_TYPES } from '#api/constants/stripe'
import { formNode, formNodes, formText } from '#api/testing/fake-stripe-form'
import type {
  FakeStripeChange,
  FakeStripeInvoice,
  FakeStripeItem,
  FakeStripeLine,
  FakeStripeMetered,
  FakeStripeOff,
  FakeStripePhaseSpan,
  FakeStripePrice,
  FakeStripeSpan,
  FakeStripeState,
  FakeStripeSubscription,
  FakeStripeTax,
} from '#api/types/interfaces/fake-stripe'
import type { FakeStripeForm } from '#api/types/types/fake-stripe'

const monthsLater = (anchor: number, months: number): number => {
  const from = new Date(anchor * 1000)
  const to = new Date(from)
  to.setUTCDate(1)
  to.setUTCMonth(from.getUTCMonth() + months)
  const days = new Date(Date.UTC(to.getUTCFullYear(), to.getUTCMonth() + 1, 0)).getUTCDate()
  to.setUTCDate(Math.min(from.getUTCDate(), days))
  return Math.floor(to.getTime() / 1000)
}

export const fakeStripePeriod = (
  anchor: number,
  interval: string,
  at: number,
): FakeStripePhaseSpan => {
  const step = interval === DASHBOARD_BILLING_INTERVALS.YEAR ? 12 : 1
  let count = 1
  while (monthsLater(anchor, count * step) <= at) count += 1
  return {
    start_date: monthsLater(anchor, (count - 1) * step),
    end_date: monthsLater(anchor, count * step),
  }
}

export const isMetered = (price: FakeStripePrice): boolean =>
  price.recurring.usage_type === STRIPE_USAGE_TYPES.METERED

const minuteOf = (at: number): number => at - (at % FAKE_STRIPE_MINUTE_SECONDS)

const amountOf = (price: FakeStripePrice, quantity: number): number =>
  Math.round(Number(price.unit_amount_decimal) * quantity)

const sumOf = (parts: FakeStripeTax[] | FakeStripeOff[] | null): number =>
  (parts ?? []).reduce((sum, { amount }) => sum + amount, 0)

export const offOf = ({ discount_amounts }: FakeStripeLine): number => sumOf(discount_amounts)

export const taxOn = ({ taxes }: FakeStripeLine): number => sumOf(taxes)

export const fakeStripeLedger = (state: FakeStripeState, next: (prefix: string) => string) => {
  const priceOf = (id: string): FakeStripePrice | null =>
    state.prices.find((price) => price.id === id) ?? null

  const usedBy = (customer: string, { price, from, to }: FakeStripeMetered): number => {
    const meter = state.meters.find(({ id }) => id === price.recurring.meter)
    return state.uses
      .filter(
        (use) =>
          use.customer === customer &&
          use.event_name === meter?.event_name &&
          use.at >= minuteOf(from) &&
          use.at < minuteOf(to),
      )
      .reduce((sum, { value }) => sum + value, 0)
  }

  const lineOf = (
    price: FakeStripePrice,
    amount: number,
    quantity: number,
    period: FakeStripeSpan,
  ): FakeStripeLine => ({
    id: next('il'),
    object: 'line_item',
    amount,
    quantity,
    period,
    pricing: { price_details: { price: price.id, product: price.product } },
    discount_amounts: null,
    taxes: null,
  })

  const meteredLine = (customer: string, metered: FakeStripeMetered): FakeStripeLine => {
    const used = Math.max(0, usedBy(customer, metered))
    const { price, from: start, to: end } = metered
    return { ...lineOf(price, amountOf(price, used), used, { start, end }), metered }
  }

  const planLine = (price: FakeStripePrice, start: number, end: number): FakeStripeLine =>
    lineOf(price, amountOf(price, 1), 1, { start, end })

  const itemOf = (
    price: FakeStripePrice,
    { start_date, end_date }: FakeStripePhaseSpan,
  ): FakeStripeItem => ({
    id: next('si'),
    object: 'subscription_item',
    price,
    ...(isMetered(price) ? {} : { quantity: 1 }),
    current_period_start: start_date,
    current_period_end: end_date,
  })

  const shareLeft = (item: FakeStripeItem, at: number): number =>
    (item.current_period_end - at) / (item.current_period_end - item.current_period_start)

  const left = (customer: string, item: FakeStripeItem, at: number): FakeStripeLine =>
    isMetered(item.price)
      ? meteredLine(customer, { price: item.price, from: item.current_period_start, to: at })
      : lineOf(item.price, -Math.round(amountOf(item.price, 1) * shareLeft(item, at)), 1, {
          start: at,
          end: item.current_period_end,
        })

  const entered = (item: FakeStripeItem, at: number): FakeStripeLine[] =>
    isMetered(item.price)
      ? []
      : [
          lineOf(item.price, Math.round(amountOf(item.price, 1) * shareLeft(item, at)), 1, {
            start: at,
            end: item.current_period_end,
          }),
        ]

  const enteredItem = (price: FakeStripePrice, anchor: number, at: number): FakeStripeItem => {
    const period = fakeStripePeriod(anchor, price.recurring.interval, at)
    return itemOf(price, isMetered(price) ? { ...period, start_date: at } : period)
  }

  const changeOf = (
    { customer, items, billing_cycle_anchor }: FakeStripeSubscription,
    form: FakeStripeForm,
    at: number,
  ): FakeStripeChange => {
    const asked = formNodes(form.items)
    const anew = formText(formNode(form.billing_cycle_anchor).type) === 'now'
    const anchor = anew ? at : billing_cycle_anchor
    const change: FakeStripeChange = { lines: [], items: [], anchor }
    const enter = (id: string | null, price: FakeStripePrice | null): void => {
      if (!price) return
      const item = enteredItem(price, anchor, at)
      change.items.push(id === null ? item : { ...item, id })
      change.lines.push(...entered(item, at))
    }
    for (const item of items.data) {
      const wish = asked.find(({ id }) => id === item.id)
      const price = wish?.price ? priceOf(formText(wish.price)) : item.price
      const gone = formText(wish?.deleted) === 'true'
      if (!gone && !anew && price?.id === item.price.id) {
        change.items.push(item)
        continue
      }
      change.lines.push(left(customer, item, at))
      if (!gone) enter(item.id, price)
    }
    for (const { id, price } of asked) if (!id) enter(null, priceOf(formText(price)))
    return change
  }

  const rolled = (
    { customer, billing_cycle_anchor }: FakeStripeSubscription,
    item: FakeStripeItem,
    at: number,
  ): FakeStripeLine => {
    const { price, current_period_start: from, current_period_end: to } = item
    const period = fakeStripePeriod(billing_cycle_anchor, price.recurring.interval, at)
    item.current_period_start = period.start_date
    item.current_period_end = period.end_date
    return isMetered(price)
      ? meteredLine(customer, { price, from, to })
      : planLine(price, period.start_date, period.end_date)
  }

  const discountsOn = ({ parent }: FakeStripeInvoice): string[] =>
    state.subscriptions.find(({ id }) => id === parent?.subscription_details.subscription)
      ?.discounts ?? []

  const takenOff = (amount: number, discount: string): FakeStripeOff => {
    const coupon = state.coupons.find(({ id }) => `${FAKE_STRIPE_DISCOUNT}${id}` === discount)
    return { discount, amount: Math.round((amount * Number(coupon?.percent_off ?? 0)) / 100) }
  }

  const taxed = (cents: number): FakeStripeTax[] | null => {
    const amount = Math.round((cents * state.taxed) / 100)
    return amount === 0 ? null : [{ amount, tax_behavior: STRIPE_TAX_ON_TOP }]
  }

  const lineNow = (customer: string, line: FakeStripeLine, discounts: string[]): FakeStripeLine => {
    const now = line.metered ? { ...meteredLine(customer, line.metered), id: line.id } : line
    const off = discounts.map((held) => takenOff(now.amount, held))
    const discount_amounts = off.length === 0 ? now.discount_amounts : off
    return { ...now, discount_amounts, taxes: taxed(now.amount - sumOf(discount_amounts)) }
  }

  const summed = (invoice: FakeStripeInvoice): void => {
    const discounts = discountsOn(invoice)
    const { lines } = invoice
    lines.data = lines.data.map((line) => lineNow(invoice.customer, line, discounts))
    const net = lines.data.reduce((sum, line) => sum + line.amount - offOf(line), 0)
    const tax = lines.data.reduce((sum, line) => sum + taxOn(line), 0)
    invoice.total_taxes = tax === 0 ? null : [{ amount: tax, tax_behavior: STRIPE_TAX_ON_TOP }]
    invoice.total = net + tax
    const holder = state.customers.find(({ id }) => id === invoice.customer)
    const due = invoice.total + (holder?.balance ?? 0)
    invoice.amount_due = due < FAKE_STRIPE_LEAST_CENTS ? 0 : due
  }

  return { priceOf, planLine, meteredLine, itemOf, enteredItem, changeOf, rolled, left, summed }
}
