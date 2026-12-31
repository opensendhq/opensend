import { afterEach, beforeEach, expect, mock, setSystemTime, spyOn, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_FREE_PLAN } from '#api/constants/dashboard-defaults'
import { reportExtraEmails } from '#api/lib/dashboard/extra-emails'
import type {
  FakeStripeEvent,
  FakeStripeInvoice,
  FakeStripeLine,
} from '#api/types/interfaces/fake-stripe'
import type { DashboardBillingInterval, DashboardPlanId } from '#api/types/types/dashboard-sets'
import { networkBack, stripeWorld, WORKSPACE } from '#api-test/stripe-world'

const MINUTE = 60_000
const HOUR = 3_600_000
const DAY = 24 * HOUR
const NOW = Date.UTC(2026, 10, 9, 10, 1)
const FIRST = Number(process.env.LIVES_FROM ?? 1)
const LIVES = Number(process.env.LIVES ?? 200)
const PAID: DashboardPlanId[] = ['starter', 'pro', 'max']
const PERIODS: DashboardBillingInterval[] = ['month', 'year']
const OFTEN = new Set(['buys', 'moves', 'sends', 'waits', 'comes to the next invoice'])

beforeEach(() => {
  spyOn(console, 'error').mockImplementation(() => undefined)
  spyOn(console, 'warn').mockImplementation(() => undefined)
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

const isExtra = ({ amount, metered }: FakeStripeLine) => amount > 0 && metered !== undefined
const isPlan = ({ amount, metered }: FakeStripeLine) => amount > 0 && metered === undefined
const ownerOf = ({ parent }: FakeStripeInvoice) => parent?.subscription_details.subscription

const lifeOf = async (seed: number, reached: Set<string>): Promise<string[]> => {
  const random = randomOf(seed)
  const pick = <Choice>(choices: readonly Choice[]): Choice =>
    choices[Math.floor(random() * choices.length)]!
  const chance = (share: number): boolean => random() < share
  const lateness = pick([0, 0, 0.5])
  const story: string[] = []
  const faults: string[] = []

  setSystemTime(NOW + Math.floor(random() * 25) * DAY)
  const world = await stripeWorld(seed % 20 === 0 ? 'd1' : 'memory', pick(['', 'automatic', 'managed']))
  const { store, stripe } = world
  const { renewsAt } = (await world.row()).plan
  await store.adjust('workspaces', WORKSPACE, WORKSPACE, {
    at: Date.now(),
    set: { plan: { ...DASHBOARD_FREE_PLAN, renewsAt }, usage: {} },
  })
  let waiting: FakeStripeEvent[] = []
  let restore: (() => void) | null = null
  let wasDown = false
  let cards = 0

  const say = (line: string) => void story.push(`${new Date().toISOString()} ${line}`)
  const wrong = (line: string) => void faults.push(`${new Date().toISOString()} ${line}`)
  const live = () => stripe.subscriptions.filter(({ status }) => status !== 'canceled')
  const refused = () =>
    stripe.invoices.filter((invoice) => invoice.status === 'open' && invoice.attempted && invoice.parent)
  const reports = async () =>
    (await store.list('usage_reports', { workspaceId: WORKSPACE, limit: 5_000, offset: 0 })).rows

  const shuffled = <Thing>(things: Thing[]): Thing[] =>
    things
      .map((thing) => ({ thing, place: random() }))
      .toSorted((one, other) => one.place - other.place)
      .map(({ thing }) => thing)
  const collected = () => {
    const wanted = new Set(stripe.hooks.flatMap(({ enabled_events }) => enabled_events as string[]))
    waiting.push(...stripe.told().filter(({ type }) => wanted.has(type)))
    if (live().length > 1) reached.add('two plans for a moment')
  }
  const delivered = async (late: boolean = chance(lateness)) => {
    collected()
    for (let round = 0; round < 30 && waiting.length > 0; round += 1) {
      const events = late ? shuffled(waiting) : waiting
      waiting = late ? events.splice(0, Math.floor(events.length / 3)) : []
      for (const event of late && chance(0.2) ? [...events, ...events] : events) {
        if ((await world.post(event)).status !== 200) waiting.push(event)
      }
      collected()
      if (late || restore) return
    }
  }
  const answersAgain = async () => {
    restore?.()
    restore = null
    await delivered(false)
  }
  const until = async (end: number) => {
    if (end - Date.now() > 2 * DAY) await answersAgain()
    while (Date.now() < end) {
      const due = (await reports()).flatMap(({ dueAt }) => dueAt ?? [])
      const next = Math.min(...due, stripe.nextAt() ?? Infinity) + Math.floor(random() * MINUTE)
      setSystemTime(Math.min(end, Math.max(Date.now() + 1_000, next)))
      stripe.turns()
      await reportExtraEmails(store, world.ports())
      await delivered()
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
    const unpaid = refused().filter(
      (invoice) => ownerOf(invoice) === subscription?.id && invoice.lines.data.some(isPlan),
    )
    const owes = refused().some((invoice) => !unpaid.includes(invoice) && invoice.lines.data.some(isExtra))
    const keys = subscription?.items.data.map(({ price }) => price.lookup_key)
    if (!subscription) {
      if (plan.id !== 'free' || plan.held || Boolean(plan.owes) !== owes) wrong(`no plan is left, and ${said}`)
      return
    }
    if (unpaid.length > 0) {
      if (plan.id !== 'free' || !keys!.includes(`extra_emails_${plan.held}`)) wrong(`${keys} is unpaid, and ${said}`)
      return
    }
    const wanted = [`plan_${plan.id}_${plan.interval}`, `extra_emails_${plan.id}`]
    if (keys!.toSorted().join() !== wanted.toSorted().join()) wrong(`Stripe has ${keys}, and ${said}`)
    if (plan.held || Boolean(plan.owes) !== owes) wrong(`extra emails are ${owes ? 'owed' : 'paid'}, and ${said}`)
  }

  const sent = async () => {
    await world.workspace()
    const { plan, usage } = await world.row()
    const limit = plan.limits.transactional!
    const used = usage.transactional ?? 0
    const count = pick([100, limit / 2, limit, 30_000, Math.max(100, limit + 4_000 - used)])
    const told = async () => (await reports()).reduce((sum, report) => sum + report.count, 0)
    const before = await told()
    const goesOn = plan.id !== 'free' && !plan.owes
    const extra = goesOn ? Math.max(0, used + count - limit) - Math.max(0, used - limit) : 0
    const taken = await world.sends(count)
    say(`${count} emails past ${used} of ${limit} are ${taken ? 'taken' : 'refused'}`)
    if (taken !== (goesOn || used + count <= limit)) wrong(`${count} past ${used} of ${limit}: ${taken}`)
    if ((await told()) - before !== extra) wrong(`${(await told()) - before} are extra, not ${extra}`)
  }

  const steps: Record<string, () => Promise<unknown>> = {
    buys: async () => {
      const { body } = await world.checkout(pick(PAID), pick(PERIODS))
      const page = stripe.sessions.find(({ url, status }) => url === body.url && status === 'open')
      if (!page || chance(0.2)) return
      const other = { ...page, id: `${page.id}_2`, url: `${page.url}_2` }
      const pages = chance(0.1) ? [page, other] : [page]
      stripe.declines = false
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
    sends: sent,
    waits: () => until(Date.now() + pick([3 * MINUTE, 40 * MINUTE, 5 * HOUR, 2 * DAY, 20 * DAY])),
    'comes to the next invoice': async () => {
      const next = stripe.nextAt()
      if (next === null || next - Date.now() > 60 * DAY) return
      await until(next + pick([-4 * MINUTE, 1_000, HOUR]))
      if (chance(0.5)) await sent()
    },
    'has a card that is refused': async () => void (stripe.declines = true),
    'takes a new card': async () => {
      const { customerId } = await world.row()
      stripe.declines = false
      cards += 1
      if (customerId) stripe.cards(customerId, `pm_${cards}`)
    },
    'pays an open invoice': async () => {
      const [invoice] = refused()
      stripe.declines = false
      if (invoice) stripe.settles(invoice.id)
    },
    'is given up on': async () => {
      const [subscription] = live()
      if (subscription?.status === 'past_due') stripe.gives(subscription.id, 'unpaid')
    },
    'cancels at Stripe': async () => {
      const [subscription] = live()
      if (subscription && !subscription.cancel_at) stripe.cancels(subscription.id)
    },
    'stays after all': async () => {
      const [subscription] = live()
      if (subscription?.cancel_at) stripe.keeps(subscription.id)
    },
    'hears nothing from Stripe': async () => {
      wasDown = true
      restore ??= world.fails(pick([/meter_events/, /subscription/, /invoices/, /customers/, /POST/]))
    },
    'hears from Stripe again': answersAgain,
  }
  const odds = Object.keys(steps).flatMap((step) => (OFTEN.has(step) ? [step, step, step] : [step]))
  for (let count = 8 + Math.floor(random() * 24); count > 0; count -= 1) {
    const step = pick(odds)
    setSystemTime(Date.now() + 1_000 + Math.floor(random() * 20_000))
    say(step)
    await steps[step]!()
    await delivered()
    await inStep(step)
  }

  say('pays everything and leaves')
  await answersAgain()
  await steps['takes a new card']!()
  for (const { id } of refused()) stripe.settles(id)
  await delivered(false)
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

  for (const { id, count } of (await reports()).filter((report) => report.count > 0)) {
    const [use, twice] = stripe.uses.filter(({ identifier }) => identifier === id)
    if (use?.value !== count || twice) wrong(`${count} extra emails were told as ${use?.value}`)
    const billed = stripe.invoices.filter(
      ({ lines, status }) =>
        status === 'paid' &&
        lines.data.some(({ metered }) => metered && metered.from <= use!.at && use!.at < metered.to),
    )
    if (billed.length > 1 || (billed.length === 0 && !wasDown)) {
      wrong(`${count} extra emails of ${new Date(use!.at * 1_000).toISOString()} are on ${billed.length} invoices`)
    }
  }
  for (const { id, lines, status } of stripe.invoices) {
    if (status === 'open') wrong(`${id} is still open`)
    if (status === 'void' && lines.data.some(isExtra)) wrong(`${id} billed extra emails and was voided`)
  }
  networkBack()
  return faults.length > 0 ? [`life ${seed}`, ...faults, 'as it went:', ...story] : []
}

test('a plan and its extra emails add up, whatever happens to a workspace and in whatever order', async () => {
  const faults: string[] = []
  const reached = new Set<string>()
  for (let seed = FIRST; seed < FIRST + LIVES; seed += 1) faults.push(...(await lifeOf(seed, reached)))
  expect(faults).toEqual([])
  expect([...reached].toSorted()).toEqual([
    'a cancellation',
    'a move that is planned',
    'a plan on hold',
    'extra emails owed',
    'extra emails owed after the end',
    'free by the undefined',
    'max by the month',
    'max by the year',
    'pro by the month',
    'pro by the year',
    'starter by the month',
    'starter by the year',
    'two plans for a moment',
  ])
}, 120_000)
