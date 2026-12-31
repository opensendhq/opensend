import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_BILLING_APPLY_FLAG,
  DASHBOARD_BILLING_PRICES_FLAG,
  DASHBOARD_BILLING_WEBHOOK_FLAG,
} from '#api/constants/dashboard-plans'
import {
  STRIPE_HOOK_SECRET_COMMAND,
  STRIPE_HOOK_SECRET_PLACE,
  STRIPE_HOOK_SECRET_PROGRAM,
  STRIPE_LIVE_MARK,
} from '#api/constants/stripe-sync'
import { billingSynced } from '#api/lib/dashboard/billing-sync'
import { stripeClientOf } from '#api/lib/dashboard/stripe-read'
import { spawnSync } from 'node:child_process'

const say = (line: string): void => console.log(`billing: ${line}`)

const secretKey = (process.env.STRIPE_SECRET_KEY ?? '').trim()
const apply = process.argv.includes(DASHBOARD_BILLING_APPLY_FLAG)
const reprice = process.argv.includes(DASHBOARD_BILLING_PRICES_FLAG)
const connects = process.argv.includes(DASHBOARD_BILLING_WEBHOOK_FLAG)

const keep = (secret: string): boolean => {
  const place = Object.entries(STRIPE_HOOK_SECRET_PLACE).flatMap(([flag, name]) => [
    flag,
    process.env[name] ?? '',
  ])
  if (place.includes('')) return false
  const { status } = spawnSync(
    STRIPE_HOOK_SECRET_PROGRAM,
    [...STRIPE_HOOK_SECRET_COMMAND, ...place],
    { input: secret, stdio: ['pipe', 'ignore', 'inherit'] },
  )
  return status === 0
}

if (!secretKey) {
  say('STRIPE_SECRET_KEY is empty, so there is nothing to compare with.')
  process.exit(1)
}

say(secretKey.includes(STRIPE_LIVE_MARK) ? 'this is the live account' : 'this is a sandbox')

await billingSynced(
  await stripeClientOf(secretKey),
  {
    apply,
    reprice,
    connects,
    hook: `${(process.env.API_URL ?? '').trim()}${API_PATHS.DASHBOARD_HOOK_STRIPE}`,
    tax: (process.env.STRIPE_TAX ?? '').trim(),
    hookSecret: { isHeld: Boolean((process.env.STRIPE_WEBHOOK_SECRET ?? '').trim()), keep },
  },
  say,
)

if (!apply) {
  say(
    `nothing was changed. Run it with ${DASHBOARD_BILLING_APPLY_FLAG} to make what is missing and to bring the rest in step, and add ${DASHBOARD_BILLING_PRICES_FLAG} to put a new price in place of one that differs. Who pays already keeps the old one until they change plan. The webhook is made only with ${DASHBOARD_BILLING_WEBHOOK_FLAG} too, because its signing secret turns payments on with the next deploy.`,
  )
}
