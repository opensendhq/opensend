import { afterEach, describe, expect, test } from 'bun:test'
import {
  DASHBOARD_BILLING_INVOICE_LIMIT,
  DASHBOARD_BILLING_ORDER_KEYS,
} from '#api/constants/dashboard-plans'
import {
  DASHBOARD_BILLING_INTERVALS,
  DASHBOARD_PLAN_IDS,
  DASHBOARD_REFUSALS,
} from '#api/constants/dashboard-sets'
import { POLAR_API_VERSION, POLAR_VERSION_HEADER } from '#api/constants/polar'
import { adminPolarOf } from '#api/lib/admin/billing'
import { polarBilling } from '#api/lib/dashboard/billing-polar'
import type { DashboardBillingPort, DashboardEnv } from '#api/types/interfaces/dashboard'

interface Seen {
  method: string
  origin: string
  path: string
  query: Record<string, string>
  headers: Headers
  body: unknown
}

const ENV: DashboardEnv = {
  POLAR_ACCESS_TOKEN: ' polar_oat_test ',
  POLAR_PRO_PRODUCT_ID: 'prod_pro',
  POLAR_PRO_YEARLY_PRODUCT_ID: 'prod_pro_year',
}
const CLOUD = 'https://api.polar.sh'
const SANDBOX = 'https://sandbox-api.polar.sh'
const NEWEST_FIRST = '-created_at'
const NOBODY = { items: [], pagination: { total_count: 0, max_page: 0 } }
const network = globalThis.fetch

const answering = (answers: unknown[]): Seen[] => {
  const seen: Seen[] = []
  const fake = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const request = new Request(input, init)
    const text = await request.text()
    const url = new URL(request.url)
    seen.push({
      method: request.method,
      origin: url.origin,
      path: url.pathname,
      query: Object.fromEntries(url.searchParams),
      headers: request.headers,
      body: text ? JSON.parse(text) : null,
    })
    const next = answers.shift()
    if (next instanceof Error) throw next
    return next instanceof Response ? next : Response.json(next ?? {})
  }
  globalThis.fetch = fake as typeof fetch
  return seen
}

const billing = (env: DashboardEnv = ENV): DashboardBillingPort => {
  const port = polarBilling(env)
  if (!port) throw new Error('billing is not connected')
  return port
}

const codeOf = async (work: Promise<unknown>): Promise<string> => {
  try {
    await work
    return ''
  } catch (error) {
    return (error as { code?: string }).code ?? String(error)
  }
}

afterEach(() => {
  globalThis.fetch = network
})

describe('the payment service, through its own SDK', () => {
  test('is off without an access token, and asks nothing', () => {
    const seen = answering([])
    expect(polarBilling({})).toBeNull()
    expect(polarBilling({ POLAR_ACCESS_TOKEN: '  ' })).toBeNull()
    expect(seen).toEqual([])
  })

  test('starts a checkout for the workspace as the customer and hands back its address', async () => {
    const seen = answering([NOBODY, { id: 'co_1', url: 'https://polar.test/checkout/co_1' }])
    const url = await billing().checkout({
      workspaceId: 'ws_1',
      planId: DASHBOARD_PLAN_IDS.PRO,
      interval: DASHBOARD_BILLING_INTERVALS.YEAR,
      email: 'ada@example.com',
      name: 'Ada Lovelace',
      returnUrl: 'https://app.test/billing',
      order: { userId: 'usr_1', memberId: 'mem_1', name: 'Ada Lovelace' },
    })
    expect(url).toBe('https://polar.test/checkout/co_1')
    expect(seen).toHaveLength(2)
    const [looked, asked] = seen
    expect([looked?.method, looked?.path, looked?.query.email]).toEqual(['GET', '/v1/customers/', 'ada@example.com'])
    expect([asked?.method, asked?.origin, asked?.path]).toEqual(['POST', CLOUD, '/v1/checkouts/'])
    expect(asked?.headers.get('authorization')).toBe('Bearer polar_oat_test')
    expect(asked?.headers.get(POLAR_VERSION_HEADER)).toBe(POLAR_API_VERSION)
    expect(asked?.headers.get('content-type')).toBe('application/json')
    expect(asked?.body).toEqual({
      products: ['prod_pro_year'],
      external_customer_id: 'ws_1',
      customer_email: 'ada@example.com',
      customer_name: 'Ada Lovelace',
      success_url: 'https://app.test/billing',
      return_url: 'https://app.test/billing',
      metadata: {
        workspaceId: 'ws_1',
        planId: DASHBOARD_PLAN_IDS.PRO,
        interval: DASHBOARD_BILLING_INTERVALS.YEAR,
        [DASHBOARD_BILLING_ORDER_KEYS.ORDER_USER_ID]: 'usr_1',
        [DASHBOARD_BILLING_ORDER_KEYS.ORDER_MEMBER_ID]: 'mem_1',
        [DASHBOARD_BILLING_ORDER_KEYS.ORDER_NAME]: 'Ada Lovelace',
      },
    })
  })

  test('gives a workspace a customer of its own when its email already pays for another workspace', async () => {
    const taken = { items: [{ id: 'cus_1', external_id: 'ws_1' }], pagination: { total_count: 1, max_page: 1 } }
    const gone = () => Response.json({ error: 'ResourceNotFound', detail: 'Not found' }, { status: 404 })
    const checkout = { id: 'co_2', url: 'https://polar.test/checkout/co_2' }
    const second = {
      workspaceId: 'ws_2',
      planId: DASHBOARD_PLAN_IDS.PRO,
      interval: DASHBOARD_BILLING_INTERVALS.MONTH,
      email: 'ada@example.com',
      name: 'Side Project',
      returnUrl: 'https://app.test/billing',
    }
    const first = answering([taken, gone(), { id: 'cus_2' }, checkout])
    expect(await billing().checkout(second)).toBe('https://polar.test/checkout/co_2')
    expect(first.map((asked) => [asked.method, asked.path])).toEqual([
      ['GET', '/v1/customers/'],
      ['GET', '/v1/customers/external/ws_2'],
      ['POST', '/v1/customers/'],
      ['POST', '/v1/checkouts/'],
    ])
    expect(first[2]?.body).toEqual({
      type: 'team',
      external_id: 'ws_2',
      name: 'Side Project',
      owner: { email: 'ada@example.com' },
    })
    expect(first[3]?.body).toMatchObject({ external_customer_id: 'ws_2', metadata: { workspaceId: 'ws_2' } })

    const again = answering([taken, { id: 'cus_2', external_id: 'ws_2' }, checkout])
    await billing().checkout(second)
    expect(again.map((asked) => [asked.method, asked.path])).toEqual([
      ['GET', '/v1/customers/'],
      ['GET', '/v1/customers/external/ws_2'],
      ['POST', '/v1/checkouts/'],
    ])

    const own = answering([taken, checkout])
    await billing().checkout({ ...second, workspaceId: 'ws_1' })
    expect(own.map((asked) => asked.path)).toEqual(['/v1/customers/', '/v1/checkouts/'])

    const broken = answering([taken, new Response('upstream said no', { status: 502 })])
    expect(await codeOf(billing().checkout(second))).toBe(DASHBOARD_REFUSALS.BILLING_UNREACHABLE)
    expect(broken).toHaveLength(2)
  })

  test('leaves out the name and the address of a customer it was not given', async () => {
    const seen = answering([{ id: 'co_2', url: 'https://polar.test/checkout/co_2' }])
    await billing().checkout({
      workspaceId: 'ws_1',
      planId: DASHBOARD_PLAN_IDS.PRO,
      interval: DASHBOARD_BILLING_INTERVALS.MONTH,
      email: '',
      name: '',
      returnUrl: 'https://app.test/billing',
    })
    expect(seen[0]?.body).toEqual({
      products: ['prod_pro'],
      external_customer_id: 'ws_1',
      success_url: 'https://app.test/billing',
      return_url: 'https://app.test/billing',
      metadata: {
        workspaceId: 'ws_1',
        planId: DASHBOARD_PLAN_IDS.PRO,
        interval: DASHBOARD_BILLING_INTERVALS.MONTH,
      },
    })
  })

  test('opens the portal of the workspace and hands back its address', async () => {
    const seen = answering([{ id: 'cs_1', customer_portal_url: 'https://polar.test/portal/cs_1' }])
    const url = await billing().portal('ws_1', 'https://app.test/billing')
    expect(url).toBe('https://polar.test/portal/cs_1')
    expect([seen[0]?.method, seen[0]?.path]).toEqual(['POST', '/v1/customer-sessions/'])
    expect(seen[0]?.body).toEqual({
      external_customer_id: 'ws_1',
      return_url: 'https://app.test/billing',
    })
  })

  test('lists what the workspace was charged, with a time read from the text the service sends', async () => {
    const seen = answering([
      {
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
          {
            id: 'ord_2',
            invoice_number: null,
            created_at: '2026-11-01T09:30:00.500Z',
            total_amount: 0,
            currency: 'eur',
            paid: false,
            product: null,
          },
        ],
        pagination: { total_count: 2, max_page: 1 },
      },
    ])
    const invoices = await billing().invoices('ws_1')
    expect(invoices).toEqual([
      {
        id: 'ord_1',
        number: 'INV-0001',
        createdAt: Date.UTC(2026, 11, 1, 9, 30, 0),
        amountCents: 2000,
        currency: 'usd',
        paid: true,
        product: 'Pro',
      },
      {
        id: 'ord_2',
        number: '',
        createdAt: Date.UTC(2026, 10, 1, 9, 30, 0, 500),
        amountCents: 0,
        currency: 'eur',
        paid: false,
        product: '',
      },
    ])
    expect([seen[0]?.method, seen[0]?.path, seen[0]?.body]).toEqual(['GET', '/v1/orders/', null])
    expect(seen[0]?.query).toEqual({
      external_customer_id: 'ws_1',
      page: '1',
      limit: String(DASHBOARD_BILLING_INVOICE_LIMIT),
      sorting: NEWEST_FIRST,
    })
  })

  test('talks to the sandbox only when the server is named so', async () => {
    const seen = answering([
      { customer_portal_url: 'https://polar.test/a' },
      { customer_portal_url: 'https://polar.test/b' },
      { customer_portal_url: 'https://polar.test/c' },
    ])
    await billing({ ...ENV, POLAR_SERVER: 'sandbox' }).portal('ws_1', 'https://app.test')
    await billing({ ...ENV, POLAR_SERVER: ' sandbox ' }).portal('ws_1', 'https://app.test')
    await billing({ ...ENV, POLAR_SERVER: 'production' }).portal('ws_1', 'https://app.test')
    expect(seen.map((asked) => asked.origin)).toEqual([SANDBOX, SANDBOX, CLOUD])
  })

  test('the admin reads the same dated version of the service as the product', async () => {
    const seen = answering([{ items: [] }, { items: [] }])
    const admin = adminPolarOf({ POLAR_ACCESS_TOKEN: 'polar_oat_test' })
    await admin?.orders('ws_1')
    await billing().invoices('ws_1')
    expect(seen.map((asked) => asked.headers.get(POLAR_VERSION_HEADER))).toEqual([
      POLAR_API_VERSION,
      POLAR_API_VERSION,
    ])
    expect(seen.map((asked) => [asked.origin, asked.path])).toEqual([
      [CLOUD, '/v1/orders/'],
      [CLOUD, '/v1/orders/'],
    ])
  })

  test('says billing cannot be reached when the service fails or refuses, and keeps its words out', async () => {
    const lost = new TypeError('fetch failed')
    const refusal = Response.json({ detail: 'Not authenticated' }, { status: 401 })
    const broken = new Response('upstream said no', { status: 502 })
    const seen = answering([lost, refusal, broken])
    const port = billing()
    for (const work of [
      () => port.portal('ws_1', 'https://app.test'),
      () => port.invoices('ws_1'),
      () =>
        port.checkout({
          workspaceId: 'ws_1',
          planId: DASHBOARD_PLAN_IDS.PRO,
          interval: DASHBOARD_BILLING_INTERVALS.MONTH,
          email: '',
          name: '',
          returnUrl: 'https://app.test',
        }),
    ]) {
      expect(await codeOf(work())).toBe(DASHBOARD_REFUSALS.BILLING_UNREACHABLE)
    }
    expect(seen).toHaveLength(3)
  })
})
