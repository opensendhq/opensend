import { STRIPE_LIST_MAX } from '#api/constants/stripe'
import {
  STRIPE_REHEARSAL_KEY_NAME,
  STRIPE_REHEARSAL_LANES,
  STRIPE_REHEARSAL_PAGES,
  STRIPE_REHEARSAL_PAY_CARD,
  STRIPE_REHEARSAL_POLL_MS,
  STRIPE_REHEARSAL_SETTLE_MS,
  STRIPE_REHEARSAL_TOLD,
  STRIPE_SANDBOX_MARK,
} from '#api/constants/stripe-rehearsal'
import { STRIPE_METER } from '#api/constants/stripe-sync'
import { billingSynced } from '#api/lib/dashboard/billing-sync'
import { stripeClientOf } from '#api/lib/dashboard/stripe-read'
import {
  stripeEventsRead,
  stripePagesOpened,
  stripeRehearsalActs,
} from '#api/testing/stripe-rehearsal'
import { stripeActPlayed } from '#api/testing/stripe-stage'
import type { StripeRehearsal, StripeRehearsalFinding } from '#api/types/interfaces/stripe'

const say = (line: string): void => console.log(`rehearsal: ${line}`)

const secretKey = (process.env[STRIPE_REHEARSAL_KEY_NAME] ?? '').trim()

if (!secretKey.includes(STRIPE_SANDBOX_MARK)) {
  say(
    secretKey
      ? `${STRIPE_REHEARSAL_KEY_NAME} is not the key of a sandbox, so nothing was done.`
      : `${STRIPE_REHEARSAL_KEY_NAME} is empty. Make a sandbox in the dashboard of Stripe, copy its secret key and set it with: envless var set ${STRIPE_REHEARSAL_KEY_NAME} --workspace ${process.env.ENVLESS_WORKSPACE} --product ${process.env.ENVLESS_PRODUCT} --project server --env local`,
  )
  process.exit(1)
}

const asked = process.argv.slice(2)
const parts = [
  STRIPE_REHEARSAL_PAGES,
  ...stripeRehearsalActs().map(({ name }) => name),
  STRIPE_REHEARSAL_TOLD,
]
const isAsked = (name: string): boolean => asked.length === 0 || asked.includes(name)
const unknown = asked.filter((name) => !parts.includes(name))

if (unknown.length > 0) {
  say(`there is no part called ${unknown.join(', ')}. The parts are: ${parts.join(', ')}.`)
  process.exit(1)
}

const different: StripeRehearsalFinding[] = []

const told = (findings: StripeRehearsalFinding[]): void => {
  for (const { act, about, wanted, seen, right } of findings) {
    if (wanted === null) say(`${act}: ${about}: ${seen}`)
    else if (right) say(`${act}: ${about}: as expected, ${seen}`)
    else say(`${act}: ${about}: DIFFERENT, expected ${wanted} and got ${seen}`)
  }
  different.push(...findings.filter(({ right }) => !right))
}

const client = await stripeClientOf(secretKey)
await billingSynced(
  client,
  { apply: true, reprice: true, connects: false, hook: '', tax: '' },
  say,
)
const { data: meters } = await client.billing.meters.list({
  status: 'active',
  limit: STRIPE_LIST_MAX,
})
const meterId = meters.find(({ event_name }) => event_name === STRIPE_METER.event_name)?.id ?? ''
const rehearsal: StripeRehearsal = {
  client,
  secretKey,
  meterId,
  pollMs: STRIPE_REHEARSAL_POLL_MS,
  settleMs: STRIPE_REHEARSAL_SETTLE_MS,
  asks: (act, url) =>
    say(`${act}: somebody has to pay this page with the card ${STRIPE_REHEARSAL_PAY_CARD}: ${url}`),
}

if (isAsked(STRIPE_REHEARSAL_PAGES)) told(await stripePagesOpened(rehearsal))

const waiting = stripeRehearsalActs().filter(
  ({ name, sold }) => isAsked(name) && (!sold || asked.includes(name)),
)
for (const { name, sold } of stripeRehearsalActs()) {
  if (sold && !asked.includes(name)) say(`${name}: not played, ask for it by its name`)
}
const lane = async (): Promise<void> => {
  for (let act = waiting.shift(); act; act = waiting.shift()) {
    say(`${act.name}: begins`)
    told(await stripeActPlayed(rehearsal, act))
  }
}
await Promise.all(Array.from({ length: STRIPE_REHEARSAL_LANES }, lane))

if (isAsked(STRIPE_REHEARSAL_TOLD)) told(await stripeEventsRead(rehearsal))

say(
  different.length === 0
    ? 'Stripe does everything as expected.'
    : `Stripe does ${different.length} of these things differently.`,
)
process.exit(different.length === 0 ? 0 : 1)
