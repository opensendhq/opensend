import {
  FAKE_STRIPE_CARD,
  FAKE_STRIPE_CLOCK_READY,
  FAKE_STRIPE_COLOR,
  FAKE_STRIPE_FLEXIBLE,
  FAKE_STRIPE_HOOK_SECRET,
  FAKE_STRIPE_PAY_URL,
  FAKE_STRIPE_PORTAL_URL,
  FAKE_STRIPE_REFUSED,
  FAKE_STRIPE_REPORT_AHEAD_S,
  FAKE_STRIPE_REPORT_OLD_S,
  FAKE_STRIPE_TEXT_MAX,
  FAKE_STRIPE_TOLD_ALREADY,
  FAKE_STRIPE_UNMANAGED,
} from '#api/constants/fake-stripe'
import { FAKE_STRIPE_PATHS } from '#api/constants/fake-stripe-paths'
import {
  STRIPE_INVOICE_STATUSES,
  STRIPE_METER_CUSTOMER,
  STRIPE_METER_VALUE,
  STRIPE_PAYMENT_ASKS,
  STRIPE_PAYMENT_DONE,
  STRIPE_PAYMENT_GOES,
  STRIPE_SUBSCRIPTION_STATUSES,
  STRIPE_USAGE_TYPES,
} from '#api/constants/stripe'
import {
  formNode,
  formNodes,
  formText,
  formTexts,
  formWords,
} from '#api/testing/fake-stripe-form'
import { FakeStripeFault, found } from '#api/testing/fake-stripe-life'
import type {
  FakeStripeAsk,
  FakeStripeInvoice,
  FakeStripeLife,
  FakeStripeList,
  FakeStripePaid,
  FakeStripePrice,
  FakeStripeState,
  FakeStripeSubscription,
  FakeStripeThing,
} from '#api/types/interfaces/fake-stripe'
import type { FakeStripeForm, FakeStripeRoute, FakeStripeValue } from '#api/types/types/fake-stripe'

const refused = (about: string): FakeStripeFault => new FakeStripeFault(FAKE_STRIPE_REFUSED, about)

const listed = (things: object[], { form }: FakeStripeAsk): FakeStripeList => {
  const limit = Number(formText(form.limit))
  return {
    object: 'list',
    data: things.toReversed().slice(0, limit),
    has_more: things.length > limit,
  }
}

const plainOf = (value: FakeStripeValue): unknown => {
  if (Array.isArray(value)) return value.map(plainOf)
  if (typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([name, entry]) => [name, plainOf(entry)]))
  }
  if (value === 'true') return true
  return value === 'false' ? false : value
}

const fieldsOf = (form: FakeStripeForm): Record<string, unknown> =>
  Object.fromEntries(Object.entries(form).map(([name, value]) => [name, plainOf(value)]))

export const fakeStripeRoutes = (
  state: FakeStripeState,
  life: FakeStripeLife,
  next: (prefix: string) => string,
): FakeStripeRoute[] => {
  const thingIn = (things: FakeStripeThing[], id: string): FakeStripeThing =>
    found(things.find((thing) => thing.id === id))

  const customerKnown = (id: string): string =>
    found(state.customers.find((customer) => customer.id === id && !customer.deleted)).id

  const customerEver = (id: string): string =>
    found(state.customers.find((customer) => customer.id === id)).id

  const subscriptionIn = (id: string): FakeStripeSubscription =>
    found(state.subscriptions.find((subscription) => subscription.id === id))

  const invoiceIn = (id: string): FakeStripeInvoice =>
    found(state.invoices.find((invoice) => invoice.id === id))

  const invoiceShown = (invoice: FakeStripeInvoice, expand: string[]): object => {
    const { payments, lines, applied: _applied, ...shown } = invoice
    const data = lines.data.map(({ metered: _metered, ...line }) => line)
    return {
      ...shown,
      amount_remaining: shown.status === STRIPE_INVOICE_STATUSES.PAID ? 0 : shown.amount_due,
      total: shown.total,
      lines: { ...lines, data },
      ...(expand.includes('data.payments') ? { payments } : {}),
    }
  }

  const cardShown = (id: string): object => ({
    id,
    object: 'payment_method',
    type: 'card',
    card: state.wallet[id] ?? FAKE_STRIPE_CARD,
  })

  const customerCarded = (id: string): object => {
    const customer = found(state.customers.find((held) => held.id === id))
    const { default_payment_method: card } = customer.invoice_settings
    return {
      ...customer,
      invoice_settings: { default_payment_method: card && cardShown(card) },
    }
  }

  const subscriptionShown = (
    subscription: FakeStripeSubscription,
    expand: string[] = [],
  ): object => ({
    ...subscription,
    ...(expand.includes('default_payment_method') && subscription.default_payment_method
      ? { default_payment_method: cardShown(subscription.default_payment_method) }
      : {}),
    ...(expand.includes('customer.invoice_settings.default_payment_method')
      ? { customer: customerCarded(subscription.customer) }
      : {}),
    ...(expand.includes('schedule')
      ? { schedule: state.schedules.find(({ id }) => id === subscription.schedule) ?? null }
      : {}),
    ...(expand.includes('latest_invoice') && subscription.latest_invoice
      ? { latest_invoice: invoiceShown(invoiceIn(subscription.latest_invoice), []) }
      : {}),
  })

  const made = (things: FakeStripeThing[], prefix: string, object: string, born: object) =>
    ({ form }: FakeStripeAsk): object => {
      const id = formText(form.id) || next(prefix)
      if (things.some((thing) => thing.id === id)) throw refused('It exists already.')
      const thing: FakeStripeThing = { ...born, ...fieldsOf(form), id, object }
      things.push(thing)
      return thing
    }

  const sessionShown = ({ asked: _asked, ...shown }: FakeStripeThing): object => shown

  const changed = (things: FakeStripeThing[]) =>
    ({ id, form }: FakeStripeAsk): object => Object.assign(thingIn(things, id), fieldsOf(form))

  const priceMade = ({ form }: FakeStripeAsk): object => {
    const recurring = formNode(form.recurring)
    const metered = formText(recurring.usage_type) === STRIPE_USAGE_TYPES.METERED
    const amount = formText(form.unit_amount_decimal)
    const key = formText(form.lookup_key) || null
    const holder = state.prices.find((price) => key !== null && price.lookup_key === key)
    thingIn(state.products, formText(form.product))
    if (metered) thingIn(state.meters, formText(recurring.meter))
    if (holder && formText(form.transfer_lookup_key) !== 'true') {
      throw refused('A price uses that lookup key already.')
    }
    if (holder) holder.lookup_key = null
    const price: FakeStripePrice = {
      id: next('price'),
      object: 'price',
      active: true,
      product: formText(form.product),
      currency: formText(form.currency),
      unit_amount: Number.isInteger(Number(amount)) ? Number(amount) : null,
      unit_amount_decimal: amount,
      recurring: {
        interval: formText(recurring.interval),
        usage_type: formText(recurring.usage_type),
        meter: formText(recurring.meter) || null,
      },
      tax_behavior: formText(form.tax_behavior),
      lookup_key: key,
      metadata: formWords(form.metadata),
    }
    state.prices.push(price)
    return price
  }

  const used = ({ form }: FakeStripeAsk): object => {
    const at = Number(formText(form.timestamp))
    const event_name = formText(form.event_name)
    const identifier = formText(form.identifier)
    const payload = formNode(form.payload)
    const now = life.seconds()
    found(state.meters.find((meter) => meter.event_name === event_name))
    if (at < now - FAKE_STRIPE_REPORT_OLD_S || at > now + FAKE_STRIPE_REPORT_AHEAD_S) {
      throw refused('The timestamp is out of range.')
    }
    if (state.uses.some((use) => use.identifier === identifier)) {
      throw new FakeStripeFault(
        FAKE_STRIPE_TOLD_ALREADY,
        `${FAKE_STRIPE_TOLD_ALREADY.message} ${identifier}.`,
      )
    }
    state.uses.push({
      identifier,
      event_name,
      customer: formText(payload[STRIPE_METER_CUSTOMER]),
      value: Number(formText(payload[STRIPE_METER_VALUE])),
      at,
    })
    return { object: 'billing.meter_event', identifier, event_name, timestamp: at }
  }

  const sessionMade = ({ form }: FakeStripeAsk): object => {
    const managed = formText(formNode(form.managed_payments).enabled) === 'true'
    const billing = formNode(formNode(form.subscription_data).billing_mode)
    const message = formText(formNode(formNode(form.custom_text).submit).message)
    const { background_color: ground, button_color: button } = formNode(form.branding_settings)
    const prices = formNodes(form.line_items).map(({ price, quantity }) => {
      const held = found(state.prices.find(({ id }) => id === formText(price)))
      const metered = held.recurring.usage_type === STRIPE_USAGE_TYPES.METERED
      if (!held.active) throw refused('The price specified is inactive.')
      if (metered && quantity !== undefined) throw refused('A metered price has no quantity.')
      return held
    })
    if (new Set(prices.map(({ recurring }) => recurring.interval)).size !== 1) {
      throw refused('Checkout does not support mixed intervals.')
    }
    if (message.length > FAKE_STRIPE_TEXT_MAX) throw refused('The text is too long.')
    if ([ground, button].some((color) => color && !FAKE_STRIPE_COLOR.test(formText(color)))) {
      throw refused('The color value must be a 6-digit hex code.')
    }
    if (managed && FAKE_STRIPE_UNMANAGED.some((name) => form[name] !== undefined)) {
      throw refused('Managed Payments does not support that parameter.')
    }
    if (formText(billing.type) !== FAKE_STRIPE_FLEXIBLE) throw refused('The billing mode is old.')
    const id = next('cs')
    const session: FakeStripeThing = {
      id,
      object: 'checkout.session',
      created: life.seconds(),
      status: 'open',
      url: `${FAKE_STRIPE_PAY_URL}${id}`,
      customer: customerKnown(formText(form.customer)),
      asked: form,
    }
    state.sessions.push(session)
    return sessionShown(session)
  }

  const sessionExpired = ({ id }: FakeStripeAsk): object => {
    const session = thingIn(state.sessions, id)
    if (session.status !== 'open') throw refused('Only open sessions can be expired.')
    return sessionShown(Object.assign(session, { status: 'expired', url: null }))
  }

  const portalOpened = ({ form }: FakeStripeAsk): object => {
    const configuration = formText(form.configuration)
    if (configuration) thingIn(state.portals, configuration)
    return {
      id: next('bps'),
      object: 'billing_portal.session',
      url: `${FAKE_STRIPE_PORTAL_URL}${customerKnown(formText(form.customer))}`,
    }
  }

  const customerMade = ({ form }: FakeStripeAsk): object => {
    const customer = {
      id: next('cus'),
      object: 'customer',
      created: life.seconds(),
      email: formText(form.email) || null,
      name: formText(form.name) || null,
      address: null,
      metadata: formWords(form.metadata),
      balance: 0,
      invoice_settings: {
        default_payment_method:
          formText(formNode(form.invoice_settings).default_payment_method) || null,
      },
    }
    state.customers.push(customer)
    return customer
  }

  const customerChanged = ({ id, form }: FakeStripeAsk): object => {
    const customer = found(state.customers.find((held) => held.id === id && !held.deleted))
    const card = formText(formNode(form.invoice_settings).default_payment_method)
    if (card) life.carded(customer, card)
    const email = formText(form.email)
    if (email) life.mailed(customer, email)
    return customer
  }

  const customerShown = (id: string): object => {
    const { object, deleted, ...customer } = found(state.customers.find((held) => held.id === id))
    return deleted ? { id, object, deleted } : { ...customer, object }
  }

  const customerGone = ({ id }: FakeStripeAsk): object => {
    found(state.customers.find((held) => held.id === id && !held.deleted)).deleted = true
    for (const subscription of state.subscriptions) {
      if (subscription.customer !== id) continue
      if (subscription.status !== STRIPE_SUBSCRIPTION_STATUSES.CANCELED) life.ended(subscription)
    }
    return customerShown(id)
  }

  const subscriptionBegun = ({ form, expand }: FakeStripeAsk): object => {
    customerKnown(formText(form.customer))
    return subscriptionShown(life.begun(form, form, formNodes(form.items)), expand)
  }

  const clockShown = (id: string): object => ({
    id,
    object: 'test_helpers.test_clock',
    frozen_time: state.frozen,
    status: FAKE_STRIPE_CLOCK_READY,
  })

  const clockSet = (id: string, { form }: FakeStripeAsk): object => {
    const at = Number(formText(form.frozen_time))
    if (state.frozen !== null && at <= state.frozen) throw refused('A clock goes forward only.')
    state.frozen = at
    life.turns()
    return clockShown(id)
  }

  const clockGone = ({ id }: FakeStripeAsk): object => {
    state.frozen = null
    for (const customer of state.customers) customer.deleted = true
    return { id, object: 'test_helpers.test_clock', deleted: true }
  }

  const summariesOf = ({ id, form }: FakeStripeAsk): object => {
    const { event_name } = thingIn(state.meters, id)
    const [from, to] = [form.start_time, form.end_time].map((at) => Number(formText(at)))
    if (from % 60 !== 0 || to % 60 !== 0) throw refused('The times are not whole minutes.')
    const uses = state.uses.filter(
      (use) =>
        use.event_name === event_name &&
        use.customer === formText(form.customer) &&
        use.at >= from &&
        use.at < to,
    )
    const aggregated_value = uses.reduce((sum, { value }) => sum + value, 0)
    return { object: 'list', data: uses.length > 0 ? [{ aggregated_value }] : [], has_more: false }
  }

  const eventsOf = (ask: FakeStripeAsk): object => {
    const types = new Set([...formTexts(ask.form.types), formText(ask.form.type)])
    const late = formText(ask.form.delivery_success) === 'false'
    return listed(
      state.events.filter(({ type }) => types.has(type) && (!late || state.undelivered)),
      ask,
    )
  }

  const subscriptionsOf = (ask: FakeStripeAsk): object => {
    const customer = customerEver(formText(ask.form.customer))
    const every = formText(ask.form.status) === 'all'
    const held = state.subscriptions.filter(
      (subscription) =>
        subscription.customer === customer &&
        (every || subscription.status !== STRIPE_SUBSCRIPTION_STATUSES.CANCELED),
    )
    return listed(
      held.map((subscription) => subscriptionShown(subscription)),
      ask,
    )
  }

  const invoicesOf = (ask: FakeStripeAsk): object => {
    const { customer, subscription, status } = ask.form
    if (customer) customerEver(formText(customer))
    const held = state.invoices.filter(
      (invoice) =>
        (!customer || invoice.customer === formText(customer)) &&
        (!subscription ||
          invoice.parent?.subscription_details.subscription === formText(subscription)) &&
        (!status || invoice.status === formText(status)),
    )
    return listed(
      held.map((invoice) => invoiceShown(invoice, ask.expand)),
      ask,
    )
  }

  const invoiceChanged = ({ id, form }: FakeStripeAsk): object => {
    const invoice = invoiceIn(id)
    if (form.auto_advance !== undefined) {
      invoice.auto_advance = formText(form.auto_advance) === 'true'
    }
    invoice.metadata = { ...invoice.metadata, ...formWords(form.metadata) }
    return invoiceShown(invoice, [])
  }

  const invoiceVoided = ({ id }: FakeStripeAsk): object => {
    const invoice = invoiceIn(id)
    life.voided(invoice)
    return invoiceShown(invoice, [])
  }

  const creditMade = ({ form }: FakeStripeAsk): object => {
    const invoice = invoiceIn(formText(form.invoice))
    life.credited(invoice, form)
    return { id: next('cn'), object: 'credit_note', invoice: invoice.id }
  }

  const invoicePaidBy = (intent: string): FakeStripeInvoice[] =>
    state.invoices.filter(({ payments }) =>
      payments.data.some(({ payment }) => payment.payment_intent === intent),
    )

  const openStateOf = (id: string): string => {
    if (life.inProcess(id)) return STRIPE_PAYMENT_GOES
    return life.asksFor(id) ? STRIPE_PAYMENT_ASKS : 'requires_payment_method'
  }

  const paymentsOf = (ask: FakeStripeAsk): object => {
    const asked = formText(formNode(ask.form.payment).payment_intent)
    const [match] = asked ? invoicePaidBy(asked) : [invoiceIn(formText(ask.form.invoice))]
    if (!match) return listed([], ask)
    const { id, status, payments, amount_due: amount } = match
    const isOpen = status === STRIPE_INVOICE_STATUSES.OPEN
    const made: FakeStripePaid = { type: 'payment_intent', payment_intent: `pi_of_${id}` }
    const { shows } = state
    const intentOf = (intent: string): object => ({
      id: intent,
      object: 'payment_intent',
      amount,
      status: isOpen ? openStateOf(id) : STRIPE_PAYMENT_DONE,
      ...(shows
        ? {
            presentment_details: {
              presentment_amount: Math.round(amount * shows.rate),
              presentment_currency: shows.currency,
            },
          }
        : {}),
    })
    const shown = (isOpen ? [{ payment: made }] : payments.data).map(({ payment }) => ({
      id: `inpay_of_${payment.payment_intent}`,
      object: 'invoice_payment',
      invoice: id,
      payment: ask.expand.includes('data.payment.payment_intent')
        ? { ...payment, payment_intent: intentOf(payment.payment_intent) }
        : payment,
    }))
    return listed(shown, ask)
  }

  const pendingOf = (ask: FakeStripeAsk): object => {
    if (formText(ask.form.pending) !== 'true') throw refused('The stand-in has pending items only.')
    const customer = customerEver(formText(ask.form.customer))
    const held = state.pending.filter((item) => item.customer === customer)
    return listed(
      held.map(({ line: _line, ...shown }) => shown),
      ask,
    )
  }

  const pendingGone = ({ id }: FakeStripeAsk): object => {
    const gone = found(state.pending.find((item) => item.id === id))
    state.pending = state.pending.filter((item) => item !== gone)
    return { id, object: gone.object, deleted: true }
  }

  const pricesOf = (ask: FakeStripeAsk): object => {
    const keys = formTexts(ask.form.lookup_keys)
    if (keys.length > 10) throw refused('At most 10 lookup keys can be given.')
    return listed(
      state.prices.filter((price) => price.active && keys.includes(price.lookup_key ?? '')),
      ask,
    )
  }

  const hookBorn = made(state.hooks, 'we', 'webhook_endpoint', { status: 'enabled' })

  const hookMade = (ask: FakeStripeAsk): object => ({
    ...hookBorn(ask),
    secret: FAKE_STRIPE_HOOK_SECRET,
  })

  const hookChanged = ({ id, form }: FakeStripeAsk): object => {
    const { disabled, ...rest } = fieldsOf(form)
    return Object.assign(thingIn(state.hooks, id), rest, disabled === false ? { status: 'enabled' } : {})
  }

  const scheduleIn = (id: string) => found(state.schedules.find((schedule) => schedule.id === id))

  const paths = FAKE_STRIPE_PATHS

  return [
    [
      'GET',
      paths.ACCOUNT,
      () => ({
        id: 'acct_1',
        object: 'account',
        charges_enabled: state.charges_enabled,
        settings: { branding: state.branding },
      }),
    ],
    ['GET', paths.TAX_SETTINGS, () => ({ object: 'tax.settings', status: state.tax })],
    ['GET', paths.EVENTS, eventsOf],
    [
      'GET',
      paths.PRODUCTS,
      (ask) =>
        listed(
          state.products.filter(({ id }) => formTexts(ask.form.ids).includes(id)),
          ask,
        ),
    ],
    ['POST', paths.PRODUCTS, made(state.products, 'prod', 'product', { active: true })],
    ['POST', paths.PRODUCT, changed(state.products)],
    ['GET', paths.PRICES, pricesOf],
    ['POST', paths.PRICES, priceMade],
    ['GET', paths.METERS, (ask) => listed(state.meters, ask)],
    ['POST', paths.METERS, made(state.meters, 'mtr', 'billing.meter', { status: 'active' })],
    ['GET', paths.METER_SUMMARIES, summariesOf],
    ['POST', paths.METER_EVENTS, used],
    ['POST', paths.CLOCKS, (ask) => clockSet(next('clock'), ask)],
    ['GET', paths.CLOCK, ({ id }) => clockShown(id)],
    ['POST', paths.CLOCK_ADVANCE, (ask) => clockSet(ask.id, ask)],
    ['DELETE', paths.CLOCK, clockGone],
    ['POST', paths.CARD_ATTACH, ({ id }) => ({ id: `${id}${next('')}`, object: 'payment_method' })],
    ['POST', paths.CUSTOMERS, customerMade],
    ['POST', paths.CUSTOMER, customerChanged],
    ['DELETE', paths.CUSTOMER, customerGone],
    ['GET', paths.CUSTOMER, ({ id }) => customerShown(id)],
    [
      'GET',
      paths.CHARGES,
      (ask) =>
        listed(
          state.charges.filter(({ customer }) => customer === formText(ask.form.customer)),
          ask,
        ),
    ],
    [
      'GET',
      paths.SESSIONS,
      (ask) =>
        listed(
          state.sessions
            .filter(
              ({ customer, status }) =>
                customer === formText(ask.form.customer) && status === formText(ask.form.status),
            )
            .map(sessionShown),
          ask,
        ),
    ],
    ['POST', paths.SESSIONS, sessionMade],
    ['GET', paths.SESSION, ({ id }) => sessionShown(thingIn(state.sessions, id))],
    ['POST', paths.SESSION_EXPIRE, sessionExpired],
    ['POST', paths.PORTAL_SESSIONS, portalOpened],
    ['GET', paths.PORTALS, (ask) => listed(state.portals, ask)],
    [
      'POST',
      paths.PORTALS,
      made(state.portals, 'bpc', 'billing_portal.configuration', { active: true }),
    ],
    ['POST', paths.PORTAL, changed(state.portals)],
    ['POST', paths.COUPONS, made(state.coupons, 'cou', 'coupon', { valid: true })],
    ['DELETE', paths.COUPON, ({ id }) => ({ id: thingIn(state.coupons, id).id, object: 'coupon', deleted: true })],
    ['GET', paths.HOOKS, (ask) => listed(state.hooks, ask)],
    ['POST', paths.HOOKS, hookMade],
    ['POST', paths.HOOK, hookChanged],
    ['GET', paths.SUBSCRIPTIONS, subscriptionsOf],
    ['POST', paths.SUBSCRIPTIONS, subscriptionBegun],
    [
      'GET',
      paths.SUBSCRIPTION,
      ({ id, expand }) => subscriptionShown(subscriptionIn(id), expand),
    ],
    [
      'POST',
      paths.SUBSCRIPTION,
      ({ id, form, expand }) => {
        const subscription = subscriptionIn(id)
        life.changed(subscription, form)
        return subscriptionShown(subscription, expand)
      },
    ],
    [
      'DELETE',
      paths.SUBSCRIPTION,
      ({ id, form, expand }) => {
        const subscription = subscriptionIn(id)
        life.endedAtOnce(subscription, form)
        return subscriptionShown(subscription, expand)
      },
    ],
    ['POST', paths.ITEMS, ({ form }) => life.itemAdded(form)],
    ['POST', paths.ITEM, ({ id, form }) => life.itemChanged(id, form)],
    [
      'DELETE',
      paths.ITEM,
      ({ id, form }) => ({
        id: life.itemGone(id, form).id,
        object: 'subscription_item',
        deleted: true,
      }),
    ],
    ['POST', paths.SCHEDULES, ({ form }) => life.scheduleMade(form)],
    [
      'POST',
      paths.SCHEDULE,
      ({ id, form }) => {
        const schedule = scheduleIn(id)
        life.scheduleChanged(schedule, form)
        return schedule
      },
    ],
    [
      'POST',
      paths.SCHEDULE_RELEASE,
      ({ id, form }) => {
        const schedule = scheduleIn(id)
        life.scheduleReleased(schedule, formText(form.preserve_cancel_date) === 'true')
        return schedule
      },
    ],
    ['GET', paths.INVOICES, invoicesOf],
    ['POST', paths.INVOICE_PREVIEW, ({ form }) => invoiceShown(life.previewed(form), [])],
    ['GET', paths.INVOICE, ({ id }) => invoiceShown(invoiceIn(id), [])],
    ['POST', paths.INVOICE, invoiceChanged],
    [
      'POST',
      paths.INVOICE_PAY,
      ({ id, form }) => {
        const invoice = invoiceIn(id)
        life.paidNow(invoice, formText(form.payment_method))
        return invoiceShown(invoice, [])
      },
    ],
    ['POST', paths.INVOICE_VOID, invoiceVoided],
    ['POST', paths.CREDIT_NOTES, creditMade],
    [
      'GET',
      paths.REFUNDS,
      (ask) =>
        listed(
          state.refunded.filter(({ charge }) => charge === formText(ask.form.charge)),
          ask,
        ),
    ],
    ['GET', paths.INVOICE_PAYMENTS, paymentsOf],
    ['GET', paths.INVOICE_ITEMS, pendingOf],
    ['DELETE', paths.INVOICE_ITEM, pendingGone],
  ]
}
