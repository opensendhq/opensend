import { afterAll, describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import {
  DASHBOARD_BILLING_INTERVALS,
  DASHBOARD_PLAN_IDS,
  DASHBOARD_REFUSALS,
} from '#api/constants/dashboard-sets'
import { POLAR_API_VERSION, POLAR_VERSION_HEADER } from '#api/constants/polar'
import { createRequire } from 'node:module'
import { join as joinPath } from 'node:path'
import { tmpdir } from 'node:os'

interface Asked {
  method: string
  host: string
  path: string
  version: string | null
  agent: string | null
  body: Record<string, unknown> | null
}

interface Invoice {
  id: string
  number: string
  createdAt: number
  amountCents: number
  currency: string
  paid: boolean
  product: string
}

interface Outcome {
  checkout: string
  portal: string
  invoices: Invoice[]
  refused: string
  asked: Asked[]
}

const API_ROOT = joinPath(import.meta.dir, '..')
const RESULT_MARK = 'BILLING_WORKERD_RESULT '
const STAND_IN_HOST = 'stand-in.test'
const POLAR_HOST = 'api.polar.sh'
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

const entry = `import { polarBilling } from ${JSON.stringify(joinPath(API_ROOT, 'src/lib/dashboard/billing-polar.ts'))}

export default {
  async test() {
    const port = polarBilling({ POLAR_ACCESS_TOKEN: 'polar_oat_test', POLAR_PRO_PRODUCT_ID: 'prod_pro' })
    const checkout = await port.checkout({
      workspaceId: 'ws_1',
      planId: ${JSON.stringify(DASHBOARD_PLAN_IDS.PRO)},
      interval: ${JSON.stringify(DASHBOARD_BILLING_INTERVALS.MONTH)},
      email: 'ada@example.com',
      name: 'Ada Lovelace',
      returnUrl: ${JSON.stringify(RETURN_URL)},
    })
    await port.checkout({
      workspaceId: 'ws_2',
      planId: ${JSON.stringify(DASHBOARD_PLAN_IDS.PRO)},
      interval: ${JSON.stringify(DASHBOARD_BILLING_INTERVALS.MONTH)},
      email: 'grace@example.com',
      name: 'Second',
      returnUrl: ${JSON.stringify(RETURN_URL)},
    })
    const portal = await port.portal('ws_1', ${JSON.stringify(RETURN_URL)})
    const invoices = await port.invoices('ws_1')
    await fetch('https://${STAND_IN_HOST}/mode/down')
    let refused = ''
    try {
      await port.portal('ws_1', ${JSON.stringify(RETURN_URL)})
    } catch (error) {
      refused = String(error && error.code)
    }
    const asked = await (await fetch('https://${STAND_IN_HOST}/asked')).json()
    console.log(${JSON.stringify(RESULT_MARK)} + JSON.stringify({ checkout, portal, invoices, refused, asked }))
  },
}
`

const standIn = `let mode = 'up'
const asked = []
const known = { 'grace@example.com': [{ id: 'cus_1', external_id: 'ws_1' }] }
const customersFor = (request, url) =>
  request.method === 'POST'
    ? { id: 'cus_2' }
    : { items: known[url.searchParams.get('email')] ?? [], pagination: { total_count: 1, max_page: 1 } }
const answers = {
  '/v1/checkouts/': { id: 'co_1', url: 'https://polar.example.test/checkout/co_1' },
  '/v1/customer-sessions/': { id: 'cs_1', customer_portal_url: 'https://polar.example.test/portal/cs_1' },
  '/v1/orders/': {
    items: [
      {
        id: 'ord_1',
        invoice_number: 'INV-0001',
        created_at: '2026-12-01T09:30:00Z',
        total_amount: 2000,
        currency: 'usd',
        paid: true,
        product: { id: 'prod_pro', name: 'Pro' },
      },
    ],
    pagination: { total_count: 1, max_page: 1 },
  },
}

export default {
  async fetch(request) {
    const url = new URL(request.url)
    if (url.hostname === ${JSON.stringify(STAND_IN_HOST)}) {
      if (!url.pathname.startsWith('/mode/')) return Response.json(asked)
      mode = url.pathname.slice('/mode/'.length)
      return new Response('ok')
    }
    const text = await request.text()
    asked.push({
      method: request.method,
      host: url.hostname,
      path: url.pathname,
      version: request.headers.get(${JSON.stringify(POLAR_VERSION_HEADER)}),
      agent: request.headers.get('user-agent'),
      body: text ? JSON.parse(text) : null,
    })
    if (mode === 'down') return new Response('down', { status: 503 })
    if (url.pathname === '/v1/customers/') return Response.json(customersFor(request, url))
    const answer = answers[url.pathname]
    return answer
      ? Response.json(answer)
      : Response.json({ error: 'ResourceNotFound', detail: 'Not found' }, { status: 404 })
  },
}
`

const config = `using Workerd = import "/workerd/workerd.capnp";
const unitTests :Workerd.Config = (
  services = [
    ( name = "billing", worker = .billing ),
    ( name = "polar", worker = .polar ),
  ],
);
const billing :Workerd.Worker = (
  modules = [( name = "worker", esModule = embed "billing.js" )],
  compatibilityDate = "${compatibilityDate}",
  compatibilityFlags = [${compatibilityFlags.join(', ')}],
  globalOutbound = "polar",
);
const polar :Workerd.Worker = (
  modules = [( name = "worker", esModule = embed "polar.js" )],
  compatibilityDate = "${compatibilityDate}",
);
`

writeFileSync(joinPath(work, 'entry.js'), entry)
writeFileSync(joinPath(work, 'polar.js'), standIn)
writeFileSync(joinPath(work, 'config.capnp'), config)

const built = Bun.spawnSync(
  [
    process.execPath,
    'build',
    joinPath(work, 'entry.js'),
    `--outfile=${joinPath(work, 'billing.js')}`,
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

const ran = built.success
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
    expect(built.stderr.toString()).not.toContain('error')
    expect(built.success).toBe(true)
    expect({ exit: ran?.exitCode, output: ran?.exitCode === 0 ? '' : output.slice(-2000) }).toEqual({
      exit: 0,
      output: '',
    })
    expect(outcome).not.toBeNull()
  })

  test('a checkout, the portal and the invoices come back as the service answered', () => {
    expect(outcome?.checkout).toBe('https://polar.example.test/checkout/co_1')
    expect(outcome?.portal).toBe('https://polar.example.test/portal/cs_1')
    expect(outcome?.invoices).toEqual([
      {
        id: 'ord_1',
        number: 'INV-0001',
        createdAt: Date.UTC(2026, 11, 1, 9, 30, 0),
        amountCents: 2000,
        currency: 'usd',
        paid: true,
        product: 'Pro',
      },
    ])
  })

  test('every request goes to the service at the dated version, written as its API writes it', () => {
    const asked = outcome?.asked ?? []
    expect(asked.map((each) => [each.method, each.host, each.path, each.version])).toEqual([
      ['GET', POLAR_HOST, '/v1/customers/', POLAR_API_VERSION],
      ['POST', POLAR_HOST, '/v1/checkouts/', POLAR_API_VERSION],
      ['GET', POLAR_HOST, '/v1/customers/', POLAR_API_VERSION],
      ['GET', POLAR_HOST, '/v1/customers/external/ws_2', POLAR_API_VERSION],
      ['POST', POLAR_HOST, '/v1/customers/', POLAR_API_VERSION],
      ['POST', POLAR_HOST, '/v1/checkouts/', POLAR_API_VERSION],
      ['POST', POLAR_HOST, '/v1/customer-sessions/', POLAR_API_VERSION],
      ['GET', POLAR_HOST, '/v1/orders/', POLAR_API_VERSION],
      ['POST', POLAR_HOST, '/v1/customer-sessions/', POLAR_API_VERSION],
    ])
    expect(asked[1]?.body).toMatchObject({
      products: ['prod_pro'],
      external_customer_id: 'ws_1',
      customer_email: 'ada@example.com',
      success_url: RETURN_URL,
    })
    expect(asked[4]?.body).toEqual({
      type: 'team',
      external_id: 'ws_2',
      name: 'Second',
      owner: { email: 'grace@example.com' },
    })
    expect(asked[5]?.body).toMatchObject({ external_customer_id: 'ws_2' })
  })

  test('a service that is down is billing that cannot be reached', () => {
    expect(outcome?.refused).toBe(DASHBOARD_REFUSALS.BILLING_UNREACHABLE)
  })
})
