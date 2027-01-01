import { afterAll, describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join as joinPath } from 'node:path'
import { DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import { DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { checkoutLookOf } from '#api/lib/dashboard/checkout-look'
import type { DashboardBillingChange, DashboardInvoice, DashboardPlanMove } from '#api/types/interfaces/dashboard'
import { Stripe } from 'stripe'

interface Outcome {
  checkout: string
  portal: string
  invoices: DashboardInvoice[]
  bought: DashboardBillingChange
  forged: boolean
  preview: DashboardPlanMove
  moved: DashboardBillingChange
  refused: string
  asked: [string, string, string, string | null][]
}

const API_ROOT = joinPath(import.meta.dir, '..')
const RESULT_MARK = 'BILLING_WORKERD_RESULT '
const STAND_IN = 'https://stand-in.test'
const RETURN_URL = 'https://app.example.test/billing'

const workerdBinary = (): string => {
  const fromApi = createRequire(joinPath(API_ROOT, 'package.json'))
  const fromWrangler = createRequire(fromApi.resolve('wrangler/package.json'))
  const fromMiniflare = createRequire(fromWrangler.resolve('miniflare'))
  return (fromMiniflare('workerd') as { default: string }).default
}

const configured = readFileSync(joinPath(API_ROOT, 'wrangler.dashboard.jsonc'), 'utf8')
const compatibilityDate = /"compatibility_date":\s*"([^"]+)"/.exec(configured)?.[1] ?? ''
const compatibilityFlags = (/"compatibility_flags":\s*\[([^\]]*)\]/.exec(configured)?.[1] ?? '')
  .split(',')
  .map((flag) => flag.trim())
  .filter(Boolean)

const work = mkdtempSync(joinPath(tmpdir(), 'billing-workerd-'))
const source = (path: string): string => JSON.stringify(joinPath(API_ROOT, 'src', path))

const entry = `import { stripeBilling } from ${source('lib/dashboard/billing-stripe.ts')}
import { billingSynced } from ${source('lib/dashboard/billing-sync.ts')}
import { stripeClientOf } from ${source('lib/dashboard/stripe-read.ts')}

const standIn = async (path, body) =>
  (await fetch('${STAND_IN}' + path, { method: 'POST', body: body ?? '' })).json()

export default {
  async test() {
    const { key, secret } = await standIn('/keys')
    await billingSynced(
      await stripeClientOf(key),
      { apply: true, reprice: false, connects: true, hook: 'https://api.example.test/webhooks/stripe', tax: '' },
      () => undefined,
    )
    const port = stripeBilling({ STRIPE_SECRET_KEY: key, STRIPE_WEBHOOK_SECRET: secret })
    const heard = async (events) => {
      let change = null
      for (const { raw, headers } of events) {
        const reading = await port.read(raw, new Headers(headers), (_workspaceId, work) => work())
        await reading.tend?.()
        change = reading.change ?? change
      }
      return change
    }
    const known = { workspaceId: 'ws_1', email: 'ada@example.com', name: 'Ada Lovelace' }
    const customerId = await port.customer(known)
    const checkout = await port.checkout({
      ...known,
      customerId,
      planId: 'pro',
      interval: 'month',
      returnUrl: ${JSON.stringify(RETURN_URL)},
      backUrl: ${JSON.stringify(RETURN_URL)},
      look: ${JSON.stringify(checkoutLookOf({ appUrl: null }))},
    })
    const events = await standIn('/pays', checkout)
    const bought = await heard(events)
    const forged = (await port.read(events[0].raw + ' ', new Headers(events[0].headers))).verified
    const move = { subscriptionId: bought.subscriptionId, planId: 'max', interval: 'month' }
    const preview = await port.preview(move)
    await port.move(move, preview.dueCents, (work) => work())
    const moved = await heard(await standIn('/told'))
    await port.report({ id: 'use_1', customerId, at: Date.now(), count: 3 })
    const portal = await port.portal(customerId, ${JSON.stringify(RETURN_URL)})
    const invoices = await port.invoices(customerId)
    await standIn('/down')
    let refused = ''
    try {
      await port.portal(customerId, ${JSON.stringify(RETURN_URL)})
    } catch (error) {
      refused = String(error && error.code)
    }
    const asked = await standIn('/calls')
    console.log(${JSON.stringify(RESULT_MARK)} + JSON.stringify({ checkout, portal, invoices, bought, forged, preview, moved, refused, asked }))
  },
}
`

const service = `import { fakeStripe } from ${source('testing/fake-stripe.ts')}

let made = null

const signed = (stripe) => stripe.told().map((event) => stripe.posted(event))

const orders = {
  '/keys': (stripe) => ({ key: stripe.key, secret: stripe.hookSecret }),
  '/pays': (stripe, url) => {
    stripe.pays(url)
    return signed(stripe)
  },
  '/told': signed,
  '/down': (stripe) => {
    stripe.down = true
    return {}
  },
  '/calls': (stripe) => stripe.calls.map(({ method, host, path, version }) => [method, host, path, version]),
}

export default {
  async fetch(request) {
    made ??= fakeStripe()
    const url = new URL(request.url)
    if (url.origin !== '${STAND_IN}') return made.fetcher(request)
    return Response.json(orders[url.pathname](made, await request.text()))
  },
}
`

const config = `using Workerd = import "/workerd/workerd.capnp";
const unitTests :Workerd.Config = (
  services = [
    ( name = "billing", worker = .billing ),
    ( name = "service", worker = .service ),
  ],
);
const billing :Workerd.Worker = (
  modules = [( name = "worker", esModule = embed "billing.js" )],
  compatibilityDate = "${compatibilityDate}",
  compatibilityFlags = [${compatibilityFlags.join(', ')}],
  globalOutbound = "service",
);
const service :Workerd.Worker = (
  modules = [( name = "worker", esModule = embed "service.js" )],
  compatibilityDate = "${compatibilityDate}",
  compatibilityFlags = [${compatibilityFlags.join(', ')}],
);
`

writeFileSync(joinPath(work, 'entry.js'), entry)
writeFileSync(joinPath(work, 'stand-in.js'), service)
writeFileSync(joinPath(work, 'config.capnp'), config)

const bundled = (from: string, to: string) =>
  Bun.spawnSync(
    [
      process.execPath,
      'build',
      joinPath(work, from),
      `--outfile=${joinPath(work, to)}`,
      '--target=browser',
      '--format=esm',
      '--conditions=workerd',
      '--conditions=worker',
      '--conditions=browser',
      '--external=node:*',
      '--external=cloudflare:*',
    ],
    { cwd: API_ROOT, stdout: 'pipe', stderr: 'pipe' },
  )

const built = [bundled('entry.js', 'billing.js'), bundled('stand-in.js', 'service.js')]

const ran = built.every(({ success }) => success)
  ? Bun.spawnSync([workerdBinary(), 'test', joinPath(work, 'config.capnp')], {
      stdout: 'pipe',
      stderr: 'pipe',
    })
  : null
const output = ran ? `${ran.stdout.toString()}\n${ran.stderr.toString()}` : ''
const line = output.split('\n').find((each) => each.includes(RESULT_MARK))
const outcome: Outcome | null = line
  ? (JSON.parse(line.slice(line.indexOf(RESULT_MARK) + RESULT_MARK.length)) as Outcome)
  : null

afterAll(() => {
  rmSync(work, { recursive: true, force: true })
})

describe("the payment service's SDK in Cloudflare's own runtime", () => {
  test('the billing port is bundled and runs in workerd', () => {
    expect(compatibilityDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    for (const { success, stderr } of built) expect([success, stderr.toString().includes('error')]).toEqual([true, false])
    expect({ exit: ran?.exitCode, output: ran?.exitCode === 0 ? '' : output.slice(-2000) }).toEqual({
      exit: 0,
      output: '',
    })
    expect(outcome).not.toBeNull()
  })

  test('a plan is bought, and its signed events say so, while a changed one is refused', () => {
    expect(outcome?.checkout).toStartWith('https://')
    expect(outcome?.bought).toMatchObject({ workspaceId: 'ws_1', planId: 'pro', interval: 'month', active: true, ended: false })
    expect(outcome?.forged).toBe(false)
  })

  test('a move to a larger plan is shown, made and told', () => {
    expect(outcome?.preview).toMatchObject({ starts: 'now', currency: 'usd' })
    expect(outcome?.preview.dueCents).toBeGreaterThan(0)
    expect(outcome?.moved).toMatchObject({ planId: 'max', active: true })
  })

  test('the portal and the invoices come back as the service answered', () => {
    expect(outcome?.portal).toStartWith('https://')
    expect(outcome?.invoices.map(({ amountCents, product, paid }) => [amountCents, product, paid])).toEqual([
      [outcome!.preview.dueCents, 'Max', true],
      [DASHBOARD_PLANS.pro.priceCents, 'Pro', true],
    ])
  })

  test('every request goes to one host at the version the library was made for', () => {
    const asked = outcome?.asked ?? []
    expect(asked.length).toBeGreaterThan(20)
    expect(new Set(asked.map(([, host]) => host))).toEqual(new Set(['api.stripe.com']))
    expect(new Set(asked.map(([, , , version]) => version))).toEqual(new Set([Stripe.API_VERSION]))
  })

  test('a service that is down is billing that cannot be reached', () => {
    expect(outcome?.refused).toBe(DASHBOARD_REFUSALS.BILLING_UNREACHABLE)
  })
})
