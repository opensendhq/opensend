import { afterEach, describe, expect, mock, setSystemTime, spyOn, test, type Mock } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_EXTRA_GIVEN_UP_MS,
  DASHBOARD_EXTRA_RETRIES_SOON,
  DASHBOARD_EXTRA_TICK_MS,
  DASHBOARD_EXTRA_WINDOW_MS,
} from '#api/constants/dashboard-extra-emails'
import { DASHBOARD_PLANS, dashboardExtraCents } from '#api/constants/dashboard-plans'
import { DASHBOARD_EMAILS_ON_HOLD, DASHBOARD_LIMIT_ON_HOLD } from '#api/constants/dashboard-refusals'
import { fillPath } from '#api/constants/paths'
import { advanceDueBroadcasts } from '#api/lib/dashboard/broadcast-send'
import { handOverHeldEmails } from '#api/lib/dashboard/email-holds'
import { emailMoved } from '#api/lib/dashboard/email-move'
import { customerLeaving, reportExtraEmails } from '#api/lib/dashboard/extra-emails'
import { settleEmails, takeEmails } from '#api/lib/dashboard/plan-usage'
import { isToldAlready } from '#api/lib/dashboard/stripe-client'
import type { DashboardStore, DashboardUsageReportRow } from '#api/types/interfaces/dashboard'
import type {
  DashboardBillingInterval,
  DashboardEmailStatus,
  DashboardPlanId,
} from '#api/types/types/dashboard-sets'
import { whileItStops } from '#api-test/plan-that-stops'
import { networkBack, SENDER, STORES, stripeWorld, WORKSPACE } from '#api-test/stripe-world'

const MINUTE = 60_000
const HOUR = 3_600_000
const DAY = 86_400_000
const { starter, pro, max } = DASHBOARD_PLANS
const FULL = pro.limits.transactional!
const NOW = Date.UTC(2026, 10, 9, 10, 1)

afterEach(() => {
  networkBack()
  mock.restore()
})

const toldTo = (log: Mock<typeof console.warn>, event: string) => {
  log.mockImplementation(() => undefined)
  return () => log.mock.calls.filter((call) => call.includes(event)).map((call) => call.at(-1))
}

const reportOf = (id: string, extra: Partial<DashboardUsageReportRow> = {}): DashboardUsageReportRow => ({
  id,
  workspaceId: WORKSPACE,
  createdAt: Date.now(),
  updatedAt: Date.now(),
  customerId: 'cus_1',
  count: 10,
  until: null,
  dueAt: Date.now(),
  tries: 0,
  ...extra,
})

const iso = (at: number): string => new Date(at).toISOString()

const readersOf = (count: number, name: string): string[] =>
  Array.from({ length: count }, (_, index) => `${name}${index}@example.com`)

const keepingNoEmails =
  (state: { down: boolean }) =>
  (store: DashboardStore): DashboardStore =>
    new Proxy(store, {
      get: (target, name) => {
        const held = Reflect.get(target, name)
        if (typeof held !== 'function') return held
        return (...given: unknown[]) => {
          const writes = name === 'insert' || name === 'insertMany'
          if (state.down && writes && given[0] === 'emails') return Promise.reject(new Error('storage is busy'))
          return held.apply(target, given)
        }
      },
    })

const failingOnce =
  (state: { at: string | null }) =>
  (store: DashboardStore): DashboardStore =>
    new Proxy(store, {
      get: (target, name) => {
        const held = Reflect.get(target, name)
        if (typeof held !== 'function') return held
        return (...given: unknown[]) => {
          if (state.at !== `${String(name)} ${given[0]}`) return held.apply(target, given)
          state.at = null
          return Promise.reject(new Error('storage is busy'))
        }
      },
    })

const slowed = (store: DashboardStore): DashboardStore => {
  const waits = [0, 3, 1, 2, 0, 1]
  let asked = 0
  return new Proxy(store, {
    get: (target, name) => {
      const held = Reflect.get(target, name)
      if (typeof held !== 'function') return held
      return async (...given: unknown[]) => {
        asked += 1
        await Bun.sleep(waits[asked % waits.length]!)
        const answer = await held.apply(target, given)
        await Bun.sleep(waits[(asked * 5) % waits.length]!)
        return answer
      }
    },
  })
}

const paying = async (
  kind: string,
  planId: DashboardPlanId = 'pro',
  interval: DashboardBillingInterval = 'month',
  through?: (store: DashboardStore) => DashboardStore,
  at: number = NOW,
) => {
  setSystemTime(at)
  const world = await stripeWorld(kind, '', through)
  const subscription = await world.buys(planId, interval)
  const reports = async () =>
    (await world.store.list('usage_reports', { workspaceId: WORKSPACE, limit: 100, offset: 0 })).rows as DashboardUsageReportRow[]
  const waits = async () => (await reports()).filter(({ dueAt }) => dueAt !== null).reduce((sum, { count }) => sum + count, 0)
  const told = () => world.stripe.uses.reduce((sum, { value }) => sum + value, 0)
  const later = (ms: number) => world.jump(Date.now() + ms)
  const ends = () =>
    subscription.items.data.find(({ price }) => price.recurring.usage_type === 'licensed')!.current_period_end * 1000
  const amounts = () => world.stripe.invoices.map(({ total }) => total)
  const metersDown = () => world.fails(/^POST \/v1\/billing\/meter_events/)
  const metersBack = () => {
    globalThis.fetch = world.stripe.fetcher
  }
  const happens = async (id: string, type: string, status: DashboardEmailStatus) => {
    const email = (await world.store.get('emails', WORKSPACE, id))!
    await emailMoved(world.store, world.ports(), email, {
      id: `evt_${id}_${type}`, type, status, at: Date.now(), detail: '', recipients: 1,
    })
  }
  const goesOut = (id: string, status: DashboardEmailStatus = 'sent') =>
    happens(id, status === 'failed' ? 'email.failed' : 'email.sent', status)
  const cancels = async (id: string) =>
    (await world.call('POST', fillPath(API_PATHS.DASHBOARD_EMAIL_CANCEL, { id }))).status
  const broadcasts = async (count: number) => {
    const taking = await takeEmails(world.store, world.ports(), WORKSPACE, 'marketing', count)
    await settleEmails(world.store, world.ports(), taking!, count)
  }
  const charged = async () => {
    await later(20 * MINUTE)
    const { extra } = await world.workspace()
    return [told(), extra.emails, extra.cents]
  }
  const movesTo = async (id: string, at: number) =>
    (await world.call('PATCH', fillPath(API_PATHS.DASHBOARD_EMAIL, { id }), { scheduledAt: iso(at) })).status
  const schedules = async (to: string | string[], at: number): Promise<string> => {
    const { status, body } = await world.send(to, { scheduledAt: iso(at) })
    expect([status, body.status]).toEqual([200, 'scheduled'])
    return body.id
  }
  return {
    ...world, amounts, broadcasts, cancels, charged, ends, goesOut, happens, later, metersBack, metersDown, movesTo, reports,
    schedules, subscription, told, waits,
  }
}

type Paying = Awaited<ReturnType<typeof paying>>

const broadcastsTo = async (world: Paying, names: string[], turns: () => Promise<unknown>) => {
  const audience = (await world.call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Readers' })).body
  for (const name of names) {
    await world.call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: `${name}@example.com`, audienceIds: [audience.id] })
  }
  const made = await world.call('POST', API_PATHS.DASHBOARD_BROADCASTS, {
    name: 'News', audienceId: audience.id, from: SENDER, subject: 'News', text: 'News {{unsubscribe_url}}',
  })
  expect(made.status).toBe(200)
  const sent = await world.call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: made.body.id }), {})
  expect(sent.status).toBe(200)
  await turns()
  return (await world.store.get('broadcasts', WORKSPACE, made.body.id))!
}

describe.each(Object.keys(STORES))('emails past the limit of a paid plan, on the %s store', (kind) => {
  test('go out, are counted one by one, and are on the invoice of the period', async () => {
    const world = await paying(kind)
    await world.used({ transactional: FULL - 1 })
    expect((await world.send(['a@example.com', 'b@example.com', 'c@example.com'])).status).toBe(200)
    expect((await world.send('d@example.com')).status).toBe(200)
    expect(world.mailer.state.emails).toHaveLength(2)
    expect((await world.workspace()).extra).toEqual({ emails: 3, cents: 0, limit: null })
    expect(await world.sends(9_997)).toBe(true)
    const { extra, plan, limits } = await world.workspace()
    expect(extra).toEqual({ emails: 10_000, cents: 600, limit: null })
    expect(plan).toMatchObject({ extraEmailCents: 60, stopsAtLimit: false, owes: false })
    expect(limits.find(({ id }: any) => id === 'transactional').used).toBe(FULL + 10_000)
    expect(world.told()).toBe(0)
    await world.later(2 * DASHBOARD_EXTRA_WINDOW_MS)
    expect(world.told()).toBe(10_000)
    expect(await world.waits()).toBe(0)
    await world.jump(world.ends())
    await world.later(HOUR)
    expect(world.amounts()).toEqual([pro.priceCents, pro.priceCents + 600])
  })

  test('before the limit nothing is counted as extra and nothing is told', async () => {
    const world = await paying(kind)
    await world.used({ transactional: FULL - 3 })
    await world.send(['a@example.com', 'b@example.com', 'c@example.com'])
    await world.later(HOUR)
    expect((await world.workspace()).extra).toEqual({ emails: 0, cents: 0, limit: null })
    expect(await world.reports()).toEqual([])
    expect(world.stripe.uses).toEqual([])
  })

  test('sent at once by many callers are counted exactly, and one report holds five minutes of them', async () => {
    const world = await paying(kind, 'pro', 'month', slowed)
    await world.used({ transactional: FULL - 7 })
    const batch = (turn: number) =>
      world.call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, {
        emails: Array.from({ length: 20 }, (_, index) => ({ from: SENDER, to: `b${turn}-${index}@example.com`, subject: 'One', text: 'One' })),
      })
    const answers = await Promise.all([
      ...Array.from({ length: 20 }, (_, index) => world.send(`p${index}@example.com`)),
      batch(1),
      batch(2),
    ])
    expect(answers.every(({ status }) => status === 200)).toBe(true)
    expect((await world.workspace()).extra.emails).toBe(60 - 7)
    const reports = await world.reports()
    expect(reports.reduce((sum, { count }) => sum + count, 0)).toBe(60 - 7)
    expect(reports).toHaveLength(1)
  })

  test('that the sending service refuses cost nothing', async () => {
    const world = await paying(kind)
    await world.used({ transactional: FULL - 1 })
    world.mailer.state.refuseSend = { status: 422, code: 'invalid_parameter', message: 'No.' }
    expect((await world.send(['a@example.com', 'b@example.com'])).status).toBe(422)
    world.mailer.state.refuseSend = null
    expect((await world.workspace()).extra.emails).toBe(0)
    await world.later(20 * MINUTE)
    expect(world.stripe.uses).toEqual([])
  })

  test('scheduled for later count when they go out, and never when they are cancelled or fail', async () => {
    const world = await paying(kind)
    await world.used({ transactional: FULL - 1 })
    const three = readersOf(3, 'a')
    const scheduledAt = iso(NOW + DAY)
    const [goes, called, fails] = await Promise.all([1, 2, 3].map(() => world.send(three, { scheduledAt })))
    expect([goes!.status, called!.status, fails!.status]).toEqual([200, 200, 200])
    expect((await world.row()).usage.transactional).toBe(FULL - 1)
    const cancelled = await world.call('POST', fillPath(API_PATHS.DASHBOARD_EMAIL_CANCEL, { id: called!.body.id }))
    expect(cancelled.status).toBe(200)
    await world.later(DAY)
    await world.goesOut(fails!.body.id, 'failed')
    expect((await world.row()).usage.transactional).toBe(FULL - 1)
    await world.goesOut(goes!.body.id)
    await world.goesOut(goes!.body.id)
    expect((await world.row()).usage.transactional).toBe(FULL + 2)
    expect((await world.workspace()).extra.emails).toBe(2)
    await world.later(20 * MINUTE)
    expect(world.stripe.uses.map(({ value }) => value)).toEqual([2])
  })

  test('are one fewer when an email scheduled on the free plan is cancelled, and no fewer once the plan is over', async () => {
    setSystemTime(NOW)
    const world = await stripeWorld(kind)
    await world.used({ transactional: 0 })
    await world.store.adjust('workspaces', WORKSPACE, WORKSPACE, { at: NOW, set: { 'plan.id': 'free' } })
    const scheduledAt = new Date(NOW + 10 * DAY).toISOString()
    const [first, second] = await Promise.all([1, 2].map(() => world.send('later@example.com', { scheduledAt })))
    expect((await world.row()).usage.transactional).toBe(2)
    const cancels = (id: string) => world.call('POST', fillPath(API_PATHS.DASHBOARD_EMAIL_CANCEL, { id }))
    const counted = async () => {
      const { rows } = await world.store.list('usage_reports', { workspaceId: WORKSPACE, limit: 10, offset: 0 })
      const { usage } = await world.row()
      return [usage.transactional, usage.extra, rows.reduce((sum, { count }) => sum + count, 0)]
    }
    const subscription = await world.buys('pro')
    await world.used({ transactional: FULL })
    expect(await world.sends(5)).toBe(true)
    expect(await counted()).toEqual([FULL + 5, 5, 5])
    expect((await cancels(first!.body.id)).status).toBe(200)
    expect(await counted()).toEqual([FULL + 4, 4, 4])
    world.stripe.gives(subscription.id, 'canceled')
    await world.deliver()
    expect((await world.plan()).id).toBe('free')
    expect((await cancels(second!.body.id)).status).toBe(200)
    expect(await counted()).toEqual([FULL + 3, 4, 4])
  })

  test('scheduled into another month are of the month they go out in', async () => {
    const world = await paying(kind)
    await world.jump(Date.UTC(2026, 10, 25))
    await world.used({ transactional: FULL })
    const at = Date.UTC(2026, 11, 5)
    const [goes, called] = await Promise.all([1, 2].map(() => world.schedules('a@example.com', at)))
    await world.jump(Date.UTC(2026, 11, 2))
    expect(await world.cancels(called!)).toBe(200)
    expect((await world.workspace()).extra.emails).toBe(0)
    await world.used({ transactional: FULL + 9_999 })
    await world.jump(at)
    await world.goesOut(goes!)
    expect((await world.workspace()).extra.emails).toBe(1)
    await world.later(20 * MINUTE)
    expect(world.told()).toBe(1)
  })

  test('scheduled for after the time that is paid for count at once, and are taken back whenever they do not go out', async () => {
    const world = await paying(kind)
    await world.jump(Date.UTC(2026, 10, 20))
    await world.used({ transactional: FULL })
    const at = Date.UTC(2026, 11, 15)
    const three = readersOf(3, 'a')
    const [goes, soon, later, fails] = await Promise.all([1, 2, 3, 4].map(() => world.schedules(three, at)))
    const counted = async () => {
      const { extra } = await world.workspace()
      return [(await world.row()).usage.transactional, extra.emails]
    }
    expect(await counted()).toEqual([FULL + 12, 12])
    expect(await world.cancels(soon!)).toBe(200)
    expect(await counted()).toEqual([FULL + 9, 9])
    await world.jump(Date.UTC(2026, 11, 2))
    expect(await counted()).toEqual([0, 0])
    expect(world.told()).toBe(9)
    expect(await world.cancels(later!)).toBe(200)
    await world.goesOut(fails!, 'failed')
    expect(await counted()).toEqual([0, 0])
    await world.later(20 * MINUTE)
    expect(world.told()).toBe(3)
    await world.jump(at)
    await world.goesOut(goes!)
    await world.later(20 * MINUTE)
    expect([world.told(), ...(await counted())]).toEqual([3, 0, 0])
  })

  test('that were scheduled on a smaller plan come off the bill when they are cancelled on a larger one', async () => {
    const world = await paying(kind, 'starter')
    await world.jump(Date.UTC(2026, 10, 20))
    await world.used({ transactional: starter.limits.transactional! })
    const at = world.ends() + 5 * DAY
    const ids = await Promise.all(['a', 'b', 'c'].map((name) => world.schedules(readersOf(50, name), at)))
    await world.later(20 * MINUTE)
    expect([world.told(), (await world.workspace()).extra.emails]).toEqual([150, 150])
    expect((await world.moves('max')).status).toBe(200)
    expect(await Promise.all(ids.slice(0, 2).map(world.cancels))).toEqual([200, 200])
    await world.later(20 * MINUTE)
    const { extra } = await world.workspace()
    expect([world.told(), extra.emails, (await world.row()).usage.transactional]).toEqual([50, 50, starter.limits.transactional! + 50])
  })

  test('of a smaller plan stay on the bill when an email that cost nothing on the larger one is cancelled', async () => {
    const world = await paying(kind, 'starter')
    await world.used({ transactional: starter.limits.transactional! })
    expect(await world.sends(2_000)).toBe(true)
    await world.later(20 * MINUTE)
    const extras = async () => {
      const { emails, cents } = (await world.workspace()).extra
      return [world.told(), emails, cents]
    }
    const before = await extras()
    expect(before.slice(0, 2)).toEqual([2_000, 2_000])
    expect((await world.moves('pro')).status).toBe(200)
    const at = (await world.row()).plan.paidUntil! - 2 * HOUR
    const ids = await Promise.all(['a', 'b', 'c'].map((name) => world.schedules(readersOf(50, name), at)))
    expect(await Promise.all(ids.map(world.cancels))).toEqual([200, 200, 200])
    await world.later(20 * MINUTE)
    expect(await extras()).toEqual(before)
    await world.used({ transactional: FULL - 20 })
    const id = await world.schedules(readersOf(50, 'd'), at)
    expect((await world.workspace()).extra.emails).toBe(2_030)
    expect(await world.cancels(id)).toBe(200)
    await world.later(20 * MINUTE)
    expect(await extras()).toEqual(before)
  })

  test('are not given back for emails that a larger plan had room for, so later ones are not free', async () => {
    const world = await paying(kind, 'max')
    await world.moves('starter')
    await world.jump(world.ends() - DAY / 2)
    const full = starter.limits.transactional!
    await world.used({ transactional: full })
    const ids = await Promise.all(['a', 'b'].map((name) => world.schedules(readersOf(50, name), world.ends() + 5 * DAY)))
    expect((await world.workspace()).extra.emails).toBe(0)
    await world.jump(world.ends())
    await world.later(HOUR)
    expect((await world.plan()).id).toBe('starter')
    expect((await world.send(readersOf(10, 'c'))).status).toBe(200)
    expect((await world.workspace()).extra.emails).toBe(10)
    expect(await Promise.all(ids.map(world.cancels))).toEqual([200, 200])
    await world.later(20 * MINUTE)
    expect((await world.workspace()).extra.emails).toBe(10)
    expect(world.told()).toBe(10)
    expect((await world.send(readersOf(10, 'd'))).status).toBe(200)
    await world.later(20 * MINUTE)
    expect(world.told()).toBe(20)
  })

  test('of a broadcast stay on the bill when a scheduled email is cancelled', async () => {
    const world = await paying(kind)
    await world.jump(Date.UTC(2026, 10, 20))
    const id = await world.schedules(readersOf(10, 'a'), world.ends() + 5 * DAY)
    await world.store.adjust('workspaces', WORKSPACE, WORKSPACE, {
      at: Date.now(),
      set: { 'usage.transactional': 10, 'usage.marketing': pro.limits.marketing! + 40, 'usage.extra': 40, 'usage.extraCost': 40 * 60 },
    })
    expect(await world.cancels(id)).toBe(200)
    const { usage } = await world.row()
    expect([usage.transactional, usage.extra, usage.extraCost]).toEqual([0, 40, 2_400])
    expect(await world.reports()).toEqual([])
  })

  test('of a broadcast stay on the bill when scheduled emails that cost nothing are cancelled on a larger plan', async () => {
    const world = await paying(kind)
    await world.jump(Date.UTC(2026, 10, 20))
    await world.used({ transactional: 0, marketing: pro.limits.marketing! })
    const ids = await Promise.all(
      ['a', 'b', 'c', 'd'].map((name) => world.schedules(readersOf(50, name), world.ends() + 5 * DAY)),
    )
    await world.broadcasts(10_000)
    expect(await world.charged()).toEqual([10_000, 10_000, 600])
    expect((await world.moves('max')).status).toBe(200)
    expect(await Promise.all(ids.map(world.cancels))).toEqual([200, 200, 200, 200])
    expect(await world.charged()).toEqual([10_000, 10_000, 600])
    expect((await world.row()).usage).toMatchObject({ transactional: 0, marketing: pro.limits.marketing! + 10_000 })
  })

  test('sent on a smaller plan come off the bill when an email that a larger one had room for is cancelled', async () => {
    const world = await paying(kind, 'max')
    await world.moves('starter')
    await world.jump(Date.UTC(2026, 11, 2))
    await world.broadcasts(starter.limits.marketing! * 5)
    await world.sends(starter.limits.transactional! - 50)
    const id = await world.schedules(readersOf(50, 'a'), world.ends() + 5 * DAY)
    await world.jump(world.ends())
    await world.later(HOUR)
    expect((await world.plan()).id).toBe('starter')
    await world.sends(50)
    expect((await world.charged()).slice(0, 2)).toEqual([50, 50])
    expect(await world.cancels(id)).toBe(200)
    expect(await world.charged()).toEqual([0, 0, 0])
  })

  test('are given back once when one email is cancelled in its month and the other in a later one', async () => {
    const world = await paying(kind, 'starter')
    await world.jump(Date.UTC(2026, 10, 20))
    await world.used({ transactional: starter.limits.transactional! - 50 })
    const at = world.ends() + 5 * DAY
    const first = await world.schedules(readersOf(50, 'a'), at)
    const second = await world.schedules(readersOf(50, 'b'), at)
    expect((await world.charged()).slice(0, 2)).toEqual([50, 50])
    expect(await world.cancels(first)).toBe(200)
    expect((await world.charged()).slice(0, 2)).toEqual([0, 0])
    await world.jump(Date.UTC(2026, 11, 2))
    expect(await world.cancels(second)).toBe(200)
    expect((await world.charged()).slice(0, 2)).toEqual([0, 0])
    await world.used({ transactional: starter.limits.transactional! })
    await world.sends(50)
    expect((await world.charged()).slice(0, 2)).toEqual([50, 50])
  })

  test('come off the bill of a month that is over as they would have in it', async () => {
    const world = await paying(kind, 'starter', 'month', undefined, Date.UTC(2027, 0, 20, 10))
    await world.jump(Date.UTC(2027, 0, 31, 10))
    await world.used({ transactional: starter.limits.transactional! - 20 })
    const at = Date.UTC(2027, 2, 2, 9)
    const first = await world.schedules(readersOf(50, 'a'), at)
    const second = await world.schedules(readersOf(50, 'b'), at)
    expect((await world.charged()).slice(0, 2)).toEqual([80, 80])
    await world.jump(Date.UTC(2027, 1, 10))
    await world.used({ transactional: starter.limits.transactional! })
    await world.sends(7)
    await world.jump(Date.UTC(2027, 2, 1, 12))
    const before = world.told()
    expect(await world.cancels(first)).toBe(200)
    expect(await world.charged()).toEqual([before - 50, 0, 0])
    expect(await world.cancels(second)).toBe(200)
    expect(await world.charged()).toEqual([before - 80, 0, 0])
  })

  test('come off the bill however often an email was moved, and however late it is cancelled', async () => {
    const world = await paying(kind, 'starter', 'month', undefined, Date.UTC(2027, 0, 20, 10))
    await world.jump(Date.UTC(2027, 0, 25, 10))
    await world.used({ transactional: starter.limits.transactional! })
    const id = await world.schedules(readersOf(50, 'a'), Date.UTC(2027, 1, 22, 10))
    expect((await world.charged()).slice(0, 2)).toEqual([50, 50])
    for (const month of [1, 2, 3, 4, 5]) {
      await world.jump(Date.UTC(2027, month, 19, 10))
      expect(await world.movesTo(id, Date.UTC(2027, month + 1, 18, 10))).toBe(200)
    }
    await world.jump(Date.UTC(2027, 6, 1, 10))
    expect(world.told()).toBe(50)
    expect(await world.cancels(id)).toBe(200)
    expect(await world.charged()).toEqual([0, 0, 0])
  })

  test('count once when several requests move an email at the same moment', async () => {
    const world = await paying(kind, 'pro', 'month', slowed)
    await world.used({ transactional: FULL })
    const at = NOW + 5 * DAY
    const id = await world.schedules(readersOf(50, 'a'), at)
    await world.store.adjust('workspaces', WORKSPACE, WORKSPACE, { at: NOW, set: { 'plan.owes': true } })
    await world.used({ transactional: 0 })
    const answers = await Promise.all([at, at, at, at + HOUR].map((time) => world.movesTo(id, time)))
    expect(answers).toContain(200)
    expect((await world.row()).usage.transactional).toBe(50)
  })

  test.each(['get workspaces', 'amend workspaces', 'amend usage_reports', 'insert usage_reports', 'get held_emails'])(
    'come off the bill with one answer, although the database fails once, at %s',
    async (at) => {
      const state = { at: null as string | null }
      const world = await paying(kind, 'starter', 'month', failingOnce(state))
      await world.jump(Date.UTC(2026, 10, 20))
      await world.used({ transactional: starter.limits.transactional! })
      const id = await world.schedules(readersOf(50, 'a'), world.ends() + 5 * DAY)
      expect((await world.charged()).slice(0, 2)).toEqual([50, 50])
      toldTo(spyOn(console, 'error'), 'afterwards_failed')
      state.at = at
      expect(await world.cancels(id)).toBe(200)
      state.at = null
      expect((await world.charged()).slice(0, 2)).toEqual([0, 0])
    },
  )

  test('are none when emails taken on the free plan are refused after a plan was bought and its number was used', async () => {
    setSystemTime(NOW)
    const world = await stripeWorld(kind)
    await world.used({ transactional: 0 })
    await world.store.adjust('workspaces', WORKSPACE, WORKSPACE, { at: NOW, set: { 'plan.id': 'free' } })
    const taking = await takeEmails(world.store, world.ports(), WORKSPACE, 'transactional', 100)
    await world.buys('starter')
    expect(await world.sends(starter.limits.transactional!)).toBe(true)
    expect((await world.workspace()).extra.emails).toBe(100)
    await settleEmails(world.store, world.ports(), taking!, 0)
    expect((await world.workspace()).extra).toEqual({ emails: 0, cents: 0, limit: null })
    await world.jump(NOW + 20 * MINUTE)
    expect(world.stripe.uses.reduce((sum, { value }) => sum + value, 0)).toBe(0)
  })

  test('are given back when an email is cancelled between the count of others and their sending', async () => {
    const world = await paying(kind)
    await world.jump(Date.UTC(2026, 10, 20))
    await world.used({ transactional: FULL - 100 })
    const id = await world.schedules(readersOf(50, 'a'), world.ends() + 5 * DAY)
    const taking = await takeEmails(world.store, world.ports(), WORKSPACE, 'transactional', 100)
    expect(await world.cancels(id)).toBe(200)
    await settleEmails(world.store, world.ports(), taking!, 100)
    expect((await world.row()).usage.transactional).toBe(FULL)
    expect(await world.charged()).toEqual([0, 0, 0])
  })

  test('are of the month they were counted in when that month ends before they are settled', async () => {
    const world = await paying(kind)
    await world.jump(Date.UTC(2026, 11, 1) - MINUTE)
    await world.used({ transactional: FULL - 40 })
    const taking = await takeEmails(world.store, world.ports(), WORKSPACE, 'transactional', 100)
    setSystemTime(Date.UTC(2026, 11, 1) + MINUTE)
    expect((await world.workspace()).extra.emails).toBe(0)
    await settleEmails(world.store, world.ports(), taking!, 70)
    expect((await world.row()).usage).toMatchObject({ transactional: 0, extra: 0, extraCost: 0 })
    expect(await world.charged()).toEqual([30, 0, 0])
  })

  test('are given back once by cancels that arrive together, and never more of them than there were', async () => {
    const world = await paying(kind, 'pro', 'month', slowed)
    await world.jump(Date.UTC(2026, 10, 20))
    await world.used({ transactional: FULL - 25 })
    const at = world.ends() + 5 * DAY
    const ids: string[] = []
    for (const name of ['a', 'b', 'c', 'd']) ids.push(await world.schedules(readersOf(20, name), at))
    expect((await world.workspace()).extra.emails).toBe(55)
    expect(await Promise.all(ids.map(world.cancels))).toEqual([200, 200, 200, 200])
    expect((await world.workspace()).extra).toEqual({ emails: 0, cents: 0, limit: null })
    expect((await world.row()).usage.transactional).toBe(FULL - 25)
    await world.later(20 * MINUTE)
    expect(world.told()).toBe(0)
  })

  test('scheduled for the last day that is paid for count at once too, and those before it when they go out', async () => {
    const world = await paying(kind)
    await world.jump(Date.UTC(2026, 10, 20))
    await world.used({ transactional: FULL })
    await world.schedules('a@example.com', world.ends() - DAY)
    expect((await world.workspace()).extra.emails).toBe(0)
    await world.schedules('a@example.com', world.ends() - DAY + MINUTE)
    expect((await world.workspace()).extra.emails).toBe(1)
  })

  test('scheduled for after the end of a plan that was cancelled are on its last invoice', async () => {
    const world = await paying(kind, 'starter')
    await world.moves('free')
    await world.jump(Date.UTC(2026, 10, 20))
    await world.used({ transactional: starter.limits.transactional! })
    const ids: string[] = []
    for (let turn = 0; turn < 20; turn += 1) {
      ids.push(await world.schedules(readersOf(50, `r${turn}-`), Date.UTC(2026, 11, 15)))
    }
    expect((await world.workspace()).extra.emails).toBe(1_000)
    await world.jump(world.ends())
    await world.later(HOUR)
    expect((await world.plan()).id).toBe('free')
    expect(world.amounts()).toEqual([starter.priceCents, dashboardExtraCents(starter.extraEmailCents, 1_000)])
    const before = (await world.row()).usage.transactional
    await world.jump(Date.UTC(2026, 11, 15))
    for (const id of ids) await world.goesOut(id)
    expect((await world.row()).usage.transactional).toBe(before)
  })

  test('moved to a time that is not paid for yet count then, and only once', async () => {
    const world = await paying(kind)
    await world.jump(Date.UTC(2026, 10, 20))
    await world.used({ transactional: FULL })
    const id = await world.schedules('a@example.com', Date.UTC(2026, 10, 25))
    const moves = async (at: number) =>
      (await world.call('PATCH', fillPath(API_PATHS.DASHBOARD_EMAIL, { id }), { scheduledAt: iso(at) })).status
    const counted = async () => (await world.row()).usage.transactional! - FULL
    expect(await moves(Date.UTC(2026, 10, 26))).toBe(200)
    expect(await counted()).toBe(0)
    world.mailer.state.down = true
    expect(await moves(Date.UTC(2026, 11, 15))).toBe(503)
    world.mailer.state.down = false
    expect(await counted()).toBe(0)
    expect(await moves(Date.UTC(2026, 11, 15))).toBe(200)
    expect(await counted()).toBe(1)
    expect(await moves(Date.UTC(2026, 11, 16))).toBe(200)
    expect(await moves(Date.UTC(2026, 10, 27))).toBe(200)
    await world.goesOut(id)
    expect([await counted(), (await world.workspace()).extra.emails]).toEqual([1, 1])
  })

  test('scheduled to several addresses of which one is blocked still wait, can be cancelled, and count when they go out', async () => {
    const world = await paying(kind)
    await world.used({ transactional: FULL })
    const [goes, called] = await Promise.all([1, 2].map(() => world.schedules(readersOf(50, 'a'), NOW + DAY)))
    for (const id of [goes!, called!]) {
      await world.happens(id, 'email.suppressed', 'failed')
      const { status, events } = (await world.store.get('emails', WORKSPACE, id))!
      expect([status, events.at(-1)!.type]).toEqual(['scheduled', 'failed'])
    }
    expect(await world.cancels(called!)).toBe(200)
    await world.later(DAY)
    await world.goesOut(goes!)
    expect((await world.store.get('emails', WORKSPACE, goes!))!.status).toBe('sent')
    expect((await world.workspace()).extra.emails).toBe(50)
    await world.later(20 * MINUTE)
    expect(world.told()).toBe(50)
  })

  test('that go to nobody, because every address is blocked, cost nothing', async () => {
    const world = await paying(kind)
    const metrics = async () => (await world.call('GET', API_PATHS.DASHBOARD_METRICS)).body.totals.sent
    world.mailer.state.blockedRecipients = ['gone@example.com', 'left@example.com']
    await world.used({ transactional: FULL, marketing: pro.limits.marketing! })
    const before = await metrics()
    const alone = await world.send(['gone@example.com', 'left@example.com'])
    expect([alone.status, alone.body.status]).toEqual([200, 'failed'])
    const batch = await world.call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, {
      emails: ['ada@example.com', 'gone@example.com'].map((to) => ({ from: SENDER, to, subject: 'One', text: 'One' })),
    })
    expect(batch.body.data.map(({ status }: any) => status)).toEqual(['queued', 'failed'])
    const topic = (await world.call('POST', API_PATHS.DASHBOARD_TOPICS, { name: 'Product' })).body
    const held = await world.send('gone@example.com', { topicId: topic.id, scheduledAt: iso(NOW + HOUR) })
    expect(held.body.status).toBe('scheduled')
    await world.later(HOUR + MINUTE)
    await handOverHeldEmails(world.store, world.ports())
    expect((await world.store.get('emails', WORKSPACE, held.body.id))!.status).toBe('failed')
    const broadcast = await broadcastsTo(world, ['ada', 'gone', 'grace'], async () => {
      for (let turn = 0; turn < 4; turn += 1) await advanceDueBroadcasts(world.store, world.ports())
    })
    expect(broadcast).toMatchObject({ status: 'sent', recipients: 2, failed: 1 })
    expect((await world.row()).usage).toMatchObject({ transactional: FULL + 1, marketing: pro.limits.marketing! + 2 })
    expect((await world.workspace()).extra.emails).toBe(3)
    expect(await metrics()).toBe(before + 3)
    await world.later(20 * MINUTE)
    expect(world.told()).toBe(3)
  })

  test.each([
    ['for a moment', 2, { recipients: 3, failed: 0 }],
    ['at all', 40, { recipients: 0, failed: 3 }],
  ])('of a broadcast the database cannot keep %s count once', async (_name, hours, numbers) => {
    const state = { down: true }
    const world = await paying(kind, 'pro', 'month', keepingNoEmails(state))
    await world.used({ marketing: pro.limits.marketing! })
    const broadcast = await broadcastsTo(world, ['ada', 'grace', 'alan'], async () => {
      for (let hour = 0; hour <= hours; hour += 1) {
        await world.later(HOUR)
        if (hours < 24) state.down = hour === 0
        await advanceDueBroadcasts(world.line, world.ports())
      }
    })
    expect(broadcast).toMatchObject({ status: 'sent', ...numbers })
    expect((await world.row()).usage.marketing).toBe(pro.limits.marketing! + 3)
    expect((await world.workspace()).extra.emails).toBe(3)
  })

  test('of a batch that only went out in part are the ones past the limit that were sent', async () => {
    const world = await paying(kind)
    await world.used({ transactional: FULL - 100 })
    await world.sends(1_000, 400)
    expect((await world.workspace()).extra.emails).toBe(300)
    expect(await world.waits()).toBe(300)
    await world.sends(1_000, 0)
    expect((await world.workspace()).extra.emails).toBe(300)
    expect((await world.row()).usage.transactional).toBe(FULL + 300)
  })

  test('start at nothing when the month turns, and the invoice still has the ones of before', async () => {
    const world = await paying(kind)
    await world.used({ transactional: FULL })
    await world.sends(5_000)
    await world.jump(Date.UTC(2026, 11, 1, 0, 0, 1))
    expect((await world.workspace()).extra).toEqual({ emails: 0, cents: 0, limit: null })
    await world.sends(5_000)
    expect((await world.workspace()).extra.emails).toBe(0)
    await world.jump(world.ends())
    await world.later(HOUR)
    expect(world.amounts()).toEqual([pro.priceCents, pro.priceCents + 300])
  })

  test('sent in the last minutes of a period come with the next invoice', async () => {
    const world = await paying(kind)
    await world.jump(world.ends() - MINUTE)
    await world.used({ transactional: FULL })
    await world.sends(2_000)
    await world.jump(world.ends())
    expect(world.told()).toBe(0)
    await world.later(20 * MINUTE)
    expect(world.told()).toBe(2_000)
    await world.later(40 * MINUTE)
    expect(world.amounts()).toEqual([pro.priceCents, pro.priceCents])
    await world.jump(world.ends())
    await world.later(HOUR)
    expect(world.amounts()).toEqual([pro.priceCents, pro.priceCents, pro.priceCents + 120])
  })

  test('sent in the last minutes before a smaller plan cost what the larger one takes, on its last invoice', async () => {
    const world = await paying(kind, 'max')
    await world.moves('starter')
    await world.jump(world.ends() - MINUTE)
    await world.used({ transactional: max.limits.transactional! })
    await world.sends(10_000)
    await world.jump(world.ends())
    await world.later(20 * MINUTE)
    await world.later(40 * MINUTE)
    expect(world.amounts()).toEqual([max.priceCents, starter.priceCents + 400])
  })

  test('told hours after the end of a period, because the service was down, are on the next invoice', async () => {
    const world = await paying(kind)
    await world.jump(world.ends() - 30 * MINUTE)
    await world.used({ transactional: FULL })
    await world.sends(5_000)
    world.metersDown()
    await world.jump(world.ends())
    for (let hour = 0; hour < 6; hour += 1) await world.later(HOUR)
    expect(world.told()).toBe(0)
    world.metersBack()
    await world.later(HOUR)
    expect([world.told(), await world.waits()]).toEqual([5_000, 0])
    await world.jump(world.ends())
    await world.later(HOUR)
    expect(world.amounts()).toEqual([pro.priceCents, pro.priceCents, pro.priceCents + 300])
  })

  test('sent before a larger plan cost what they cost then, and the larger plan starts with its own number', async () => {
    const world = await paying(kind)
    await world.used({ transactional: FULL })
    await world.sends(20_000)
    await world.later(20 * MINUTE)
    setSystemTime(Date.now() + MINUTE)
    const shown = (await world.preview('max')).body
    const moved = await world.moves('max', 'month', shown.dueCents)
    expect(moved.body.dueCents).toBe(shown.dueCents)
    expect(shown.dueCents).toBeGreaterThan(max.priceCents - pro.priceCents - 100 + dashboardExtraCents(60, 20_000))
    await world.sends(1_000)
    expect((await world.workspace()).extra).toEqual({ emails: 20_000, cents: 1_200, limit: null })
    await world.used({ transactional: max.limits.transactional! })
    await world.sends(10_000)
    expect((await world.workspace()).extra).toEqual({ emails: 30_000, cents: 1_600, limit: null })
    await world.later(20 * MINUTE)
    await world.jump(world.ends())
    await world.later(HOUR)
    expect(world.amounts()).toEqual([pro.priceCents, shown.dueCents, max.priceCents + 400])
  })

  test('sent in the last minutes before a larger plan come with the next invoice, at the price of the larger one', async () => {
    const world = await paying(kind)
    const soon = () => setSystemTime(Date.now() + 5_000)
    await world.used({ transactional: FULL })
    const bare = (await world.preview('max')).body.dueCents
    await world.sends(50_000)
    soon()
    const shown = (await world.preview('max')).body
    expect(shown.dueCents).toBe(bare)
    soon()
    await world.sends(10_000)
    soon()
    const moved = await world.moves('max', 'month', shown.dueCents)
    expect(moved.body.dueCents).toBe(shown.dueCents)
    expect([world.told(), await world.waits()]).toEqual([0, 60_000])
    await world.later(20 * MINUTE)
    expect([world.told(), await world.waits()]).toEqual([60_000, 0])
    await world.jump(world.ends())
    await world.later(HOUR)
    expect(world.amounts()).toEqual([pro.priceCents, shown.dueCents, max.priceCents + 2_400])
  })

  test('that Stripe was told of since the price was shown are not charged without a word', async () => {
    const world = await paying(kind)
    await world.used({ transactional: FULL })
    const shown = (await world.preview('max')).body
    await world.sends(50_000)
    await world.later(20 * MINUTE)
    setSystemTime(Date.now() + MINUTE)
    expect(world.told()).toBe(50_000)
    const answer = await world.moves('max', 'month', shown.dueCents)
    expect([answer.status, answer.body.error.code]).toEqual([409, 'amount_changed'])
    expect([(await world.plan()).id, world.amounts()]).toEqual(['pro', [pro.priceCents]])
    const anew = (await world.preview('max')).body
    expect(anew.dueCents).toBeGreaterThanOrEqual(shown.dueCents + dashboardExtraCents(60, 50_000))
    expect((await world.moves('max', 'month', anew.dueCents)).body.dueCents).toBe(anew.dueCents)
    expect(world.amounts()).toEqual([pro.priceCents, anew.dueCents])
  })

  test.each([
    ['in the dashboard', (world: Paying) => world.moves('free')],
    ['at Stripe', async (world: Paying) => world.stripe.cancels(world.stripe.subscriptions[0]!.id)],
  ])('sent in the last minutes of a plan are on its last invoice, when it was cancelled after them %s', async (_name, cancels) => {
    const world = await paying(kind)
    const ends = world.ends()
    await world.jump(ends - 4 * MINUTE)
    await world.used({ transactional: FULL })
    await world.sends(10_000)
    setSystemTime(Date.now() + MINUTE)
    await cancels(world)
    await world.jump(ends)
    await world.later(20 * MINUTE)
    expect([(await world.plan()).id, world.told(), await world.waits()]).toEqual(['free', 10_000, 0])
    await world.later(HOUR)
    expect(world.amounts()).toEqual([pro.priceCents, dashboardExtraCents(60, 10_000)])
  })

  test('are one report however often somebody looks at the price of another plan', async () => {
    const world = await paying(kind)
    await world.used({ transactional: FULL })
    for (let turn = 0; turn < 10; turn += 1) {
      await world.sends(1)
      expect((await world.preview('max')).status).toBe(200)
    }
    expect(await world.reports()).toHaveLength(1)
    expect([world.told(), await world.waits()]).toEqual([0, 10])
  })

  test('are not sent on a plan with no price for them', async () => {
    await whileItStops('starter', async () => {
      const world = await paying(kind, 'starter')
      await world.used({ transactional: starter.limits.transactional! - 1 })
      expect((await world.send('a@example.com')).status).toBe(200)
      const refused = await world.send('b@example.com')
      expect([refused.status, refused.body.error.code]).toEqual([403, 'email_limit'])
      expect(await world.reports()).toEqual([])
    })
  })

  test('of a broadcast larger than what is left go out, and are counted', async () => {
    const world = await paying(kind)
    await world.used({ marketing: pro.limits.marketing! - 1 })
    await broadcastsTo(world, ['ada', 'grace', 'alan'], async () => {
      for (let turn = 0; turn < 4; turn += 1) await advanceDueBroadcasts(world.store, world.ports())
    })
    expect((await world.row()).usage.marketing).toBe(pro.limits.marketing! + 2)
    expect((await world.workspace()).extra.emails).toBe(2)
  })
})

describe.each(Object.keys(STORES))('telling the payment service about them, on the %s store', (kind) => {
  test('a service that is down is told later, once, about all of them', async () => {
    const world = await paying(kind)
    await world.used({ transactional: FULL })
    await world.sends(700)
    world.stripe.down = true
    for (let turn = 0; turn < 5; turn += 1) {
      setSystemTime(Date.now() + 10 * MINUTE)
      expect(await reportExtraEmails(world.store, world.ports())).toBe(0)
    }
    await world.sends(300)
    world.stripe.down = false
    await world.later(6 * HOUR)
    await world.later(6 * HOUR)
    expect(world.told()).toBe(1_000)
    expect(await world.waits()).toBe(0)
    expect(await reportExtraEmails(world.store, world.ports())).toBe(0)
  })

  test('an answer that was lost does not make it count them twice', async () => {
    const world = await paying(kind)
    await world.used({ transactional: FULL })
    await world.sends(700)
    setSystemTime(Date.now() + 10 * MINUTE)
    for (let turn = 0; turn < 3; turn += 1) world.stripe.drops.push('POST /v1/billing/meter_events')
    expect(await reportExtraEmails(world.store, world.ports())).toBe(0)
    expect(await world.waits()).toBe(700)
    await world.later(2 * MINUTE)
    expect(await world.waits()).toBe(0)
    expect(world.told()).toBe(700)
  })

  test('a failure the service saved is not asked for again, and what it took by then counts once', async () => {
    const world = await paying(kind)
    await world.used({ transactional: FULL })
    await world.sends(700)
    setSystemTime(Date.now() + 10 * MINUTE)
    world.stripe.breaks.push('POST /v1/billing/meter_events')
    expect(await reportExtraEmails(world.store, world.ports())).toBe(0)
    expect(await world.waits()).toBe(700)
    await world.later(2 * MINUTE)
    expect(await world.waits()).toBe(0)
    expect(world.told()).toBe(700)
    const keys = world.stripe.calls.filter(({ path }) => path === '/v1/billing/meter_events').map(({ once }) => once)
    expect(new Set(keys).size).toBe(2)
  })

  test('a move while the service is down changes nothing, and they are told once it is back', async () => {
    const world = await paying(kind)
    await world.used({ transactional: FULL })
    await world.sends(700)
    await world.later(6 * MINUTE)
    await world.sends(300)
    world.stripe.down = true
    expect((await world.preview('max')).status).toBe(503)
    expect((await world.moves('max')).status).toBe(503)
    expect(await world.waits()).toBe(1_000)
    world.stripe.down = false
    await world.later(20 * MINUTE)
    expect([world.told(), await world.waits()]).toEqual([1_000, 0])
  })

  test('the schedule and a move at the same moment tell it once', async () => {
    const world = await paying(kind)
    await world.used({ transactional: FULL })
    await world.sends(700)
    setSystemTime(Date.now() + 10 * MINUTE)
    await Promise.all([
      reportExtraEmails(world.store, world.ports()),
      world.preview('max'),
      world.preview('max', 'year'),
    ])
    expect([world.told(), await world.waits()]).toEqual([700, 0])
    expect(world.stripe.uses).toHaveLength(1)
  })

  test('two schedules at once tell it once', async () => {
    const world = await paying(kind)
    await world.used({ transactional: FULL })
    await world.sends(700)
    setSystemTime(Date.now() + 10 * MINUTE)
    const told = await Promise.all([1, 2, 3].map(() => reportExtraEmails(world.store, world.ports())))
    expect(told.reduce((sum, count) => sum + count, 0)).toBe(1)
    expect(world.stripe.calls.filter(({ path }) => path === '/v1/billing/meter_events')).toHaveLength(1)
  })

  test('emails sent while a report is on its way are in the next one', async () => {
    const world = await paying(kind)
    await world.used({ transactional: FULL })
    await world.sends(100)
    setSystemTime(Date.now() + 10 * MINUTE)
    const reading = reportExtraEmails(world.store, world.ports())
    await world.sends(50)
    await reading
    await world.sends(25)
    await world.later(20 * MINUTE)
    expect(world.told()).toBe(175)
  })

  test('a service that stays down is asked less and less often, and soon again for two days', async () => {
    const world = await paying(kind)
    await world.used({ transactional: FULL })
    await world.sends(700)
    world.stripe.down = true
    setSystemTime(Date.now() + 10 * MINUTE)
    const pause = async () => {
      await reportExtraEmails(world.store, world.ports())
      const [{ dueAt } = { dueAt: null }] = await world.reports()
      const minutes = (dueAt! - Date.now()) / MINUTE
      setSystemTime(dueAt!)
      return minutes
    }
    const pauses: number[] = []
    for (let turn = 0; turn < 7; turn += 1) pauses.push(await pause())
    expect(pauses).toEqual([1, 2, 4, 8, 16, 30, 30])
    const [report] = await world.reports()
    await world.store.adjust('usage_reports', WORKSPACE, report!.id, { at: Date.now(), set: { tries: DASHBOARD_EXTRA_RETRIES_SOON } })
    expect(await pause()).toBe(360)
  })

  test('after more than a month it gives up, says so in the log and marks the report as lost', async () => {
    const world = await paying(kind)
    await world.used({ transactional: FULL })
    await world.sends(700)
    const lost = toldTo(spyOn(console, 'error'), 'extra_emails_lost')
    world.stripe.down = true
    setSystemTime(Date.now() + 10 * MINUTE)
    await reportExtraEmails(world.store, world.ports())
    expect(lost()).toEqual([])
    setSystemTime(NOW + DASHBOARD_EXTRA_GIVEN_UP_MS + HOUR)
    await reportExtraEmails(world.store, world.ports())
    const [report] = await world.reports()
    expect(report).toMatchObject({ count: 700, dueAt: null, lost: true, tries: 2 })
    expect(lost()).toEqual([{ workspaceId: WORKSPACE, id: report!.id, count: 700 }])
  })

  test('a report that is late and still not taken is not told to the log as one that arrived', async () => {
    const world = await paying(kind)
    await world.used({ transactional: FULL })
    await world.sends(700)
    const late = toldTo(spyOn(console, 'warn'), 'extra_emails_told_late')
    world.metersDown()
    setSystemTime(NOW + DAY + HOUR)
    expect(await reportExtraEmails(world.store, world.ports())).toBe(0)
    expect(late()).toEqual([])
    expect((await world.reports())[0]!.dueAt).toBeGreaterThan(Date.now())
  })

  test('a report that arrives after more than a month is late and not lost', async () => {
    const world = await paying(kind)
    await world.used({ transactional: FULL })
    await world.sends(700)
    const late = toldTo(spyOn(console, 'warn'), 'extra_emails_told_late')
    const lost = toldTo(spyOn(console, 'error'), 'extra_emails_lost')
    setSystemTime(NOW + DASHBOARD_EXTRA_GIVEN_UP_MS + HOUR)
    expect(await reportExtraEmails(world.store, world.ports())).toBe(1)
    const [report] = await world.reports()
    expect([report!.dueAt, Boolean(report!.lost), lost(), late().length]).toEqual([null, false, [], 1])
  })

  test('a report that came to nothing is neither sent nor told to the log', async () => {
    const world = await paying(kind)
    await world.store.insert('usage_reports', reportOf('use_none', { count: 0, createdAt: NOW - 2 * DAY }))
    const late = toldTo(spyOn(console, 'warn'), 'extra_emails_told_late')
    world.stripe.calls.length = 0
    expect(await reportExtraEmails(world.store, world.ports())).toBe(1)
    expect([world.stripe.calls, late()]).toEqual([[], []])
    expect((await world.reports())[0]!.dueAt).toBeNull()
  })

  test('emails counted by a clock that is behind get a report of their own once that of their time was sent', async () => {
    const world = await paying(kind)
    await world.used({ transactional: FULL })
    const at = Date.now()
    await world.sends(700)
    await world.later(2 * DASHBOARD_EXTRA_WINDOW_MS)
    expect(world.told()).toBe(700)
    setSystemTime(at)
    await world.sends(50)
    expect((await world.reports()).map(({ count }) => count).toSorted()).toEqual([50, 700])
    await world.later(2 * DASHBOARD_EXTRA_WINDOW_MS)
    expect(world.told()).toBe(750)
    expect((await world.workspace()).extra.emails).toBe(750)
  })

  test('emails that were given back later are taken off what was told before', async () => {
    const world = await paying(kind)
    await world.used({ transactional: FULL - 100 })
    const { store } = world
    const taking = (await takeEmails(store, world.ports(), WORKSPACE, 'transactional', 100))!
    await world.sends(60)
    await world.later(2 * DASHBOARD_EXTRA_WINDOW_MS)
    expect(world.told()).toBe(60)
    await settleEmails(store, world.ports(), taking, 0)
    expect((await world.workspace()).extra).toEqual({ emails: 0, cents: 0, limit: null })
    await world.later(2 * DASHBOARD_EXTRA_WINDOW_MS)
    expect(world.stripe.uses.map(({ value }) => value)).toEqual([60, -60])
    await world.jump(world.ends())
    await world.later(HOUR)
    expect(world.amounts()).toEqual([pro.priceCents, pro.priceCents])
  })

  test.each<[string, number, number]>([
    ['within a day is in time', DAY - HOUR, 0],
    ['after a day is told to the log', DAY + HOUR, 1],
  ])('a report that arrives %s', async (_name, after, times) => {
    const world = await paying(kind)
    await world.used({ transactional: FULL })
    await world.sends(700)
    const late = toldTo(spyOn(console, 'warn'), 'extra_emails_told_late')
    setSystemTime(NOW + after)
    expect(await reportExtraEmails(world.store, world.ports())).toBe(1)
    const [report] = await world.reports()
    expect(late()).toEqual(Array(times).fill({ workspaceId: WORKSPACE, id: report!.id, count: 700, tries: 0 }))
  })

  test.each<[string, number, number]>([
    ['within the hour after the end of the plan is in time', HOUR - MINUTE, 0],
    ['after that hour is told to the log', HOUR + MINUTE, 1],
  ])('a last report that arrives %s', async (_name, after, times) => {
    const world = await paying(kind)
    await world.used({ transactional: FULL })
    await world.moves('free')
    const ends = world.ends()
    setSystemTime(ends - MINUTE)
    await world.sends(FULL + 50)
    const late = toldTo(spyOn(console, 'warn'), 'extra_emails_told_late')
    setSystemTime(ends + after)
    await reportExtraEmails(world.store, world.ports())
    expect(late()).toHaveLength(times)
    expect(world.told()).toBeGreaterThan(0)
  })

  test.each<[string, DashboardPlanId, number]>([
    ['a plan that is over', 'free', 6_000],
    ['a smaller plan', 'starter', 2_000 + 6_000],
  ])('the last minutes before %s are on its last invoice, whatever second it was bought in', async (_name, next, last) => {
    const world = await paying(kind, 'pro', 'month', undefined, NOW + 37_000)
    await world.moves(next)
    const ends = world.ends()
    expect(ends % MINUTE).not.toBe(0)
    await world.jump(ends - 3 * MINUTE)
    await world.used({ transactional: FULL })
    await world.sends(100_000)
    await world.jump(ends)
    await world.jump(ends + 20 * MINUTE)
    await world.jump(ends + HOUR)
    await world.jump(ends + 2 * HOUR)
    expect(world.amounts()).toEqual([pro.priceCents, last])
  })

  test('nothing is taken in hand while no payment service is connected', async () => {
    const world = await paying(kind)
    await world.used({ transactional: FULL })
    await world.sends(700)
    setSystemTime(Date.now() + 10 * MINUTE)
    const before = await world.reports()
    expect(await reportExtraEmails(world.store, { ...world.ports(), billing: null })).toBe(0)
    expect(await world.reports()).toEqual(before)
    expect(await reportExtraEmails(world.store, world.ports())).toBe(1)
  })

  test('what a turn has no time for is left as it was, for the next one', async () => {
    const world = await paying(kind)
    const { store } = world
    const due = Date.now() - MINUTE
    for (const id of ['use_1', 'use_2', 'use_3', 'use_4']) await store.insert('usage_reports', reportOf(id, { dueAt: due }))
    let clock = Date.now()
    const ports = { ...world.ports(), now: () => clock }
    const slow = async () => {
      clock += DASHBOARD_EXTRA_TICK_MS / 2
    }
    expect(await reportExtraEmails(store, { ...ports, billing: { ...ports.billing!, report: slow } })).toBe(2)
    const left = (await world.reports()).filter(({ dueAt }) => dueAt !== null)
    expect(left.map(({ dueAt, tries }) => [dueAt, tries])).toEqual([[due, 0], [due, 0]])
  })

  test('a customer who leaves takes along what was not told yet, and nothing of another one', async () => {
    const world = await paying(kind)
    const { store } = world
    const until = Date.now() - HOUR
    await store.insert('usage_reports', reportOf('use_waits'))
    await store.insert('usage_reports', reportOf('use_ended', { until }))
    await store.insert('usage_reports', reportOf('use_told', { dueAt: null }))
    await store.insert('usage_reports', reportOf('use_nothing', { count: 0 }))
    await store.insert('usage_reports', reportOf('use_other', { customerId: 'cus_2', dueAt: null }))
    const leaving = (customerId: string) => customerLeaving(store, world.ports(), WORKSPACE, customerId)
    const { reports, lately } = await leaving('cus_1')
    expect(reports.toSorted((one, other) => one.id.localeCompare(other.id))).toEqual([
      { id: 'use_ended', customerId: 'cus_1', at: until - MINUTE, count: 10 },
      { id: 'use_waits', customerId: 'cus_1', at: Date.now(), count: 10 },
    ])
    expect(lately).toBe(true)
    expect(await leaving('cus_2')).toEqual({ customerId: 'cus_2', reports: [], lately: true })
    expect(await leaving('cus_3')).toEqual({ customerId: 'cus_3', reports: [], lately: false })
    setSystemTime(Date.now() + 3 * DAY)
    expect((await leaving('cus_1')).lately).toBe(false)
  })
})

test('a report Stripe holds already is known by the words Stripe uses and by the name it was given', () => {
  const told = (statusCode: number, message: string) => isToldAlready({ statusCode, message }, 'use_ws_1_300')
  expect(told(400, 'An event already exists with identifier use_ws_1_300.')).toBe(true)
  expect(told(400, 'An event already exists with identifier use_ws_2_300.')).toBe(true)
  expect(told(400, 'use_ws_1_300 was sent before.')).toBe(true)
  expect(told(400, 'The timestamp is out of range.')).toBe(false)
  expect(told(503, 'An event already exists with identifier use_ws_1_300.')).toBe(false)
})

describe.each(Object.keys(STORES))('extra emails nobody pays for, on the %s store', (kind) => {
  const owing = async (interval: DashboardBillingInterval) => {
    const world = await paying(kind, 'pro', interval)
    await world.used({ transactional: FULL })
    await world.sends(50_000)
    await world.later(HOUR)
    world.stripe.declines = true
    while (!world.stripe.invoices.some(({ status }) => status === 'open')) await world.onward()
    return world
  }

  test('on a yearly plan leave the plan as it is, and sending stops at its number until they are paid', async () => {
    const world = await owing('year')
    const [, invoice] = world.stripe.invoices
    expect([invoice!.total, invoice!.status]).toEqual([3_000, 'open'])
    expect(world.subscription.status).toBe('past_due')
    expect(await world.plan()).toMatchObject({ id: 'pro', interval: 'year', onHold: null, owes: true, extraEmailCents: null, stopsAtLimit: true })
    expect((await world.call('GET', API_PATHS.DASHBOARD_MEMBERS)).body.data.length).toBeGreaterThan(1)
    expect(invoice!.auto_advance).toBe(false)
    expect(invoice!.metadata).toEqual({ owed: 'yes' })
    await world.used({ transactional: FULL - 1 })
    expect((await world.send('a@example.com')).status).toBe(200)
    const stopped = await world.send('b@example.com')
    expect([stopped.status, stopped.body.error.code, stopped.body.error.message]).toEqual([403, 'email_limit', DASHBOARD_EMAILS_ON_HOLD.message])
    const larger = await world.preview('max')
    expect([larger.status, larger.body.error.code]).toEqual([409, 'plan_overdue'])

    world.stripe.declines = false
    world.stripe.settles(invoice!.id)
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'pro', owes: false, extraEmailCents: 60, stopsAtLimit: false })
    expect((await world.send('b@example.com')).status).toBe(200)
  })

  test('stop new ones, and what was scheduled before still goes out and is charged', async () => {
    const world = await paying(kind, 'pro', 'year')
    await world.used({ transactional: FULL })
    await world.sends(50_000)
    const id = await world.schedules(readersOf(50, 'a'), Date.now() + 29 * DAY)
    world.stripe.declines = true
    while (!world.stripe.invoices.some(({ status }) => status === 'open')) await world.onward()
    expect((await world.plan()).owes).toBe(true)
    await world.used({ transactional: FULL })
    const told = world.told()
    expect((await world.send('b@example.com')).status).toBe(403)
    await world.goesOut(id)
    expect((await world.row()).usage.transactional).toBe(FULL + 50)
    await world.later(20 * MINUTE)
    expect(world.told()).toBe(told + 50)
  })

  test('let what waits at the number go on at once when they are paid', async () => {
    const world = await owing('year')
    const audience = (await world.call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Readers' })).body
    const { body } = await world.call('POST', API_PATHS.DASHBOARD_BROADCASTS, {
      name: 'News', audienceId: audience.id, from: SENDER, subject: 'News', text: 'News {{unsubscribe_url}}',
    })
    const waits = { status: 'sending', pausedReason: 'limit', dueAt: Date.now() + 9 * DAY }
    await world.store.adjust('broadcasts', WORKSPACE, body.id, { at: Date.now(), set: waits })
    world.stripe.declines = false
    world.stripe.settles(world.stripe.invoices[1]!.id)
    await world.deliver()
    expect((await world.plan()).owes).toBe(false)
    expect((await world.store.get('broadcasts', WORKSPACE, body.id))!.dueAt).toBeLessThanOrEqual(Date.now())
  })

  test('stay owed however the payment service ends its tries, and are written off by voiding the invoice', async () => {
    const world = await owing('year')
    const [, invoice] = world.stripe.invoices
    world.stripe.gives(world.subscription.id, 'unpaid')
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'pro', owes: true })
    world.stripe.gives(world.subscription.id, 'active')
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'pro', owes: true })
    world.stripe.voids(invoice!.id)
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'pro', owes: false })
  })

  test('on a monthly plan are on the invoice of the plan, so the plan waits for the payment', async () => {
    const world = await owing('month')
    const invoice = world.stripe.invoices.at(-1)!
    expect(invoice.total).toBe(pro.priceCents + 3_000)
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: { id: 'pro' }, owes: false })
    await world.used({ transactional: DASHBOARD_PLANS.free.limits.transactional! })
    const refusals = [
      await world.send('a@example.com'),
      await world.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'one-more.example.com' }),
      await world.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'one-more@example.com' }),
    ]
    expect(refusals.map(({ status, body }) => [status, body.error.code, body.error.message])).toEqual([
      [403, 'email_limit', DASHBOARD_EMAILS_ON_HOLD.message],
      [403, 'domain_limit', DASHBOARD_LIMIT_ON_HOLD.message],
      [403, 'member_limit', DASHBOARD_LIMIT_ON_HOLD.message],
    ])
    expect(invoice.auto_advance).toBe(true)
    world.stripe.declines = false
    world.stripe.settles(invoice.id)
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'pro', onHold: null })
  })

  test('are charged when the plan was cancelled too, on a last invoice', async () => {
    const world = await paying(kind)
    await world.used({ transactional: FULL })
    await world.moves('free')
    await world.sends(10_000)
    await world.jump(world.ends())
    await world.later(HOUR)
    expect(world.amounts()).toEqual([pro.priceCents, 600])
    expect(await world.plan()).toMatchObject({ id: 'free', owes: false })
  })
})
