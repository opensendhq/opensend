import { afterEach, beforeEach, expect, mock, setSystemTime, spyOn, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { moneyText } from '#api/constants/currency'
import { DASHBOARD_FREE_PLAN } from '#api/constants/dashboard-defaults'
import { dashboardPlanOffer } from '#api/constants/dashboard-plans'
import { STRIPE_GIVEN_UP_S } from '#api/constants/stripe'
import { reportExtraEmails } from '#api/lib/dashboard/extra-emails'
import { sendDueNotices } from '#api/lib/dashboard/notices-due'
import { countedBy, settleEmails, takeEmails, uncountEmail } from '#api/lib/dashboard/plan-usage'
import { fakeStripePeriod } from '#api/testing/fake-stripe-ledger'
import type {
  FakeStripeEvent,
  FakeStripeInvoice,
  FakeStripeLine,
  FakeStripeSubscription,
} from '#api/types/interfaces/fake-stripe'
import type { DashboardEmailRow } from '#api/types/interfaces/dashboard'
import type { DashboardBillingInterval, DashboardPlanId } from '#api/types/types/dashboard-sets'
import { networkBack, stripeWorld, WORKSPACE } from '#api-test/stripe-world'

const MINUTE = 60_000
const HOUR = 3_600_000
const DAY = 24 * HOUR
const NOW = Date.UTC(2026, 10, 9, 10, 1)
const FIRST = Number(process.env.LIVES_FROM ?? 1)
const LIVES = Number(process.env.LIVES ?? 400)
const PAID: DashboardPlanId[] = ['starter', 'pro', 'max']
const PERIODS: DashboardBillingInterval[] = ['month', 'year']
const OFTEN = new Set([
  'buys',
  'is tried again by Stripe',
  'moves',
  'sends',
  'waits',
  'comes to the next invoice',
  'schedules an email',
  'calls an email off',
])
const OWNER = 'ada@example.com'
const RECEIPTS = [
  'plan-started',
  'plan-changed',
  'plan-renewed',
  'payment-recovered',
  'extra-paid',
  'invoice-paid',
]
const REFUSALS = ['payment-failed', 'payment-confirm', 'extra-unpaid']
const TURNS = new Set([
  'plan-started',
  'plan-changed',
  'plan-renewed',
  'plan-planned',
  'plan-cancelled',
  'plan-kept',
  'plan-ended',
  'payment-failed',
  'payment-recovered',
])
const EXPECTED = ['billing_paid_twice']
const REPEATED = new Set(['access-ended', 'payment-refunded'])
const FACT = /^([A-Z][a-z ]+): (.+?)(?: \(http.+\))?$/
const SLOT = /\{\{?[a-z]+\}/i
const PAY_BY = /If it is not paid by (\d+ [A-Z][a-z]+ \d{4})/
const RENEWS_ON = /It renews on (\d+ [A-Z][a-z]+ \d{4})/
const PAID_UNTIL = /paid until (\d+ [A-Z][a-z]+ \d{4})/
const COMES = 'The payment for its current period is on its way.'
const CEILING_NAMED = /this month: ([\d,]+) past what|a ceiling of ([\d,]+) extra emails a month, and this month already has/
const STARTS_AGAIN = /starts again on (\d+ [A-Z][a-z]+ \d{4})/
const CEILINGS = [null, 0, 1, 137, 5_000, 40_001, 400_000]
const CEILING_SEED = 2_003
const CAPPED_SHARE = 0.3
const EDGE_SHARE = 0.5
const SUBSCRIPTION_PATH = /^\/v1\/subscriptions\/(sub_\d+)$/
const left = new Set<string>()
const logged: string[] = []

beforeEach(() => {
  spyOn(console, 'error').mockImplementation((...told: unknown[]) => {
    logged.push(told.map((one) => (typeof one === 'string' ? one : JSON.stringify(one))).join(' '))
  })
  spyOn(console, 'warn').mockImplementation((...told: unknown[]) => {
    const { invoiceId } = Object(told.at(-1)) as { invoiceId?: string }
    if (invoiceId && told.includes('billing_draft_left')) left.add(invoiceId)
  })
})

afterEach(() => {
  networkBack()
  mock.restore()
})

const randomOf = (seed: number) => {
  let state = seed * 7919
  return (): number => {
    state = (state + 0x6d2b79f5) | 0
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state)
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32
  }
}

const dayText = (at: number): string =>
  new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(at)

const factsOf = (text: string): Record<string, string> =>
  Object.fromEntries(
    text.split('\n').flatMap((line) => {
      const [, label, value] = FACT.exec(line) ?? []
      return label && value ? [[label, value]] : []
    }),
  )

type Letter = { at: number; kind: string; to: string; subject: string; text: string; number?: string }

const isExtra = ({ amount, metered }: FakeStripeLine) => amount > 0 && metered !== undefined
const isPlan = ({ amount, metered }: FakeStripeLine) => amount > 0 && metered === undefined
const ownerOf = ({ parent }: FakeStripeInvoice) => parent?.subscription_details.subscription

type Counted = { count: number; limit: number; rate: number }
type Month = {
  transactional: Counted[]
  marketing: Counted[]
  renewsAt: number
  noted: number
  cost: number
}

const worthOf = (month: Month): { emails: number; cost: number } => {
  const worth = { emails: 0, cost: 0 }
  for (const kind of ['transactional', 'marketing'] as const) {
    let used = 0
    for (const { count, limit, rate } of month[kind]) {
      const before = Math.max(0, used - limit)
      used += count
      const extra = rate > 0 ? Math.max(0, used - limit) - before : 0
      worth.emails += extra
      worth.cost += extra * rate
    }
  }
  return worth
}
const monthsOf = (at: number) => new Date(at).getUTCFullYear() * 12 + new Date(at).getUTCMonth()

const lifeOf = async (seed: number, reached: Set<string>): Promise<string[]> => {
  const random = randomOf(seed)
  const pick = <Choice>(choices: readonly Choice[]): Choice =>
    choices[Math.floor(random() * choices.length)]!
  const chance = (share: number): boolean => random() < share
  const lateness = pick([0, 0, 0.5])
  const story: string[] = []
  const faults: string[] = []
  const aside = randomOf(seed + CEILING_SEED)
  const isCapped = aside() < CAPPED_SHARE
  let ceiling: number | null = null
  const ceilingsTold = new Set<string>()
  const ceilingsDue = new Set<string>()

  left.clear()
  logged.length = 0
  setSystemTime(NOW + Math.floor(random() * 25) * DAY)
  const world = await stripeWorld(seed % 20 === 0 ? 'd1' : 'memory', pick(['', 'automatic', 'managed']))
  const { store, stripe } = world
  const asked = globalThis.fetch
  globalThis.fetch = Object.assign(
    async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = new Request(input, init)
      const [, endedId] = SUBSCRIPTION_PATH.exec(new URL(request.url).pathname) ?? []
      if (request.method === 'DELETE' && endedId) endsPaid(endedId)
      return asked(request)
    },
    { preconnect: () => undefined },
  )
  const { renewsAt } = (await world.row()).plan
  await store.adjust('workspaces', WORKSPACE, WORKSPACE, {
    at: Date.now(),
    set: { plan: { ...DASHBOARD_FREE_PLAN, renewsAt }, usage: {} },
  })
  stripe.taxed = pick([0, 0, 19])
  const letters: Letter[] = []
  const refusals = new Set<string>()
  let paidBack = 0
  let waiting: FakeStripeEvent[] = []
  let restore: (() => void) | null = null
  let wasDown = false
  let downSince = 0
  let quietSince = Date.now()
  let cards = 0
  const monthOf = (at: number): Month => ({ renewsAt: at, transactional: [], marketing: [], noted: 0, cost: 0 })
  let month = monthOf(renewsAt)
  let scheduled: { email: DashboardEmailRow; its: Month; mine: Counted }[] = []

  const say = (line: string) => void story.push(`${new Date().toISOString()} ${line}`)
  const wrong = (line: string) => void faults.push(`${new Date().toISOString()} ${line}`)
  const live = () => stripe.subscriptions.filter(({ status }) => status !== 'canceled')
  const endsPaid = (endedId: string) => {
    const [only, second] = live()
    const isOwed = stripe.invoices.some(
      (invoice) =>
        ownerOf(invoice) === endedId &&
        invoice.lines.data.some(isPlan) &&
        ['draft', 'open', 'uncollectible'].includes(invoice.status),
    )
    if (only?.id === endedId && only.status === 'active' && !second && !isOwed) wrong('a plan that is paid is ended by us')
  }
  const isLate = ({ status }: FakeStripeSubscription) => status === 'past_due' || status === 'unpaid'
  const isRefused = (invoice: FakeStripeInvoice): boolean => {
    const owner = stripe.subscriptions.find(({ id }) => id === ownerOf(invoice))
    if (!owner || !invoice.attempted) return false
    if (invoice.status === 'open') return !stripe.inProcess(invoice.id)
    const newest = stripe.invoices.findLast(
      (other) => ownerOf(other) === owner.id && !['draft', 'void'].includes(other.status),
    )
    return invoice.status === 'uncollectible' && isLate(owner) && newest === invoice
  }
  const refused = () => stripe.invoices.filter(isRefused)
  const wasNeverPaid = (invoice: FakeStripeInvoice): boolean =>
    stripe.invoices.some(
      (other) =>
        ownerOf(other) === ownerOf(invoice) &&
        other.created < invoice.created &&
        (other.status !== 'paid' || other.pre_payment_credit_notes_amount > 0) &&
        other.lines.data.some(isPlan),
    )
  const reports = async () =>
    (await store.list('usage_reports', { workspaceId: WORKSPACE, limit: 5_000, offset: 0 })).rows

  const shuffled = <Thing>(things: Thing[]): Thing[] =>
    things
      .map((thing) => ({ thing, place: random() }))
      .toSorted((one, other) => one.place - other.place)
      .map(({ thing }) => thing)
  const collected = () => {
    for (const { id } of refused()) refusals.add(id)
    const wanted = new Set(stripe.hooks.flatMap(({ enabled_events }) => enabled_events as string[]))
    waiting.push(...stripe.told().filter(({ type }) => wanted.has(type)))
    if (live().length > 1) reached.add('two plans for a moment')
  }
  const delivered = async (late: boolean = chance(lateness)) => {
    collected()
    for (let round = 0; round < 30 && waiting.length > 0; round += 1) {
      const events = late ? shuffled(waiting) : waiting
      waiting = late ? events.splice(0, Math.floor(events.length / 3)) : []
      const failed = new Set<FakeStripeEvent>()
      for (const event of late && chance(0.2) ? [...events, ...events] : events) {
        if ((await world.post(event)).status !== 200) failed.add(event)
      }
      waiting.push(...failed)
      collected()
      if (late || restore) return
    }
  }
  const answersAgain = async () => {
    if (restore) quietSince = Date.now()
    restore?.()
    restore = null
    await delivered(false)
  }
  const planOf = (subscription: FakeStripeSubscription) =>
    subscription.items.data.find(({ price }) => price.recurring.usage_type === 'licensed')!
  const waitsForPayment = (subscription: FakeStripeSubscription): boolean =>
    stripe.invoices.some(
      (invoice) =>
        ownerOf(invoice) === subscription.id &&
        ['draft', 'open'].includes(invoice.status) &&
        invoice.lines.data.some((line) => isPlan(line) && line.period.start >= planOf(subscription).current_period_start),
    )
  const invoiceNumbered = (number: string | undefined): FakeStripeInvoice | undefined =>
    number === undefined ? undefined : stripe.invoices.find((invoice) => invoice.number === number)
  const isTrue = async ({ kind, subject, text, number }: Letter) => {
    const { plan } = await world.row()
    const [subscription] = live()
    const invoice = invoiceNumbered(number)
    const facts = factsOf(text)
    const ends = subscription?.cancel_at ? dayText(subscription.cancel_at * 1_000) : null
    const not = (why: string) =>
      wrong(`"${subject}" ${number ?? ''} is not so, ${why}, the row says ${JSON.stringify({ ...plan, limits: undefined })}`)
    if (kind === 'payment-open' || REFUSALS.includes(kind)) {
      if (invoice?.status !== 'open' && invoice?.status !== 'uncollectible') {
        not(`the invoice is ${invoice?.status}`)
        return
      }
      const isForPlan = invoice.lines.data.some(isPlan)
      const again = isForPlan ? (invoice.next_payment_attempt ?? 0) * 1_000 : 0
      const isTried = kind !== 'payment-confirm' && again > Date.now()
      const wanted = isTried ? dayText(again) : undefined
      const payBy = PAY_BY.exec(text)?.[1]
      const last = dayText((invoice.created + STRIPE_GIVEN_UP_S) * 1_000 - DAY)
      if (!plan.held && !plan.owes) not('nothing is owed')
      if (facts['To pay'] !== moneyText(invoice.amount_due, 'usd')) not(`${invoice.amount_due} is due`)
      if (facts['Tried again on'] !== wanted) not(`it is tried again on ${wanted}`)
      if (payBy && payBy !== last) not(`the plan is kept until ${last}`)
      const isEndNamed = Boolean(payBy) || text.includes('The plan can end any day now')
      if (isForPlan && plan.held && !isEndNamed) not('no end is named')
    }
    if (RECEIPTS.includes(kind) && invoice) {
      const total = moneyText(invoice.total - invoice.pre_payment_credit_notes_amount, 'usd')
      if (invoice.status !== 'paid') not(`the invoice is ${invoice.status}`)
      if (invoice.total >= 0 && facts.Total !== total) not(`the total is ${total}`)
    }
    if (kind === 'plan-cancelled' || kind === 'plan-ending') {
      const day = ends ?? (plan.interval ? null : dayText(Date.now()))
      if (!day || !text.includes(day)) not(`the plan ends on ${ends}`)
    }
    if (kind === 'plan-kept' && ends) not(`the plan ends on ${ends}`)
    const renewsOn = RENEWS_ON.exec(text)?.[1]
    const paidUntil = kind === 'plan-cancelled' ? undefined : PAID_UNTIL.exec(text)?.[1]
    if (subscription && (renewsOn || paidUntil)) {
      const { current_period_start: from, current_period_end: to } = planOf(subscription)
      const until = waitsForPayment(subscription) ? from : to
      if (renewsOn && renewsOn !== dayText(to * 1_000)) not(`it renews on ${dayText(to * 1_000)}`)
      if (paidUntil && paidUntil !== dayText(until * 1_000)) not(`it is paid until ${dayText(until * 1_000)}`)
      if (paidUntil && until * 1_000 < Date.now()) not('the day it names is over')
    }
    if (subscription && text.includes(COMES) && !waitsForPayment(subscription)) not('no payment is on its way')
    if (kind === 'plan-planned' && !plan.next) not('nothing is planned')
    if (kind === 'plan-ended' && plan.interval) not('there is a plan')
    if (kind === 'extra-paid' && plan.owes) not('extra emails are owed')
    if (kind === 'renewal-ahead' && (plan.interval !== 'year' || ends)) not('no year renews')
  }
  const lettersSent = async () => {
    for (let run = 0; run < 3; run += 1) await sendDueNotices(store, world.ports())
    for (const { to, letter: kind = '', subject, text } of world.mails.splice(0)) {
      const mail: Letter = { at: Date.now(), kind, to, subject, text, number: factsOf(text).Invoice }
      const isSame = (other?: Letter) => other?.subject === subject && other.text === text
      const isTurn = TURNS.has(kind)
      const before = letters.findLast(
        (other) => other.to === to && (isTurn ? TURNS.has(other.kind) : isSame(other)),
      )
      const isAgain = isSame(before) && (isTurn || mail.at - before!.at < 20 * HOUR)
      if (isAgain && !REPEATED.has(kind)) wrong(`${to} gets "${subject}" ${mail.number ?? ''} twice`)
      if (SLOT.test(subject + text)) wrong(`"${subject}" has an empty place: ${text}`)
      letters.push(mail)
      if (to !== OWNER) continue
      say(`  a letter says: ${subject} ${mail.number ?? ''}`)
      reached.add(`the letter ${kind}`)
      if (kind === 'extra-reached') {
        const [, crossed, setBelow] = CEILING_NAMED.exec(text) ?? []
        const mark = `${crossed ?? setBelow}:${STARTS_AGAIN.exec(text)?.[1]}`
        if (setBelow !== undefined) reached.add('a ceiling that is set below what the month has')
        if (!mark.startsWith(`${ceiling?.toLocaleString('en-US')}:`)) wrong(`"${subject}" names ${mark}, and the ceiling is ${ceiling}`)
        if (ceilingsTold.has(mark)) wrong(`the ceiling ${mark} is told twice`)
        ceilingsTold.add(mark)
      }
      const isCalm = lateness === 0 && waiting.length === 0 && !restore
      if (isCalm && Date.now() - quietSince > DAY) await isTrue(mail)
    }
  }
  const lettersDue = async (): Promise<number[]> => {
    const { rows } = await store.list('notices', { workspaceId: WORKSPACE, limit: 5_000, offset: 0 })
    return rows.flatMap(({ dueAt, outcome }) => (outcome === 'waiting' && dueAt ? [dueAt] : []))
  }
  const until = async (end: number) => {
    const isLong = end - Date.now() > 6 * HOUR || Date.now() - downSince > 8 * HOUR
    if (restore && isLong) await answersAgain()
    while (Date.now() < end) {
      const due = [...(await reports()).flatMap(({ dueAt }) => dueAt ?? []), ...(await lettersDue())]
      const next = Math.min(...due, stripe.nextAt() ?? Infinity) + Math.floor(random() * MINUTE)
      setSystemTime(Math.min(end, Math.max(Date.now() + 1_000, next)))
      stripe.turns()
      await reportExtraEmails(store, world.ports())
      await delivered()
      await lettersSent()
    }
  }
  const lettersAddUp = () => {
    const mine = letters.filter(({ to }) => to === OWNER)
    const naming = (number: string | null, kinds: string[]) =>
      mine.filter((mail) => mail.number === number && kinds.includes(mail.kind))
    for (const { number, status, amount_paid: paid } of stripe.invoices) {
      if (status !== 'paid' || paid <= 0) continue
      const receipts = naming(number, RECEIPTS).map(({ kind }) => kind)
      if (receipts.length !== 1) wrong(`${number} is paid, and the receipts are ${receipts.join() || 'none'}`)
    }
    const backs = mine.filter(({ kind }) => kind === 'payment-refunded').length
    if (backs !== paidBack) wrong(`${paidBack} payments went back, and ${backs} letters say so`)
    if (wasDown || lateness > 0) return
    for (const id of refusals) {
      const { number } = stripe.invoices.find((invoice) => invoice.id === id)!
      const [first, second, ...others] = naming(number, REFUSALS).map(({ kind }) => kind)
      const isAskedNow = first !== 'payment-confirm' && second === 'payment-confirm'
      if (others.length > 0 || (second && !isAskedNow)) wrong(`${number} is refused more than once`)
    }
    for (const line of logged) {
      if (!EXPECTED.some((name) => line.includes(name))) wrong(`the log says ${line}`)
    }
  }

  const inStep = async (after: string) => {
    if (waiting.length > 0 || restore) return
    const { plan } = await world.row()
    const [subscription, second] = live()
    const said = `after "${after}" the row says ${JSON.stringify({ ...plan, limits: undefined })}`
    if (plan.held) reached.add('a plan on hold')
    if (plan.owes) reached.add(subscription ? 'extra emails owed' : 'extra emails owed after the end')
    if (plan.next) reached.add('a move that is planned')
    if (plan.cancelsAt) reached.add('a cancellation')
    reached.add(`${plan.id} by the ${plan.interval}`)
    if (second) wrong(`two plans are paid for ${said}`)
    const isPaying = stripe.invoices.some(
      (invoice) => ownerOf(invoice) === subscription?.id && stripe.inProcess(invoice.id),
    )
    if (isPaying) reached.add('a payment that takes a day')
    if (isPaying && isLate(subscription!)) return
    const unpaid = refused().filter(
      (invoice) => ownerOf(invoice) === subscription?.id && invoice.lines.data.some(isPlan),
    )
    const isOwedFor = (invoice: FakeStripeInvoice) => !unpaid.includes(invoice) && invoice.lines.data.some(isExtra)
    const owes = refused().some(isOwedFor)
    const settles = stripe.invoices.some((invoice) => stripe.inProcess(invoice.id) && isOwedFor(invoice))
    const isOwing = Boolean(plan.owes) === owes || (Boolean(plan.owes) && settles)
    if (plan.owes && settles) reached.add('extra emails owed until their payment arrives')
    const keys = subscription?.items.data.map(({ price }) => price.lookup_key)
    if (!subscription) {
      if (plan.id !== 'free' || plan.held || !isOwing) wrong(`no plan is left, and ${said}`)
      return
    }
    if (unpaid.length > 0) {
      if (plan.id !== 'free' || !keys!.includes(`extra_emails_${plan.held}`)) wrong(`${keys} is unpaid, and ${said}`)
      return
    }
    const isArriving = ({ id, lines }: FakeStripeInvoice) =>
      refusals.has(id) && stripe.inProcess(id) && lines.data.some(isPlan)
    if (plan.held && stripe.invoices.some((invoice) => ownerOf(invoice) === subscription.id && isArriving(invoice))) return
    const wanted = [`plan_${plan.id}_${plan.interval}`, `extra_emails_${plan.id}`]
    if (keys!.toSorted().join() !== wanted.toSorted().join()) wrong(`Stripe has ${keys}, and ${said}`)
    if (plan.held || !isOwing) wrong(`extra emails are ${owes ? 'owed' : 'paid'}, and ${said}`)
    const bought = planOf(subscription)
    const paidFor = fakeStripePeriod(
      subscription.billing_cycle_anchor,
      bought.price.recurring.interval,
      bought.current_period_start,
    ).end_date
    if (subscription.cancel_at && subscription.cancel_at !== paidFor) wrong(`the plan is cut short, and ${said}`)
    if (stripe.pending.length > 0) wrong(`something is taken off the next invoice, and ${said}`)
    if (subscription.status === 'unpaid') reached.add('extra emails given up on')
    const isLying = ({ id, status, created, lines }: FakeStripeInvoice): boolean =>
      status === 'draft' && !left.has(id) && lines.data.some(isPlan) && Date.now() - created * 1_000 > 4 * HOUR
    for (const { id } of stripe.invoices.filter((invoice) => ownerOf(invoice) === subscription.id && isLying(invoice))) {
      wrong(`${id} is a draft that nobody collects, and ${said}`)
    }
  }

  const told = async () => (await reports()).reduce((sum, report) => sum + report.count, 0)
  const planSeen = async () => {
    await world.workspace()
    const row = await world.row()
    if (month.renewsAt !== row.plan.renewsAt) month = monthOf(row.plan.renewsAt)
    return row
  }
  const paysOf = ({ plan }: Awaited<ReturnType<typeof planSeen>>) => plan.id !== 'free' || Boolean(plan.held)
  const addsUp = async () => {
    const { usage } = await planSeen()
    if ((usage.extra ?? 0) !== month.noted) wrong(`the month says ${usage.extra} extra emails, not ${month.noted}`)
    if ((usage.extraCost ?? 0) !== month.cost) wrong(`they cost ${usage.extraCost}, not ${month.cost}`)
    for (const kind of ['transactional', 'marketing'] as const) {
      const sum = month[kind].reduce((all, { count }) => all + count, 0)
      if ((usage[kind] ?? 0) !== sum) wrong(`${usage[kind]} ${kind} emails are counted, not ${sum}`)
    }
  }
  const calledOff = async (): Promise<number> => {
    const chosen = pick(scheduled)
    if (!chosen) return 0
    scheduled = scheduled.filter((other) => other !== chosen)
    const row = await planSeen()
    const { email, its, mine } = chosen
    const [before, was] = [await told(), worthOf(its)]
    await uncountEmail(store, world.ports(), email, mine.count)
    its.transactional = its.transactional.filter((other) => other !== mine)
    const back = before - (await told())
    const isKept = monthsOf(month.renewsAt) - monthsOf(its.renewsAt) < 12
    const now = worthOf(its)
    const due = paysOf(row) && isKept ? was.emails - now.emails : 0
    say(`${mine.count} scheduled emails are called off, and ${back} extra ones are given back`)
    if (back !== due) wrong(`${back} are given back, not ${due}`)
    if (its === month && paysOf(row)) {
      month.noted -= back
      month.cost -= was.cost - now.cost
    }
    const isOther = its.transactional.at(-1)?.limit !== mine.limit
    reached.add(its !== month ? 'an email of an earlier month that is called off' : 'an email that is called off')
    if (its === month && isOther) reached.add('an email that is called off on another plan')
    return back
  }
  const sent = async (later: boolean = false, turning: boolean = false) => {
    if (turning) await until((await planSeen()).plan.renewsAt - 1_000)
    const { plan, usage } = await planSeen()
    const kind = !later && chance(0.3) ? 'marketing' : 'transactional'
    const limit = plan.limits[kind]!
    const used = usage[kind] ?? 0
    const picked = pick([100, limit / 2, limit, 30_000, Math.max(100, limit + 4_000 - used)])
    const goesOn = plan.id !== 'free' && !plan.owes
    const cap = goesOn ? ceiling : null
    const [its, before] = [month, await told()]
    let was = worthOf(month)
    const stop = cap === null ? limit : Math.max(used, limit) + Math.max(0, cap - was.emails)
    const isAtEdge = cap !== null && stop > used && aside() < EDGE_SHARE
    const count = isAtEdge ? stop - used + (aside() < EDGE_SHARE ? 1 : 0) : picked
    const fits = (goesOn && cap === null) || used + count <= stop
    if (isAtEdge) reached.add(fits ? 'the last email under a ceiling' : 'one email more than a ceiling allows')
    const taking = await takeEmails(store, world.ports(), WORKSPACE, kind, count)
    say(`${count} ${later ? 'scheduled' : kind} emails past ${used} of ${limit} are ${taking ? 'taken' : 'refused'}`)
    if ((taking !== null) !== fits) wrong(`${count} past ${used} of ${limit}, with a ceiling of ${cap} and ${was.emails} extra emails`)
    if (!taking && cap !== null) reached.add(cap === 0 ? 'a ceiling of zero that stops the sending' : 'a ceiling that stops the sending')
    if (!taking) return
    const mine = { count, limit, rate: goesOn ? dashboardPlanOffer(plan.id)!.extraEmailCents! : 0 }
    its[kind].push(mine)
    if (turning) {
      setSystemTime(plan.renewsAt + 1_000)
      await planSeen()
      reached.add('emails that are sent while the month turns')
    }
    let back = 0
    let isPlain = !turning
    if (!later && !turning && chance(0.3) && scheduled.length > 0) {
      const { noted, cost } = its
      isPlain = false
      back = await calledOff()
      was = { emails: was.emails - (noted - its.noted), cost: was.cost - (cost - its.cost) }
      reached.add('an email that is called off while others are sent')
    }
    if (!later && chance(0.3)) mine.count = pick([0, Math.floor(count / 2)])
    await settleEmails(store, world.ports(), taking, mine.count)
    if (mine.count < count) reached.add('emails that are refused')
    const extra = (await told()) - before + back
    const now = worthOf(its)
    const due = goesOn ? now.emails - was.emails : 0
    if (its === month && goesOn) {
      its.noted += extra
      its.cost += now.cost - was.cost
    }
    if (extra !== due) wrong(`${extra} are extra, not ${due}${its === month ? '' : ', of the month that is over'}`)
    if (extra > 0) reached.add(`${kind} emails past the number`)
    if (cap !== null && now.emails > Math.max(cap, was.emails)) wrong(`${now.emails} extra emails are past the ceiling of ${cap}`)
    if (cap !== null && isPlain && was.emails < cap && now.emails >= cap) {
      ceilingsDue.add(`${cap.toLocaleString('en-US')}:${dayText(its.renewsAt)}`)
    }
    if (!later) return
    const at = Date.now()
    const email = { workspaceId: WORKSPACE, createdAt: at, mode: 'live', counted: countedBy(taking) }
    scheduled.push({ email: email as DashboardEmailRow, its, mine })
  }

  const ceilingSet = async () => {
    const extraLimit = CEILINGS[Math.floor(aside() * CEILINGS.length)]!
    const { customerId, plan } = await world.row()
    const pays = Boolean(customerId && plan.subscriptionId)
    const { status, body } = await world.call('PATCH', API_PATHS.DASHBOARD_BILLING_EXTRA, { extraLimit })
    say(`a ceiling of ${extraLimit} extra emails is answered with ${status} ${body.error?.code ?? ''}`)
    if (status !== (pays ? 200 : 409)) wrong(`a ceiling was answered with ${status} ${body.error?.code ?? ''}`)
    if (status !== 200) return
    if (body.extra.limit !== extraLimit) wrong(`the ceiling is ${body.extra.limit}, not ${extraLimit}`)
    ceiling = extraLimit
    reached.add('a ceiling that is set')
    const seen = await planSeen()
    const had = worthOf(month).emails
    const holds = seen.plan.id !== 'free' && !seen.plan.owes
    if (holds && extraLimit !== null && had > 0 && had >= extraLimit) {
      ceilingsDue.add(`${extraLimit.toLocaleString('en-US')}:${dayText(month.renewsAt)}`)
    }
  }

  const steps: Record<string, () => Promise<unknown>> = {
    buys: async () => {
      const { body } = await world.checkout(pick(PAID), pick(PERIODS))
      const page = stripe.sessions.find(({ url, status }) => url === body.url && status === 'open')
      if (!page || chance(0.2)) return
      const other = { ...page, id: `${page.id}_2`, url: `${page.url}_2` }
      const pages = chance(0.1) ? [page, other] : [page]
      Object.assign(stripe, { declines: false, asks: false })
      stripe.sessions.push(other)
      for (const { url } of pages) stripe.pays(url!)
    },
    moves: async () => {
      const [planId, interval] = [pick([...PAID, 'free']), pick(PERIODS)]
      const shown = await world.preview(planId, interval)
      if (shown.status !== 200) return
      if (chance(0.2)) await until(Date.now() + pick([5, 55]) * MINUTE)
      const change = { planId, interval, dueCents: shown.body.dueCents }
      const { status, body } = await world.call('POST', API_PATHS.DASHBOARD_BILLING_CHANGE, change)
      say(`${planId} by the ${interval} is answered with ${status} ${body.error?.code ?? ''}`)
      if (status >= 500 && !restore) wrong(`moving to ${planId} by the ${interval} was answered with ${status}`)
    },
    sends: () => sent(),
    'sends while the month turns': () => sent(false, true),
    'schedules an email': () => sent(true),
    'calls an email off': calledOff,
    waits: () => until(Date.now() + pick([3 * MINUTE, 40 * MINUTE, 5 * HOUR, 2 * DAY, 20 * DAY])),
    'waits for a long time': () => until(Date.now() + pick([100, 200, 380]) * DAY),
    'comes to the next invoice': async () => {
      const next = stripe.nextAt()
      if (next === null || next - Date.now() > 60 * DAY) return
      await until(next + pick([-4 * MINUTE, 1_000, HOUR]))
      if (chance(0.5)) await sent()
    },
    'has a card that is refused': async () => void (stripe.declines = true),
    'has a card that is tried once': async () => void (stripe.givesUp = !stripe.givesUp),
    'has a card that takes a day': async () => void (stripe.processes = !stripe.processes),
    'has a bank that asks': async () => void (stripe.asks = !stripe.asks),
    'takes a new card': async () => {
      const { customerId } = await world.row()
      Object.assign(stripe, { declines: false, asks: false })
      cards += 1
      if (customerId) stripe.cards(customerId, `pm_${cards}`)
    },
    'has another card for the plan alone': async () => {
      const [subscription] = live()
      Object.assign(stripe, { declines: false, asks: false })
      cards += 1
      if (!subscription) return
      stripe.swaps(subscription.id, `pm_${cards}`)
      reached.add('a card for the plan alone')
    },
    'has the card of the plan taken away': async () => {
      const [subscription] = live()
      if (!subscription?.default_payment_method) return
      stripe.swaps(subscription.id, null)
      reached.add('a plan without a card of its own')
    },
    'is tried again by Stripe': async () => {
      const isNext = (invoice: FakeStripeInvoice) =>
        invoice.status === 'open' && invoice.next_payment_attempt !== null && isRefused(invoice)
      if (!refused().some(isNext)) {
        const next = stripe.nextAt()
        if (next === null || next - Date.now() > 60 * DAY) return
        stripe.declines = true
        await until(next + 2 * HOUR)
      }
      const { givesUp } = stripe
      for (let tries = 1 + Math.floor(random() * 4); tries > 0; tries -= 1) {
        const invoice = refused().find(isNext)
        if (!invoice) break
        await until(invoice.next_payment_attempt! * 1_000)
        if (!isNext(invoice)) break
        if (chance(0.2)) Object.assign(stripe, { declines: false, asks: false })
        if (tries === 1) stripe.givesUp = chance(0.6)
        stripe.again(invoice.id)
        const { status } = invoice
        reached.add(`a payment that is tried again and ${status === 'paid' ? 'goes through' : 'is refused'}`)
        if (status === 'open' && stripe.givesUp) reached.add('a payment that is given up on')
      }
      stripe.givesUp = givesUp
    },
    'pays an open invoice': async () => {
      const [invoice] = refused()
      Object.assign(stripe, { declines: false, asks: false })
      if (invoice) stripe.settles(invoice.id)
    },
    'pays an open invoice, which takes a day': async () => {
      const invoice = refused().find(({ status }) => status === 'open')
      Object.assign(stripe, { declines: false, asks: false })
      if (invoice) stripe.tries(invoice.id)
    },
    'is given up on': async () => {
      const [subscription] = live()
      if (subscription?.status === 'past_due') stripe.gives(subscription.id, 'unpaid')
    },
    'has an invoice written off': async () => {
      const invoice = refused().find(({ status, id }) => status === 'open' && !stripe.inProcess(id))
      if (invoice) stripe.writesOff(invoice.id)
    },
    'cancels at Stripe': async () => {
      const [subscription] = live()
      if (!subscription || subscription.cancel_at) return
      const month = Math.min(...subscription.items.data.map((item) => item.current_period_end))
      if (chance(0.5) || month * 1_000 - Date.now() < DAY) stripe.cancels(subscription.id)
      else stripe.cuts(subscription.id)
    },
    'stays after all': async () => {
      const [subscription] = live()
      if (subscription?.cancel_at) stripe.keeps(subscription.id)
    },
    'is paid back': async () => {
      const charge = pick(stripe.charges.filter((held) => held.amount > held.amount_refunded))
      if (!charge) return
      const rest = charge.amount - charge.amount_refunded
      stripe.refunds(charge.id, pick([rest, Math.ceil(rest / 3)]), chance(0.7))
      paidBack += 1
    },
    'has a card that runs out': async () => {
      const card = live()[0]?.default_payment_method
      const last = new Date(Date.now() + pick([10, 40, 100, 400]) * DAY)
      if (card) stripe.expires(card, last.getUTCMonth() + 1, last.getUTCFullYear())
    },
    'hears nothing from Stripe': async () => {
      wasDown = true
      if (!restore) downSince = Date.now()
      restore ??= world.fails(pick([/meter_events/, /subscription/, /invoices/, /customers/, /POST/]))
    },
    'hears from Stripe again': answersAgain,
  }
  const odds = Object.keys(steps).flatMap((step) => (OFTEN.has(step) ? [step, step, step] : [step]))
  for (let count = 8 + Math.floor(random() * 24); count > 0; count -= 1) {
    const step = pick(odds)
    setSystemTime(Date.now() + 1_000 + Math.floor(random() * 20_000))
    stripe.turns()
    if (isCapped && aside() < CAPPED_SHARE) await ceilingSet()
    say(step)
    await steps[step]!()
    await delivered()
    await lettersSent()
    for (const mark of ceilingsDue) {
      if (!ceilingsTold.has(mark)) wrong(`no letter says that the ceiling ${mark} is reached`)
    }
    ceilingsDue.clear()
    await inStep(step)
    await addsUp()
  }

  say('pays everything and leaves')
  Object.assign(stripe, { givesUp: false, processes: false })
  await answersAgain()
  await steps['takes a new card']!()
  for (const { id } of refused()) stripe.settles(id)
  await delivered(false)
  await lettersSent()
  await until(Date.now() + 40 * DAY)
  await delivered(false)
  await inStep('everything is paid')
  if (live().length > 0) await world.moves('free')
  const [last] = live()
  if (last && !last.cancel_at) wrong('nothing ends the plan')
  await until((last?.cancel_at ?? 0) * 1_000 + 3 * HOUR)
  await delivered(false)
  await inStep('the end')
  const { plan } = await world.row()
  if (live().length > 0 || plan.id !== 'free' || plan.owes) wrong(`the plan is still ${JSON.stringify(plan)}`)

  for (const { id, count } of (await reports()).filter((report) => report.count !== 0)) {
    const [use, twice] = stripe.uses.filter(({ identifier }) => identifier === id)
    if (use?.value !== count || twice) wrong(`${count} extra emails were told as ${use?.value}`)
    if (count < 0) continue
    const ofIts = ({ metered }: FakeStripeLine) => metered && metered.from <= use!.at && use!.at < metered.to
    const comesToNothing = ({ lines }: FakeStripeInvoice) =>
      lines.data.some((line) => ofIts(line) && (line.quantity === 0 || line.amount === 0))
    if (stripe.invoices.some(comesToNothing)) continue
    if (stripe.subscriptions.some(({ ended_at: ended }) => ended === use!.at)) continue
    const billed = stripe.invoices.filter(
      ({ id: invoiceId, lines, status }) =>
        (status === 'paid' || status === 'uncollectible' || left.has(invoiceId)) && lines.data.some(ofIts),
    )
    if (billed.length > 1 || (billed.length === 0 && !wasDown)) {
      wrong(`${count} extra emails of ${new Date(use!.at * 1_000).toISOString()} are on ${billed.length} invoices`)
    }
  }
  for (const invoice of stripe.invoices) {
    const { id, lines, status } = invoice
    if (status === 'open') wrong(`${id} is still open`)
    if (left.has(id) && !wasNeverPaid(invoice)) wrong(`${id} was left after a month that was paid`)
    if (status === 'void' && lines.data.some(isExtra)) wrong(`${id} billed extra emails and was voided`)
  }
  await until(Date.now() + 2 * DAY)
  lettersAddUp()
  networkBack()
  return faults.length > 0 ? [`life ${seed}`, ...faults, 'as it went:', ...story] : []
}

test('a plan, its extra emails and its letters add up, whatever happens to a workspace and in whatever order', async () => {
  const faults: string[] = []
  const reached = new Set<string>()
  for (let seed = FIRST; seed < FIRST + LIVES; seed += 1) faults.push(...(await lifeOf(seed, reached)))
  expect(faults).toEqual([])
  expect([...reached].toSorted()).toEqual([
    'a cancellation',
    'a card for the plan alone',
    'a ceiling of zero that stops the sending',
    'a ceiling that is set',
    'a ceiling that is set below what the month has',
    'a ceiling that stops the sending',
    'a move that is planned',
    'a payment that is given up on',
    'a payment that is tried again and goes through',
    'a payment that is tried again and is refused',
    'a payment that takes a day',
    'a plan on hold',
    'a plan without a card of its own',
    'an email of an earlier month that is called off',
    'an email that is called off',
    'an email that is called off on another plan',
    'an email that is called off while others are sent',
    'emails that are refused',
    'emails that are sent while the month turns',
    'extra emails given up on',
    'extra emails owed',
    'extra emails owed after the end',
    'extra emails owed until their payment arrives',
    'free by the undefined',
    'marketing emails past the number',
    'max by the month',
    'max by the year',
    'one email more than a ceiling allows',
    'pro by the month',
    'pro by the year',
    'starter by the month',
    'starter by the year',
    'the last email under a ceiling',
    'the letter bill-ahead',
    'the letter card-expiring',
    'the letter extra-paid',
    'the letter extra-reached',
    'the letter extra-unpaid',
    'the letter invoice-paid',
    'the letter payment-confirm',
    'the letter payment-failed',
    'the letter payment-open',
    'the letter payment-recovered',
    'the letter payment-refunded',
    'the letter plan-cancelled',
    'the letter plan-changed',
    'the letter plan-ended',
    'the letter plan-ending',
    'the letter plan-kept',
    'the letter plan-planned',
    'the letter plan-renewed',
    'the letter plan-started',
    'the letter renewal-ahead',
    'the letter usage-near',
    'the letter usage-reached',
    'transactional emails past the number',
    'two plans for a moment',
  ])
}, 120_000)
