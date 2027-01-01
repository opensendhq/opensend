import { API_PATHS } from '@repo/api/constants/api-paths'
import { DASHBOARD_CODE_ASKED } from '@repo/api/constants/dashboard-auth'
import { DASHBOARD_PRIVATE_ADDRESS } from '@repo/api/constants/dashboard-host'
import { fillPath } from '@repo/api/constants/paths'
import { totpCodeAt, totpStepAt } from '@repo/api/lib/dashboard/totp'
import type { DashboardTwoFactorSetup } from '@repo/api/types/interfaces/dashboard-two-factor'
import type { DashboardIdInput } from '@repo/api/types/types/dashboard-views'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DASHBOARD_ASK_FILE_TYPES } from '@repo/api/constants/dashboard-ask-files'
import { DASHBOARD_REQUEST_MAX_BYTES } from '@repo/api/constants/dashboard-requests'
import { DASHBOARD_SENDS_UNCONNECTED } from '@repo/api/constants/dashboard-service-sends'
import {
  DASHBOARD_ASK_ROLES,
  DASHBOARD_PLATFORM_TENANCIES,
  DASHBOARD_REFUSALS,
} from '@repo/api/constants/dashboard-sets'
import { pdfFileText } from '@repo/api/constants/pdf-file'
import { fakeAmazonSes } from '@repo/api/testing/fake-amazon-ses'
import { fakeCloudflareEmail } from '@repo/api/testing/fake-cloudflare-email'
import { fakeOpenEmail } from '@repo/api/testing/fake-open-email'
import { pdfFileOf, swellingPdfOf } from '@repo/api/testing/pdf-file'
import { afterEach, describe, expect, test } from 'bun:test'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  SERVER_CACHE_ASSETS,
  SERVER_AMAZON_SES_KEY_ENV,
  SERVER_CLOUDFLARE_TOKEN_ENV,
  SERVER_DATABASE_FILE,
  SERVER_DEFAULT_DATA_DIR,
  SERVER_DEFAULT_HOST,
  SERVER_DEFAULT_PORT,
  SERVER_ENGINE_DIR,
  SERVER_ENGINE_ENV,
  SERVER_ENV,
  SERVER_FILES_DIR,
  SERVER_FORWARDED_HEADER,
  SERVER_IDLE_SECONDS,
  SERVER_OWNER_BY_COMMAND,
  SERVER_OWNER_HANDED,
  SERVER_OWNER_MADE,
  SERVER_OWNER_NONE,
  SERVER_PASSWORD_SET,
  SERVER_OPEN_EMAIL_KEY_ENV,
  SERVER_PLATFORM_KEY_ENV,
  SERVER_TWO_FACTOR_OFF,
  SERVER_TWO_FACTOR_WAS_OFF,
  SERVER_PRIVATE_FILE_MODE,
  SERVER_LOOPBACK_HOSTS,
  SERVER_PROBLEMS,
  SERVER_SENDINGS,
  SERVER_SHOWN_CODES_ENV,
  SERVER_SITE_FALLBACK,
  SERVER_SITE_INDEX,
  SERVER_SWITCHES,
  SERVER_UNKNOWN_ADDRESS,
  SERVER_WILDCARD_HOSTS,
  serverOwnerIs,
  serverSetupAt,
} from '#server/constants/server'
import { SERVER_READER_WAITING_MAX } from '#server/constants/server-reader'
import { SERVER_TEST_PATHS } from '#server/constants/server-test-paths'
import {
  SERVER_TEST_ASK_SETTINGS,
  SERVER_TEST_DOCUMENT_LINE,
  SERVER_TEST_DOCUMENT_NAME,
  SERVER_TEST_DOCUMENT_TEXT,
  SERVER_TEST_GROWTH_MAX_KILOBYTES,
  SERVER_TEST_SWELLING_BYTES_MAX,
  SERVER_TEST_SWELLING_MEGABYTES,
  SERVER_TEST_ASSET,
  SERVER_TEST_MCP_ADDRESS,
  SERVER_TEST_ASSET_FILE,
  SERVER_TEST_ASSETS_DIR,
  SERVER_TEST_FONT,
  SERVER_TEST_FONT_FILE,
  SERVER_TEST_FONTS_DIR,
  SERVER_TEST_BAD_RANGES,
  SERVER_TEST_BODY_PARTS,
  SERVER_TEST_AMAZON_SES_ENV,
  SERVER_TEST_AMAZON_SES_KEY,
  SERVER_TEST_CLOUDFLARE_HOOKS,
  SERVER_TEST_CLOUDFLARE_TOKEN,
  SERVER_TEST_CLOUDFLARE_ZONE,
  SERVER_TEST_MAIL,
  SERVER_TEST_MAIL_SUBJECT,
  SERVER_TEST_HALF_KEY,
  SERVER_TEST_HALF_KEY_PROBLEMS,
  SERVER_TEST_OTHER_ACCESS_KEY_ID,
  SERVER_TEST_OTHER_CLOUDFLARE_TOKEN,
  SERVER_TEST_OTHER_SECRET,
  SERVER_TEST_QUEUE_LOOK_MS,
  SERVER_TEST_QUEUE_QUIET_MS,
  SERVER_TEST_QUEUE_WAIT_MS,
  SERVER_TEST_RAW,
  SERVER_TEST_SUPPORT,
  SERVER_TEST_CONTAINER_PEER,
  SERVER_TEST_INSIDE_HOST,
  SERVER_TEST_LAN_PEER,
  SERVER_TEST_LOOKUPS,
  SERVER_TEST_MAPPED_PEER,
  SERVER_TEST_OPEN_HOST,
  SERVER_TEST_SECURE_URL,
  SERVER_TEST_PRIVATE_RANGES,
  SERVER_TEST_RANGE_SETTING,
  SERVER_TEST_UNREAD_RANGES,
  SERVER_TEST_BROKEN,
  SERVER_TEST_BROKEN_NAMES,
  SERVER_TEST_COMPANY,
  SERVER_TEST_DOMAIN,
  SERVER_TEST_EMAIL,
  SERVER_TEST_ENGINE_FAILURE,
  SERVER_TEST_ENGINE_KEY,
  SERVER_TEST_ENGINE_MARK,
  SERVER_TEST_BROKEN_KEY,
  SERVER_TEST_CHECK_MS,
  SERVER_TEST_FILE_BYTES,
  SERVER_TEST_FILE_KEY,
  SERVER_TEST_FILE_TYPE,
  SERVER_TEST_OTHER_KEY,
  SERVER_TEST_OTHERS_MODE,
  SERVER_TEST_STREAM_ERROR,
  SERVER_TEST_STREAM_KEY,
  SERVER_TEST_STREAM_PREFIX,
  SERVER_TEST_FORWARDED,
  SERVER_TEST_FORWARDED_READ,
  SERVER_TEST_HALF_BODY,
  SERVER_TEST_HALF_HEADER,
  SERVER_TEST_HEX,
  SERVER_TEST_INDEX,
  SERVER_TEST_PAGE,
  SERVER_TEST_PAGE_DIR,
  SERVER_TEST_INVITED,
  SERVER_TEST_INVITED_NAME,
  SERVER_TEST_KNOWN_TABLE,
  SERVER_TEST_MINIMAL,
  SERVER_TEST_MINIMAL_URL,
  SERVER_TEST_NEAREST,
  SERVER_TEST_NEXT_PASSWORD,
  SERVER_TEST_OWN_SETUP_CODE,
  SERVER_TEST_PASSWORD,
  SERVER_TEST_PLAN_LIMITS,
  SERVER_TEST_OWN_TENANCY_SETTINGS,
  SERVER_TEST_ARRIVAL,
  SERVER_TEST_ARRIVAL_BYTES,
  SERVER_TEST_ARRIVAL_FILE,
  SERVER_TEST_LETTER,
  SERVER_TEST_OPEN_EMAIL_BATCH,
  SERVER_TEST_OPEN_EMAIL_KEY,
  SERVER_TEST_OPEN_EMAIL_RECORDS,
  SERVER_TEST_PLATFORM_KEY,
  SERVER_TEST_PLATFORM_SETTINGS,
  SERVER_TEST_PROXY_PEER,
  SERVER_TEST_RECEIVING_DOMAIN,
  SERVER_TEST_REMOTE_PEER,
  SERVER_TEST_SECRET_FILE,
  SERVER_TEST_SENDING_DOMAIN,
  SERVER_TEST_SECRET_TEXT,
  SERVER_TEST_SHELL,
  SERVER_TEST_SETTINGS,
  SERVER_TEST_SETTLE_MS,
  SERVER_TEST_SLOW_MAIL_MS,
  SERVER_TEST_SLOW_MAIL_PARTS,
  SERVER_TEST_SLOW_MAILS,
  SERVER_TEST_SLOW_MS,
  SERVER_TEST_SLOW_TIMEOUT_MS,
  SERVER_TEST_SETUP_ADDRESS,
  SERVER_TEST_SETUP_CODE,
  SERVER_TEST_STOP_GRACE_MS,
  SERVER_TEST_STOP_MOST_MS,
  SERVER_TEST_TEMP_PREFIX,
  SERVER_TEST_TOKEN_PARAM,
  SERVER_TEST_STRANGER,
  SERVER_TEST_STRANGER_CODE,
  SERVER_TEST_URL,
  SERVER_TEST_WEAK_PASSWORD,
  SERVER_TEST_WHOLE_REQUEST,
  SERVER_TEST_WORKSPACE_IN_HOOK,
} from '#server/constants/server-tests'
import { folderBucket } from '#server/lib/bucket'
import { applyMigrations, migrationsFolder, openServerDatabase } from '#server/lib/database'
import { documentReader } from '#server/lib/document-reader'
import {
  changePassword,
  hasAccount,
  makeOwner,
  shownOwner,
  turnOffTwoFactor,
} from '#server/lib/owner'
import { onceArrived } from '#server/lib/once-arrived'
import { trustedProxiesOf } from '#server/lib/proxies'
import { clientAddress, platformTenancyOf, startServer } from '#server/lib/server'
import { readServerSettings } from '#server/lib/settings'
import type {
  RunningServer,
  ServerLogEntry,
  ServerSettings,
} from '#server/types/interfaces/server'
import type {
  ServerTestAnswer,
  ServerTestBrowser,
  ServerTestAmazonSes,
  ServerTestCloudflare,
  ServerTestCloudflareServer,
  ServerTestDomain,
  ServerTestEmail,
  ServerTestEngine,
  ServerTestEngineCall,
  ServerTestMode,
  ServerTestOpenEmail,
  ServerTestReceived,
  ServerTestReceivedPage,
  ServerTestTable,
} from '#server/types/interfaces/server-tests'
import type { ServerEnv, ServerLookup } from '#server/types/types/server'

const folders: string[] = []
const running: RunningServer[] = []
const stoppers: (() => Promise<void>)[] = []
const logged: ServerLogEntry[] = []

const folder = (): string => {
  const made = mkdtempSync(join(tmpdir(), SERVER_TEST_TEMP_PREFIX))
  folders.push(made)
  return made
}

const siteIn = (root: string): string => {
  const site = join(root, 'site')
  mkdirSync(join(site, SERVER_TEST_ASSETS_DIR), { recursive: true })
  writeFileSync(join(site, SERVER_SITE_INDEX), SERVER_TEST_INDEX)
  writeFileSync(join(site, SERVER_TEST_ASSETS_DIR, SERVER_TEST_ASSET_FILE), SERVER_TEST_ASSET)
  mkdirSync(join(site, SERVER_TEST_FONTS_DIR), { recursive: true })
  writeFileSync(join(site, SERVER_TEST_FONTS_DIR, SERVER_TEST_FONT_FILE), SERVER_TEST_FONT)
  writeFileSync(join(root, SERVER_TEST_SECRET_FILE), SERVER_TEST_SECRET_TEXT)
  return site
}

const settingsFor = (dataDir: string, extra: ServerEnv = {}): ServerSettings => {
  const { settings, problems } = readServerSettings({
    ...SERVER_TEST_SETTINGS,
    [SERVER_ENV.DATA_DIR]: dataDir,
    ...extra,
  })
  expect(problems).toEqual([])
  if (!settings) throw new Error(problems.join(' '))
  return settings
}

const started = async (
  settings: ServerSettings,
  engine: ServerTestEngine | null = null,
  lookup?: ServerLookup,
): Promise<RunningServer> => {
  const server = await startServer(settings, {
    log: (entry) => logged.push(entry),
    lookup,
    ...(engine ? { engine: engine.module } : {}),
  })
  running.push(server)
  return server
}

const stopped = async (server: RunningServer): Promise<void> => {
  running.splice(running.indexOf(server), 1)
  await server.stop()
}

const browserOf = (server: RunningServer, origin: string = SERVER_TEST_URL): ServerTestBrowser => {
  const jar = new Map<string, string>()
  const call = async (method: string, path: string, body?: unknown): Promise<ServerTestAnswer> => {
    const cookie = [...jar].map(([name, value]) => `${name}=${value}`).join('; ')
    const answer = await fetch(`${server.localUrl}${path}`, {
      method,
      redirect: 'manual',
      headers: {
        origin,
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
        ...(cookie ? { cookie } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    for (const set of answer.headers.getSetCookie()) {
      const [pair = ''] = set.split(';')
      const at = pair.indexOf('=')
      if (pair.slice(at + 1)) jar.set(pair.slice(0, at), pair.slice(at + 1))
      else jar.delete(pair.slice(0, at))
    }
    const text = await answer.text()
    const type = answer.headers.get('content-type') ?? ''
    return {
      status: answer.status,
      body: type.includes('json') && text ? (JSON.parse(text) as unknown) : text,
      headers: answer.headers,
    }
  }
  const signIn = async (email: string): Promise<void> => {
    const done = await call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_PASSWORD, {
      email,
      password: SERVER_TEST_PASSWORD,
    })
    expect(done.status).toBe(200)
  }
  return { call, signIn }
}

const engineStandIn = (fails: boolean = false, waitMs: number = 0): ServerTestEngine => {
  const startedWith: Record<string, string | undefined>[] = []
  const calls: ServerTestEngineCall[] = []
  const stops: number[] = []
  return {
    started: startedWith,
    calls,
    stops,
    key: SERVER_TEST_ENGINE_KEY,
    module: {
      runEngine: async (env) => {
        startedWith.push(env)
        if (fails) throw new Error(SERVER_TEST_ENGINE_FAILURE)
        const http = Bun.serve({
          hostname: SERVER_DEFAULT_HOST,
          port: 0,
          idleTimeout: SERVER_IDLE_SECONDS,
          fetch: async (request) => {
            calls.push({
              path: new URL(request.url).pathname,
              authorization: request.headers.get('authorization'),
            })
            await Bun.sleep(waitMs)
            return new Response(SERVER_TEST_ENGINE_MARK)
          },
        })
        const stop = async (): Promise<void> => {
          stops.push(Date.now())
          await http.stop(true)
        }
        stoppers.push(stop)
        return {
          localUrl: `http://${SERVER_DEFAULT_HOST}:${http.port}`,
          ownerKey: SERVER_TEST_ENGINE_KEY,
          publicPaths: [SERVER_TEST_PATHS.ENGINE_PUBLIC],
          stop,
        }
      },
    },
  }
}

const staysOpen = async (server: RunningServer, text: string): Promise<boolean> => {
  const closed: number[] = []
  const socket = await Bun.connect({
    hostname: SERVER_DEFAULT_HOST,
    port: server.port,
    socket: { data: () => undefined, close: () => void closed.push(Date.now()) },
  })
  socket.write(text)
  await Bun.sleep(SERVER_TEST_SLOW_MS)
  const open = closed.length === 0
  socket.end()
  return open
}

const servedAt = (answers: (request: Request) => Promise<Response>): string => {
  const http = Bun.serve({ hostname: SERVER_DEFAULT_HOST, port: 0, fetch: answers })
  stoppers.push(async () => {
    await http.stop(true)
  })
  return `http://${SERVER_DEFAULT_HOST}:${http.port}`
}

const openEmailStandIn = (): ServerTestOpenEmail => {
  const api = fakeOpenEmail(SERVER_TEST_OPEN_EMAIL_KEY, Date.now)
  return { api, url: servedAt((request) => api.fetcher(request)) }
}

const cloudflareStandIn = (): ServerTestCloudflare => {
  const api = fakeCloudflareEmail(SERVER_TEST_CLOUDFLARE_TOKEN, Date.now)
  return { api, url: servedAt((request) => api.fetcher(request)) }
}

const serverAtCloudflare = async (dataDir: string): Promise<ServerTestCloudflareServer> => {
  const cloudflare = cloudflareStandIn()
  const settings = settingsFor(dataDir, {
    SERVER_URL: SERVER_TEST_MINIMAL_URL,
    CLOUDFLARE_EMAIL_TOKEN: SERVER_TEST_CLOUDFLARE_TOKEN,
    CLOUDFLARE_EMAIL_API_URL: cloudflare.url,
  })
  await makeOwner(settings, SERVER_TEST_EMAIL, SERVER_TEST_PASSWORD)
  const server = await started(settings)
  cloudflare.api.reachedBy((request) => {
    expect(request.url.startsWith(SERVER_TEST_MINIMAL_URL)).toBe(true)
    return fetch(new Request(request.url.replace(SERVER_TEST_MINIMAL_URL, server.localUrl), request))
  })
  const owner = browserOf(server, SERVER_TEST_MINIMAL_URL)
  await owner.signIn(SERVER_TEST_EMAIL)
  cloudflare.api.zone(SERVER_TEST_CLOUDFLARE_ZONE)
  const made = await owner.call('POST', API_PATHS.DASHBOARD_DOMAINS, {
    name: SERVER_TEST_SENDING_DOMAIN,
  })
  expect(made.body).toMatchObject({ status: 'verified' })
  return { ...cloudflare, server, owner, domain: made.body as ServerTestDomain }
}

const receivesAtCloudflare = async ({
  owner,
  domain: { id },
}: ServerTestCloudflareServer): Promise<void> => {
  await owner.call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_PUBLISH, { id }), {})
  const inbox = await owner.call('POST', API_PATHS.DASHBOARD_INBOXES, {
    address: SERVER_TEST_SUPPORT,
  })
  expect(inbox.status).toBe(200)
}

const slowly = (bytes: Uint8Array): ReadableStream<Uint8Array> => {
  const step = Math.ceil(bytes.length / SERVER_TEST_SLOW_MAIL_PARTS)
  const sent: Uint8Array[] = []
  return new ReadableStream({
    pull: async (controller) => {
      await Bun.sleep(SERVER_TEST_SLOW_MAIL_MS / SERVER_TEST_SLOW_MAIL_PARTS)
      const from = sent.length * step
      if (from >= bytes.length) return controller.close()
      const part = bytes.subarray(from, from + step)
      sent.push(part)
      controller.enqueue(part)
    },
  })
}

const waitedForSlowMails = async (): Promise<unknown[]> => {
  const world = await serverAtCloudflare(join(folder(), 'data'))
  await receivesAtCloudflare(world)
  const { api, server } = world
  const begun: Request[] = []
  api.reachedBy(async (request) => {
    begun.push(request)
    const isSlow = begun.length <= SERVER_TEST_SLOW_MAILS
    const bytes = new Uint8Array(await request.arrayBuffer())
    return fetch(request.url.replace(SERVER_TEST_MINIMAL_URL, server.localUrl), {
      method: request.method,
      headers: request.headers,
      body: isSlow ? slowly(bytes) : bytes,
    })
  })
  const mails = Array.from({ length: SERVER_TEST_SLOW_MAILS + 1 }, (_, index) =>
    api.arrive({
      from: 'bounce@mailer.example.net',
      to: SERVER_TEST_SUPPORT,
      raw: SERVER_TEST_MAIL.replace('<q1@', `<q${index}@`),
    }),
  )
  return Promise.all(mails)
}

const amazonSesStandIn = (): ServerTestAmazonSes => {
  const api = fakeAmazonSes(SERVER_TEST_AMAZON_SES_KEY, Date.now)
  return { api, url: servedAt((request) => api.fetcher(request)) }
}

const comes = async (isThere: () => Promise<boolean>): Promise<boolean> => {
  const until = Date.now() + SERVER_TEST_QUEUE_WAIT_MS
  while (Date.now() < until) {
    if (await isThere()) return true
    await Bun.sleep(SERVER_TEST_QUEUE_LOOK_MS)
  }
  return isThere()
}

const filesKept = (dataDir: string): string[] => {
  const filesDir = join(dataDir, SERVER_FILES_DIR)
  return readdirSync(filesDir, { recursive: true, encoding: 'utf8' })
    .map((name) => join(filesDir, name))
    .filter((path) => statSync(path).isFile())
    .map((path) => readFileSync(path, 'utf8'))
}

afterEach(async () => {
  await Promise.allSettled(running.splice(0).map((server) => server.stop()))
  await Promise.allSettled(stoppers.splice(0).map((stop) => stop()))
  for (const made of folders.splice(0)) rmSync(made, { recursive: true, force: true })
  logged.length = 0
})

describe('reading the settings', () => {
  test('an address and a secret are enough, and the rest has its default', () => {
    const { settings, problems } = readServerSettings(SERVER_TEST_MINIMAL)
    expect(problems).toEqual([])
    expect(settings).toEqual({
      url: SERVER_TEST_MINIMAL_URL,
      host: SERVER_DEFAULT_HOST,
      port: SERVER_DEFAULT_PORT,
      dataDir: SERVER_DEFAULT_DATA_DIR,
      siteDir: null,
      engine: true,
      signUps: 'closed',
      signUpsGiven: false,
      planLimits: '',
      setupCode: null,
      trustedProxies: [],
      privateHosts: false,
      passed: {
        AUTH_SECRET: SERVER_TEST_MINIMAL.AUTH_SECRET,
        MAIL_FROM: SERVER_TEST_MINIMAL.MAIL_FROM,
      },
      engineEnv: { ENGINE_SMTP_PORT: SERVER_TEST_MINIMAL.ENGINE_SMTP_PORT ?? '' },
      smtp: null,
    })
  })

  test('private hosts are closed unless they are switched on', () => {
    const read = (value: string) =>
      readServerSettings({ ...SERVER_TEST_SETTINGS, [SERVER_ENV.PRIVATE_HOSTS]: value })
    expect(read('').settings?.privateHosts).toBe(false)
    expect(read('off').settings?.privateHosts).toBe(false)
    expect(read('on').settings?.privateHosts).toBe(true)
    expect(read('yes').settings).toBeNull()
    expect(read('yes').problems.join(' ')).toContain(SERVER_ENV.PRIVATE_HOSTS)
  })

  test('codes that are shown on the page are never shown to a network', () => {
    const listening = (host: string) =>
      readServerSettings({ ...SERVER_TEST_SETTINGS, [SERVER_ENV.HOST]: host })
    for (const host of ['', ...SERVER_LOOPBACK_HOSTS]) {
      expect(listening(host).problems).toEqual([])
    }
    for (const host of [...SERVER_WILDCARD_HOSTS, SERVER_TEST_OPEN_HOST]) {
      const { settings, problems } = listening(host)
      expect(settings).toBeNull()
      expect(problems).toEqual([
        SERVER_PROBLEMS.shownCodes(SERVER_SHOWN_CODES_ENV, SERVER_ENV.HOST),
      ])
    }
    const { settings } = readServerSettings({
      ...SERVER_TEST_SETTINGS,
      [SERVER_ENV.HOST]: SERVER_TEST_OPEN_HOST,
      [SERVER_SHOWN_CODES_ENV]: SERVER_SWITCHES.OFF,
    })
    expect(settings?.host).toBe(SERVER_TEST_OPEN_HOST)
  })

  test('every wrong value is named, and no settings come back', () => {
    const { settings, problems } = readServerSettings(SERVER_TEST_BROKEN)
    expect(settings).toBeNull()
    const unnamed = SERVER_TEST_BROKEN_NAMES.filter(
      (name) => !problems.some((problem) => problem.includes(name)),
    )
    expect(unnamed).toEqual([])
    expect(problems.join(' ')).not.toContain(SERVER_TEST_BROKEN.AUTH_SECRET ?? '')
  })
})

describe('the database file', () => {
  test('is private, takes each migration once and keeps them', () => {
    const dataDir = folder()
    const first = openServerDatabase(dataDir)
    const applied = applyMigrations(first.raw, migrationsFolder())
    expect(applied.length).toBeGreaterThan(0)
    expect(applyMigrations(first.raw, migrationsFolder())).toEqual([])
    const mode = first.raw.query('PRAGMA journal_mode').get() as ServerTestMode
    expect(mode.journal_mode).toBe('wal')
    first.raw.close()

    const file = join(dataDir, SERVER_DATABASE_FILE)
    expect(statSync(file).mode & SERVER_PRIVATE_FILE_MODE).toBe(SERVER_PRIVATE_FILE_MODE)
    const second = openServerDatabase(dataDir)
    expect(applyMigrations(second.raw, migrationsFolder())).toEqual([])
    const tables = second.raw
      .query('SELECT name FROM sqlite_master WHERE type = ?1 AND name = ?2')
      .all('table', SERVER_TEST_KNOWN_TABLE) as ServerTestTable[]
    expect(tables).toHaveLength(1)
    second.raw.close()
  })
})

describe('the file folder', () => {
  test('stores, returns and removes a file, and a key cannot name a place outside it', async () => {
    const root = folder()
    const inside = join(root, SERVER_FILES_DIR)
    const bucket = folderBucket(inside)
    const bytes = new Uint8Array(SERVER_TEST_FILE_BYTES)
    await bucket.put(SERVER_TEST_FILE_KEY, bytes, {
      httpMetadata: { contentType: SERVER_TEST_FILE_TYPE },
    })
    expect(readdirSync(root)).toEqual([SERVER_FILES_DIR])
    expect(readdirSync(inside)).toHaveLength(2)
    const held = await bucket.get(SERVER_TEST_FILE_KEY)
    expect(held?.size).toBe(bytes.byteLength)
    expect(held?.httpMetadata?.contentType).toBe(SERVER_TEST_FILE_TYPE)
    const body = held ? new Uint8Array(await new Response(held.body).arrayBuffer()) : null
    expect(body).toEqual(bytes)
    await bucket.delete([SERVER_TEST_FILE_KEY])
    expect(await bucket.get(SERVER_TEST_FILE_KEY)).toBeNull()
    expect(readdirSync(inside)).toEqual([])
  })

  test('keeps a stream only when it ends well, and lists what it holds by the start of a key', async () => {
    const inside = join(folder(), SERVER_FILES_DIR)
    const bucket = folderBucket(inside)
    const bytes = new Uint8Array(SERVER_TEST_FILE_BYTES)
    const whole = new Response(bytes).body
    expect(whole).not.toBeNull()
    if (!whole) return
    await bucket.put(SERVER_TEST_STREAM_KEY, whole, {
      httpMetadata: { contentType: SERVER_TEST_FILE_TYPE },
    })
    const held = await bucket.get(SERVER_TEST_STREAM_KEY)
    expect(held?.size).toBe(bytes.byteLength)
    expect(held?.httpMetadata?.contentType).toBe(SERVER_TEST_FILE_TYPE)
    expect(held ? new Uint8Array(await new Response(held.body).arrayBuffer()) : null).toEqual(bytes)
    expect(readdirSync(inside)).toHaveLength(2)
    for (const name of readdirSync(inside)) {
      expect(statSync(join(inside, name)).mode & SERVER_TEST_OTHERS_MODE).toBe(0)
    }

    const broken = new ReadableStream<Uint8Array>({
      start: (controller) => {
        controller.enqueue(bytes)
        controller.error(new Error(SERVER_TEST_STREAM_ERROR))
      },
    })
    await expect(bucket.put(SERVER_TEST_BROKEN_KEY, broken)).rejects.toThrow(SERVER_TEST_STREAM_ERROR)
    expect(await bucket.get(SERVER_TEST_BROKEN_KEY)).toBeNull()
    expect(readdirSync(inside)).toHaveLength(2)

    await bucket.put(SERVER_TEST_OTHER_KEY, bytes)
    expect(await bucket.list({ prefix: SERVER_TEST_STREAM_PREFIX })).toEqual({
      objects: [{ key: SERVER_TEST_STREAM_KEY }],
      truncated: false,
    })
    expect((await bucket.list({})).objects).toHaveLength(2)
    await bucket.delete([SERVER_TEST_STREAM_KEY, SERVER_TEST_OTHER_KEY])
    expect((await bucket.list({})).objects).toEqual([])
  })
})

describe('the server', () => {
  test('answers the API and serves the site from one address', async () => {
    const root = folder()
    const server = await started(
      settingsFor(join(root, 'data'), { [SERVER_ENV.SITE_DIR]: siteIn(root) }),
    )
    const browser = browserOf(server)
    expect(server.migrations.length).toBeGreaterThan(0)
    expect(server.sending).toBe(SERVER_SENDINGS.NONE)

    const health = await browser.call('GET', API_PATHS.DASHBOARD_HEALTH)
    expect(health.status).toBe(200)
    const linked = fillPath(API_PATHS.DASHBOARD_HOOK_NEXTMAIL_WORKSPACE, { workspaceId: 'ws_none' })
    const hook = await browser.call('POST', linked, {})
    expect(hook.status).toBe(401)
    expect(JSON.stringify(hook.body)).toContain('unverified')
    const home = await browser.call('GET', SERVER_TEST_PATHS.HOME)
    expect(home.body).toBe(SERVER_TEST_INDEX)
    const deep = await browser.call('GET', SERVER_TEST_PATHS.DEEP_PAGE)
    expect(deep).toMatchObject({ status: 200, body: SERVER_TEST_INDEX })
    const asset = await browser.call('GET', SERVER_TEST_PATHS.ASSET)
    expect(asset.body).toBe(SERVER_TEST_ASSET)
    expect(asset.headers.get('cache-control')).toBe(SERVER_CACHE_ASSETS)
    expect(asset.headers.get('access-control-allow-origin')).toBeNull()
    const font = await browser.call('GET', SERVER_TEST_PATHS.FONT)
    expect(font.body).toBe(SERVER_TEST_FONT)
    expect(font.headers.get('access-control-allow-origin')).toBe('*')
    expect(font.headers.get('cache-control')).toBe('public, max-age=86400, stale-while-revalidate=604800')
    expect((await browser.call('GET', SERVER_TEST_PATHS.MISSING_ASSET)).status).toBe(404)
    expect((await browser.call('POST', SERVER_TEST_PATHS.DEEP_PAGE, {})).status).toBe(405)
    const outside = await browser.call('GET', SERVER_TEST_PATHS.OUTSIDE)
    expect(outside.body).toBe(SERVER_TEST_INDEX)
    expect(String(outside.body)).not.toContain(SERVER_TEST_SECRET_TEXT)
    const unknown = await browser.call('GET', SERVER_TEST_PATHS.UNKNOWN_API)
    expect(unknown.status).toBe(404)
    expect(unknown.headers.get('content-type')).toContain('json')
    const agent = await browser.call('POST', API_PATHS.DASHBOARD_MCP, {})
    expect(agent.status).toBe(401)
    expect(agent.headers.get('www-authenticate')).toContain(API_PATHS.OAUTH_RESOURCE_METADATA_MCP)
    const signIn = await browser.call('GET', API_PATHS.OAUTH_RESOURCE_METADATA_MCP)
    expect(signIn.body).toMatchObject({ resource: expect.stringMatching(SERVER_TEST_MCP_ADDRESS) })
    const chatgpt = await browser.call('POST', API_PATHS.DASHBOARD_MCP_CHATGPT, {})
    expect(chatgpt.status).toBe(401)
    expect(chatgpt.headers.get('www-authenticate')).toContain(
      API_PATHS.OAUTH_RESOURCE_METADATA_MCP_CHATGPT,
    )
    const chatgptSignIn = await browser.call('GET', API_PATHS.OAUTH_RESOURCE_METADATA_MCP_CHATGPT)
    expect(chatgptSignIn.body).toMatchObject({
      resource: expect.stringContaining(API_PATHS.DASHBOARD_MCP_CHATGPT),
    })
  })

  test('lets no other site frame a page or guess its type, and asks for https where it is served over it', async () => {
    const root = folder()
    const site = { [SERVER_ENV.SITE_DIR]: siteIn(root) }
    const plain = browserOf(await started(settingsFor(join(root, 'plain'), site)))
    const secure = browserOf(
      await started(
        settingsFor(join(root, 'secure'), { ...site, [SERVER_ENV.URL]: SERVER_TEST_SECURE_URL }),
      ),
    )
    const { HOME, DEEP_PAGE, ASSET } = SERVER_TEST_PATHS
    for (const path of [HOME, DEEP_PAGE, ASSET]) {
      const { headers } = await plain.call('GET', path)
      expect(headers.get('content-security-policy')).toBe("frame-ancestors 'self'")
      expect(headers.get('x-content-type-options')).toBe('nosniff')
      expect(headers.get('strict-transport-security')).toBeNull()
      const over = await secure.call('GET', path)
      expect(over.headers.get('content-security-policy')).toBe("frame-ancestors 'self'")
      expect(over.headers.get('strict-transport-security')).toBe('max-age=31536000')
    }
    const script = await plain.call('GET', ASSET)
    expect(script.headers.get('content-type')).toContain('javascript')
  })

  test('refuses a request larger than any email before it reads it', async () => {
    const server = await started(settingsFor(folder()))
    const answer = await fetch(`${server.localUrl}${API_PATHS.DASHBOARD_EMAILS}`, {
      method: 'POST',
      body: new Uint8Array(DASHBOARD_REQUEST_MAX_BYTES + 1),
    })
    expect(answer.status).toBe(413)
  })

  test('counts a request as arrived when the last of its body is there', async () => {
    const arrived: string[] = []
    onceArrived(new Request(SERVER_TEST_URL), () => arrived.push(''))
    expect(arrived).toHaveLength(1)
    const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>()
    const writer = writable.getWriter()
    const sent = new Request(SERVER_TEST_URL, { method: 'POST', body: readable })
    const text = onceArrived(sent, () => arrived.push('')).text()
    for (const part of SERVER_TEST_BODY_PARTS) {
      expect(arrived).toHaveLength(1)
      await writer.write(new TextEncoder().encode(part))
      await Bun.sleep(SERVER_TEST_SETTLE_MS)
    }
    await writer.close()
    expect(await text).toBe(SERVER_TEST_BODY_PARTS.join(''))
    expect(arrived).toHaveLength(2)
  })

  test(
    'drops a request that stops half-way, and waits for a slow answer, for the next request and for a mail whose turn comes late',
    async () => {
      const settings = settingsFor(join(folder(), 'data'), { [SERVER_ENV.ENGINE]: 'on' })
      const server = await started(settings, engineStandIn(false, SERVER_TEST_SLOW_MS))
      const [slow, mails, ...open] = await Promise.all([
        browserOf(server).call('GET', SERVER_TEST_PATHS.TRACKED),
        waitedForSlowMails(),
        staysOpen(server, SERVER_TEST_HALF_HEADER),
        staysOpen(server, SERVER_TEST_HALF_BODY),
        staysOpen(server, SERVER_TEST_WHOLE_REQUEST),
      ])
      expect(slow.body).toBe(SERVER_TEST_ENGINE_MARK)
      expect(open).toEqual([false, false, true])
      expect(mails).toHaveLength(SERVER_TEST_SLOW_MAILS + 1)
      for (const mail of mails) expect(mail).toEqual({ taken: true, rejected: null, failed: null })
    },
    SERVER_TEST_SLOW_TIMEOUT_MS,
  )

  test('serves a page made at build time as itself, and the empty shell for every other path', async () => {
    const root = folder()
    const site = siteIn(root)
    mkdirSync(join(site, SERVER_TEST_PAGE_DIR))
    writeFileSync(join(site, SERVER_TEST_PAGE_DIR, SERVER_SITE_INDEX), SERVER_TEST_PAGE)
    const server = await started(settingsFor(join(root, 'data'), { [SERVER_ENV.SITE_DIR]: site }))
    const browser = browserOf(server)
    expect((await browser.call('GET', SERVER_TEST_PATHS.BUILT_PAGE)).body).toBe(SERVER_TEST_PAGE)
    expect((await browser.call('GET', SERVER_TEST_PATHS.BUILT_PAGE_SLASH)).body).toBe(SERVER_TEST_PAGE)
    expect((await browser.call('GET', SERVER_TEST_PATHS.DEEP_PAGE)).body).toBe(SERVER_TEST_INDEX)

    writeFileSync(join(site, SERVER_SITE_FALLBACK), SERVER_TEST_SHELL)
    expect((await browser.call('GET', SERVER_TEST_PATHS.HOME)).body).toBe(SERVER_TEST_INDEX)
    expect((await browser.call('GET', SERVER_TEST_PATHS.BUILT_PAGE)).body).toBe(SERVER_TEST_PAGE)
    expect((await browser.call('GET', SERVER_TEST_PATHS.DEEP_PAGE)).body).toBe(SERVER_TEST_SHELL)
    expect((await browser.call('GET', SERVER_TEST_PATHS.OUTSIDE)).body).toBe(SERVER_TEST_SHELL)
  })

  test('says so when the site is not built, and the API still answers', async () => {
    const root = folder()
    const server = await started(
      settingsFor(join(root, 'data'), { [SERVER_ENV.SITE_DIR]: join(root, 'nothing') }),
    )
    const browser = browserOf(server)
    expect((await browser.call('GET', SERVER_TEST_PATHS.HOME)).status).toBe(404)
    expect((await browser.call('GET', API_PATHS.DASHBOARD_HEALTH)).status).toBe(200)
  })

  test('the owner made at setup signs in with a password, and the account outlives a restart', async () => {
    const dataDir = join(folder(), 'data')
    const weak = await makeOwner(settingsFor(dataDir), SERVER_TEST_EMAIL, SERVER_TEST_WEAK_PASSWORD)
    expect(weak.done).toBe(false)
    expect(weak.lines.length).toBeGreaterThan(0)
    const unowned = await shownOwner(settingsFor(dataDir))
    expect(unowned.done).toBe(false)
    expect(unowned.lines).toHaveLength(3)
    expect(unowned.lines[0]).toBe(SERVER_OWNER_NONE)
    expect(unowned.lines[1]).toContain(` ${SERVER_TEST_SETUP_ADDRESS}`)
    expect(unowned.lines[2]).toBe(SERVER_OWNER_BY_COMMAND)
    expect(await makeOwner(settingsFor(dataDir), SERVER_TEST_EMAIL, SERVER_TEST_PASSWORD)).toEqual({
      done: true,
      lines: [SERVER_OWNER_MADE],
    })
    expect(await shownOwner(settingsFor(dataDir))).toEqual({
      done: true,
      lines: [serverOwnerIs(SERVER_TEST_EMAIL)],
    })
    expect(await makeOwner(settingsFor(dataDir), SERVER_TEST_EMAIL)).toEqual({
      done: true,
      lines: [SERVER_OWNER_HANDED],
    })
    expect(await hasAccount(settingsFor(dataDir), SERVER_TEST_EMAIL)).toBe(true)
    expect(await hasAccount(settingsFor(dataDir), SERVER_TEST_STRANGER)).toBe(false)
    expect((await makeOwner(settingsFor(dataDir), SERVER_TEST_STRANGER)).done).toBe(false)
    const first = await started(settingsFor(dataDir))
    const browser = browserOf(first)
    expect((await browser.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).status).toBe(401)
    await browser.signIn(SERVER_TEST_EMAIL)
    const account = await browser.call('GET', API_PATHS.DASHBOARD_ACCOUNT)
    expect(account.status).toBe(200)
    expect(JSON.stringify(account.body)).toContain(SERVER_TEST_EMAIL)
    await first.runSchedule()
    expect(logged.filter((entry) => entry.event === 'schedule_failed')).toEqual([])
    await stopped(first)

    const second = await started(settingsFor(dataDir, { [SERVER_ENV.PORT]: String(first.port) }))
    expect(second.port).toBe(first.port)
    expect(second.migrations).toEqual([])
    const later = await fetch(`${second.localUrl}${API_PATHS.DASHBOARD_HEALTH}`)
    expect(later.status).toBe(200)
    const again = browserOf(second)
    expect((await again.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).status).toBe(401)
    await again.signIn(SERVER_TEST_EMAIL)
    const kept = await again.call('GET', API_PATHS.DASHBOARD_ACCOUNT)
    expect(JSON.stringify(kept.body)).toBe(JSON.stringify(account.body))
  })

  test('gets its owner while it is running, which is how a server set up at first boot gets one', async () => {
    const settings = settingsFor(join(folder(), 'data'))
    const server = await started(settings)
    const browser = browserOf(server)
    const early = await browser.call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_PASSWORD, {
      email: SERVER_TEST_EMAIL,
      password: SERVER_TEST_PASSWORD,
    })
    expect(early.status).not.toBe(200)
    expect(await makeOwner(settings, SERVER_TEST_EMAIL, SERVER_TEST_PASSWORD)).toEqual({
      done: true,
      lines: [SERVER_OWNER_MADE],
    })
    await browser.signIn(SERVER_TEST_EMAIL)
    const account = await browser.call('GET', API_PATHS.DASHBOARD_ACCOUNT)
    expect(account.status).toBe(200)
    expect(JSON.stringify(account.body)).toContain(SERVER_TEST_EMAIL)
    expect((await browser.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(200)
  })

  test('says where a new server is set up and with which code, and the browser makes its owner there', async () => {
    const dataDir = join(folder(), 'data')
    const first = await started(settingsFor(dataDir))
    const code = first.setupCode ?? ''
    expect(code).toMatch(SERVER_TEST_SETUP_CODE)
    expect(logged.filter((entry) => entry.event === 'setup_needed').map((entry) => entry.fields)).toEqual([
      { open: `${SERVER_TEST_SETUP_ADDRESS}${code}`, code },
    ])
    expect((await shownOwner(settingsFor(dataDir))).lines[1]).toBe(
      serverSetupAt(`${SERVER_TEST_SETUP_ADDRESS}${code}`, code),
    )

    const browser = browserOf(first)
    expect((await browser.call('GET', API_PATHS.DASHBOARD_SIGN_IN_SETUP)).body).toEqual({ needed: true })
    const setUp = (given: string): Promise<ServerTestAnswer> =>
      browser.call('POST', API_PATHS.DASHBOARD_SIGN_IN_SETUP, {
        code: given,
        company: SERVER_TEST_COMPANY,
        email: SERVER_TEST_EMAIL,
        password: SERVER_TEST_PASSWORD,
      })
    expect((await setUp(SERVER_TEST_OWN_SETUP_CODE)).status).toBe(403)
    expect((await setUp(code)).status).toBe(201)
    expect((await browser.call('GET', API_PATHS.DASHBOARD_SIGN_IN_SETUP)).body).toEqual({ needed: false })
    await browser.signIn(SERVER_TEST_EMAIL)
    const workspace = await browser.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(JSON.stringify(workspace.body)).toContain(SERVER_TEST_COMPANY)
    expect(await shownOwner(settingsFor(dataDir))).toEqual({
      done: true,
      lines: [serverOwnerIs(SERVER_TEST_EMAIL)],
    })
    expect((await setUp(code)).status).toBe(409)
    await stopped(first)

    logged.length = 0
    const second = await started(settingsFor(dataDir))
    expect(second.setupCode).toBeNull()
    expect(logged.filter((entry) => entry.event === 'setup_needed')).toEqual([])
  })

  test('takes the setup code its settings give, as a first boot does, and refuses one that is too short', async () => {
    const settings = settingsFor(join(folder(), 'data'), {
      [SERVER_ENV.SETUP_CODE]: SERVER_TEST_OWN_SETUP_CODE,
    })
    const server = await started(settings)
    expect(server.setupCode).toBe(SERVER_TEST_OWN_SETUP_CODE)
    const made = await browserOf(server).call('POST', API_PATHS.DASHBOARD_SIGN_IN_SETUP, {
      code: SERVER_TEST_OWN_SETUP_CODE.toLowerCase(),
      company: SERVER_TEST_COMPANY,
      email: SERVER_TEST_EMAIL,
      password: SERVER_TEST_PASSWORD,
    })
    expect(made.status).toBe(201)

    const short = readServerSettings({ ...SERVER_TEST_SETTINGS, [SERVER_ENV.SETUP_CODE]: 'abc-123' })
    expect(short.settings).toBeNull()
    expect(short.problems.join(' ')).toContain(SERVER_ENV.SETUP_CODE)
    const spaced = readServerSettings({
      ...SERVER_TEST_SETTINGS,
      [SERVER_ENV.SETUP_CODE]: 'a phrase with spaces in it',
    })
    expect(spaced.settings).toBeNull()
  })

  test('takes the client address from a proxy in a trusted range too, as in the group of containers', () => {
    const forwarded = new Request(SERVER_TEST_URL, {
      headers: { [SERVER_FORWARDED_HEADER]: SERVER_TEST_FORWARDED },
    })
    const trusted = trustedProxiesOf(SERVER_TEST_PRIVATE_RANGES)
    expect(clientAddress(forwarded, SERVER_TEST_CONTAINER_PEER, trusted)).toBe(SERVER_TEST_NEAREST)
    expect(clientAddress(forwarded, SERVER_TEST_MAPPED_PEER, trusted)).toBe(SERVER_TEST_NEAREST)
    expect(clientAddress(forwarded, SERVER_TEST_CONTAINER_PEER)).toBe(SERVER_TEST_CONTAINER_PEER)
    expect(clientAddress(forwarded, SERVER_TEST_LAN_PEER, trusted)).toBe(SERVER_TEST_LAN_PEER)
    expect(clientAddress(forwarded, SERVER_TEST_REMOTE_PEER, trusted)).toBe(SERVER_TEST_REMOTE_PEER)

    const read = readServerSettings({
      ...SERVER_TEST_SETTINGS,
      [SERVER_ENV.TRUSTED_PROXIES]: SERVER_TEST_RANGE_SETTING,
    })
    expect(read.settings?.trustedProxies).toEqual(SERVER_TEST_PRIVATE_RANGES)
    const refused = readServerSettings({
      ...SERVER_TEST_SETTINGS,
      [SERVER_ENV.TRUSTED_PROXIES]: SERVER_TEST_BAD_RANGES,
    })
    expect(refused.settings).toBeNull()
    expect(refused.problems).toEqual([
      SERVER_PROBLEMS.notProxies(SERVER_ENV.TRUSTED_PROXIES, SERVER_TEST_UNREAD_RANGES),
    ])
  })

  test('takes the client address from the proxy in front of it, and from nobody else', () => {
    const forwarded = new Request(SERVER_TEST_URL, {
      headers: { [SERVER_FORWARDED_HEADER]: SERVER_TEST_FORWARDED },
    })
    expect(clientAddress(forwarded, SERVER_TEST_PROXY_PEER)).toBe(SERVER_TEST_NEAREST)
    expect(clientAddress(forwarded, SERVER_TEST_REMOTE_PEER)).toBe(SERVER_TEST_REMOTE_PEER)
    expect(clientAddress(new Request(SERVER_TEST_URL), SERVER_TEST_PROXY_PEER)).toBe(
      SERVER_TEST_PROXY_PEER,
    )
    expect(clientAddress(new Request(SERVER_TEST_URL), null)).toBe(SERVER_UNKNOWN_ADDRESS)
  })

  test('believes a proxy only when what it forwards is an address, so nobody makes up a new visitor', () => {
    const read = Object.keys(SERVER_TEST_FORWARDED_READ).map((forwarded) => [
      forwarded,
      clientAddress(
        new Request(SERVER_TEST_URL, { headers: { [SERVER_FORWARDED_HEADER]: forwarded } }),
        SERVER_TEST_PROXY_PEER,
      ),
    ])
    expect(read).toEqual(Object.entries(SERVER_TEST_FORWARDED_READ))
  })
})

describe('a host that leads into a private network', () => {
  const lookup: ServerLookup = async (host) => SERVER_TEST_LOOKUPS[host] ?? []

  test('gets no webhook from a running server, and the delivery says why', async () => {
    const settings = settingsFor(join(folder(), 'data'))
    await makeOwner(settings, SERVER_TEST_EMAIL, SERVER_TEST_PASSWORD)
    const server = await started(settings, null, lookup)
    const owner = browserOf(server)
    await owner.signIn(SERVER_TEST_EMAIL)
    const hook = await owner.call('POST', API_PATHS.DASHBOARD_WEBHOOKS, {
      url: `https://${SERVER_TEST_INSIDE_HOST}/hook`,
    })
    expect(hook.status).toBe(200)
    const { id } = hook.body as DashboardIdInput
    const tried = await owner.call('POST', fillPath(API_PATHS.DASHBOARD_WEBHOOK_TEST, { id }))
    expect(tried.body).toMatchObject({ status: 0, error: DASHBOARD_PRIVATE_ADDRESS })
    expect(DASHBOARD_PRIVATE_ADDRESS).toContain(`${SERVER_ENV.PRIVATE_HOSTS}=${SERVER_SWITCHES.ON}`)
  })
})

describe('a document somebody hands the assistant', () => {
  test('is opened in a process of its own, which is stopped when the file swells', async () => {
    const read = documentReader()
    const honest = pdfFileOf(pdfFileText([SERVER_TEST_DOCUMENT_LINE]))
    const swelling = swellingPdfOf(SERVER_TEST_SWELLING_MEGABYTES)
    expect(swelling.length).toBeLessThan(SERVER_TEST_SWELLING_BYTES_MAX)
    const before = process.resourceUsage().maxRSS
    expect(await read(DASHBOARD_ASK_FILE_TYPES.PDF, honest)).toBe(SERVER_TEST_DOCUMENT_TEXT)
    expect(await read(DASHBOARD_ASK_FILE_TYPES.PDF, swelling)).toBeNull()
    expect(await read(DASHBOARD_ASK_FILE_TYPES.PDF, new Uint8Array(1))).toBeNull()
    expect(await read(DASHBOARD_ASK_FILE_TYPES.PDF, honest)).toBe(SERVER_TEST_DOCUMENT_TEXT)
    expect(process.resourceUsage().maxRSS - before).toBeLessThan(SERVER_TEST_GROWTH_MAX_KILOBYTES)
  })

  test('waits for the one before it, and is refused once too many wait', async () => {
    const gates: (() => void)[] = []
    const read = documentReader(async (type) => {
      await new Promise<void>((resolve) => gates.push(resolve))
      return type
    })
    const bytes = new Uint8Array(1)
    const taken = Array.from({ length: SERVER_READER_WAITING_MAX + 1 }, () =>
      read(DASHBOARD_ASK_FILE_TYPES.PDF, bytes),
    )
    expect(await read(DASHBOARD_ASK_FILE_TYPES.PDF, bytes)).toBeNull()
    for (const [index, one] of taken.entries()) {
      expect(gates).toHaveLength(index + 1)
      gates[index]?.()
      expect(await one).toBe(DASHBOARD_ASK_FILE_TYPES.PDF)
      await Bun.sleep(0)
    }
    const next = read(DASHBOARD_ASK_FILE_TYPES.PDF, bytes)
    await Bun.sleep(0)
    gates.at(-1)?.()
    expect(await next).toBe(DASHBOARD_ASK_FILE_TYPES.PDF)
  })

  test('cannot take the running server down', async () => {
    const settings = settingsFor(folder(), SERVER_TEST_ASK_SETTINGS)
    const server = await started(settings)
    expect((await makeOwner(settings, SERVER_TEST_EMAIL, SERVER_TEST_PASSWORD)).done).toBe(true)
    const owner = browserOf(server)
    await owner.signIn(SERVER_TEST_EMAIL)
    const before = process.resourceUsage().maxRSS
    const answer = await owner.call('POST', API_PATHS.DASHBOARD_ASK, {
      messages: [
        {
          role: DASHBOARD_ASK_ROLES.USER,
          text: SERVER_TEST_DOCUMENT_NAME,
          files: [
            {
              name: SERVER_TEST_DOCUMENT_NAME,
              content: Buffer.from(swellingPdfOf(SERVER_TEST_SWELLING_MEGABYTES)).toString('base64'),
            },
          ],
        },
      ],
    })
    expect(answer.status).toBe(422)
    expect(answer.body).toMatchObject({ error: { code: DASHBOARD_REFUSALS.ASK_FILE_UNREADABLE } })
    expect(process.resourceUsage().maxRSS - before).toBeLessThan(SERVER_TEST_GROWTH_MAX_KILOBYTES)
    expect((await owner.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).status).toBe(200)
  })
})

describe('a server of one\'s own', () => {
  test('makes no code for a stranger unless its owner opens it, and tells the stranger nothing', async () => {
    const closed = await started(settingsFor(join(folder(), 'data')))
    const stranger = browserOf(closed)
    const asked = await stranger.call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, {
      email: SERVER_TEST_STRANGER,
      type: 'sign-in',
    })
    expect(asked.status).toBe(200)
    expect(asked.body).toEqual(DASHBOARD_CODE_ASKED)
    expect((await stranger.call('GET', SERVER_TEST_STRANGER_CODE)).status).toBe(404)
    const options = await stranger.call('GET', API_PATHS.DASHBOARD_SIGN_IN_OPTIONS)
    expect(options.body).toMatchObject({ password: true, invitedOnly: true })

    const open = await started(
      settingsFor(join(folder(), 'data'), { [SERVER_ENV.SIGN_UPS]: 'open' }),
    )
    const guest = browserOf(open)
    const welcomed = await guest.call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, {
      email: SERVER_TEST_STRANGER,
      type: 'sign-in',
    })
    expect(welcomed.status).toBe(200)
    expect(welcomed.body).toEqual(DASHBOARD_CODE_ASKED)
    expect((await guest.call('GET', SERVER_TEST_STRANGER_CODE)).status).toBe(200)
    expect((await guest.call('GET', API_PATHS.DASHBOARD_SIGN_IN_OPTIONS)).body).toMatchObject({
      invitedOnly: false,
    })
  })

  test('gives a workspace the limits its owner set, and a new password signs the owner out', async () => {
    const dataDir = join(folder(), 'data')
    const settings = settingsFor(dataDir, { [SERVER_ENV.PLAN_LIMITS]: SERVER_TEST_PLAN_LIMITS })
    await makeOwner(settings, SERVER_TEST_EMAIL, SERVER_TEST_PASSWORD)
    const server = await started(settings)
    const browser = browserOf(server)
    await browser.signIn(SERVER_TEST_EMAIL)
    const workspace = await browser.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(workspace.body).toMatchObject({
      plan: { id: 'self_hosted', name: 'Self-hosted', stopsAtLimit: true },
      limits: [{ id: 'members', limit: 3 }],
    })
    await stopped(server)

    expect(await changePassword(settings, SERVER_TEST_EMAIL, SERVER_TEST_NEXT_PASSWORD)).toEqual({
      done: true,
      lines: [SERVER_PASSWORD_SET],
    })
    expect((await changePassword(settings, SERVER_TEST_STRANGER, SERVER_TEST_NEXT_PASSWORD)).done).toBe(
      false,
    )
    const again = await started(settings)
    const old = await browserOf(again).call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_PASSWORD, {
      email: SERVER_TEST_EMAIL,
      password: SERVER_TEST_PASSWORD,
    })
    expect(old.status).toBe(401)
    const fresh = await browserOf(again).call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_PASSWORD, {
      email: SERVER_TEST_EMAIL,
      password: SERVER_TEST_NEXT_PASSWORD,
    })
    expect(fresh.status).toBe(200)
  })

  test('asks an owner who has two-factor for the code after the password, and the command turns it off', async () => {
    const settings = settingsFor(join(folder(), 'data'))
    await makeOwner(settings, SERVER_TEST_EMAIL, SERVER_TEST_PASSWORD)
    expect((await turnOffTwoFactor(settings, SERVER_TEST_STRANGER)).done).toBe(false)
    expect(await turnOffTwoFactor(settings, SERVER_TEST_EMAIL)).toEqual({
      done: true,
      lines: [SERVER_TWO_FACTOR_WAS_OFF],
    })
    const server = await started(settings)
    const owner = browserOf(server)
    await owner.signIn(SERVER_TEST_EMAIL)
    const setup = await owner.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_SETUP, {})
    expect(setup.status).toBe(200)
    const { secret } = setup.body as DashboardTwoFactorSetup
    const enabled = await owner.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_ENABLE, {
      code: await totpCodeAt(secret, totpStepAt(Date.now())),
    })
    expect(enabled.status).toBe(200)
    const later = browserOf(server)
    await later.signIn(SERVER_TEST_EMAIL)
    expect((await later.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(401)
    expect((await later.call('GET', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR)).body).toMatchObject({
      state: 'pending',
    })
    await stopped(server)

    expect(await turnOffTwoFactor(settings, SERVER_TEST_EMAIL)).toEqual({
      done: true,
      lines: [SERVER_TWO_FACTOR_OFF],
    })
    const again = await started(settings)
    const back = browserOf(again)
    await back.signIn(SERVER_TEST_EMAIL)
    expect((await back.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).status).toBe(200)
    expect((await back.call('GET', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR)).body).toMatchObject({
      state: 'signed_in',
      enabled: false,
    })
  })

  test('takes its settings from the dashboard once the owner changes them, and says so at the next start', async () => {
    const dataDir = join(folder(), 'data')
    const settings = settingsFor(dataDir, {
      [SERVER_ENV.SIGN_UPS]: 'closed',
      [SERVER_ENV.PLAN_LIMITS]: SERVER_TEST_PLAN_LIMITS,
    })
    await makeOwner(settings, SERVER_TEST_EMAIL, SERVER_TEST_PASSWORD)
    const first = await started(settings)
    expect(first.overruled).toEqual([])
    const owner = browserOf(first)
    await owner.signIn(SERVER_TEST_EMAIL)
    expect((await owner.call('GET', API_PATHS.DASHBOARD_SERVER)).body).toMatchObject({
      selfHosted: true,
      owner: true,
      signUps: 'closed',
    })
    const changed = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
      signUps: 'open',
      limits: { members: 9 },
    })
    expect(changed.status).toBe(200)
    expect((await owner.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body).toMatchObject({
      limits: [{ id: 'members', limit: 9 }],
    })
    await stopped(first)

    const second = await started(settings)
    expect(second.overruled).toEqual([SERVER_ENV.SIGN_UPS, SERVER_ENV.PLAN_LIMITS])
    expect(logged.filter((entry) => entry.event === 'settings_overruled')).toHaveLength(1)
    const welcomed = await browserOf(second).call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, {
      email: SERVER_TEST_STRANGER,
      type: 'sign-in',
    })
    expect(welcomed.status).toBe(200)
    const again = browserOf(second)
    await again.signIn(SERVER_TEST_EMAIL)
    expect((await again.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body).toMatchObject({
      limits: [{ id: 'members', limit: 9 }],
    })
  })

  test('lets an invited person in with the link its owner copies, with no mail sent', async () => {
    const settings = settingsFor(join(folder(), 'data'))
    await makeOwner(settings, SERVER_TEST_EMAIL, SERVER_TEST_PASSWORD)
    const server = await started(settings)
    const owner = browserOf(server)
    await owner.signIn(SERVER_TEST_EMAIL)
    const home = await owner.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    const invited = await owner.call('POST', API_PATHS.DASHBOARD_MEMBERS, {
      email: SERVER_TEST_INVITED,
    })
    expect(invited.status).toBe(200)
    const link = new URL(String(Reflect.get(Object(invited.body), 'invitationUrl')))
    expect(link.origin).toBe(SERVER_TEST_URL)
    expect(link.pathname).toBe(APP_PATHS.DASHBOARD_INVITATION)
    const token = link.searchParams.get(SERVER_TEST_TOKEN_PARAM) ?? ''

    const guest = browserOf(server)
    const shown = await guest.call('GET', `${API_PATHS.DASHBOARD_SIGN_IN_INVITATION}${link.search}`)
    expect(shown.body).toMatchObject({ email: SERVER_TEST_INVITED, known: false })
    const accepted = await guest.call('POST', API_PATHS.DASHBOARD_SIGN_IN_INVITATION, {
      token,
      password: SERVER_TEST_PASSWORD,
      name: SERVER_TEST_INVITED_NAME,
    })
    expect(accepted.status).toBe(201)
    await guest.signIn(SERVER_TEST_INVITED)
    const joined = await guest.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(joined.body).toMatchObject({
      id: Reflect.get(Object(home.body), 'id'),
      viewer: { name: SERVER_TEST_INVITED_NAME, role: 'member' },
    })
    expect((await guest.call('GET', API_PATHS.DASHBOARD_SERVER)).body).toMatchObject({ owner: false })
  })

  test('names a limit it cannot read and a sign-up choice it does not know', () => {
    const { settings, problems } = readServerSettings({
      ...SERVER_TEST_SETTINGS,
      [SERVER_ENV.PLAN_LIMITS]: 'seats=4',
      [SERVER_ENV.SIGN_UPS]: 'sometimes',
    })
    expect(settings).toBeNull()
    expect(problems.some((problem) => problem.includes(SERVER_ENV.PLAN_LIMITS))).toBe(true)
    expect(problems.some((problem) => problem.includes(SERVER_ENV.SIGN_UPS))).toBe(true)
  })
})

describe('sending', () => {
  test('starts the engine underneath, gives the product its address and key, and shows its public links', async () => {
    const dataDir = join(folder(), 'data')
    const engine = engineStandIn()
    const server = await started(settingsFor(dataDir, { [SERVER_ENV.ENGINE]: 'on' }), engine)
    expect(server.sending).toBe(SERVER_SENDINGS.ENGINE)
    const [given] = engine.started
    expect(given).toMatchObject({
      [SERVER_ENGINE_ENV.HOSTNAME]: new URL(SERVER_TEST_URL).hostname,
      [SERVER_ENGINE_ENV.API_URL]: SERVER_TEST_URL,
      [SERVER_ENGINE_ENV.DATA_DIR]: join(dataDir, SERVER_ENGINE_DIR),
      [SERVER_ENGINE_ENV.HTTP_HOST]: SERVER_DEFAULT_HOST,
    })
    const secret = given?.[SERVER_ENGINE_ENV.SECRET] ?? ''
    expect(secret).toMatch(SERVER_TEST_HEX)
    expect(existsSync(join(dataDir, SERVER_ENGINE_DIR))).toBe(true)

    const browser = browserOf(server)
    const tracked = await browser.call('GET', SERVER_TEST_PATHS.TRACKED)
    expect(tracked.body).toBe(SERVER_TEST_ENGINE_MARK)
    expect((await browser.call('POST', SERVER_TEST_PATHS.TRACKED, {})).status).toBe(405)

    await stopped(server)
    await makeOwner(settingsFor(dataDir, { [SERVER_ENV.ENGINE]: 'on' }), SERVER_TEST_EMAIL, SERVER_TEST_PASSWORD)
    const owned = await started(settingsFor(dataDir, { [SERVER_ENV.ENGINE]: 'on' }), engine)
    const owner = browserOf(owned)
    await owner.signIn(SERVER_TEST_EMAIL)
    await owner.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: SERVER_TEST_DOMAIN })
    const asked = engine.calls.filter((call) => call.authorization !== null)
    expect(asked.length).toBeGreaterThan(0)
    expect(asked.every((call) => call.authorization === `Bearer ${engine.key}`)).toBe(true)

    await stopped(owned)
    expect(engine.stops).toHaveLength(2)
    const again = engineStandIn()
    await started(settingsFor(dataDir, { [SERVER_ENV.ENGINE]: 'on' }), again)
    expect(again.started[0]?.[SERVER_ENGINE_ENV.SECRET]).toBe(secret)
  })

  test('uses the platform when it is given a key, and nothing when it has neither', async () => {
    const engine = engineStandIn()
    const keyed = await started(
      settingsFor(join(folder(), 'data'), {
        [SERVER_ENV.ENGINE]: 'on',
        NEXTMAIL_API_KEY: SERVER_TEST_PLATFORM_KEY,
      }),
      engine,
    )
    expect(keyed.sending).toBe(SERVER_SENDINGS.PLATFORM)
    expect(engine.started).toEqual([])
    const bare = await started(settingsFor(join(folder(), 'data')), engine)
    expect(bare.sending).toBe(SERVER_SENDINGS.NONE)
    expect(engine.started).toEqual([])
  })

  test('uses OpenEmail when it is given its key, and the platform when it is given both', async () => {
    const engine = engineStandIn()
    const keyed = await started(
      settingsFor(join(folder(), 'data'), {
        [SERVER_ENV.ENGINE]: 'on',
        OPENEMAIL_API_KEY: SERVER_TEST_OPEN_EMAIL_KEY,
      }),
      engine,
    )
    expect(keyed.sending).toBe(SERVER_SENDINGS.OPENEMAIL)
    expect(engine.started).toEqual([])
    const both = await started(
      settingsFor(join(folder(), 'data'), {
        NEXTMAIL_API_KEY: SERVER_TEST_PLATFORM_KEY,
        OPENEMAIL_API_KEY: SERVER_TEST_OPEN_EMAIL_KEY,
      }),
    )
    expect(both.sending).toBe(SERVER_SENDINGS.PLATFORM)
  })

  test('follows its owner to OpenEmail, keeps that key sealed, and sends with it after a restart', async () => {
    const dataDir = join(folder(), 'data')
    const engine = engineStandIn()
    const settings = settingsFor(dataDir, { [SERVER_ENV.ENGINE]: 'on' })
    await makeOwner(settings, SERVER_TEST_EMAIL, SERVER_TEST_PASSWORD)
    const server = await started(settings, engine)
    expect(server.sending).toBe(SERVER_SENDINGS.ENGINE)
    const owner = browserOf(server)
    await owner.signIn(SERVER_TEST_EMAIL)
    const chosen = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
      sending: 'openemail',
      openEmailKey: SERVER_TEST_OPEN_EMAIL_KEY,
    })
    expect(chosen.status).toBe(200)
    expect(server.sending).toBe(SERVER_SENDINGS.OPENEMAIL)
    expect(engine.stops).toHaveLength(1)
    const shown = await owner.call('GET', API_PATHS.DASHBOARD_SERVER_SENDING)
    expect(shown.body).toMatchObject({ way: 'openemail', running: 'openemail', openEmailKey: true, key: false })
    expect(JSON.stringify(logged)).not.toContain(SERVER_TEST_OPEN_EMAIL_KEY)
    await stopped(server)

    const restarted = await started(
      settingsFor(dataDir, { OPENEMAIL_API_KEY: 'oek_another_key_from_the_settings_file_0123' }),
    )
    expect(restarted.sending).toBe(SERVER_SENDINGS.OPENEMAIL)
    expect(restarted.overruled).toEqual([SERVER_OPEN_EMAIL_KEY_ENV])
    const again = browserOf(restarted)
    await again.signIn(SERVER_TEST_EMAIL)
    const back = await again.call('PATCH', API_PATHS.DASHBOARD_SERVER, { sending: 'engine' })
    expect(back.status).toBe(422)
    expect(restarted.sending).toBe(SERVER_SENDINGS.OPENEMAIL)
  })

  test('sends an email through OpenEmail over the wire, and hears from it what became of the email', async () => {
    const openEmail = openEmailStandIn()
    const dataDir = join(folder(), 'data')
    const settings = settingsFor(dataDir, {
      SERVER_URL: SERVER_TEST_MINIMAL_URL,
      OPENEMAIL_API_KEY: SERVER_TEST_OPEN_EMAIL_KEY,
      OPENEMAIL_API_URL: openEmail.url,
    })
    await makeOwner(settings, SERVER_TEST_EMAIL, SERVER_TEST_PASSWORD)
    const server = await started(settings)
    expect(server.sending).toBe(SERVER_SENDINGS.OPENEMAIL)
    const owner = browserOf(server, SERVER_TEST_MINIMAL_URL)
    await owner.signIn(SERVER_TEST_EMAIL)

    openEmail.api.state.domains.push({ ...SERVER_TEST_RECEIVING_DOMAIN })
    const made = await owner.call('POST', API_PATHS.DASHBOARD_DOMAINS, {
      name: SERVER_TEST_SENDING_DOMAIN,
    })
    expect(made.status).toBe(200)
    const pending = made.body as ServerTestDomain
    expect(pending.status).toBe('pending')
    expect(pending.records).toHaveLength(1)
    expect(pending.records[0]?.type).toBe('TXT')
    for (const records of SERVER_TEST_OPEN_EMAIL_RECORDS) {
      openEmail.api.publish(SERVER_TEST_SENDING_DOMAIN, records)
    }
    const checked = await owner.call(
      'POST',
      fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: pending.id }),
    )
    expect(checked.body).toMatchObject({ status: 'verified' })
    expect((checked.body as ServerTestDomain).records.some((record) => record.type === 'MX')).toBe(
      true,
    )

    const [mailbox] = openEmail.api.state.identities
    const eventsUrl = mailbox?.eventWebhook?.url ?? ''
    const workspaceId = SERVER_TEST_WORKSPACE_IN_HOOK.exec(eventsUrl)?.[1] ?? ''
    const eventsPath = fillPath(API_PATHS.DASHBOARD_HOOK_OPEN_EMAIL_WORKSPACE, { workspaceId })
    expect(eventsUrl).toBe(`${SERVER_TEST_MINIMAL_URL}${eventsPath}`)
    expect(mailbox?.messageWebhook?.url).toBe(
      `${SERVER_TEST_MINIMAL_URL}${fillPath(API_PATHS.DASHBOARD_HOOK_OPEN_EMAIL_MAIL, { workspaceId })}`,
    )
    const calls = openEmail.api.state.calls
    expect(calls.length).toBeGreaterThan(0)
    expect(calls.every((call) => call.key === SERVER_TEST_OPEN_EMAIL_KEY)).toBe(true)

    const sent = await owner.call('POST', API_PATHS.DASHBOARD_EMAILS, SERVER_TEST_LETTER)
    expect(sent.status).toBe(200)
    const email = sent.body as ServerTestEmail
    const [handed] = openEmail.api.sent()
    expect(handed).toMatchObject({
      mailboxId: mailbox?.id,
      body: {
        to: [{ email: SERVER_TEST_LETTER.to }],
        subject: SERVER_TEST_LETTER.subject,
        text: SERVER_TEST_LETTER.text,
      },
    })

    const seconds = Math.floor(Date.now() / 1000)
    const batch = JSON.stringify({
      id: SERVER_TEST_OPEN_EMAIL_BATCH,
      scope: 'mailbox',
      sentAt: seconds,
      events: [
        {
          type: 'email.relayed',
          ts: seconds,
          actor: null,
          data: {
            deliveryId: `${handed?.deliveryId}#rcpt:${SERVER_TEST_LETTER.to}`,
            recipient: SERVER_TEST_LETTER.to,
            dkim: true,
          },
        },
      ],
    })
    const unsigned = await fetch(`${server.localUrl}${eventsPath}`, { method: 'POST', body: batch })
    expect(unsigned.status).toBe(401)
    const heard = await fetch(`${server.localUrl}${eventsPath}`, {
      method: 'POST',
      headers: await openEmail.api.signed(mailbox?.eventWebhook?.secret ?? '', batch),
      body: batch,
    })
    expect(heard.status).toBe(200)
    const shown = await owner.call('GET', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: email.id }))
    expect(shown.body).toMatchObject({ id: email.id, status: 'delivered' })

    const mailPath = fillPath(API_PATHS.DASHBOARD_HOOK_OPEN_EMAIL_MAIL, { workspaceId })
    const arrival = JSON.stringify({ ...SERVER_TEST_ARRIVAL, receivedAt: seconds })
    const taken = await fetch(`${server.localUrl}${mailPath}`, {
      method: 'POST',
      headers: await openEmail.api.signed(mailbox?.messageWebhook?.secret ?? '', arrival),
      body: arrival,
    })
    expect(taken.status).toBe(200)
    const list = await owner.call('GET', API_PATHS.DASHBOARD_INBOUND)
    const [received] = (list.body as ServerTestReceivedPage).data
    expect(received).toMatchObject({ from: 'grace@example.net', subject: 'A question' })
    const opened = await owner.call(
      'GET',
      fillPath(API_PATHS.DASHBOARD_INBOUND_EMAIL, { id: received?.id ?? '' }),
    )
    const [file] = (opened.body as ServerTestReceived).files
    expect(file).toMatchObject({
      filename: SERVER_TEST_ARRIVAL_FILE,
      state: 'stored',
      size: SERVER_TEST_ARRIVAL_BYTES.length,
    })
    expect(filesKept(dataDir)).toContain(SERVER_TEST_ARRIVAL_BYTES)
    expect(JSON.stringify(logged)).not.toContain(SERVER_TEST_OPEN_EMAIL_KEY)
  })

  test('uses Cloudflare when it is given its token, and any other service it is given a key for before it', async () => {
    const engine = engineStandIn()
    const keyed = await started(
      settingsFor(join(folder(), 'data'), {
        [SERVER_ENV.ENGINE]: 'on',
        [SERVER_CLOUDFLARE_TOKEN_ENV]: SERVER_TEST_CLOUDFLARE_TOKEN,
      }),
      engine,
    )
    expect(keyed.sending).toBe(SERVER_SENDINGS.CLOUDFLARE)
    expect(engine.started).toEqual([])
    const both = await started(
      settingsFor(join(folder(), 'data'), {
        OPENEMAIL_API_KEY: SERVER_TEST_OPEN_EMAIL_KEY,
        [SERVER_CLOUDFLARE_TOKEN_ENV]: SERVER_TEST_CLOUDFLARE_TOKEN,
      }),
    )
    expect(both.sending).toBe(SERVER_SENDINGS.OPENEMAIL)
  })

  test('follows its owner to Cloudflare, keeps that token sealed, and sends with it after a restart', async () => {
    const dataDir = join(folder(), 'data')
    const engine = engineStandIn()
    const settings = settingsFor(dataDir, { [SERVER_ENV.ENGINE]: 'on' })
    await makeOwner(settings, SERVER_TEST_EMAIL, SERVER_TEST_PASSWORD)
    const server = await started(settings, engine)
    const owner = browserOf(server)
    await owner.signIn(SERVER_TEST_EMAIL)
    const chosen = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
      sending: 'cloudflare',
      cloudflareToken: SERVER_TEST_CLOUDFLARE_TOKEN,
    })
    expect(chosen.status).toBe(200)
    expect(server.sending).toBe(SERVER_SENDINGS.CLOUDFLARE)
    expect(engine.stops).toHaveLength(1)
    const shown = await owner.call('GET', API_PATHS.DASHBOARD_SERVER_SENDING)
    expect(shown.body).toMatchObject({
      way: 'cloudflare',
      running: 'cloudflare',
      cloudflareToken: true,
      openEmailKey: false,
      key: false,
    })
    expect(JSON.stringify([shown.body, logged])).not.toContain(SERVER_TEST_CLOUDFLARE_TOKEN)
    await stopped(server)
    const database = readFileSync(join(dataDir, SERVER_DATABASE_FILE), SERVER_TEST_RAW)
    expect(database).not.toContain(SERVER_TEST_CLOUDFLARE_TOKEN)

    const restarted = await started(
      settingsFor(dataDir, { [SERVER_CLOUDFLARE_TOKEN_ENV]: SERVER_TEST_OTHER_CLOUDFLARE_TOKEN }),
    )
    expect(restarted.sending).toBe(SERVER_SENDINGS.CLOUDFLARE)
    expect(restarted.overruled).toEqual([SERVER_CLOUDFLARE_TOKEN_ENV])
  })

  test('sends an email through Cloudflare over the wire, hears what became of it, and takes a mail in', async () => {
    const dataDir = join(folder(), 'data')
    const cloudflare = await serverAtCloudflare(dataDir)
    const { server, owner } = cloudflare
    const { calls, workers, queues } = cloudflare.api.state
    expect(calls.every(({ token }) => token === SERVER_TEST_CLOUDFLARE_TOKEN)).toBe(true)
    expect(workers).toHaveLength(1)
    expect(queues).toHaveLength(1)

    const sent = await owner.call('POST', API_PATHS.DASHBOARD_EMAILS, SERVER_TEST_LETTER)
    expect(sent.status).toBe(200)
    const email = sent.body as ServerTestEmail
    const [handed] = cloudflare.api.state.sends
    expect(handed?.body).toMatchObject({
      from: { address: `hello@${SERVER_TEST_SENDING_DOMAIN}`, name: 'Acme' },
      subject: SERVER_TEST_LETTER.subject,
      text: SERVER_TEST_LETTER.text,
    })
    cloudflare.api.tell('delivered', {
      messageId: handed?.messageId ?? '',
      sender: `hello@${SERVER_TEST_SENDING_DOMAIN}`,
      recipient: SERVER_TEST_LETTER.to ?? '',
    })
    expect(await cloudflare.api.pump()).toEqual({ acked: 1, retried: 0 })
    const shown = await owner.call('GET', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: email.id }))
    expect(shown.body).toMatchObject({ id: email.id, status: 'delivered' })

    await receivesAtCloudflare(cloudflare)
    expect(
      await cloudflare.api.arrive({
        from: 'bounce@mailer.example.net',
        to: SERVER_TEST_SUPPORT,
        raw: SERVER_TEST_MAIL,
      }),
    ).toEqual({ taken: true, rejected: null, failed: null })
    const list = await owner.call('GET', API_PATHS.DASHBOARD_INBOUND)
    const [received] = (list.body as ServerTestReceivedPage).data
    expect(received).toMatchObject({
      from: 'grace@example.net',
      subject: SERVER_TEST_MAIL_SUBJECT,
      senderCheck: 'verified',
    })
    const opened = await owner.call(
      'GET',
      fillPath(API_PATHS.DASHBOARD_INBOUND_EMAIL, { id: received?.id ?? '' }),
    )
    const [file] = (opened.body as ServerTestReceived).files
    expect(file).toMatchObject({
      filename: SERVER_TEST_ARRIVAL_FILE,
      state: 'stored',
      size: SERVER_TEST_ARRIVAL_BYTES.length,
    })
    expect(filesKept(dataDir)).toContain(SERVER_TEST_ARRIVAL_BYTES)

    for (const path of SERVER_TEST_CLOUDFLARE_HOOKS) {
      const stranger = await fetch(`${server.localUrl}${path}`, { method: 'POST', body: '{}' })
      expect(stranger.status).toBe(401)
    }
    expect(JSON.stringify(logged)).not.toContain(SERVER_TEST_CLOUDFLARE_TOKEN)
  })

  test('uses Amazon SES when it is given an access key, and any other service it is given a key for before it', async () => {
    const engine = engineStandIn()
    const keyed = await started(
      settingsFor(join(folder(), 'data'), {
        [SERVER_ENV.ENGINE]: 'on',
        ...SERVER_TEST_AMAZON_SES_ENV,
      }),
      engine,
    )
    expect(keyed.sending).toBe(SERVER_SENDINGS.SES)
    expect(engine.started).toEqual([])
    const both = await started(
      settingsFor(join(folder(), 'data'), {
        [SERVER_CLOUDFLARE_TOKEN_ENV]: SERVER_TEST_CLOUDFLARE_TOKEN,
        ...SERVER_TEST_AMAZON_SES_ENV,
      }),
    )
    expect(both.sending).toBe(SERVER_SENDINGS.CLOUDFLARE)
  })

  test('does not start with a part of an access key, or with a Region Amazon SES is not in', () => {
    const { problems, settings } = readServerSettings({
      ...SERVER_TEST_SETTINGS,
      ...SERVER_TEST_HALF_KEY,
    })
    expect(settings).toBeNull()
    expect(problems).toEqual(SERVER_TEST_HALF_KEY_PROBLEMS)
  })

  test('follows its owner to Amazon SES, keeps that key sealed, and sends with it after a restart', async () => {
    const dataDir = join(folder(), 'data')
    const engine = engineStandIn()
    const settings = settingsFor(dataDir, { [SERVER_ENV.ENGINE]: 'on' })
    await makeOwner(settings, SERVER_TEST_EMAIL, SERVER_TEST_PASSWORD)
    const server = await started(settings, engine)
    const owner = browserOf(server)
    await owner.signIn(SERVER_TEST_EMAIL)
    const chosen = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
      sending: 'ses',
      amazonSesKey: SERVER_TEST_AMAZON_SES_KEY,
    })
    expect(chosen.status).toBe(200)
    expect(server.sending).toBe(SERVER_SENDINGS.SES)
    expect(engine.stops).toHaveLength(1)
    const shown = await owner.call('GET', API_PATHS.DASHBOARD_SERVER_SENDING)
    expect(shown.body).toMatchObject({
      way: 'ses',
      running: 'ses',
      amazonSesKey: true,
      amazonSesRegion: SERVER_TEST_AMAZON_SES_KEY.region,
      cloudflareToken: false,
      key: false,
    })
    await stopped(server)
    const database = readFileSync(join(dataDir, SERVER_DATABASE_FILE), SERVER_TEST_RAW)
    for (const kept of [JSON.stringify([shown.body, logged]), database]) {
      expect(kept).not.toContain(SERVER_TEST_AMAZON_SES_KEY.secretAccessKey)
      expect(kept).not.toContain(SERVER_TEST_AMAZON_SES_KEY.accessKeyId)
    }

    const restarted = await started(
      settingsFor(dataDir, {
        ...SERVER_TEST_AMAZON_SES_ENV,
        [SERVER_AMAZON_SES_KEY_ENV]: SERVER_TEST_OTHER_ACCESS_KEY_ID,
      }),
    )
    expect(restarted.sending).toBe(SERVER_SENDINGS.SES)
    expect(restarted.overruled).toEqual([SERVER_AMAZON_SES_KEY_ENV])
  })

  test('follows the save that ended last when two overlap, and holds to it after a restart', async () => {
    const cloudflare = fakeCloudflareEmail(SERVER_TEST_CLOUDFLARE_TOKEN, Date.now)
    const settings = settingsFor(join(folder(), 'data'), {
      AWS_SES_API_URL: amazonSesStandIn().url,
      CLOUDFLARE_EMAIL_API_URL: servedAt(async (request) => {
        await Bun.sleep(SERVER_TEST_CHECK_MS)
        return cloudflare.fetcher(request)
      }),
    })
    await makeOwner(settings, SERVER_TEST_EMAIL, SERVER_TEST_PASSWORD)
    const server = await started(settings)
    const owner = browserOf(server)
    await owner.signIn(SERVER_TEST_EMAIL)
    cloudflare.zone(SERVER_TEST_CLOUDFLARE_ZONE)
    const slow = owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
      sending: 'cloudflare',
      cloudflareToken: SERVER_TEST_CLOUDFLARE_TOKEN,
    })
    const quick = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
      sending: 'ses',
      amazonSesKey: SERVER_TEST_AMAZON_SES_KEY,
    })
    expect(quick.status).toBe(200)
    expect(server.sending).toBe(SERVER_SENDINGS.SES)
    expect((await slow).status).toBe(200)
    expect(server.sending).toBe(SERVER_SENDINGS.CLOUDFLARE)
    const shown = await owner.call('GET', API_PATHS.DASHBOARD_SERVER_SENDING)
    expect(shown.body).toMatchObject({ way: 'cloudflare', running: 'cloudflare' })
    await stopped(server)
    expect((await started(settings)).sending).toBe(SERVER_SENDINGS.CLOUDFLARE)
  })

  test('says that it cannot read a key sealed with another secret, and names no key as overruled', async () => {
    const dataDir = join(folder(), 'data')
    const settings = settingsFor(dataDir)
    await makeOwner(settings, SERVER_TEST_EMAIL, SERVER_TEST_PASSWORD)
    const server = await started(settings)
    const owner = browserOf(server)
    await owner.signIn(SERVER_TEST_EMAIL)
    await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
      sending: 'ses',
      amazonSesKey: SERVER_TEST_AMAZON_SES_KEY,
    })
    await stopped(server)
    expect(logged.filter(({ event }) => event === 'sending_key_unread')).toEqual([])

    const moved = await started(
      settingsFor(dataDir, {
        [SERVER_ENV.AUTH_SECRET]: SERVER_TEST_OTHER_SECRET,
        [SERVER_OPEN_EMAIL_KEY_ENV]: SERVER_TEST_OPEN_EMAIL_KEY,
      }),
    )
    const [told, ...more] = logged.filter(({ event }) => event === 'sending_key_unread')
    expect(more).toEqual([])
    expect(told).toMatchObject({ level: 'warn', fields: { sending: 'ses' } })
    expect(String(told?.fields.why)).toContain(SERVER_ENV.AUTH_SECRET)
    expect(moved.sending).toBe(SERVER_SENDINGS.OPENEMAIL)
    expect(moved.overruled).toEqual([])
  })

  test('refuses an email while its key cannot be read, and sends again once the key is saved again', async () => {
    const amazon = amazonSesStandIn()
    const dataDir = join(folder(), 'data')
    const settings = settingsFor(dataDir, { AWS_SES_API_URL: amazon.url })
    await makeOwner(settings, SERVER_TEST_EMAIL, SERVER_TEST_PASSWORD)
    const first = await started(settings)
    const before = browserOf(first)
    await before.signIn(SERVER_TEST_EMAIL)
    const keySaved = ({ call }: ReturnType<typeof browserOf>) =>
      call('PATCH', API_PATHS.DASHBOARD_SERVER, {
        sending: 'ses',
        amazonSesKey: SERVER_TEST_AMAZON_SES_KEY,
      })
    await keySaved(before)
    const made = await before.call('POST', API_PATHS.DASHBOARD_DOMAINS, {
      name: SERVER_TEST_SENDING_DOMAIN,
    })
    const { id } = made.body as ServerTestDomain
    amazon.api.verify(SERVER_TEST_SENDING_DOMAIN)
    await before.call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id }), {})
    await stopped(first)

    const moved = await started(
      settingsFor(dataDir, {
        AWS_SES_API_URL: amazon.url,
        [SERVER_ENV.AUTH_SECRET]: SERVER_TEST_OTHER_SECRET,
      }),
    )
    const owner = browserOf(moved)
    await owner.signIn(SERVER_TEST_EMAIL)
    expect(moved.sending).toBe(SERVER_SENDINGS.NONE)
    const refused = await owner.call('POST', API_PATHS.DASHBOARD_EMAILS, SERVER_TEST_LETTER)
    expect(refused).toMatchObject({
      status: 503,
      body: { error: { message: expect.stringContaining(DASHBOARD_SENDS_UNCONNECTED) } },
    })
    const kept = await owner.call('GET', API_PATHS.DASHBOARD_EMAILS)
    expect(kept.body).toMatchObject({ data: [] })
    await keySaved(owner)
    const sent = await owner.call('POST', API_PATHS.DASHBOARD_EMAILS, SERVER_TEST_LETTER)
    expect(sent.status).toBe(200)
    expect(amazon.api.state.sends).toHaveLength(1)
  })

  test('stops within its time while Amazon takes connections and does not answer', async () => {
    const amazon = amazonSesStandIn()
    const silent: number[] = []
    const url = servedAt((request) => {
      if (silent.length === 0) return amazon.api.fetcher(request)
      silent.push(Date.now())
      return new Promise<Response>(() => undefined)
    })
    const settings = settingsFor(join(folder(), 'data'), {
      ...SERVER_TEST_AMAZON_SES_ENV,
      AWS_SES_API_URL: url,
    })
    await makeOwner(settings, SERVER_TEST_EMAIL, SERVER_TEST_PASSWORD)
    const first = await started(settings)
    const owner = browserOf(first)
    await owner.signIn(SERVER_TEST_EMAIL)
    const made = await owner.call('POST', API_PATHS.DASHBOARD_DOMAINS, {
      name: SERVER_TEST_SENDING_DOMAIN,
    })
    expect(made.status).toBe(200)
    await stopped(first)

    silent.push(Date.now())
    const second = await startServer(settings, {
      log: (entry) => logged.push(entry),
      stopGraceMs: SERVER_TEST_STOP_GRACE_MS,
    })
    expect(await comes(async () => silent.length > 1)).toBe(true)
    const asked = Date.now()
    await second.stop()
    const took = Date.now() - asked
    expect(took).toBeGreaterThanOrEqual(SERVER_TEST_STOP_GRACE_MS - SERVER_TEST_SETTLE_MS)
    expect(took).toBeLessThan(SERVER_TEST_STOP_MOST_MS)
  })

  test('sends an email through Amazon SES over the wire, and reads by itself what became of it and what arrives', async () => {
    const amazon = amazonSesStandIn()
    const dataDir = join(folder(), 'data')
    const settings = settingsFor(dataDir, {
      ...SERVER_TEST_AMAZON_SES_ENV,
      AWS_SES_API_URL: amazon.url,
    })
    await makeOwner(settings, SERVER_TEST_EMAIL, SERVER_TEST_PASSWORD)
    const server = await started(settings)
    const owner = browserOf(server)
    await owner.signIn(SERVER_TEST_EMAIL)
    expect((await owner.call('GET', API_PATHS.DASHBOARD_SERVER_SENDING)).body).toMatchObject({
      way: null,
      running: 'ses',
      amazonSesKey: false,
      amazonSesRegion: SERVER_TEST_AMAZON_SES_KEY.region,
    })
    const made = await owner.call('POST', API_PATHS.DASHBOARD_DOMAINS, {
      name: SERVER_TEST_SENDING_DOMAIN,
    })
    expect(made.body).toMatchObject({ status: 'pending' })
    const { id } = made.body as ServerTestDomain
    amazon.api.verify(SERVER_TEST_SENDING_DOMAIN)
    const verified = await owner.call(
      'POST',
      fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id }),
      {},
    )
    expect(verified.body).toMatchObject({ status: 'verified' })

    const sent = await owner.call('POST', API_PATHS.DASHBOARD_EMAILS, SERVER_TEST_LETTER)
    expect(sent.status).toBe(200)
    const email = sent.body as ServerTestEmail
    const [handed] = amazon.api.state.sends
    expect(handed?.recipients).toEqual([SERVER_TEST_LETTER.to ?? ''])
    const statusOf = async () => {
      const shown = await owner.call('GET', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: email.id }))
      return (shown.body as ServerTestEmail).status
    }
    expect(await comes(async () => (await statusOf()) === 'sent')).toBe(true)
    expect(amazon.api.tell(handed?.messageId ?? '', 'Delivery')).toBe(true)
    expect(await comes(async () => (await statusOf()) === 'delivered')).toBe(true)

    amazon.api.arrive({
      from: 'bounce@mailer.example.net',
      to: SERVER_TEST_SUPPORT,
      raw: SERVER_TEST_MAIL,
    })
    const receivedNow = async () => {
      const list = await owner.call('GET', API_PATHS.DASHBOARD_INBOUND)
      return (list.body as ServerTestReceivedPage).data
    }
    expect(await comes(async () => (await receivedNow()).length === 1)).toBe(true)
    const [received] = await receivedNow()
    expect(received).toMatchObject({
      from: 'grace@example.net',
      subject: SERVER_TEST_MAIL_SUBJECT,
      senderCheck: 'verified',
    })
    expect(await comes(async () => filesKept(dataDir).includes(SERVER_TEST_ARRIVAL_BYTES))).toBe(
      true,
    )
    expect(await comes(async () => amazon.api.waiting() === 0)).toBe(true)

    await owner.call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id }))
    const moved = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
      sending: 'openemail',
      openEmailKey: SERVER_TEST_OPEN_EMAIL_KEY,
    })
    expect(moved.status).toBe(200)
    expect(server.sending).toBe(SERVER_SENDINGS.OPENEMAIL)
    expect(Object.keys(amazon.api.state.queues)).toEqual([])
    const asked = amazon.api.state.calls.length
    await Bun.sleep(SERVER_TEST_QUEUE_QUIET_MS)
    expect(amazon.api.state.calls).toHaveLength(asked)
    expect(JSON.stringify(logged)).not.toContain(SERVER_TEST_AMAZON_SES_KEY.secretAccessKey)
  }, SERVER_TEST_QUEUE_WAIT_MS * 3)

  test('sends through the key\'s own platform workspace unless its settings ask for one per workspace', () => {
    expect(
      platformTenancyOf(settingsFor(join(folder(), 'data'), SERVER_TEST_PLATFORM_SETTINGS)),
    ).toBe(DASHBOARD_PLATFORM_TENANCIES.SHARED)
    expect(
      platformTenancyOf(settingsFor(join(folder(), 'data'), SERVER_TEST_OWN_TENANCY_SETTINGS)),
    ).toBe(DASHBOARD_PLATFORM_TENANCIES.OWN)
  })

  test('follows its owner when he chooses how it sends, at once and at every start after', async () => {
    const dataDir = join(folder(), 'data')
    const engine = engineStandIn()
    const settings = settingsFor(dataDir, { [SERVER_ENV.ENGINE]: 'on' })
    await makeOwner(settings, SERVER_TEST_EMAIL, SERVER_TEST_PASSWORD)
    const server = await started(settings, engine)
    expect(server.sending).toBe(SERVER_SENDINGS.ENGINE)
    const owner = browserOf(server)
    await owner.signIn(SERVER_TEST_EMAIL)
    const first = await owner.call('GET', API_PATHS.DASHBOARD_SERVER_SENDING)
    expect(first.body).toMatchObject({ way: null, running: 'engine', engine: true, key: false })
    expect((await owner.call('GET', SERVER_TEST_PATHS.TRACKED)).body).toBe(SERVER_TEST_ENGINE_MARK)

    const keyed = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
      sending: 'platform',
      platformKey: SERVER_TEST_PLATFORM_KEY,
    })
    expect(keyed.status).toBe(200)
    expect(server.sending).toBe(SERVER_SENDINGS.PLATFORM)
    expect(engine.stops).toHaveLength(1)
    const second = await owner.call('GET', API_PATHS.DASHBOARD_SERVER_SENDING)
    expect(second.status).toBe(200)
    expect(second.body).toMatchObject({ way: 'platform', running: 'platform', key: true })
    expect((await owner.call('GET', SERVER_TEST_PATHS.TRACKED)).body).not.toBe(SERVER_TEST_ENGINE_MARK)
    const changes = logged.filter((entry) => entry.event === 'sending_changed')
    expect(changes.map((entry) => entry.fields.sending)).toEqual([SERVER_SENDINGS.PLATFORM])
    expect(JSON.stringify(logged)).not.toContain(SERVER_TEST_PLATFORM_KEY)

    const back = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { sending: 'engine' })
    expect(back.status).toBe(200)
    expect(server.sending).toBe(SERVER_SENDINGS.ENGINE)
    expect(engine.started).toHaveLength(2)
    await stopped(server)

    const again = engineStandIn()
    const restarted = await started(
      settingsFor(dataDir, { [SERVER_ENV.ENGINE]: 'on', NEXTMAIL_API_KEY: SERVER_TEST_PLATFORM_KEY }),
      again,
    )
    expect(restarted.sending).toBe(SERVER_SENDINGS.ENGINE)
    expect(again.started).toHaveLength(1)
    expect(restarted.overruled).toEqual([SERVER_PLATFORM_KEY_ENV])
  })

  test('keeps the key its owner saved in the dashboard, and sends with it after a restart', async () => {
    const dataDir = join(folder(), 'data')
    const settings = settingsFor(dataDir)
    await makeOwner(settings, SERVER_TEST_EMAIL, SERVER_TEST_PASSWORD)
    const server = await started(settings)
    expect(server.sending).toBe(SERVER_SENDINGS.NONE)
    const owner = browserOf(server)
    await owner.signIn(SERVER_TEST_EMAIL)
    const unfit = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { sending: 'engine' })
    expect(unfit.status).toBe(422)
    expect(server.sending).toBe(SERVER_SENDINGS.NONE)
    const keyed = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, {
      platformKey: SERVER_TEST_PLATFORM_KEY,
    })
    expect(keyed.status).toBe(200)
    expect(server.sending).toBe(SERVER_SENDINGS.PLATFORM)
    await stopped(server)

    const restarted = await started(settingsFor(dataDir))
    expect(restarted.sending).toBe(SERVER_SENDINGS.PLATFORM)
    expect(restarted.overruled).toEqual([])
    const again = browserOf(restarted)
    await again.signIn(SERVER_TEST_EMAIL)
    const shown = await again.call('GET', API_PATHS.DASHBOARD_SERVER_SENDING)
    expect(shown.body).toMatchObject({ way: 'platform', running: 'platform', key: true })
  })

  test('stays up without sending when the way its owner chose cannot start', async () => {
    const dataDir = join(folder(), 'data')
    const settings = settingsFor(dataDir, {
      [SERVER_ENV.ENGINE]: 'on',
      NEXTMAIL_API_KEY: SERVER_TEST_PLATFORM_KEY,
    })
    await makeOwner(settings, SERVER_TEST_EMAIL, SERVER_TEST_PASSWORD)
    const server = await started(settings, engineStandIn(true))
    expect(server.sending).toBe(SERVER_SENDINGS.PLATFORM)
    const owner = browserOf(server)
    await owner.signIn(SERVER_TEST_EMAIL)
    const chosen = await owner.call('PATCH', API_PATHS.DASHBOARD_SERVER, { sending: 'engine' })
    expect(chosen.status).toBe(200)
    expect(server.sending).toBe(SERVER_SENDINGS.NONE)
    const failures = logged.filter((entry) => entry.event === 'sending_failed')
    expect(failures.map((entry) => entry.fields.error)).toEqual([SERVER_TEST_ENGINE_FAILURE])
    expect((await owner.call('GET', API_PATHS.DASHBOARD_HEALTH)).status).toBe(200)
    const shown = await owner.call('GET', API_PATHS.DASHBOARD_SERVER_SENDING)
    expect(shown.body).toMatchObject({ way: 'engine', running: null })
  })

  test('does not start when the engine cannot, and leaves the folder free for the next try', async () => {
    const dataDir = join(folder(), 'data')
    const settings = settingsFor(dataDir, { [SERVER_ENV.ENGINE]: 'on' })
    const broken = engineStandIn(true)
    const refused = startServer(settings, { engine: broken.module, log: (entry) => logged.push(entry) })
    await expect(refused).rejects.toThrow(SERVER_TEST_ENGINE_FAILURE)
    await expect(refused).rejects.toThrow(`${SERVER_ENV.ENGINE}=off`)
    await Bun.sleep(50)
    const server = await started(settings, engineStandIn())
    expect(server.sending).toBe(SERVER_SENDINGS.ENGINE)
  })
})
