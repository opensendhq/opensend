import { setSystemTime } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { billingSynced } from '#api/lib/dashboard/billing-sync'
import { stripeBilling } from '#api/lib/dashboard/billing-stripe'
import { reportExtraEmails } from '#api/lib/dashboard/extra-emails'
import { settleEmails, takeEmails } from '#api/lib/dashboard/plan-usage'
import { dashboardPlatform } from '#api/lib/dashboard/platform'
import { dashboardPorts, platformPortsOf } from '#api/lib/dashboard/ports'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { stripeClientOf } from '#api/lib/dashboard/stripe-read'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { fakePlatform } from '#api/testing/fake-platform'
import { fakeStripe } from '#api/testing/fake-stripe'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardEnv,
  DashboardPorts,
  DashboardStore,
  DashboardSystemMail,
} from '#api/types/interfaces/dashboard'
import type { DashboardBillingInterval, DashboardPlanId } from '#api/types/types/dashboard-sets'

export const ORIGIN = 'http://localhost'
export const APP = 'https://app.opensend.test'
export const HOOK = `https://api.opensend.test${API_PATHS.DASHBOARD_HOOK_STRIPE}`
export const WORKSPACE = 'ws_demo'
export const TAB = `${APP}/settings?tab=billing&workspace=${WORKSPACE}`
export const PAYMENTS_TAB = `${APP}/settings?tab=billing&view=payments&workspace=${WORKSPACE}`
export const SENDER = 'Acme <hello@mail.example.com>'
const OWNER = 'nm_live_owner'
const network = globalThis.fetch

export const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(Date.now())),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(Date.now())),
}

export const networkBack = (): void => {
  globalThis.fetch = network
  setSystemTime()
}

export const filled = async (stripe: ReturnType<typeof fakeStripe>, said: string[] = []) => {
  await billingSynced(
    await stripeClientOf(stripe.key),
    { apply: true, reprice: false, connects: true, hook: HOOK, tax: '' },
    (line) => said.push(line),
  )
  stripe.calls.length = 0
  return said
}

export const stripeWorld = async (
  kind: string = 'memory',
  tax: string = '',
  through: (store: DashboardStore) => DashboardStore = (store) => store,
) => {
  const store = STORES[kind]!()
  const line = through(store)
  const stripe = fakeStripe()
  globalThis.fetch = stripe.fetcher
  await filled(stripe)
  const env: DashboardEnv = {
    DASHBOARD_DEMO: 'on',
    COOKIE_DOMAIN: 'localhost',
    STRIPE_SECRET_KEY: stripe.key,
    STRIPE_WEBHOOK_SECRET: stripe.hookSecret,
    STRIPE_TAX: tax,
    NEXTMAIL_API_KEY: OWNER,
    NEXTMAIL_API_URL: 'https://platform.test',
    API_URL: 'https://api.opensend.test',
    AUTH_SECRET: 'a secret that is long enough to seal with',
  }
  const mailer = fakePlatform(OWNER, Date.now)
  const base = dashboardPorts()
  const platform = dashboardPlatform(env, store, base, { fetcher: mailer.fetcher, maxRetries: 0 })
  const mails: DashboardSystemMail[] = []
  const naps: number[] = []
  const ports = (): DashboardPorts => ({
    ...base,
    sleep: async (ms) => {
      naps.push(ms)
      const at = Date.now()
      await base.sleep(Math.ceil(ms / 50))
      if (Date.now() === at) setSystemTime(at + ms)
    },
    ...platformPortsOf(platform, env),
    billing: stripeBilling(env),
    appUrl: APP,
    mail: async (mail) => {
      mails.push(mail)
      return { accepted: true, detail: '' }
    },
  })
  const app = dashboardGroupApp({ store: () => line, ports, auth: () => null, platform: () => platform })
  const call = async (method: string, path: string, body?: unknown, key?: string) => {
    const answer = await app.fetch(
      new Request(`${ORIGIN}${path}`, {
        method,
        headers: {
          ...(body === undefined ? {} : { 'content-type': 'application/json' }),
          ...(key ? { authorization: `Bearer ${key}` } : {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      env,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  const post = async (event: object, secret?: string, at?: number) => {
    const { raw, headers } = stripe.posted(event, secret, at)
    const answer = await app.fetch(
      new Request(`${ORIGIN}${API_PATHS.DASHBOARD_HOOK_STRIPE}`, { method: 'POST', headers, body: raw }),
      env,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  const deliver = async (order: (events: object[]) => object[] = (events) => events): Promise<string[]> => {
    const outcomes: string[] = []
    for (let events = stripe.told(); events.length > 0; events = stripe.told()) {
      const wanted = new Set(stripe.hooks.flatMap(({ enabled_events }) => enabled_events as string[]))
      for (const event of order(events.filter(({ type }) => wanted.has(type)))) {
        const { status, body } = await post(event)
        if (status !== 200) throw new Error(`an event was answered with ${status}: ${JSON.stringify(body)}`)
        outcomes.push(body.outcome)
      }
    }
    return outcomes
  }
  const plan = async () => (await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.plan
  const row = async () => (await store.get('workspaces', WORKSPACE, WORKSPACE))!
  const workspace = async () => (await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body
  const send = (to: string | string[], extra: Record<string, unknown> = {}) =>
    call('POST', API_PATHS.DASHBOARD_EMAILS, { from: SENDER, to, subject: 'Hello', text: 'Hello', ...extra })
  const used = async (usage: Record<string, number>) => {
    await workspace()
    await store.adjust('workspaces', WORKSPACE, WORKSPACE, {
      at: Date.now(),
      set: Object.fromEntries(Object.entries(usage).map(([id, count]) => [`usage.${id}`, count])),
    })
  }
  const checkout = (planId: DashboardPlanId, interval: DashboardBillingInterval = 'month') =>
    call('POST', API_PATHS.DASHBOARD_BILLING_CHECKOUT, { planId, interval })
  const buys = async (planId: DashboardPlanId, interval: DashboardBillingInterval = 'month') => {
    const { id } = stripe.pays((await checkout(planId, interval)).body.url)
    await deliver()
    return stripe.subscriptions.find((subscription) => subscription.id === id)!
  }
  const preview = (planId: string, interval: string = 'month') =>
    call('GET', `${API_PATHS.DASHBOARD_BILLING_CHANGE}?planId=${planId}&interval=${interval}`)
  const moves = async (planId: string, interval: string = 'month', dueCents?: number) => {
    const answer = await call('POST', API_PATHS.DASHBOARD_BILLING_CHANGE, { planId, interval, dueCents })
    await deliver()
    return answer
  }
  const jump = async (at: number) => {
    setSystemTime(at)
    stripe.turns()
    await reportExtraEmails(store, ports())
    await deliver()
  }
  const fails = (name: RegExp, status: number = 503): (() => void) => {
    const inner = globalThis.fetch
    const type = status < 500 ? 'invalid_request_error' : 'api_error'
    globalThis.fetch = Object.assign(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const request = new Request(input, init)
        if (!name.test(`${request.method} ${new URL(request.url).pathname}`)) return inner(request)
        const headers = { 'content-type': 'application/json', 'stripe-should-retry': 'false' }
        return new Response(JSON.stringify({ error: { type, message: 'x' } }), { status, headers })
      },
      { preconnect: () => undefined },
    )
    return () => {
      globalThis.fetch = inner
    }
  }
  const sends = async (count: number, sent: number = count) => {
    const taking = await takeEmails(store, ports(), WORKSPACE, 'transactional', count)
    if (taking) await settleEmails(store, ports(), taking, sent)
    return taking !== null
  }
  const onward = async () => {
    const at = stripe.nextAt()
    if (at === null) throw new Error('nothing is ahead')
    await jump(at)
    return at
  }
  return {
    app, buys, call, checkout, deliver, env, fails, jump, line, mailer, mails, moves, naps, onward,
    plan, ports, post, preview, row, send, sends, store, stripe, used, workspace,
  }
}
