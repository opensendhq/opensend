import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  OPENSEND_SIGNATURE_HEADER,
  OpenSend,
  OpenSendError,
  createOpenSend,
  verifyWebhook,
} from '@open-send/opensend'
import { runCli } from '@open-send/opensend/cli'
import { OPENSEND_DEFAULT_URL } from '@open-send/opensend/constants/client'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_SDK_INPUTS_FILE, DASHBOARD_SDK_METHODS_FILE } from '#api/constants/dashboard-sdk'
import { PRODUCT_API_URL } from '#api/constants/product-config'
import { methodSchemaOf } from '#api/lib/dashboard/catalog'
import { dashboardMethods } from '#api/lib/dashboard/methods'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { webhookSignature } from '#api/lib/dashboard/webhook-delivery'
import { sdkInputsFile, sdkMethodsFile } from '#api/lib/dashboard/sdk-files'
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

const terminal = (fetcher: typeof fetch, env: Record<string, string | undefined> = {}) => {
  const out: string[] = []
  const err: string[] = []
  const home = mkdtempSync(join(tmpdir(), 'opensend-cli-'))
  const io = { out: (text: string) => void out.push(text), err: (text: string) => void err.push(text), env, home, fetch: fetcher }
  return { io, out, err, home }
}

describe('the opensend package', () => {
  test('is generated from the methods of the API, and is up to date', () => {
    const methods = dashboardMethods()
    expect(readFileSync(join(PACKAGE, 'constants', DASHBOARD_SDK_METHODS_FILE), 'utf8')).toBe(sdkMethodsFile(methods))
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

  test('has a command for every method, with typed flags and help', async () => {
    const { fetcher, key } = await served()
    const env = { OPENSEND_API_KEY: key, OPENSEND_API_URL: ORIGIN }
    const listed = terminal(fetcher, env)
    expect(await runCli(['domains', 'list', '--limit', '1'], listed.io)).toBe(0)
    expect(JSON.parse(listed.out[0]!).data).toHaveLength(1)

    const sending = terminal(fetcher, env)
    const code = await runCli(
      ['emails', 'send', '--from', 'Acme <hello@mail.example.com>', '--to', 'ada@example.com,grace@example.com', '--subject=Hi there', '--text', 'Hello', '--tags', '{"kind":"cli"}'],
      sending.io,
    )
    expect(code).toBe(0)
    const sent = JSON.parse(sending.out[0]!)
    expect(sent).toMatchObject({ to: ['ada@example.com', 'grace@example.com'], subject: 'Hi there', tags: { kind: 'cli' } })

    const one = terminal(fetcher, env)
    expect(await runCli(['emails', 'get', sent.id], one.io)).toBe(0)
    expect(JSON.parse(one.out[0]!).id).toBe(sent.id)

    const whole = terminal(fetcher, env)
    expect(await runCli(['api-keys', 'create', '--json', '{"name":"From JSON","access":"sending"}'], whole.io)).toBe(0)
    expect(JSON.parse(whole.out[0]!).token.startsWith('os_')).toBe(true)

    const help = terminal(fetcher, env)
    expect(await runCli(['emails', 'send', '--help'], help.io)).toBe(0)
    expect(help.out[0]).toContain('Usage: opensend emails send [--flags]')
    expect(help.out[0]).toContain('--to <a,b>  (needed)')
    expect(help.out[0]).toContain('--scheduled-at <text>')
    const group = terminal(fetcher, env)
    await runCli(['emails'], group.io)
    expect(group.out[0]).toContain('opensend emails cancel')
    const all = terminal(fetcher, env)
    await runCli(['methods'], all.io)
    expect(all.out[0]!.split('\n')).toHaveLength(dashboardMethods().length)
    const usage = terminal(fetcher, env)
    await runCli([], usage.io)
    expect(usage.out[0]).toContain('opensend login')
    expect(usage.out[0]).toContain('api-keys')
  })

  test('says what is wrong with a command, on the error stream and with a failing exit code', async () => {
    const { fetcher, key } = await served()
    const env = { OPENSEND_API_KEY: key, OPENSEND_API_URL: ORIGIN }
    const cases: Array<[string[], string]> = [
      [['emails', 'send', '--colour', 'red'], 'takes no --colour'],
      [['domains', 'list', '--limit', 'many'], '--limit takes a number'],
      [['emails', 'send', '--tags', 'nope'], '--tags takes JSON'],
      [['emails', 'send', '--from'], '--from needs a value'],
      [['nothing', 'here'], 'There is no command nothing'],
      [['emails', 'vanish'], 'emails has no action vanish'],
      [['domains', 'get', 'dom_nothing'], 'not_found'],
      [['domains', 'list', '--json', '[1]'], '--json takes one JSON object'],
    ]
    for (const [argv, said] of cases) {
      const { io, out, err } = terminal(fetcher, env)
      expect(await runCli(argv, io)).toBe(1)
      expect(out).toHaveLength(0)
      expect(err[0]).toContain(said)
    }
    const signedOut = terminal(fetcher)
    expect(await runCli(['domains', 'list'], signedOut.io)).toBe(1)
    expect(signedOut.err[0]).toContain('Not signed in')
  })

  test('signs in, keeps the key in a file only its owner can read, and signs out', async () => {
    const { fetcher, key } = await served()
    const { io, out, err, home } = terminal(fetcher)
    expect(await runCli(['login', '--key', key, '--url', `${ORIGIN}/`], io)).toBe(0)
    const path = join(home, '.config', 'opensend', 'config.json')
    expect(out[0]).toContain(`Saved to ${path}`)
    expect(JSON.parse(readFileSync(path, 'utf8'))).toEqual({ apiKey: key, baseUrl: ORIGIN })
    expect(statSync(path).mode & 0o777).toBe(0o600)

    expect(await runCli(['whoami'], io)).toBe(0)
    expect(JSON.parse(out[1]!).object).toBe('account')
    expect(await runCli(['domains', 'list'], io)).toBe(0)

    expect(await runCli(['logout'], io)).toBe(0)
    expect(await runCli(['domains', 'list'], io)).toBe(1)
    expect(err.at(-1)).toContain('Not signed in')

    const wrong = terminal(fetcher)
    expect(await runCli(['login', '--key', 'os_not_a_key', '--url', ORIGIN], wrong.io)).toBe(1)
    expect(wrong.err[0]).toContain('unauthorized')
    expect(await runCli(['login'], wrong.io)).toBe(1)
    expect(wrong.err[1]).toContain('Give --key')
  })
})
