import { PRODUCT_SITE_URL } from '#api/constants/product-config'
import {
  STRIPE_EVENTS,
  STRIPE_EXTRA_NAME,
  STRIPE_LIST_MAX,
  STRIPE_SIGNATURE_HEADER,
  STRIPE_SIGNATURE_TIME,
  STRIPE_SIGNATURE_VERSION,
  STRIPE_SUBSCRIPTION_EXPAND,
  STRIPE_SUBSCRIPTION_OBJECT,
  STRIPE_TAX_MODES,
} from '#api/constants/stripe'
import {
  STRIPE_REHEARSAL_BACK_S,
  STRIPE_REHEARSAL_CARD,
  STRIPE_REHEARSAL_CENTS_OFF,
  STRIPE_REHEARSAL_MINUTE_S,
  STRIPE_REHEARSAL_PAGE_OPEN,
  STRIPE_REHEARSAL_PAY_MS,
  STRIPE_REHEARSAL_POLL_GROWTH,
  STRIPE_REHEARSAL_POLL_MAX_MS,
  STRIPE_REHEARSAL_SECRET,
  STRIPE_REHEARSAL_STEP_S,
  STRIPE_REHEARSAL_WAIT_MS,
} from '#api/constants/stripe-rehearsal'
import { checkoutParams, stripeBilling } from '#api/lib/dashboard/billing-stripe'
import { checkoutLookOf } from '#api/lib/dashboard/checkout-look'
import { signedWith } from '#api/lib/dashboard/seal'
import { stripePricesOf } from '#api/lib/dashboard/stripe-client'
import { movePreviewed } from '#api/lib/dashboard/stripe-moves'
import { stripeIdOf, stripeTime } from '#api/lib/dashboard/stripe-read'
import { stripeSeconds } from '#api/lib/dashboard/stripe-subscription'
import type { DashboardBillingReading } from '#api/types/interfaces/dashboard'
import type {
  StripeBought,
  StripePlanChoice,
  StripeRehearsal,
  StripeRehearsalAct,
  StripeRehearsalFinding,
  StripeStage,
  StripeToldEvent,
} from '#api/types/interfaces/stripe'
import type { StripeCheckoutParams, StripeTaxMode } from '#api/types/types/stripe'

const wholeMinute = (seconds: number): number =>
  Math.floor(seconds / STRIPE_REHEARSAL_MINUTE_S) * STRIPE_REHEARSAL_MINUTE_S

const until = async <Answer>(
  what: string,
  pollMs: number,
  ask: () => Promise<Answer>,
  isThere: (answer: Answer) => boolean,
  waitMs: number = STRIPE_REHEARSAL_WAIT_MS,
): Promise<Answer> => {
  const last = Date.now() + waitMs
  for (let pause = pollMs; ; pause *= STRIPE_REHEARSAL_POLL_GROWTH) {
    await Bun.sleep(Math.min(pause, STRIPE_REHEARSAL_POLL_MAX_MS))
    const answer = await ask()
    if (isThere(answer)) return answer
    if (Date.now() > last) throw new Error(`${what} took too long`)
  }
}

const signedHeaders = async (raw: string): Promise<Headers> => {
  const seconds = stripeSeconds(Date.now())
  const signature = await signedWith(STRIPE_REHEARSAL_SECRET, `${seconds}.${raw}`)
  return new Headers({
    [STRIPE_SIGNATURE_HEADER]: `${STRIPE_SIGNATURE_TIME}=${seconds},${STRIPE_SIGNATURE_VERSION}=${signature}`,
  })
}

export const rehearsedCheckout = async (
  { client, secretKey }: StripeRehearsal,
  customerId: string,
  choice: StripePlanChoice,
  tax: StripeTaxMode,
): Promise<StripeCheckoutParams> =>
  checkoutParams(
    { secretKey, webhookSecret: STRIPE_REHEARSAL_SECRET, tax },
    {
      ...choice,
      workspaceId: customerId,
      customerId,
      returnUrl: PRODUCT_SITE_URL,
      backUrl: PRODUCT_SITE_URL,
      look: checkoutLookOf({ appUrl: PRODUCT_SITE_URL }),
    },
    await stripePricesOf(client, secretKey, choice),
  )

const stageSet = async (
  rehearsal: StripeRehearsal,
  { name, choice, sold }: StripeRehearsalAct,
  clockId: string,
  startsAt: number,
  findings: StripeRehearsalFinding[],
): Promise<StripeStage> => {
  const { client, secretKey, meterId, pollMs, settleMs, asks } = rehearsal
  const billing = stripeBilling({
    STRIPE_SECRET_KEY: secretKey,
    STRIPE_WEBHOOK_SECRET: STRIPE_REHEARSAL_SECRET,
  })
  if (!billing) throw new Error('payments are off')
  const customer = await client.customers.create({
    name: `Rehearsal: ${name}`,
    test_clock: clockId,
  })
  const attached = async (card: string): Promise<string> =>
    (await client.paymentMethods.attach(card, { customer: customer.id })).id
  const { line_items, subscription_data } = await rehearsedCheckout(
    rehearsal,
    customer.id,
    choice,
    STRIPE_TAX_MODES.NONE,
  )
  const buys = async (): Promise<string> => {
    const { id } = await client.subscriptions.create({
      customer: customer.id,
      items: (line_items ?? []).map(({ price, quantity }) => ({ price, quantity })),
      billing_mode: subscription_data?.billing_mode,
      metadata: subscription_data?.metadata,
      default_payment_method: await attached(STRIPE_REHEARSAL_CARD),
    })
    return id
  }
  const reads = async (told: StripeToldEvent): Promise<DashboardBillingReading> => {
    const raw = JSON.stringify(told)
    return billing.read(raw, await signedHeaders(raw), (_workspaceId, work) => work())
  }
  const paysPage = async (): Promise<string> => {
    const { id, url } = await client.checkout.sessions.create(
      await rehearsedCheckout(rehearsal, customer.id, choice, STRIPE_TAX_MODES.MANAGED),
    )
    asks(name, url ?? '')
    const { subscription } = await until(
      'paying the page',
      pollMs,
      () => client.checkout.sessions.retrieve(id),
      ({ status }) => status !== STRIPE_REHEARSAL_PAGE_OPEN,
      STRIPE_REHEARSAL_PAY_MS,
    )
    return stripeIdOf(subscription)
  }
  const subscriptionId = sold ? await paysPage() : await buys()
  const event: StripeToldEvent = {
    data: {
      object: { object: STRIPE_SUBSCRIPTION_OBJECT, id: subscriptionId, customer: customer.id },
    },
  }
  const bought: StripeBought = { customerId: customer.id, subscriptionId }
  const reported = new Set<string>()
  let at = startsAt
  let used = 0

  const counted = async (): Promise<number> => {
    const { data } = await client.billing.meters.listEventSummaries(meterId, {
      customer: customer.id,
      start_time: startsAt,
      end_time: wholeMinute(at) + STRIPE_REHEARSAL_MINUTE_S,
      limit: STRIPE_LIST_MAX,
    })
    return data.reduce((sum, { aggregated_value }) => sum + aggregated_value, 0)
  }

  const holds = (about: string, wanted: unknown, seen: unknown): void => {
    const [asked, had] = [JSON.stringify(wanted), JSON.stringify(seen)]
    findings.push({ act: name, about, wanted: asked, seen: had, right: asked === had })
  }

  return {
    client,
    customerId: customer.id,
    startsAt,
    buys,
    to: async (next) => {
      while (at < next) {
        at = Math.min(next, at + STRIPE_REHEARSAL_STEP_S)
        await client.testHelpers.testClocks.advance(clockId, { frozen_time: at })
        await until(
          'the clock',
          pollMs,
          () => client.testHelpers.testClocks.retrieve(clockId),
          ({ status }) => status !== 'advancing',
        )
      }
    },
    holds,
    costs: (about, wanted, seen) => {
      const near = Math.abs(wanted - seen) <= STRIPE_REHEARSAL_CENTS_OFF
      holds(about, near ? seen : wanted, seen)
    },
    tells: async () => {
      const { tend } = await reads(event)
      await tend?.()
      const { change } = await reads(event)
      if (!change) throw new Error('the subscription is not read as a plan')
      return change
    },
    held: () => client.subscriptions.retrieve(subscriptionId, { expand: STRIPE_SUBSCRIPTION_EXPAND }),
    uses: async (count, use = {}) => {
      const { id = `${clockId}_${reported.size}`, at: when = at } = use
      await billing.report({ id, customerId: customer.id, at: stripeTime(when), count })
      if (reported.has(id)) await Bun.sleep(settleMs)
      else used += count
      reported.add(id)
      return until('counting what was reported', pollMs, counted, (sum) => sum >= used).catch(counted)
    },
    previews: (to) => movePreviewed(client, secretKey, { ...bought, ...to }),
    moves: (to, shownCents) =>
      billing.move({ ...bought, ...to }, shownCents ?? null, (work) => work()),
    discounted: async (percent_off) => {
      const { id: coupon } = await client.coupons.create({ percent_off, duration: 'forever' })
      await client.subscriptions.update(subscriptionId, { discounts: [{ coupon }] })
      return coupon
    },
    newest: async () => {
      const { data } = await client.invoices.list({ subscription: subscriptionId, limit: 1 })
      const [invoice] = data
      if (!invoice) throw new Error('there is no invoice')
      return invoice
    },
    extras: ({ lines }) =>
      lines.data
        .filter(({ pricing }) => pricing?.price_details?.product === STRIPE_EXTRA_NAME)
        .reduce((sum, { amount }) => sum + amount, 0),
    card: async (card) => {
      const id = await attached(card)
      await client.customers.update(customer.id, { invoice_settings: { default_payment_method: id } })
      const { tend } = await reads({
        type: STRIPE_EVENTS.CUSTOMER_UPDATED,
        data: {
          object: { id: customer.id },
          previous_attributes: { invoice_settings: { default_payment_method: null } },
        },
      })
      await tend?.()
      return id
    },
    forgets: () => billing.forget({ customerId: customer.id, reports: [], lately: used > 0 }),
  }
}

export const stripeActPlayed = async (
  rehearsal: StripeRehearsal,
  act: StripeRehearsalAct,
): Promise<StripeRehearsalFinding[]> => {
  const findings: StripeRehearsalFinding[] = []
  const { testClocks } = rehearsal.client.testHelpers
  const startsAt = wholeMinute(
    stripeSeconds(Date.now()) - (act.fresh ? 0 : STRIPE_REHEARSAL_BACK_S),
  )
  let clockId = ''
  try {
    clockId = (await testClocks.create({ frozen_time: startsAt, name: act.name })).id
    await act.play(await stageSet(rehearsal, act, clockId, startsAt, findings))
  } catch (cause) {
    const seen = cause instanceof Error ? cause.message : String(cause)
    findings.push({ act: act.name, about: 'it plays to the end', wanted: 'yes', seen, right: false })
  }
  if (clockId) await testClocks.del(clockId).catch(() => undefined)
  return findings
}
