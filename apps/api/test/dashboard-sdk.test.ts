import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  OPENSEND_SIGNATURE_HEADER,
  OpenSend,
  OpenSendError,
  createOpenSend,
  verifyWebhook,
} from '@open-send/opensend'
import { OPENSEND_DEFAULT_URL, OPENSEND_VERSION } from '@open-send/opensend/constants/client'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_API_VERSION } from '#api/constants/dashboard'
import { CLI_VERSION } from '@open-send/cli/constants/cli'
import {
  DASHBOARD_SDK_INPUTS_FILE,
  DASHBOARD_SDK_METHODS_FILE,
  DASHBOARD_SDK_NODE_FLOOR,
  DASHBOARD_SDK_TYPES_FILE,
} from '#api/constants/dashboard-sdk'
import { PRODUCT_API_URL } from '#api/constants/product-config'
import { methodSchemaOf } from '#api/lib/dashboard/catalog'
import { dashboardMethods, dashboardSdkMethods, dashboardToolMethods } from '#api/lib/dashboard/methods'
import { OPENSEND_METHODS } from '@open-send/opensend/constants/methods.generated'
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

  test('moves to each new minor version together with the command line and the API', () => {
    const minorOf = (version: string) => version.split('.').slice(0, 2).join('.')
    expect(minorOf(CLI_VERSION)).toBe(minorOf(OPENSEND_VERSION))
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
