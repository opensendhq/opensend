import { afterEach, beforeEach, describe, expect, setSystemTime, spyOn, test } from 'bun:test'
import { DASHBOARD_ROLE_SCOPES } from '#api/constants/dashboard'
import { DASHBOARD_FREE_PLAN } from '#api/constants/dashboard-defaults'
import { DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import { sendDueNotices } from '#api/lib/dashboard/notices-due'
import { createWorkspace } from '#api/lib/dashboard/workspace-create'
import type { DashboardApiKeyRow, DashboardMemberRow, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardBillingInterval } from '#api/types/types/dashboard-sets'
import { type Break, breaking, turnsOf, WRITES } from '#api-test/stripe-turns'
import { networkBack, STORES, stripeWorld, WORKSPACE } from '#api-test/stripe-world'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const NOW = Date.UTC(2026, 10, 9, 10, 1)
const NIGHT = Date.UTC(2026, 10, 9, 23, 50)
const ONCE = 1
const ON = Number.MAX_SAFE_INTEGER
const ORDERS_FROM = Number(process.env.ORDERS_FROM ?? 1)
const ORDERS = Number(process.env.ORDERS ?? 25)

const worldOf = async (
  kind: string,
  through: (store: DashboardStore) => DashboardStore,
  from: number = NOW,
) => {
  setSystemTime(from)
  const world = await stripeWorld(kind, 'managed', through)
  const { store, stripe } = world
  const { plan: seeded } = await world.row()
  const free = { ...DASHBOARD_FREE_PLAN, renewsAt: seeded.renewsAt }
  await store.adjust('workspaces', WORKSPACE, WORKSPACE, { at: Date.now(), set: { plan: free, usage: {} } })
  const all = { workspaceId: WORKSPACE, limit: 200, offset: 0 }
  const members = async () => (await store.list('members', all)).rows as DashboardMemberRow[]
  const owner = (await members()).find(({ role }) => role === 'owner')!
  const letters = async () => {
    for (let run = 0; run < 3; run += 1) await sendDueNotices(store, world.ports())
    return world.mails.splice(0).map(({ to, subject, text }) => [to, subject, /Invoice: (\S+)/.exec(text)?.[1] ?? ''].join(' | '))
  }
  const later = (ms: number) => world.jump(Date.now() + ms)
  const begins = async (interval: DashboardBillingInterval = 'month', extra: number = 0) => {
    const subscription = await world.buys('starter', interval)
    await later(6 * MINUTE)
    if (extra > 0) {
      expect(await world.sends(DASHBOARD_PLANS.starter.limits.transactional! + extra)).toBe(true)
      await later(20 * MINUTE)
    }
    return subscription
  }
  const renewing = async (isPaid: boolean, interval: DashboardBillingInterval = 'month', extra: number = 0) => {
    const subscription = await begins(interval, extra)
    stripe.declines = !isPaid
    await world.jump(Math.min(...subscription.items.data.map((item) => item.current_period_end)) * 1_000)
    return subscription
  }
  const passes = (ms: number) => {
    setSystemTime(Date.now() + ms)
    stripe.turns()
  }
  const orders = async () => {
    await store.adjust('members', WORKSPACE, owner.id, { at: Date.now(), set: { userId: 'user_ada' } })
    return createWorkspace(
      {
        store,
        ports: world.ports(),
        actor: {
          kind: 'session', workspaceId: WORKSPACE, userId: 'user_ada', keyId: null, name: owner.name, email: owner.email,
          image: null, role: 'owner', scopes: DASHBOARD_ROLE_SCOPES.owner, domainId: null, mode: 'live',
        },
      },
      { name: 'Second', planId: 'pro', interval: 'month' },
    )
  }
  const signsIn = async () => {
    const [key] = (await store.list('api_keys', all)).rows as DashboardApiKeyRow[]
    for (const member of (await members()).filter(({ role }) => role !== 'owner')) {
      const userId = member.userId ?? `user_${member.id}`
      await store.adjust('members', WORKSPACE, member.id, { at: Date.now(), set: { userId } })
      await store.insert('api_keys', { ...key!, id: `key_${member.id}`, hash: `hash_${member.id}`, personId: userId })
    }
  }
  const left = async (about: string) => {
    const within = { workspaceId: about, limit: 200, offset: 0 }
    const row = (await store.get('workspaces', about, about))!
    const { id, held, interval, owes, cancelsAt, next, limits } = row.plan
    const notices = (await store.list('notices', within)).rows
    const waiting = notices.filter(({ to, outcome }) => to === '' && outcome === 'waiting')
    return {
      plan: { id, held, interval, owes, cancelsAt, next, limits },
      news: row.planNews ?? null,
      members: (await store.list('members', within)).total,
      keys: (await store.rows('api_keys', within)).filter(({ personId }) => personId).length,
      order: await store.get('workspace_orders', about, about),
      bills: stripe.invoices.map(({ status, total, amount_due }) => [status, total, amount_due]),
      reminders: waiting.map(({ kind: named, dueAt }) => `${named} ${Math.round(dueAt! / HOUR)}`).toSorted(),
    }
  }
  return { ...world, begins, later, left, letters, orders, passes, renewing, signsIn }
}

type World = Awaited<ReturnType<typeof worldOf>>

interface Scene {
  before: (world: World) => Promise<any>
  act: (world: World, held: any) => unknown
}

const scenes: Record<string, Scene> = {
  'a first plan': {
    before: async (world) => (await world.checkout('pro')).body.url,
    act: (world, url) => world.stripe.pays(url),
  },
  'a second workspace': {
    before: (world) => world.orders(),
    act: (world, { checkout }) => world.stripe.pays(checkout),
  },
  'a renewal': {
    before: (world) => world.renewing(true),
    act: (world) => world.passes(2 * HOUR),
  },
  'a payment that fails': {
    before: (world) => world.renewing(false),
    act: (world) => world.passes(2 * HOUR),
  },
  'a payment that arrives after all': {
    before: async (world) => {
      await world.renewing(false)
      await world.later(2 * HOUR)
      world.stripe.declines = false
    },
    act: (world) => world.stripe.settles(world.stripe.invoices.at(-1)!.id),
  },
  'another card for a plan on hold': {
    before: async (world) => {
      const subscription = await world.renewing(false)
      await world.later(2 * HOUR)
      world.stripe.declines = false
      return subscription
    },
    act: (world, { id }) => world.stripe.swaps(id, 'pm_new'),
  },
  'a cancellation': {
    before: (world) => world.begins(),
    act: (world, { id }) => world.stripe.cancels(id),
  },
  'a cancellation that is undone': {
    before: async (world) => {
      const subscription = await world.begins()
      world.stripe.cancels(subscription.id)
      await world.later(MINUTE)
      return subscription
    },
    act: (world, { id }) => world.stripe.keeps(id),
  },
  'the end of a plan with teammates in it': {
    before: async (world) => {
      const subscription = await world.begins()
      await world.signsIn()
      return subscription
    },
    act: (world, { id }) => world.stripe.gives(id, 'canceled'),
  },
  'the end of a plan with extra emails to bill': {
    before: (world) => world.begins('month', 20_000),
    act: (world, { id }) => world.stripe.gives(id, 'canceled'),
  },
  'extra emails that are not paid': {
    before: (world) => world.renewing(false, 'year', 20_000),
    act: (world) => world.passes(2 * HOUR),
  },
  'extra emails that are paid after all': {
    before: async (world) => {
      await world.renewing(false, 'year', 20_000)
      await world.later(2 * HOUR)
      world.stripe.declines = false
    },
    act: (world) => world.stripe.settles(world.stripe.invoices.at(-1)!.id),
  },
  'a refund': {
    before: (world) => world.begins(),
    act: (world) => world.stripe.refunds(world.stripe.charges[0]!.id, 500),
  },
}

const waysOf = (kind: string, index: number, called: string): Pick<Break, 'isLost' | 'long'>[] => {
  const answers = WRITES.has(called) ? [false, true] : [false]
  const ways = answers.flatMap((isLost) => [ONCE, ON].map((long) => ({ isLost, long })))
  return kind === 'memory' ? ways : [ways[index % ways.length]!]
}

const QUIET: Break = { at: 0, long: 0, isLost: false, isArmed: false, calls: [] }

const toldOf = (world: World): object[] => {
  const wanted = new Set(world.stripe.hooks.flatMap(({ enabled_events }) => enabled_events as string[]))
  return world.stripe.told().filter(({ type }) => wanted.has(type))
}

const ending = async (world: World, held: any) => {
  const letters = await world.letters()
  await world.later(6 * MINUTE)
  letters.push(...(await world.letters()))
  const about = typeof held?.id === 'string' && held.id.startsWith('ws_') ? held.id : WORKSPACE
  return { letters: letters.toSorted(), left: await world.left(about) }
}

const shuffled = async (kind: string, { before, act }: Scene, seed: number) => {
  const turns = turnsOf(seed)
  const world = await worldOf(kind, turns.taken)
  turns.fetched()
  const held = await before(world)
  await world.letters()
  await act(world, held)
  for (let events = toldOf(world); events.length > 0; events = toldOf(world)) {
    const twice = seed % 2 === 0 ? [...events, ...events] : events
    const order = twice.map((event) => ({ event, at: turns.random() })).toSorted((one, other) => one.at - other.at)
    const answers = await turns.together(order.map(({ event }) => async () => ({ event, ...(await world.post(event)) })))
    const again = answers.filter(({ status }) => status !== 200)
    for (const { event } of again) expect((await world.post(event)).status).toBe(200)
  }
  return ending(world, held)
}

const postedAgain = async (world: World, event: object): Promise<number> => {
  const { status } = await world.post(event)
  if (status !== 409) return status
  await world.later(2 * MINUTE)
  return (await world.post(event)).status
}

const played = async (kind: string, { before, act }: Scene, breaks: Partial<Break> = {}) => {
  const state: Break = { ...QUIET, calls: [], ...breaks }
  const world = await worldOf(kind, breaking(state))
  const held = await before(world)
  await world.letters()
  await act(world, held)
  const events = toldOf(world)
  const refused: object[] = []
  state.isArmed = true
  for (const event of events) {
    if ((await world.post(event)).status !== 200) refused.push(event)
    state.isArmed &&= state.at === 0 || state.calls.length < state.at
  }
  state.isArmed = false
  await world.deliver()
  for (const event of refused) expect(await postedAgain(world, event)).toBe(200)
  await world.deliver()
  return { calls: state.calls, ...(await ending(world, held)) }
}

beforeEach(() => {
  spyOn(console, 'error').mockImplementation(() => undefined)
  spyOn(console, 'warn').mockImplementation(() => undefined)
})

afterEach(networkBack)

describe.each(Object.keys(STORES))('a database that breaks off while an event is worked on, on the %s store', (kind) => {
  test.each(Object.keys(scenes))('changes nothing about %s, wherever it breaks off', async (name) => {
    const scene = scenes[name]!
    const { calls, letters, left } = await played(kind, scene)
    expect(letters.length).toBeGreaterThan(0)
    expect(left.news).toBeNull()
    const differs: object[] = []
    for (const [index, called] of calls.entries()) {
      for (const way of waysOf(kind, index, called)) {
        const again = await played(kind, scene, { at: index + 1, ...way })
        const isSame = Bun.deepEquals({ letters, left }, { letters: again.letters, left: again.left })
        if (!isSame) differs.push({ at: index + 1, called, ...way, letters: again.letters, left: again.left })
      }
    }
    expect(differs).toEqual([])
  }, 120_000)
})

const refusedOf = async (world: World, state: Break, events: object[], breaks: Partial<Break>) => {
  const refused: object[] = []
  Object.assign(state, { ...QUIET, calls: [], ...breaks, isArmed: true })
  for (const event of events) if ((await world.post(event)).status !== 200) refused.push(event)
  state.isArmed = false
  return refused
}

test('a repeat that breaks off as well leaves no letter untold', async () => {
  const scene = scenes['the end of a plan with teammates in it']!
  const { calls, letters, left } = await played('memory', scene)
  const differs: object[] = []
  let untold = 0
  for (let first = 1; first <= calls.length; first += 1) {
    for (let second = 1; second <= calls.length; second += 1) {
      const state: Break = { ...QUIET, calls: [] }
      const world = await worldOf('memory', breaking(state))
      const held = await scene.before(world)
      await world.letters()
      await scene.act(world, held)
      const refused = await refusedOf(world, state, toldOf(world), { at: first, long: ON })
      if (!(await world.row()).planNews) break
      untold += 1
      await world.later(HOUR)
      const again = await refusedOf(world, state, refused, { at: second, long: 3 })
      for (const event of again) expect(await postedAgain(world, event)).toBe(200)
      await world.deliver()
      const end = await ending(world, held)
      if (!Bun.deepEquals({ letters, news: left.news }, { letters: end.letters, news: end.left.news })) {
        differs.push({ first, second, letters: end.letters, news: end.left.news })
      }
    }
  }
  expect(untold).toBeGreaterThan(0)
  expect(differs).toEqual([])
}, 120_000)

test('a new workspace is said to be ready once, also when its event is repeated on the next day', async () => {
  const scene = scenes['a second workspace']!
  const { calls } = await played('memory', scene)
  const ready: number[] = []
  for (let at = 1; at <= calls.length; at += 1) {
    const state: Break = { ...QUIET, calls: [] }
    const world = await worldOf('memory', breaking(state), NIGHT)
    await scene.act(world, await scene.before(world))
    await world.letters()
    const refused = await refusedOf(world, state, toldOf(world), { at, long: ON })
    const told = await world.letters()
    setSystemTime(NIGHT + 40 * MINUTE)
    for (const event of refused) expect(await postedAgain(world, event)).toBe(200)
    await world.deliver()
    told.push(...(await world.letters()))
    ready.push(told.filter((line) => line.includes('is ready')).length)
  }
  expect(new Set(ready)).toEqual(new Set([1]))
}, 120_000)

describe.each(Object.keys(STORES))('events that arrive at the same moment, on the %s store', (kind) => {
  test.each(Object.keys(scenes))('change nothing about %s, in whatever order they are worked on', async (name) => {
    const scene = scenes[name]!
    const { letters, left } = await played(kind, scene)
    const differs: object[] = []
    for (let seed = ORDERS_FROM; seed < ORDERS_FROM + ORDERS; seed += 1) {
      const again = await shuffled(kind, scene, seed)
      if (!Bun.deepEquals({ letters, left }, again)) differs.push({ seed, ...again })
    }
    expect(differs).toEqual([])
  }, 300_000)
})
