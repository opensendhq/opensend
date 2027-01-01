import {
  FAKE_STRIPE_BAD_CARD,
  FAKE_STRIPE_DECLINED,
  FAKE_STRIPE_DISCOUNT,
  FAKE_STRIPE_DRAFT_SECONDS,
  FAKE_STRIPE_FLEXIBLE,
  FAKE_STRIPE_INVOICE_SECRET,
  FAKE_STRIPE_INVOICE_URL,
  FAKE_STRIPE_LAST_END,
  FAKE_STRIPE_MISSING,
  FAKE_STRIPE_NO_TURNS,
  FAKE_STRIPE_NOTHING_AHEAD,
  FAKE_STRIPE_PROCESS_SECONDS,
  FAKE_STRIPE_REFUSED,
  FAKE_STRIPE_RETRY_SECONDS,
} from '#api/constants/fake-stripe'
import {
  STRIPE_EVENTS,
  STRIPE_FIRST_REASON,
  STRIPE_INVOICE_STATUSES,
  STRIPE_LATE_STATUSES,
  STRIPE_RENEWAL_REASON,
  STRIPE_SUBSCRIPTION_STATUSES,
  STRIPE_WAITING_INVOICES,
} from '#api/constants/stripe'
import { formNode, formNodes, formText, formWords } from '#api/testing/fake-stripe-form'
import {
  fakeStripeLedger,
  fakeStripePeriod,
  isMetered,
  offOf,
  taxOn,
} from '#api/testing/fake-stripe-ledger'
import type {
  FakeStripeChange,
  FakeStripeCustomer,
  FakeStripeDiscount,
  FakeStripeError,
  FakeStripeInvoice,
  FakeStripeItem,
  FakeStripeLife,
  FakeStripeLine,
  FakeStripePhase,
  FakeStripePhaseItem,
  FakeStripePrice,
  FakeStripeSchedule,
  FakeStripeState,
  FakeStripeSubscription,
  FakeStripeTerms,
  FakeStripeThing,
} from '#api/types/interfaces/fake-stripe'
import type { FakeStripeForm } from '#api/types/types/fake-stripe'

export class FakeStripeFault extends Error {
  readonly fault: FakeStripeError

  constructor(fault: FakeStripeError, about: string = '') {
    super(about || fault.message)
    this.fault = about ? { ...fault, message: about } : fault
  }
}

const refused = (about: string): FakeStripeFault => new FakeStripeFault(FAKE_STRIPE_REFUSED, about)

export const found = <Thing>(thing: Thing | null | undefined): Thing => {
  if (!thing) throw new FakeStripeFault(FAKE_STRIPE_MISSING)
  return thing
}

const termsOf = (form: FakeStripeForm): FakeStripeTerms => ({
  default_payment_method: formText(form.default_payment_method) || null,
  ...(form.automatic_tax
    ? { automatic_tax: { enabled: formText(formNode(form.automatic_tax).enabled) === 'true' } }
    : {}),
})

const discountsOf = (form: FakeStripeForm): FakeStripeDiscount[] =>
  formNodes(form.discounts).map(({ coupon, discount, promotion_code }) => ({
    coupon: formText(coupon) || null,
    discount: formText(discount) || null,
    promotion_code: formText(promotion_code) || null,
  }))

const discountIdOf = ({ coupon, discount }: FakeStripeDiscount): string =>
  discount ?? `${FAKE_STRIPE_DISCOUNT}${coupon ?? ''}`

const subscriptionIdOf = ({ parent }: Pick<FakeStripeInvoice, 'parent'>): string =>
  parent?.subscription_details.subscription ?? ''

const lastEndOf = ({ items }: FakeStripeSubscription): number =>
  Math.max(...items.data.map((item) => item.current_period_end))

export const fakeStripeLife = (
  state: FakeStripeState,
  now: () => number,
  next: (prefix: string) => string,
): FakeStripeLife => {
  const ledger = fakeStripeLedger(state, next)
  const waiting = new Map<string, FakeStripeLine[]>()
  const processing = new Map<string, number>()
  const asking = new Set<string>()
  let playing: number | null = null

  const seconds = (): number => playing ?? Math.floor(now() / 1000)

  const tell = (type: string, object: object, before?: object): void => {
    state.events.push({
      id: next('evt'),
      object: 'event',
      type,
      created: seconds(),
      data: {
        object: structuredClone(object),
        ...(before ? { previous_attributes: before } : {}),
      },
    })
  }

  const subscriptionBy = (id: string): FakeStripeSubscription =>
    found(state.subscriptions.find((subscription) => subscription.id === id))

  const priceBy = (id: string): FakeStripePrice => {
    const price = found(ledger.priceOf(id))
    if (!price.active) throw refused('The price specified is inactive.')
    return price
  }

  const scheduleOf = ({ schedule }: FakeStripeSubscription): FakeStripeSchedule | null =>
    state.schedules.find(({ id }) => id === schedule) ?? null

  const customerBy = (id: string): FakeStripeCustomer =>
    found(state.customers.find((customer) => customer.id === id))

  const invoicesOf = ({ id }: FakeStripeSubscription): FakeStripeInvoice[] =>
    state.invoices.filter((invoice) => subscriptionIdOf(invoice) === id)

  const isLive = ({ status }: FakeStripeSubscription): boolean =>
    status !== STRIPE_SUBSCRIPTION_STATUSES.CANCELED

  const invoiceOf = (
    { id, customer, currency, metadata }: FakeStripeSubscription,
    reason: string,
    lines: FakeStripeLine[],
  ): FakeStripeInvoice => {
    const invoice: FakeStripeInvoice = {
      id: next('in'),
      object: 'invoice',
      number: null,
      created: seconds(),
      customer,
      currency,
      status: STRIPE_INVOICE_STATUSES.DRAFT,
      billing_reason: reason,
      attempted: false,
      attempt_count: 0,
      auto_advance: true,
      total: 0,
      amount_due: 0,
      amount_paid: 0,
      applied: 0,
      pre_payment_credit_notes_amount: 0,
      starting_balance: 0,
      ending_balance: null,
      next_payment_attempt: null,
      hosted_invoice_url: null,
      status_transitions: FAKE_STRIPE_NO_TURNS,
      total_taxes: null,
      metadata: {},
      parent: { subscription_details: { subscription: id, metadata: { ...metadata } } },
      lines: { object: 'list', data: lines },
      payments: { object: 'list', data: [] },
    }
    ledger.summed(invoice)
    return invoice
  }

  const invoiceKept = (
    subscription: FakeStripeSubscription,
    invoice: FakeStripeInvoice,
  ): FakeStripeInvoice => {
    if (subscription.status === STRIPE_SUBSCRIPTION_STATUSES.UNPAID) invoice.auto_advance = false
    state.invoices.push(invoice)
    subscription.latest_invoice = invoice.id
    tell(STRIPE_EVENTS.INVOICE_CREATED, invoice)
    return invoice
  }

  const waitedOf = ({ id }: FakeStripeSubscription): FakeStripeLine[] => {
    const credits = state.pending.filter((item) => subscriptionIdOf(item) === id)
    const lines = [...(waiting.get(id) ?? []), ...credits.map(({ line }) => line)]
    waiting.delete(id)
    state.pending = state.pending.filter((item) => !credits.includes(item))
    return lines
  }

  const closed = (invoice: FakeStripeInvoice): FakeStripeInvoice => {
    const holder = customerBy(invoice.customer)
    ledger.summed(invoice)
    invoice.number = next('INV')
    invoice.applied = invoice.total - invoice.amount_due
    invoice.starting_balance = holder.balance
    holder.balance += invoice.applied
    invoice.ending_balance = holder.balance
    invoice.hosted_invoice_url = `${FAKE_STRIPE_INVOICE_URL}${invoice.id}/${FAKE_STRIPE_INVOICE_SECRET}?s=ap`
    invoice.status_transitions = { finalized_at: seconds(), paid_at: null }
    return invoice
  }

  const byHand = (customer: string, amount: number, status: string): FakeStripeInvoice => {
    const invoice: FakeStripeInvoice = {
      id: next('in'),
      object: 'invoice',
      number: null,
      created: seconds(),
      customer,
      currency: 'usd',
      status,
      billing_reason: 'manual',
      attempted: false,
      attempt_count: 0,
      auto_advance: false,
      total: amount,
      amount_due: amount,
      amount_paid: 0,
      applied: 0,
      pre_payment_credit_notes_amount: 0,
      starting_balance: 0,
      ending_balance: null,
      next_payment_attempt: null,
      hosted_invoice_url: null,
      status_transitions: FAKE_STRIPE_NO_TURNS,
      total_taxes: null,
      metadata: {},
      parent: null,
      lines: {
        object: 'list',
        data: [
          {
            id: next('il'),
            object: 'line_item',
            amount,
            quantity: 1,
            period: { start: seconds(), end: seconds() },
            pricing: null,
            discount_amounts: null,
            taxes: null,
          },
        ],
      },
      payments: { object: 'list', data: [] },
    }
    state.invoices.push(invoice)
    return invoice
  }

  const isRefused = (customer: string, card: string | null): boolean => {
    const held = card ?? customerBy(customer).invoice_settings.default_payment_method
    return state.declines || held === null || held.startsWith(FAKE_STRIPE_BAD_CARD)
  }

  const isDeclined = ({ customer, default_payment_method }: FakeStripeSubscription): boolean =>
    isRefused(customer, default_payment_method)

  const settled = (invoice: FakeStripeInvoice): void => {
    processing.delete(invoice.id)
    asking.delete(invoice.id)
    if (!invoice.parent) return
    const subscription = subscriptionBy(subscriptionIdOf(invoice))
    if (!STRIPE_LATE_STATUSES.includes(subscription.status)) return
    const latest = invoicesOf(subscription).findLast(
      ({ status }) =>
        status !== STRIPE_INVOICE_STATUSES.VOID && status !== STRIPE_INVOICE_STATUSES.DRAFT,
    )
    if (latest && latest.status !== STRIPE_INVOICE_STATUSES.PAID) return
    subscription.status = STRIPE_SUBSCRIPTION_STATUSES.ACTIVE
    tell(STRIPE_EVENTS.CUSTOMER_SUBSCRIPTION_UPDATED, subscription)
  }

  const triedOnce = (invoice: FakeStripeInvoice): void => {
    invoice.attempted = true
    invoice.attempt_count = Math.max(1, invoice.attempt_count)
  }

  const paid = (invoice: FakeStripeInvoice): void => {
    const { customer, amount_due: amount } = invoice
    if (amount > 0) {
      const payment_intent = next('pi')
      state.charges.push({
        id: next('ch'),
        object: 'charge',
        customer,
        payment_intent,
        currency: invoice.currency,
        amount,
        amount_refunded: 0,
      })
      invoice.payments.data.push({ payment: { type: 'payment_intent', payment_intent } })
    }
    triedOnce(invoice)
    invoice.status = STRIPE_INVOICE_STATUSES.PAID
    invoice.amount_paid = amount
    invoice.next_payment_attempt = null
    invoice.status_transitions = { ...invoice.status_transitions, paid_at: seconds() }
    tell(STRIPE_EVENTS.INVOICE_PAID, invoice)
    settled(invoice)
  }

  const paymentRefused = (invoice: FakeStripeInvoice): void => {
    const subscription = subscriptionBy(subscriptionIdOf(invoice))
    const { UNPAID, PAST_DUE } = STRIPE_SUBSCRIPTION_STATUSES
    const status = state.givesUp ? UNPAID : PAST_DUE
    processing.delete(invoice.id)
    invoice.next_payment_attempt = state.givesUp ? null : seconds() + FAKE_STRIPE_RETRY_SECONDS
    if (state.asks) {
      asking.add(invoice.id)
      tell(STRIPE_EVENTS.INVOICE_PAYMENT_ACTION_REQUIRED, invoice)
    }
    tell(STRIPE_EVENTS.INVOICE_PAYMENT_FAILED, invoice)
    if (!isLive(subscription) || subscription.status === UNPAID) return
    if (subscription.status === status) return
    subscription.status = status
    tell(STRIPE_EVENTS.CUSTOMER_SUBSCRIPTION_UPDATED, subscription)
  }

  const tried = (invoice: FakeStripeInvoice): void => {
    const isHeldUp = state.asks || isDeclined(subscriptionBy(subscriptionIdOf(invoice)))
    if (isHeldUp) paymentRefused(invoice)
    else paid(invoice)
  }

  const triedAgain = (invoice: FakeStripeInvoice): void => {
    invoice.attempt_count += 1
    tried(invoice)
  }

  const slowly = ({ id }: FakeStripeInvoice): void => {
    asking.delete(id)
    processing.set(id, seconds() + FAKE_STRIPE_PROCESS_SECONDS)
  }

  const finalized = (invoice: FakeStripeInvoice): void => {
    closed(invoice)
    if (invoice.amount_due === 0) {
      paid(invoice)
      return
    }
    triedOnce(invoice)
    invoice.status = STRIPE_INVOICE_STATUSES.OPEN
    if (state.processes) slowly(invoice)
    else tried(invoice)
  }

  const begun = (
    form: FakeStripeForm,
    data: FakeStripeForm,
    asked: FakeStripeForm[],
  ): FakeStripeSubscription => {
    const at = seconds()
    const items = asked.map(({ price }) => ledger.enteredItem(priceBy(formText(price)), at, at))
    const subscription: FakeStripeSubscription = {
      id: next('sub'),
      object: 'subscription',
      status: STRIPE_SUBSCRIPTION_STATUSES.ACTIVE,
      customer: formText(form.customer),
      currency: 'usd',
      created: at,
      start_date: at,
      billing_cycle_anchor: at,
      billing_mode: { type: formText(formNode(data.billing_mode).type) },
      metadata: formWords(data.metadata),
      items: { object: 'list', data: items },
      schedule: null,
      latest_invoice: null,
      default_payment_method: formText(data.default_payment_method) || null,
      discounts: [],
      automatic_tax: termsOf(form).automatic_tax ?? { enabled: false },
      managed_payments: form.managed_payments ? { enabled: true } : null,
      cancel_at: null,
      cancel_at_period_end: false,
      canceled_at: null,
      ended_at: null,
      cancellation_details: null,
    }
    state.subscriptions.push(subscription)
    const lines = items
      .filter(({ price }) => !isMetered(price))
      .map((item) =>
        ledger.planLine(item.price, item.current_period_start, item.current_period_end),
      )
    const invoice = closed(
      invoiceKept(subscription, invoiceOf(subscription, STRIPE_FIRST_REASON, lines)),
    )
    tell(STRIPE_EVENTS.CUSTOMER_SUBSCRIPTION_CREATED, subscription)
    if (!state.delays) {
      paid(invoice)
      return subscription
    }
    triedOnce(invoice)
    invoice.status = STRIPE_INVOICE_STATUSES.OPEN
    return subscription
  }

  const opened = (session: FakeStripeThing): FakeStripeSubscription => {
    const form = session.asked as FakeStripeForm
    if (customerBy(formText(form.customer)).deleted) throw refused('The customer is gone.')
    const subscription = begun(
      form,
      { ...formNode(form.subscription_data), default_payment_method: next('pm') },
      formNodes(form.line_items),
    )
    session.status = 'complete'
    session.subscription = subscription.id
    tell(STRIPE_EVENTS.CHECKOUT_SESSION_COMPLETED, {
      id: session.id,
      object: session.object,
      customer: subscription.customer,
      subscription: subscription.id,
    })
    return subscription
  }

  const changeAsked = (
    subscription: FakeStripeSubscription,
    form: FakeStripeForm,
  ): FakeStripeChange => {
    const dated = formText(form.proration_date)
    if (dated && formText(formNode(form.billing_cycle_anchor).type) === 'now') {
      throw refused('You cannot specify `proration_date` when `billing_cycle_anchor=now`')
    }
    const at = Number(dated) || seconds()
    const [first] = subscription.items.data
    if (first && at < first.current_period_start) throw refused('Invalid proration date.')
    for (const { id, price } of formNodes(form.items)) {
      if (id && !subscription.items.data.some((item) => item.id === id)) throw refused('No such item.')
      if (price) priceBy(formText(price))
    }
    return ledger.changeOf(subscription, form, at)
  }

  const ahead = (subscription: FakeStripeSubscription): FakeStripeInvoice => {
    if (!isLive(subscription)) throw new FakeStripeFault(FAKE_STRIPE_NOTHING_AHEAD)
    const { id, customer, items, cancel_at, billing_cycle_anchor: anchor } = subscription
    const at = Math.min(...items.data.map((item) => item.current_period_end))
    const goesOn = cancel_at === null || cancel_at > at
    const due = items.data.filter((item) => item.current_period_end === at)
    const used = due
      .filter(({ price }) => isMetered(price))
      .map((item) => ledger.left(customer, item, item.current_period_end))
    const plans = due
      .filter(({ price }) => goesOn && !isMetered(price))
      .map(({ price }) => {
        const { end_date } = fakeStripePeriod(anchor, price.recurring.interval, at)
        return ledger.planLine(price, at, end_date)
      })
    return invoiceOf(subscription, 'upcoming', [...(waiting.get(id) ?? []), ...used, ...plans])
  }

  const previewed = (form: FakeStripeForm): FakeStripeInvoice => {
    const subscription = subscriptionBy(formText(form.subscription))
    if (form.subscription_details === undefined) return ahead(subscription)
    const details = formNode(form.subscription_details)
    if (details.cancel_at !== undefined && subscription.schedule) {
      throw refused('The subscription is managed by a schedule.')
    }
    const { lines } = changeAsked(subscription, details)
    const ends = subscription.cancel_at !== null && details.cancel_at === undefined
    const charged = lines.map((line) =>
      ends && !line.metered && line.amount > 0 ? { ...line, amount: 0 } : line,
    )
    return invoiceOf(subscription, 'upcoming', charged)
  }

  const itemsChanged = (subscription: FakeStripeSubscription, form: FakeStripeForm): void => {
    const change = changeAsked(subscription, form)
    const invoice = invoiceOf(subscription, 'subscription_update', change.lines)
    if (invoice.amount_due > 0 && isDeclined(subscription)) {
      throw new FakeStripeFault(FAKE_STRIPE_DECLINED)
    }
    subscription.items.data = change.items
    subscription.billing_cycle_anchor = change.anchor
    paid(closed(invoiceKept(subscription, invoice)))
  }

  const cancelTaken = (subscription: FakeStripeSubscription): void => {
    if (subscription.cancel_at_period_end) {
      for (const item of subscription.items.data) {
        const { interval } = item.price.recurring
        const { current_period_start: from } = item
        item.current_period_end = fakeStripePeriod(
          subscription.billing_cycle_anchor,
          interval,
          from,
        ).end_date
      }
    }
    Object.assign(subscription, { cancel_at: null, cancel_at_period_end: false, canceled_at: null })
  }

  const cancelSet = (subscription: FakeStripeSubscription, asked: string): void => {
    cancelTaken(subscription)
    if (!asked) return
    subscription.cancel_at =
      asked === FAKE_STRIPE_LAST_END ? lastEndOf(subscription) : Number(asked)
    subscription.canceled_at = seconds()
  }

  const cancelledByFlag = (subscription: FakeStripeSubscription): void => {
    cancelTaken(subscription)
    const { id, customer, metadata, items } = subscription
    const start = Math.min(...items.data.map((item) => item.current_period_end))
    for (const item of items.data.filter(({ current_period_end: end }) => end > start)) {
      const line = ledger.left(customer, item, start)
      state.pending.push({
        id: next('ii'),
        object: 'invoiceitem',
        customer,
        amount: line.amount,
        proration: true,
        period: { start, end: item.current_period_end },
        parent: { subscription_details: { subscription: id, metadata: { ...metadata } } },
        line,
      })
      item.current_period_end = start
    }
    Object.assign(subscription, {
      cancel_at: start,
      cancel_at_period_end: true,
      canceled_at: seconds(),
    })
  }

  const cancelAsked = (subscription: FakeStripeSubscription, form: FakeStripeForm): void => {
    if (form.cancel_at !== undefined) cancelSet(subscription, formText(form.cancel_at))
    if (form.cancel_at_period_end !== undefined) {
      if (formText(form.cancel_at_period_end) === 'true') cancelledByFlag(subscription)
      else cancelTaken(subscription)
    }
  }

  const cancelled = (subscription: FakeStripeSubscription, form: FakeStripeForm): void => {
    cancelAsked(subscription, form)
    tell(STRIPE_EVENTS.CUSTOMER_SUBSCRIPTION_UPDATED, subscription)
  }

  const changed = (subscription: FakeStripeSubscription, form: FakeStripeForm): void => {
    const card = formText(form.default_payment_method)
    const cardOnly = card !== '' && Object.keys(form).length === 1
    if (!isLive(subscription)) throw refused('A canceled subscription cannot be updated.')
    if (subscription.schedule && !cardOnly) {
      throw refused('The subscription is managed by a schedule.')
    }
    const before = structuredClone(subscription)
    try {
      if (card) subscription.default_payment_method = card
      if (form.discounts) subscription.discounts = discountsOf(form).map(discountIdOf)
      cancelAsked(subscription, form)
      if (form.items) itemsChanged(subscription, form)
    } catch (cause) {
      Object.assign(subscription, before)
      throw cause
    }
    subscription.metadata = { ...subscription.metadata, ...formWords(form.metadata) }
    tell(STRIPE_EVENTS.CUSTOMER_SUBSCRIPTION_UPDATED, subscription)
  }

  const scheduleReleased = (schedule: FakeStripeSchedule, keepsCancel: boolean): void => {
    const subscription = schedule.subscription && subscriptionBy(schedule.subscription)
    if (!subscription) throw refused('The schedule was released already.')
    schedule.status = 'released'
    schedule.released_subscription = subscription.id
    schedule.subscription = null
    schedule.current_phase = null
    subscription.schedule = null
    if (!keepsCancel) cancelTaken(subscription)
    tell(STRIPE_EVENTS.SUBSCRIPTION_SCHEDULE_RELEASED, schedule)
    tell(STRIPE_EVENTS.CUSTOMER_SUBSCRIPTION_UPDATED, subscription)
  }

  const ended = (subscription: FakeStripeSubscription): void => {
    const schedule = scheduleOf(subscription)
    if (schedule?.current_phase) {
      schedule.status = 'canceled'
      schedule.current_phase = null
      tell(STRIPE_EVENTS.SUBSCRIPTION_SCHEDULE_CANCELED, schedule)
    }
    subscription.status = STRIPE_SUBSCRIPTION_STATUSES.CANCELED
    subscription.canceled_at ??= seconds()
    subscription.ended_at = seconds()
    tell(STRIPE_EVENTS.CUSTOMER_SUBSCRIPTION_DELETED, subscription)
  }

  const collectingStopped = (subscription: FakeStripeSubscription): void => {
    for (const invoice of invoicesOf(subscription)) {
      if (!STRIPE_WAITING_INVOICES.includes(invoice.status)) continue
      invoice.auto_advance = false
      invoice.next_payment_attempt = null
    }
  }

  const endedByDate = (subscription: FakeStripeSubscription): void => {
    const lines = subscription.items.data
      .filter(({ price }) => isMetered(price))
      .map((item) => ledger.left(subscription.customer, item, seconds()))
    const last = [...waitedOf(subscription), ...lines]
    if (last.length > 0) {
      invoiceKept(subscription, invoiceOf(subscription, STRIPE_RENEWAL_REASON, last))
    }
    collectingStopped(subscription)
    ended(subscription)
  }

  const endedAtOnce = (subscription: FakeStripeSubscription, form: FakeStripeForm): void => {
    if (!isLive(subscription)) throw new FakeStripeFault(FAKE_STRIPE_MISSING)
    const prorates = formText(form.prorate) === 'true'
    const lines = subscription.items.data
      .filter(({ price }) => prorates || isMetered(price))
      .map((item) => ledger.left(subscription.customer, item, seconds()))
    const comment = formText(formNode(form.cancellation_details).comment)
    if (comment) subscription.cancellation_details = { comment }
    collectingStopped(subscription)
    if (formText(form.invoice_now) === 'true' && lines.length > 0) {
      const last = [...waitedOf(subscription), ...lines]
      invoiceKept(subscription, invoiceOf(subscription, STRIPE_RENEWAL_REASON, last))
    }
    ended(subscription)
  }

  const itemPlace = (id: string): [FakeStripeSubscription, FakeStripeItem] => {
    const subscription = found(
      state.subscriptions.find(({ items }) => items.data.some((item) => item.id === id)),
    )
    return [subscription, found(subscription.items.data.find((item) => item.id === id))]
  }

  const phaseItemsOf = ({ items }: FakeStripeSubscription): FakeStripePhaseItem[] =>
    items.data.map(({ price, quantity }) => ({
      price: price.id,
      ...(quantity === undefined ? {} : { quantity }),
      discounts: [],
    }))

  const itemsKept = (subscription: FakeStripeSubscription): void => {
    const schedule = scheduleOf(subscription)
    const from = schedule?.current_phase?.start_date
    const phase = schedule?.phases.find(({ start_date }) => start_date === from)
    if (schedule?.current_phase && phase) {
      phase.start_date = seconds()
      phase.items = phaseItemsOf(subscription)
      schedule.current_phase = { start_date: phase.start_date, end_date: phase.end_date }
      tell(STRIPE_EVENTS.SUBSCRIPTION_SCHEDULE_UPDATED, schedule)
    }
    tell(STRIPE_EVENTS.CUSTOMER_SUBSCRIPTION_UPDATED, subscription)
  }

  const usageWaits = ({ id, customer }: FakeStripeSubscription, item: FakeStripeItem): void => {
    if (!isMetered(item.price)) throw refused('The stand-in changes metered items only.')
    waiting.set(id, [...(waiting.get(id) ?? []), ledger.left(customer, item, seconds())])
  }

  const itemAdded = (form: FakeStripeForm): FakeStripeItem => {
    const subscription = subscriptionBy(formText(form.subscription))
    const price = priceBy(formText(form.price))
    const held = subscription.items.data
    if (held.some((item) => item.price.id === price.id)) throw refused('The price is there already.')
    const mixed = held.some((item) => item.price.recurring.interval !== price.recurring.interval)
    if (mixed && subscription.billing_mode.type !== FAKE_STRIPE_FLEXIBLE) {
      throw refused('Mixed intervals need the flexible billing mode.')
    }
    const item = ledger.enteredItem(price, subscription.billing_cycle_anchor, seconds())
    held.push(item)
    itemsKept(subscription)
    return item
  }

  const itemChanged = (id: string, form: FakeStripeForm): FakeStripeItem => {
    const [subscription, item] = itemPlace(id)
    const price = priceBy(formText(form.price))
    if (subscription.items.data.some((held) => held !== item && held.price.id === price.id)) {
      throw refused('The price is there already.')
    }
    usageWaits(subscription, item)
    item.price = price
    item.current_period_start = seconds()
    itemsKept(subscription)
    return item
  }

  const itemGone = (id: string, form: FakeStripeForm): FakeStripeItem => {
    const [subscription, item] = itemPlace(id)
    if (formText(form.proration_behavior) !== 'none') usageWaits(subscription, item)
    subscription.items.data = subscription.items.data.filter((held) => held !== item)
    itemsKept(subscription)
    return item
  }

  const termsTaken = (
    subscription: FakeStripeSubscription,
    { default_settings: usual }: FakeStripeSchedule,
    phase: FakeStripePhase,
  ): void => {
    subscription.discounts = phase.discounts.map(discountIdOf)
    if (subscription.managed_payments) return
    subscription.default_payment_method =
      phase.default_payment_method ?? usual.default_payment_method
    subscription.automatic_tax = phase.automatic_tax ??
      usual.automatic_tax ?? { enabled: false }
  }

  const scheduleMade = (form: FakeStripeForm): FakeStripeSchedule => {
    const subscription = subscriptionBy(formText(form.from_subscription))
    if (!isLive(subscription)) throw refused('The subscription is canceled.')
    if (subscription.schedule) throw refused('The subscription has a schedule already.')
    if (subscription.cancel_at || subscription.cancel_at_period_end) {
      throw refused('The subscription is set to cancel.')
    }
    const plan = found(subscription.items.data.find(({ price }) => !isMetered(price)))
    const span = { start_date: plan.current_period_start, end_date: plan.current_period_end }
    const schedule: FakeStripeSchedule = {
      id: next('sub_sched'),
      object: 'subscription_schedule',
      status: 'active',
      end_behavior: 'release',
      customer: subscription.customer,
      subscription: subscription.id,
      released_subscription: null,
      default_settings: { default_payment_method: null, automatic_tax: { enabled: false } },
      current_phase: span,
      phases: [
        {
          ...span,
          default_payment_method: subscription.default_payment_method,
          automatic_tax: subscription.automatic_tax,
          items: phaseItemsOf(subscription),
          discounts: subscription.discounts.map((discount) => ({
            coupon: null,
            discount,
            promotion_code: null,
          })),
          metadata: {},
          billing_cycle_anchor: null,
        },
      ],
    }
    state.schedules.push(schedule)
    subscription.schedule = schedule.id
    tell(STRIPE_EVENTS.CUSTOMER_SUBSCRIPTION_UPDATED, subscription)
    return schedule
  }

  const phaseOf = (form: FakeStripeForm, before: FakeStripePhase | null): FakeStripePhase => {
    const start = Number(formText(form.start_date)) || (before?.end_date ?? 0)
    const duration = formNode(form.duration)
    const items = formNodes(form.items).map((item) => {
      const { price, quantity } = item
      const metered = isMetered(priceBy(formText(price)))
      if (metered && quantity !== undefined) throw refused('A metered price has no quantity.')
      return {
        price: formText(price),
        ...(metered ? {} : { quantity: Number(formText(quantity) || 1) }),
        discounts: discountsOf(item),
      }
    })
    if (before && start !== before.end_date) throw refused('The phases do not follow each other.')
    return {
      ...termsOf(form),
      start_date: start,
      end_date:
        Number(formText(form.end_date)) ||
        fakeStripePeriod(start, formText(duration.interval), start).end_date,
      items,
      discounts: discountsOf(form),
      metadata: formWords(form.metadata),
      billing_cycle_anchor: formText(form.billing_cycle_anchor) || null,
    }
  }

  const phasesChanged = (schedule: FakeStripeSchedule, form: FakeStripeForm): void => {
    const at = seconds()
    const phases: FakeStripePhase[] = []
    for (const phase of formNodes(form.phases)) phases.push(phaseOf(phase, phases.at(-1) ?? null))
    if (phases[0]?.start_date !== schedule.current_phase?.start_date) {
      throw refused('The start of the current phase cannot be changed.')
    }
    const current = found(phases.find(({ start_date, end_date }) => start_date <= at && at < end_date))
    schedule.phases = phases
    schedule.current_phase = { start_date: current.start_date, end_date: current.end_date }
  }

  const scheduleChanged = (schedule: FakeStripeSchedule, form: FakeStripeForm): void => {
    const subscription = subscriptionBy(schedule.subscription ?? '')
    const terms = termsOf(formNode(form.default_settings))
    if (form.default_settings && subscription.managed_payments) {
      throw refused('Managed Payments sets the card and the tax by itself.')
    }
    if (form.phases) phasesChanged(schedule, form)
    schedule.default_settings.default_payment_method =
      terms.default_payment_method ?? schedule.default_settings.default_payment_method
    schedule.default_settings.automatic_tax =
      terms.automatic_tax ?? schedule.default_settings.automatic_tax
    schedule.end_behavior = formText(form.end_behavior) || schedule.end_behavior
    const from = schedule.current_phase?.start_date
    termsTaken(subscription, schedule, found(schedule.phases.find((phase) => phase.start_date === from)))
    tell(STRIPE_EVENTS.SUBSCRIPTION_SCHEDULE_UPDATED, schedule)
    tell(STRIPE_EVENTS.CUSTOMER_SUBSCRIPTION_UPDATED, subscription)
  }

  const phaseTurned = (schedule: FakeStripeSchedule): void => {
    const at = seconds()
    const subscription = subscriptionBy(schedule.subscription ?? '')
    const later = schedule.phases.find((phase) => phase.start_date === at)
    if (!later) {
      scheduleReleased(schedule, true)
      return
    }
    termsTaken(subscription, schedule, later)
    const { customer, items } = subscription
    if (later.billing_cycle_anchor === 'phase_start') subscription.billing_cycle_anchor = at
    const used = items.data
      .filter(({ price }) => isMetered(price))
      .map((item) => ledger.left(customer, item, at))
    subscription.items.data = later.items.map(({ price }) =>
      ledger.enteredItem(priceBy(price), subscription.billing_cycle_anchor, at),
    )
    subscription.metadata = { ...subscription.metadata, ...later.metadata }
    schedule.current_phase = { start_date: later.start_date, end_date: later.end_date }
    const plans = subscription.items.data
      .filter(({ price }) => !isMetered(price))
      .map((item) =>
        ledger.planLine(item.price, item.current_period_start, item.current_period_end),
      )
    invoiceKept(
      subscription,
      invoiceOf(subscription, STRIPE_RENEWAL_REASON, [...used, ...plans]),
    )
    tell(STRIPE_EVENTS.CUSTOMER_SUBSCRIPTION_UPDATED, subscription)
  }

  const renewed = (subscription: FakeStripeSubscription): void => {
    const at = seconds()
    const due = subscription.items.data.filter((item) => item.current_period_end <= at)
    if (due.length === 0) return
    const lines = due.map((item) => ledger.rolled(subscription, item, at))
    const all = [...waitedOf(subscription), ...lines]
    invoiceKept(subscription, invoiceOf(subscription, STRIPE_RENEWAL_REASON, all))
    tell(STRIPE_EVENTS.CUSTOMER_SUBSCRIPTION_UPDATED, subscription)
  }

  const paidNow = (invoice: FakeStripeInvoice, card: string): void => {
    if (invoice.status !== STRIPE_INVOICE_STATUSES.OPEN) throw refused('The invoice is not open.')
    const usual = invoice.parent
      ? subscriptionBy(subscriptionIdOf(invoice)).default_payment_method
      : null
    if (isRefused(invoice.customer, card || usual)) throw new FakeStripeFault(FAKE_STRIPE_DECLINED)
    if (state.processes) slowly(invoice)
    else paid(invoice)
  }

  const voided = (invoice: FakeStripeInvoice): void => {
    if (invoice.status !== STRIPE_INVOICE_STATUSES.OPEN) throw refused('The invoice is not open.')
    invoice.status = STRIPE_INVOICE_STATUSES.VOID
    customerBy(invoice.customer).balance -= invoice.applied
    tell(STRIPE_EVENTS.INVOICE_VOIDED, invoice)
    settled(invoice)
  }

  const writtenOff = (invoice: FakeStripeInvoice): void => {
    if (invoice.status !== STRIPE_INVOICE_STATUSES.OPEN) throw refused('The invoice is not open.')
    invoice.status = STRIPE_INVOICE_STATUSES.UNCOLLECTIBLE
    tell(STRIPE_EVENTS.INVOICE_MARKED_UNCOLLECTIBLE, invoice)
  }

  const inProcess = (invoiceId: string): boolean => processing.has(invoiceId)

  const asksFor = (invoiceId: string): boolean => asking.has(invoiceId)

  const credited = (invoice: FakeStripeInvoice, form: FakeStripeForm): void => {
    if (invoice.status !== STRIPE_INVOICE_STATUSES.OPEN) throw refused('The invoice is not open.')
    const amount = formNodes(form.lines).reduce((sum, { invoice_line_item, amount: part }) => {
      const line = found(invoice.lines.data.find(({ id }) => id === formText(invoice_line_item)))
      const credit = Number(formText(part))
      if (Math.abs(credit) > Math.abs(line.amount)) throw refused('The credit is too large.')
      const along = ((taxOn(line) - offOf(line)) * credit) / (line.amount || 1)
      return sum + credit + Math.round(along)
    }, 0)
    const taken = Math.min(amount, invoice.amount_due)
    const given = Number(formText(form.credit_amount)) || 0
    if (amount <= 0 || given !== amount - taken) throw refused('The credit does not fit.')
    invoice.amount_due -= taken
    invoice.pre_payment_credit_notes_amount += taken
    customerBy(invoice.customer).balance -= given
    if (invoice.amount_due === 0) paid(invoice)
  }

  const carded = (customer: FakeStripeCustomer, card: string): void => {
    const { default_payment_method } = customer.invoice_settings
    if (default_payment_method === card) return
    customer.invoice_settings.default_payment_method = card
    tell(STRIPE_EVENTS.CUSTOMER_UPDATED, customer, { invoice_settings: { default_payment_method } })
  }

  const mailed = (customer: FakeStripeCustomer, address: string): void => {
    const { email } = customer
    if (email === address) return
    customer.email = address
    tell(STRIPE_EVENTS.CUSTOMER_UPDATED, customer, { email })
  }

  const isWaiting = ({ status, auto_advance, customer }: FakeStripeInvoice): boolean =>
    status === STRIPE_INVOICE_STATUSES.DRAFT && auto_advance && !customerBy(customer).deleted

  const nextAt = (): number | null => {
    const moments = [
      ...state.subscriptions.filter(isLive).flatMap((subscription) => [
        ...subscription.items.data.map((item) => item.current_period_end),
        ...(subscription.cancel_at ? [subscription.cancel_at] : []),
      ]),
      ...state.schedules.flatMap(({ current_phase }) =>
        current_phase ? [current_phase.end_date] : [],
      ),
      ...state.invoices
        .filter(isWaiting)
        .map(({ created }) => created + FAKE_STRIPE_DRAFT_SECONDS),
      ...processing.values(),
    ]
    return moments.length > 0 ? Math.min(...moments) : null
  }

  const played = (subscription: FakeStripeSubscription, at: number): void => {
    const [plan] = subscription.items.data
    const ends =
      subscription.cancel_at ??
      (subscription.cancel_at_period_end ? (plan?.current_period_end ?? null) : null)
    if (ends !== null && ends <= at) {
      endedByDate(subscription)
      return
    }
    const schedule = scheduleOf(subscription)
    if (schedule?.current_phase && schedule.current_phase.end_date <= at) phaseTurned(schedule)
    renewed(subscription)
  }

  const turns = (): void => {
    const until = Math.floor(now() / 1000)
    for (let at = nextAt(); at !== null && at <= until; at = nextAt()) {
      playing = at
      for (const subscription of state.subscriptions.filter(isLive)) played(subscription, at)
      const ready = state.invoices.filter(
        (invoice) =>
          isWaiting(invoice) && invoice.created + FAKE_STRIPE_DRAFT_SECONDS <= (at ?? 0),
      )
      for (const invoice of ready) finalized(invoice)
      const over = state.invoices.filter(({ id }) => (processing.get(id) ?? Infinity) <= (at ?? 0))
      for (const invoice of over) tried(invoice)
    }
    playing = null
  }

  return {
    seconds,
    tell,
    opened,
    begun,
    paidNow,
    voided,
    writtenOff,
    inProcess,
    asksFor,
    slowly,
    triedAgain,
    byHand,
    previewed,
    changed,
    ended,
    endedAtOnce,
    cancelled,
    credited,
    carded,
    mailed,
    itemAdded,
    itemChanged,
    itemGone,
    scheduleMade,
    scheduleChanged,
    scheduleReleased,
    paid,
    nextAt,
    turns,
  }
}
