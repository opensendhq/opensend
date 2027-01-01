import {
  DASHBOARD_BILLING_INCLUDED,
  DASHBOARD_BILLING_LINES,
  DASHBOARD_BILLING_LOCALE,
  DASHBOARD_BILLING_NONE,
  DASHBOARD_BILLING_STOPS,
  DASHBOARD_BILLING_UNLIMITED,
  DASHBOARD_BILLING_WEBHOOK_FLAG,
  DASHBOARD_EXTRA_EMAILS_UNIT,
  dashboardBillingExtra,
  dashboardPlanPriceCents,
} from '#api/constants/dashboard-plans'
import { DASHBOARD_BILLING_INTERVALS } from '#api/constants/dashboard-sets'
import { PRODUCT_NAME } from '#api/constants/product-config'
import { valuesOf } from '#api/constants/sets'
import {
  STRIPE_CURRENCY,
  STRIPE_EVENTS,
  STRIPE_EXTRA_NAME,
  STRIPE_LIST_MAX,
  STRIPE_METADATA,
  STRIPE_PORTAL_USE,
  STRIPE_PUBLIC_ADDRESS,
  STRIPE_TAX_MODES,
  STRIPE_USAGE_TYPES,
  stripeExtraKey,
  stripePlanKey,
  stripePlanProduct,
} from '#api/constants/stripe'
import {
  STRIPE_ACCOUNT_LOOK,
  STRIPE_BRANDING_URL,
  STRIPE_EXTRA_ABOUT,
  STRIPE_EXTRA_UNIT,
  STRIPE_HOOK_ABOUT,
  STRIPE_HOOK_ON,
  STRIPE_METER,
  STRIPE_PORTAL,
  STRIPE_TAX_ACTIVE,
  STRIPE_TAX_CODE,
} from '#api/constants/stripe-sync'
import {
  stripeLookupKeys,
  stripeMeteredPlans,
  stripeSoldPlans,
} from '#api/lib/dashboard/stripe-wanted'
import type { DashboardPlanOffer } from '#api/types/interfaces/dashboard'
import type { DashboardBillingLine } from '#api/types/interfaces/dashboard-billing'
import type {
  StripeDifference,
  StripeSync,
  StripeSyncAsked,
  StripeSyncStep,
} from '#api/types/interfaces/stripe'
import type {
  StripeAccount,
  StripeClient,
  StripePriceParams,
  StripeProductParams,
} from '#api/types/types/stripe'
import { Stripe } from 'stripe'

const lineOf = (
  { label, limitId, unit, each = 1 }: DashboardBillingLine,
  limits: DashboardPlanOffer['limits'],
): string => {
  const limit = limits[limitId]
  if (limit === undefined) return `${label}: ${DASHBOARD_BILLING_UNLIMITED}.`
  const count = (limit / each).toLocaleString(DASHBOARD_BILLING_LOCALE)
  return `${label}: ${count}${unit ? ` ${unit}` : ''}.`
}

const descriptionOf = ({ limits, extraEmailCents }: DashboardPlanOffer): string =>
  [
    ...DASHBOARD_BILLING_LINES.map((line) => lineOf(line, limits)),
    extraEmailCents === null ? DASHBOARD_BILLING_STOPS : dashboardBillingExtra(extraEmailCents),
    DASHBOARD_BILLING_INCLUDED,
  ].join(' ')

export const stripeWantedProducts = (): StripeProductParams[] => [
  ...stripeSoldPlans().map((plan) => ({
    id: stripePlanProduct(plan.id),
    name: `${PRODUCT_NAME} ${plan.name}`,
    description: descriptionOf(plan),
    tax_code: STRIPE_TAX_CODE,
    active: true,
  })),
  {
    id: STRIPE_EXTRA_NAME,
    name: `${PRODUCT_NAME} ${STRIPE_METER.display_name.toLowerCase()}`,
    description: STRIPE_EXTRA_ABOUT,
    unit_label: STRIPE_EXTRA_UNIT,
    tax_code: STRIPE_TAX_CODE,
    active: true,
  },
]

export const stripeWantedPrices = (meter: string): StripePriceParams[] => [
  ...stripeSoldPlans().flatMap((plan) =>
    valuesOf(DASHBOARD_BILLING_INTERVALS).map((interval) => ({
      product: stripePlanProduct(plan.id),
      lookup_key: stripePlanKey(plan.id, interval),
      currency: STRIPE_CURRENCY,
      unit_amount_decimal: Stripe.Decimal.from(dashboardPlanPriceCents(plan, interval)),
      recurring: { interval, usage_type: STRIPE_USAGE_TYPES.LICENSED },
      tax_behavior: 'exclusive' as StripePriceParams['tax_behavior'],
      metadata: { [STRIPE_METADATA.PLAN_ID]: plan.id },
    })),
  ),
  ...stripeMeteredPlans().map((plan) => ({
    product: STRIPE_EXTRA_NAME,
    lookup_key: stripeExtraKey(plan.id),
    currency: STRIPE_CURRENCY,
    unit_amount_decimal: Stripe.Decimal.from(
      (plan.extraEmailCents ?? 0) / DASHBOARD_EXTRA_EMAILS_UNIT,
    ),
    recurring: {
      interval: DASHBOARD_BILLING_INTERVALS.MONTH,
      usage_type: STRIPE_USAGE_TYPES.METERED,
      meter,
    },
    tax_behavior: 'exclusive' as StripePriceParams['tax_behavior'],
    metadata: { [STRIPE_METADATA.PLAN_ID]: plan.id },
  })),
]

const isPlain = (value: unknown): value is object =>
  typeof value === 'object' && value !== null && Object.getPrototypeOf(value) === Object.prototype

const leavesOf = (value: unknown, path: string[] = []): [string, string][] => {
  if (Array.isArray(value)) return [[path.join('.'), value.map(String).toSorted().join(', ')]]
  if (isPlain(value)) {
    return Object.entries(value).flatMap(([name, entry]) => leavesOf(entry, [...path, name]))
  }
  return [[path.join('.'), value === null || value === undefined ? '' : String(value)]]
}

export const stripeDifferences = (wanted: object, has: object): StripeDifference[] => {
  const held = new Map(leavesOf(has))
  return leavesOf(wanted)
    .map(([what, wants]) => ({ what, wants, has: held.get(what) ?? '' }))
    .filter((difference) => difference.has !== difference.wants)
}

const settled = async (
  { apply, say }: StripeSync,
  { what, wanted, has, make, change }: StripeSyncStep,
): Promise<void> => {
  if (!has) {
    if (apply) await make()
    say(apply ? `made ${what}` : `${what} is missing`)
    return
  }
  const differences = stripeDifferences(wanted, has)
  if (differences.length === 0) {
    say(`${what} is in step`)
    return
  }
  for (const difference of differences) {
    say(
      `${what} has ${difference.what} ${difference.has || DASHBOARD_BILLING_NONE} and should have ${difference.wants || DASHBOARD_BILLING_NONE}`,
    )
  }
  if (!apply || !change) return
  await change()
  say(`changed ${what}`)
}

const productsSynced = async (sync: StripeSync): Promise<void> => {
  const { products } = sync.client
  const wanted = stripeWantedProducts()
  const ids = wanted.flatMap(({ id }) => (id ? [id] : []))
  const { data } = await products.list({ ids, limit: STRIPE_LIST_MAX })
  for (const { id = '', ...product } of wanted) {
    await settled(sync, {
      what: `the product ${product.name}`,
      wanted: product,
      has: data.find((held) => held.id === id),
      make: () => products.create({ id, ...product }),
      change: () => products.update(id, product),
    })
  }
}

const meterSynced = async (sync: StripeSync): Promise<string> => {
  const { meters } = sync.client.billing
  const { data } = await meters.list({ status: 'active', limit: STRIPE_LIST_MAX })
  const has = data.find((meter) => meter.event_name === STRIPE_METER.event_name)
  let id = has?.id ?? ''
  await settled(sync, {
    what: `the meter ${STRIPE_METER.event_name}`,
    wanted: STRIPE_METER,
    has,
    make: async () => {
      id = (await meters.create(STRIPE_METER)).id
    },
  })
  return id
}

const pricesSynced = async (sync: StripeSync, meter: string): Promise<void> => {
  const { prices } = sync.client
  const { data } = await prices.list({
    lookup_keys: stripeLookupKeys(),
    active: true,
    limit: STRIPE_LIST_MAX,
  })
  for (const price of stripeWantedPrices(meter)) {
    const make = () => prices.create({ ...price, transfer_lookup_key: true })
    await settled(sync, {
      what: `the price ${price.lookup_key}`,
      wanted: price,
      has: data.find((held) => held.lookup_key === price.lookup_key),
      make,
      ...(sync.reprice ? { change: make } : {}),
    })
  }
}

const hookSecretTold = ({ hookSecret, say }: StripeSync, made: string | null): void => {
  if (made === null && hookSecret?.isHeld !== false) return
  say(
    made && hookSecret?.keep(made)
      ? 'its signing secret is in envless now, as STRIPE_WEBHOOK_SECRET. Run secrets:push to hand it to the Worker.'
      : 'its signing secret is in the dashboard of Stripe, under Webhooks. Set it as STRIPE_WEBHOOK_SECRET in envless and run secrets:push.',
  )
}

const hookSynced = async (sync: StripeSync): Promise<void> => {
  const { client, hook, say, apply, connects } = sync
  if (!hook) return
  if (!hook.startsWith(STRIPE_PUBLIC_ADDRESS)) {
    say(`Stripe can post to a public address only, and API_URL makes it ${hook}`)
    return
  }
  const { data } = await client.webhookEndpoints.list({ limit: STRIPE_LIST_MAX })
  const has = data.find((endpoint) => endpoint.url === hook)
  if (!has && apply && !connects) {
    say(
      `the webhook ${hook} is missing. Its signing secret turns payments on with the next deploy, so it is made only with ${DASHBOARD_BILLING_WEBHOOK_FLAG}`,
    )
    return
  }
  const enabled_events = valuesOf(STRIPE_EVENTS)
  let made: string | null = null
  await settled(sync, {
    what: `the webhook ${hook}`,
    wanted: { status: STRIPE_HOOK_ON, enabled_events },
    has,
    make: async () => {
      const endpoint = await client.webhookEndpoints.create({
        url: hook,
        enabled_events,
        description: STRIPE_HOOK_ABOUT,
        api_version: Stripe.API_VERSION,
      })
      made = endpoint.secret ?? ''
    },
    change: () =>
      client.webhookEndpoints.update(has?.id ?? '', { enabled_events, disabled: false }),
  })
  if (has || apply) hookSecretTold(sync, made)
  if (!has) return
  const late = await client.events.list({ delivery_success: false, types: enabled_events, limit: 1 })
  if (late.data.length > 0) say('some events have not arrived yet: see the webhook in the dashboard')
}

const portalSynced = async (sync: StripeSync): Promise<void> => {
  const { configurations } = sync.client.billingPortal
  const { data } = await configurations.list({ active: true, limit: STRIPE_LIST_MAX })
  const has = data.find((entry) => entry.metadata?.[STRIPE_METADATA.USE] === STRIPE_PORTAL_USE)
  await settled(sync, {
    what: 'the billing page',
    wanted: STRIPE_PORTAL,
    has,
    make: () => configurations.create(STRIPE_PORTAL),
    change: () => configurations.update(has?.id ?? '', STRIPE_PORTAL),
  })
}

const colorsRead = ({ settings }: StripeAccount, say: StripeSync['say']): void => {
  const held = settings?.branding
  const differences = stripeDifferences(STRIPE_ACCOUNT_LOOK, {
    primary_color: held?.primary_color?.toLowerCase(),
    secondary_color: held?.secondary_color?.toLowerCase(),
  })
  if (differences.length === 0) say('the look of the billing page is in step')
  for (const { what, has, wants } of differences) {
    say(
      `the look of the billing page has ${what} ${has || DASHBOARD_BILLING_NONE} and should have ${wants}: change it at ${STRIPE_BRANDING_URL}`,
    )
  }
}

const accountRead = async ({ client, tax, say }: StripeSync): Promise<void> => {
  const account = await client.accounts.retrieveCurrent().catch(() => null)
  if (!account) say('this key cannot read the account')
  else if (account.charges_enabled) say('Stripe takes payments for this account')
  else say('Stripe takes no payments for this account yet: finish its activation in the dashboard')
  if (account) colorsRead(account, say)
  if (tax === STRIPE_TAX_MODES.MANAGED) {
    say('STRIPE_TAX is managed, so a checkout works only once Managed Payments is on')
  }
  if (tax !== STRIPE_TAX_MODES.AUTOMATIC) return
  const settings = await client.tax.settings.retrieve().catch(() => null)
  say(
    settings?.status === STRIPE_TAX_ACTIVE
      ? 'Stripe Tax is set up'
      : 'STRIPE_TAX is automatic, but Stripe Tax is not set up in the dashboard',
  )
}

export const billingSynced = async (
  client: StripeClient,
  asked: StripeSyncAsked,
  say: (line: string) => void,
): Promise<void> => {
  const sync: StripeSync = { ...asked, client, say }
  await productsSynced(sync)
  await pricesSynced(sync, await meterSynced(sync))
  await portalSynced(sync)
  await hookSynced(sync)
  await accountRead(sync)
}
