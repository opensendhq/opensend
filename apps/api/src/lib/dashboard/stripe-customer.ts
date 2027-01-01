import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import {
  STRIPE_CREDIT_STEP,
  STRIPE_EXTRA_NAME,
  STRIPE_IDEMPOTENCY_JOIN,
  STRIPE_INVOICE_STATUSES,
  STRIPE_LIST_MAX,
  STRIPE_METADATA,
  STRIPE_METER_CUSTOMER,
  STRIPE_METER_VALUE,
  STRIPE_PAYMENT_GOES,
  STRIPE_PENDING_STATUSES,
  STRIPE_SUBSCRIPTION_EXPAND,
  STRIPE_SUBSCRIPTION_STATUSES,
  STRIPE_TAX_ON_TOP,
  STRIPE_WRONG_STATUS,
  STRIPE_YOUNG_S,
} from '#api/constants/stripe'
import { isSettledNo, isToldAlready, stripeFactsOf } from '#api/lib/dashboard/stripe-client'
import { paymentStateOf } from '#api/lib/dashboard/stripe-invoice'
import {
  billsMore,
  billsPlan,
  customerHeld,
  isMissing,
  isPlanLine,
  isPlanOff,
  stripeFactOf,
  stripeIdOf,
  stripeItemsOf,
} from '#api/lib/dashboard/stripe-read'
import { isManaged, scheduleSettings } from '#api/lib/dashboard/stripe-steps'
import {
  billedBy,
  invoicesHeld,
  isOurs,
  stripeEnded,
  stripeHeldOf,
  stripeScheduleOf,
  stripeSeconds,
} from '#api/lib/dashboard/stripe-subscription'
import { createLog } from '#api/lib/log'
import type { DashboardCustomerLeaving, DashboardUsageTold } from '#api/types/interfaces/dashboard'
import type { StripeHeld, StripeKept } from '#api/types/interfaces/stripe'
import type { DashboardBillingAlone } from '#api/types/types/dashboard'
import type {
  StripeClient,
  StripeInvoice,
  StripeInvoiceLine,
  StripePage,
  StripeSubscription,
} from '#api/types/types/stripe'

const log = createLog(DASHBOARD_LOG_SCOPE)

const byAge = (
  one: Pick<StripePage, 'created' | 'id'>,
  other: Pick<StripePage, 'created' | 'id'>,
): number => one.created - other.created || (one.id < other.id ? -1 : 1)

export const customerMailed = async (
  client: StripeClient,
  customer: string,
  email: string,
): Promise<boolean> => {
  const held = await customerHeld(client, customer)
  if (!held) return false
  if (email && held.email !== email) await client.customers.update(customer, { email })
  return true
}

const openPagesOf = async (client: StripeClient, customer: string): Promise<StripePage[]> => {
  const { data } = await client.checkout.sessions.list({
    customer,
    status: 'open',
    limit: STRIPE_LIST_MAX,
  })
  return data
}

const pagesClosed = async (client: StripeClient, pages: StripePage[]): Promise<void> => {
  await Promise.all(
    pages.map(({ id }) => client.checkout.sessions.expire(id).catch(() => undefined)),
  )
}

export const openPagesClosed = async (client: StripeClient, customer: string): Promise<void> =>
  pagesClosed(client, await openPagesOf(client, customer))

export const onlyPageOf = async (
  client: StripeClient,
  customer: string,
  made: StripePage,
): Promise<string | null> => {
  const others = (await openPagesOf(client, customer)).filter(({ id }) => id !== made.id)
  const pages = [made, ...others].toSorted(byAge)
  const newest = pages.pop() ?? made
  await pagesClosed(client, pages)
  return newest.url
}

const subscriptionsHeld = async (
  client: StripeClient,
  customer: string,
): Promise<StripeSubscription[]> => {
  try {
    return (await client.subscriptions.list({ customer, limit: STRIPE_LIST_MAX })).data
  } catch (cause) {
    if (isMissing(cause)) return []
    throw cause
  }
}

const isLive = ({ status }: StripeSubscription): boolean =>
  !STRIPE_PENDING_STATUSES.includes(status)

const isPlan = (subscription: StripeSubscription): boolean =>
  stripeItemsOf(subscription) !== null && isLive(subscription)

export const subscriptionsOf = async (
  client: StripeClient,
  customer: string,
): Promise<StripeSubscription[]> => (await subscriptionsHeld(client, customer)).filter(isPlan)

const lineCost = ({ amount, discount_amounts, taxes }: StripeInvoiceLine): number =>
  [
    ...(discount_amounts ?? []).map((discount) => -discount.amount),
    ...(taxes ?? []).filter((tax) => tax.tax_behavior === STRIPE_TAX_ON_TOP).map((tax) => tax.amount),
  ].reduce((sum, part) => sum + part, amount)

const planTakenOff = async (client: StripeClient, invoice: StripeInvoice): Promise<boolean> => {
  const lines = invoice.lines.data.filter((line) => line.amount !== 0 && isPlanLine(line))
  const cost = lines.reduce((sum, line) => sum + lineCost(line), 0)
  if (cost <= 0 || invoice.pre_payment_credit_notes_amount > 0) return true
  const paidAlready = cost - invoice.amount_remaining
  try {
    await client.creditNotes.create(
      {
        invoice: invoice.id,
        reason: 'order_change',
        lines: lines.map(({ id, amount }) => ({
          type: 'invoice_line_item',
          invoice_line_item: id,
          amount,
        })),
        ...(paidAlready > 0 ? { credit_amount: paidAlready } : {}),
      },
      { idempotencyKey: [STRIPE_CREDIT_STEP, invoice.id].join(STRIPE_IDEMPOTENCY_JOIN) },
    )
  } catch (cause) {
    if (!isSettledNo(cause)) throw cause
    log.error('billing_plan_not_taken_off', { invoiceId: invoice.id, ...stripeFactsOf(cause) })
    return true
  }
  return paidAlready < 0
}

export const debtsLeft = async (
  client: StripeClient,
  open: StripeInvoice[],
): Promise<StripeInvoice[]> => {
  const settled = await Promise.all(
    open.filter(isOurs).map(async (invoice): Promise<StripeInvoice[]> => {
      if (billsMore(invoice)) return (await planTakenOff(client, invoice)) ? [invoice] : []
      await client.invoices.voidInvoice(invoice.id)
      return []
    }),
  )
  return settled.flat()
}

export const debtsOf = async (client: StripeClient, customer: string): Promise<StripeInvoice[]> =>
  debtsLeft(client, await invoicesHeld(client, customer, STRIPE_INVOICE_STATUSES.OPEN))

export const collectedAfterAll = async (
  client: StripeClient,
  invoices: StripeInvoice[],
): Promise<void> => {
  const stopped = invoices.filter(({ attempted, auto_advance }) => !attempted && !auto_advance)
  await Promise.all(stopped.map(({ id }) => client.invoices.update(id, { auto_advance: true })))
}

export const usageTold = async (
  client: StripeClient,
  { id, customerId, at, count }: DashboardUsageTold,
): Promise<void> => {
  try {
    await client.billing.meterEvents.create({
      event_name: STRIPE_EXTRA_NAME,
      identifier: id,
      timestamp: stripeSeconds(at),
      payload: { [STRIPE_METER_CUSTOMER]: customerId, [STRIPE_METER_VALUE]: String(count) },
    })
  } catch (cause) {
    if (!isToldAlready(cause, id)) throw cause
  }
}

const lastUsageTold = async (
  client: StripeClient,
  reports: DashboardUsageTold[],
): Promise<void> => {
  for (const report of reports) {
    await usageTold(client, report).catch((cause) => {
      if (stripeFactOf(cause, 'statusCode') !== STRIPE_WRONG_STATUS) throw cause
      log.error('extra_emails_lost', { ...report, ...stripeFactsOf(cause) })
    })
  }
}

export const customerForgotten = async (
  client: StripeClient,
  { customerId, reports, lately, again }: DashboardCustomerLeaving,
): Promise<boolean> => {
  const held = await customerHeld(client, customerId)
  if (!held) return true
  await openPagesClosed(client, customerId)
  const subscriptions = await subscriptionsHeld(client, customerId)
  if (subscriptions.some(isPlan)) return false
  if (again) return true
  await lastUsageTold(client, reports)
  const [open, drafts] = await Promise.all([
    invoicesHeld(client, customerId, STRIPE_INVOICE_STATUSES.OPEN),
    invoicesHeld(client, customerId, STRIPE_INVOICE_STATUSES.DRAFT),
  ])
  const owed = await debtsLeft(client, open)
  const last = drafts.filter((invoice) => isOurs(invoice) && (lately || billsMore(invoice)))
  await collectedAfterAll(client, [...owed, ...last.filter((invoice) => !billsPlan(invoice))])
  const byHand = [...open, ...drafts].filter((invoice) => !isOurs(invoice))
  const invoices = [...owed, ...last, ...byHand].map(({ id }) => id)
  const sold = subscriptions.filter(isLive).map(({ id }) => id)
  if (invoices.length > 0 || sold.length > 0) {
    log.warn('billing_customer_kept', { customerId, invoices, subscriptions: sold })
    return true
  }
  if (held.balance < 0) log.warn('billing_credit_dropped', { customerId, cents: -held.balance })
  await client.customers.del(customerId)
  return true
}

export const isYoung = ({ created }: StripeSubscription): boolean =>
  stripeSeconds(Date.now()) - created < STRIPE_YOUNG_S

export const keptOf = async (client: StripeClient, told: StripeHeld): Promise<StripeKept> => {
  const { subscription } = told
  const over = subscription.status === STRIPE_SUBSCRIPTION_STATUSES.CANCELED
  const left = over ? told : null
  if (!over && !isYoung(subscription)) return { held: told, doubles: [], left }
  const { WORKSPACE_ID } = STRIPE_METADATA
  const customer = stripeIdOf(subscription.customer)
  const [first, ...doubles] = (await subscriptionsOf(client, customer))
    .filter(({ metadata }) => metadata[WORKSPACE_ID] === subscription.metadata[WORKSPACE_ID])
    .toSorted(byAge)
  const other = first && first.id !== subscription.id
  return { held: other ? await stripeHeldOf(client, customer, first.id) : told, doubles, left }
}

const cardTaken = async (
  client: StripeClient,
  subscription: StripeSubscription,
  card: string,
): Promise<void> => {
  const own = stripeIdOf(subscription.default_payment_method)
  if (!own || own === card) return
  const schedule = stripeScheduleOf(subscription)
  if (schedule) {
    await client.subscriptionSchedules.update(schedule.id, scheduleSettings(subscription, card))
  }
  await client.subscriptions.update(subscription.id, { default_payment_method: card })
}

const usualCardOf = async (client: StripeClient, customer: string): Promise<string> => {
  const known = await client.customers.retrieve(customer)
  return known.deleted ? '' : stripeIdOf(known.invoice_settings.default_payment_method)
}

const isDue = (invoice: StripeInvoice, live: StripeSubscription[]): boolean => {
  const { attempted, status } = invoice
  const goesOn = live.some(({ id }) => id === billedBy(invoice))
  const isUsed = goesOn || !billsPlan(invoice) || isPlanOff(invoice)
  return status === STRIPE_INVOICE_STATUSES.OPEN && attempted && isOurs(invoice) && isUsed
}

const invoiceTried = async (client: StripeClient, id: string, card: string): Promise<void> => {
  try {
    await client.invoices.pay(id, card ? { payment_method: card } : {})
  } catch (cause) {
    if (!isSettledNo(cause)) throw cause
    const { status } = await client.invoices.retrieve(id)
    if (status !== STRIPE_INVOICE_STATUSES.OPEN) return
    log.warn('billing_invoice_still_open', { invoiceId: id, ...stripeFactsOf(cause) })
  }
}

const dueOf = ({ subscription, open, older, paying }: StripeHeld): StripeInvoice[] => {
  const isOver = subscription.status === STRIPE_SUBSCRIPTION_STATUSES.CANCELED
  return [...open, ...older].filter(
    (invoice) => isDue(invoice, isOver ? [] : [subscription]) && !paying.includes(invoice.id),
  )
}

const dueTried = async (client: StripeClient, held: StripeHeld): Promise<StripeHeld> => {
  const { subscription } = held
  const due = dueOf(held)
  if (due.length === 0) return held
  const customer = stripeIdOf(subscription.customer)
  const own = stripeIdOf(subscription.default_payment_method)
  const usual = await usualCardOf(client, customer)
  const isFollowed = own === usual && !isManaged(subscription) && !stripeEnded(held)
  if (isFollowed) return held
  for (const invoice of due) {
    const isOwn = billedBy(invoice) === subscription.id
    await invoiceTried(client, invoice.id, isOwn ? '' : own || usual)
  }
  return stripeHeldOf(client, customer, subscription.id)
}

export const newCardTried = async (
  client: StripeClient,
  held: StripeHeld,
  alone: DashboardBillingAlone,
): Promise<StripeHeld> => {
  if (dueOf(held).length === 0) return held
  const { id, customer } = held.subscription
  return alone(async () => dueTried(client, await stripeHeldOf(client, stripeIdOf(customer), id)))
}

export const cardFollowed = async (
  client: StripeClient,
  customer: string,
  alone: DashboardBillingAlone,
): Promise<void> => {
  const card = await usualCardOf(client, customer)
  if (!card) return
  const live = await subscriptionsOf(client, customer)
  for (const { id } of live.filter((subscription) => !isManaged(subscription))) {
    const expand = STRIPE_SUBSCRIPTION_EXPAND
    await cardTaken(client, await client.subscriptions.retrieve(id, { expand }), card)
  }
  const isPlansOwn = live.some(
    (subscription) =>
      isManaged(subscription) && stripeIdOf(subscription.default_payment_method) === card,
  )
  if (isPlansOwn) return
  const dueWith = async (going: StripeSubscription[]): Promise<StripeInvoice[]> => {
    const open = await invoicesHeld(client, customer, STRIPE_INVOICE_STATUSES.OPEN)
    return open.filter((invoice) => isDue(invoice, going))
  }
  if ((await dueWith(live)).length === 0) return
  await alone(async () => {
    for (const { id } of await dueWith(await subscriptionsOf(client, customer))) {
      if ((await paymentStateOf(client, id)) === STRIPE_PAYMENT_GOES) continue
      await invoiceTried(client, id, card)
    }
  })
}
