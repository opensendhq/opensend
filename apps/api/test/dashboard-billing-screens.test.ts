import { afterEach, describe, expect, setSystemTime, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import type { DashboardBillingInterval, DashboardPlanId } from '#api/types/types/dashboard-sets'
import { appWords } from '#api-test/app-words'
import { networkBack, stripeWorld } from '#api-test/stripe-world'

const NOW = Date.UTC(2026, 10, 9, 10, 1)
const DAY = 86_400_000
const PLAN_SWITCH = 'lib/dashboard-plan-switch.ts'
const PLAN_CARDS = 'lib/dashboard-plan-cards.ts'
const BILLING_VIEW = 'lib/dashboard-billing-view.ts'
const USAGE = 'lib/dashboard-usage.ts'
const { pro } = DASHBOARD_PLANS

afterEach(networkBack)

interface View {
  lines: string[]
  amounts: { label: string; value: string }[]
  action: string
  dismiss: string
  done: { title: string; description: string }
}

const paying = async (planId: DashboardPlanId, interval: DashboardBillingInterval = 'month') => {
  setSystemTime(NOW)
  const world = await stripeWorld()
  const subscription = await world.buys(planId, interval)
  return { ...world, subscription }
}

type World = Awaited<ReturnType<typeof paying>>

const asked = async (world: World, planId: DashboardPlanId, interval: DashboardBillingInterval = 'month') => {
  const shown = await world.preview(planId, interval)
  expect(shown.status).toBe(200)
  return [await world.workspace(), { planId, interval }, shown.body]
}

const dialogs = (given: unknown[][]) => {
  const titles = appWords<string>(PLAN_SWITCH, 'planSwitchTitleOf', given.map((each) => each.slice(0, 2)))
  const views = appWords<View>(PLAN_SWITCH, 'planSwitchViewOf', given)
  return views.map(({ lines, amounts, action, dismiss, done }, index) => ({
    title: titles[index],
    lines,
    amounts: amounts.map(({ label, value }) => `${label}: ${value}`),
    buttons: [dismiss, action],
    toast: `${done.title}. ${done.description}`,
  }))
}

describe('the dialog that changes a plan', () => {
  test('says what a larger plan and a year cost today, and what waits for the renewal', async () => {
    const monthly = await paying('pro')
    await monthly.jump(NOW + 10 * DAY)
    const given = [
      await asked(monthly, 'max'),
      await asked(monthly, 'pro', 'year'),
      await asked(monthly, 'starter'),
    ]
    const yearly = await paying('pro', 'year')
    given.push(await asked(yearly, 'pro', 'month'), await asked(yearly, 'max', 'month'))
    expect(dialogs(given)).toEqual([
      {
        title: 'Switch to Max',
        lines: [
          'Max starts as soon as the payment goes through, with a new month from today. What is left of Pro is taken off the price.',
          'The count of the month goes on when the plan changes. Past 500,000 emails of a kind, each one after that is extra.',
          'Any extra emails that are not billed yet are on this invoice too. Those of the last few minutes come with the next.',
        ],
        amounts: ['Due today: $160.00', 'Price before tax: $200.00 a month', 'Past the limits: $0.40 for every 1,000 emails'],
        buttons: ['Cancel', 'Pay $160.00 and switch'],
        toast: 'Switching to Max. It shows here in a few seconds.',
      },
      {
        title: 'Pay for Pro by the year',
        lines: [
          'The year starts as soon as the payment goes through. What is left of this month is taken off the price.',
          'Any extra emails that are not billed yet are on this invoice too. Those of the last few minutes come with the next.',
        ],
        amounts: ['Due today: $440.00', 'Price before tax: $480.00 a year', 'Past the limits: $0.60 for every 1,000 emails'],
        buttons: ['Cancel', 'Pay $440.00 and switch'],
        toast: 'Switching to yearly payment. It shows here in a few seconds.',
      },
      {
        title: 'Switch to Starter',
        lines: [
          'You stay on Pro until 9 December 2026. Nothing is charged today.',
          'The count of the month goes on when the plan changes. Past 20,000 emails of a kind, each one after that is extra.',
        ],
        amounts: ['Starts: 9 December 2026', 'Price before tax: $20.00 a month', 'Past the limits: $1.00 for every 1,000 emails'],
        buttons: ['Cancel', 'Switch on 9 December 2026'],
        toast: 'Change planned. It starts on 9 December 2026. You can call it off until then.',
      },
      {
        title: 'Pay for Pro by the month',
        lines: ['The year that is paid for runs until 9 November 2027, and you pay by the month from then on. Nothing is charged today.'],
        amounts: ['Starts: 9 November 2027', 'Price before tax: $60.00 a month', 'Past the limits: $0.60 for every 1,000 emails'],
        buttons: ['Cancel', 'Switch on 9 November 2027'],
        toast: 'Change planned. It starts on 9 November 2027. You can call it off until then.',
      },
      {
        title: 'Switch to Max',
        lines: [
          'Max starts as soon as the payment goes through, with a new month from today. What is left of Pro is taken off the price.',
          'The count of the month goes on when the plan changes. Past 500,000 emails of a kind, each one after that is extra.',
          'Any extra emails that are not billed yet are on this invoice too. Those of the last few minutes come with the next.',
        ],
        amounts: [
          'Due today: $0.00',
          'Left over: $280.00, taken off the next invoices',
          'Price before tax: $200.00 a month',
          'Past the limits: $0.40 for every 1,000 emails',
        ],
        buttons: ['Cancel', 'Switch now'],
        toast: 'Switching to Max. It shows here in a few seconds.',
      },
    ])
  })

  test('says that a ceiling for extra emails stays, and that nothing goes past the limits where it allows none', async () => {
    const ceiling = (world: World, extraLimit: number) =>
      world.call('PATCH', API_PATHS.DASHBOARD_BILLING_EXTRA, { extraLimit })
    const capped = await paying('pro')
    expect((await ceiling(capped, 5_000)).status).toBe(200)
    const given = [await asked(capped, 'max')]
    const off = await paying('pro')
    expect((await ceiling(off, 0)).status).toBe(200)
    given.push(await asked(off, 'max'), await asked(off, 'pro', 'year'), await asked(off, 'free'))
    const [kept, none, year, gone] = dialogs(given)
    expect(kept!.lines).toEqual([
      'Max starts as soon as the payment goes through, with a new month from today. What is left of Pro is taken off the price.',
      'The count of the month goes on when the plan changes. Past 500,000 emails of a kind, each one after that is extra.',
      'Your ceiling for extra emails stays as it is: 5,000 a month.',
      'Any extra emails that are not billed yet are on this invoice too. Those of the last few minutes come with the next.',
    ])
    expect(kept!.amounts).toContain('Past the limits: $0.40 for every 1,000 emails')
    expect(none!.lines).toEqual([
      'Max starts as soon as the payment goes through, with a new month from today. What is left of Pro is taken off the price.',
      'The count of the month goes on when the plan changes. Past 500,000 emails of a kind sending stops, because your ceiling allows no extra emails.',
      'Any extra emails that are not billed yet are on this invoice too. Those of the last few minutes come with the next.',
    ])
    expect(none!.amounts).toContain('Past the limits: Sending stops')
    expect(year!.lines).toEqual([
      'The year starts as soon as the payment goes through. What is left of this month is taken off the price.',
      'Any extra emails that are not billed yet are on this invoice too. Those of the last few minutes come with the next.',
    ])
    expect(year!.amounts).toContain('Past the limits: Sending stops')
    expect(gone!.lines).toContain('Extra emails sent until then are still charged.')
  })

  test('says what cancelling does, and what is called off by keeping the plan', async () => {
    const left = await paying('pro')
    const cancelling = await asked(left, 'free')
    await left.moves('free')
    const undone = await asked(left, 'pro')
    const instead = await asked(left, 'max')
    const planned = await paying('max')
    await planned.moves('starter')
    const moveOff = await asked(planned, 'max')
    const leaving = await asked(planned, 'free')
    const larger = await asked(planned, 'max', 'year')
    const yearly = await paying('pro', 'year')
    await yearly.moves('pro', 'month')
    const periodOff = await asked(yearly, 'pro', 'year')
    const instead2 = await asked(yearly, 'max', 'year')
    const [cancel, keep, other, max, year, ...rest] = dialogs([cancelling, undone, instead, moveOff, periodOff, leaving, larger, instead2])
    expect(cancel).toEqual({
      title: 'Cancel the Pro plan',
      lines: [
        'Pro runs until 9 December 2026, and nothing changes before then.',
        'After that the workspace has the limits of the free plan, and its teammates and open invitations are removed. If its owner has another free workspace, this one is locked until a plan is paid again.',
        'Extra emails sent until then are still charged.',
      ],
      amounts: [],
      buttons: ['Keep Pro', 'Cancel plan'],
      toast: 'Plan cancelled. Pro runs until 9 December 2026. You can undo this until then.',
    })
    expect(keep).toEqual({
      title: 'Keep the Pro plan',
      lines: ['The cancellation is undone. Pro renews on 9 December 2026, as before.'],
      amounts: [],
      buttons: ['Close', 'Keep Pro'],
      toast: 'Plan kept. Pro goes on and renews on 9 December 2026.',
    })
    expect(other!.lines.at(-1)).toBe('The cancellation is undone as well.')
    expect(max!.lines).toEqual(['The move to Starter is called off. Max renews on 9 December 2026, as before.'])
    expect(year!.lines).toEqual(['You go on paying by the year. Pro renews on 9 November 2027, as before.'])
    expect(rest.map(({ lines }) => lines.at(-1))).toEqual([
      'The move to Starter is called off as well.',
      'The move to Starter is called off as well.',
      'The change to paying by the month is called off as well.',
    ])
  })

  test('says that a plan on hold ends at once', async () => {
    const world = await paying('pro')
    world.stripe.declines = true
    for (let step = 0; step < 6 && (await world.plan()).onHold === null; step += 1) await world.onward()
    expect((await world.plan()).onHold).toEqual({ id: 'pro', name: 'Pro' })
    const [view] = dialogs([await asked(world, 'free')])
    expect(view!.title).toBe('Cancel the Pro plan')
    expect(view!.lines[0]).toBe('A payment did not go through, so the plan is on hold. Cancelling ends it now and calls that payment off, except for extra emails you already sent.')
    expect(view!.toast).toBe(
      'Plan cancelled. Pro has ended, and nothing more is charged for it, except for extra emails you already sent.',
    )
  })

  test('promises no undo of a cancellation that an open invoice stands in the way of', async () => {
    const world = await paying('pro', 'year')
    const [workspace, choice, change] = await asked(world, 'free')
    const { plan } = workspace as Awaited<ReturnType<World['workspace']>>
    const owing = { ...(workspace as object), plan: { ...plan, owes: true } }
    const [free, waits] = dialogs([
      [workspace, choice, change],
      [owing, choice, change],
    ])
    expect(free!.toast).toBe('Plan cancelled. Pro runs until 9 November 2027. You can undo this until then.')
    expect(waits!.toast).toBe(
      'Plan cancelled. Pro runs until 9 November 2027. You can undo this until then, once the open invoice is paid.',
    )
  })
})

describe('the plans that are offered', () => {
  interface Card {
    id: string
    badge: string | null
    action: string
    primary: boolean
    choice: { planId: string; interval: string } | null
  }

  const shown = (calls: unknown[][]) =>
    appWords<Card[]>(PLAN_CARDS, 'dashboardPlanCardsOf', calls).map((cards) =>
      cards.map(({ id, badge, action, primary, choice }) =>
        [id, action, ...(badge ? [badge] : []), ...(primary ? ['first'] : []), ...(choice ? [] : ['off'])].join(' | '),
      ),
    )

  const plansOf = async (world: { call: (verb: string, path: string) => Promise<any> }) =>
    (await world.call('GET', API_PATHS.DASHBOARD_BILLING_PLANS)).body.data

  test('show every plan side by side, with the one the workspace has and the same plan by the other period', async () => {
    const world = await paying('pro')
    const plans = await plansOf(world)
    const held = await world.workspace()
    const free = await stripeWorld()
    await free.store.adjust('workspaces', 'ws_demo', 'ws_demo', { at: Date.now(), set: { 'plan.id': 'free', 'plan.name': 'Free' } })
    const unpaid = await free.workspace()
    expect(shown([[held, plans, 'month'], [held, plans, 'year'], [unpaid, plans, 'month']])).toEqual([
      [
        'free | Cancel plan',
        'starter | Switch to Starter',
        'pro | Your plan | Current plan | off',
        'max | Upgrade to Max | first',
      ],
      [
        'free | Cancel plan',
        'starter | Switch to Starter',
        'pro | Pay by the year | Current plan',
        'max | Upgrade to Max | first',
      ],
      [
        'free | Your plan | Current plan | off',
        'starter | Upgrade to Starter | first',
        'pro | Upgrade to Pro',
        'max | Upgrade to Max',
      ],
    ])
  })

  test('name the day a planned move starts, and let the plan that is left be kept', async () => {
    const world = await paying('pro')
    const plans = await plansOf(world)
    await world.moves('starter')
    const moving = await world.workspace()
    const day = '9 December 2026'
    const ending = { ...moving, plan: { ...moving.plan, next: null, endsAt: moving.plan.next.startsAt } }
    expect(shown([[moving, plans, 'month'], [moving, plans, 'year'], [ending, plans, 'month']])).toEqual([
      [
        'free | Cancel plan',
        `starter | Planned | Starts ${day} | off`,
        'pro | Keep Pro | Current plan',
        'max | Upgrade to Max | first',
      ],
      [
        'free | Cancel plan',
        'starter | Switch to Starter',
        'pro | Pay by the year | Current plan',
        'max | Upgrade to Max | first',
      ],
      [
        `free | Planned | Starts ${day} | off`,
        'starter | Switch to Starter',
        'pro | Keep Pro | Current plan',
        'max | Upgrade to Max | first',
      ],
    ])
  })

  test('call no plan an upgrade for a workspace on a plan the table does not know', async () => {
    const world = await paying('pro')
    const plans = await plansOf(world)
    const held = await world.workspace()
    const own = { ...held, plan: { ...held.plan, id: 'custom', name: 'Custom' } }
    expect(shown([[own, plans, 'month']])).toEqual([
      ['free | Cancel plan', 'starter | Switch to Starter', 'pro | Switch to Pro', 'max | Switch to Max'],
    ])
  })

  test('leave out a plan that is not sold, and offer no period the plan of the workspace is not sold by', async () => {
    const world = await paying('pro')
    const held = await world.workspace()
    const unsold = (await plansOf(world)).map((plan: { id: string }) => ({
      ...plan,
      sold: plan.id === 'starter',
      soldYearly: false,
    }))
    expect(shown([[held, unsold, 'month'], [held, unsold, 'year']])).toEqual([
      ['free | Cancel plan', 'starter | Switch to Starter', 'pro | Your plan | Current plan | off'],
      ['free | Cancel plan', 'pro | Your plan | Current plan | off'],
    ])
  })
})

describe('what the billing tab shows', () => {
  const THE_COST = 'You see what a change costs before you confirm it. Nothing switches by itself.'
  const THE_PAGE = 'Plans change on the checkout page, once paid.'
  const NOT_YOURS = 'Only the owner or an admin can change the plan.'
  const KEPT = "Kept on Stripe's page."
  const NO_CARD = 'No card on file.'

  const tabOf = async () => {
    const world = await paying('pro')
    const paid = await world.workspace()
    const plans = (await world.call('GET', API_PATHS.DASHBOARD_BILLING_PLANS)).body
    const invoices = { data: [{ id: 'in_1' }] }
    const facts = { workspace: paid, plans, invoices, failed: false, bought: false }
    const free = { ...paid, plan: { ...paid.plan, id: 'free', name: 'Free', interval: null, paidUntil: null } }
    const seenBy = (workspace: any, role: string) => ({ ...workspace, viewer: { ...workspace.viewer, role } })
    const shown = (given: object[]) =>
      appWords<Record<string, unknown>>(BILLING_VIEW, 'dashboardBillingViewOf', given.map((each) => [{ ...facts, ...each }]))
        .map(({ arriving, changes, managed, offers, retry, line, card }) => ({
          buttons: Object.entries({ arriving, changes, managed, offers, retry }).flatMap(([name, on]) => (on ? [name] : [])),
          line,
          card,
        }))
    return { free, paid, plans, seenBy, shown }
  }

  test('gives the buttons to the owner and the admins, and says so to everyone else', async () => {
    const { free, paid, seenBy, shown } = await tabOf()
    const roles = ['owner', 'admin', 'member', 'viewer']
    const all = { buttons: ['changes', 'managed', 'offers'], line: THE_COST, card: KEPT }
    const none = { buttons: [], line: NOT_YOURS, card: KEPT }
    expect(shown(roles.map((role) => ({ workspace: seenBy(paid, role) })))).toEqual([all, all, none, none])
    const buys = { buttons: ['offers'], line: THE_PAGE, card: NO_CARD }
    const reads = { buttons: [], line: NOT_YOURS, card: NO_CARD }
    expect(shown(roles.map((role) => ({ workspace: seenBy(free, role), invoices: { data: [] } })))).toEqual([buys, buys, reads, reads])
  })

  test('offers no other plan while an invoice is open, and still opens the page where it is paid', async () => {
    const { free, paid, shown } = await tabOf()
    const held = { ...free, plan: { ...free.plan, onHold: { id: 'pro', name: 'Pro' } } }
    const owing = { ...paid, plan: { ...paid.plan, owes: true } }
    const left = { ...free, plan: { ...free.plan, owes: true } }
    const given = [held, owing, left].map((workspace) => ({ workspace }))
    given.push({ workspace: left, invoices: undefined } as (typeof given)[number])
    expect(shown(given).map(({ buttons }) => buttons)).toEqual([
      ['changes', 'managed'],
      ['changes', 'managed'],
      ['managed'],
      ['managed'],
    ])
  })

  test('tells nobody that payments are off while it does not know', async () => {
    const { free, paid, shown } = await tabOf()
    const unknown = { plans: undefined, invoices: undefined }
    expect(
      shown([
        { workspace: undefined, ...unknown },
        { workspace: paid, ...unknown },
        { workspace: paid, ...unknown, failed: true },
        { workspace: free, ...unknown },
        { workspace: free, ...unknown, failed: true },
        { workspace: free, plans: { connected: false, data: [] }, invoices: { data: [] } },
      ]),
    ).toEqual([
      { buttons: [], line: 'Loading', card: undefined },
      { buttons: ['changes', 'managed'], line: THE_COST, card: KEPT },
      { buttons: ['changes', 'managed', 'retry'], line: 'The plans could not be loaded.', card: KEPT },
      { buttons: [], line: 'Loading', card: undefined },
      { buttons: ['retry'], line: 'The plans could not be loaded.', card: undefined },
      { buttons: [], line: 'Changing plans opens once payments are connected.', card: NO_CARD },
    ])
  })

  test('waits for the plan that was just paid for, and offers no second one meanwhile', async () => {
    const { free, paid, shown } = await tabOf()
    const nothing = { data: [] }
    expect(
      shown([
        { workspace: free, invoices: nothing, bought: true },
        { workspace: paid, bought: true },
      ]).map(({ buttons }) => buttons),
    ).toEqual([['arriving'], ['changes', 'managed', 'offers']])
  })
})

describe('a meter past its number', () => {
  test('goes on for the emails of a plan that charges for them, and stops for everything else', async () => {
    const world = await paying('pro')
    await world.used({ transactional: 104_200, extra: 4200, extraCost: 4200 * pro.extraEmailCents! })
    const paid = await world.workspace()
    const owing = { ...paid, plan: { ...paid.plan, owes: true, extraEmailCents: null, stopsAtLimit: true } }
    const [period] = appWords<object>(USAGE, 'dashboardPeriodOf', [[paid.plan.renewsAt, NOW]])
    const [onPaid, onOwing] = appWords<{ groups: { meters: { id: string; goesOn: boolean }[] }[] }>(
      USAGE,
      'dashboardUsageViewOf',
      [paid, owing].map((workspace) => [workspace, null, period]),
    ).map(({ groups }) => groups.flatMap(({ meters }) => meters.filter(({ goesOn }) => goesOn).map(({ id }) => id)))
    expect(onPaid).toEqual(['transactional', 'marketing'])
    expect(onOwing).toEqual([])
    const items = appWords<{ id: string; goesOn: boolean }>(
      'lib/dashboard-limit-item.ts',
      'limitItemOf',
      paid.limits.map((limit: object) => [limit, paid]),
    )
    expect(items.filter(({ goesOn }) => goesOn).map(({ id }) => id)).toEqual(['transactional', 'marketing'])
  })
})

describe('what the screens say about extra emails', () => {
  const noticeOf = (workspaces: any[]) => {
    const [period] = appWords<object>(USAGE, 'dashboardPeriodOf', [[workspaces[0]!.plan.renewsAt, NOW]])
    return appWords<{ notice: string | null }>(
      USAGE,
      'dashboardUsageViewOf',
      workspaces.map((workspace) => [workspace, null, period]),
    ).map(({ notice }) => notice)
  }

  test('the plan card and the Usage tab name the count, the cost and a plan that is cheaper', async () => {
    const world = await paying('pro')
    const seen = [await world.workspace()]
    const uses = async (transactional: number, extra = 0) => {
      await world.used({ transactional, extra, extraCost: extra * pro.extraEmailCents! })
      seen.push(await world.workspace())
    }
    await uses(90_000)
    await uses(100_000)
    await uses(150_000, 50_000)
    await uses(400_000, 300_000)
    const cards = appWords<string>(USAGE, 'dashboardPastLine', seen.map((workspace) => [workspace]))
    const goesOn = 'Sending goes on past the limits, at $0.60 for every 1,000 emails.'
    expect(cards).toEqual([
      goesOn,
      goesOn,
      goesOn,
      '50,000 emails past the limits this month: $30.00 so far, at $0.60 for every 1,000 emails.',
      '300,000 emails past the limits this month: $180.00 so far, at $0.60 for every 1,000 emails.',
    ])
    expect(noticeOf(seen)).toEqual([
      null,
      'You have used 90% of the transactional emails in this plan. At this pace they run out on 10 November, 21 days before the reset. Sending goes on after that, at $0.60 for every 1,000 emails.',
      'You have used all the transactional emails in this plan. Sending goes on, at $0.60 for every 1,000 emails, and the count starts again on 1 December 2026.',
      '50,000 emails past the limits this month: $30.00 so far, at $0.60 for every 1,000 emails.',
      '300,000 emails past the limits this month: $180.00 so far, at $0.60 for every 1,000 emails. At this volume Max costs less.',
    ])
  })

  test('the plan it names is the cheapest one above, and not the next one', async () => {
    const { starter } = DASHBOARD_PLANS
    const world = await paying('starter')
    const seen: any[] = []
    for (const transactional of [50_000, 150_000, 500_000]) {
      const extra = transactional - starter.limits.transactional!
      await world.used({ transactional, extra, extraCost: extra * starter.extraEmailCents! })
      seen.push(await world.workspace())
    }
    expect(noticeOf(seen)).toEqual([
      '30,000 emails past the limits this month: $30.00 so far, at $1.00 for every 1,000 emails.',
      '130,000 emails past the limits this month: $130.00 so far, at $1.00 for every 1,000 emails. At this volume Pro costs less.',
      '480,000 emails past the limits this month: $480.00 so far, at $1.00 for every 1,000 emails. At this volume Max costs less.',
    ])
  })

  test('sending that stopped says until when, on the free plan and while an invoice is open', async () => {
    const world = await paying('pro')
    await world.used({ transactional: 100_000 })
    const row = await world.workspace()
    const free = { ...row.plan, id: 'free', name: 'Free', extraEmailCents: null, stopsAtLimit: true }
    const owing = { ...row.plan, owes: true, extraEmailCents: null, stopsAtLimit: true }
    const left = { ...free, interval: null, paidUntil: null, owes: true }
    const held = { ...free, interval: null, paidUntil: null, onHold: { id: 'pro', name: 'Pro' } }
    const plans = [free, owing, left, held].map((plan) => ({ ...row, plan }))
    const stopped = 'You have used all the transactional emails in this plan, so sending them is stopped. They come back on 1 December 2026, or sooner'
    expect(noticeOf(plans)).toEqual([
      `${stopped} on the Starter plan.`,
      `${stopped} once the open invoice is paid.`,
      `${stopped} on the Starter plan, which can be chosen once the open invoice is paid.`,
      `${stopped} once the open invoice is paid.`,
    ])
    expect(appWords<string | null>(USAGE, 'dashboardPastLine', plans.map((each) => [each]))).toEqual([
      'Sending stops when the emails of the month are used up.',
      null,
      'Sending stops when the emails of the month are used up.',
      'Sending stops when the emails of the month are used up.',
    ])
  })

  test('an open invoice is named in the card of the plan, for a plan on hold as for extra emails', async () => {
    const row = await (await paying('pro')).workspace()
    const free = { ...row.plan, id: 'free', name: 'Free', interval: null, paidUntil: null }
    const held = { ...row, plan: { ...free, onHold: { id: 'pro', name: 'Pro' } } }
    const owing = { ...row, plan: { ...row.plan, owes: true } }
    const left = { ...row, plan: { ...free, owes: true } }
    expect(appWords<string | null>(USAGE, 'dashboardUnpaidLine', [[row], [held], [owing], [left]])).toEqual([
      null,
      'The last payment did not go through, so Pro is on hold until it does.',
      'The invoice for your extra emails is not paid. Until it is, sending stops at the limits of Pro, and no other plan can be chosen.',
      'The invoice for extra emails you sent before your plan ended is not paid. Once it is, you can choose a plan again.',
    ])
    expect(appWords<string | null>(USAGE, 'dashboardAheadLine', [[held], [row]])).toEqual([null, null])
  })

  test('a locked workspace says whether it needs a plan, a payment for one, or one for the emails before it ended', async () => {
    const row = await (await paying('pro')).workspace()
    const locked = { ...row.plan, id: 'none', name: 'None', interval: null, paidUntil: null, onHold: null, owes: false }
    const onHold = { id: 'pro', name: 'Pro' }
    const plans = [locked, { ...locked, onHold }, { ...locked, owes: true }]
    const viewerOf = (role: string) => ({ ...row.viewer, kind: 'session', role })
    const roles = ['admin', 'member', 'viewer'].map(viewerOf)
    const described = appWords<{ description: string }>(
      'lib/dashboard-plan-gate.ts',
      'planGateWordsOf',
      roles.map((viewer) => [{ ...row, name: 'Acme', plan: plans[1]!, viewer }]),
    ).map(({ description }) => description)
    const waiting = 'The workspace is locked until the open invoice is paid. It opens again by itself then.'
    expect(described).toEqual([
      'The Pro plan is on hold, so the workspace is locked. It opens again as soon as the open invoice is paid.',
      waiting,
      waiting,
    ])
    expect(
      appWords('lib/dashboard-plan-gate.ts', 'planGateWordsOf', plans.map((plan) => [{ ...row, name: 'Acme', plan, viewer: viewerOf('owner') }])),
    ).toEqual([
      {
        title: 'Choose a plan for Acme',
        description: 'Its plan has ended, so it is locked. One workspace is free, and this one works again when a plan is paid.',
      },
      {
        title: 'A payment for Acme did not go through',
        description: 'The Pro plan is on hold, so the workspace is locked. It opens again as soon as the open invoice is paid.',
      },
      {
        title: 'An invoice of Acme is not paid',
        description: 'Its plan has ended, so it is locked. Pay for the extra emails it sent before that, and you can choose a plan again.',
      },
    ])
  })

  test('a broadcast says how many of its emails are extra and what they cost', async () => {
    const world = await paying('pro')
    await world.used({ marketing: 99_000 })
    const row = await world.workspace()
    const stops = { ...row, plan: { ...row.plan, extraEmailCents: null, stopsAtLimit: true } }
    const capped = { ...row, extra: { ...row.extra, emails: 4_000, limit: 10_000 } }
    const lines = appWords<string | null>('lib/dashboard-broadcast-cost.ts', 'broadcastCostLine', [
      [row, 1_000],
      [row, 1_001],
      [row, 1_010],
      [row, 51_000],
      [stops, 51_000],
      [capped, 1_000],
      [capped, 7_000],
      [capped, 7_001],
    ])
    expect(lines).toEqual([
      null,
      'One of these emails is past your plan and costs less than $0.01.',
      '10 of these emails are past your plan and cost $0.01.',
      '50,000 of these emails are past your plan and cost $30.00.',
      null,
      null,
      '6,000 of these emails are past your plan and cost $3.60.',
      'This broadcast goes past the ceiling of 10,000 extra emails a month, so it is refused until the ceiling is raised.',
    ])
  })

  test('the ceiling says what it costs at most, with what the month has cost already', async () => {
    const world = await paying('pro')
    const row = await world.workspace()
    const having = (extra: Record<string, unknown>) => ({ ...row, extra: { ...row.extra, ...extra } })
    const lines = appWords<string>('lib/dashboard-ceiling-lines.ts', 'dashboardCeilingLine', [
      [having({ limit: null })],
      [having({ limit: 0 })],
      [having({ limit: 10_000 })],
      [having({ limit: 10_000, emails: 4_200, cents: 252 })],
      [having({ limit: 10_000, emails: 10_000, cents: 1_000 })],
      [having({ limit: 10, emails: 50, cents: 3 })],
      [having({ limit: 5 })],
      [{ ...row, plan: { ...row.plan, owes: true } }],
    ])
    expect(lines).toEqual([
      'None. Sending goes on past the limits, at $0.60 for every 1,000 emails.',
      'Zero. Sending stops at the limits of the plan.',
      'Up to 10,000 a month, which costs $6.00 at most.',
      'Up to 10,000 a month, which costs $6.00 at most.',
      'Up to 10,000 a month, which costs $10.00 at most.',
      'Up to 10 a month, which costs $0.03 at most.',
      'Up to 5 a month, which costs less than $0.01 at most.',
      'None. Sending goes on past the limits again once the open invoice is paid.',
    ])
  })
})
