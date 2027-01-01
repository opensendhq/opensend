import { afterEach, beforeEach, describe, expect, mock, setSystemTime, spyOn, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_ROLE_SCOPES } from '#api/constants/dashboard'
import { DASHBOARD_FREE_PLAN } from '#api/constants/dashboard-defaults'
import { DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import { FAKE_IMAGE_WEBP } from '#api/constants/fake-images'
import { FAKE_STRIPE_BAD_CARD } from '#api/constants/fake-stripe'
import { fillPath } from '#api/constants/paths'
import { STRIPE_USAGE_TYPES } from '#api/constants/stripe'
import { unpaidPlanOf } from '#api/lib/dashboard/billing'
import { inspectPlanChange } from '#api/lib/dashboard/billing-switch'
import { memoryFiles } from '#api/lib/dashboard/files'
import { openedWorkspace, ownerOf } from '#api/lib/dashboard/membership'
import { sendDueNotices } from '#api/lib/dashboard/notices-due'
import { stripeClientOf } from '#api/lib/dashboard/stripe-read'
import { updateWorkspace } from '#api/lib/dashboard/workspace'
import { closeWorkspace } from '#api/lib/dashboard/workspace-close'
import { createWorkspace } from '#api/lib/dashboard/workspace-create'
import { settleBillingChange } from '#api/lib/dashboard/workspace-orders'
import type {
  DashboardBillingChange,
  DashboardContext,
  DashboardMemberRow,
  DashboardPorts,
} from '#api/types/interfaces/dashboard'
import type { FakeStripe, FakeStripeSubscription } from '#api/types/interfaces/fake-stripe'
import type {
  DashboardActorKind,
  DashboardBillingInterval,
  DashboardMemberRole,
  DashboardPlanId,
} from '#api/types/types/dashboard-sets'
import { networkBack, STORES, stripeWorld, WORKSPACE } from '#api-test/stripe-world'

const MINUTE = 60_000
const HOUR = 3_600_000
const DAY = 24 * HOUR
const NOW = Date.UTC(2026, 10, 9, 10, 1)
const { starter, pro, max } = DASHBOARD_PLANS
const extraOf = (thousands: number): number => starter.extraEmailCents! * thousands

const logs = { error: [] as unknown[][], warn: [] as unknown[][] }

beforeEach(() => {
  logs.error = []
  logs.warn = []
  spyOn(console, 'error').mockImplementation((...told: unknown[]) => void logs.error.push(told))
  spyOn(console, 'warn').mockImplementation((...told: unknown[]) => void logs.warn.push(told))
})

afterEach(() => {
  networkBack()
  mock.restore()
})

const toldOf = (calls: unknown[][], event: string) =>
  calls.filter((call) => call.includes(event)).map((call) => call.at(-1))

const code = (answer: { status: number; body: any }) => [answer.status, answer.body.error?.code]

const soldByHand = (stripe: FakeStripe, plan: FakeStripeSubscription) => {
  const [item] = structuredClone(plan.items.data)
  const price = { ...item!.price, id: 'price_by_hand', product: 'prod_by_hand', lookup_key: null, metadata: {} }
  const items = { ...plan.items, data: [{ ...item!, id: 'si_by_hand', price }] }
  const sold = { ...structuredClone(plan), id: 'sub_by_hand', metadata: {}, items }
  stripe.subscriptions.push(sold)
  const bill = stripe.bills(plan.customer, 99_900)
  bill.parent = { subscription_details: { subscription: sold.id, metadata: {} } }
  bill.attempted = true
  return { sold, bill }
}

const errorsOf = (event: string) => toldOf(logs.error, event)

const warningsOf = (event: string) => toldOf(logs.warn, event)

const endOf = (subscription: FakeStripeSubscription, usage: string = STRIPE_USAGE_TYPES.LICENSED) =>
  subscription.items.data.find(({ price }) => price.recurring.usage_type === usage)!.current_period_end * 1000

const worldOf = async (kind: string) => {
  setSystemTime(NOW)
  const world = await stripeWorld(kind)
  const { stripe, store } = world
  const { plan } = await world.row()
  await store.adjust('workspaces', WORKSPACE, WORKSPACE, {
    at: Date.now(),
    set: { plan: { ...DASHBOARD_FREE_PLAN, renewsAt: plan.renewsAt }, usage: {} },
  })
  const later = (ms: number) => world.jump(Date.now() + ms)
  const page = async (planId: DashboardPlanId, interval: DashboardBillingInterval = 'month') =>
    (await world.checkout(planId, interval)).body.url as string
  const twinOf = (url: string): string => {
    const session = stripe.sessionOf(url)
    const twin = `${url}_twin`
    stripe.sessions.push({ ...session, id: `${session.id}_twin`, url: twin })
    return twin
  }
  const open = () => stripe.sessions.filter(({ status }) => status === 'open')
  const members = async () =>
    (await store.list('members', { workspaceId: WORKSPACE, limit: 100, offset: 0 })).rows as DashboardMemberRow[]
  const owned = async (extra: Partial<DashboardPorts> = {}): Promise<DashboardContext> => {
    const owner = (await members()).find(({ role }) => role === 'owner')!
    return {
      store,
      ports: { ...world.ports(), ...extra },
      actor: {
        kind: 'session',
        workspaceId: WORKSPACE,
        userId: owner.userId ?? 'user_owner',
        keyId: null,
        name: owner.name,
        email: owner.email,
        image: null,
        role: 'owner',
        scopes: DASHBOARD_ROLE_SCOPES.owner,
        domainId: null,
        mode: 'live',
      },
    }
  }
  const closes = async (extra: Partial<DashboardPorts> = {}) => {
    const { rows } = await store.list('domains', { workspaceId: WORKSPACE, limit: 100, offset: 0 })
    for (const { id } of rows) await store.remove('domains', WORKSPACE, id)
    return closeWorkspace(await owned(extra), { confirm: (await world.row()).name.trim() })
  }
  const bills = () => stripe.invoices.map(({ status, total, amount_due }) => [status, total, amount_due])
  const charged = () => stripe.charges.map(({ amount }) => amount)
  const spends = async (planId: DashboardPlanId, extra: number, interval: DashboardBillingInterval = 'month') => {
    const subscription = await world.buys(planId, interval)
    expect(await world.sends(DASHBOARD_PLANS[planId].limits.transactional! + extra)).toBe(true)
    await later(20 * MINUTE)
    return subscription
  }
  const ending = async (extra: number) => {
    const subscription = await spends('starter', extra)
    await world.moves('free')
    const ends = endOf(subscription)
    await world.jump(ends - MINUTE)
    return { subscription, ends }
  }
  const passes = async (at: number) => {
    setSystemTime(at)
    stripe.turns()
    await world.deliver()
  }
  const letters = async (): Promise<[string, string][]> => {
    await sendDueNotices(store, world.ports())
    return world.mails.splice(0).map(({ subject, text }) => [subject, text])
  }
  return {
    ...world, bills, charged, closes, code, ending, later, letters, members, open, owned, page, passes,
    spends, twinOf,
  }
}

describe.each(Object.keys(STORES))('paying for one plan and no other, on the %s store', (kind) => {
  test('two people who ask for a page at once get the same one', async () => {
    const world = await worldOf(kind)
    await world.page('pro')
    const pages = await Promise.all([world.page('pro'), world.page('pro')])
    expect(world.open().map(({ url }) => url)).toEqual([pages[0]])
    expect(pages[1]).toBe(pages[0]!)
  })

  test('the page that was made last is the one that stays, whatever it is called', async () => {
    const world = await worldOf(kind)
    const first = world.stripe.sessionOf(await world.page('pro'))
    first.id = 'cs_zzz'
    await world.later(MINUTE)
    const back = world.fails(/\/cs_zzz\/expire$/)
    const url = await world.page('max')
    back()
    expect(url).not.toBe(first.url)
    expect(world.stripe.sessionOf(url).status).toBe('open')
  })

  test('a plan whose first payment never came stands in the way of nothing', async () => {
    const world = await worldOf(kind)
    const { id } = world.stripe.pays(await world.page('pro'))
    world.stripe.gives(id, 'incomplete')
    expect(new Set(await world.deliver())).toEqual(new Set(['ignored']))
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: null })
    expect(world.stripe.sessionOf(await world.page('max')).status).toBe('open')
    expect(await world.closes()).toMatchObject({ deleted: true })
    expect(world.stripe.customers.map(({ deleted }) => deleted)).toEqual([true])
  })

  test('a page that is still open closes as soon as another one was paid', async () => {
    const world = await worldOf(kind)
    const url = await world.page('pro')
    const twin = world.twinOf(url)
    world.stripe.pays(url)
    await world.deliver()
    expect(world.open()).toEqual([])
    expect(() => world.stripe.pays(twin)).toThrow()
    expect((await world.plan()).id).toBe('pro')
  })

  test.each([
    ['in the order they came', (events: object[]) => events],
    ['the other way round', (events: object[]) => events.toReversed()],
  ])('two pages paid in the same moment leave one plan, with the events %s', async (_name, order) => {
    const world = await worldOf(kind)
    const url = await world.page('pro')
    const twin = world.twinOf(url)
    const first = world.stripe.pays(url)
    const second = world.stripe.pays(twin)
    await world.deliver(order)
    expect([first.status, second.status]).toEqual(['active', 'canceled'])
    expect((await world.row()).plan).toMatchObject({ id: 'pro', subscriptionId: first.id })
    const [customer] = world.stripe.customers
    await world.later(HOUR)
    expect(customer!.balance).toBe(-pro.priceCents)
    expect(errorsOf('billing_paid_twice')).toEqual([
      { customerId: customer!.id, kept: first.id, ended: second.id },
    ])
    await world.sends(pro.limits.transactional! + 10_000)
    await world.later(20 * MINUTE)
    await world.jump(endOf(first))
    await world.later(HOUR)
    expect((await world.plan()).id).toBe('pro')
    expect(world.bills().at(-1)).toEqual(['paid', pro.priceCents + 600, 600])
    expect(world.charged()).toEqual([pro.priceCents, pro.priceCents, 600])
  })

  test('a year cancelled on the page of the payment service while a second one is being ended ends with the year', async () => {
    const world = await worldOf(kind)
    const url = await world.page('pro', 'year')
    const twin = world.twinOf(url)
    const first = world.stripe.pays(url)
    const second = world.stripe.pays(twin)
    for (const event of world.stripe.told()) expect((await world.post(event)).status).toBe(200)
    expect([first.status, second.status]).toEqual(['active', 'canceled'])
    world.stripe.cuts(first.id)
    await world.deliver()
    const ends = new Date(endOf(first)).toISOString()
    expect(ends).toBe(new Date(Date.UTC(2027, 10, 9, 10, 1)).toISOString())
    expect(await world.plan()).toMatchObject({ id: 'pro', endsAt: ends })
    for (let run = 0; run < 3; run += 1) await sendDueNotices(world.store, world.ports())
    const told = world.mails.map(({ to, subject }) => `${to}: ${subject}`)
    expect(told.filter((line) => line.includes(' ends on ')).toSorted()).toEqual([
      'ada@example.com: The Pro plan of Acme Mail ends on 9 November 2027',
      'billing@example.com: The Pro plan of Acme Mail ends on 9 November 2027',
    ])
    expect(told.filter((line) => line.endsWith(' renewed'))).toEqual([])
  })

  test('a second plan is ended once, however many events tell of it at the same moment', async () => {
    const world = await worldOf(kind)
    const url = await world.page('pro')
    const twin = world.twinOf(url)
    const first = world.stripe.pays(url)
    const second = world.stripe.pays(twin)
    const answers = await Promise.all(world.stripe.told().map((event) => world.post(event)))
    expect(new Set(answers.map(({ status }) => status))).toEqual(new Set([200]))
    expect([first.status, second.status]).toEqual(['active', 'canceled'])
  })

  test('a second plan that cannot be ended just now is ended with the next delivery', async () => {
    const world = await worldOf(kind)
    const url = await world.page('pro')
    const twin = world.twinOf(url)
    const first = world.stripe.pays(url)
    const second = world.stripe.pays(twin)
    const events = world.stripe.told()
    const back = world.fails(new RegExp(`^DELETE /v1/subscriptions/${second.id}$`))
    const refused = await Promise.all(events.map((event) => world.post(event)))
    expect(refused.map(({ status }) => status)).toContain(503)
    expect(second.status).toBe('active')
    back()
    for (const event of events) expect((await world.post(event)).status).toBe(200)
    expect([first.status, second.status]).toEqual(['active', 'canceled'])
    expect((await world.row()).plan).toMatchObject({ id: 'pro', subscriptionId: first.id })
  })

  test('a payment that takes days starts the plan when it arrives, and not before', async () => {
    const world = await worldOf(kind)
    world.stripe.delays = true
    const subscription = world.stripe.pays(await world.page('max'))
    expect(subscription.status).toBe('active')
    expect(new Set(await world.deliver())).toEqual(new Set(['ignored']))
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: null })
    expect(world.mails).toEqual([])
    world.stripe.settles(subscription.latest_invoice!)
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'max', onHold: null })
  })

  test('what is told late of a customer who was removed takes nothing from the plan bought since', async () => {
    const world = await worldOf(kind)
    const old = await world.buys('starter')
    await (await stripeClientOf(world.stripe.key)).customers.del(old.customer)
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: null })
    const { id, customer } = await world.buys('pro')
    expect(customer).not.toBe(old.customer)
    const events = world.stripe.events.filter(({ data }) => (data.object as { id: string }).id === old.id)
    expect(events.map(({ type }) => type)).toContain('customer.subscription.deleted')
    for (const event of events) expect((await world.post(event)).body.outcome).toBe('ignored')
    expect((await world.row()).plan).toMatchObject({ id: 'pro', subscriptionId: id })
    expect((await world.members()).length).toBeGreaterThan(0)
  })

  test('a payment for a workspace that is not there is told to the log, and nothing else is', async () => {
    const world = await worldOf(kind)
    const ours = world.stripe.pays(await world.page('pro'))
    await world.deliver()
    expect(errorsOf('billing_workspace_gone')).toEqual([])
    const lost = { ...structuredClone(ours), id: 'sub_lost', metadata: { workspaceId: 'ws_nobody' } }
    world.stripe.subscriptions.push(lost)
    world.stripe.gives('sub_lost', 'active')
    expect(await world.deliver()).toEqual(['ignored'])
    expect(errorsOf('billing_workspace_gone')).toEqual([
      { workspaceId: 'ws_nobody', subscriptionId: 'sub_lost' },
    ])
    expect(lost.status).toBe('active')
  })

  test.each(['kept', 'lost'])('another workspace is made by its payment and belongs to who ordered it, with the order %s', async (order) => {
    const world = await worldOf(kind)
    const owner = (await world.members()).find(({ role }) => role === 'owner')!
    await world.store.adjust('members', WORKSPACE, owner.id, { at: Date.now(), set: { userId: 'user_ada' } })
    const context = await world.owned()
    const first = await createWorkspace(context, { name: 'Second', planId: 'starter', interval: 'month' })
    const { id, workspace, checkout } = await createWorkspace(context, { name: 'Second', planId: 'pro', interval: 'year' })
    expect([id, workspace]).toEqual([first.id, null])
    expect(world.open().map(({ url }) => url)).toEqual([checkout!])
    expect(await world.store.get('workspaces', id, id)).toBeNull()
    if (order === 'lost') await world.store.remove('workspace_orders', id, id)
    const { customer } = world.stripe.pays(checkout!)
    await world.deliver()
    expect(await world.store.get('workspaces', id, id)).toMatchObject({
      name: 'Second',
      customerId: customer,
      billingEmail: owner.email,
      plan: { id: 'pro', interval: 'year' },
    })
    const { rows } = await world.store.list('members', { workspaceId: id, limit: 10, offset: 0 })
    expect(rows.map(({ role, userId, email }) => [role, userId, email])).toEqual([['owner', 'user_ada', owner.email]])
    expect(await world.store.get('workspace_orders', id, id)).toBeNull()
    expect(await world.plan()).toMatchObject({ id: 'free' })
    expect(errorsOf('billing_workspace_gone')).toEqual([])
  })

  test('a workspace that was paid for and has no owner yet gets the owner with the next event', async () => {
    const world = await worldOf(kind)
    const owner = (await world.members()).find(({ role }) => role === 'owner')!
    await world.store.adjust('members', WORKSPACE, owner.id, { at: Date.now(), set: { userId: 'user_ada' } })
    const user = { id: 'user_ada', name: owner.name, email: owner.email, image: null, twoFactor: false }
    const opened = { id: 'ws_half', name: 'Half', slug: 'half', image: null, named: true }
    await world.store.insert('workspaces', openedWorkspace(world.ports(), user, opened))
    const settled = await settleBillingChange(world.store, world.ports(), {
      workspaceId: 'ws_half',
      subscriptionId: 'sub_half',
      toldAt: Date.now(),
      planId: 'pro',
      interval: 'month',
      active: true,
      renewsAt: Date.now() + 30 * 24 * HOUR,
      order: { userId: 'user_ada', memberId: 'mem_half', name: 'Half' },
    })
    expect(settled).toBe(true)
    const { rows } = await world.store.list('members', { workspaceId: 'ws_half', limit: 10, offset: 0 })
    expect(rows.map(({ id, role, userId }) => [id, role, userId])).toEqual([['mem_half', 'owner', 'user_ada']])
    expect((await world.store.get('workspaces', 'ws_half', 'ws_half'))?.plan.id).toBe('pro')
  })
})

describe.each(Object.keys(STORES))('closing a workspace that knows the payment service, on the %s store', (kind) => {
  test('closes the page that is open and forgets the customer, so nothing can be paid for it any more', async () => {
    const world = await worldOf(kind)
    const url = await world.page('pro')
    expect(await world.closes()).toMatchObject({ id: WORKSPACE, deleted: true })
    expect(() => world.stripe.pays(url)).toThrow()
    expect(world.stripe.customers.map(({ deleted }) => deleted)).toEqual([true])
    expect(await world.store.get('workspaces', WORKSPACE, WORKSPACE)).toBeNull()
  })

  test('closes a page that a second tab opened while the workspace was being removed', async () => {
    const world = await worldOf(kind)
    await world.page('starter')
    let url = ''
    const release = async () => {
      url = await world.page('pro')
    }
    expect(await world.closes({ release })).toMatchObject({ deleted: true })
    expect(url).not.toBe('')
    expect(() => world.stripe.pays(url)).toThrow()
    expect(world.stripe.customers.map(({ deleted }) => deleted)).toEqual([true, true])
  })

  test('closes a page of a customer that is kept, whenever it was opened on the way', async () => {
    const world = await worldOf(kind)
    await world.page('starter')
    const [customer] = world.stripe.customers
    world.stripe.bills(customer!.id, 9_900)
    const urls: string[] = []
    const inner = globalThis.fetch
    let looks = 0
    globalThis.fetch = Object.assign(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const request = new Request(input, init)
        const answer = await inner(request)
        const isLook = `${request.method} ${new URL(request.url).pathname}` === 'GET /v1/subscriptions'
        if (isLook) looks += 1
        if (isLook && looks === 2) {
          globalThis.fetch = inner
          urls.push(await world.page('max'))
        }
        return answer
      },
      { preconnect: () => undefined },
    )
    const release = async () => void urls.push(await world.page('pro'))
    expect(await world.closes({ release })).toMatchObject({ deleted: true })
    expect(urls).toHaveLength(2)
    for (const url of urls) expect(() => world.stripe.pays(url)).toThrow()
    expect(world.open()).toEqual([])
    expect(customer!.deleted).toBeFalsy()
    expect(warningsOf('billing_customer_kept')).toHaveLength(1)
  })

  test('is refused when a plan was bought for a kept customer on the way, and the plan stays with it', async () => {
    const world = await worldOf(kind)
    await world.page('starter')
    world.stripe.bills(world.stripe.customers[0]!.id, 9_900)
    const release = async () => void world.stripe.pays(await world.page('pro'))
    await expect(world.closes({ release })).rejects.toMatchObject({ code: 'workspace_paid' })
    await world.deliver()
    expect((await world.plan()).id).toBe('pro')
  })

  test('goes through when the payment service stops answering on the way, since it was asked before', async () => {
    const world = await worldOf(kind)
    await world.page('pro')
    const inner = globalThis.fetch
    let refused: number | null = null
    globalThis.fetch = Object.assign(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        if (refused === null) return inner(input, init)
        refused += 1
        const headers = { 'content-type': 'application/json', 'stripe-should-retry': 'false' }
        return new Response(JSON.stringify({ error: { type: 'api_error', message: 'x' } }), { status: 503, headers })
      },
      { preconnect: () => undefined },
    )
    const release = async () => void (refused = 0)
    expect(await world.closes({ release })).toMatchObject({ deleted: true })
    expect(refused).toBeGreaterThan(0)
    expect(await world.store.get('workspaces', WORKSPACE, WORKSPACE)).toBeNull()
  })

  test('makes no page for a workspace that is gone by the time the page is there', async () => {
    const world = await worldOf(kind)
    const inner = globalThis.fetch
    globalThis.fetch = Object.assign(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const request = new Request(input, init)
        const answer = await inner(request)
        const made = `${request.method} ${new URL(request.url).pathname}` === 'POST /v1/checkout/sessions'
        if (made) await world.store.removeWorkspace(WORKSPACE)
        return answer
      },
      { preconnect: () => undefined },
    )
    expect(code(await world.checkout('pro'))).toEqual([404, 'not_found'])
    expect(world.open()).toEqual([])
    expect(world.stripe.customers.map(({ deleted }) => deleted)).toEqual([true])
  })

  test('is refused in the seconds between a payment and its event', async () => {
    const world = await worldOf(kind)
    const subscription = world.stripe.pays(await world.page('pro'))
    expect((await world.plan()).id).toBe('free')
    await expect(world.closes()).rejects.toMatchObject({ code: 'workspace_paid' })
    await world.deliver()
    expect((await world.plan()).id).toBe('pro')
    expect(subscription.status).toBe('active')
  })

  test('is refused while the payment service cannot be asked, and nothing is removed', async () => {
    const world = await worldOf(kind)
    await world.page('pro')
    world.stripe.down = true
    await expect(world.closes()).rejects.toMatchObject({ code: 'billing_unreachable' })
    expect(await world.members()).not.toEqual([])
    world.stripe.down = false
    expect(await world.closes()).toMatchObject({ deleted: true })
  })

  test('works without a customer, with one the service has no more, and once a plan is over', async () => {
    const fresh = await worldOf(kind)
    expect(await fresh.closes()).toMatchObject({ deleted: true })
    expect(fresh.stripe.calls).toEqual([])
    const lost = await worldOf(kind)
    await lost.page('pro')
    lost.stripe.customers[0]!.deleted = true
    expect(await lost.closes()).toMatchObject({ deleted: true })
    const over = await worldOf(kind)
    const subscription = await over.buys('pro')
    await expect(over.closes()).rejects.toMatchObject({ code: 'workspace_paid' })
    await over.moves('free')
    await over.jump(endOf(subscription))
    expect(await over.closes()).toMatchObject({ deleted: true })
    expect(over.stripe.customers.map(({ deleted }) => deleted)).toEqual([true])
  })

  test('leaves a bill that is still open where the team can find it', async () => {
    const world = await worldOf(kind)
    const subscription = await world.spends('starter', 50_000)
    world.stripe.declines = true
    await world.jump(endOf(subscription))
    await world.later(HOUR)
    await world.moves('free')
    expect(await world.closes()).toMatchObject({ deleted: true })
    const [customer] = world.stripe.customers
    expect(customer!.deleted).toBeFalsy()
    const { id } = world.stripe.invoices.find(({ status }) => status === 'open')!
    expect(warningsOf('billing_customer_kept')).toEqual([
      { customerId: customer!.id, invoices: [id], subscriptions: [] },
    ])
  })

  test('in the hour after the plan ended, tells the last extra emails and keeps the customer until they are paid', async () => {
    const world = await worldOf(kind)
    const { ends } = await world.ending(50_000)
    expect(await world.sends(starter.limits.transactional! + 10_000)).toBe(true)
    await world.passes(ends)
    expect((await world.plan()).id).toBe('free')
    const last = world.stripe.invoices.at(-1)!
    expect(last.status).toBe('draft')
    expect(await world.closes()).toMatchObject({ deleted: true })
    expect(await world.store.get('workspaces', WORKSPACE, WORKSPACE)).toBeNull()
    expect(warningsOf('billing_customer_kept')).toEqual([
      { customerId: last.customer, invoices: [last.id], subscriptions: [] },
    ])
    await world.passes(ends + HOUR)
    expect(world.bills()).toEqual([
      ['paid', starter.priceCents, starter.priceCents],
      ['paid', extraOf(60), extraOf(60)],
    ])
  })

  test('tells what was cancelled in the last minutes too, so nobody pays for an email that never went out', async () => {
    const world = await worldOf(kind)
    const subscription = await world.spends('starter', 0)
    const ends = endOf(subscription)
    const told = () => world.stripe.uses.reduce((sum, { value }) => sum + value, 0)
    await world.jump(NOW + 5 * DAY)
    const readers = Array.from({ length: 50 }, (_, index) => `a${index}@example.com`)
    const { body } = await world.send(readers, { scheduledAt: new Date(ends + DAY).toISOString() })
    await world.later(20 * MINUTE)
    expect(told()).toBe(50)
    await world.moves('free')
    await world.jump(ends - MINUTE)
    expect((await world.call('POST', fillPath(API_PATHS.DASHBOARD_EMAIL_CANCEL, { id: body.id }))).status).toBe(200)
    await world.passes(ends)
    expect((await world.plan()).id).toBe('free')
    expect(await world.closes()).toMatchObject({ deleted: true })
    expect(told()).toBe(0)
    await world.passes(ends + HOUR)
    expect(world.bills().at(-1)).toEqual(['paid', 0, 0])
  })

  test('keeps the customer for a last bill that shows nothing yet, since what was told late is on it once it is done', async () => {
    const world = await worldOf(kind)
    const subscription = await world.buys('starter')
    await world.moves('free')
    const ends = endOf(subscription)
    await world.jump(ends - MINUTE)
    expect(await world.sends(starter.limits.transactional! + 10_000)).toBe(true)
    await world.passes(ends)
    expect(world.stripe.invoices.at(-1)).toMatchObject({ status: 'draft', total: 0 })
    await world.closes()
    expect(world.stripe.customers[0]!.deleted).toBeFalsy()
    await world.passes(ends + HOUR)
    expect(world.bills().at(-1)).toEqual(['paid', extraOf(10), extraOf(10)])
  })

  test('is refused while the last extra emails cannot be told, and nothing is removed', async () => {
    const world = await worldOf(kind)
    const { ends } = await world.ending(50_000)
    await world.sends(starter.limits.transactional! + 10_000)
    await world.passes(ends)
    const back = world.fails(/^POST \/v1\/billing\/meter_events/)
    await expect(world.closes()).rejects.toMatchObject({ code: 'billing_unreachable' })
    expect(await world.members()).not.toEqual([])
    back()
    expect(await world.closes()).toMatchObject({ deleted: true })
  })

  test('is not held up for ever by a report the payment service will not take', async () => {
    const world = await worldOf(kind)
    const { ends } = await world.ending(50_000)
    await world.sends(starter.limits.transactional! + 10_000)
    await world.passes(ends)
    world.fails(/^POST \/v1\/billing\/meter_events/, 400)
    expect(await world.closes()).toMatchObject({ deleted: true })
    expect(errorsOf('extra_emails_lost')).toMatchObject([{ count: 10_000, status: 400 }])
  })

  test('closes the page that is open although the customer is kept', async () => {
    const world = await worldOf(kind)
    await world.page('pro')
    const [customer] = world.stripe.customers
    world.stripe.bills(customer!.id, 9_900)
    expect(await world.closes()).toMatchObject({ deleted: true })
    expect(customer!.deleted).toBeFalsy()
    expect(world.open()).toEqual([])
  })

  test('has the last extra emails collected whenever they were told, and never a month nobody will use', async () => {
    const world = await worldOf(kind)
    const { subscription, ends } = await world.ending(50_000)
    await world.passes(ends)
    const last = world.stripe.invoices.at(-1)!
    const leaving = { customerId: subscription.customer, reports: [], lately: false }
    last.auto_advance = false
    expect(await world.ports().billing!.forget(leaving)).toBe(true)
    expect([last.auto_advance, world.stripe.customers[0]!.deleted]).toEqual([true, undefined])
    const [month] = structuredClone(world.stripe.invoices[0]!.lines.data)
    last.lines.data.push(month!)
    last.auto_advance = false
    expect(await world.ports().billing!.forget(leaving)).toBe(true)
    expect([last.auto_advance, world.stripe.customers[0]!.deleted]).toEqual([false, undefined])
    expect(warningsOf('billing_customer_kept')).toHaveLength(2)
  })

  test.each(['open', 'draft'])('keeps the customer of an invoice somebody made by hand, %s', async (status) => {
    const world = await worldOf(kind)
    const subscription = await world.buys('pro')
    const byHand = world.stripe.bills(subscription.customer, 9_900, status)
    await world.moves('free')
    await world.jump(endOf(subscription))
    await world.later(HOUR)
    expect(await world.closes()).toMatchObject({ deleted: true })
    expect(world.stripe.customers[0]!.deleted).toBeFalsy()
    expect(byHand).toMatchObject({ status, auto_advance: false })
    expect(warningsOf('billing_customer_kept')).toEqual([
      { customerId: byHand.customer, invoices: [byHand.id], subscriptions: [] },
    ])
  })

  test('keeps the customer of a subscription somebody sold by hand, which would end with it', async () => {
    const world = await worldOf(kind)
    const subscription = await world.buys('pro')
    const { sold, bill } = soldByHand(world.stripe, subscription)
    await world.moves('free')
    await world.jump(endOf(subscription))
    await world.later(HOUR)
    world.stripe.settles(bill.id)
    expect(await world.closes()).toMatchObject({ deleted: true })
    expect(world.stripe.customers[0]!.deleted).toBeFalsy()
    expect(sold.status).toBe('active')
    expect(warningsOf('billing_customer_kept')).toEqual([
      { customerId: sold.customer, invoices: [], subscriptions: [sold.id] },
    ])
  })

  test('tells the log of credit that ends with the workspace', async () => {
    const world = await worldOf(kind)
    await world.page('pro')
    const [customer] = world.stripe.customers
    customer!.balance = -1_234
    expect(await world.closes()).toMatchObject({ deleted: true })
    expect(customer!.deleted).toBe(true)
    expect(warningsOf('billing_credit_dropped')).toEqual([{ customerId: customer!.id, cents: 1_234 }])
  })
})

describe.each(Object.keys(STORES))('the last bill of a plan that was cancelled, on the %s store', (kind) => {
  test('is collected an hour after the end, though the payment service stopped it with the plan', async () => {
    const world = await worldOf(kind)
    const { subscription, ends } = await world.ending(50_000)
    await world.jump(ends)
    const last = world.stripe.invoices.at(-1)!
    expect([subscription.status, last.status, last.auto_advance]).toEqual(['canceled', 'draft', true])
    await world.later(HOUR)
    expect(world.bills().at(-1)).toEqual(['paid', extraOf(50), extraOf(50)])
    expect(await world.plan()).toMatchObject({ id: 'free', owes: false })
    expect((await world.letters()).map(([subject]) => subject)).not.toContain('The extra emails of Acme Mail are not paid')
  })

  test('is owed when it is refused, is told once, comes before another plan and is paid by a new card', async () => {
    const world = await worldOf(kind)
    const { subscription, ends } = await world.ending(50_000)
    const { name } = await world.row()
    await world.jump(ends)
    await world.letters()
    subscription.default_payment_method = FAKE_STRIPE_BAD_CARD
    await world.later(HOUR)
    expect(await world.plan()).toMatchObject({ id: 'free', interval: null, owes: true, stopsAtLimit: true, extraEmailCents: null })
    const unpaid = await world.letters()
    expect(new Set(unpaid.map(([subject]) => subject))).toEqual(new Set([`The extra emails of ${name} are not paid`]))
    expect(unpaid[0]![1]).toContain('They were sent before the plan ended, so they are still due. Another plan can be bought once they are paid.')
    expect(unpaid[0]![1]).not.toContain('goes on')
    expect(code(await world.checkout('pro'))).toEqual([409, 'plan_overdue'])
    expect((await world.call('POST', API_PATHS.DASHBOARD_BILLING_PORTAL, {})).status).toBe(200)

    world.stripe.cards(subscription.customer, 'pm_new')
    await world.deliver()
    expect(world.bills().at(-1)).toEqual(['paid', extraOf(50), extraOf(50)])
    expect(await world.plan()).toMatchObject({ id: 'free', owes: false })
    const paid = await world.letters()
    expect(new Set(paid.map(([subject]) => subject))).toEqual(new Set([`The extra emails of ${name} are settled`]))
    expect(paid[0]![1]).toContain('Nothing is left to pay, and a plan can be bought again.')
    expect((await world.checkout('pro')).status).toBe(200)
  })

  test('is owed no more once somebody deleted that customer at the payment service', async () => {
    const world = await worldOf(kind)
    const { subscription, ends } = await world.ending(50_000)
    await world.jump(ends)
    subscription.default_payment_method = FAKE_STRIPE_BAD_CARD
    await world.later(HOUR)
    const opens = async () => code(await world.call('POST', API_PATHS.DASHBOARD_BILLING_PORTAL, {}))
    const { plan } = await world.row()
    world.stripe.down = true
    expect(await opens()).toEqual([503, 'billing_unreachable'])
    world.stripe.down = false
    expect((await world.row()).plan).toEqual(plan)
    await (await stripeClientOf(world.stripe.key)).customers.del(subscription.customer)
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'free', owes: true })
    expect(await opens()).toEqual([409, 'not_subscribed'])
    expect(await world.plan()).toMatchObject({ id: 'free', owes: false })
    expect((await world.row()).plan).toEqual({ ...plan, owes: false })
    const { customer } = await world.buys('pro')
    expect(customer).not.toBe(subscription.customer)
    expect(await world.plan()).toMatchObject({ id: 'pro', owes: false })
  })

  test('that is refused once another plan was bought stops sending at the number of that one until it is paid', async () => {
    const world = await worldOf(kind)
    const { subscription, ends } = await world.ending(50_000)
    await world.jump(ends)
    const later = await world.buys('pro')
    subscription.default_payment_method = FAKE_STRIPE_BAD_CARD
    await world.later(HOUR)
    expect((await world.row()).plan).toMatchObject({ id: 'pro', subscriptionId: later.id, owes: true })
    expect(await world.plan()).toMatchObject({ id: 'pro', stopsAtLimit: true, extraEmailCents: null })
    expect(code(await world.preview('max'))).toEqual([409, 'plan_overdue'])
    world.stripe.settles(world.stripe.invoices.find(({ status }) => status === 'open')!.id)
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'pro', owes: false, stopsAtLimit: false })
    expect(later.status).toBe('active')
  })

  test('has the extra emails sent minutes before its owner left it, when the plan was on hold and ended at once', async () => {
    const world = await worldOf(kind)
    const subscription = await world.buys('starter')
    await world.jump(endOf(subscription))
    await world.later(56 * MINUTE)
    expect(await world.sends(starter.limits.transactional! + 10_000)).toBe(true)
    world.stripe.declines = true
    await world.later(4 * MINUTE)
    expect((await world.plan()).onHold).toBeTruthy()
    expect(world.stripe.uses).toEqual([])
    world.stripe.declines = false
    expect((await world.moves('free')).body).toMatchObject({ starts: 'now' })
    expect(subscription.status).toBe('canceled')
    await world.later(10 * MINUTE)
    expect(world.stripe.uses.map(({ value }) => value)).toEqual([10_000])
    await world.later(HOUR)
    expect(world.bills().at(-1)).toEqual(['paid', extraOf(10), extraOf(10)])
    expect(await world.plan()).toMatchObject({ id: 'free', owes: false })
  })

  test('and the end of a plan nobody paid for are told in one letter', async () => {
    const world = await worldOf(kind)
    const subscription = await world.spends('starter', 50_000)
    const { name } = await world.row()
    world.stripe.declines = true
    await world.jump(endOf(subscription))
    await world.later(HOUR)
    await world.letters()
    await world.later(14 * DAY)
    world.stripe.givesUp = true
    world.stripe.again(world.stripe.invoices.at(-1)!.id)
    await world.deliver()
    expect(subscription.status).toBe('canceled')
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: null, owes: true })
    const told = await world.letters()
    expect(new Set(told.map(([subject]) => subject))).toEqual(
      new Set([`The Starter plan of ${name} has ended`, `You no longer have access to ${name}`]),
    )
    expect(told[0]![1]).toContain('The payment for its last extra emails could not be taken. They stay due, and another plan can be bought once they are paid.')
    expect(world.bills()[1]).toEqual(['open', starter.priceCents + extraOf(50), extraOf(50)])
  })

  test('with the next month of the plan on it is left to the team, when somebody cancels at the payment service', async () => {
    const world = await worldOf(kind)
    const subscription = await world.spends('starter', 50_000)
    await world.passes(endOf(subscription))
    const renewal = world.stripe.invoices.at(-1)!
    expect(renewal).toMatchObject({ status: 'draft', auto_advance: true })
    await (await stripeClientOf(world.stripe.key)).subscriptions.cancel(subscription.id)
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'free', owes: false })
    expect(renewal).toMatchObject({ status: 'draft', auto_advance: false })
    expect(warningsOf('billing_draft_left')).toContainEqual({ customerId: subscription.customer, invoiceId: renewal.id })
  })
})

describe.each(Object.keys(STORES))('what was not paid, on the %s store', (kind) => {
  test('extra emails stay owed after the plan is left, without the plan nobody used, and come before a new plan', async () => {
    const world = await worldOf(kind)
    const subscription = await world.spends('starter', 50_000)
    world.stripe.declines = true
    await world.jump(endOf(subscription))
    await world.later(HOUR)
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: { id: 'starter' } })
    expect((await world.moves('free')).body).toMatchObject({ starts: 'now', dueCents: 0 })
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: null, owes: true })
    await world.later(HOUR)
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: null, owes: true })
    expect(world.bills()).toEqual([
      ['paid', starter.priceCents, starter.priceCents],
      ['open', starter.priceCents + extraOf(50), extraOf(50)],
      ['paid', 0, 0],
    ])
    const listed = async () =>
      (await world.call('GET', API_PATHS.DASHBOARD_BILLING_INVOICES)).body.data.map((invoice: any) => [
        invoice.paid,
        invoice.amountCents,
      ])
    expect(await listed()).toEqual([[false, extraOf(50)], [true, starter.priceCents]])
    expect(world.code(await world.checkout('pro'))).toEqual([409, 'plan_overdue'])
    expect(world.open()).toEqual([])
    world.stripe.settles(world.stripe.invoices.find(({ status }) => status === 'open')!.id)
    await world.deliver()
    expect(await world.plan()).toMatchObject({ owes: false })
    expect(await listed()).toEqual([[true, extraOf(50)], [true, starter.priceCents]])
    expect((await world.checkout('pro')).status).toBe(200)
    expect(world.charged()).toEqual([starter.priceCents, extraOf(50)])
  })

  test.each(['given up on', 'left'])(
    'extra emails sent before the payment failed are billed when the plan is %s',
    async (way) => {
      const world = await worldOf(kind)
      const subscription = await world.buys('pro')
      world.stripe.declines = true
      await world.jump(endOf(subscription))
      expect(await world.sends(pro.limits.transactional! + 10_000)).toBe(true)
      await world.later(20 * MINUTE)
      await world.later(HOUR)
      expect(await world.plan()).toMatchObject({ id: 'free', onHold: { id: 'pro' }, owes: false })
      if (way === 'left') await world.moves('free')
      else {
        await world.later(14 * DAY)
        world.stripe.givesUp = true
        world.stripe.again(world.stripe.invoices.at(-1)!.id)
      }
      await world.deliver()
      expect(subscription.status).toBe('canceled')
      expect(await world.plan()).toMatchObject({ id: 'free', onHold: null, owes: false })
      await world.later(HOUR)
      const extra = pro.extraEmailCents! * 10
      expect(world.bills()).toEqual([
        ['paid', pro.priceCents, pro.priceCents],
        ['void', pro.priceCents, pro.priceCents],
        ['open', extra, extra],
      ])
      expect(await world.plan()).toMatchObject({ id: 'free', onHold: null, owes: true })
    },
  )

  test('a plan that was never used is not owed once it is left', async () => {
    const world = await worldOf(kind)
    const subscription = await world.buys('pro')
    world.stripe.declines = true
    await world.jump(endOf(subscription))
    await world.later(HOUR)
    expect((await world.plan()).onHold).toMatchObject({ id: 'pro' })
    await world.moves('free')
    expect(await world.plan()).toMatchObject({ id: 'free', owes: false })
    expect((await world.checkout('starter')).status).toBe(200)
    await world.later(HOUR)
    expect(world.bills()).toEqual([
      ['paid', pro.priceCents, pro.priceCents],
      ['void', pro.priceCents, pro.priceCents],
      ['paid', 0, 0],
    ])
    expect(await world.plan()).toMatchObject({ id: 'free', owes: false })
  })

  test('credit that had paid for a part of the month nobody used goes back to the customer', async () => {
    const world = await worldOf(kind)
    const subscription = await world.spends('starter', 50_000)
    const [customer] = world.stripe.customers
    const credit = extraOf(50) + 1_000
    customer!.balance = -credit
    world.stripe.declines = true
    await world.jump(endOf(subscription))
    await world.later(HOUR)
    const due = starter.priceCents + extraOf(50) - credit
    expect(world.bills().at(-1)).toEqual(['open', starter.priceCents + extraOf(50), due])
    await world.moves('free')
    expect(world.bills()[1]).toEqual(['paid', starter.priceCents + extraOf(50), 0])
    expect(customer!.balance).toBe(extraOf(50) - credit)
    expect(world.charged()).toEqual([starter.priceCents])
    expect(await world.plan()).toMatchObject({ id: 'free', owes: false })
    expect((await world.checkout('pro')).status).toBe(200)
  })

  test('a month that cannot be taken off the bill is told to the log, and stops nothing', async () => {
    const world = await worldOf(kind)
    const subscription = await world.spends('starter', 50_000)
    world.stripe.declines = true
    await world.jump(endOf(subscription))
    await world.later(HOUR)
    world.fails(/^POST \/v1\/credit_notes/, 400)
    expect((await world.moves('free')).status).toBe(200)
    expect(await world.plan()).toMatchObject({ id: 'free', onHold: null, owes: true })
    expect(code(await world.checkout('pro'))).toEqual([409, 'plan_overdue'])
    const { id } = world.stripe.invoices.find(({ status }) => status === 'open')!
    expect(errorsOf('billing_plan_not_taken_off')[0]).toMatchObject({ invoiceId: id, status: 400 })
  })

  test.each([503, 429, 401])('a month that cannot be taken off the bill just now (%p) is taken off with the next delivery', async (status) => {
    const world = await worldOf(kind)
    const subscription = await world.spends('starter', 50_000)
    world.stripe.declines = true
    await world.jump(endOf(subscription))
    await world.later(HOUR)
    world.stripe.gives(subscription.id, 'canceled')
    const [event] = world.stripe.told()
    const back = world.fails(/^POST \/v1\/credit_notes/, status)
    expect((await world.post(event!)).status).toBe(503)
    expect(errorsOf('billing_plan_not_taken_off')).toEqual([])
    back()
    expect((await world.post(event!)).status).toBe(200)
    expect(world.bills()[1]).toEqual(['open', starter.priceCents + extraOf(50), extraOf(50)])
  })

  test('an invoice somebody made by hand is theirs: it is not voided, not owed and in nobody\'s way', async () => {
    const world = await worldOf(kind)
    const subscription = await world.buys('pro')
    const byHand = world.stripe.bills(subscription.customer, 9_900)
    byHand.attempted = true
    expect((await world.moves('max')).status).toBe(200)
    expect(await world.plan()).toMatchObject({ id: 'max', owes: false })
    await world.moves('free')
    await world.jump(endOf(subscription))
    await world.later(HOUR)
    expect(await world.plan()).toMatchObject({ id: 'free', owes: false })
    expect((await world.checkout('starter')).status).toBe(200)
    world.stripe.cards(subscription.customer, 'pm_new')
    await world.deliver()
    expect(byHand).toMatchObject({ status: 'open', amount_due: 9_900 })
  })

  test('nor is the bill of a subscription somebody sold by hand', async () => {
    const world = await worldOf(kind)
    const subscription = await world.buys('pro')
    const { sold, bill } = soldByHand(world.stripe, subscription)
    world.stripe.gives(subscription.id, 'active')
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'pro', owes: false, stopsAtLimit: false })
    world.stripe.cards(subscription.customer, 'pm_new')
    await world.deliver()
    expect(bill).toMatchObject({ status: 'open', auto_advance: false })
    await world.moves('free')
    await world.jump(endOf(subscription))
    await world.later(HOUR)
    expect(await world.plan()).toMatchObject({ id: 'free', owes: false })
    expect((await world.checkout('pro')).status).toBe(200)
    expect(sold.status).toBe('active')
    expect(bill).toMatchObject({ status: 'open', auto_advance: false, pre_payment_credit_notes_amount: 0 })
  })

  test('a year that ends owes its extra emails still', async () => {
    const world = await worldOf(kind)
    const subscription = await world.spends('starter', 50_000, 'year')
    world.stripe.declines = true
    await world.jump(endOf(subscription, STRIPE_USAGE_TYPES.METERED))
    await world.later(HOUR)
    expect(await world.plan()).toMatchObject({ id: 'starter', owes: true, onHold: null })
    expect((await world.moves('free')).body).toMatchObject({ starts: 'renewal' })
    const ends = endOf(subscription)
    while (world.stripe.nextAt()! < ends) await world.onward()
    await world.jump(ends)
    expect(subscription.status).toBe('canceled')
    expect((await world.plan()).id).toBe('free')
    expect(world.code(await world.checkout('starter'))).toEqual([409, 'plan_overdue'])
    const owed = world.stripe.invoices.filter(({ status }) => status === 'open')
    expect(owed.map(({ amount_due }) => amount_due)).toEqual([extraOf(50)])
  })

  test('a month stays unpaid when the one after it is paid', async () => {
    const world = await worldOf(kind)
    const subscription = await world.buys('pro')
    world.stripe.declines = true
    await world.jump(endOf(subscription))
    await world.later(HOUR)
    const [, missed] = world.stripe.invoices
    const held = { id: 'free', onHold: { id: 'pro' } }
    expect(await world.plan()).toMatchObject(held)
    world.stripe.declines = false
    await world.jump(endOf(subscription))
    await world.later(HOUR)
    expect(world.stripe.invoices.map(({ status }) => status)).toEqual(['paid', 'open', 'paid'])
    expect(subscription.status).toBe('active')
    expect(await world.plan()).toMatchObject(held)
    world.stripe.settles(missed!.id)
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'pro', onHold: null })
  })

  test('extra emails alone never end a plan that is paid for, however late they are', async () => {
    const world = await worldOf(kind)
    const subscription = await world.spends('starter', 50_000, 'year')
    world.stripe.declines = true
    await world.jump(endOf(subscription, STRIPE_USAGE_TYPES.METERED))
    await world.later(HOUR)
    world.stripe.gives(subscription.id, 'unpaid')
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'starter', owes: true, onHold: null, stopsAtLimit: true })
    expect(subscription.status).toBe('unpaid')
    world.stripe.settles(world.stripe.invoices.at(-1)!.id)
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'starter', owes: false, stopsAtLimit: false })
    expect(subscription.status).toBe('active')
  })

  test('an invoice the payment service could not finish is told to the log', async () => {
    const world = await worldOf(kind)
    const { id, customer } = await world.buys('pro')
    const object = {
      id: 'in_stuck',
      object: 'invoice',
      customer,
      parent: { subscription_details: { subscription: id } },
      last_finalization_error: { code: 'customer_tax_location_invalid' },
    }
    const answer = await world.post({ id: 'evt_stuck', type: 'invoice.finalization_failed', data: { object } })
    expect(answer.status).toBe(200)
    expect(errorsOf('billing_invoice_stuck')).toEqual([
      { invoiceId: 'in_stuck', code: 'customer_tax_location_invalid', workspaceId: WORKSPACE },
    ])
    expect((await world.plan()).id).toBe('pro')
  })
})

describe.each(Object.keys(STORES))('another card, on the %s store', (kind) => {
  test('is the card of the plan from then on, and pays what was open', async () => {
    const world = await worldOf(kind)
    const subscription = await world.buys('pro')
    subscription.default_payment_method = FAKE_STRIPE_BAD_CARD
    await world.jump(endOf(subscription))
    await world.later(HOUR)
    expect((await world.plan()).onHold).toMatchObject({ id: 'pro' })
    world.stripe.cards(subscription.customer, 'pm_new')
    await world.deliver()
    expect(subscription).toMatchObject({ default_payment_method: 'pm_new', status: 'active' })
    expect(await world.plan()).toMatchObject({ id: 'pro', onHold: null })
    expect(world.charged()).toEqual([pro.priceCents, pro.priceCents])
  })

  test('pays for a planned plan too', async () => {
    const world = await worldOf(kind)
    const subscription = await world.buys('max')
    await world.moves('starter')
    world.stripe.cards(subscription.customer, 'pm_new')
    await world.deliver()
    expect(subscription.default_payment_method).toBe('pm_new')
    expect((await world.plan()).next).toMatchObject({ id: 'starter' })
    await world.jump(endOf(subscription))
    await world.later(HOUR)
    expect(subscription.default_payment_method).toBe('pm_new')
    expect(world.charged()).toEqual([max.priceCents, starter.priceCents])
  })

  test('that is refused as well leaves the bill open, and the event is taken', async () => {
    const world = await worldOf(kind)
    const subscription = await world.buys('pro')
    world.stripe.declines = true
    await world.jump(endOf(subscription))
    await world.later(HOUR)
    world.stripe.cards(subscription.customer, 'pm_new')
    expect((await world.deliver())[0]).toBe('ignored')
    expect(subscription).toMatchObject({ default_payment_method: 'pm_new', status: 'past_due' })
    expect((await world.plan()).onHold).toMatchObject({ id: 'pro' })
    expect(warningsOf('billing_invoice_still_open')).toHaveLength(1)
  })

  test.each([503, 429, 401])('that cannot be charged just now (%p) is charged with the next delivery', async (status) => {
    const world = await worldOf(kind)
    const subscription = await world.buys('pro')
    world.stripe.declines = true
    await world.jump(endOf(subscription))
    await world.later(HOUR)
    world.stripe.declines = false
    world.stripe.cards(subscription.customer, 'pm_new')
    const [event] = world.stripe.told()
    const back = world.fails(/^POST \/v1\/invoices\/[^/]+\/pay$/, status)
    expect((await world.post(event!)).status).toBe(503)
    expect((await world.plan()).onHold).toMatchObject({ id: 'pro' })
    expect(warningsOf('billing_invoice_still_open')).toEqual([])
    back()
    expect((await world.post(event!)).status).toBe(200)
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'pro', onHold: null })
    expect(world.charged()).toEqual([pro.priceCents, pro.priceCents])
  })

  test('that was taken away leaves the plan the one it has', async () => {
    const world = await worldOf(kind)
    const subscription = await world.buys('pro')
    const card = subscription.default_payment_method
    const [customer] = world.stripe.customers
    customer!.invoice_settings.default_payment_method = null
    world.stripe.calls.length = 0
    const data = { object: { id: customer!.id, object: 'customer' }, previous_attributes: { invoice_settings: { default_payment_method: card } } }
    expect((await world.post({ id: 'evt_card', type: 'customer.updated', data })).status).toBe(200)
    expect(world.stripe.calls.map(({ method, path }) => `${method} ${path}`)).toEqual([`GET /v1/customers/${customer!.id}`])
    expect(subscription.default_payment_method).toBe(card)
  })

  test('of a customer who is gone since is told late and changes nothing', async () => {
    const world = await worldOf(kind)
    const { customer } = await world.buys('pro')
    await (await stripeClientOf(world.stripe.key)).customers.del(customer)
    await world.deliver()
    world.stripe.calls.length = 0
    const data = { object: { id: customer, object: 'customer' }, previous_attributes: { invoice_settings: { default_payment_method: 'pm_old' } } }
    expect((await world.post({ id: 'evt_late', type: 'customer.updated', data })).status).toBe(200)
    expect(world.stripe.calls.map(({ method, path }) => `${method} ${path}`)).toEqual([`GET /v1/customers/${customer}`])
  })

  test('is left to the payment service where that sells the plan itself', async () => {
    const world = await stripeWorld(kind, 'managed')
    const subscription = await world.buys('pro')
    world.stripe.calls.length = 0
    world.stripe.cards(subscription.customer, 'pm_new')
    expect(await world.deliver()).toEqual(['ignored'])
    expect(world.stripe.calls.filter(({ method }) => method !== 'GET')).toEqual([])
  })

  test('is all that is looked at: another name or address of the customer asks nothing', async () => {
    const world = await worldOf(kind)
    const { customer } = await world.buys('pro')
    world.stripe.calls.length = 0
    for (const before of [undefined, { name: 'Before' }, { invoice_settings: { footer: null } }]) {
      const data = { object: { id: customer, object: 'customer' }, previous_attributes: before }
      expect((await world.post({ id: 'evt_name', type: 'customer.updated', data })).body.outcome).toBe('ignored')
    }
    expect(world.stripe.calls).toEqual([])
  })
})

describe.each(Object.keys(STORES))('a new billing address, on the %s store', (kind) => {
  const addressed = (world: Awaited<ReturnType<typeof worldOf>>, billingEmail: string) =>
    world.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { billingEmail })

  test('is the address of the customer at once, and the plan is left alone', async () => {
    const world = await worldOf(kind)
    await world.buys('pro')
    const [customer] = world.stripe.customers
    world.stripe.calls.length = 0
    expect((await addressed(world, 'Money@Acme.test')).body.billingEmail).toBe('money@acme.test')
    expect(customer!.email).toBe('money@acme.test')
    expect(world.stripe.calls.map(({ method, path }) => `${method} ${path}`)).toEqual([
      `GET /v1/customers/${customer!.id}`,
      `POST /v1/customers/${customer!.id}`,
    ])
    expect(await world.deliver()).toEqual(['ignored'])
    expect((await world.plan()).id).toBe('pro')
    world.stripe.calls.length = 0
    expect((await addressed(world, 'money@acme.test')).status).toBe(200)
    expect((await world.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { name: 'Acme Labs' })).status).toBe(200)
    expect(world.stripe.calls).toEqual([])
  })

  test('is not saved while the payment service cannot be asked', async () => {
    const world = await worldOf(kind)
    await world.page('pro')
    const { billingEmail } = await world.row()
    world.stripe.down = true
    expect(code(await addressed(world, 'money@acme.test'))).toEqual([503, 'billing_unreachable'])
    expect((await world.row()).billingEmail).toBe(billingEmail)
    world.stripe.down = false
    expect((await addressed(world, 'money@acme.test')).status).toBe(200)
    expect(world.stripe.customers[0]!.email).toBe('money@acme.test')
  })

  test('asks nothing where there is no customer, and is saved when the customer is gone', async () => {
    const world = await worldOf(kind)
    expect((await addressed(world, 'first@acme.test')).status).toBe(200)
    expect(world.stripe.calls).toEqual([])
    await world.page('pro')
    expect(world.stripe.customers[0]!.email).toBe('first@acme.test')
    world.stripe.customers[0]!.deleted = true
    expect((await addressed(world, 'second@acme.test')).status).toBe(200)
    await world.page('pro')
    expect(world.stripe.customers.map(({ email }) => email)).toEqual(['first@acme.test', 'second@acme.test'])
  })

  test('leaves no picture behind when it is not saved', async () => {
    const world = await worldOf(kind)
    await world.page('pro')
    const files = memoryFiles()
    const put = spyOn(files, 'put')
    const context = await world.owned({ files, apiUrl: 'https://api.opensend.test' })
    const saves = () => updateWorkspace(context, { image: FAKE_IMAGE_WEBP, billingEmail: 'money@acme.test' })
    world.stripe.down = true
    await expect(saves()).rejects.toMatchObject({ code: 'billing_unreachable' })
    const [key] = put.mock.calls[0]!
    expect(await files.get(key)).toBeNull()
    expect((await world.row()).image ?? null).toBeNull()
    world.stripe.down = false
    await saves()
    expect((await world.row()).image).toBe(key)
    expect(await files.get(key)).not.toBeNull()
  })

  test('that was changed elsewhere is taken along by the next checkout', async () => {
    const world = await worldOf(kind)
    await world.page('pro')
    await world.store.adjust('workspaces', WORKSPACE, WORKSPACE, { at: Date.now(), set: { billingEmail: 'late@acme.test' } })
    await world.page('starter')
    expect(world.stripe.customers.map(({ email }) => email)).toEqual(['late@acme.test'])
  })
})

describe.each(Object.keys(STORES))('the price for extra emails beside a yearly plan, on the %s store', (kind) => {
  const itemsAsked = (world: { stripe: { calls: { method: string; path: string }[] } }) =>
    world.stripe.calls.filter(({ method, path }) => method === 'POST' && path === '/v1/subscription_items')

  test('is added once, however many events ask for it at once', async () => {
    const world = await worldOf(kind)
    const subscription = world.stripe.pays(await world.page('pro', 'year'))
    const events = world.stripe.told()
    await Promise.all(events.map((event) => world.post(event)))
    await world.deliver()
    expect(subscription.items.data.map(({ price }) => price.lookup_key)).toEqual(['plan_pro_year', 'extra_emails_pro'])
  })

  test('is not added a second time when a failure was told after it was done', async () => {
    const world = await worldOf(kind)
    const subscription = world.stripe.pays(await world.page('pro', 'year'))
    world.stripe.breaks.push('POST /v1/subscription_items')
    world.stripe.drops.push('POST /v1/subscription_items')
    const [event] = world.stripe.told()
    expect((await world.post(event!)).status).toBe(200)
    await world.deliver()
    expect(subscription.items.data.map(({ price }) => price.lookup_key)).toEqual(['plan_pro_year', 'extra_emails_pro'])
    expect(new Set(itemsAsked(world).map((call) => (call as { once?: string }).once)).size).toBe(1)
  })

  test('is asked for again after a refusal that was kept', async () => {
    const world = await worldOf(kind)
    const subscription = world.stripe.pays(await world.page('pro', 'year'))
    const extra = world.stripe.prices.find(({ lookup_key }) => lookup_key === 'extra_emails_pro')!
    extra.active = false
    const [event] = world.stripe.told()
    expect((await world.post(event!)).status).toBe(503)
    expect((await world.plan()).id).toBe('pro')
    extra.active = true
    expect((await world.post(event!)).status).toBe(200)
    expect(subscription.items.data.map(({ price }) => price.lookup_key)).toEqual(['plan_pro_year', 'extra_emails_pro'])
    expect(new Set(itemsAsked(world).map((call) => (call as { once?: string }).once)).size).toBe(2)
  })
})

describe.each(Object.keys(STORES))('an event that changes no plan, on the %s store', (kind) => {
  test('is taken and asks nothing when it is about an invoice of no plan', async () => {
    const world = await worldOf(kind)
    const { customer } = await world.buys('pro')
    world.stripe.calls.length = 0
    const data = { object: { id: 'in_by_hand', object: 'invoice', customer, parent: null } }
    expect((await world.post({ id: 'evt_hand', type: 'invoice.paid', data })).body.outcome).toBe('ignored')
    expect(world.stripe.calls).toEqual([])
  })

  test('is taken when it is about a subscription somebody sold by hand', async () => {
    const world = await worldOf(kind)
    const { sold } = soldByHand(world.stripe, await world.buys('pro'))
    const { plan } = await world.row()
    world.stripe.gives(sold.id, 'past_due')
    expect(await world.deliver()).toEqual(['ignored'])
    expect((await world.row()).plan).toEqual(plan)
    expect(logs).toEqual({ error: [], warn: [] })
  })

  test('is told to the log when it is about a price of ours that says no plan', async () => {
    const world = await worldOf(kind)
    const subscription = await world.buys('pro')
    const [plan] = subscription.items.data
    plan!.price = { ...plan!.price, metadata: {} }
    world.stripe.gives(subscription.id, 'active')
    expect(await world.deliver()).toEqual(['ignored'])
    expect(warningsOf('billing_plan_unknown')).toMatchObject([{ subscriptionId: subscription.id, workspaceId: WORKSPACE }])
    expect((await world.plan()).id).toBe('pro')
  })

  test('leaves a plan alone that is being planned in the same moment', async () => {
    const world = await worldOf(kind)
    const subscription = await world.buys('max')
    const client = await stripeClientOf(world.stripe.key)
    const { id } = await client.subscriptionSchedules.create({ from_subscription: subscription.id })
    world.stripe.gives(subscription.id, 'active')
    await world.deliver()
    expect(subscription.schedule).toBe(id)
  })
})

describe.each(Object.keys(STORES))('a yearly plan with no price for its extra emails, on the %s store', (kind) => {
  test('works, and the log says what is missing', async () => {
    const world = await worldOf(kind)
    const url = await world.page('pro', 'year')
    world.stripe.prices.splice(world.stripe.prices.findIndex(({ lookup_key }) => lookup_key === 'extra_emails_pro'), 1)
    await world.later(11 * MINUTE)
    world.stripe.pays(url)
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'pro', interval: 'year' })
    expect(warningsOf('billing_extra_price_missing')[0]).toEqual({ planId: 'pro' })
  })
})

describe.each(Object.keys(STORES))('a workspace that is made by its payment, on the %s store', (kind) => {
  const paidFor = (extra: Partial<DashboardBillingChange> = {}): DashboardBillingChange => ({
    workspaceId: 'ws_new',
    subscriptionId: 'sub_new',
    customerId: 'cus_new',
    toldAt: Date.now(),
    planId: 'pro',
    interval: 'month',
    active: true,
    renewsAt: Date.now() + 30 * 24 * HOUR,
    order: { userId: 'user_ada', memberId: 'mem_new', name: 'New' },
    ...extra,
  })
  const signedUp = async (world: Awaited<ReturnType<typeof worldOf>>, set: object = {}) => {
    const owner = (await world.members()).find(({ role }) => role === 'owner')!
    await world.store.adjust('members', WORKSPACE, owner.id, { at: Date.now(), set: { userId: 'user_ada', ...set } })
  }
  const seats = async (world: Awaited<ReturnType<typeof worldOf>>) =>
    (await world.store.list('members', { workspaceId: 'ws_new', limit: 10, offset: 0 })).rows as DashboardMemberRow[]

  test('is not made for somebody who deleted their account meanwhile, and the log says who paid', async () => {
    const world = await worldOf(kind)
    expect(await settleBillingChange(world.store, world.ports(), paidFor())).toBe(false)
    expect(await world.store.get('workspaces', 'ws_new', 'ws_new')).toBeNull()
    expect(warningsOf('billing_order_orphaned')).toEqual([{ workspaceId: 'ws_new' }])
    expect(errorsOf('billing_workspace_gone')).toEqual([{ workspaceId: 'ws_new', subscriptionId: 'sub_new' }])
  })

  test.each([true, false])('keeps whether its owner has a second step: %p', async (twoFactor) => {
    const world = await worldOf(kind)
    await signedUp(world, { twoFactor })
    await settleBillingChange(world.store, world.ports(), paidFor())
    expect((await seats(world)).map((seat) => [seat.id, seat.twoFactor])).toEqual([['mem_new', twoFactor]])
  })

  test('is called by its id where the name has no letter in it', async () => {
    const world = await worldOf(kind)
    await signedUp(world)
    const order = { userId: 'user_ada', memberId: 'mem_new', name: '***' }
    await settleBillingChange(world.store, world.ports(), paidFor({ order }))
    expect(await world.store.get('workspaces', 'ws_new', 'ws_new')).toMatchObject({ name: '***', slug: 'ws_new' })
  })

  test.each([false, true])('has the picture that was ordered with it, and counts it once, told twice at once: %p', async (atOnce) => {
    const world = await worldOf(kind)
    await signedUp(world)
    const files = memoryFiles()
    const context = await world.owned({ files, apiUrl: 'https://api.opensend.test' })
    const { id } = await createWorkspace(context, { name: 'Second', image: FAKE_IMAGE_WEBP, planId: 'pro', interval: 'month' })
    const change = paidFor({ workspaceId: id, order: undefined })
    const told = (toldAt: number) => settleBillingChange(world.store, context.ports, { ...change, toldAt })
    const first = told(Date.now())
    if (!atOnce) await first
    await Promise.all([first, told(Date.now() + 1)])
    const row = (await world.store.get('workspaces', id, id))!
    expect(await files.get(row.image!)).not.toBeNull()
    expect(row.usage.storage).toBe(Buffer.from(FAKE_IMAGE_WEBP, 'base64').byteLength)
  })

  test('is called ready once, also when the event that makes it breaks off halfway and is posted again', async () => {
    const world = await worldOf(kind)
    await signedUp(world)
    const { id } = await createWorkspace(await world.owned(), { name: 'Second', planId: 'pro', interval: 'month' })
    const change = paidFor({ workspaceId: id, order: undefined })
    const breaksOff = new Proxy(world.store, {
      get: (target, name) => {
        const value: unknown = Reflect.get(target, name)
        if (typeof value !== 'function') return value
        return (...asked: unknown[]) =>
          name === 'amend' && asked[0] === 'workspaces'
            ? Promise.reject(new Error('D1_ERROR: Network connection lost.'))
            : value.apply(target, asked)
      },
    })
    await expect(settleBillingChange(breaksOff, world.ports(), change)).rejects.toThrow('Network connection lost')
    expect((await world.store.get('workspaces', id, id))?.name).toBe('Second')
    world.mails.length = 0
    await settleBillingChange(world.store, world.ports(), change)
    await settleBillingChange(world.store, world.ports(), { ...change, toldAt: Date.now() + 1 })
    expect(await world.store.get('workspace_orders', id, id)).toBeNull()
    for (let run = 0; run < 3; run += 1) await sendDueNotices(world.store, world.ports())
    expect(world.mails.map(({ subject }) => subject)).toEqual(['Your new workspace Second is ready'])
  })

  test('does not get back whoever ordered it, once somebody else owns it', async () => {
    const world = await worldOf(kind)
    await signedUp(world)
    await settleBillingChange(world.store, world.ports(), paidFor())
    const grace = { id: 'user_grace', name: 'Grace', email: 'grace@example.com', image: null, twoFactor: false }
    await world.store.insert('members', ownerOf(world.ports(), grace, 'ws_new', 'mem_grace'))
    await world.store.remove('members', 'ws_new', 'mem_new')
    await settleBillingChange(world.store, world.ports(), paidFor({ toldAt: Date.now() + 1 }))
    expect((await seats(world)).map(({ id }) => id)).toEqual(['mem_grace'])
  })

  test('is no longer looked for once it is over, nor for a reading that came too late', async () => {
    const world = await worldOf(kind)
    expect(await settleBillingChange(world.store, world.ports(), paidFor({ active: false, ended: true }))).toBe(false)
    const first = world.stripe.pays(await world.page('pro'))
    await world.deliver()
    const early = paidFor({ workspaceId: WORKSPACE, subscriptionId: first.id, toldAt: Date.now() - HOUR, order: undefined })
    expect(await settleBillingChange(world.store, world.ports(), early)).toBe(false)
    expect(errorsOf('billing_workspace_gone')).toEqual([])
  })
})

describe.each(Object.keys(STORES))('who has what, on the %s store', (kind) => {
  test.each<[DashboardActorKind, boolean]>([['session', true], ['demo', true], ['key', false]])(
    'a %s looks at another plan: %p',
    async (actorKind, may) => {
      const world = await worldOf(kind)
      await world.buys('pro')
      const context = await world.owned()
      const looks = inspectPlanChange({ ...context, actor: { ...context.actor, kind: actorKind } }, { planId: 'max', interval: 'month' })
      if (may) expect(await looks).toMatchObject({ planId: 'max', starts: 'now' })
      else await expect(looks).rejects.toMatchObject({ code: 'forbidden' })
    },
  )

  test.each<[string, DashboardMemberRole | null, DashboardPlanId, string]>([
    ['Free for somebody with no other workspace', null, 'free', 'free'],
    ['no plan at all for the owner of another free one, since a person has one', 'owner', 'free', 'none'],
    ['Free for the owner of another one that is paid for', 'owner', 'pro', 'free'],
    ['Free for somebody who only works in another free one', 'admin', 'free', 'free'],
  ])('a plan that ends leaves %s', async (_name, role, planId, left) => {
    const world = await worldOf(kind)
    const owner = (await world.members()).find((member) => member.role === 'owner')!
    await world.store.adjust('members', WORKSPACE, owner.id, { at: Date.now(), set: { userId: 'user_ada' } })
    if (role) {
      const user = { id: 'user_ada', name: owner.name, email: owner.email, image: null, twoFactor: false }
      const { id, name, limits } = DASHBOARD_PLANS[planId]
      const opened = { id: 'ws_two', name: 'Two', slug: 'two', image: null, named: true, plan: { id, name, limits } }
      await world.store.insert('workspaces', openedWorkspace(world.ports(), user, opened))
      await world.store.insert('members', { ...ownerOf(world.ports(), user, 'ws_two', 'mem_two'), role })
    }
    expect((await unpaidPlanOf(world.store, await world.row())).id).toBe(left)
  })
})
