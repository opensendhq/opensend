import { API_PATHS } from '@repo/api/constants/api-paths'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { afterEach, describe, expect, test } from 'bun:test'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  SERVER_CACHE_ASSETS,
  SERVER_DATABASE_FILE,
  SERVER_DEFAULT_DATA_DIR,
  SERVER_DEFAULT_HOST,
  SERVER_DEFAULT_PORT,
  SERVER_ENGINE_DIR,
  SERVER_ENGINE_ENV,
  SERVER_ENV,
  SERVER_FILES_DIR,
  SERVER_FORWARDED_HEADER,
  SERVER_OWNER_HANDED,
  SERVER_OWNER_MADE,
  SERVER_OWNER_NONE,
  SERVER_PASSWORD_SET,
  SERVER_PRIVATE_FILE_MODE,
  SERVER_SENDINGS,
  SERVER_SITE_FALLBACK,
  SERVER_SITE_INDEX,
  SERVER_UNKNOWN_ADDRESS,
  serverOwnerIs,
} from '#server/constants/server'
import { SERVER_TEST_PATHS } from '#server/constants/server-test-paths'
import {
  SERVER_TEST_ASSET,
  SERVER_TEST_ASSET_FILE,
  SERVER_TEST_ASSETS_DIR,
  SERVER_TEST_BROKEN,
  SERVER_TEST_BROKEN_NAMES,
  SERVER_TEST_DOMAIN,
  SERVER_TEST_EMAIL,
  SERVER_TEST_ENGINE_FAILURE,
  SERVER_TEST_ENGINE_KEY,
  SERVER_TEST_ENGINE_MARK,
  SERVER_TEST_FILE_BYTES,
  SERVER_TEST_FILE_KEY,
  SERVER_TEST_FILE_TYPE,
  SERVER_TEST_FORWARDED,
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
  SERVER_TEST_PASSWORD,
  SERVER_TEST_PLAN_LIMITS,
  SERVER_TEST_PLATFORM_KEY,
  SERVER_TEST_PROXY_PEER,
  SERVER_TEST_REMOTE_PEER,
  SERVER_TEST_SECRET_FILE,
  SERVER_TEST_SECRET_TEXT,
  SERVER_TEST_SHELL,
  SERVER_TEST_SETTINGS,
  SERVER_TEST_TEMP_PREFIX,
  SERVER_TEST_TOKEN_PARAM,
  SERVER_TEST_STRANGER,
  SERVER_TEST_URL,
  SERVER_TEST_WEAK_PASSWORD,
} from '#server/constants/server-tests'
import { folderBucket } from '#server/lib/bucket'
import { applyMigrations, migrationsFolder, openServerDatabase } from '#server/lib/database'
import { changePassword, hasAccount, makeOwner, shownOwner } from '#server/lib/owner'
import { clientAddress, startServer } from '#server/lib/server'
import { readServerSettings } from '#server/lib/settings'
import type {
  RunningServer,
  ServerLogEntry,
  ServerSettings,
} from '#server/types/interfaces/server'
import type {
  ServerTestAnswer,
  ServerTestBrowser,
  ServerTestEngine,
  ServerTestEngineCall,
  ServerTestMode,
  ServerTestTable,
} from '#server/types/interfaces/server-tests'
import type { ServerEnv } from '#server/types/types/server'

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
): Promise<RunningServer> => {
  const server = await startServer(settings, {
    log: (entry) => logged.push(entry),
    ...(engine ? { engine: engine.module } : {}),
  })
  running.push(server)
  return server
}

const stopped = async (server: RunningServer): Promise<void> => {
  running.splice(running.indexOf(server), 1)
  await server.stop()
}

const browserOf = (server: RunningServer): ServerTestBrowser => {
  const jar = new Map<string, string>()
  const call = async (method: string, path: string, body?: unknown): Promise<ServerTestAnswer> => {
    const cookie = [...jar].map(([name, value]) => `${name}=${value}`).join('; ')
    const answer = await fetch(`${server.localUrl}${path}`, {
      method,
      redirect: 'manual',
      headers: {
        origin: SERVER_TEST_URL,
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

const engineStandIn = (fails: boolean = false): ServerTestEngine => {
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
          fetch: (request) => {
            calls.push({
              path: new URL(request.url).pathname,
              authorization: request.headers.get('authorization'),
            })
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
      passed: {
        AUTH_SECRET: SERVER_TEST_MINIMAL.AUTH_SECRET,
        MAIL_FROM: SERVER_TEST_MINIMAL.MAIL_FROM,
      },
      engineEnv: { ENGINE_SMTP_PORT: SERVER_TEST_MINIMAL.ENGINE_SMTP_PORT ?? '' },
    })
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
    const home = await browser.call('GET', SERVER_TEST_PATHS.HOME)
    expect(home.body).toBe(SERVER_TEST_INDEX)
    const deep = await browser.call('GET', SERVER_TEST_PATHS.DEEP_PAGE)
    expect(deep).toMatchObject({ status: 200, body: SERVER_TEST_INDEX })
    const asset = await browser.call('GET', SERVER_TEST_PATHS.ASSET)
    expect(asset.body).toBe(SERVER_TEST_ASSET)
    expect(asset.headers.get('cache-control')).toBe(SERVER_CACHE_ASSETS)
    expect((await browser.call('GET', SERVER_TEST_PATHS.MISSING_ASSET)).status).toBe(404)
    expect((await browser.call('POST', SERVER_TEST_PATHS.DEEP_PAGE, {})).status).toBe(405)
    const outside = await browser.call('GET', SERVER_TEST_PATHS.OUTSIDE)
    expect(outside.body).toBe(SERVER_TEST_INDEX)
    expect(String(outside.body)).not.toContain(SERVER_TEST_SECRET_TEXT)
    const unknown = await browser.call('GET', SERVER_TEST_PATHS.UNKNOWN_API)
    expect(unknown.status).toBe(404)
    expect(unknown.headers.get('content-type')).toContain('json')
  })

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
    expect(await shownOwner(settingsFor(dataDir))).toEqual({
      done: false,
      lines: [SERVER_OWNER_NONE],
    })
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
})

describe('a server of one\'s own', () => {
  test('is closed to strangers unless its owner opens it, and says so', async () => {
    const closed = await started(settingsFor(join(folder(), 'data')))
    const stranger = browserOf(closed)
    const asked = await stranger.call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, {
      email: SERVER_TEST_STRANGER,
      type: 'sign-in',
    })
    expect(asked.status).toBe(403)
    const options = await stranger.call('GET', API_PATHS.DASHBOARD_SIGN_IN_OPTIONS)
    expect(options.body).toMatchObject({ password: true })

    const open = await started(
      settingsFor(join(folder(), 'data'), { [SERVER_ENV.SIGN_UPS]: 'open' }),
    )
    const welcomed = await browserOf(open).call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, {
      email: SERVER_TEST_STRANGER,
      type: 'sign-in',
    })
    expect(welcomed.status).toBe(200)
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

  test('does not start when the engine cannot, and leaves the folder free for the next try', async () => {
    const dataDir = join(folder(), 'data')
    const settings = settingsFor(dataDir, { [SERVER_ENV.ENGINE]: 'on' })
    const broken = engineStandIn(true)
    expect(startServer(settings, { engine: broken.module, log: (entry) => logged.push(entry) }))
      .rejects.toThrow(SERVER_TEST_ENGINE_FAILURE)
    await Bun.sleep(50)
    const server = await started(settings, engineStandIn())
    expect(server.sending).toBe(SERVER_SENDINGS.ENGINE)
  })
})
