import { afterEach, beforeEach, describe, expect, mock, setSystemTime, spyOn, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_FREE_PLAN } from '#api/constants/dashboard-defaults'
import {
  DASHBOARD_BILLING_TURN,
  DASHBOARD_BILLING_TURN_PAUSES_MS,
  DASHBOARD_PLAN_MOVE_LEASE_MS,
} from '#api/constants/dashboard-plans'
import { DASHBOARD_PLAN_MOVING } from '#api/constants/dashboard-refusals'
import { STRIPE_USAGE_TYPES } from '#api/constants/stripe'
import { billingTurnOf } from '#api/lib/dashboard/billing-turn'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import type { DashboardStore } from '#api/types/interfaces/dashboard'
import { turnsOf } from '#api-test/stripe-turns'
import { networkBack, STORES, stripeWorld, WORKSPACE } from '#api-test/stripe-world'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const NOW = Date.UTC(2026, 10, 9, 10, 1)
const ORDERS_FROM = Number(process.env.ORDERS_FROM ?? 1)
const ORDERS = Number(process.env.ORDERS ?? 20)

const logged: unknown[][] = []

beforeEach(() => {
  logged.length = 0
  spyOn(console, 'error').mockImplementation((...told: unknown[]) => void logged.push(told))
  spyOn(console, 'warn').mockImplementation(() => undefined)
})

afterEach(() => {
  networkBack()
  mock.restore()
})

describe.each(Object.keys(STORES))('the turn of a workspace, on the %s store', (kind) => {
  const began = () => {
    setSystemTime(NOW)
    const store = STORES[kind]!()
    const naps: number[] = []
    const told: string[] = []
    const sleep = async (ms: number) => {
      naps.push(ms)
      await new Promise((goes) => setTimeout(goes, 2))
      setSystemTime(Date.now() + ms)
    }
    const turn = billingTurnOf(store, { ...dashboardPorts(), sleep })
    const work = (name: string, until: Promise<unknown> = Promise.resolve()) => async () => {
      told.push(`${name} begins`)
      await until
      told.push(`${name} is done`)
      return name
    }
    return { naps, store, told, turn, work }
  }

  test('lets one work after the other', async () => {
    const { naps, told, turn, work } = began()
    const gate = Promise.withResolvers<void>()
    const first = turn(WORKSPACE, work('the first', gate.promise))
    while (told.length === 0) await new Promise((goes) => setImmediate(goes))
    const second = turn(WORKSPACE, work('the second'))
    while (naps.length < 2) await new Promise((goes) => setImmediate(goes))
    expect(told).toEqual(['the first begins'])
    gate.resolve()
    expect(await Promise.all([first, second])).toEqual(['the first', 'the second'])
    expect(told).toEqual(['the first begins', 'the first is done', 'the second begins', 'the second is done'])
  })

  test('is its own: another workspace waits for nobody', async () => {
    const { naps, turn, work } = began()
    const inside = await turn(WORKSPACE, () => turn('ws_other', work('the other')))
    expect([inside, naps]).toEqual(['the other', []])
  })

  test('is given back when the work fails, and the fault goes on', async () => {
    const { naps, turn, work } = began()
    const fails = turn(WORKSPACE, async () => {
      throw new Error('no answer')
    })
    expect(fails).rejects.toThrow('no answer')
    await fails.catch(() => undefined)
    expect([await turn(WORKSPACE, work('the next')), naps]).toEqual(['the next', []])
  })

  test('that nobody gave back is refused for two minutes, and free after them', async () => {
    const { naps, store, told, turn, work } = began()
    const broken: DashboardStore = new Proxy(store, {
      get: (target, name) => {
        const value: unknown = Reflect.get(target, name)
        if (typeof value !== 'function') return value
        return name === 'amend' ? () => Promise.reject(new Error('gone')) : value.bind(target)
      },
    })
    const lost = billingTurnOf(broken, { ...dashboardPorts(), sleep: async () => undefined })
    expect(await lost(WORKSPACE, work('the lost one'))).toBe('the lost one')
    told.length = 0
    const refused = await turn(WORKSPACE, work('too early')).catch((cause: unknown) => cause)
    expect(refused).toMatchObject({ message: DASHBOARD_PLAN_MOVING.message })
    expect([told, naps]).toEqual([[], DASHBOARD_BILLING_TURN_PAUSES_MS])
    setSystemTime(NOW + DASHBOARD_PLAN_MOVE_LEASE_MS)
    expect(await turn(WORKSPACE, work('in time'))).toBe('in time')
    const row = await store.get('idempotency', WORKSPACE, DASHBOARD_BILLING_TURN)
    expect(row).toMatchObject({ count: 0, answer: null })
  })
})

const planOn = async (kind: string, through?: (store: DashboardStore) => DashboardStore) => {
  setSystemTime(NOW)
  const world = await stripeWorld(kind, 'managed', through)
  const { plan } = await world.row()
  const free = { ...DASHBOARD_FREE_PLAN, renewsAt: plan.renewsAt }
  await world.store.adjust('workspaces', WORKSPACE, WORKSPACE, { at: NOW, set: { plan: free, usage: {} } })
  return world
}

type World = Awaited<ReturnType<typeof planOn>>
type Subscription = Awaited<ReturnType<World['buys']>>

const endOf = ({ items }: Subscription): number =>
  items.data.find(({ price }) => price.recurring.usage_type === STRIPE_USAGE_TYPES.LICENSED)!.current_period_end * 1_000

const wantedOf = ({ stripe }: World): object[] => {
  const wanted = new Set(stripe.hooks.flatMap(({ enabled_events }) => enabled_events as string[]))
  return stripe.told().filter(({ type }) => wanted.has(type))
}

const refusedPlan = async (world: World, once: boolean) => {
  const subscription = await world.buys('starter')
  const renews = endOf(subscription)
  Object.assign(world.stripe, { declines: true, givesUp: once })
  await world.jump(renews)
  await world.jump(renews + 2 * HOUR)
  expect((await world.row()).plan).toMatchObject({ id: 'free', held: 'starter' })
  return { subscription, renews, bill: world.stripe.invoices.at(-1)! }
}

interface Moment {
  subscription: Subscription
  ends?: () => Promise<{ status: number }>
}

type Work = () => Promise<{ event: object | null; status: number }>

const MOMENTS: Record<string, (world: World) => Promise<Moment>> = {
  'the last try fails': async (world) => {
    const { subscription, renews, bill } = await refusedPlan(world, false)
    await world.jump(renews + 9 * DAY)
    world.stripe.givesUp = true
    world.stripe.again(bill.id)
    return { subscription }
  },
  'the next month of a plan that is tried once begins': async (world) => {
    const { subscription } = await refusedPlan(world, true)
    setSystemTime(endOf(subscription))
    world.stripe.turns()
    return { subscription }
  },
  'somebody ends it here': async (world) => {
    const { subscription, renews } = await refusedPlan(world, false)
    await world.jump(renews + 4 * DAY)
    const change = { planId: 'free', interval: 'month', dueCents: 0 }
    return { subscription, ends: () => world.call('POST', API_PATHS.DASHBOARD_BILLING_CHANGE, change) }
  },
}

const CARDS: Record<string, (world: World, subscription: Subscription) => void> = {
  'the card of the plan': ({ stripe }, { id }) => stripe.swaps(id, 'pm_card_new'),
  'the usual card': ({ stripe }, { customer }) => void stripe.cards(customer, 'pm_card_new'),
}

const crossed = async (kind: string, moment: string, card: string, seed: number) => {
  const turns = turnsOf(seed)
  const world = await planOn(kind, turns.taken)
  turns.fetched()
  const { subscription, ends } = await MOMENTS[moment]!(world)
  const before = world.stripe.charges.length
  world.stripe.declines = false
  const first = wantedOf(world)
  CARDS[card]!(world, subscription)
  const works: Work[] = [...first, ...wantedOf(world)].map((event) => async () => ({
    event,
    status: (await world.post(event)).status,
  }))
  if (ends) works.push(async () => ({ event: null, status: (await ends()).status }))
  for (const { event, status } of await turns.together(works)) {
    if (event && status !== 200) expect((await world.post(event)).status).toBe(200)
    if (!event) expect([200, 409]).toContain(status)
  }
  await world.deliver()
  const { id } = (await world.row()).plan
  networkBack()
  return { isCharged: world.stripe.charges.length > before, isKept: id === 'starter' }
}

describe.each(Object.keys(STORES))('a new card in the moment an unpaid plan ends, on the %s store', (kind) => {
  test.each(Object.keys(MOMENTS))('pays for a plan that stays, or nothing at all, when %s', async (moment) => {
    const ways = new Set<string>()
    const wrong: object[] = []
    for (const card of Object.keys(CARDS)) {
      for (let seed = ORDERS_FROM; seed < ORDERS_FROM + ORDERS; seed += 1) {
        const { isCharged, isKept } = await crossed(kind, moment, card, seed)
        ways.add(isCharged ? 'paid' : 'ended')
        if (isCharged !== isKept) wrong.push({ card, seed, isCharged, isKept })
      }
    }
    expect(wrong).toEqual([])
    expect([...ways].toSorted()).toEqual(['ended', 'paid'])
    expect(logged.filter((told) => told.includes('billing_paid_after_end'))).toEqual([])
  }, 60_000)
})
