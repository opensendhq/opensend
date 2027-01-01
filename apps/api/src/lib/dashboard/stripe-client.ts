import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import { DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { valuesOf } from '#api/constants/sets'
import {
  STRIPE_ASK_AGAIN_STATUSES,
  STRIPE_BUSY_STATUS,
  STRIPE_CARD_ERROR,
  STRIPE_CATALOG_MS,
  STRIPE_FAILED_FROM,
  STRIPE_LIST_MAX,
  STRIPE_METADATA,
  STRIPE_PORTAL_USE,
  STRIPE_REFUSED_STATUS,
  STRIPE_REPLAYED_HEADER,
  STRIPE_TAX_MODES,
  STRIPE_TOLD_ALREADY,
  STRIPE_WRONG_STATUS,
  stripeExtraKey,
  stripePlanKey,
} from '#api/constants/stripe'
import { DashboardError, refused } from '#api/lib/dashboard/errors'
import { stripeFactOf } from '#api/lib/dashboard/stripe-read'
import { stripeLookupKeys } from '#api/lib/dashboard/stripe-wanted'
import { createLog } from '#api/lib/log'
import type { DashboardEnv } from '#api/types/interfaces/dashboard'
import type {
  StripeCatalog,
  StripeCatalogHeld,
  StripeFacts,
  StripePlanChoice,
  StripePlanPrices,
  StripeSettings,
} from '#api/types/interfaces/stripe'
import type { DashboardRefusal } from '#api/types/types/dashboard-sets'
import type { StripeClient } from '#api/types/types/stripe'

const log = createLog(DASHBOARD_LOG_SCOPE)

const catalogs = new Map<string, StripeCatalogHeld>()

export const stripeSettingsOf = (env: DashboardEnv): StripeSettings | null => {
  const secretKey = (env.STRIPE_SECRET_KEY ?? '').trim()
  const webhookSecret = (env.STRIPE_WEBHOOK_SECRET ?? '').trim()
  if (!secretKey || !webhookSecret) return null
  const asked = (env.STRIPE_TAX ?? '').trim()
  const tax = valuesOf(STRIPE_TAX_MODES).find((mode) => mode === asked)
  if (tax === undefined) log.warn('billing_tax_unknown', { asked })
  return { secretKey, webhookSecret, tax: tax ?? STRIPE_TAX_MODES.NONE }
}

export const isReplayed = (cause: unknown): boolean =>
  stripeFactOf(stripeFactOf(cause, 'headers'), STRIPE_REPLAYED_HEADER) === 'true'

export const isDeclined = (cause: unknown): boolean =>
  stripeFactOf(cause, 'type') === STRIPE_CARD_ERROR ||
  stripeFactOf(cause, 'statusCode') === STRIPE_REFUSED_STATUS

export const isTurnedDown = (cause: unknown): boolean => {
  const status = stripeFactOf(cause, 'statusCode')
  if (isDeclined(cause)) return true
  return typeof status === 'number' && status < STRIPE_FAILED_FROM && status !== STRIPE_BUSY_STATUS
}

export const isSettledNo = (cause: unknown): boolean => {
  const status = stripeFactOf(cause, 'statusCode')
  const asksAgain = typeof status === 'number' && STRIPE_ASK_AGAIN_STATUSES.includes(status)
  return isTurnedDown(cause) && !asksAgain
}

export const isToldAlready = (cause: unknown, id: string): boolean => {
  const message = String(stripeFactOf(cause, 'message') ?? '')
  return (
    stripeFactOf(cause, 'statusCode') === STRIPE_WRONG_STATUS &&
    (message.includes(id) || STRIPE_TOLD_ALREADY.test(message))
  )
}

const refusalOf = (cause: unknown, unanswered: DashboardRefusal): DashboardRefusal => {
  if (isDeclined(cause)) return DASHBOARD_REFUSALS.PAYMENT_REFUSED
  return isTurnedDown(cause) ? DASHBOARD_REFUSALS.BILLING_UNREACHABLE : unanswered
}

export const stripeFactsOf = (cause: unknown): StripeFacts => ({
  type: stripeFactOf(cause, 'type'),
  status: stripeFactOf(cause, 'statusCode'),
  code: stripeFactOf(cause, 'code'),
  param: stripeFactOf(cause, 'param'),
  request: stripeFactOf(cause, 'requestId'),
})

export const stripeAnswer = async <Answer>(
  ask: () => Promise<Answer>,
  unanswered: DashboardRefusal = DASHBOARD_REFUSALS.BILLING_UNREACHABLE,
): Promise<Answer> => {
  try {
    return await ask()
  } catch (cause) {
    if (cause instanceof DashboardError) throw cause
    log.warn('billing_refused', { ...stripeFactsOf(cause) })
    throw refused(refusalOf(cause, unanswered))
  }
}

const catalogRead = async (client: StripeClient): Promise<StripeCatalog> => {
  const [prices, portals] = await Promise.all([
    client.prices.list({ lookup_keys: stripeLookupKeys(), active: true, limit: STRIPE_LIST_MAX }),
    client.billingPortal.configurations.list({ active: true, limit: STRIPE_LIST_MAX }),
  ])
  return {
    prices: Object.fromEntries(
      prices.data.flatMap(({ id, lookup_key }) => (lookup_key ? [[lookup_key, id]] : [])),
    ),
    portal:
      portals.data.find((portal) => portal.metadata?.[STRIPE_METADATA.USE] === STRIPE_PORTAL_USE)
        ?.id ?? null,
  }
}

export const stripeCatalogOf = async (
  client: StripeClient,
  secretKey: string,
  fresh: boolean = false,
): Promise<StripeCatalog> => {
  const known = catalogs.get(secretKey)
  if (known && !fresh && Date.now() - known.readAt < STRIPE_CATALOG_MS) return known.catalog
  const catalog = await catalogRead(client)
  catalogs.set(secretKey, { readAt: Date.now(), catalog })
  return catalog
}

const pricesIn = (
  { prices }: StripeCatalog,
  { planId, interval }: StripePlanChoice,
): StripePlanPrices | null => {
  const plan = prices[stripePlanKey(planId, interval)]
  return plan ? { plan, extra: prices[stripeExtraKey(planId)] ?? null } : null
}

export const stripePricesOf = async (
  client: StripeClient,
  secretKey: string,
  choice: StripePlanChoice,
): Promise<StripePlanPrices> => {
  const known =
    pricesIn(await stripeCatalogOf(client, secretKey), choice) ??
    pricesIn(await stripeCatalogOf(client, secretKey, true), choice)
  if (!known) throw refused(DASHBOARD_REFUSALS.PLAN_UNSOLD)
  return known
}
