import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  OPENSEND_SIGNATURE_HEADER,
  OpenSend,
  OpenSendError,
  createOpenSend,
  each,
  verifyWebhook,
} from '@open-send/sdk'
import { OPENSEND_DEFAULT_URL, OPENSEND_VERSION } from '@open-send/sdk/constants/client'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_API_VERSION } from '#api/constants/dashboard'
import {
  DASHBOARD_SDK_INPUTS_FILE,
  DASHBOARD_SDK_METHODS_FILE,
  DASHBOARD_SDK_NODE_FLOOR,
  DASHBOARD_SDK_TYPES_FILE,
} from '#api/constants/dashboard-sdk'
import { APP_PATHS } from '#api/constants/app-paths'
import {
  PRODUCT_API_URL,
  PRODUCT_NAME,
  PRODUCT_PACKAGE,
  PRODUCT_SITE_URL,
} from '#api/constants/product-config'
import { methodSchemaOf } from '#api/lib/dashboard/catalog'
import { dashboardMethods, dashboardSdkMethods, dashboardToolMethods } from '#api/lib/dashboard/methods'
import { OPENSEND_METHODS } from '@open-send/sdk/constants/methods.generated'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { webhookSignature } from '#api/lib/dashboard/webhook-delivery'
import { sdkInputsFile, sdkMethodsFile } from '#api/lib/dashboard/sdk-files'
import { sdkTypesFile } from '#api/lib/dashboard/sdk-types'
import { demoSeed } from '#api/lib/dashboard/seed'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import type { DashboardEnv } from '#api/types/interfaces/dashboard'

const ORIGIN = 'https://api.opensend.test'
const ENV: DashboardEnv = { DASHBOARD_DEMO: 'on', COOKIE_DOMAIN: 'localhost' }
const PACKAGE = resolve(dirname(fileURLToPath(import.meta.url)), '../../../packages/opensend')

const served = async () => {
  const store = memoryDashboardStore(demoSeed(Date.now()))
  const ports = dashboardPorts()
  const app = dashboardGroupApp({ store: () => store, ports: () => ports, auth: () => null, platform: () => null })
  const seen: Request[] = []
  const fetcher = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = new Request(input, init)
    seen.push(request.clone())
    return app.fetch(request, ENV)
  }) as typeof fetch
  const made = async (access: string) => {
    const answer = await app.fetch(
      new Request(`${ORIGIN}${API_PATHS.DASHBOARD_API_KEYS}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: `A ${access} key`, access }),
      }),
      ENV,
    )
    return ((await answer.json()) as { token: string }).token
  }
  const key = await made('full')
  return { fetcher, seen, key, made }
}

describe('the opensend package', () => {
  test('reads the options after an id when the id is the whole input, and sends no query', async () => {
    const seen: Request[] = []
    const controller = new AbortController()
    const client = new OpenSend('os_test_key', {
      baseUrl: ORIGIN,
      fetch: (async (input: RequestInfo | URL, init?: RequestInit) => {
        seen.push(new Request(input, init))
        return Response.json({ object: 'email', id: 'em_1' })
      }) as typeof fetch,
    })
    await client.emails.get('em_1', { signal: controller.signal })
    const url = new URL(seen[0]?.url ?? '')
    expect(url.pathname).toBe('/v1/emails/em_1')
    expect(url.search).toBe('')
  })

  test('sends nothing for an idempotency key that would end its header', async () => {
    const seen: string[] = []
    const client = new OpenSend('os_test_key', {
      baseUrl: ORIGIN,
      maxRetries: 1,
      fetch: (async (input: string) => {
        seen.push(input)
        return Response.json({ object: 'email', id: 'em_1' })
      }) as unknown as typeof fetch,
    })
    const input = { from: 'a@mail.example.com', to: 'b@example.com', subject: 'Hi', text: 'Hi' }
    for (const idempotencyKey of ['order\r\ncontent-length: 2\r\n\r\n{}', 'order\nx: 1', 'order-1\n', 'order\0']) {
      const refused = await client.emails.send(input, { idempotencyKey }).catch((error: unknown) => error)
      expect(refused).toBeInstanceOf(OpenSendError)
      expect((refused as OpenSendError).code).toBe('invalid_option')
      expect((refused as OpenSendError).message).not.toContain('order')
    }
    expect(seen).toEqual([])
    await client.emails.send(input, { idempotencyKey: 'order-1' })
    expect(seen).toHaveLength(1)
  })

  test('takes no object in the place of an id when the fields follow it, so nobody can put fields of their own there', async () => {
    const bodies: string[] = []
    const client = new OpenSend('os_test_key', {
      baseUrl: ORIGIN,
      fetch: (async (_input: string, init?: RequestInit) => {
        bodies.push(String(init?.body))
        return Response.json({ object: 'contact', id: 'con_1' })
      }) as unknown as typeof fetch,
    })
    const given = { id: 'con_1', unsubscribed: false }
    const refused = await client.contacts.update(given as never, { firstName: 'Ada' }).catch((error: unknown) => error)
    expect(refused).toBeInstanceOf(OpenSendError)
    expect((refused as OpenSendError).code).toBe('missing_parameter')
    expect((refused as OpenSendError).message).toContain('contacts.update')
    expect(bodies).toEqual([])
    await client.contacts.update('con_1', { firstName: 'Ada' })
    await client.contacts.update({ ...given, firstName: 'Ada' } as never, { timeoutMs: 1_000 } as never)
    expect(bodies.map((body) => JSON.parse(body))).toEqual([{ firstName: 'Ada' }, { unsubscribed: false, firstName: 'Ada' }])
  })

  test('does not take an option it has no use for as a field that came second', async () => {
    const bodies: string[] = []
    const client = new OpenSend('os_test_key', {
      baseUrl: ORIGIN,
      fetch: (async (_input: string, init?: RequestInit) => {
        bodies.push(String(init?.body))
        return Response.json({ object: 'contact', id: 'con_1' })
      }) as unknown as typeof fetch,
    })
    const options = { idempotencyKey: 'k', retries: 2, headers: { 'x-trace': '1' } }
    await client.contacts.update({ id: 'con_1', firstName: 'Ada' }, options as never)
    await client.broadcasts.send({ id: 'brd_1' }, options as never)
    expect(bodies.map((body) => JSON.parse(body))).toEqual([{ firstName: 'Ada' }, {}])
    const late = { ...options, scheduledAt: '2027-01-01T09:00:00Z' }
    const refused = await client.broadcasts.send({ id: 'brd_1' }, late as never).catch((error: unknown) => error)
    expect((refused as OpenSendError).code).toBe('missing_parameter')
    expect(bodies).toHaveLength(2)
  })

  test('tells a caller who gave up from a timeout and a lost network, and keeps the cause', async () => {
    const hanging = ((_input: RequestInfo | URL, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        if (init?.signal?.aborted) reject(init.signal.reason)
        init?.signal?.addEventListener('abort', () => reject(init.signal?.reason))
      })) as typeof fetch
    const controller = new AbortController()
    controller.abort()
    const caller = new OpenSend('os_test_key', { baseUrl: ORIGIN, fetch: hanging })
    const aborted = await caller.emails.get('em_1', { signal: controller.signal }).catch((error: unknown) => error)
    expect(aborted).toBeInstanceOf(OpenSendError)
    expect((aborted as OpenSendError).code).toBe('aborted')
    expect((aborted as OpenSendError).cause).toBeDefined()
    const slow = new OpenSend('os_test_key', { baseUrl: ORIGIN, fetch: hanging, timeoutMs: 5 })
    const late = await slow.emails.get('em_1').catch((error: unknown) => error)
    expect((late as OpenSendError).code).toBe('timeout')
    const patient = new OpenSend('os_test_key', { baseUrl: ORIGIN, fetch: hanging })
    const cut = await patient.emails.get('em_1', { timeoutMs: 5 }).catch((error: unknown) => error)
    expect((cut as OpenSendError).code).toBe('timeout')
    const answersLate = (async (_input: unknown, init?: RequestInit) =>
      new Promise<Response>((resolve, reject) => {
        const timer = setTimeout(() => resolve(Response.json({ object: 'email', id: 'em_1' })), 50)
        init?.signal?.addEventListener('abort', () => {
          clearTimeout(timer)
          reject(init.signal?.reason)
        })
      })) as unknown as typeof fetch
    const hurried = new OpenSend('os_test_key', { baseUrl: ORIGIN, fetch: answersLate, timeoutMs: 5 })
    expect(((await hurried.emails.get('em_1').catch((error: unknown) => error)) as OpenSendError).code).toBe('timeout')
    expect(await hurried.emails.get('em_1', { timeoutMs: 1000 })).toMatchObject({ id: 'em_1' })
    let asked = 0
    const counted = new OpenSend('os_test_key', {
      baseUrl: ORIGIN,
      fetch: (async () => {
        asked += 1
        return Response.json({})
      }) as unknown as typeof fetch,
    })
    for (const wrong of [0, 1.5, Number.POSITIVE_INFINITY]) {
      const refusedCall = await counted.emails.get('em_1', { timeoutMs: wrong }).catch((error: unknown) => error)
      expect((refusedCall as OpenSendError).code).toBe('invalid_option')
    }
    expect(asked).toBe(0)
    const broken = new OpenSend('os_test_key', {
      baseUrl: ORIGIN,
      fetch: (async () => {
        throw new TypeError('fetch failed')
      }) as unknown as typeof fetch,
    })
    const lost = await broken.emails.get('em_1').catch((error: unknown) => error)
    expect((lost as OpenSendError).code).toBe('network_error')
    expect((lost as OpenSendError).cause).toBeInstanceOf(TypeError)
  })

  test('refuses to run in a web page, where anyone could read the key', () => {
    const page = globalThis as Record<string, unknown>
    page.window = {}
    page.document = {}
    try {
      expect(() => new OpenSend('os_test_key')).toThrow(OpenSendError)
      try {
        new OpenSend('os_test_key')
      } catch (error) {
        expect((error as OpenSendError).code).toBe('browser_refused')
      }
    } finally {
      delete page.window
      delete page.document
    }
    expect(() => new OpenSend('os_test_key')).not.toThrow()
  })

  test('says a webhook cannot be checked without its signing secret, as an error of its own', async () => {
    const at = Math.floor(Date.now() / 1000)
    const checked = await verifyWebhook({ payload: '{}', signature: `t=${at},v1=abc`, secret: '' }).catch((error: unknown) => error)
    expect(checked).toBeInstanceOf(OpenSendError)
    expect((checked as OpenSendError).code).toBe('invalid_signature')
    expect((checked as OpenSendError).message).toContain('signing secret')
  })

  test('tries again only when asked, and only where a second try cannot do a thing twice', async () => {
    const scripted = (answers: Array<[number, Record<string, string>]>) => {
      const calls: string[] = []
      const fetcher = (async (_input: RequestInfo | URL, init?: RequestInit) => {
        calls.push(init?.method ?? 'GET')
        const [status, headers] = answers.shift() ?? [200, {}]
        const body = status === 200 ? { object: 'list', data: [], total: 0, hasMore: false } : { error: { code: 'busy', message: 'Busy.' } }
        return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } })
      }) as typeof fetch
      return { calls, fetcher }
    }
    const failure = async (work: () => Promise<unknown>) => {
      try {
        await work()
        return null
      } catch (error) {
        return error instanceof OpenSendError ? error : null
      }
    }

    const plain = scripted([[503, {}]])
    const once = new OpenSend('os_test_key', { baseUrl: ORIGIN, fetch: plain.fetcher })
    expect((await failure(() => once.domains.list()))?.status).toBe(503)
    expect(plain.calls).toHaveLength(1)

    const limited = scripted([[429, { 'retry-after': '0' }], [429, { 'retry-after': '0' }]])
    const patient = new OpenSend('os_test_key', { baseUrl: ORIGIN, fetch: limited.fetcher, maxRetries: 2 })
    expect((await patient.domains.list()).object).toBe('list')
    expect(limited.calls).toEqual(['GET', 'GET', 'GET'])

    const kept = scripted([[429, { 'retry-after': '0' }], [429, { 'retry-after': '0' }], [429, { 'retry-after': '0' }]])
    const tired = new OpenSend('os_test_key', { baseUrl: ORIGIN, fetch: kept.fetcher, maxRetries: 2 })
    const last = await failure(() => tired.domains.list())
    expect({ status: last?.status, retryAfter: last?.retryAfter, calls: kept.calls.length }).toEqual({ status: 429, retryAfter: 0, calls: 3 })

    const written = scripted([[500, { 'retry-after': '0' }]])
    const careful = new OpenSend('os_test_key', { baseUrl: ORIGIN, fetch: written.fetcher, maxRetries: 3 })
    const refused = await failure(() => careful.domains.create({ name: 'mail.example.com' }))
    expect({ status: refused?.status, calls: written.calls.length }).toEqual({ status: 500, calls: 1 })

    const keyed = scripted([[500, { 'retry-after': '0' }], [200, {}]])
    const safe = new OpenSend('os_test_key', { baseUrl: ORIGIN, fetch: keyed.fetcher, maxRetries: 3 })
    await safe.emails.send({ from: 'a@mail.example.com', to: 'b@example.com', subject: 'Hi', text: 'Hi' }, { idempotencyKey: 'order-1' })
    expect(keyed.calls).toEqual(['POST', 'POST'])

    const busy = scripted([[429, { 'retry-after': '60' }]])
    const stopping = new OpenSend('os_test_key', { baseUrl: ORIGIN, fetch: busy.fetcher, maxRetries: 1 })
    const stop = new AbortController()
    setTimeout(() => stop.abort(), 20)
    const waited = Date.now()
    expect((await failure(() => stopping.domains.list({}, { signal: stop.signal })))?.code).toBe('aborted')
    expect(Date.now() - waited).toBeLessThan(5_000)
    expect(() => new OpenSend('os_test_key', { maxRetries: -1 })).toThrow(OpenSendError)
    expect(() => new OpenSend('os_test_key', { maxRetries: 11 })).toThrow(OpenSendError)
  })

  test('walks every page of a list with each(), by the cursor each list takes', async () => {
    const { fetcher, key } = await served()
    const client = new OpenSend(key, { baseUrl: ORIGIN, fetch: fetcher })
    const made: string[] = []
    for (const index of [1, 2, 3, 4, 5]) {
      const contact = await client.contacts.create({ email: `reader${index}@example.com` })
      made.push(contact.id)
    }
    const listed = await client.contacts.list({ limit: 100 })
    const walked: string[] = []
    for await (const contact of each(client.contacts.list, { limit: 2 })) walked.push(contact.id)
    expect(walked).toEqual(listed.data.map((contact) => contact.id))
    expect(walked).toEqual(expect.arrayContaining(made))
    const fromSecond: string[] = []
    for await (const contact of each(client.contacts.list, { limit: 2, offset: 1 })) {
      fromSecond.push(contact.id)
    }
    expect(fromSecond).toEqual(walked.slice(1))

    const pages: string[] = []
    const counted = new OpenSend(key, {
      baseUrl: ORIGIN,
      fetch: (async (input: RequestInfo | URL, init?: RequestInit) => {
        pages.push(new URL(String(input instanceof Request ? input.url : input)).search)
        return fetcher(input, init)
      }) as typeof fetch,
    })
    const first: string[] = []
    for await (const contact of each(counted.contacts.list, { limit: 2 })) {
      first.push(contact.id)
      if (first.length === 3) break
    }
    expect(first).toEqual(walked.slice(0, 3))
    expect(pages).toHaveLength(2)
    expect(pages[1]).toContain(`after=${walked[1]}`)

    const walkNothing = async () => {
      for await (const item of each((async () => ({ data: [] })) as never)) expect(item).toBeUndefined()
    }
    await expect(walkNothing()).rejects.toThrow(OpenSendError)
  })

  test('refuses an address that is not https and a timeout that is not whole milliseconds', () => {
    const refused = (make: () => unknown): string => {
      try {
        make()
        return ''
      } catch (error) {
        return error instanceof OpenSendError ? error.code : 'other'
      }
    }
    expect(refused(() => new OpenSend('os_test_key', { baseUrl: 'api.opensend.sh' }))).toBe('invalid_option')
    expect(refused(() => new OpenSend('os_test_key', { baseUrl: 'http://api.opensend.sh' }))).toBe('invalid_option')
    expect(refused(() => new OpenSend('os_test_key', { timeoutMs: 0 }))).toBe('invalid_option')
    expect(refused(() => new OpenSend('os_test_key', { timeoutMs: Number.POSITIVE_INFINITY }))).toBe('invalid_option')
    expect(refused(() => new OpenSend('os_test_key', { baseUrl: 'http://localhost:2222' }))).toBe('')
    expect(refused(() => new OpenSend('os_test_key', { baseUrl: 'https://mail.example.com' }))).toBe('')
  })

  test('follows no redirect, so the key never reaches another address, and says it was one', async () => {
    const seen: RequestInit[] = []
    const client = new OpenSend('os_test_key', {
      baseUrl: ORIGIN,
      fetch: (async (_input: RequestInfo | URL, init?: RequestInit) => {
        seen.push(init ?? {})
        return new Response(null, { status: 302, headers: { location: 'https://elsewhere.example/v1/emails' } })
      }) as typeof fetch,
    })
    const error = await client.emails
      .send({ from: 'a@example.com', to: 'b@example.com', subject: 'Hi', text: 'Hi' })
      .catch((caught: unknown) => caught)
    expect(seen[0]?.redirect).toBe('manual')
    expect(error).toBeInstanceOf(OpenSendError)
    expect((error as OpenSendError).code).toBe('unexpected_response')
    expect((error as OpenSendError).status).toBe(302)
    expect((error as OpenSendError).message).toContain('redirect')
  })

  test('joins its signals where AbortSignal.any is missing, as on some edge runtimes', async () => {
    const any = AbortSignal.any
    Object.defineProperty(AbortSignal, 'any', { value: undefined, configurable: true, writable: true })
    try {
      const hanging = ((_input: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(init.signal?.reason))
        })) as typeof fetch
      const controller = new AbortController()
      const call = new OpenSend('os_test_key', { baseUrl: ORIGIN, fetch: hanging })
        .emails.get('em_1', { signal: controller.signal })
        .catch((error: unknown) => error)
      controller.abort()
      expect(((await call) as OpenSendError).code).toBe('aborted')
      const late = await new OpenSend('os_test_key', { baseUrl: ORIGIN, fetch: hanging, timeoutMs: 5 })
        .emails.get('em_1', { signal: new AbortController().signal })
        .catch((error: unknown) => error)
      expect((late as OpenSendError).code).toBe('timeout')
      const answered = new OpenSend('os_test_key', {
        baseUrl: ORIGIN,
        fetch: (async () => Response.json({ object: 'email', id: 'em_1' })) as unknown as typeof fetch,
      })
      expect(await answered.emails.get('em_1', { signal: new AbortController().signal })).toMatchObject({ id: 'em_1' })
    } finally {
      Object.defineProperty(AbortSignal, 'any', { value: any, configurable: true, writable: true })
    }
  })

  test('refuses a key a header cannot carry when the client is made, and never repeats it', () => {
    for (const key of ['os_live_first\nos_live_second', 'os_live_key​', 'os live key', 'os_live_kéy']) {
      let caught: unknown = null
      try {
        new OpenSend(key)
      } catch (error) {
        caught = error
      }
      expect(caught).toBeInstanceOf(OpenSendError)
      expect((caught as OpenSendError).code).toBe('invalid_option')
      expect((caught as OpenSendError).message).not.toContain('os_live')
      expect((caught as OpenSendError).cause).toBeUndefined()
    }
  })

  test('turns any error answer into its own error, even one whose body is null or of another shape', async () => {
    for (const body of ['null', '[]', '{"error":null}', '{"error":{"code":7,"message":["x"]}}']) {
      const client = new OpenSend('os_test_key', {
        baseUrl: ORIGIN,
        fetch: (async () =>
          new Response(body, {
            status: 500,
            headers: { 'content-type': 'application/json', 'x-request-id': 'req_9' },
          })) as unknown as typeof fetch,
      })
      const error = await client.emails.get('em_1').catch((caught: unknown) => caught)
      expect(error).toBeInstanceOf(OpenSendError)
      expect((error as OpenSendError).code).toBe('unexpected_response')
      expect((error as OpenSendError).status).toBe(500)
      expect((error as OpenSendError).requestId).toBe('req_9')
    }
  })

  test('refuses a webhook tolerance or clock that is not a usable number, which would turn the age check off', async () => {
    for (const given of [{ toleranceSeconds: Number.NaN }, { toleranceSeconds: -1 }, { now: Number.NaN }]) {
      const error = await verifyWebhook({ payload: '{}', signature: 't=1,v1=abc', secret: 'whsec_x', ...given })
        .catch((caught: unknown) => caught)
      expect(error).toBeInstanceOf(OpenSendError)
      expect((error as OpenSendError).code).toBe('invalid_option')
    }
  })

  test('names one lowest Node.js version, in the docs and in all four manifests', () => {
    const manifests = [
      'packages/opensend/package.json',
      'packages/opensend/prebuild/package.json',
      'packages/cli/package.json',
      'packages/cli/prebuild/package.json',
    ]
    for (const manifest of manifests) {
      const engines = JSON.parse(readFileSync(join(import.meta.dir, '../../..', manifest), 'utf8')).engines
      expect({ manifest, node: engines.node }).toEqual({ manifest, node: `>=${DASHBOARD_SDK_NODE_FLOOR}` })
    }
  })

  test('carries one version, in its constant and in its manifest', () => {
    const manifest = JSON.parse(readFileSync(join(PACKAGE, 'package.json'), 'utf8'))
    expect(manifest.version).toBe(OPENSEND_VERSION)
    const published = JSON.parse(readFileSync(join(PACKAGE, 'prebuild/package.json'), 'utf8'))
    expect(published.version).toBe(OPENSEND_VERSION)
  })

  test('opens its README with the mark, the size the repository uses, then its name', () => {
    const readme = readFileSync(join(PACKAGE, 'prebuild/README.md'), 'utf8')
    expect(readme.split('\n')[0]).toBe('<p align="center">')
    expect(readme).toContain(`<img src="${PRODUCT_SITE_URL}${APP_PATHS.FAVICON_VECTOR}" alt="${PRODUCT_NAME}" width="68">`)
    expect(readme.split('\n')).toContain(`# ${PRODUCT_PACKAGE}`)
    expect(readme.includes('—')).toBe(false)
  })

  test('moves to each new minor version together with the API, while the command line keeps its own', () => {
    const minorOf = (version: string) => version.split('.').slice(0, 2).join('.')
    expect(minorOf(DASHBOARD_API_VERSION)).toBe(minorOf(OPENSEND_VERSION))
  })

  test('carries the types of every method, generated from the same schemas, and up to date', () => {
    const written = readFileSync(join(PACKAGE, 'types/interfaces', DASHBOARD_SDK_TYPES_FILE), 'utf8')
    expect(written).toBe(sdkTypesFile(dashboardSdkMethods()))
  })

  test('leaves out the methods only a signed-in person may call, since it sends a key', () => {
    const personal = dashboardMethods().filter((method) => method.person).map((method) => method.name)
    expect(personal.length).toBeGreaterThan(0)
    expect(OPENSEND_METHODS.filter((method) => personal.includes(method.name))).toEqual([])
    expect(OPENSEND_METHODS).toHaveLength(dashboardMethods().length - personal.length)
  })

  test('is generated from the methods of the API, and is up to date', () => {
    const methods = dashboardSdkMethods()
    expect(readFileSync(join(PACKAGE, 'constants', DASHBOARD_SDK_METHODS_FILE), 'utf8')).toBe(sdkMethodsFile(methods, dashboardToolMethods()))
    expect(readFileSync(join(PACKAGE, 'constants', DASHBOARD_SDK_INPUTS_FILE), 'utf8')).toBe(
      sdkInputsFile(methods.map((method) => ({ method, schema: methodSchemaOf(method.input) }))),
    )
  })

  test('calls the API with the key: lists, sends, reads by id and fills path parameters', async () => {
    const { fetcher, seen, key } = await served()
    const opensend = new OpenSend(key, { baseUrl: `${ORIGIN}/`, fetch: fetcher })

    const domains = await opensend.domains.list({ limit: 2 })
    expect(domains.object).toBe('list')
    expect(domains.data.length).toBeLessThanOrEqual(2)
    expect(new URL(seen[0]!.url).search).toBe('?limit=2')
    expect(seen[0]!.headers.get('authorization')).toBe(`Bearer ${key}`)
    expect(seen[0]!.headers.get('user-agent')).toMatch(/^opensend-node\//)

    const sent = await opensend.emails.send(
      { from: 'Acme <hello@mail.example.com>', to: ['ada@example.com'], subject: 'Hi', text: 'Hello' },
      { idempotencyKey: 'sdk-1' },
    )
    expect(sent.id.startsWith('em_')).toBe(true)
    expect(seen.at(-1)!.headers.get('idempotency-key')).toBe('sdk-1')
    const again = await opensend.emails.send(
      { from: 'Acme <hello@mail.example.com>', to: ['ada@example.com'], subject: 'Hi', text: 'Hello' },
      { idempotencyKey: 'sdk-1' },
    )
    expect(again.id).toBe(sent.id)

    expect((await opensend.emails.get(sent.id)).subject).toBe('Hi')
    expect((await opensend.emails.get({ id: sent.id })).id).toBe(sent.id)

    const audience = await opensend.audiences.create({ name: 'From the SDK' })
    const contact = await opensend.contacts.create({ audienceIds: [audience.id], email: 'ada@example.com' })
    expect(new URL(seen.at(-1)!.url).pathname).toBe('/v1/contacts')
    expect(contact).toMatchObject({ email: 'ada@example.com', audienceIds: [audience.id] })
    const left = await opensend.audiences.leave(audience.id, { contact: contact.id })
    expect(new URL(seen.at(-1)!.url).pathname).toBe(`/v1/audiences/${audience.id}/contacts/${contact.id}`)
    expect(left.audienceIds).toEqual([])
    expect((await opensend.contacts.get('ada@example.com')).id).toBe(contact.id)
    expect(new URL(seen.at(-1)!.url).pathname).toBe('/v1/contacts/ada%40example.com')
    const removed = await opensend.contacts.remove(contact.id)
    expect(removed).toMatchObject({ id: contact.id, deleted: true })
    expect(seen.at(-1)!.method).toBe('DELETE')
  })

  test('throws one kind of error, with the code and status the API gave', async () => {
    const { fetcher, key, made } = await served()
    const opensend = createOpenSend(key, { baseUrl: ORIGIN, fetch: fetcher })
    const missing = await opensend.domains.get('dom_nothing').catch((error: unknown) => error)
    expect(missing).toBeInstanceOf(OpenSendError)
    expect(missing).toMatchObject({ status: 404, code: 'not_found', type: 'not_found_error' })

    const sender = new OpenSend(await made('sending'), { baseUrl: ORIGIN, fetch: fetcher })
    expect(await sender.domains.list().catch((error: OpenSendError) => error.code)).toBe('forbidden')
    const stranger = new OpenSend('os_not_a_key', { baseUrl: ORIGIN, fetch: fetcher })
    expect(await stranger.domains.list().catch((error: OpenSendError) => error.status)).toBe(401)

    const down = new OpenSend(key, { baseUrl: ORIGIN, fetch: (async () => { throw new TypeError('fetch failed') }) as unknown as typeof fetch })
    expect(await down.domains.list().catch((error: OpenSendError) => error.code)).toBe('network_error')
    expect(await opensend.contacts.get({} as never).catch((error: OpenSendError) => error.code)).toBe('missing_parameter')
    expect(() => new OpenSend('', { baseUrl: ORIGIN })).toThrow('Give an API key')
    const asked: string[] = []
    const held = process.env.OPENSEND_API_URL
    delete process.env.OPENSEND_API_URL
    const hosted = new OpenSend('os_key', {
      baseUrl: '',
      fetch: (async (input: RequestInfo | URL) => {
        asked.push(new Request(input).url)
        throw new TypeError('fetch failed')
      }) as unknown as typeof fetch,
    })
    await hosted.domains.list().catch(() => null)
    if (held !== undefined) process.env.OPENSEND_API_URL = held
    expect(OPENSEND_DEFAULT_URL).toBe(PRODUCT_API_URL)
    expect(asked[0]).toStartWith(`${PRODUCT_API_URL}${API_PATHS.DASHBOARD_DOMAINS}`)
  })

  test('checks a webhook the API signed, and refuses a changed body, a wrong secret and an old one', async () => {
    const secret = 'whsec_a_signing_secret'
    const payload = JSON.stringify({ id: 'evt_1', type: 'email.delivered', createdAt: '2026-11-26T10:00:00.000Z', data: { emailId: 'em_1' } })
    const at = Date.now()
    const signature = await webhookSignature(secret, payload, at)

    const event = await verifyWebhook({ payload, signature, secret })
    expect(event).toMatchObject({ id: 'evt_1', type: 'email.delivered', data: { emailId: 'em_1' } })
    expect(OPENSEND_SIGNATURE_HEADER).toBe('opensend-signature')

    const refused = (check: Parameters<typeof verifyWebhook>[0]) =>
      verifyWebhook(check).then(() => 'accepted', (error: OpenSendError) => `${error.code}: ${error.message}`)
    expect(await refused({ payload: payload.replace('em_1', 'em_2'), signature, secret })).toContain('does not match')
    expect(await refused({ payload, signature, secret: 'whsec_another' })).toContain('invalid_signature')
    expect(await refused({ payload, signature, secret, now: at + 3_600_000 })).toContain('too old')
    expect(await refused({ payload, signature: null, secret })).toContain('no signature')
    expect(await refused({ payload, signature: 't=abc,v1=00', secret })).toContain('no signature')
    expect(await refused({ payload, signature, secret, now: at + 3_600_000, toleranceSeconds: 7_200 })).toBe('accepted')
  })

})
