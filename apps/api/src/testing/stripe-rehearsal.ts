import {
  DASHBOARD_PLANS,
  dashboardExtraCents,
  dashboardPlanPriceCents,
} from '#api/constants/dashboard-plans'
import {
  DASHBOARD_BILLING_INTERVALS,
  DASHBOARD_PLAN_IDS,
  DASHBOARD_PLAN_STARTS,
  DASHBOARD_REFUSALS,
} from '#api/constants/dashboard-sets'
import { PRODUCT_SITE_URL } from '#api/constants/product-config'
import { valuesOf } from '#api/constants/sets'
import {
  STRIPE_EVENTS,
  STRIPE_INVOICE_STATUSES,
  STRIPE_LIST_MAX,
  STRIPE_RENEWAL_REASON,
  STRIPE_SUBSCRIPTION_STATUSES,
  STRIPE_TAX_MODES,
} from '#api/constants/stripe'
import {
  STRIPE_REHEARSAL_BAD_CARD,
  STRIPE_REHEARSAL_CARD,
  STRIPE_REHEARSAL_DAY_S,
  STRIPE_REHEARSAL_DRAFT_S,
  STRIPE_REHEARSAL_EMAIL,
  STRIPE_REHEARSAL_EVENTS,
  STRIPE_REHEARSAL_LATE_S,
  STRIPE_REHEARSAL_MINUTE_S,
  STRIPE_REHEARSAL_OTHER_CARD,
  STRIPE_REHEARSAL_PAGES,
  STRIPE_REHEARSAL_PERCENT_OFF,
  STRIPE_REHEARSAL_SECRET,
  STRIPE_REHEARSAL_TOLD,
} from '#api/constants/stripe-rehearsal'
import { stripeBilling } from '#api/lib/dashboard/billing-stripe'
import { DashboardError } from '#api/lib/dashboard/errors'
import { stripeIdOf, stripeItemsOf } from '#api/lib/dashboard/stripe-read'
import {
  cardChangedOf,
  stripeSeconds,
  subscriptionToldOf,
} from '#api/lib/dashboard/stripe-subscription'
import { stripeSoldPlans } from '#api/lib/dashboard/stripe-wanted'
import { isManaged } from '#api/lib/dashboard/stripe-steps'
import { rehearsedCheckout } from '#api/testing/stripe-stage'
import type { DashboardBillingChange } from '#api/types/interfaces/dashboard'
import type {
  StripePlanChoice,
  StripeRehearsal,
  StripeRehearsalAct,
  StripeRehearsalFinding,
  StripeStage,
  StripeToldEvent,
} from '#api/types/interfaces/stripe'
import type { DashboardPlanId } from '#api/types/types/dashboard-sets'
import type { StripeRehearsalPlay, StripeTaxMode } from '#api/types/types/stripe'

const byMonth = (planId: DashboardPlanId): StripePlanChoice => ({
  planId,
  interval: DASHBOARD_BILLING_INTERVALS.MONTH,
})

const byYear = (planId: DashboardPlanId): StripePlanChoice => ({
  planId,
  interval: DASHBOARD_BILLING_INTERVALS.YEAR,
})

const priceOf = ({ planId, interval }: StripePlanChoice): number =>
  dashboardPlanPriceCents(DASHBOARD_PLANS[planId], interval)

const extraOf = (planId: DashboardPlanId, emails: number): number =>
  dashboardExtraCents(DASHBOARD_PLANS[planId].extraEmailCents, emails)

const renewalOf = ({ renewsAt }: DashboardBillingChange): number => stripeSeconds(renewsAt ?? 0)

const extraMonthOf = async ({ held, startsAt }: StripeStage): Promise<number> =>
  stripeItemsOf(await held())?.extra?.current_period_end ?? startsAt

const cardOf = async ({ held }: StripeStage): Promise<string> =>
  stripeIdOf((await held()).default_payment_method)

const largerPlan: StripeRehearsalPlay = async (stage) => {
  const { costs, extras, holds, newest, startsAt, tells, uses } = stage
  const larger = byMonth(DASHBOARD_PLAN_IDS.MAX)
  const bought = await tells()
  const ends = renewalOf(bought)
  holds(
    'a plan paid by the month is read as paid',
    [DASHBOARD_PLAN_IDS.PRO, true, false, false],
    [bought.planId, bought.active, bought.overdue, bought.owes],
  )
  await stage.to(startsAt + 5 * STRIPE_REHEARSAL_DAY_S)
  holds('Stripe counts the extra emails it is told of', 10_000, await uses(10_000))
  const at = startsAt + 5 * STRIPE_REHEARSAL_DAY_S + STRIPE_REHEARSAL_MINUTE_S
  await stage.to(at)
  const before = extraOf(DASHBOARD_PLAN_IDS.PRO, 10_000)
  const seen = await stage.previews(larger)
  const share = (ends - at) / (ends - startsAt)
  costs(
    'the preview is a new month, less the rest of the old one, and the extra emails so far',
    priceOf(larger) - priceOf(byMonth(DASHBOARD_PLAN_IDS.PRO)) * share + before,
    seen.dueCents,
  )
  const made = await stage.moves(larger, seen.dueCents)
  costs('the move costs what the preview said', seen.dueCents, made.dueCents)
  holds('its invoice has those extra emails, at the old rate', before, extras(await newest()))
  const moved = await tells()
  holds(
    'the larger plan is read, with a month that starts today',
    [larger.planId, true],
    [moved.planId, renewalOf(moved) > ends],
  )
  await stage.to(at + STRIPE_REHEARSAL_DAY_S)
  await uses(5_000)
  await stage.to(renewalOf(moved) + STRIPE_REHEARSAL_DRAFT_S)
  const renewal = await newest()
  const after = extraOf(larger.planId, 5_000)
  holds('the renewal has the ones since the move, at the new rate', after, extras(renewal))
  costs('the renewal costs the plan and those', priceOf(larger) + after, renewal.total)
}

const smallerPlan: StripeRehearsalPlay = async (stage) => {
  const { costs, extras, holds, newest, startsAt, tells, uses } = stage
  const smaller = byMonth(DASHBOARD_PLAN_IDS.STARTER)
  const bought = await tells()
  const ends = renewalOf(bought)
  const asked = await stage.moves(smaller)
  holds(
    'a smaller plan waits for the renewal and costs nothing now',
    [DASHBOARD_PLAN_STARTS.RENEWAL, bought.renewsAt, 0],
    [asked.starts, asked.startsAt, asked.dueCents],
  )
  const planned = await tells()
  holds(
    'the plan paid for stays, and the next one is told',
    [DASHBOARD_PLAN_IDS.PRO, { ...smaller, startsAt: bought.renewsAt }],
    [planned.planId, planned.next],
  )
  const card = await stage.card(STRIPE_REHEARSAL_OTHER_CARD)
  holds('a new card is the card of the plan at once', card, await cardOf(stage))
  await stage.to(startsAt + 10 * STRIPE_REHEARSAL_DAY_S)
  await uses(3_000)
  await stage.to(ends + STRIPE_REHEARSAL_DRAFT_S)
  holds('and after the renewal', card, await cardOf(stage))
  const renewal = await newest()
  const before = extraOf(DASHBOARD_PLAN_IDS.PRO, 3_000)
  holds('the invoice of the renewal is one', STRIPE_RENEWAL_REASON, renewal.billing_reason)
  holds('its extra emails are at the rate of the plan before', before, extras(renewal))
  costs('it costs the smaller plan and those', priceOf(smaller) + before, renewal.total)
  const turned = await tells()
  holds(
    'the smaller plan is read, with nothing ahead',
    [smaller.planId, null, true],
    [turned.planId, turned.next, turned.active],
  )
  holds('the plan can be moved again', null, (await stage.held()).schedule)
  await stage.to(ends + STRIPE_REHEARSAL_DAY_S)
  await uses(1_000)
  await stage.to(renewalOf(turned) + STRIPE_REHEARSAL_DRAFT_S)
  holds(
    'the month after has the rate of the smaller plan',
    extraOf(smaller.planId, 1_000),
    extras(await newest()),
  )
}

const yearPlan: StripeRehearsalPlay = async (stage) => {
  const { holds, newest, startsAt, tells, uses } = stage
  const bought = await tells()
  const first = await extraMonthOf(stage)
  holds('the extra emails are put beside a plan paid by the year', true, first > startsAt)
  await stage.to(startsAt + 3 * STRIPE_REHEARSAL_DAY_S)
  await uses(2_000)
  await stage.to(first + STRIPE_REHEARSAL_DRAFT_S)
  const alone = await newest()
  const cost = extraOf(DASHBOARD_PLAN_IDS.PRO, 2_000)
  holds(
    'a month later they are on an invoice of their own, which is paid',
    [cost, STRIPE_INVOICE_STATUSES.PAID],
    [alone.total, alone.status],
  )
  holds('the plan is still paid for the year', bought.renewsAt, (await tells()).renewsAt)
  await stage.card(STRIPE_REHEARSAL_BAD_CARD)
  const second = await extraMonthOf(stage)
  await stage.to(first + STRIPE_REHEARSAL_DAY_S)
  await uses(2_000)
  await stage.to(second + STRIPE_REHEARSAL_DRAFT_S)
  const unpaid = await tells()
  holds(
    'when the card is refused for them, the plan stays and owes them',
    [true, false, true],
    [unpaid.active, unpaid.overdue, unpaid.owes],
  )
  const parked = await newest()
  holds(
    'Stripe does not try that invoice again by itself',
    [cost, STRIPE_INVOICE_STATUSES.OPEN, false],
    [parked.total, parked.status, parked.auto_advance],
  )
  holds(
    'the subscription is late meanwhile',
    STRIPE_SUBSCRIPTION_STATUSES.PAST_DUE,
    (await stage.held()).status,
  )
  await stage.card(STRIPE_REHEARSAL_CARD)
  const paid = await tells()
  holds(
    'another card pays them, and nothing is owed',
    [true, false, STRIPE_SUBSCRIPTION_STATUSES.ACTIVE],
    [paid.active, paid.owes, (await stage.held()).status],
  )
}

const unpaidPlan: StripeRehearsalPlay = async (stage) => {
  const { holds, tells } = stage
  const bought = await tells()
  await stage.card(STRIPE_REHEARSAL_BAD_CARD)
  await stage.to(renewalOf(bought) + STRIPE_REHEARSAL_DRAFT_S)
  const late = await tells()
  holds(
    'a plan whose renewal is not paid is on hold, and not over',
    [false, true, false, bought.renewsAt],
    [late.active, late.overdue, late.ended, late.renewsAt],
  )
  await stage.card(STRIPE_REHEARSAL_CARD)
  const paid = await tells()
  holds('another card pays it, and the plan is back', [true, false], [paid.active, paid.overdue])
}

const leftUnpaid: StripeRehearsalPlay = async (stage) => {
  const { holds, newest, tells } = stage
  const ends = renewalOf(await tells())
  await stage.card(STRIPE_REHEARSAL_BAD_CARD)
  await stage.to(ends + STRIPE_REHEARSAL_DRAFT_S)
  await tells()
  const { id } = await newest()
  await stage.moves(byMonth(DASHBOARD_PLAN_IDS.FREE))
  const left = await tells()
  holds('a plan on hold ends as soon as it is left', [true, false], [left.ended, left.owes])
  const { status } = await stage.client.invoices.retrieve(id)
  holds('nobody owes the month that was not used', 'void', status)
  holds('its customer is forgotten', true, await stage.forgets())
  const { deleted } = await stage.client.customers.retrieve(stage.customerId)
  holds('and is gone', true, deleted)
}

const leftWithBill: StripeRehearsalPlay = async (stage) => {
  const { extras, holds, newest, startsAt, tells, uses } = stage
  const ends = renewalOf(await tells())
  await stage.to(startsAt + 5 * STRIPE_REHEARSAL_DAY_S)
  await uses(5_000)
  await stage.card(STRIPE_REHEARSAL_BAD_CARD)
  await stage.to(ends + STRIPE_REHEARSAL_DRAFT_S)
  await tells()
  const { id } = await newest()
  await stage.moves(byMonth(DASHBOARD_PLAN_IDS.FREE))
  const left = await tells()
  holds('the plan is over, and the extra emails are owed', [true, true], [left.ended, left.owes])
  const bill = await stage.client.invoices.retrieve(id)
  const cost = extraOf(DASHBOARD_PLAN_IDS.PRO, 5_000)
  holds('the invoice had the extra emails and the next month', cost, extras(bill))
  holds(
    'only the extra emails are left to pay',
    [STRIPE_INVOICE_STATUSES.OPEN, cost],
    [bill.status, bill.amount_due],
  )
  holds('the workspace can be closed', true, await stage.forgets())
  const customer = await stage.client.customers.retrieve(stage.customerId)
  holds('its customer stays with the bill', false, customer.deleted ?? false)
}

const boughtTwice: StripeRehearsalPlay = async (stage) => {
  const { client, costs, holds, tells } = stage
  const second = await stage.buys()
  holds('the plan that was bought first is read', true, (await tells()).active)
  const ended = await client.subscriptions.retrieve(second)
  holds('the second one ends', STRIPE_SUBSCRIPTION_STATUSES.CANCELED, ended.status)
  await stage.to(stage.startsAt + STRIPE_REHEARSAL_DRAFT_S)
  const customer = await client.customers.retrieve(stage.customerId)
  costs(
    'an hour later, what it cost is kept for the next invoice',
    -priceOf(byMonth(DASHBOARD_PLAN_IDS.PRO)),
    customer.deleted ? 0 : customer.balance,
  )
}

const cancelledPlan: StripeRehearsalPlay = async (stage) => {
  const { holds, startsAt, tells, uses } = stage
  const free = byMonth(DASHBOARD_PLAN_IDS.FREE)
  const bought = await tells()
  holds('a customer with a plan is not forgotten', false, await stage.forgets())
  await stage.moves(free)
  const cancelled = await tells()
  holds(
    'a cancelled plan runs to the end of what is paid',
    [bought.renewsAt, true],
    [cancelled.cancelsAt, cancelled.active],
  )
  await stage.moves(byMonth(DASHBOARD_PLAN_IDS.PRO))
  const kept = await tells()
  holds(
    'it can be kept before that, and renews when it would have',
    [null, bought.renewsAt],
    [kept.cancelsAt, kept.renewsAt],
  )
  await stage.moves(free)
  await stage.to(startsAt + 10 * STRIPE_REHEARSAL_DAY_S)
  await uses(1_000)
  await stage.to(renewalOf(bought) + STRIPE_REHEARSAL_DRAFT_S)
  const over = await tells()
  holds('it ends on that day', [true, false, false], [over.ended, over.active, over.owes])
  await stage.to(renewalOf(bought) + 2 * STRIPE_REHEARSAL_DRAFT_S)
  const last = await stage.newest()
  holds(
    'its last invoice has the extra emails, and is paid',
    [extraOf(DASHBOARD_PLAN_IDS.PRO, 1_000), STRIPE_INVOICE_STATUSES.PAID],
    [last.total, last.status],
  )
}

const lastBillRefused: StripeRehearsalPlay = async (stage) => {
  const { holds, startsAt, tells, uses } = stage
  const bought = await tells()
  await stage.moves(byMonth(DASHBOARD_PLAN_IDS.FREE))
  await stage.to(startsAt + 10 * STRIPE_REHEARSAL_DAY_S)
  await uses(1_000)
  await stage.card(STRIPE_REHEARSAL_BAD_CARD)
  await stage.to(renewalOf(bought) + STRIPE_REHEARSAL_DRAFT_S)
  await tells()
  await stage.to(renewalOf(bought) + 2 * STRIPE_REHEARSAL_DRAFT_S)
  const over = await tells()
  holds('a last invoice nobody pays is still owed', [true, true], [over.ended, over.owes])
  await stage.card(STRIPE_REHEARSAL_CARD)
  const paid = await tells()
  holds('another card pays it after the plan', [true, false], [paid.ended, paid.owes])
}

const keptDiscount: StripeRehearsalPlay = async (stage) => {
  const { costs, holds, newest, tells } = stage
  const smaller = byMonth(DASHBOARD_PLAN_IDS.STARTER)
  const discounts = async (): Promise<number> => (await stage.held()).discounts.length
  const bought = await tells()
  const coupon = await stage.discounted(STRIPE_REHEARSAL_PERCENT_OFF)
  await stage.moves(smaller)
  holds('a discount stays when a smaller plan is planned', 1, await discounts())
  await stage.to(renewalOf(bought) + STRIPE_REHEARSAL_DRAFT_S)
  holds('and once that plan starts', 1, await discounts())
  costs(
    'which costs less for it',
    priceOf(smaller) * (1 - STRIPE_REHEARSAL_PERCENT_OFF / 100),
    (await newest()).total,
  )
  await stage.client.coupons.del(coupon)
}

const keptYear: StripeRehearsalPlay = async (stage) => {
  const { extras, holds, newest, startsAt, tells, uses } = stage
  const year = byYear(DASHBOARD_PLAN_IDS.PRO)
  const bought = await tells()
  await stage.to(startsAt + 3 * STRIPE_REHEARSAL_DAY_S)
  await stage.moves(byMonth(DASHBOARD_PLAN_IDS.FREE))
  const cancelled = await tells()
  holds(
    'a cancelled year runs to its end',
    [bought.renewsAt, bought.renewsAt],
    [cancelled.cancelsAt, cancelled.renewsAt],
  )
  await uses(2_000)
  await stage.to(startsAt + 35 * STRIPE_REHEARSAL_DAY_S)
  const cost = extraOf(DASHBOARD_PLAN_IDS.PRO, 2_000)
  holds('its extra emails are still billed each month', cost, extras(await newest()))
  await stage.moves(year)
  const kept = await tells()
  holds(
    'it can be kept, and renews when it would have',
    [null, bought.renewsAt],
    [kept.cancelsAt, kept.renewsAt],
  )
  await stage.to(renewalOf(bought) + STRIPE_REHEARSAL_DRAFT_S)
  const renewed = await tells()
  holds('then it renews', [true, year.interval], [renewed.active, renewed.interval])
  holds('for the price of a year', priceOf(year), (await newest()).total)
}

const manyMinds: StripeRehearsalPlay = async (stage) => {
  const { holds, newest, tells } = stage
  const [free, starter, pro] = [
    byMonth(DASHBOARD_PLAN_IDS.FREE),
    byMonth(DASHBOARD_PLAN_IDS.STARTER),
    byMonth(DASHBOARD_PLAN_IDS.PRO),
  ]
  const bought = await tells()
  const startsAt = bought.renewsAt
  await stage.moves(free)
  await stage.moves(starter)
  const planned = await tells()
  holds(
    'a smaller plan takes the place of a cancellation',
    [null, { ...starter, startsAt }],
    [planned.cancelsAt, planned.next],
  )
  await stage.moves(pro)
  holds('another plan takes its place', { ...pro, startsAt }, (await tells()).next)
  await stage.moves(free)
  const cancelled = await tells()
  holds(
    'a cancellation takes the place of that',
    [startsAt, null],
    [cancelled.cancelsAt, cancelled.next],
  )
  await stage.moves(starter)
  await stage.to(renewalOf(bought) + STRIPE_REHEARSAL_DRAFT_S)
  holds('what was chosen last is what starts', starter.planId, (await tells()).planId)
  holds('and costs its price', priceOf(starter), (await newest()).total)
}

const yearAndBack: StripeRehearsalPlay = async (stage) => {
  const { costs, extras, holds, newest, startsAt, tells, uses } = stage
  const [month, year] = [byMonth(DASHBOARD_PLAN_IDS.PRO), byYear(DASHBOARD_PLAN_IDS.PRO)]
  const ends = renewalOf(await tells())
  await stage.to(startsAt + 5 * STRIPE_REHEARSAL_DAY_S)
  await uses(1_000)
  const at = startsAt + 5 * STRIPE_REHEARSAL_DAY_S + STRIPE_REHEARSAL_MINUTE_S
  await stage.to(at)
  const before = extraOf(month.planId, 1_000)
  const seen = await stage.previews(year)
  const share = (ends - at) / (ends - startsAt)
  costs(
    'a year costs its price, less the rest of the month, and the extra emails so far',
    priceOf(year) - priceOf(month) * share + before,
    seen.dueCents,
  )
  const made = await stage.moves(year, seen.dueCents)
  costs('the move costs what the preview said', seen.dueCents, made.dueCents)
  holds('its invoice has those extra emails', before, extras(await newest()))
  const yearly = await tells()
  holds('the year is read', year.interval, yearly.interval)
  const asked = await stage.moves(month)
  holds(
    'the way back waits for the end of the year',
    [DASHBOARD_PLAN_STARTS.RENEWAL, yearly.renewsAt],
    [asked.starts, asked.startsAt],
  )
  await stage.to(renewalOf(yearly) + STRIPE_REHEARSAL_DRAFT_S)
  const back = await tells()
  holds(
    'then the plan is paid by the month',
    [month.interval, null, priceOf(month)],
    [back.interval, back.next, (await newest()).total],
  )
}

const refusedCard: StripeRehearsalPlay = async (stage) => {
  const { holds, newest, tells } = stage
  const larger = byMonth(DASHBOARD_PLAN_IDS.MAX)
  await tells()
  await stage.to(stage.startsAt + 2 * STRIPE_REHEARSAL_DAY_S)
  await stage.card(STRIPE_REHEARSAL_BAD_CARD)
  const { dueCents } = await stage.previews(larger)
  const answer = await stage.moves(larger, dueCents).then(
    () => '',
    (cause) => (cause instanceof DashboardError ? cause.code : String(cause)),
  )
  holds('a refused card is told as one', DASHBOARD_REFUSALS.PAYMENT_REFUSED, answer)
  holds(
    'it leaves the plan as it was, and no invoice to pay',
    [DASHBOARD_PLAN_IDS.PRO, true, STRIPE_INVOICE_STATUSES.PAID],
    [(await tells()).planId, (await tells()).active, (await newest()).status],
  )
  await stage.card(STRIPE_REHEARSAL_CARD)
  await stage.moves(larger, dueCents)
  holds('the same press goes through with another card', larger.planId, (await tells()).planId)
}

const reportTwice: StripeRehearsalPlay = async ({ holds, startsAt, tells, to, uses }) => {
  const id = `rehearsal_${crypto.randomUUID()}`
  await tells()
  await to(startsAt + STRIPE_REHEARSAL_DAY_S)
  holds('a report is counted', 500, await uses(500, { id }))
  holds('the same report sent again is not counted again', 500, await uses(500, { id }))
}

const lateReport: StripeRehearsalPlay = async (stage) => {
  const { extras, holds, newest, tells, uses } = stage
  const ends = renewalOf(await tells())
  await stage.to(ends + STRIPE_REHEARSAL_LATE_S)
  await uses(1_000, { at: ends - 1 })
  await uses(4_000)
  await stage.to(ends + STRIPE_REHEARSAL_DRAFT_S)
  holds(
    'a report with a time before the renewal is on the invoice of the renewal',
    extraOf(DASHBOARD_PLAN_IDS.PRO, 1_000),
    extras(await newest()),
  )
  await stage.to(renewalOf(await tells()) + STRIPE_REHEARSAL_DRAFT_S)
  holds(
    'one with a time after it is on the next',
    extraOf(DASHBOARD_PLAN_IDS.PRO, 4_000),
    extras(await newest()),
  )
}

const soldPlan: StripeRehearsalPlay = async (stage) => {
  const { costs, extras, holds, newest, startsAt, tells, uses } = stage
  const larger = byMonth(DASHBOARD_PLAN_IDS.MAX)
  const bought = await tells()
  holds(
    'Stripe is the seller, and the plan is read as paid',
    [true, DASHBOARD_PLAN_IDS.PRO, true, false],
    [isManaged(await stage.held()), bought.planId, bought.active, bought.owes],
  )
  await stage.to(startsAt + 5 * STRIPE_REHEARSAL_DAY_S)
  await uses(10_000)
  await stage.to(startsAt + 5 * STRIPE_REHEARSAL_DAY_S + STRIPE_REHEARSAL_MINUTE_S)
  const seen = await stage.previews(larger)
  const made = await stage.moves(larger, seen.dueCents)
  costs('a larger plan costs what the preview said', seen.dueCents, made.dueCents)
  const before = extraOf(DASHBOARD_PLAN_IDS.PRO, 10_000)
  holds('its invoice has the extra emails so far', before, extras(await newest()))
  const moved = await tells()
  holds('the larger plan is read', larger.planId, moved.planId)
  await stage.to(startsAt + 6 * STRIPE_REHEARSAL_DAY_S)
  await uses(5_000)
  const smaller = await stage.moves(byMonth(DASHBOARD_PLAN_IDS.STARTER))
  holds(
    'a smaller plan is planned for the renewal',
    [DASHBOARD_PLAN_STARTS.RENEWAL, DASHBOARD_PLAN_IDS.STARTER],
    [smaller.starts, (await tells()).next?.planId],
  )
  await stage.moves(byMonth(DASHBOARD_PLAN_IDS.FREE))
  const cancelled = await tells()
  holds(
    'a cancellation takes its place',
    [null, moved.renewsAt],
    [cancelled.next, cancelled.cancelsAt],
  )
  await stage.to(renewalOf(moved) + STRIPE_REHEARSAL_DRAFT_S)
  const over = await tells()
  holds('the plan ends on that day', [true, false, false], [over.ended, over.active, over.owes])
  await stage.to(renewalOf(moved) + 2 * STRIPE_REHEARSAL_DRAFT_S)
  const last = await newest()
  holds(
    'its last invoice has the extra emails, and is paid',
    [extraOf(larger.planId, 5_000), STRIPE_INVOICE_STATUSES.PAID],
    [extras(last), last.status],
  )
}

const soldYear: StripeRehearsalPlay = async (stage) => {
  const { extras, holds, newest, startsAt, tells, uses } = stage
  const larger = byMonth(DASHBOARD_PLAN_IDS.PRO)
  const smaller = byMonth(DASHBOARD_PLAN_IDS.STARTER)
  const bought = await tells()
  const first = await extraMonthOf(stage)
  const card = await cardOf(stage)
  holds(
    'Stripe is the seller, and the extra emails are put beside the year',
    [true, DASHBOARD_PLAN_IDS.STARTER, true],
    [isManaged(await stage.held()), bought.planId, first > startsAt],
  )
  await stage.to(startsAt + 3 * STRIPE_REHEARSAL_DAY_S)
  await uses(2_000)
  await stage.to(first + STRIPE_REHEARSAL_DRAFT_S)
  const alone = await newest()
  holds(
    'a month later they are on an invoice of their own, which is paid',
    [extraOf(DASHBOARD_PLAN_IDS.STARTER, 2_000), STRIPE_INVOICE_STATUSES.PAID],
    [extras(alone), alone.status],
  )
  const made = await stage.moves(larger)
  holds(
    'a larger plan by the month starts at once and is paid from the rest of the year',
    [DASHBOARD_PLAN_STARTS.NOW, 0],
    [made.starts, made.dueCents],
  )
  const moved = await tells()
  holds(
    'it is read, with a month in place of the year',
    [larger.planId, true],
    [moved.planId, renewalOf(moved) < renewalOf(bought)],
  )
  await stage.moves(smaller)
  holds('a smaller plan is planned', smaller.planId, (await tells()).next?.planId)
  await stage.to(renewalOf(moved) + STRIPE_REHEARSAL_DRAFT_S)
  const turned = await tells()
  holds(
    'and starts at the renewal',
    [smaller.planId, null, true],
    [turned.planId, turned.next, turned.active],
  )
  holds('with the card the year was paid with', card, await cardOf(stage))
}

export const stripeRehearsalActs = (): StripeRehearsalAct[] => [
  { name: 'a larger plan', choice: byMonth(DASHBOARD_PLAN_IDS.PRO), play: largerPlan },
  { name: 'a smaller plan', choice: byMonth(DASHBOARD_PLAN_IDS.PRO), play: smallerPlan },
  { name: 'a plan by the year', choice: byYear(DASHBOARD_PLAN_IDS.PRO), play: yearPlan },
  { name: 'from the month to the year', choice: byMonth(DASHBOARD_PLAN_IDS.PRO), play: yearAndBack },
  { name: 'a renewal nobody pays', choice: byMonth(DASHBOARD_PLAN_IDS.PRO), play: unpaidPlan },
  { name: 'a cancelled plan', choice: byMonth(DASHBOARD_PLAN_IDS.PRO), play: cancelledPlan },
  { name: 'a last bill refused', choice: byMonth(DASHBOARD_PLAN_IDS.PRO), play: lastBillRefused },
  { name: 'a discount', choice: byMonth(DASHBOARD_PLAN_IDS.PRO), play: keptDiscount },
  { name: 'a refused card', choice: byMonth(DASHBOARD_PLAN_IDS.PRO), play: refusedCard },
  { name: 'a report sent twice', choice: byMonth(DASHBOARD_PLAN_IDS.PRO), play: reportTwice },
  { name: 'a report that is late', choice: byMonth(DASHBOARD_PLAN_IDS.PRO), play: lateReport },
  { name: 'a cancelled year', choice: byYear(DASHBOARD_PLAN_IDS.PRO), play: keptYear },
  { name: 'one choice after another', choice: byMonth(DASHBOARD_PLAN_IDS.MAX), play: manyMinds },
  { name: 'a plan left unpaid', choice: byMonth(DASHBOARD_PLAN_IDS.PRO), play: leftUnpaid },
  { name: 'a plan left with a bill', choice: byMonth(DASHBOARD_PLAN_IDS.PRO), play: leftWithBill },
  {
    name: 'a plan bought twice',
    choice: byMonth(DASHBOARD_PLAN_IDS.PRO),
    fresh: true,
    play: boughtTwice,
  },
  {
    name: 'a plan that Stripe sells',
    choice: byMonth(DASHBOARD_PLAN_IDS.PRO),
    sold: true,
    play: soldPlan,
  },
  {
    name: 'a year that Stripe sells',
    choice: byYear(DASHBOARD_PLAN_IDS.STARTER),
    sold: true,
    play: soldYear,
  },
]

const messageOf = (cause: unknown): string =>
  cause instanceof Error ? cause.message : String(cause)

export const stripePagesOpened = async (
  rehearsal: StripeRehearsal,
): Promise<StripeRehearsalFinding[]> => {
  const { client, secretKey } = rehearsal
  const customer = await client.customers.create({ email: STRIPE_REHEARSAL_EMAIL })
  const opened = async (choice: StripePlanChoice, tax: StripeTaxMode): Promise<string> =>
    client.checkout.sessions
      .create(await rehearsedCheckout(rehearsal, customer.id, choice, tax))
      .then(({ url }) => (url ? 'opens' : 'no page'), messageOf)
  const findings: StripeRehearsalFinding[] = []
  for (const tax of valuesOf(STRIPE_TAX_MODES)) {
    const wanted = tax === STRIPE_TAX_MODES.NONE ? 'opens' : null
    for (const { id, name } of stripeSoldPlans()) {
      for (const choice of [byMonth(id), byYear(id)]) {
        const seen = await opened(choice, tax)
        findings.push({
          act: STRIPE_REHEARSAL_PAGES,
          about: `${name} by the ${choice.interval}, ${tax ? `with STRIPE_TAX ${tax}` : 'with no tax'}`,
          wanted,
          seen,
          right: wanted === null || wanted === seen,
        })
      }
    }
  }
  const billing = stripeBilling({
    STRIPE_SECRET_KEY: secretKey,
    STRIPE_WEBHOOK_SECRET: STRIPE_REHEARSAL_SECRET,
  })
  const portal = await billing?.portal(customer.id, PRODUCT_SITE_URL).then(() => 'opens', messageOf)
  findings.push({
    act: STRIPE_REHEARSAL_PAGES,
    about: 'the billing page',
    wanted: 'opens',
    seen: portal ?? '',
    right: portal === 'opens',
  })
  await client.customers.del(customer.id)
  return findings
}

const cardsRead = async ({ client }: StripeRehearsal): Promise<StripeRehearsalFinding> => {
  const type = STRIPE_EVENTS.CUSTOMER_UPDATED
  const { data } = await client.events.list({ type, limit: STRIPE_LIST_MAX })
  const cards = data.filter((event) => cardChangedOf(event as unknown as StripeToldEvent))
  return {
    act: STRIPE_REHEARSAL_TOLD,
    about: `${type} that tell of a new card`,
    wanted: data.length > 0 ? 'one or more' : null,
    seen: data.length > 0 ? `${cards.length} of ${data.length}` : 'none came',
    right: data.length === 0 || cards.length > 0,
  }
}

export const stripeEventsRead = async (
  rehearsal: StripeRehearsal,
): Promise<StripeRehearsalFinding[]> =>
  Promise.all(
    valuesOf(STRIPE_EVENTS).map(async (type) => {
      if (type === STRIPE_EVENTS.CUSTOMER_UPDATED) return cardsRead(rehearsal)
      const { data } = await rehearsal.client.events.list({ type, limit: STRIPE_REHEARSAL_EVENTS })
      const named = data.filter((event) => subscriptionToldOf(event as unknown as StripeToldEvent))
      return {
        act: STRIPE_REHEARSAL_TOLD,
        about: `${type} that name a subscription`,
        wanted: data.length > 0 ? `${data.length} of ${data.length}` : null,
        seen: data.length > 0 ? `${named.length} of ${data.length}` : 'none came',
        right: named.length === data.length,
      }
    }),
  )
