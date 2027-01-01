import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import {
  DASHBOARD_BILLING_INVOICE_LIMIT,
  DASHBOARD_PLANS,
  dashboardBillingYearlyNote,
} from '#api/constants/dashboard-plans'
import { DASHBOARD_BILLING_INTERVALS, DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import {
  STRIPE_EVENTS,
  STRIPE_INVOICE_STATUSES,
  STRIPE_LOOK,
  STRIPE_METADATA,
  STRIPE_PAYMENT_METHODS,
  STRIPE_PUBLIC_ADDRESS,
  STRIPE_SHOWN_INVOICES,
  STRIPE_SIGNATURE_HEADER,
  STRIPE_TAX_MODES,
} from '#api/constants/stripe'
import { refused } from '#api/lib/dashboard/errors'
import {
  stripeAnswer,
  stripeCatalogOf,
  stripePricesOf,
  stripeSettingsOf,
} from '#api/lib/dashboard/stripe-client'
import {
  cardFollowed,
  customerForgotten,
  customerMailed,
  debtsOf,
  keptOf,
  newCardTried,
  onlyPageOf,
  openPagesClosed,
  subscriptionsOf,
  usageTold,
} from '#api/lib/dashboard/stripe-customer'
import {
  cardOfSubscription,
  cardToldOf,
  invoiceAhead,
  invoiceOfId,
  refundOf,
  refundToldOf,
} from '#api/lib/dashboard/stripe-invoice'
import { moveMade, movePreviewed } from '#api/lib/dashboard/stripe-moves'
import {
  customerHeld,
  isMissing,
  stripeClientOf,
  stripeIdOf,
  stripeInvoiceLabel,
  stripeInvoiceTotal,
  stripeItemsOf,
  stripeTime,
} from '#api/lib/dashboard/stripe-read'
import { stripeSigned } from '#api/lib/dashboard/stripe-signature'
import {
  cardChangedOf,
  orderMetadata,
  stripeChangeOf,
  stripeHeldOf,
  stripeInvoicesOf,
  subscriptionToldOf,
} from '#api/lib/dashboard/stripe-subscription'
import {
  paidForNothing,
  paidYearKept,
  subscriptionTended,
  unpaidEnded,
} from '#api/lib/dashboard/stripe-upkeep'
import { createLog } from '#api/lib/log'
import type {
  DashboardBillingPort,
  DashboardBillingReading,
  DashboardCheckoutLook,
  DashboardCheckoutRequest,
  DashboardEnv,
  DashboardInvoice,
} from '#api/types/interfaces/dashboard'
import type {
  StripePlanPrices,
  StripeSettings,
  StripeToldEvent,
} from '#api/types/interfaces/stripe'
import type {
  StripeCheckoutParams,
  StripeClient,
  StripeInvoice,
  StripeLookParams,
} from '#api/types/types/stripe'
import type { DashboardBillingAlone } from '#api/types/types/dashboard'
import type { DashboardRefusal } from '#api/types/types/dashboard-sets'

const log = createLog(DASHBOARD_LOG_SCOPE)

const paramsOfTax = ({ tax }: StripeSettings): StripeCheckoutParams => {
  if (tax === STRIPE_TAX_MODES.MANAGED) return { managed_payments: { enabled: true } }
  return {
    adaptive_pricing: { enabled: false },
    allowed_payment_method_types: STRIPE_PAYMENT_METHODS,
    ...(tax === STRIPE_TAX_MODES.AUTOMATIC
      ? {
          automatic_tax: { enabled: true },
          tax_id_collection: { enabled: true },
          customer_update: { address: 'auto', name: 'auto' },
          billing_address_collection: 'required',
        }
      : {}),
  }
}

const lookParams = ({ ground, button, logo }: DashboardCheckoutLook): StripeLookParams => ({
  ...STRIPE_LOOK,
  background_color: ground,
  button_color: button,
  ...(logo?.startsWith(STRIPE_PUBLIC_ADDRESS) ? { logo: { type: 'url', url: logo } } : {}),
})

export const checkoutParams = (
  settings: StripeSettings,
  request: DashboardCheckoutRequest,
  prices: StripePlanPrices,
): StripeCheckoutParams => {
  const yearly = request.interval === DASHBOARD_BILLING_INTERVALS.YEAR
  const note = yearly && prices.extra ? dashboardBillingYearlyNote(DASHBOARD_PLANS[request.planId]) : ''
  return {
    ...paramsOfTax(settings),
    mode: 'subscription',
    customer: request.customerId,
    client_reference_id: request.workspaceId,
    line_items: [
      { price: prices.plan, quantity: 1 },
      ...(prices.extra && !yearly ? [{ price: prices.extra }] : []),
    ],
    success_url: request.returnUrl,
    cancel_url: request.backUrl,
    branding_settings: lookParams(request.look),
    subscription_data: {
      billing_mode: { type: 'flexible' },
      metadata: {
        [STRIPE_METADATA.WORKSPACE_ID]: request.workspaceId,
        [STRIPE_METADATA.PLAN_ID]: request.planId,
        [STRIPE_METADATA.INTERVAL]: request.interval,
        ...orderMetadata(request.order),
      },
    },
    ...(note && settings.tax !== STRIPE_TAX_MODES.MANAGED
      ? { custom_text: { submit: { message: note } } }
      : {}),
  }
}

const invoiceOf = (invoice: StripeInvoice): DashboardInvoice => ({
  id: invoice.id,
  number: invoice.number ?? '',
  createdAt: stripeTime(invoice.created),
  amountCents: stripeInvoiceTotal(invoice),
  currency: invoice.currency,
  paid: invoice.status === STRIPE_INVOICE_STATUSES.PAID,
  product: stripeInvoiceLabel(invoice),
})

export const stripeBilling = (env: DashboardEnv): DashboardBillingPort | null => {
  const settings = stripeSettingsOf(env)
  if (!settings) return null
  const { secretKey, webhookSecret } = settings
  let loading: Promise<StripeClient> | null = null

  const asked = <Answer>(
    ask: (client: StripeClient) => Promise<Answer>,
    unanswered?: DashboardRefusal,
  ): Promise<Answer> =>
    stripeAnswer(async () => {
      loading ??= stripeClientOf(secretKey)
      return ask(await loading)
    }, unanswered)

  return {
    managed: settings.tax === STRIPE_TAX_MODES.MANAGED,
    sold: (planId) => DASHBOARD_PLANS[planId].priceCents > 0,
    customer: ({ workspaceId, email, name, known }) =>
      asked(async (client) => {
        if (known && (await customerMailed(client, known, email))) return known
        const customer = await client.customers.create({
          ...(email ? { email } : {}),
          ...(name ? { name } : {}),
          metadata: { [STRIPE_METADATA.WORKSPACE_ID]: workspaceId },
        })
        return customer.id
      }),
    mailTo: (customerId, email) =>
      asked(async (client) => {
        await customerMailed(client, customerId, email)
      }),
    checkout: (request) =>
      asked(async (client) => {
        const { customerId } = request
        const [prices] = await Promise.all([
          stripePricesOf(client, secretKey, request),
          openPagesClosed(client, customerId),
        ])
        if ((await subscriptionsOf(client, customerId)).length > 0) return null
        if ((await debtsOf(client, customerId)).length > 0) {
          throw refused(DASHBOARD_REFUSALS.PLAN_OVERDUE)
        }
        const page = await client.checkout.sessions.create(checkoutParams(settings, request, prices))
        return onlyPageOf(client, customerId, page)
      }),
    portal: (customerId, returnUrl) =>
      asked(async (client) => {
        const { portal } = await stripeCatalogOf(client, secretKey)
        const session = await client.billingPortal.sessions
          .create({
            customer: customerId,
            return_url: returnUrl,
            ...(portal ? { configuration: portal } : {}),
          })
          .catch(async (cause: unknown) => {
            const gone = isMissing(cause) && !(await customerHeld(client, customerId))
            throw gone ? refused(DASHBOARD_REFUSALS.NOT_SUBSCRIBED) : cause
          })
        return session.url
      }),
    invoices: (customerId) =>
      asked(async (client) => {
        const { data } = await client.invoices.list({
          customer: customerId,
          limit: DASHBOARD_BILLING_INVOICE_LIMIT,
        })
        return data
          .filter(({ status }) => STRIPE_SHOWN_INVOICES.includes(status ?? ''))
          .map(invoiceOf)
          .filter(({ amountCents }) => amountCents !== 0)
      }),
    invoice: (invoiceId) => asked((client) => invoiceOfId(client, invoiceId)),
    upcoming: (subscriptionId) => asked((client) => invoiceAhead(client, subscriptionId)),
    card: (subscriptionId) => asked((client) => cardOfSubscription(client, subscriptionId)),
    preview: (request) => asked((client) => movePreviewed(client, secretKey, request)),
    move: (request, shownCents, alone) =>
      asked(
        (client) => moveMade(client, secretKey, request, shownCents, alone),
        DASHBOARD_REFUSALS.PLAN_UNSURE,
      ),
    report: (usage) => asked((client) => usageTold(client, usage)),
    forget: (leaving) => asked((client) => customerForgotten(client, leaving)),
    read: async (raw, headers, turn): Promise<DashboardBillingReading> => {
      const toldAt = Date.now()
      const signature = headers.get(STRIPE_SIGNATURE_HEADER) ?? ''
      if (!(await stripeSigned(webhookSecret, raw, signature, toldAt))) {
        return { verified: false, change: null }
      }
      let event: StripeToldEvent
      try {
        event = JSON.parse(raw) as StripeToldEvent
      } catch {
        return { verified: true, change: null }
      }
      const refunded = refundToldOf(event)
      if (refunded) {
        const refund = await asked((client) => refundOf(client, refunded))
        return { verified: true, change: null, ...(refund ? { refund } : {}) }
      }
      const card = cardToldOf(event)
      const carded = cardChangedOf(event)
      if (carded) {
        const tend = () =>
          asked((client) =>
            cardFollowed(client, carded, (work) => turn(card?.workspaceId ?? '', work)),
          )
        return { verified: true, change: null, ...(card ? { card } : {}), tend }
      }
      const customerId = stripeIdOf(event.data?.object?.customer)
      const subscriptionId = subscriptionToldOf(event)
      if (!customerId || !subscriptionId) return { verified: true, change: null }
      const told = await asked((client) => stripeHeldOf(client, customerId, subscriptionId))
      const workspaceId = told.subscription.metadata[STRIPE_METADATA.WORKSPACE_ID] ?? ''
      if (!workspaceId) return { verified: true, change: null }
      const { type } = event
      if (!stripeItemsOf(told.subscription)) {
        log.warn('billing_plan_unknown', { type, subscriptionId, workspaceId })
      }
      if (type === STRIPE_EVENTS.INVOICE_FINALIZATION_FAILED) {
        const { id, last_finalization_error: cause } = event.data?.object ?? {}
        log.error('billing_invoice_stuck', {
          invoiceId: stripeIdOf(id),
          code: cause?.code,
          workspaceId,
        })
      }
      const kept = await asked(async (client) => {
        const chosen = await keptOf(client, told)
        const held = await paidYearKept(client, chosen.held)
        const isNewCard = card !== null && held.subscription.id === subscriptionId
        const alone: DashboardBillingAlone = (work) => turn(workspaceId, work)
        const tried = isNewCard ? await newCardTried(client, held, alone) : held
        return { ...chosen, held: await unpaidEnded(client, tried, alone) }
      })
      const change = stripeChangeOf(kept.held, toldAt)
      return {
        verified: true,
        change: change && { ...change, invoices: stripeInvoicesOf(kept.held, event) },
        ...(card ? { card } : {}),
        tend: () =>
          asked(async (client) => {
            await subscriptionTended(client, secretKey, kept)
            if (type !== STRIPE_EVENTS.INVOICE_PAID) return
            await paidForNothing(client, told.subscription, stripeIdOf(event.data?.object?.id))
          }),
      }
    },
  }
}
