import {
  DASHBOARD_BILLING_APPLY_FLAG,
  DASHBOARD_BILLING_EXTRA_EVENT,
  DASHBOARD_BILLING_EXTRA_PROPERTY,
  DASHBOARD_BILLING_METER_NAME,
  DASHBOARD_BILLING_METERS_PAGE,
  DASHBOARD_BILLING_NAME_FIELD,
  DASHBOARD_BILLING_PRICES_FLAG,
  DASHBOARD_BILLING_SERVERS,
} from '#api/constants/dashboard-plans'
import { DASHBOARD_BILLING_INTERVALS } from '#api/constants/dashboard-sets'
import { billingDifferences, billingProductsWanted } from '#api/lib/dashboard/billing-sync'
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

const meterOf = async (): Promise<string | null> => {
  const page = await polar.meters.list({
    query: DASHBOARD_BILLING_METER_NAME,
    limit: DASHBOARD_BILLING_METERS_PAGE,
  })
  const found = page.items.find((meter) => meter.name === DASHBOARD_BILLING_METER_NAME)
  if (found) return found.id
  if (!apply) return null
  const made = await polar.meters.create({
    name: DASHBOARD_BILLING_METER_NAME,
    filter: {
      conjunction: 'and',
      clauses: [
        {
          property: DASHBOARD_BILLING_NAME_FIELD,
          operator: 'eq',
          value: DASHBOARD_BILLING_EXTRA_EVENT,
        },
      ],
    },
    aggregation: { func: 'sum', property: DASHBOARD_BILLING_EXTRA_PROPERTY },
  })
  console.log(`billing: made the meter "${made.name}" (${made.id})`)
  return made.id
}

const pricesOf = (
  wanted: DashboardBillingWanted,
  meterId: string | null,
): DashboardPolarPrice[] => {
  const fixed: DashboardPolarPrice = { amount_type: 'fixed', price_amount: wanted.priceCents }
  if (wanted.unitAmount === null || !meterId) return [fixed]
  return [fixed, { amount_type: 'metered_unit', meter_id: meterId, unit_amount: wanted.unitAmount }]
}

const settled = async (wanted: DashboardBillingWanted, meterId: string | null): Promise<void> => {
  const id = (process.env[wanted.env] ?? '').trim()
  const yearly = wanted.interval === DASHBOARD_BILLING_INTERVALS.YEAR
  if (!id) {
    if (!apply) {
      console.log(`billing: ${wanted.name} is missing. ${wanted.env} is empty.`)
      return
    }
    const made = await polar.products.create({
      name: wanted.name,
      recurring_interval: wanted.interval,
      ...(yearly ? { meter_interval: DASHBOARD_BILLING_INTERVALS.MONTH } : {}),
      prices: pricesOf(wanted, meterId),
      metadata: { plan: wanted.planId, interval: wanted.interval },
    })
    console.log(`billing: made ${wanted.name}. Set ${wanted.env} to ${made.id}`)
    return
  }
  const product = await polar.products.get(id)
  const fixed = product.prices.find((price) => 'price_amount' in price && !price.is_archived)
  const metered = product.prices.find((price) => 'unit_amount' in price && !price.is_archived)
  const differences = billingDifferences(wanted, {
    interval: product.recurring_interval,
    priceCents: fixed && 'price_amount' in fixed ? fixed.price_amount : null,
    unitAmount: metered && 'unit_amount' in metered ? metered.unit_amount : null,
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
  if (!apply || !reprice) return
  await polar.products.update(id, { prices: pricesOf(wanted, meterId) })
  console.log(`billing: gave ${wanted.name} the prices of the plans`)
}

const meterId = await meterOf()
if (!meterId) console.log(`billing: the meter "${DASHBOARD_BILLING_METER_NAME}" is missing.`)
for (const wanted of billingProductsWanted()) await settled(wanted, meterId)
if (!apply) {
  console.log(
    `billing: nothing was changed. Run it with ${DASHBOARD_BILLING_APPLY_FLAG} to make what is missing, and add ${DASHBOARD_BILLING_PRICES_FLAG} to change the prices of products that exist.`,
  )
}
