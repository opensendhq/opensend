import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Database } from 'bun:sqlite'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_GLOBAL_SCOPE, DASHBOARD_SERVER_ROW_ID } from '#api/constants/dashboard'
import { DASHBOARD_PLATFORM_LINK_STATES } from '#api/constants/dashboard-sets'
import { dashboardAuthFor } from '#api/lib/dashboard/auth'
import {
  instanceHosted,
  instanceOwner,
  instanceSending,
  instanceSendingChangeTaken,
  makeInstanceOwner,
} from '#api/lib/dashboard/instance'
import { dashboardPlatformFor, dashboardPorts, dashboardPortsFor } from '#api/lib/dashboard/ports'
import { serverRowOf } from '#api/lib/dashboard/server'
import { serverSendingViewOf } from '#api/lib/dashboard/server-sending'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardStoreFor } from '#api/lib/dashboard/store'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardContext, DashboardEnv, DashboardPorts } from '#api/types/interfaces/dashboard'
import type { DashboardHost } from '#api/types/interfaces/dashboard-host'
import type { DashboardServerSending } from '#api/types/types/dashboard-host'

const APP = 'http://localhost:1111'
const API = 'http://localhost:2222'
const OWNER = 'owner@example.com'
const PASSWORD = 'Correct-horse-9'
const KEY = 'nm_live_a_key_of_the_platform_0123456789'
const BASE: DashboardEnv = {
  AUTH_SECRET: 'a-secret-that-is-long-enough-for-tests-0123456789',
  APP_URL: APP,
  API_URL: API,
  AUTH_PASSWORDS: 'on',
  SELF_HOSTED: 'on',
}
const NOWHERE = 'http://127.0.0.1:1'
const OPEN_EMAIL_KEY = 'oek_an_account_key_of_openemail_0123456789'
const CLOUDFLARE_TOKEN = 'cf_an_api_token_of_cloudflare_0123456789'
const SES_KEY = {
  region: 'eu-west-1',
  accessKeyId: 'AKIAIOSFODNN7EXAMPLE',
  secretAccessKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
}
const SES_TEXT = 'eu-west-1/AKIAIOSFODNN7EXAMPLE/wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY'
const NOTHING: DashboardHost = {
  setupCode: null,
  engine: false,
  running: null,
  platformUrl: NOWHERE,
  openEmailUrl: NOWHERE,
  cloudflareUrl: NOWHERE,
  amazonSesUrl: NOWHERE,
}

const worldOf = (
  extra: DashboardEnv = {},
  host: DashboardHost = NOTHING,
  platformKeyRefused?: DashboardPorts['platformKeyRefused'],
  openEmailKeyProblem?: DashboardPorts['openEmailKeyProblem'],
  cloudflareTokenProblem?: DashboardPorts['cloudflareTokenProblem'],
  amazonSesKeyChecked?: DashboardPorts['amazonSesKeyChecked'],
) => {
  const env: DashboardEnv = { ...BASE, DB: sqliteD1(), ...extra }
  instanceHosted(env, host)
  const app = dashboardGroupApp({
    store: dashboardStoreFor,
    ports: (given, store) => ({
      ...dashboardPortsFor(given, store),
      ...(platformKeyRefused ? { platformKeyRefused } : {}),
      ...(openEmailKeyProblem ? { openEmailKeyProblem } : {}),
      ...(cloudflareTokenProblem ? { cloudflareTokenProblem } : {}),
      ...(amazonSesKeyChecked ? { amazonSesKeyChecked } : {}),
    }),
    auth: dashboardAuthFor,
    platform: dashboardPlatformFor,
  })
  let browsers = 0

  const browser = () => {
    browsers += 1
    const from = `203.0.113.${browsers}`
    const jar = new Map<string, string>()
    const call = async (method: string, path: string, body?: unknown) => {
      const answer = await app.fetch(
        new Request(`${API}${path}`, {
          method,
          redirect: 'manual',
          headers: {
            origin: APP,
            'cf-connecting-ip': from,
            ...(body === undefined ? {} : { 'content-type': 'application/json' }),
            ...(jar.size ? { cookie: [...jar].map(([name, value]) => `${name}=${value}`).join('; ') } : {}),
          },
          body: body === undefined ? undefined : JSON.stringify(body),
        }),
        env,
      )
      for (const cookie of answer.headers.getSetCookie()) {
        const [pair = ''] = cookie.split(';')
        const at = pair.indexOf('=')
        const name = pair.slice(0, at)
        const value = pair.slice(at + 1)
        if (!value || /max-age=0/i.test(cookie)) jar.delete(name)
        else jar.set(name, value)
      }
      const text = await answer.text()
      let parsed: any = null
      try {
        parsed = text ? JSON.parse(text) : null
      } catch {
        parsed = text
      }
      return { status: answer.status, body: parsed }
    }
    return { call }
  }

  const ownerIn = async () => {
    expect((await makeInstanceOwner(env, { email: OWNER, password: PASSWORD })).done).toBe(true)
    const owner = browser()
    const signedIn = await owner.call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_PASSWORD, {
      email: OWNER,
      password: PASSWORD,
    })
    expect(signedIn.status).toBe(200)
    return owner
  }

  return { env, browser, ownerIn }
}

describe('how a server of one\'s own sends', () => {
  test('is the settings it started with until its owner chooses, and the key he gives is kept sealed', async () => {
    const { env, ownerIn } = worldOf()
    const owner = await ownerIn()
    const before = await owner.call('GET', API_PATHS.DASHBOARD_SERVER_SENDING)
    expect(before.status).toBe(200)
    expect(before.body).toEqual({
      object: 'server_sending',
      way: null,
      running: null,
      key: false,
      openEmailKey: false,
      cloudflareToken: false,
      amazonSesKey: false,
      amazonSesRegion: null,
      tracking: false,
      engine: false,
      domains: 0,
      smtp: null,
    })
    expect(await instanceSending(env)).toEqual({ way: null, key: null, unread: false })
    expect(instanceSendingChangeTaken(env)).toBe(false)

    const chosen = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
      sending: 'platform',
      platformKey: ` ${KEY} `,
    })
    expect(chosen.status).toBe(200)
    expect(JSON.stringify(chosen.body)).not.toContain(KEY)
    expect(instanceSendingChangeTaken(env)).toBe(true)
    expect(await instanceSending(env)).toEqual({ way: 'platform', key: KEY, unread: false })

    const after = await owner.call('GET', API_PATHS.DASHBOARD_SERVER_SENDING)
    expect(after.body).toMatchObject({ way: 'platform', key: true })
    expect(JSON.stringify(after.body)).not.toContain(KEY)
    const row = await dashboardStoreFor(env).get('server', DASHBOARD_GLOBAL_SCOPE, DASHBOARD_SERVER_ROW_ID)
    expect(JSON.stringify(row)).not.toContain(KEY)
    expect(row?.platformKey).toBeTruthy()
  })

  test('says when the saved key was sealed with another secret, and tells each change once', async () => {
    const { env, ownerIn } = worldOf()
    const owner = await ownerIn()
    await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { sending: 'platform', platformKey: KEY })
    const moved = { ...env, AUTH_SECRET: 'another-secret-that-is-long-enough-0123456789' }
    expect(await instanceSending(moved)).toEqual({ way: 'platform', key: null, unread: true })
    expect(instanceSendingChangeTaken(env)).toBe(true)
    expect(instanceSendingChangeTaken(env)).toBe(false)
    await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { platformKey: KEY })
    expect(instanceSendingChangeTaken(env)).toBe(true)
  })

  test('needs a key for the platform and an installed engine for the engine, and says which is missing', async () => {
    const { env, ownerIn } = worldOf()
    const owner = await ownerIn()
    const noKey = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { sending: 'platform' })
    expect(noKey.status).toBe(422)
    expect(noKey.body.error.message).toContain('key')
    const noEngine = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { sending: 'engine' })
    expect(noEngine.status).toBe(422)
    expect(noEngine.body.error.message).toContain('not installed')
    expect(instanceSendingChangeTaken(env)).toBe(false)
    expect(await instanceSending(env)).toEqual({ way: null, key: null, unread: false })

    const closed = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { signUps: 'open' })
    expect(closed.status).toBe(200)
    expect(instanceSendingChangeTaken(env)).toBe(false)
  })

  test('takes the engine where it is installed, and keeps a saved key for a way back', async () => {
    const { env, ownerIn } = worldOf({}, { ...NOTHING, engine: true })
    const owner = await ownerIn()
    const keyed = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { platformKey: KEY })
    expect(keyed.status).toBe(200)
    expect(await instanceSending(env)).toEqual({ way: 'platform', key: KEY, unread: false })

    const engine = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { sending: 'engine' })
    expect(engine.status).toBe(200)
    expect(await instanceSending(env)).toEqual({ way: 'engine', key: null, unread: false })
    const shown = await owner.call('GET', API_PATHS.DASHBOARD_SERVER_SENDING)
    expect(shown.body).toMatchObject({ way: 'engine', key: true, engine: true })

    const back = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { sending: 'platform' })
    expect(back.status).toBe(200)
    expect(await instanceSending(env)).toEqual({ way: 'platform', key: KEY, unread: false })
  })

  test('takes OpenEmail with an account key of its own, kept sealed beside the platform\'s', async () => {
    const { env, ownerIn } = worldOf()
    const owner = await ownerIn()
    const bare = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { sending: 'openemail' })
    expect(bare.status).toBe(422)
    expect(bare.body.error.message).toContain('openEmailKey')
    const wrongKey = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { sending: 'openemail', platformKey: KEY })
    expect(wrongKey.status).toBe(422)
    expect(instanceSendingChangeTaken(env)).toBe(false)

    const chosen = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
      sending: 'openemail',
      openEmailKey: ` ${OPEN_EMAIL_KEY} `,
    })
    expect(chosen.status).toBe(200)
    expect(JSON.stringify(chosen.body)).not.toContain(OPEN_EMAIL_KEY)
    expect(instanceSendingChangeTaken(env)).toBe(true)
    expect(await instanceSending(env)).toEqual({ way: 'openemail', key: OPEN_EMAIL_KEY, unread: false })
    const shown = await owner.call('GET', API_PATHS.DASHBOARD_SERVER_SENDING)
    expect(shown.body).toMatchObject({ way: 'openemail', key: false, openEmailKey: true })
    const row = await dashboardStoreFor(env).get('server', DASHBOARD_GLOBAL_SCOPE, DASHBOARD_SERVER_ROW_ID)
    expect(JSON.stringify(row)).not.toContain(OPEN_EMAIL_KEY)
    expect(row?.openEmailKey).toBeTruthy()
    expect(row?.platformKey).toBeNull()

    const platform = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { sending: 'platform', platformKey: KEY })
    expect(platform.status).toBe(200)
    expect(await instanceSending(env)).toEqual({ way: 'platform', key: KEY, unread: false })
    const back = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { sending: 'openemail' })
    expect(back.status).toBe(200)
    expect(await instanceSending(env)).toEqual({ way: 'openemail', key: OPEN_EMAIL_KEY, unread: false })
  })

  test('asks OpenEmail about a key before it keeps it, and says why one is refused', async () => {
    const asked: (string | null)[] = []
    const { env, ownerIn } = worldOf({}, NOTHING, undefined, async (key, baseUrl) => {
      asked.push(key, baseUrl)
      return key === OPEN_EMAIL_KEY ? null : 'The key is not an account API key of OpenEmail.'
    })
    const owner = await ownerIn()
    const refused = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
      sending: 'openemail',
      openEmailKey: 'oemp_a_mailbox_password',
    })
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toContain('not an account API key')
    expect(await instanceSending(env)).toEqual({ way: null, key: null, unread: false })
    const taken = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
      sending: 'openemail',
      openEmailKey: OPEN_EMAIL_KEY,
    })
    expect(taken.status).toBe(200)
    expect(asked).toEqual(['oemp_a_mailbox_password', NOWHERE, OPEN_EMAIL_KEY, NOWHERE])
  })

  test('takes Cloudflare with an API token, kept sealed beside the keys of the others', async () => {
    const { env, ownerIn } = worldOf()
    const owner = await ownerIn()
    const bare = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { sending: 'cloudflare' })
    expect(bare.status).toBe(422)
    expect(bare.body.error.message).toContain('cloudflareToken')
    const wrongKey = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { sending: 'cloudflare', openEmailKey: OPEN_EMAIL_KEY })
    expect(wrongKey.status).toBe(422)
    expect(instanceSendingChangeTaken(env)).toBe(false)

    const chosen = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
      sending: 'cloudflare',
      cloudflareToken: ` ${CLOUDFLARE_TOKEN} `,
    })
    expect(chosen.status).toBe(200)
    expect(JSON.stringify(chosen.body)).not.toContain(CLOUDFLARE_TOKEN)
    expect(instanceSendingChangeTaken(env)).toBe(true)
    expect(await instanceSending(env)).toEqual({ way: 'cloudflare', key: CLOUDFLARE_TOKEN, unread: false })
    const shown = await owner.call('GET', API_PATHS.DASHBOARD_SERVER_SENDING)
    expect(shown.body).toMatchObject({ way: 'cloudflare', key: false, openEmailKey: false, cloudflareToken: true })
    expect(JSON.stringify(shown.body)).not.toContain(CLOUDFLARE_TOKEN)
    const row = await dashboardStoreFor(env).get('server', DASHBOARD_GLOBAL_SCOPE, DASHBOARD_SERVER_ROW_ID)
    expect(JSON.stringify(row)).not.toContain(CLOUDFLARE_TOKEN)
    expect(row?.cloudflareToken).toBeTruthy()
    expect([row?.platformKey, row?.openEmailKey ?? null]).toEqual([null, null])

    const platform = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { sending: 'platform', platformKey: KEY })
    expect(platform.status).toBe(200)
    expect(await instanceSending(env)).toEqual({ way: 'platform', key: KEY, unread: false })
    const back = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { sending: 'cloudflare' })
    expect(back.status).toBe(200)
    expect(await instanceSending(env)).toEqual({ way: 'cloudflare', key: CLOUDFLARE_TOKEN, unread: false })
  })

  test('asks Cloudflare about a token before it keeps it, and says which permission is missing', async () => {
    const asked: (string | null)[] = []
    const { env, ownerIn } = worldOf({}, NOTHING, undefined, undefined, async (token, baseUrl) => {
      asked.push(token, baseUrl)
      return token === CLOUDFLARE_TOKEN ? null : 'The API token lacks a permission at Cloudflare: Zone: Read.'
    })
    const owner = await ownerIn()
    const refused = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { sending: 'cloudflare', cloudflareToken: 'cf_narrow' })
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toContain('Zone: Read')
    const shown = await owner.call('POST', `${API_PATHS.DASHBOARD_TRPC}/server.update`, { json: { sending: 'cloudflare', cloudflareToken: 'cf_narrow' } })
    expect(shown.body.error.json.data).toMatchObject({
      messageKey: 'errors.dashboard.sendingKeyUnfit',
      messageParams: { reason: expect.stringContaining('Zone: Read') },
    })
    expect(await instanceSending(env)).toEqual({ way: null, key: null, unread: false })
    const taken = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { sending: 'cloudflare', cloudflareToken: CLOUDFLARE_TOKEN })
    expect(taken.status).toBe(200)
    expect(asked).toEqual(['cf_narrow', NOWHERE, 'cf_narrow', NOWHERE, CLOUDFLARE_TOKEN, NOWHERE])
  })

  test('takes Amazon SES with an access key and its Region, kept sealed beside the keys of the others', async () => {
    const { env, ownerIn } = worldOf()
    const owner = await ownerIn()
    const chosen = (body: unknown) => owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, body)
    const bare = await chosen({ sending: 'ses' })
    expect(bare.status).toBe(422)
    expect(bare.body.error.message).toContain('amazonSesKey')
    const wrong: [Record<string, unknown>, string][] = [
      [{ region: 'mars-north-1' }, 'Name an AWS Region this server offers for Amazon SES, such as us-east-1'],
      [{ accessKeyId: 'too short' }, 'An access key ID is 16 to 128 letters and digits'],
      [{ secretAccessKey: ' ' }, 'secretAccessKey'],
      [{ secret: 'x' }, 'secret'],
    ]
    for (const [part, said] of wrong) {
      const refused = await chosen({ sending: 'ses', amazonSesKey: { ...SES_KEY, ...part } })
      expect(refused.status).toBe(422)
      expect(refused.body.error.message).toContain(said)
    }
    expect(instanceSendingChangeTaken(env)).toBe(false)

    const taken = await chosen({
      sending: 'ses',
      amazonSesKey: { ...SES_KEY, secretAccessKey: ` ${SES_KEY.secretAccessKey}\n` },
    })
    expect(taken.status).toBe(200)
    expect(JSON.stringify(taken.body)).not.toContain(SES_KEY.secretAccessKey)
    expect(await instanceSending(env)).toEqual({ way: 'ses', key: SES_TEXT, unread: false })
    const shown = await owner.call('GET', API_PATHS.DASHBOARD_SERVER_SENDING)
    expect(shown.body).toMatchObject({ way: 'ses', key: false, cloudflareToken: false, amazonSesKey: true, amazonSesRegion: 'eu-west-1' })
    const row = await dashboardStoreFor(env).get('server', DASHBOARD_GLOBAL_SCOPE, DASHBOARD_SERVER_ROW_ID)
    for (const told of [shown.body, row]) {
      expect(JSON.stringify(told)).not.toContain(SES_KEY.secretAccessKey)
      expect(JSON.stringify(told)).not.toContain(SES_KEY.accessKeyId)
    }

    expect((await chosen({ sending: 'platform', platformKey: KEY })).status).toBe(200)
    expect(await instanceSending(env)).toEqual({ way: 'platform', key: KEY, unread: false })
    expect((await chosen({ sending: 'ses' })).status).toBe(200)
    expect(await instanceSending(env)).toEqual({ way: 'ses', key: SES_TEXT, unread: false })
  })

  test('says which Region of Amazon it sends from, wherever the access key came from', async () => {
    const shownBy = async (running: DashboardServerSending, region: string | null, saved: boolean) => {
      const { ownerIn } = worldOf({}, { ...NOTHING, running, amazonSesRegion: region })
      const owner = await ownerIn()
      if (saved) {
        for (const body of [{ sending: 'ses', amazonSesKey: SES_KEY }, { sending: running, platformKey: KEY }]) {
          expect((await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, body)).status).toBe(200)
        }
      }
      const { running: runs, amazonSesKey, amazonSesRegion } = (await owner.call('GET', API_PATHS.DASHBOARD_SERVER_SENDING)).body
      return [runs, amazonSesKey, amazonSesRegion]
    }
    expect(await shownBy('ses', 'eu-central-2', false)).toEqual(['ses', false, 'eu-central-2'])
    expect(await shownBy('ses', 'eu-central-2', true)).toEqual(['ses', true, 'eu-central-2'])
    expect(await shownBy('platform', null, true)).toEqual(['platform', true, 'eu-west-1'])
    expect(await shownBy('platform', null, false)).toEqual(['platform', false, null])
  })

  test('asks Amazon about an access key before it keeps it, and says which action is missing', async () => {
    const asked: unknown[] = []
    const { env, ownerIn } = worldOf({}, NOTHING, undefined, undefined, undefined, async (key, baseUrl) => {
      asked.push([key.region, baseUrl])
      return { problem: key.region === 'eu-west-1' ? null : 'Add it to the policy: ses:GetAccount.', accountId: '123456789012' }
    })
    const owner = await ownerIn()
    const narrow = { sending: 'ses', amazonSesKey: { ...SES_KEY, region: 'us-east-1' } }
    const refused = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, narrow)
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toContain('ses:GetAccount')
    const shown = await owner.call('POST', `${API_PATHS.DASHBOARD_TRPC}/server.update`, { json: narrow })
    expect(shown.body.error.json.data).toMatchObject({
      messageKey: 'errors.dashboard.sendingKeyUnfit',
      messageParams: { reason: expect.stringContaining('ses:GetAccount') },
    })
    expect(await instanceSending(env)).toEqual({ way: null, key: null, unread: false })
    const taken = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { sending: 'ses', amazonSesKey: SES_KEY })
    expect(taken.status).toBe(200)
    expect(asked).toEqual([['us-east-1', NOWHERE], ['us-east-1', NOWHERE], ['eu-west-1', NOWHERE]])
  })

  test('keeps its domains in the AWS account and Region they were registered in, and takes a new key of the same', async () => {
    const accounts: Record<string, string> = { AKIAANOTHERACCOUNT01: '210987654321' }
    const { env, ownerIn } = worldOf({}, { ...NOTHING, running: 'ses' }, undefined, undefined, undefined, async ({ accessKeyId }) => ({
      problem: null,
      accountId: accessKeyId === 'AKIAUNREACHABLE00001' ? null : (accounts[accessKeyId] ?? '123456789012'),
    }))
    const owner = await ownerIn()
    const chosen = (part: Record<string, unknown> = {}) =>
      owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { sending: 'ses', amazonSesKey: { ...SES_KEY, ...part } })
    expect((await chosen()).status).toBe(200)
    const workspaceId = (await owner.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.id as string
    const store = dashboardStoreFor(env)
    const now = Date.now()
    const link = { id: 'link', workspaceId, createdAt: now, updatedAt: now, platformWorkspaceId: `ses:eu-west-1:123456789012:opensend-0123456789-${workspaceId}`, keyId: 'ses:eu-west-1:AKIAIOSFODNN7EXAMPLE', keyToken: null, webhookId: null, webhookSecret: null, state: DASHBOARD_PLATFORM_LINK_STATES.READY, refusal: null, attempts: 1 }
    await store.put('platform_links', link)
    await store.put('domains', { ...DOMAIN_ROW, workspaceId, createdAt: now, updatedAt: now })

    for (const part of [{ region: 'us-east-1' }, { accessKeyId: 'AKIAANOTHERACCOUNT01' }]) {
      const refused = await chosen(part)
      expect(refused.status).toBe(422)
      expect(refused.body.error.message).toContain('This server has 1 domain registered in the AWS account and Region it sends from now')
      expect(await instanceSending(env)).toEqual({ way: 'ses', key: SES_TEXT, unread: false })
    }
    for (const accessKeyId of ['AKIAROTATEDKEY000001', 'AKIAUNREACHABLE00001']) {
      expect((await chosen({ accessKeyId })).status).toBe(200)
      expect((await instanceSending(env)).key).toContain(accessKeyId)
      expect(await store.get('platform_links', workspaceId, 'link')).not.toBeNull()
    }

    await store.remove('domains', workspaceId, DOMAIN_ROW.id)
    expect((await chosen({ region: 'us-east-1' })).status).toBe(200)
    expect(await store.get('platform_links', workspaceId, 'link')).toBeNull()
  })

  test('takes no other way while domains of an earlier one are there, also when nothing runs, and says which key fits them', async () => {
    const asked: (readonly string[])[] = []
    const { env, ownerIn } = worldOf({}, { ...NOTHING, engine: true }, undefined, undefined, async (_token, _baseUrl, accounts) => {
      asked.push(accounts)
      return null
    })
    const owner = await ownerIn()
    const store = dashboardStoreFor(env)
    const now = Date.now()
    const holds = (platformDomainId: string) =>
      store.put('domains', { ...DOMAIN_ROW, workspaceId: 'ws_somebody', createdAt: now, updatedAt: now, platformDomainId })
    const chosen = async (body: Record<string, unknown>) => {
      const answer = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, body)
      return [answer.status, answer.body.error?.message ?? '']
    }
    const cloudflare = { sending: 'cloudflare', cloudflareToken: CLOUDFLARE_TOKEN }
    await holds('ses:eu-west-1:123456789012:acme.com')
    expect(await chosen(cloudflare)).toEqual([422, expect.stringContaining('This server has 1 domain from another way of sending')])
    expect(await chosen({ sending: 'engine' })).toEqual([422, expect.stringContaining('from another way of sending')])
    await holds('pd_of_the_platform')
    expect(await chosen(cloudflare)).toEqual([422, expect.stringContaining('from another way of sending')])
    expect((await chosen({ sending: 'engine' }))[0]).toBe(200)
    await holds('cloudflare:acc_one:zone_one:tag_one')
    expect(await chosen({ sending: 'platform', platformKey: KEY })).toEqual([422, expect.stringContaining('from another way of sending')])
    expect((await chosen(cloudflare))[0]).toBe(200)
    expect(asked).toEqual([[], [], ['acc_one']])
  })

  test('takes a key alone as the choice of its way where none was made', async () => {
    const { env, ownerIn } = worldOf()
    const owner = await ownerIn()
    expect((await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { cloudflareToken: CLOUDFLARE_TOKEN })).status).toBe(200)
    expect(await instanceSending(env)).toEqual({ way: 'cloudflare', key: CLOUDFLARE_TOKEN, unread: false })
  })

  test('is changed by the owner of the server alone', async () => {
    const { env, browser, ownerIn } = worldOf()
    const owner = await ownerIn()
    const stranger = browser()
    const signedOut = await stranger.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
      sending: 'platform',
      platformKey: KEY,
    })
    expect(signedOut.status).toBe(401)
    expect((await stranger.call('GET', API_PATHS.DASHBOARD_SERVER_SENDING)).status).toBe(401)

    const key = await owner.call('POST', API_PATHS.DASHBOARD_API_KEYS, {
      name: 'A program',
      access: 'full',
    })
    expect(key.status).toBe(200)
    const withKey = (method: string, path: string, body?: unknown) =>
      fetchWith(env, key.body.token as string, method, path, body)
    expect((await withKey('GET', API_PATHS.DASHBOARD_SERVER)).status).toBe(200)
    const readByKey = await withKey('GET', API_PATHS.DASHBOARD_SERVER_SENDING)
    expect([readByKey.status, readByKey.body.domains]).toEqual([200, null])
    const written = await withKey('PATCH', API_PATHS.DASHBOARD_SERVER, {
      sending: 'platform',
      platformKey: KEY,
    })
    expect(written.status).toBe(403)
    expect(await instanceSending(env)).toEqual({ way: null, key: null, unread: false })
  })

  test('does not change way while the server has a domain, and frees the links of the way it leaves', async () => {
    const { env, ownerIn } = worldOf({}, { ...NOTHING, engine: true, running: 'engine' })
    const owner = await ownerIn()
    const workspace = await owner.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    const workspaceId = workspace.body.id as string
    const store = dashboardStoreFor(env)
    const now = Date.now()
    await store.put('platform_links', {
      id: 'link',
      workspaceId,
      createdAt: now,
      updatedAt: now,
      platformWorkspaceId: 'ws_remote',
      keyId: null,
      keyToken: null,
      webhookId: null,
      webhookSecret: null,
      state: 'ready',
      refusal: null,
      attempts: 1,
    })
    const [domain] = (await store.list('domains', { workspaceId: 'ws_demo', limit: 1, offset: 0 })).rows
    expect(domain).toBeUndefined()
    await store.put('domains', {
      ...DOMAIN_ROW,
      workspaceId,
      createdAt: now,
      updatedAt: now,
    })

    const locked = await owner.call('GET', API_PATHS.DASHBOARD_SERVER_SENDING)
    expect(locked.body).toMatchObject({ running: 'engine', engine: true, domains: 1 })
    const refused = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
      sending: 'platform',
      platformKey: KEY,
    })
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toContain('1 domain')
    expect(await instanceSending(env)).toEqual({ way: null, key: null, unread: false })
    expect(await store.get('platform_links', workspaceId, 'link')).not.toBeNull()

    const same = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { sending: 'engine' })
    expect(same.status).toBe(200)
    expect(await store.get('platform_links', workspaceId, 'link')).not.toBeNull()

    await store.remove('domains', workspaceId, DOMAIN_ROW.id)
    const moved = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
      sending: 'platform',
      platformKey: KEY,
    })
    expect(moved.status).toBe(200)
    expect(await instanceSending(env)).toEqual({ way: 'platform', key: KEY, unread: false })
    expect(await store.get('platform_links', workspaceId, 'link')).toBeNull()
  })

  test('asks the platform about a key before keeping it, and keeps none it refuses', async () => {
    const asked: [string, string | null][] = []
    const { env, ownerIn } = worldOf({}, NOTHING, async (key, baseUrl) => {
      asked.push([key, baseUrl])
      return key !== KEY
    })
    const owner = await ownerIn()
    const refused = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
      sending: 'platform',
      platformKey: 'nm_live_a_key_that_was_revoked',
    })
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toContain('did not accept')
    expect(await instanceSending(env)).toEqual({ way: null, key: null, unread: false })
    expect(instanceSendingChangeTaken(env)).toBe(false)

    const taken = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
      sending: 'platform',
      platformKey: KEY,
    })
    expect(taken.status).toBe(200)
    expect(asked).toEqual([
      ['nm_live_a_key_that_was_revoked', NOWHERE],
      [KEY, NOWHERE],
    ])
    expect(await instanceSending(env)).toEqual({ way: 'platform', key: KEY, unread: false })
  })

  const askedMeanwhile = () => {
    const during: { act: (() => Promise<unknown>) | null } = { act: null }
    const refused = async () => {
      const { act } = during
      during.act = null
      await act?.()
      return false
    }
    const world = worldOf({}, NOTHING, refused, async () => null)
    const row = () => dashboardStoreFor(world.env).get('server', DASHBOARD_GLOBAL_SCOPE, DASHBOARD_SERVER_ROW_ID)
    return { ...world, during, row }
  }

  test('keeps what its owner changes while the platform is asked about a key', async () => {
    const { env, ownerIn, during, row } = askedMeanwhile()
    const owner = await ownerIn()
    expect((await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { signUps: 'open' })).body.signUps).toBe('open')
    during.act = () =>
      owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
        signUps: 'closed',
        limits: { contacts: 5 },
        sending: 'openemail',
        openEmailKey: OPEN_EMAIL_KEY,
      })
    const chosen = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
      sending: 'platform',
      platformKey: KEY,
      limits: { members: 3 },
    })
    expect(chosen.status).toBe(200)
    expect(chosen.body.signUps).toBe('closed')
    expect(await row()).toMatchObject({ signUps: 'closed', limits: { contacts: 5, members: 3 }, sending: 'platform' })
    expect((await row())?.openEmailKey).toBeTruthy()
    expect(await instanceSending(env)).toEqual({ way: 'platform', key: KEY, unread: false })
  })

  test('is not given back to an owner who lost it while the platform was asked about a key', async () => {
    const { env, ownerIn, during, row } = askedMeanwhile()
    const owner = await ownerIn()
    during.act = () => makeInstanceOwner(env, { email: 'next@example.com', password: PASSWORD })
    const chosen = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
      sending: 'platform',
      platformKey: KEY,
      signUps: 'open',
    })
    expect(chosen.status).toBe(403)
    expect(await instanceOwner(env)).toBe('next@example.com')
    expect(await row()).toMatchObject({ signUps: 'closed', sending: null, platformKey: null })
    expect((await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { signUps: 'open' })).status).toBe(403)
  })

  test('says nothing can be chosen where the product is hosted for you', async () => {
    const { ownerIn } = worldOf({ SELF_HOSTED: '' })
    const owner = await ownerIn()
    const shown = await owner.call('GET', API_PATHS.DASHBOARD_SERVER_SENDING)
    expect(shown.body).toEqual({
      object: 'server_sending',
      way: null,
      running: null,
      key: false,
      openEmailKey: false,
      cloudflareToken: false,
      amazonSesKey: false,
      amazonSesRegion: null,
      engine: false,
      domains: null,
      tracking: false,
      smtp: null,
    })
    const refused = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
      sending: 'platform',
      platformKey: KEY,
    })
    expect(refused.status).toBe(409)
  })

  test('says where the server takes SMTP, as the server noted it', async () => {
    const smtp = { host: 'mail.example.com', port: 465, plainHost: '127.0.0.1', plainPort: 2525 }
    const { ownerIn } = worldOf({}, { ...NOTHING, smtp })
    const owner = await ownerIn()
    const shown = await owner.call('GET', API_PATHS.DASHBOARD_SERVER_SENDING)
    expect(shown.body).toMatchObject({ smtp })
  })
})

describe('the migration that adds how a server sends', () => {
  test('gives the settings of a server that exists the two new fields, empty, and leaves the rest', () => {
    const db = new Database(':memory:')
    db.exec(
      'CREATE TABLE dashboard_rows (collection TEXT NOT NULL, workspaceId TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL)',
    )
    const insert = db.query('INSERT INTO dashboard_rows VALUES (?1, ?2, ?3, ?4)')
    insert.run('server', 'global', 'server', JSON.stringify({ id: 'server', ownerUserId: 'u_1', signUps: 'closed' }))
    insert.run('server', 'global', 'kept', JSON.stringify({ id: 'kept', sending: 'engine', platformKey: 'sealed' }))
    insert.run('workspaces', 'ws_1', 'ws_1', JSON.stringify({ id: 'ws_1', name: 'Acme' }))
    const sql = readFileSync(
      join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations', '0029_server_sending.sql'),
      'utf8',
    )
    db.exec(sql)
    db.exec(sql)
    const rows = db.query('SELECT id, data FROM dashboard_rows ORDER BY id').all() as {
      id: string
      data: string
    }[]
    expect(rows.map((row) => [row.id, JSON.parse(row.data)])).toEqual([
      ['kept', { id: 'kept', sending: 'engine', platformKey: 'sealed' }],
      ['server', { id: 'server', ownerUserId: 'u_1', signUps: 'closed', sending: null, platformKey: null }],
      ['ws_1', { id: 'ws_1', name: 'Acme' }],
    ])
  })
})

const DOMAIN_ROW = {
  id: 'dom_test',
  name: 'mail.example.com',
  status: 'verified',
} as never as import('#api/types/interfaces/dashboard').DashboardDomainRow

const fetchWith = async (
  env: DashboardEnv,
  token: string,
  method: string,
  path: string,
  body?: unknown,
) => {
  const app = dashboardGroupApp({
    store: dashboardStoreFor,
    ports: dashboardPortsFor,
    auth: dashboardAuthFor,
    platform: dashboardPlatformFor,
  })
  const answer = await app.fetch(
    new Request(`${API}${path}`, {
      method,
      headers: {
        authorization: `Bearer ${token}`,
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
    env,
  )
  return { status: answer.status, body: (await answer.json().catch(() => null)) as any }
}

describe('how the server sends, as anybody but its owner sees it', () => {
  const viewOf = async (ports: Partial<DashboardPorts>, owner: boolean) => {
    const store = memoryDashboardStore()
    const context = { store, ports: { ...dashboardPorts(), ...ports } } as unknown as DashboardContext
    return serverSendingViewOf(context, await serverRowOf(store, context.ports), owner)
  }

  test('counts the domains of every workspace for the owner of the server alone', async () => {
    expect((await viewOf({ selfHosted: true }, true)).domains).toBe(0)
    expect((await viewOf({ selfHosted: true }, false)).domains).toBeNull()
  })

  test('says on our cloud that it sends through the platform while the platform is connected', async () => {
    const connected = await viewOf({ selfHosted: false, deliver: async () => ({ accepted: true, detail: '' }) as never }, true)
    expect([connected.way, connected.running, connected.domains]).toEqual([null, 'platform', null])
    const unlinked = await viewOf({ selfHosted: false, deliver: null }, true)
    expect(unlinked.running).toBeNull()
  })

  test('names the SMTP relay of our cloud once SMTP_HOST is set, and never on a server of its own', async () => {
    const place = { host: 'smtp.example.com', port: 465, plainHost: null, plainPort: null }
    expect((await viewOf({ selfHosted: false, cloudSmtp: place }, false)).smtp).toEqual(place)
    expect((await viewOf({ selfHosted: false, cloudSmtp: null }, false)).smtp).toBeNull()
    expect((await viewOf({ selfHosted: true, cloudSmtp: place }, true)).smtp).toBeNull()
  })
})
