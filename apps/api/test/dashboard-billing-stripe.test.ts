import { afterEach, describe, expect, setSystemTime, spyOn, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import { stripeBilling } from '#api/lib/dashboard/billing-stripe'
import { checkoutLookOf } from '#api/lib/dashboard/checkout-look'
import { stripeSigned } from '#api/lib/dashboard/stripe-signature'
import { subscriptionToldOf } from '#api/lib/dashboard/stripe-subscription'
import type {
  DashboardBillingPort,
  DashboardCheckoutRequest,
  DashboardPlanMoveRequest,
} from '#api/types/interfaces/dashboard'
import { Stripe } from 'stripe'
import { networkBack, stripeWorld, WORKSPACE } from '#api-test/stripe-world'

const SECRET = 'whsec_a_signing_secret_that_is_long_enough'
const NOW = Date.UTC(2026, 11, 30, 12)
const RAW = JSON.stringify({ id: 'evt_1', type: 'invoice.paid', data: { object: { id: 'in_1' } } })
const seconds = (at: number): number => Math.floor(at / 1000)

const official = (at: number, secret: string = SECRET, payload: string = RAW): Promise<string> =>
  Stripe.webhooks.generateTestHeaderStringAsync({
    payload,
    secret,
    timestamp: seconds(at),
    cryptoProvider: Stripe.createSubtleCryptoProvider(),
  })

afterEach(networkBack)

describe('the signature of an event', () => {
  test("is taken as Stripe's own library makes it", async () => {
    expect(await stripeSigned(SECRET, RAW, await official(NOW), NOW)).toBe(true)
    expect(await stripeSigned(SECRET, 'Grüße, 你好 {"a":1}', await official(NOW, SECRET, 'Grüße, 你好 {"a":1}'), NOW)).toBe(true)
  })

  test('is taken for five minutes, whichever clock is ahead', async () => {
    const header = await official(NOW)
    const cases: [number, boolean][] = [[299_000, true], [-299_000, true], [301_000, false], [-301_000, false]]
    for (const [apart, taken] of cases) {
      expect([apart, await stripeSigned(SECRET, RAW, header, NOW + apart)]).toEqual([apart, taken])
    }
  })

  test('is taken while a secret is being changed, when the event is signed with both', async () => {
    const [time, fresh] = (await official(NOW)).split(',')
    const old = (await official(NOW, 'whsec_the_secret_from_before_the_change')).split(',')[1]
    expect(await stripeSigned(SECRET, RAW, `${time},${old},${fresh}`, NOW)).toBe(true)
    expect(await stripeSigned(SECRET, RAW, `${time},${old}`, NOW)).toBe(false)
  })

  test('is refused for another text, another time, another secret, an older kind, or when it is not there', async () => {
    const header = await official(NOW)
    const [time, signature] = header.split(',')
    expect(await stripeSigned(SECRET, `${RAW} `, header, NOW)).toBe(false)
    expect(await stripeSigned(SECRET, RAW, `t=${seconds(NOW) + 1},${signature}`, NOW)).toBe(false)
    expect(await stripeSigned(`${SECRET}_`, RAW, header, NOW)).toBe(false)
    expect(await stripeSigned('', RAW, header, NOW)).toBe(false)
    expect(await stripeSigned(SECRET, RAW, `${time},${signature!.replace('v1=', 'v0=')}`, NOW)).toBe(false)
    for (const broken of ['', 't=,v1=', 't=now,v1=x', signature!, time!, 'v1', ',,,']) {
      expect([broken, await stripeSigned(SECRET, RAW, broken, NOW)]).toEqual([broken, false])
    }
  })
})

describe('which subscription an event is about', () => {
  test.each([
    ['a subscription', { object: 'subscription', id: 'sub_1' }],
    ['a paid checkout', { object: 'checkout.session', id: 'cs_1', subscription: 'sub_1' }],
    ['an invoice', { object: 'invoice', id: 'in_1', parent: { subscription_details: { subscription: 'sub_1' } } }],
    ['an invoice with the whole subscription in it', { object: 'invoice', parent: { subscription_details: { subscription: { id: 'sub_1' } } } }],
    ['a schedule', { object: 'subscription_schedule', id: 'sub_sched_1', subscription: 'sub_1' }],
    ['a schedule that was released', { object: 'subscription_schedule', subscription: null, released_subscription: 'sub_1' }],
  ])('%s', (_, object) => {
    expect(subscriptionToldOf({ type: 'any', data: { object } } as never)).toBe('sub_1')
  })

  test.each([[{}], [{ data: {} }], [{ data: { object: { object: 'charge', id: 'ch_1' } } }], [{ data: { object: { object: 'subscription', id: 7 } } }]])(
    'nothing in %p',
    (event) => {
      expect(subscriptionToldOf(event as never)).toBe('')
    },
  )
})

describe('what the port asks the payment service', () => {
  test('is there only with both of its values', () => {
    expect(stripeBilling({})).toBeNull()
    expect(stripeBilling({ STRIPE_SECRET_KEY: 'sk_test_1' })).toBeNull()
    expect(stripeBilling({ STRIPE_WEBHOOK_SECRET: SECRET })).toBeNull()
    expect(stripeBilling({ STRIPE_SECRET_KEY: ' ', STRIPE_WEBHOOK_SECRET: SECRET })).toBeNull()
    expect(stripeBilling({ STRIPE_SECRET_KEY: 'sk_test_1', STRIPE_WEBHOOK_SECRET: SECRET })).not.toBeNull()
  })

  test('goes to one host at one version of its API, with the key, and tells nothing about this machine', async () => {
    const world = await stripeWorld()
    const agents: (string | null)[] = []
    const { fetcher } = world.stripe
    globalThis.fetch = Object.assign(
      (input: RequestInfo | URL, init?: RequestInit) => {
        const headers = new Headers(init?.headers)
        agents.push(headers.get('x-stripe-client-user-agent'), headers.get('x-stripe-client-telemetry'))
        return fetcher(input, init)
      },
      { preconnect: () => undefined },
    )
    await world.buys('pro', 'year')
    await world.call('GET', API_PATHS.DASHBOARD_BILLING_INVOICES)
    await world.call('POST', API_PATHS.DASHBOARD_BILLING_PORTAL)
    const { calls } = world.stripe
    expect(calls.length).toBeGreaterThan(8)
    expect(new Set(calls.map(({ host }) => host))).toEqual(new Set(['api.stripe.com']))
    expect(new Set(calls.map(({ version }) => version))).toEqual(new Set([Stripe.API_VERSION]))
    expect(new Set(calls.map(({ key }) => key))).toEqual(new Set([world.stripe.key]))
    expect(agents.filter((agent) => agent?.includes(process.cwd()) || agent?.includes('platform'))).toEqual([])
  })

  test('the customer gets the billing address and the name of the workspace, and nothing else is told about it', async () => {
    const world = await stripeWorld()
    await world.checkout('pro')
    const row = await world.row()
    const made = world.stripe.calls.find(({ method, path }) => method === 'POST' && path === '/v1/customers')!
    expect(made.form).toEqual({ email: row.billingEmail, name: row.name, metadata: { workspaceId: WORKSPACE } })
  })

  test('the customer gets the address of the person who buys where the workspace has none', async () => {
    const world = await stripeWorld()
    await world.store.adjust('workspaces', WORKSPACE, WORKSPACE, { at: Date.now(), set: { billingEmail: '' } })
    await world.checkout('pro')
    const { rows } = await world.store.list('members', { workspaceId: WORKSPACE, limit: 100, offset: 0 })
    const { email } = world.stripe.customers[0]!
    expect(email).toContain('@')
    expect(rows.find(({ role }) => role === 'owner')!.email).toBe(email!)
  })

  test('nothing for a workspace that never opened a checkout, and nothing to move after one nobody paid', async () => {
    const world = await stripeWorld()
    const answers = async () => [
      (await world.call('GET', API_PATHS.DASHBOARD_BILLING_INVOICES)).body.data,
      (await world.preview('max')).body.error.code,
    ]
    expect(await answers()).toEqual([[], 'not_subscribed'])
    expect((await world.call('POST', API_PATHS.DASHBOARD_BILLING_PORTAL)).body.error.code).toBe('not_subscribed')
    expect(world.stripe.calls).toEqual([])
    await world.checkout('pro')
    expect(await answers()).toEqual([[], 'not_subscribed'])
    expect((await world.call('POST', API_PATHS.DASHBOARD_BILLING_PORTAL)).status).toBe(200)
  })

  test('the invoices that were asked for, and none that is being written or was written off', async () => {
    const world = await stripeWorld()
    const { customer } = await world.buys('pro')
    const wants = ['draft', 'void', 'open', 'uncollectible']
    wants.forEach((status, index) => world.stripe.bills(customer, 1_000 + index, status))
    const { body } = await world.call('GET', API_PATHS.DASHBOARD_BILLING_INVOICES)
    expect(body.data.map(({ amountCents, paid }: any) => [amountCents, paid]).toSorted()).toEqual([
      [1_002, false],
      [1_003, false],
      [DASHBOARD_PLANS.pro.priceCents, true],
    ])
  })

  test('the billing page as we set it up, never as somebody made another one by hand', async () => {
    setSystemTime(NOW)
    const world = await stripeWorld()
    await world.buys('pro')
    const { portals } = world.stripe
    const [ours] = portals
    const opened = async () => {
      const { status, body } = await world.call('POST', API_PATHS.DASHBOARD_BILLING_PORTAL)
      const asked = world.stripe.calls.findLast(({ path }) => path === '/v1/billing_portal/sessions')!
      return [status, body.error?.code ?? asked.form.configuration]
    }
    portals.unshift({ ...ours!, id: 'bpc_by_hand', metadata: {} })
    setSystemTime(NOW + 11 * 60_000)
    expect(await opened()).toEqual([200, ours!.id])
    portals.pop()
    expect(await opened()).toEqual([503, 'billing_unreachable'])
    setSystemTime(NOW + 22 * 60_000)
    expect(await opened()).toEqual([200, undefined])
  })

  test('a workspace keeps its customer, and gets a new one when the service has that one no more', async () => {
    const world = await stripeWorld()
    const customerId = async () => (await world.row()).customerId!
    await world.checkout('pro')
    const first = await customerId()
    await world.checkout('max')
    expect(await customerId()).toBe(first)
    world.stripe.customers.find(({ id }) => id === first)!.deleted = true
    const gone = await world.call('POST', API_PATHS.DASHBOARD_BILLING_PORTAL)
    expect([gone.status, gone.body.error.code]).toEqual([409, 'not_subscribed'])
    expect((await world.checkout('pro')).status).toBe(200)
    const second = await customerId()
    expect(second).not.toBe(first)
    await world.store.adjust('workspaces', WORKSPACE, WORKSPACE, { at: Date.now(), set: { customerId: 'cus_of_another_account' } })
    const { status, body } = await world.checkout('pro')
    expect(status).toBe(200)
    expect(world.stripe.customers.map(({ id }) => id)).toEqual([first, second, await customerId()])
    world.stripe.pays(body.url)
    await world.deliver()
    expect((await world.plan()).id).toBe('pro')
  })

  test('asks for the prices once in ten minutes, and again at once when one is missing', async () => {
    setSystemTime(NOW)
    const world = await stripeWorld()
    const asked = () => world.stripe.calls.filter(({ path }) => path === '/v1/prices').length
    await world.checkout('pro')
    await world.checkout('max')
    expect(asked()).toBe(1)
    setSystemTime(NOW + 11 * 60_000)
    await world.checkout('max')
    expect(asked()).toBe(2)
  })

  test('a request that was dropped while it asked for the prices holds up nobody else', async () => {
    const world = await stripeWorld()
    const { fetch: inner } = globalThis
    let dropped = false
    const never = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      if (!new Request(input, init).url.includes('/v1/prices')) return inner(input, init)
      dropped = true
      return new Promise<Response>(() => undefined)
    }
    globalThis.fetch = Object.assign(never, { preconnect: () => undefined })
    void world.checkout('pro')
    while (!dropped) await Bun.sleep(1)
    globalThis.fetch = inner
    expect((await world.checkout('pro')).status).toBe(200)
  })

  test('a service that is down is said to be, whatever was asked, and nothing is logged that is secret', async () => {
    const world = await stripeWorld()
    await world.buys('pro')
    const logged: string[] = []
    const seen = [spyOn(console, 'warn'), spyOn(console, 'error'), spyOn(console, 'log')]
    for (const spy of seen) spy.mockImplementation((...args: unknown[]) => void logged.push(JSON.stringify(args)))
    world.stripe.down = true
    const port = stripeBilling(world.env) as DashboardBillingPort
    const { customerId, plan } = await world.row()
    const move: DashboardPlanMoveRequest = {
      customerId: customerId!,
      subscriptionId: plan.subscriptionId!,
      planId: 'max',
      interval: 'month',
    }
    const request = { workspaceId: WORKSPACE, email: 'ada@example.com', name: 'Acme' }
    const sale: DashboardCheckoutRequest = {
      ...request,
      customerId: customerId!,
      planId: 'pro',
      interval: 'month',
      returnUrl: 'https://a.test',
      backUrl: 'https://a.test',
      look: checkoutLookOf({ appUrl: null }),
    }
    const answers = await Promise.allSettled([
      port.customer(request),
      port.checkout(sale),
      port.portal(customerId!, 'https://a.test'),
      port.invoices(customerId!),
      port.preview(move),
      port.report({ id: 'use_1', customerId: customerId!, at: Date.now(), count: 1 }),
    ])
    expect(answers.map((answer) => (answer.status === 'rejected' ? answer.reason.code : 'answered'))).toEqual(
      answers.map(() => 'billing_unreachable'),
    )
    for (const spy of seen) spy.mockRestore()
    expect(logged.length).toBeGreaterThan(0)
    expect(logged.join('\n')).not.toContain(world.stripe.key)
    expect(logged.join('\n')).not.toContain(world.stripe.hookSecret)
    expect(logged.join('\n')).not.toContain('ada@example.com')
  }, 30_000)

  test('a key the service does not know is billing that cannot be reached, never a plan for nothing', async () => {
    const world = await stripeWorld()
    world.env.STRIPE_SECRET_KEY = 'sk_test_somebody_else'
    const answer = await world.checkout('pro')
    expect([answer.status, answer.body.error.code]).toEqual([503, 'billing_unreachable'])
    expect((await world.plan()).id).toBe('growth')
  })

  test('sells every paid plan, and not the free one', async () => {
    const port = stripeBilling({ STRIPE_SECRET_KEY: 'sk_test_1', STRIPE_WEBHOOK_SECRET: SECRET })!
    for (const { id, priceCents } of Object.values(DASHBOARD_PLANS)) {
      expect([id, port.sold(id)]).toEqual([id, priceCents > 0])
    }
  })
})
