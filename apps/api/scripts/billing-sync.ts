import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_BILLING_APPLY_FLAG,
  DASHBOARD_BILLING_PRICES_FLAG,
  DASHBOARD_BILLING_PUBLIC,
  DASHBOARD_BILLING_SERVERS,
} from '#api/constants/dashboard-plans'
import {
  billingDifferences,
  billingHookProblems,
  billingPortalProblems,
  billingProductsWanted,
} from '#api/lib/dashboard/billing-sync'
import type { DashboardBillingWanted } from '#api/types/interfaces/dashboard-billing'
import type { DashboardPolarPrice } from '#api/types/types/dashboard-billing'
import { createPolar } from '@polar-sh/sdk/2026-10'

const accessToken = (process.env.POLAR_ACCESS_TOKEN ?? '').trim()
const apply = process.argv.includes(DASHBOARD_BILLING_APPLY_FLAG)
const reprice = process.argv.includes(DASHBOARD_BILLING_PRICES_FLAG)

if (!accessToken) {
  console.log('billing: POLAR_ACCESS_TOKEN is empty, so there is nothing to compare with.')
  process.exit(1)
}

const polar = createPolar({
  accessToken,
  environment:
    (process.env.POLAR_SERVER ?? '').trim() === DASHBOARD_BILLING_SERVERS.SANDBOX
      ? DASHBOARD_BILLING_SERVERS.SANDBOX
      : DASHBOARD_BILLING_SERVERS.PRODUCTION,
  eventQueue: null,
})

const pricesOf = (wanted: DashboardBillingWanted): DashboardPolarPrice[] => [
  { amount_type: 'fixed', price_amount: wanted.priceCents },
]

const settled = async (wanted: DashboardBillingWanted): Promise<void> => {
  const id = (process.env[wanted.env] ?? '').trim()
  if (!id) {
    if (!apply) {
      console.log(`billing: ${wanted.name} is missing. ${wanted.env} is empty.`)
      return
    }
    const made = await polar.products.create({
      name: wanted.name,
      description: wanted.description,
      recurring_interval: wanted.interval,
      visibility: DASHBOARD_BILLING_PUBLIC,
      prices: pricesOf(wanted),
      metadata: { plan: wanted.planId, interval: wanted.interval },
    })
    console.log(`billing: made ${wanted.name}. Set ${wanted.env} to ${made.id}`)
    return
  }
  const product = await polar.products.get(id)
  const prices = product.prices.filter((price) => !price.is_archived)
  const fixed = prices.find((price) => 'price_amount' in price)
  const differences = billingDifferences(wanted, {
    interval: product.recurring_interval,
    priceCents: fixed && 'price_amount' in fixed ? fixed.price_amount : null,
    metered: prices.some((price) => 'meter_id' in price),
    visibility: product.visibility,
    description: product.description,
  })
  if (differences.length === 0) {
    console.log(`billing: ${wanted.name} is in step (${id})`)
    return
  }
  for (const difference of differences) {
    console.log(
      `billing: ${wanted.name} has ${difference.what} ${difference.has} and the plans want ${difference.wants}`,
    )
  }
  if (!apply) return
  await polar.products.update(id, {
    description: wanted.description,
    ...(reprice ? { prices: pricesOf(wanted), visibility: DASHBOARD_BILLING_PUBLIC } : {}),
  })
  console.log(`billing: gave ${wanted.name} the ${reprice ? 'price and the ' : ''}description of the plan`)
}

const portalRead = async (): Promise<void> => {
  const page = await polar.organizations.list({ limit: 1 }).catch(() => null)
  const organization = page?.items[0]
  if (!organization) {
    console.log('billing: this token cannot read the settings of the organization.')
    return
  }
  const { subscription_settings: subscriptions, customer_portal_settings: portal } = organization
  const problems = billingPortalProblems({
    changes: subscriptions.allow_customer_updates && portal.subscription.update_plan,
    several: subscriptions.allow_multiple_subscriptions,
    proration: subscriptions.proration_behavior,
    usage: portal.usage.show,
  })
  for (const problem of problems) console.log(`billing: ${problem}. Change it in Polar's settings.`)
  if (problems.length === 0) console.log('billing: a customer can change plan on the billing page')
  console.log(
    organization.capabilities.checkout_payments
      ? 'billing: Polar takes payments for this organization'
      : `billing: Polar takes no payments for this organization yet, its status is ${organization.status}`,
  )
}

const hookRead = async (): Promise<void> => {
  const address = `${(process.env.API_URL ?? '').trim()}${API_PATHS.DASHBOARD_HOOK_POLAR}`
  const page = await polar.webhooks.listWebhookEndpoints().catch(() => null)
  if (!page) {
    console.log('billing: this token cannot read the webhooks of the organization.')
    return
  }
  const hooks = await Promise.all(
    page.items.map(async ({ id, url, enabled, api_version, events }) => {
      const sent = await polar.webhooks.listWebhookDeliveries({ endpoint_id: id, limit: 1 })
      return { url, enabled, version: api_version, events, refused: sent.items[0]?.succeeded === false }
    }),
  )
  const problems = billingHookProblems(hooks, address)
  for (const problem of problems) console.log(`billing: ${problem} (${address})`)
  if (problems.length === 0) console.log(`billing: the webhook is in step (${address})`)
}

for (const wanted of billingProductsWanted()) await settled(wanted)
await hookRead()
await portalRead()
if (!apply) {
  console.log(
    `billing: nothing was changed. Run it with ${DASHBOARD_BILLING_APPLY_FLAG} to make what is missing and to bring the descriptions in step, and add ${DASHBOARD_BILLING_PRICES_FLAG} to change the prices of products that exist.`,
  )
}
