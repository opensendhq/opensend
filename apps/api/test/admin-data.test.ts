import { afterEach, beforeEach, describe, expect, mock, setSystemTime, spyOn, test } from 'bun:test'
import { ADMIN_API_PATHS } from '#api/constants/admin-api-paths'
import {
  ADMIN_ACCESS,
  ADMIN_ERROR_CODES,
  ADMIN_PAGE_SIZE,
  ADMIN_PAGE_SIZE_MAX,
  ADMIN_QUERY,
} from '#api/constants/admin-contract'
import { ADMIN_SQL } from '#api/constants/admin-data'
import { ADMIN_WORLD } from '#api/constants/admin-world'
import { fillPath } from '#api/constants/paths'
import { forgetAdminAccessKeys } from '#api/lib/admin/access-keys'
import { adminCustomWindow, adminPresetWindow } from '#api/lib/admin/window'
import { accessTeam, adminWorld } from '#api/testing/admin-world'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { AdminCallAnswer, AdminWorldOptions } from '#api/types/interfaces/admin-world'

const access = await accessTeam()
const realFetch = globalThis.fetch
const CODES = ADMIN_ERROR_CODES
const HOUR = 3_600_000
const DAY = 24 * HOUR
const NOW = Date.UTC(2026, 11, 11, 12, 0, 0)
const TODAY = '2026-12-11'

const MAC_CHROME =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const IPHONE_SAFARI =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'

const SECRETS = [
  'SESSION_TOKEN_LIN',
  'SESSION_TOKEN_OLD',
  'GOOGLE_ACCESS_TOKEN',
  'GOOGLE_REFRESH_TOKEN',
  'GOOGLE_ID_TOKEN',
  'PASSWORD_HASH_PAT',
  'API_KEY_HASH',
  'os_live_preview',
  'WEBHOOK_SECRET',
  'TEMPLATE_BODY_HTML',
  'EMAIL_BODY_HTML',
  'AGENT_INSTRUCTIONS',
  'THREAD_SNIPPET',
  'THREAD_EXCERPT',
  'NOTE_TEXT',
  'DRAFT_TEXT',
  'reader@customer.test',
]

type World = ReturnType<typeof adminWorld>
type Browser = ReturnType<World['browser']>

let logged: unknown[][] = []

beforeEach(() => {
  forgetAdminAccessKeys()
  setSystemTime(new Date(NOW))
  globalThis.fetch = mock(async () => Response.json(access.published)) as unknown as typeof fetch
  logged = []
  spyOn(console, 'warn').mockImplementation((...args: unknown[]) => void logged.push(args))
  spyOn(console, 'error').mockImplementation((...args: unknown[]) => void logged.push(args))
})

afterEach(() => {
  globalThis.fetch = realFetch
  setSystemTime()
  mock.restore()
  forgetAdminAccessKeys()
})

const dayOf = (at: number): string => new Date(at).toISOString().slice(0, 10)

const worldAt = async (options: AdminWorldOptions = {}): Promise<World> =>
  adminWorld({ token: await access.tokenFor({ expiresIn: '48h' }), admins: [ADMIN_WORLD.ADA], ...options })

const person = (
  world: World,
  id: string,
  email: string,
  name: string,
  createdAt: number,
  held: { verified?: boolean; twoFactor?: boolean } = {},
): void => {
  world.db.raw
    .query(
      'INSERT INTO auth_users (id, name, email, email_verified, image, created_at, updated_at, two_factor_enabled, admin) VALUES (?1, ?2, ?3, ?4, NULL, ?5, ?5, ?6, 0)',
    )
    .run(id, name, email, held.verified === false ? 0 : 1, createdAt, held.twoFactor ? 1 : 0)
}

const account = (world: World, userId: string, provider: string, password: string | null = null): void => {
  world.db.raw
    .query(
      'INSERT INTO auth_accounts (id, account_id, provider_id, user_id, access_token, refresh_token, id_token, password, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?9)',
    )
    .run(
      `acc_${userId}_${provider}`,
      `ext_${userId}`,
      provider,
      userId,
      'GOOGLE_ACCESS_TOKEN',
      'GOOGLE_REFRESH_TOKEN',
      'GOOGLE_ID_TOKEN',
      password,
      NOW,
    )
}

const session = (
  world: World,
  id: string,
  userId: string,
  token: string,
  times: { createdAt: number; updatedAt: number; expiresAt: number },
  address: string | null,
  agent: string | null,
): void => {
  world.db.raw
    .query(
      'INSERT INTO auth_sessions (id, expires_at, token, created_at, updated_at, ip_address, user_agent, user_id) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)',
    )
    .run(id, times.expiresAt, token, times.createdAt, times.updatedAt, address, agent, userId)
}

const row = (
  world: World,
  collection: string,
  workspaceId: string,
  id: string,
  createdAt: number,
  data: Record<string, unknown> | string,
  search: string = '',
): void => {
  world.db.raw
    .query(
      'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?1, ?2, ?3, ?4, ?4, ?5, ?6)',
    )
    .run(
      collection,
      workspaceId,
      id,
      createdAt,
      search,
      typeof data === 'string' ? data : JSON.stringify({ id, workspaceId, createdAt, updatedAt: createdAt, ...data }),
    )
}

const workspace = (
  world: World,
  id: string,
  name: string,
  slug: string,
  createdAt: number,
  plan: Record<string, unknown>,
  extra: Record<string, unknown> = {},
): void =>
  row(
    world,
    'workspaces',
    id,
    id,
    createdAt,
    {
      name,
      slug,
      image: null,
      named: true,
      plan: { name: 'Stored name', limits: { transactional: 7, members: 9 }, renewsAt: NOW + 20 * DAY, ...plan },
      usage: {},
      billingEmail: `billing@${slug}.test`,
      replyTo: '',
      hostImages: true,
      requireTwoFactor: false,
      ...extra,
    },
    `${name} ${slug}`.toLowerCase(),
  )

const member = (
  world: World,
  workspaceId: string,
  id: string,
  createdAt: number,
  data: Record<string, unknown>,
): void =>
  row(world, 'members', workspaceId, id, createdAt, {
    invitedBy: '',
    invitedAt: null,
    twoFactor: false,
    status: 'active',
    ...data,
  })

const metric = (
  world: World,
  workspaceId: string,
  day: string,
  domain: string,
  counts: Record<string, number>,
): void =>
  row(world, 'metric_days', workspaceId, `${day}:${domain}`, Date.parse(`${day}T00:00:00.000Z`), {
    day,
    domain,
    sent: 0,
    delivered: 0,
    opened: 0,
    clicked: 0,
    bounced: 0,
    complained: 0,
    ...counts,
  })

const visit = (
  world: World,
  userId: string | null,
  at: number,
  client: {
    country?: string | null
    browser?: string
    system?: string
    device?: string
    ip?: string | null
    path?: string
    surface?: string
    city?: string | null
    referrerHost?: string | null
    bot?: string | null
    botReason?: string | null
  } = {},
): void =>
  row(world, 'visits', '_', `vis_${at}_${userId ?? 'anyone'}`, at, {
    userId,
    surface: client.surface ?? 'dashboard',
    path: client.path ?? '/dashboard',
    entry: true,
    referrer: client.referrerHost ? `https://${client.referrerHost}/` : null,
    referrerHost: client.referrerHost ?? null,
    previousPath: null,
    ip: client.ip === undefined ? '198.51.100.1' : client.ip,
    countryCode: client.country === undefined ? 'DE' : client.country,
    city: client.city ?? null,
    placeSource: 'ip2geo',
    userAgent: 'TEST_AGENT',
    browser: client.browser ?? 'chrome',
    system: client.system ?? 'macos',
    device: client.device ?? 'desktop',
    isBot: Boolean(client.botReason),
    bot: client.bot ?? null,
    botReason: client.botReason ?? null,
  })

const seeded = async (): Promise<{ world: World; ada: Browser }> => {
  const world = await worldAt()

  person(world, 'u_lin', 'lin@example.com', 'Lin Park', NOW - 40 * DAY, { twoFactor: true })
  person(world, 'u_omar', 'omar@example.com', 'Omar Haddad', NOW - 10 * DAY)
  person(world, 'u_ines', 'ines@example.com', 'Inés Fernández', NOW - 3 * DAY, { verified: false })
  person(world, 'u_pat', 'pat@example.com', 'Pat', NOW - DAY)
  account(world, 'u_lin', 'google')
  account(world, 'u_omar', 'github')
  account(world, 'u_omar', 'google')
  account(world, 'u_pat', 'credential', 'PASSWORD_HASH_PAT')
  session(
    world,
    'ses_lin_live',
    'u_lin',
    'SESSION_TOKEN_LIN',
    { createdAt: NOW - 2 * DAY, updatedAt: NOW - 2 * HOUR, expiresAt: NOW + 10 * DAY },
    '198.51.100.7',
    MAC_CHROME,
  )
  session(
    world,
    'ses_lin_old',
    'u_lin',
    'SESSION_TOKEN_OLD',
    { createdAt: NOW - 30 * DAY, updatedAt: NOW - 29 * DAY, expiresAt: NOW - DAY },
    null,
    IPHONE_SAFARI,
  )

  workspace(world, 'ws_acme', 'Acme Mail', 'acme-mail', NOW - 39 * DAY, { id: 'pro', interval: 'year' }, {
    usage: { transactional: 4200, marketing: 800, contacts: 1500, received: 10, requests: 99 },
    requireTwoFactor: true,
  })
  member(world, 'ws_acme', 'mem_lin', NOW - 39 * DAY, {
    userId: 'u_lin',
    name: 'Lin Park',
    email: 'lin@example.com',
    role: 'owner',
    lastActiveAt: NOW - 2 * HOUR,
    twoFactor: true,
  })
  member(world, 'ws_acme', 'mem_omar_acme', NOW - 9 * DAY, {
    userId: 'u_omar',
    name: 'Omar Haddad',
    email: 'omar@example.com',
    role: 'admin',
    lastActiveAt: NOW - 5 * DAY,
  })
  member(world, 'ws_acme', 'mem_zoe', NOW - DAY, {
    userId: null,
    name: 'zoe',
    email: 'zoe@example.com',
    role: 'member',
    status: 'invited',
    invitedBy: 'Lin Park',
    invitedAt: NOW - DAY,
    lastActiveAt: null,
  })
  row(world, 'domains', 'ws_acme', 'dom_1', NOW - 38 * DAY, {
    name: 'acme.test',
    status: 'verified',
    region: 'eu-west-1',
    records: [{ value: 'DKIM_RECORD' }],
    events: [],
  })
  row(world, 'domains', 'ws_acme', 'dom_2', NOW - DAY, {
    name: 'mail.acme.test',
    status: 'pending',
    region: 'us-east-1',
    records: [],
    events: [],
  })
  row(world, 'api_keys', 'ws_acme', 'key_1', NOW - 5 * DAY, { name: 'server', hash: 'API_KEY_HASH', preview: 'os_live_preview' })
  row(world, 'api_keys', 'ws_acme', 'key_2', NOW - 4 * DAY, { name: 'worker', hash: 'API_KEY_HASH', preview: 'os_live_preview' })
  row(world, 'webhooks', 'ws_acme', 'wh_1', NOW - 4 * DAY, { url: 'https://hooks.acme.test', secret: 'WEBHOOK_SECRET' })
  row(world, 'templates', 'ws_acme', 'tmpl_1', NOW - 4 * DAY, { name: 'Welcome', html: 'TEMPLATE_BODY_HTML' })
  row(world, 'emails', 'ws_acme', 'em_1', NOW - HOUR, { to: ['reader@customer.test'], html: 'EMAIL_BODY_HTML' })
  row(world, 'contacts', 'ws_acme', 'con_1', NOW - HOUR, { email: 'reader@customer.test' })
  row(world, 'inboxes', 'ws_acme', 'inb_1', NOW - DAY, {
    address: 'support@acme.test',
    agent: { instructions: 'AGENT_INSTRUCTIONS', tone: null, actions: ['draft_reply'] },
  })
  row(world, 'inbox_threads', 'ws_acme', 'thr_1', NOW - HOUR, {
    inboxId: 'inb_1',
    from: 'reader@customer.test',
    snippet: 'THREAD_SNIPPET',
  })
  row(world, 'inbox_emails', 'ws_acme', 'em_1', NOW - HOUR, { threadId: 'thr_1', excerpt: 'THREAD_EXCERPT' })
  row(world, 'inbox_notes', 'ws_acme', 'note_1', NOW - HOUR, { threadId: 'thr_1', text: 'NOTE_TEXT' })
  row(world, 'inbox_drafts', 'ws_acme', 'drft_1', NOW - HOUR, {
    threadId: 'thr_1',
    to: ['reader@customer.test'],
    text: 'DRAFT_TEXT',
  })
  metric(world, 'ws_acme', dayOf(NOW), 'acme.test', { sent: 100, delivered: 96, opened: 40, clicked: 5, bounced: 3, complained: 1 })
  metric(world, 'ws_acme', dayOf(NOW), 'mail.acme.test', { sent: 20, delivered: 20 })
  metric(world, 'ws_acme', dayOf(NOW - 2 * DAY), 'acme.test', { sent: 50, delivered: 49, bounced: 1 })
  metric(world, 'ws_acme', dayOf(NOW - 35 * DAY), 'acme.test', { sent: 700, delivered: 690, bounced: 10 })

  workspace(world, 'ws_solo', "Omar's workspace", 'omar', NOW - 10 * DAY, { id: 'free' })
  member(world, 'ws_solo', 'mem_omar_solo', NOW - 10 * DAY, {
    userId: 'u_omar',
    name: 'Omar Haddad',
    email: 'omar@example.com',
    role: 'owner',
    lastActiveAt: NOW - DAY,
  })
  metric(world, 'ws_solo', dayOf(NOW - DAY), 'omar.test', { sent: 7, delivered: 7 })

  workspace(world, 'ws_ines', "Inés's workspace", 'ines', NOW - 3 * DAY, { id: 'free' })
  member(world, 'ws_ines', 'mem_ines', NOW - 3 * DAY, {
    userId: 'u_ines',
    name: 'Inés Fernández',
    email: 'ines@example.com',
    role: 'owner',
    lastActiveAt: NOW - 3 * DAY,
  })

  workspace(world, 'ws_bulk', 'Bulk Senders', 'bulk', NOW - 400 * DAY, { id: 'max', cancelsAt: NOW + 5 * DAY }, {
    usage: { transactional: 30_000, marketing: 10_000 },
  })
  member(world, 'ws_bulk', 'mem_pat', NOW - DAY, {
    userId: 'u_pat',
    name: 'Pat',
    email: 'pat@example.com',
    role: 'owner',
    lastActiveAt: NOW - HOUR,
  })
  metric(world, 'ws_bulk', dayOf(NOW - DAY), 'bulk.test', { sent: 9000, delivered: 8000, bounced: 900, complained: 100 })
  metric(world, 'ws_bulk', dayOf(NOW - 40 * DAY), 'bulk.test', { sent: 5000, delivered: 5000 })

  workspace(world, 'ws_unpaid', 'Waiting Room', 'waiting', NOW - 2 * DAY, { id: 'none', held: 'overdue' })

  visit(world, 'u_lin', NOW - 2 * HOUR, { country: 'DE', city: 'Berlin', browser: 'chrome', system: 'macos', device: 'desktop', ip: '198.51.100.10', path: '/dashboard/emails' })
  visit(world, 'u_lin', NOW - 2 * DAY, { country: 'DE', city: 'Berlin', browser: 'safari', system: 'ios', device: 'mobile', ip: '198.51.100.10', path: '/pricing', surface: 'site', referrerHost: 'google.com' })
  visit(world, 'u_omar', NOW - DAY, { country: 'US', city: 'Austin', browser: 'firefox', system: 'windows', device: 'desktop', ip: '198.51.100.20', path: '/docs', surface: 'docs' })
  visit(world, 'u_pat', NOW - HOUR, { country: null, browser: 'chrome', system: 'linux', device: 'desktop', ip: '198.51.100.30' })
  visit(world, 'u_gone', NOW - 3 * HOUR, { country: 'FR', city: 'Paris', browser: 'edge', system: 'windows', device: 'desktop', ip: '198.51.100.40' })
  visit(world, 'u_lin', NOW - 33 * DAY, { country: 'NL', browser: 'chrome', system: 'macos', device: 'desktop', ip: '198.51.100.11' })
  visit(world, 'u_omar', NOW - 45 * DAY, { country: 'US', browser: 'chrome', system: 'macos', device: 'desktop', ip: '198.51.100.21' })
  row(world, 'activity', '_', 'act_lin_1', NOW - HOUR, {
    userId: 'u_lin',
    kind: 'action',
    name: 'apiKeys.enroll',
    activeWorkspaceId: 'ws_acme',
    via: 'dashboard',
    outcome: 'done',
    details: { effect: 'write', input: { name: 'imported', token: 'API_KEY_HASH', nested: { password: 'PASSWORD_HASH_PAT' } } },
    ip: '198.51.100.10',
    browser: 'chrome',
    system: 'macos',
    device: 'desktop',
  })

  const ada = world.browser()
  const signedIn = await ada.signIn(ADMIN_WORLD.ADA)
  expect(signedIn.status).toBe(200)
  return { world, ada }
}

const get = (browser: Browser, path: string, query: Record<string, string | number> = {}) => {
  const params = new URLSearchParams(
    Object.entries(query).map(([name, value]): [string, string] => [name, String(value)]),
  )
  const search = params.toString()
  return browser.call('GET', search ? `${path}?${search}` : path)
}

const codeOf = (answer: AdminCallAnswer): string | undefined => answer.body?.error?.code

const fieldOf = (answer: AdminCallAnswer): string | undefined => answer.body?.error?.field

const idsOf = (answer: AdminCallAnswer): string[] =>
  (answer.body?.data ?? []).map((entry: { id: string }) => entry.id)

const USER = (id: string): string => fillPath(ADMIN_API_PATHS.USER, { id })
const USER_VISITS = (id: string): string => fillPath(ADMIN_API_PATHS.USER_VISITS, { id })
const WORKSPACE = (id: string): string => fillPath(ADMIN_API_PATHS.WORKSPACE, { id })
const VISIT = (id: string): string => fillPath(ADMIN_API_PATHS.VISIT, { id })
const USER_ACTIVITY = (id: string): string => fillPath(ADMIN_API_PATHS.USER_ACTIVITY, { id })
const ACTIVITY = (id: string): string => fillPath(ADMIN_API_PATHS.ACTIVITY, { id })
const WORKSPACE_BILLING = (id: string): string => fillPath(ADMIN_API_PATHS.WORKSPACE_BILLING, { id })

const DATA_PATHS = [
  ADMIN_API_PATHS.OVERVIEW,
  ADMIN_API_PATHS.USERS,
  USER('u_lin'),
  USER_VISITS('u_lin'),
  ADMIN_API_PATHS.WORKSPACES,
  WORKSPACE('ws_acme'),
  ADMIN_API_PATHS.VISITS,
  ADMIN_API_PATHS.VISITS_SUMMARY,
  VISIT(`vis_${NOW - 2 * HOUR}_u_lin`),
  USER_ACTIVITY('u_lin'),
  ACTIVITY('act_lin_1'),
  WORKSPACE_BILLING('ws_acme'),
]

describe('who may read what the admin API holds', () => {
  test('every data route refuses a visitor who is past Access but not signed in', async () => {
    const { world } = await seeded()
    const stranger = world.browser()
    for (const path of DATA_PATHS) {
      const answer = await stranger.call('GET', path)
      expect([path, answer.status, codeOf(answer)]).toEqual([path, 401, CODES.ADMIN_SIGNED_OUT])
      expect(answer.headers.get(ADMIN_ACCESS.MARK_HEADER)).toBe(ADMIN_ACCESS.PASSED_VALUE)
      expect(JSON.stringify(answer.body)).not.toContain('lin@example.com')
    }
  })

  test('every data route refuses a request that did not come through Access, signed in or not', async () => {
    const { world, ada } = await seeded()
    expect((await get(ada, ADMIN_API_PATHS.USERS)).status).toBe(200)
    for (const path of DATA_PATHS) {
      const answer = await ada.call('GET', path, undefined, { 'Cf-Access-Jwt-Assertion': null })
      expect([path, answer.status, codeOf(answer)]).toEqual([path, 403, CODES.ADMIN_ACCESS_REQUIRED])
      expect(answer.headers.get(ADMIN_ACCESS.MARK_HEADER)).toBe(ADMIN_ACCESS.REFUSED_VALUE)
    }
    expect(world.rows('auth_users').length).toBeGreaterThan(0)
  })

  test('every data route answers a signed-in admin, and never lets the answer be stored', async () => {
    const { ada } = await seeded()
    for (const path of DATA_PATHS) {
      const answer = await ada.call('GET', path)
      expect([path, answer.status]).toEqual([path, 200])
      expect(answer.headers.get('cache-control')).toBe('no-store')
      expect(answer.headers.get(ADMIN_ACCESS.MARK_HEADER)).toBe(ADMIN_ACCESS.PASSED_VALUE)
    }
  })

  test('an admin whose flag is switched off is refused at the next read', async () => {
    const { world, ada } = await seeded()
    expect((await get(ada, ADMIN_API_PATHS.USERS)).status).toBe(200)
    world.revoke(ADMIN_WORLD.ADA)
    for (const path of DATA_PATHS) {
      const answer = await ada.call('GET', path)
      expect([path, answer.status, codeOf(answer)]).toEqual([path, 401, CODES.ADMIN_SIGNED_OUT])
    }
  })

  test('a session that has run out reads nothing', async () => {
    const { ada } = await seeded()
    setSystemTime(new Date(NOW + 13 * HOUR))
    const answer = await get(ada, ADMIN_API_PATHS.USERS)
    expect([answer.status, codeOf(answer)]).toEqual([401, CODES.ADMIN_SIGNED_OUT])
  })

  test('a read from another site is refused before anything is looked up', async () => {
    const { ada } = await seeded()
    const answer = await ada.call('GET', ADMIN_API_PATHS.USERS, undefined, { origin: 'https://evil.example' })
    expect([answer.status, codeOf(answer)]).toEqual([403, CODES.ADMIN_ORIGIN_REFUSED])
  })

  test('nothing can be changed through a data route: every other verb finds nothing there', async () => {
    const { world, ada } = await seeded()
    const before = JSON.stringify([world.rows('auth_users'), world.rows('dashboard_rows')])
    for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
      for (const path of DATA_PATHS) {
        const answer = await ada.call(method, path, {})
        expect([method, path, answer.status, codeOf(answer)]).toEqual([method, path, 404, CODES.ADMIN_NOT_FOUND])
      }
    }
    expect(JSON.stringify([world.rows('auth_users'), world.rows('dashboard_rows')])).toBe(before)
  })

  test('reading changes no row of the product', async () => {
    const { world, ada } = await seeded()
    const tables = ['auth_users', 'auth_sessions', 'auth_accounts', 'dashboard_rows']
    const before = JSON.stringify(tables.map((table) => world.rows(table)))
    for (const path of DATA_PATHS) expect((await ada.call('GET', path)).status).toBe(200)
    expect((await get(ada, ADMIN_API_PATHS.USERS, { q: 'lin', method: 'google' })).status).toBe(200)
    expect(JSON.stringify(tables.map((table) => world.rows(table)))).toBe(before)
  })

  test('no answer holds a token, a hash, a secret, a mail body or a reader of a customer', async () => {
    const { ada } = await seeded()
    const paths = [
      ...DATA_PATHS,
      USER('u_omar'),
      USER('u_pat'),
      WORKSPACE('ws_bulk'),
      `${ADMIN_API_PATHS.USERS}?limit=100`,
      `${ADMIN_API_PATHS.WORKSPACES}?limit=100`,
      `${ADMIN_API_PATHS.VISITS}?range=year&limit=100`,
    ]
    for (const path of paths) {
      const answer = await ada.call('GET', path)
      expect(answer.status).toBe(200)
      const text = JSON.stringify(answer.body)
      for (const secret of SECRETS) expect([path, text.includes(secret)]).toEqual([path, false])
    }
  })

  test('each read is written to the log with the admin who made it', async () => {
    const { ada } = await seeded()
    logged = []
    await get(ada, USER('u_lin'))
    await get(ada, ADMIN_API_PATHS.WORKSPACES, { q: 'acme' })
    const reads = logged.filter((entry) => entry[1] === 'data_read').map((entry) => entry[2])
    expect<unknown>(reads).toEqual([
      { admin: ADMIN_WORLD.ADA, path: ADMIN_API_PATHS.USER, id: 'u_lin' },
      { admin: ADMIN_WORLD.ADA, path: ADMIN_API_PATHS.WORKSPACES, id: null },
    ])
  })

  test('a refused read is not written as a read', async () => {
    const { world, ada } = await seeded()
    logged = []
    await get(world.browser(), ADMIN_API_PATHS.USERS)
    await get(ada, ADMIN_API_PATHS.USERS, { limit: 'many' })
    await get(ada, USER('u_nobody'))
    expect(logged.filter((entry) => entry[1] === 'data_read')).toEqual([])
  })

  test('with no database the data routes say sign-in is off', async () => {
    const world = await worldAt()
    const app = world.app
    const answer = await app.fetch(
      new Request(`${ADMIN_WORLD.API}${ADMIN_API_PATHS.USERS}`, {
        headers: {
          'Cf-Access-Jwt-Assertion': await access.tokenFor({ expiresIn: '48h' }),
          origin: ADMIN_WORLD.PANEL,
          [ADMIN_ACCESS.REQUESTED_WITH_HEADER]: ADMIN_ACCESS.REQUESTED_WITH_VALUE,
        },
      }),
      { ...world.env, DB: undefined },
    )
    expect(answer.status).toBe(503)
    expect(((await answer.json()) as AdminCallAnswer['body']).error.code).toBe(CODES.ADMIN_SIGN_IN_OFF)
  })
})

describe('the list of people', () => {
  test('lists the newest first, with what an admin needs to know about each', async () => {
    const { ada } = await seeded()
    const answer = await get(ada, ADMIN_API_PATHS.USERS)
    expect(answer.status).toBe(200)
    expect(answer.body).toMatchObject({ total: 5, limit: ADMIN_PAGE_SIZE, offset: 0 })
    expect(idsOf(answer)).toEqual(['account-1', 'u_pat', 'u_ines', 'u_omar', 'u_lin'])
    const byId = Object.fromEntries(answer.body.data.map((entry: { id: string }) => [entry.id, entry]))
    expect(byId.u_lin).toEqual({
      id: 'u_lin',
      name: 'Lin Park',
      email: 'lin@example.com',
      verified: true,
      twoFactor: true,
      admin: false,
      methods: ['google'],
      workspaces: 1,
      createdAt: new Date(NOW - 40 * DAY).toISOString(),
      lastSeenAt: new Date(NOW - 2 * HOUR).toISOString(),
    })
    expect(byId.u_omar).toMatchObject({
      methods: ['google', 'github'],
      workspaces: 2,
      lastSeenAt: new Date(NOW - DAY).toISOString(),
    })
    expect(byId.u_ines).toMatchObject({ verified: false, twoFactor: false, methods: ['code'], workspaces: 1 })
    expect(byId.u_pat).toMatchObject({ methods: ['password'], workspaces: 1 })
    expect(byId['account-1']).toMatchObject({
      email: ADMIN_WORLD.ADA,
      admin: true,
      methods: ['code'],
      workspaces: 0,
      lastSeenAt: null,
    })
  })

  test('finds a name whatever its case, in any alphabet', async () => {
    const { world, ada } = await seeded()
    person(world, 'u_emile', 'emile@example.com', 'Émile Zola', NOW - 5 * DAY)
    person(world, 'u_ivan', 'ivan@example.com', 'Иван Петров', NOW - 6 * DAY)
    person(world, 'u_asa', 'asa@example.com', 'ÅSA BERG', NOW - 7 * DAY)
    person(world, 'u_omer', 'omer.s@example.com', 'Ömer Şahin', NOW - 8 * DAY)
    const found = async (q: string): Promise<string[]> => idsOf(await get(ada, ADMIN_API_PATHS.USERS, { q }))
    expect(await found('émile')).toEqual(['u_emile'])
    expect(await found('ÉMILE')).toEqual(['u_emile'])
    expect(await found('émile zola')).toEqual(['u_emile'])
    expect(await found('иван')).toEqual(['u_ivan'])
    expect(await found('петров')).toEqual(['u_ivan'])
    expect(await found('åsa')).toEqual(['u_asa'])
    expect(await found('Åsa Berg')).toEqual(['u_asa'])
    expect(await found('ömer şahin')).toEqual(['u_omer'])
    expect(await found('ŞAHIN')).toEqual(['u_omer'])
  })

  test('an invitation that was never taken is not a workspace of the person', async () => {
    const { world, ada } = await seeded()
    member(world, 'ws_bulk', 'mem_lin_invited', NOW, {
      userId: 'u_lin',
      name: 'Lin Park',
      email: 'lin@example.com',
      role: 'member',
      status: 'invited',
      lastActiveAt: null,
    })
    const answer = await get(ada, ADMIN_API_PATHS.USERS, { q: 'lin@example.com' })
    expect(answer.body.data[0].workspaces).toBe(1)
  })

  test('finds a person by a part of the address or the name, whatever the case, or by the whole id', async () => {
    const { ada } = await seeded()
    const found = async (q: string): Promise<string[]> => idsOf(await get(ada, ADMIN_API_PATHS.USERS, { q }))
    expect(await found('LIN@EXAMPLE')).toEqual(['u_lin'])
    expect(await found('haddad')).toEqual(['u_omar'])
    expect(await found('  Omar  ')).toEqual(['u_omar'])
    expect(await found('Inés')).toEqual(['u_ines'])
    expect(await found('Fernández')).toEqual(['u_ines'])
    expect(await found('u_pat')).toEqual(['u_pat'])
    expect(await found('u_pa')).toEqual([])
    expect(await found('example.com')).toEqual(['u_pat', 'u_ines', 'u_omar', 'u_lin'])
    expect(await found('nobody-at-all')).toEqual([])
    const none = await get(ada, ADMIN_API_PATHS.USERS, { q: 'nobody-at-all' })
    expect(none.body).toEqual({ data: [], total: 0, limit: ADMIN_PAGE_SIZE, offset: 0 })
  })

  test('takes what is typed as words and never as a query', async () => {
    const { world, ada } = await seeded()
    const people = world.rows('auth_users').length
    for (const q of ["' OR 1=1 --", '%', '_', '%%', "'; DROP TABLE auth_users; --", '") OR ("1"="1', '\\', 'lin%']) {
      const answer = await get(ada, ADMIN_API_PATHS.USERS, { q })
      expect([q, answer.status, answer.body.total]).toEqual([q, 200, 0])
    }
    expect(world.rows('auth_users')).toHaveLength(people)
  })

  test('narrows by the way of signing in', async () => {
    const { ada } = await seeded()
    const by = async (method: string): Promise<string[]> =>
      idsOf(await get(ada, ADMIN_API_PATHS.USERS, { method }))
    expect(await by('google')).toEqual(['u_omar', 'u_lin'])
    expect(await by('github')).toEqual(['u_omar'])
    expect(await by('password')).toEqual(['u_pat'])
    expect(await by('code')).toEqual(['account-1', 'u_ines'])
  })

  test('narrows by a proved address and by two-factor, alone and together with a search', async () => {
    const { ada } = await seeded()
    const by = async (query: Record<string, string>): Promise<string[]> =>
      idsOf(await get(ada, ADMIN_API_PATHS.USERS, query))
    expect(await by({ verified: 'no' })).toEqual(['u_ines'])
    expect(await by({ verified: 'yes' })).toEqual(['account-1', 'u_pat', 'u_omar', 'u_lin'])
    expect(await by({ twoFactor: 'yes' })).toEqual(['u_lin'])
    expect(await by({ twoFactor: 'no', verified: 'yes', q: 'example.com' })).toEqual(['u_pat', 'u_omar'])
    expect(await by({ twoFactor: 'yes', method: 'github' })).toEqual([])
    const counted = await get(ada, ADMIN_API_PATHS.USERS, { twoFactor: 'no', verified: 'yes', q: 'example.com', limit: 1 })
    expect(counted.body).toMatchObject({ total: 2, limit: 1 })
    expect(idsOf(counted)).toEqual(['u_pat'])
  })

  test('narrows by when a person joined', async () => {
    const { ada } = await seeded()
    const by = async (query: Record<string, string>): Promise<string[]> =>
      idsOf(await get(ada, ADMIN_API_PATHS.USERS, query))
    expect(await by({ range: 'today' })).toEqual(['account-1'])
    expect(await by({ range: 'week' })).toEqual(['account-1', 'u_pat', 'u_ines'])
    expect(await by({ range: 'month' })).toEqual(['account-1', 'u_pat', 'u_ines', 'u_omar'])
    expect(await by({ range: 'year' })).toHaveLength(5)
    expect(await by({ range: 'custom', from: dayOf(NOW - 10 * DAY), to: dayOf(NOW - 3 * DAY) })).toEqual([
      'u_ines',
      'u_omar',
    ])
    expect(await by({ range: 'custom', from: dayOf(NOW - 40 * DAY), to: dayOf(NOW - 40 * DAY) })).toEqual(['u_lin'])
  })

  test('pages through the list without losing or repeating anyone', async () => {
    const { ada } = await seeded()
    const first = await get(ada, ADMIN_API_PATHS.USERS, { limit: 2 })
    const second = await get(ada, ADMIN_API_PATHS.USERS, { limit: 2, offset: 2 })
    const third = await get(ada, ADMIN_API_PATHS.USERS, { limit: 2, offset: 4 })
    const past = await get(ada, ADMIN_API_PATHS.USERS, { limit: 2, offset: 6 })
    expect([first, second, third, past].map((answer) => answer.body.total)).toEqual([5, 5, 5, 5])
    expect([...idsOf(first), ...idsOf(second), ...idsOf(third)]).toEqual([
      'account-1',
      'u_pat',
      'u_ines',
      'u_omar',
      'u_lin',
    ])
    expect(idsOf(past)).toEqual([])
    expect(second.body).toMatchObject({ limit: 2, offset: 2 })
  })

  test('people who joined at the same moment keep one order across pages', async () => {
    const { world, ada } = await seeded()
    for (let index = 0; index < 7; index += 1) {
      person(world, `u_twin_${index}`, `twin${index}@example.com`, `Twin ${index}`, NOW - 20 * DAY)
    }
    const seen: string[] = []
    for (let offset = 0; offset < 12; offset += 3) {
      seen.push(...idsOf(await get(ada, ADMIN_API_PATHS.USERS, { limit: 3, offset })))
    }
    expect(new Set(seen).size).toBe(12)
    expect(seen.filter((id) => id.startsWith('u_twin_'))).toHaveLength(7)
  })

  test('refuses a page it cannot serve, and names what is wrong', async () => {
    const { ada } = await seeded()
    const refused = async (query: Record<string, string>): Promise<unknown[]> => {
      const answer = await get(ada, ADMIN_API_PATHS.USERS, query)
      return [answer.status, codeOf(answer), fieldOf(answer)]
    }
    expect(await refused({ limit: '0' })).toEqual([400, CODES.ADMIN_BAD_REQUEST, ADMIN_QUERY.LIMIT])
    expect(await refused({ limit: String(ADMIN_PAGE_SIZE_MAX + 1) })).toEqual([400, CODES.ADMIN_BAD_REQUEST, 'limit'])
    expect(await refused({ limit: 'many' })).toEqual([400, CODES.ADMIN_BAD_REQUEST, 'limit'])
    expect(await refused({ limit: '2.5' })).toEqual([400, CODES.ADMIN_BAD_REQUEST, 'limit'])
    expect(await refused({ limit: '1e2' })).toEqual([400, CODES.ADMIN_BAD_REQUEST, 'limit'])
    expect(await refused({ offset: '-1' })).toEqual([400, CODES.ADMIN_BAD_REQUEST, 'offset'])
    expect(await refused({ offset: '99999999' })).toEqual([400, CODES.ADMIN_BAD_REQUEST, 'offset'])
    expect(await refused({ q: 'x'.repeat(121) })).toEqual([400, CODES.ADMIN_BAD_REQUEST, 'q'])
    expect(await refused({ method: 'carrier-pigeon' })).toEqual([400, CODES.ADMIN_BAD_REQUEST, 'method'])
    expect(await refused({ verified: 'maybe' })).toEqual([400, CODES.ADMIN_BAD_REQUEST, 'verified'])
    expect(await refused({ twoFactor: 'true' })).toEqual([400, CODES.ADMIN_BAD_REQUEST, 'twoFactor'])
    expect(await refused({ range: 'tomorrow' })).toEqual([400, CODES.ADMIN_BAD_REQUEST, 'range'])
    expect(await refused({ range: 'custom', from: '2010-01-01', to: TODAY })).toEqual([
      400,
      CODES.ADMIN_BAD_REQUEST,
      'to',
    ])
    const ever = await get(ada, ADMIN_API_PATHS.USERS, { range: 'all' })
    expect([ever.status, ever.body.total]).toEqual([200, 5])
    const years = await get(ada, ADMIN_API_PATHS.USERS, { range: 'custom', from: '2024-01-01', to: TODAY })
    expect([years.status, years.body.total]).toEqual([200, 5])
    const most = await get(ada, ADMIN_API_PATHS.USERS, { limit: ADMIN_PAGE_SIZE_MAX })
    expect([most.status, most.body.limit]).toEqual([200, ADMIN_PAGE_SIZE_MAX])
    const empty = await get(ada, ADMIN_API_PATHS.USERS, { q: '', method: '', verified: '', limit: '', offset: '' })
    expect([empty.status, empty.body.total]).toEqual([200, 5])
  })
})

describe('one person', () => {
  test('shows the account, its workspaces and its sessions', async () => {
    const { ada } = await seeded()
    const answer = await get(ada, USER('u_lin'))
    expect(answer.status).toBe(200)
    expect(answer.body).toEqual({
      id: 'u_lin',
      name: 'Lin Park',
      email: 'lin@example.com',
      verified: true,
      twoFactor: true,
      admin: false,
      methods: ['google'],
      workspaces: 1,
      createdAt: new Date(NOW - 40 * DAY).toISOString(),
      lastSeenAt: new Date(NOW - 2 * HOUR).toISOString(),
      updatedAt: new Date(NOW - 40 * DAY).toISOString(),
      visits: 3,
      memberships: [
        {
          workspaceId: 'ws_acme',
          workspaceName: 'Acme Mail',
          plan: 'pro',
          role: 'owner',
          status: 'active',
          joinedAt: new Date(NOW - 39 * DAY).toISOString(),
          lastActiveAt: new Date(NOW - 2 * HOUR).toISOString(),
        },
      ],
      sessions: [
        {
          id: 'ses_lin_live',
          createdAt: new Date(NOW - 2 * DAY).toISOString(),
          lastUsedAt: new Date(NOW - 2 * HOUR).toISOString(),
          expiresAt: new Date(NOW + 10 * DAY).toISOString(),
          live: true,
          address: '198.51.100.7',
          browser: 'chrome',
          system: 'macos',
          device: 'desktop',
        },
        {
          id: 'ses_lin_old',
          createdAt: new Date(NOW - 30 * DAY).toISOString(),
          lastUsedAt: new Date(NOW - 29 * DAY).toISOString(),
          expiresAt: new Date(NOW - DAY).toISOString(),
          live: false,
          address: null,
          browser: 'safari',
          system: 'ios',
          device: 'mobile',
        },
      ],
      changes: [],
    })
  })

  test('a workspace with the wrong shape gives nothing it does not hold', async () => {
    const { world, ada } = await seeded()
    row(world, 'workspaces', 'ws_shape', 'ws_shape', NOW - 4 * DAY, { name: 7, plan: { id: 9 } })
    member(world, 'ws_shape', 'mem_omar_shape', NOW - 4 * DAY, {
      userId: 'u_omar',
      role: 'member',
      lastActiveAt: 'soon',
    })
    const answer = await get(ada, USER('u_omar'))
    expect(answer.status).toBe(200)
    expect(
      answer.body.memberships.find((entry: { workspaceId: string }) => entry.workspaceId === 'ws_shape'),
    ).toEqual({
      workspaceId: 'ws_shape',
      workspaceName: null,
      plan: null,
      role: 'member',
      status: 'active',
      joinedAt: new Date(NOW - 4 * DAY).toISOString(),
      lastActiveAt: null,
    })
    expect(answer.body.lastSeenAt).toBe(new Date(NOW - DAY).toISOString())
  })

  test('lists every workspace of the person, oldest first, and one whose workspace is gone', async () => {
    const { world, ada } = await seeded()
    member(world, 'ws_closed', 'mem_omar_closed', NOW - 20 * DAY, {
      userId: 'u_omar',
      name: 'Omar Haddad',
      email: 'omar@example.com',
      role: 'viewer',
      lastActiveAt: null,
    })
    const answer = await get(ada, USER('u_omar'))
    expect(answer.body.memberships).toEqual([
      {
        workspaceId: 'ws_closed',
        workspaceName: null,
        plan: null,
        role: 'viewer',
        status: 'active',
        joinedAt: new Date(NOW - 20 * DAY).toISOString(),
        lastActiveAt: null,
      },
      {
        workspaceId: 'ws_solo',
        workspaceName: "Omar's workspace",
        plan: 'free',
        role: 'owner',
        status: 'active',
        joinedAt: new Date(NOW - 10 * DAY).toISOString(),
        lastActiveAt: new Date(NOW - DAY).toISOString(),
      },
      {
        workspaceId: 'ws_acme',
        workspaceName: 'Acme Mail',
        plan: 'pro',
        role: 'admin',
        status: 'active',
        joinedAt: new Date(NOW - 9 * DAY).toISOString(),
        lastActiveAt: new Date(NOW - 5 * DAY).toISOString(),
      },
    ])
    expect(answer.body.sessions).toEqual([])
    expect(answer.body.visits).toBe(2)
  })

  test('says so when nobody has the id, and when the id is not one', async () => {
    const { ada } = await seeded()
    for (const id of ['u_nobody', "u_lin' OR '1'='1", 'x'.repeat(129), '%20']) {
      const answer = await get(ada, USER(id))
      expect([id, answer.status, codeOf(answer)]).toEqual([id, 404, CODES.ADMIN_MISSING])
    }
  })

  test('lists the visits of one person, newest first, and none for a stranger', async () => {
    const { ada } = await seeded()
    const answer = await get(ada, USER_VISITS('u_lin'))
    expect(answer.body).toMatchObject({ total: 3, limit: ADMIN_PAGE_SIZE, offset: 0 })
    expect(answer.body.data.map((entry: { at: string }) => entry.at)).toEqual([
      new Date(NOW - 2 * HOUR).toISOString(),
      new Date(NOW - 2 * DAY).toISOString(),
      new Date(NOW - 33 * DAY).toISOString(),
    ])
    expect(answer.body.data[1]).toEqual({
      id: `vis_${NOW - 2 * DAY}_u_lin`,
      at: new Date(NOW - 2 * DAY).toISOString(),
      surface: 'site',
      path: '/pricing',
      userId: 'u_lin',
      name: 'Lin Park',
      email: 'lin@example.com',
      known: false,
      ip: '198.51.100.10',
      countryCode: 'DE',
      city: 'Berlin',
      browser: 'safari',
      system: 'ios',
      device: 'mobile',
      referrerHost: 'google.com',
      bot: null,
      botReason: null,
    })
    const paged = await get(ada, USER_VISITS('u_lin'), { limit: 1, offset: 2 })
    expect(paged.body.data).toHaveLength(1)
    expect(paged.body.data[0].countryCode).toBe('NL')
    const nobody = await get(ada, USER_VISITS('u_nobody'))
    expect(nobody.body).toEqual({ data: [], total: 0, limit: ADMIN_PAGE_SIZE, offset: 0 })
    const refused = await get(ada, USER_VISITS('u_lin'), { limit: 1000 })
    expect([refused.status, fieldOf(refused)]).toEqual([400, 'limit'])
  })
})

describe('the list of workspaces', () => {
  test('lists the newest first, with the plan, the owner and how much each one holds', async () => {
    const { ada } = await seeded()
    const answer = await get(ada, ADMIN_API_PATHS.WORKSPACES)
    expect(answer.body).toMatchObject({ total: 5, limit: ADMIN_PAGE_SIZE, offset: 0 })
    expect(idsOf(answer)).toEqual(['ws_unpaid', 'ws_ines', 'ws_solo', 'ws_acme', 'ws_bulk'])
    const byId = Object.fromEntries(answer.body.data.map((entry: { id: string }) => [entry.id, entry]))
    expect(byId.ws_acme).toEqual({
      id: 'ws_acme',
      name: 'Acme Mail',
      slug: 'acme-mail',
      plan: {
        id: 'pro',
        name: 'Pro',
        interval: 'year',
        renewsAt: new Date(NOW + 20 * DAY).toISOString(),
        paidUntil: null,
        owes: false,
        cancelsAt: null,
        next: null,
        held: false,
      },
      owner: { userId: 'u_lin', name: 'Lin Park', email: 'lin@example.com' },
      members: 2,
      domains: 2,
      sent: 5000,
      createdAt: new Date(NOW - 39 * DAY).toISOString(),
    })
    expect(byId.ws_bulk).toMatchObject({
      plan: { id: 'max', name: 'Max', cancelsAt: new Date(NOW + 5 * DAY).toISOString() },
      owner: { userId: 'u_pat', email: 'pat@example.com' },
      sent: 40_000,
      members: 1,
      domains: 0,
    })
    expect(byId.ws_unpaid).toMatchObject({
      plan: { id: 'none', name: 'Stored name', held: true },
      owner: null,
      members: 0,
      sent: 0,
    })
  })

  test('names the plan a workspace moves to at its renewal', async () => {
    const { world, ada } = await seeded()
    workspace(world, 'ws_moving', 'On The Move', 'moving', NOW - DAY, {
      id: 'max',
      next: { planId: 'starter', interval: 'month', startsAt: NOW + 9 * DAY },
    })
    const answer = await get(ada, ADMIN_API_PATHS.WORKSPACES, { q: 'moving' })
    expect(answer.body.data).toHaveLength(1)
    expect(answer.body.data[0].plan).toMatchObject({
      id: 'max',
      cancelsAt: null,
      next: { name: 'Starter', startsAt: new Date(NOW + 9 * DAY).toISOString() },
    })
  })

  test('finds a workspace by its name, its slug, its id or its billing address', async () => {
    const { ada } = await seeded()
    const found = async (q: string): Promise<string[]> => idsOf(await get(ada, ADMIN_API_PATHS.WORKSPACES, { q }))
    expect(await found('ACME')).toEqual(['ws_acme'])
    expect(await found('acme-mail')).toEqual(['ws_acme'])
    expect(await found('ws_bulk')).toEqual(['ws_bulk'])
    expect(await found('billing@omar.test')).toEqual(['ws_solo'])
    expect(await found('Inés')).toEqual(['ws_ines'])
    expect(await found('workspace')).toEqual(['ws_ines', 'ws_solo'])
    expect(await found("' OR 1=1 --")).toEqual([])
    expect(await found('%')).toEqual([])
  })

  test('narrows by plan and by when it was made, and counts what is left', async () => {
    const { ada } = await seeded()
    const by = async (query: Record<string, string>): Promise<string[]> =>
      idsOf(await get(ada, ADMIN_API_PATHS.WORKSPACES, query))
    expect(await by({ plan: 'free' })).toEqual(['ws_ines', 'ws_solo'])
    expect(await by({ plan: 'pro' })).toEqual(['ws_acme'])
    expect(await by({ plan: 'max' })).toEqual(['ws_bulk'])
    expect(await by({ plan: 'none' })).toEqual(['ws_unpaid'])
    expect(await by({ plan: 'enterprise' })).toEqual([])
    expect(await by({ range: 'today' })).toEqual([])
    expect(await by({ range: 'week' })).toEqual(['ws_unpaid', 'ws_ines'])
    expect(await by({ range: 'month', plan: 'free' })).toEqual(['ws_ines', 'ws_solo'])
    expect(await by({ range: 'year' })).toEqual(['ws_unpaid', 'ws_ines', 'ws_solo', 'ws_acme'])
    const counted = await get(ada, ADMIN_API_PATHS.WORKSPACES, { plan: 'free', limit: 1, offset: 1 })
    expect(counted.body).toMatchObject({ total: 2, limit: 1, offset: 1 })
    expect(idsOf(counted)).toEqual(['ws_solo'])
    const refused = await get(ada, ADMIN_API_PATHS.WORKSPACES, { plan: 'Pro Plan!' })
    expect([refused.status, fieldOf(refused)]).toEqual([400, 'plan'])
  })

  test('finds a renamed workspace by the name it has now, and not by the one it had', async () => {
    const { world, ada } = await seeded()
    row(
      world,
      'workspaces',
      'ws_renamed',
      'ws_renamed',
      NOW - 6 * DAY,
      { name: 'Northwind Post', slug: 'old-harbour', plan: { id: 'free', renewsAt: NOW + DAY }, usage: {} },
      'old harbour old-harbour',
    )
    const found = async (q: string): Promise<string[]> => idsOf(await get(ada, ADMIN_API_PATHS.WORKSPACES, { q }))
    expect(await found('northwind')).toEqual(['ws_renamed'])
    expect(await found('NORTHWIND POST')).toEqual(['ws_renamed'])
    expect(await found('old harbour')).toEqual([])
    expect(await found('old-harbour')).toEqual(['ws_renamed'])
  })

  test('finds a workspace name whatever its case, in any alphabet', async () => {
    const { world, ada } = await seeded()
    workspace(world, 'ws_omer', 'Ömer Şahin Studio', 'omer-studio', NOW - 6 * DAY, { id: 'free' })
    workspace(world, 'ws_caps', 'ÉCOLE DU NORD', 'ecole', NOW - 7 * DAY, { id: 'free' })
    const found = async (q: string): Promise<string[]> => idsOf(await get(ada, ADMIN_API_PATHS.WORKSPACES, { q }))
    expect(await found('ömer şahin')).toEqual(['ws_omer'])
    expect(await found('ÖMER')).toEqual(['ws_omer'])
    expect(await found('école')).toEqual(['ws_caps'])
    expect(await found('École du Nord')).toEqual(['ws_caps'])
  })

  test('a month that has ended counts nothing, though the workspace has not been back to start the next', async () => {
    const { world, ada } = await seeded()
    const spent = { transactional: 4200, marketing: 800, contacts: 1500, received: 9, requests: 70 }
    workspace(world, 'ws_idle', 'Idle Foundry', 'idle', NOW - 60 * DAY, { id: 'pro', renewsAt: NOW - 10 * DAY }, { usage: spent })
    workspace(world, 'ws_edge', 'Edge Foundry', 'edge', NOW - 61 * DAY, { id: 'pro', renewsAt: NOW }, { usage: spent })
    workspace(world, 'ws_live', 'Live Foundry', 'live', NOW - 62 * DAY, { id: 'pro', renewsAt: NOW + 1 }, { usage: spent })
    const listed = await get(ada, ADMIN_API_PATHS.WORKSPACES, { q: 'foundry' })
    expect(listed.body.data.map((entry: { id: string; sent: number }) => [entry.id, entry.sent])).toEqual([
      ['ws_idle', 0],
      ['ws_edge', 0],
      ['ws_live', 5000],
    ])
    const usedOf = async (id: string): Promise<Record<string, number>> =>
      Object.fromEntries(
        (await get(ada, WORKSPACE(id))).body.usage.map((entry: { id: string; used: number }) => [entry.id, entry.used]),
      )
    expect(await usedOf('ws_idle')).toMatchObject({ transactional: 0, marketing: 0, received: 0, requests: 0, contacts: 1500 })
    expect(await usedOf('ws_live')).toMatchObject({ transactional: 4200, marketing: 800, received: 9, requests: 70, contacts: 1500 })
  })

  test('lists the workspaces with no plan under unknown, as the overview counts them', async () => {
    const { world, ada } = await seeded()
    row(world, 'workspaces', 'ws_noplan', 'ws_noplan', NOW - 2 * HOUR, { name: 'No Plan', slug: 'no-plan' })
    row(world, 'workspaces', 'ws_numplan', 'ws_numplan', NOW - 3 * HOUR, { name: 'Number Plan', slug: 'number-plan', plan: { id: 9 } })
    row(world, 'workspaces', 'ws_emptyplan', 'ws_emptyplan', NOW - 4 * HOUR, { name: 'Empty Plan', slug: 'empty-plan', plan: { id: '' } })
    const listed = await get(ada, ADMIN_API_PATHS.WORKSPACES, { plan: 'unknown' })
    expect(idsOf(listed)).toEqual(['ws_noplan', 'ws_numplan', 'ws_emptyplan'])
    expect(listed.body.total).toBe(3)
    expect(listed.body.data.every((entry: { plan: { id: string } }) => entry.plan.id === 'unknown')).toBe(true)
    const overview = await get(ada, ADMIN_API_PATHS.OVERVIEW)
    expect(overview.body.plans.filter((entry: { id: string }) => entry.id === 'unknown')).toEqual([
      { id: 'unknown', count: 3 },
    ])
  })

  test('an owner row with the wrong shape is shown blank', async () => {
    const { world, ada } = await seeded()
    workspace(world, 'ws_oddowner', 'Odd Owner', 'odd-owner', NOW - 2 * HOUR, { id: 'free' })
    member(world, 'ws_oddowner', 'mem_oddowner', NOW - 2 * HOUR, { userId: 5, role: 'owner', name: 3, email: null })
    const listed = await get(ada, ADMIN_API_PATHS.WORKSPACES, { q: 'odd owner' })
    expect(listed.body.data[0].owner).toEqual({ userId: null, name: '', email: '' })
  })

  test('the database itself refuses a row that is not JSON, so a list never meets one', async () => {
    const { world } = await seeded()
    expect(() => row(world, 'workspaces', 'ws_torn', 'ws_torn', NOW + 1, '{"name": "Torn', 'torn')).toThrow(
      'malformed JSON',
    )
  })

  test('a row with the wrong shape is shown blank, and the list still answers', async () => {
    const { world, ada } = await seeded()
    row(world, 'workspaces', 'ws_odd', 'ws_odd', NOW + 2, JSON.stringify({ name: 7, plan: 'pro', usage: [1, 2] }), '')
    row(world, 'workspaces', 'ws_bare', 'ws_bare', NOW + 3, '[]', '')
    row(world, 'workspaces', 'ws_deep', 'ws_deep', NOW + 4, JSON.stringify({ name: 'Deep', plan: { id: 9, renewsAt: 'soon', held: 0 }, usage: { transactional: 'lots', marketing: -5 } }), '')
    const answer = await get(ada, ADMIN_API_PATHS.WORKSPACES)
    expect(answer.status).toBe(200)
    expect(answer.body.total).toBe(8)
    const byId = Object.fromEntries(answer.body.data.map((entry: { id: string }) => [entry.id, entry]))
    expect(byId.ws_odd).toMatchObject({ name: '', slug: '', plan: { id: 'unknown', name: 'unknown' }, sent: 0, owner: null })
    expect(byId.ws_bare).toMatchObject({ name: '', plan: { id: 'unknown' }, sent: 0 })
    expect(byId.ws_deep).toMatchObject({
      name: 'Deep',
      plan: { id: 'unknown', renewsAt: null, held: false },
      sent: 0,
    })
    const one = await get(ada, WORKSPACE('ws_bare'))
    expect(one.status).toBe(200)
    expect(one.body).toMatchObject({ id: 'ws_bare', name: '', memberList: [], domainList: [], sentEver: 0 })
    expect(one.body.usage.every((entry: { used: number; limit: number | null }) => entry.used === 0 && entry.limit === null)).toBe(true)
  })

  test('a row dated past what a date can hold is shown at the start of time, and the list still answers', async () => {
    const { world, ada } = await seeded()
    row(world, 'workspaces', 'ws_far', 'ws_far', 9_000_000_000_000_000, { name: 'Far', slug: 'far', plan: 'free' }, 'far')
    row(world, 'members', 'ws_far', 'mem_far', -9_000_000_000_000_000, { userId: 'usr_far', role: 'owner', status: 'active' })
    const answer = await get(ada, ADMIN_API_PATHS.WORKSPACES)
    expect(answer.status).toBe(200)
    expect(answer.body.data[0]).toMatchObject({ id: 'ws_far', name: 'Far', createdAt: '1970-01-01T00:00:00.000Z' })
    const one = await get(ada, WORKSPACE('ws_far'))
    expect(one.status).toBe(200)
    expect(one.body).toMatchObject({ id: 'ws_far', createdAt: '1970-01-01T00:00:00.000Z' })
    expect(one.body.memberList[0]).toMatchObject({ id: 'mem_far', joinedAt: '1970-01-01T00:00:00.000Z' })
  })

  test('a member row with the wrong shape does not break the page of its workspace', async () => {
    const { world, ada } = await seeded()
    row(world, 'members', 'ws_solo', 'mem_odd', NOW, JSON.stringify({ userId: 5, role: ['owner'], lastActiveAt: 'never', twoFactor: 'yes' }))
    const one = await get(ada, WORKSPACE('ws_solo'))
    expect(one.status).toBe(200)
    expect(one.body.memberList[1]).toEqual({
      id: 'mem_odd',
      userId: null,
      name: '',
      email: '',
      role: '',
      status: '',
      twoFactor: false,
      joinedAt: new Date(NOW).toISOString(),
      lastActiveAt: null,
    })
  })

  test('a full page of workspaces still finds every owner', async () => {
    const { world, ada } = await seeded()
    for (let index = 0; index < 100; index += 1) {
      const id = `ws_many_${String(index).padStart(3, '0')}`
      workspace(world, id, `Many ${index}`, `many-${index}`, NOW + 10 + index, { id: 'free' })
      member(world, id, `mem_many_${index}`, NOW, {
        userId: 'u_pat',
        name: 'Pat',
        email: 'pat@example.com',
        role: 'owner',
        lastActiveAt: null,
      })
    }
    const answer = await get(ada, ADMIN_API_PATHS.WORKSPACES, { limit: ADMIN_PAGE_SIZE_MAX })
    expect(answer.status).toBe(200)
    expect(answer.body.data).toHaveLength(100)
    expect(answer.body.total).toBe(105)
    expect(answer.body.data.every((entry: { owner: { userId: string } | null }) => entry.owner?.userId === 'u_pat')).toBe(true)
  })
})

describe('one workspace', () => {
  test('shows the plan, what is used of it, the team, the domains and the last thirty days', async () => {
    const { ada } = await seeded()
    const answer = await get(ada, WORKSPACE('ws_acme'))
    expect(answer.status).toBe(200)
    const body = answer.body
    expect(body).toMatchObject({
      id: 'ws_acme',
      name: 'Acme Mail',
      slug: 'acme-mail',
      owner: { userId: 'u_lin', name: 'Lin Park', email: 'lin@example.com' },
      members: 2,
      domains: 2,
      sent: 5000,
      billingEmail: 'billing@acme-mail.test',
      replyTo: '',
      requireTwoFactor: true,
      sentEver: 870,
    })
    expect(body.usage).toEqual([
      { id: 'transactional', used: 4200, limit: 100_000 },
      { id: 'marketing', used: 800, limit: 100_000 },
      { id: 'received', used: 10, limit: 100_000 },
      { id: 'contacts', used: 1500, limit: 200_000 },
      { id: 'domains', used: 2, limit: null },
      { id: 'members', used: 2, limit: null },
      { id: 'requests', used: 99, limit: 1_000_000 },
    ])
    expect(body.memberList).toEqual([
      {
        id: 'mem_lin',
        userId: 'u_lin',
        name: 'Lin Park',
        email: 'lin@example.com',
        role: 'owner',
        status: 'active',
        twoFactor: true,
        joinedAt: new Date(NOW - 39 * DAY).toISOString(),
        lastActiveAt: new Date(NOW - 2 * HOUR).toISOString(),
      },
      {
        id: 'mem_omar_acme',
        userId: 'u_omar',
        name: 'Omar Haddad',
        email: 'omar@example.com',
        role: 'admin',
        status: 'active',
        twoFactor: false,
        joinedAt: new Date(NOW - 9 * DAY).toISOString(),
        lastActiveAt: new Date(NOW - 5 * DAY).toISOString(),
      },
      {
        id: 'mem_zoe',
        userId: null,
        name: 'zoe',
        email: 'zoe@example.com',
        role: 'member',
        status: 'invited',
        twoFactor: false,
        joinedAt: new Date(NOW - DAY).toISOString(),
        lastActiveAt: null,
      },
    ])
    expect(body.domainList).toEqual([
      { id: 'dom_2', name: 'mail.acme.test', status: 'pending', region: 'us-east-1', createdAt: new Date(NOW - DAY).toISOString() },
      { id: 'dom_1', name: 'acme.test', status: 'verified', region: 'eu-west-1', createdAt: new Date(NOW - 38 * DAY).toISOString() },
    ])
    expect(body.counts).toEqual([
      { id: 'api_keys', count: 2 },
      { id: 'webhooks', count: 1 },
      { id: 'templates', count: 1 },
      { id: 'audiences', count: 0 },
      { id: 'broadcasts', count: 0 },
      { id: 'automations', count: 0 },
    ])
    expect(body.sending.days).toHaveLength(30)
    expect(body.sending.days[0].day).toBe(dayOf(NOW - 29 * DAY))
    expect(body.sending.days[29]).toEqual({
      day: TODAY,
      sent: 120,
      delivered: 116,
      opened: 40,
      clicked: 5,
      bounced: 3,
      complained: 1,
    })
    expect(body.sending.days[27]).toMatchObject({ day: dayOf(NOW - 2 * DAY), sent: 50, bounced: 1 })
    expect(body.sending.days[28]).toMatchObject({ sent: 0, delivered: 0 })
    expect(body.sending.totals).toEqual({ sent: 170, delivered: 165, opened: 40, clicked: 5, bounced: 4, complained: 1 })
  })

  test('a plan that is not sold keeps the limits the row holds, and one with no limit says so', async () => {
    const { ada } = await seeded()
    const unpaid = await get(ada, WORKSPACE('ws_unpaid'))
    expect(unpaid.body.usage.find((entry: { id: string }) => entry.id === 'transactional')).toEqual({
      id: 'transactional',
      used: 0,
      limit: 7,
    })
    expect(unpaid.body.usage.find((entry: { id: string }) => entry.id === 'members')).toEqual({
      id: 'members',
      used: 0,
      limit: 9,
    })
    expect(unpaid.body.usage.find((entry: { id: string }) => entry.id === 'contacts')).toEqual({
      id: 'contacts',
      used: 0,
      limit: null,
    })
    const max = await get(ada, WORKSPACE('ws_bulk'))
    expect(max.body.usage.find((entry: { id: string }) => entry.id === 'members')).toEqual({
      id: 'members',
      used: 1,
      limit: null,
    })
    expect(max.body.sentEver).toBe(14_000)
  })

  test('says so when no workspace has the id', async () => {
    const { ada } = await seeded()
    for (const id of ['ws_nothing', 'u_lin', "ws_acme' --", 'x'.repeat(200)]) {
      const answer = await get(ada, WORKSPACE(id))
      expect([id, answer.status, codeOf(answer)]).toEqual([id, 404, CODES.ADMIN_MISSING])
    }
  })

  test('a member row of another workspace is never shown', async () => {
    const { ada } = await seeded()
    const solo = await get(ada, WORKSPACE('ws_solo'))
    expect(solo.body.memberList.map((entry: { id: string }) => entry.id)).toEqual(['mem_omar_solo'])
    expect(solo.body.domainList).toEqual([])
    expect(solo.body.counts.every((entry: { count: number }) => entry.count === 0)).toBe(true)
  })
})

describe('the list of visits', () => {
  test('lists the visits of the last thirty days, newest first, with who came', async () => {
    const { ada } = await seeded()
    const answer = await get(ada, ADMIN_API_PATHS.VISITS)
    expect(answer.body).toMatchObject({ total: 5, limit: ADMIN_PAGE_SIZE, offset: 0 })
    expect(answer.body.data.map((entry: { userId: string }) => entry.userId)).toEqual([
      'u_pat',
      'u_lin',
      'u_gone',
      'u_omar',
      'u_lin',
    ])
    expect(answer.body.data[0]).toEqual({
      id: `vis_${NOW - HOUR}_u_pat`,
      at: new Date(NOW - HOUR).toISOString(),
      surface: 'dashboard',
      path: '/dashboard',
      userId: 'u_pat',
      name: 'Pat',
      email: 'pat@example.com',
      known: false,
      ip: '198.51.100.30',
      countryCode: null,
      city: null,
      browser: 'chrome',
      system: 'linux',
      device: 'desktop',
      referrerHost: null,
      bot: null,
      botReason: null,
    })
    expect(answer.body.data[2]).toMatchObject({ userId: 'u_gone', name: null, email: null, countryCode: 'FR' })
  })

  test('narrows by time, country, browser, system and device', async () => {
    const { ada } = await seeded()
    const by = async (query: Record<string, string>): Promise<string[]> =>
      (await get(ada, ADMIN_API_PATHS.VISITS, query)).body.data.map(
        (entry: { userId: string; countryCode: string | null }) => `${entry.userId}:${entry.countryCode}`,
      )
    expect(await by({ range: 'week' })).toHaveLength(5)
    expect(await by({ range: 'year' })).toHaveLength(7)
    expect(await by({ country: 'DE' })).toEqual(['u_lin:DE', 'u_lin:DE'])
    expect(await by({ country: 'unknown' })).toEqual(['u_pat:null'])
    expect(await by({ browser: 'chrome' })).toEqual(['u_pat:null', 'u_lin:DE'])
    expect(await by({ system: 'windows' })).toEqual(['u_gone:FR', 'u_omar:US'])
    expect(await by({ device: 'mobile' })).toEqual(['u_lin:DE'])
    expect(await by({ country: 'DE', device: 'mobile', browser: 'safari', system: 'ios' })).toEqual(['u_lin:DE'])
    expect(await by({ country: 'DE', browser: 'firefox' })).toEqual([])
    expect(await by({ range: 'custom', from: dayOf(NOW - 45 * DAY), to: dayOf(NOW - 30 * DAY) })).toEqual([
      'u_lin:NL',
      'u_omar:US',
    ])
    const counted = await get(ada, ADMIN_API_PATHS.VISITS, { range: 'year', limit: 2, offset: 5 })
    expect(counted.body).toMatchObject({ total: 7, limit: 2, offset: 5 })
    expect(counted.body.data).toHaveLength(2)
  })

  test('refuses a filter that is not one, and names it', async () => {
    const { ada } = await seeded()
    const refused = async (query: Record<string, string>): Promise<unknown[]> => {
      const answer = await get(ada, ADMIN_API_PATHS.VISITS, query)
      return [answer.status, codeOf(answer), fieldOf(answer)]
    }
    expect(await refused({ country: 'de' })).toEqual([400, CODES.ADMIN_BAD_REQUEST, 'country'])
    expect(await refused({ country: 'Germany' })).toEqual([400, CODES.ADMIN_BAD_REQUEST, 'country'])
    expect(await refused({ browser: 'Chrome 131' })).toEqual([400, CODES.ADMIN_BAD_REQUEST, 'browser'])
    expect(await refused({ system: "x' OR 1=1" })).toEqual([400, CODES.ADMIN_BAD_REQUEST, 'system'])
    expect(await refused({ device: '$.userId' })).toEqual([400, CODES.ADMIN_BAD_REQUEST, 'device'])
  })

  test('refuses a time that is not one, and names what is wrong', async () => {
    const { ada } = await seeded()
    const refused = async (query: Record<string, string>): Promise<unknown[]> => {
      const answer = await get(ada, ADMIN_API_PATHS.VISITS_SUMMARY, query)
      return [answer.status, codeOf(answer), fieldOf(answer)]
    }
    expect(await refused({ range: 'forever' })).toEqual([400, CODES.ADMIN_BAD_REQUEST, 'range'])
    expect(await refused({ range: 'custom' })).toEqual([400, CODES.ADMIN_BAD_REQUEST, 'from'])
    expect(await refused({ range: 'custom', from: TODAY })).toEqual([400, CODES.ADMIN_BAD_REQUEST, 'to'])
    expect(await refused({ range: 'custom', from: '2026-02-30', to: TODAY })).toEqual([400, CODES.ADMIN_BAD_REQUEST, 'from'])
    expect(await refused({ range: 'custom', from: '2026-13-01', to: TODAY })).toEqual([400, CODES.ADMIN_BAD_REQUEST, 'from'])
    expect(await refused({ range: 'custom', from: '11.12.2026', to: TODAY })).toEqual([400, CODES.ADMIN_BAD_REQUEST, 'from'])
    expect(await refused({ range: 'custom', from: TODAY, to: dayOf(NOW - DAY) })).toEqual([400, CODES.ADMIN_BAD_REQUEST, 'to'])
    expect(await refused({ range: 'custom', from: dayOf(NOW + 2 * DAY), to: dayOf(NOW + 3 * DAY) })).toEqual([
      400,
      CODES.ADMIN_BAD_REQUEST,
      'from',
    ])
    expect(await refused({ range: 'custom', from: dayOf(NOW - 4000 * DAY), to: TODAY })).toEqual([
      400,
      CODES.ADMIN_BAD_REQUEST,
      'to',
    ])
    const widest = await get(ada, ADMIN_API_PATHS.VISITS_SUMMARY, {
      range: 'custom',
      from: dayOf(NOW - 3659 * DAY),
      to: TODAY,
    })
    expect([widest.status, widest.body.days.length]).toEqual([200, 3660])
  })

  test('figures take today and all time too, all time from the first day of the database', async () => {
    const { ada } = await seeded()
    const today = await get(ada, ADMIN_API_PATHS.VISITS_SUMMARY, { range: 'today' })
    expect([today.status, today.body.days.length, today.body.from]).toEqual([200, 1, `${TODAY}T00:00:00.000Z`])
    const ever = await get(ada, ADMIN_API_PATHS.OVERVIEW, { range: 'all' })
    expect(ever.status).toBe(200)
    const visits = await get(ada, ADMIN_API_PATHS.VISITS_SUMMARY, { range: 'all' })
    expect([visits.body.from, visits.body.days.at(-1)?.day]).toEqual(['2026-12-05T00:00:00.000Z', TODAY])
  })
})

describe('who came, and how', () => {
  const others = (world: World): void => {
    visit(world, null, NOW - HOUR / 2, { ip: '198.51.100.10', path: '/', surface: 'site', city: 'Berlin' })
    visit(world, null, NOW - HOUR / 3, { ip: '198.51.100.99', path: '/blog/launch', surface: 'blog', referrerHost: 'news.ycombinator.com' })
    visit(world, null, NOW - HOUR / 4, { ip: '198.51.100.77', path: '/docs', surface: 'docs', bot: 'google', botReason: 'agent' })
  }

  test('lists people by default and bots apart, and knows a network an account was seen on', async () => {
    const { world, ada } = await seeded()
    others(world)
    const people = await get(ada, ADMIN_API_PATHS.VISITS)
    expect(people.body.total).toBe(7)
    const anonymous = await get(ada, ADMIN_API_PATHS.VISITS, { signed: 'no' })
    expect(anonymous.body.data.map((entry: { path: string; known: boolean }) => [entry.path, entry.known])).toEqual([
      ['/blog/launch', false],
      ['/', true],
    ])
    expect((await get(ada, ADMIN_API_PATHS.VISITS, { signed: 'yes' })).body.total).toBe(5)
    const bots = await get(ada, ADMIN_API_PATHS.VISITS, { kind: 'bots' })
    expect(bots.body.data).toHaveLength(1)
    expect(bots.body.data[0]).toMatchObject({ path: '/docs', userId: null, bot: 'google', botReason: 'agent', known: false })
    expect((await get(ada, ADMIN_API_PATHS.VISITS, { kind: 'all' })).body.total).toBe(8)
  })

  test('finds a visit by its page, its network, its city, its source or the person', async () => {
    const { world, ada } = await seeded()
    others(world)
    const found = async (q: string): Promise<string[]> =>
      (await get(ada, ADMIN_API_PATHS.VISITS, { q, kind: 'all' })).body.data.map((entry: { id: string }) => entry.id)
    expect(await found('pricing')).toEqual([`vis_${NOW - 2 * DAY}_u_lin`])
    expect(await found('198.51.100.20')).toEqual([`vis_${NOW - DAY}_u_omar`])
    expect(await found('austin')).toEqual([`vis_${NOW - DAY}_u_omar`])
    expect(await found('AUSTIN')).toEqual([`vis_${NOW - DAY}_u_omar`])
    expect(await found('google.com')).toEqual([`vis_${NOW - 2 * DAY}_u_lin`])
    expect(await found('ycombinator')).toEqual([`vis_${NOW - HOUR / 3}_anyone`])
    expect(await found('omar@example')).toEqual([`vis_${NOW - DAY}_u_omar`])
    expect(await found('lin park')).toEqual([`vis_${NOW - 2 * HOUR}_u_lin`, `vis_${NOW - 2 * DAY}_u_lin`])
    expect(await found('nothing like it')).toEqual([])
  })

  test('narrows to one network and one part of the product, and refuses what is neither', async () => {
    const { world, ada } = await seeded()
    others(world)
    const paths = async (query: Record<string, string>): Promise<string[]> =>
      (await get(ada, ADMIN_API_PATHS.VISITS, query)).body.data.map((entry: { path: string }) => entry.path)
    expect(await paths({ network: '198.51.100.10' })).toEqual(['/', '/dashboard/emails', '/pricing'])
    expect(await paths({ surface: 'docs' })).toEqual(['/docs'])
    expect(await paths({ surface: 'docs', kind: 'all' })).toEqual(['/docs', '/docs'])
    expect(await paths({ surface: 'sign-in' })).toEqual([])
    expect(await paths({ surface: 'blog', signed: 'no' })).toEqual(['/blog/launch'])
    const refused = async (query: Record<string, string>): Promise<unknown[]> => {
      const answer = await get(ada, ADMIN_API_PATHS.VISITS, query)
      return [answer.status, fieldOf(answer)]
    }
    expect(await refused({ network: 'home' })).toEqual([400, 'network'])
    expect(await refused({ network: `1.2.3.4${'0'.repeat(70)}` })).toEqual([400, 'network'])
    expect(await refused({ surface: 'checkout' })).toEqual([400, 'surface'])
    expect(await refused({ kind: 'robots' })).toEqual([400, 'kind'])
    expect(await refused({ signed: 'maybe' })).toEqual([400, 'signed'])
    expect(await refused({ q: 'x'.repeat(200) })).toEqual([400, 'q'])
  })

  test('one visit holds all that was kept, with its network and the accounts seen on it', async () => {
    const { world, ada } = await seeded()
    row(world, 'visits', '_', 'vis_full', NOW - HOUR / 2, {
      userId: null,
      surface: 'site',
      path: '/pricing',
      entry: true,
      referrer: 'https://www.google.com/search',
      referrerHost: 'google.com',
      previousPath: null,
      utmSource: 'newsletter',
      utmMedium: 'email',
      utmCampaign: 'launch',
      utmTerm: null,
      utmContent: 'hero',
      ip: '198.51.100.10',
      countryCode: 'DE',
      countryName: 'Germany',
      regionCode: 'BE',
      regionName: 'Berlin',
      city: 'Berlin',
      postalCode: '10115',
      latitude: 52.52,
      longitude: 13.405,
      timezone: 'Europe/Berlin',
      continentCode: 'EU',
      asnNumber: 3320,
      asnName: 'Deutsche Telekom AG',
      isEu: true,
      placeSource: 'ip2geo',
      userAgent: 'Mozilla/5.0 TEST',
      browser: 'chrome',
      system: 'macos',
      device: 'desktop',
      browserName: 'Chrome',
      browserVersion: '131.0.0.0',
      engineName: 'Blink',
      engineVersion: '131.0.0.0',
      osName: 'Mac OS',
      osVersion: '10.15.7',
      deviceVendor: 'Apple',
      deviceModel: 'Macintosh',
      cpuArch: null,
      language: 'de-DE',
      browserTimezone: 'Europe/Berlin',
      screenWidth: 1512,
      screenHeight: 982,
      viewportWidth: 1280,
      viewportHeight: 800,
      pixelRatio: 2,
      isBot: false,
      botReason: null,
      bot: null,
      query: 'plan=pro&token=%5Bhidden%5D',
      title: 'Pricing',
      host: 'opensend.sh',
      languages: ['de-DE', 'en'],
      prefersDark: true,
      cores: 8,
      hintBrands: ['Chromium 131'],
      colo: 'FRA',
      tcpRoundTrip: 12,
    })
    const answer = await get(ada, VISIT('vis_full'))
    expect(answer.status).toBe(200)
    expect(answer.body).toEqual({
      id: 'vis_full',
      at: new Date(NOW - HOUR / 2).toISOString(),
      surface: 'site',
      path: '/pricing',
      userId: null,
      name: null,
      email: null,
      known: true,
      ip: '198.51.100.10',
      countryCode: 'DE',
      city: 'Berlin',
      browser: 'chrome',
      system: 'macos',
      device: 'desktop',
      referrerHost: 'google.com',
      bot: null,
      botReason: null,
      entry: true,
      referrer: 'https://www.google.com/search',
      previousPath: null,
      utmSource: 'newsletter',
      utmMedium: 'email',
      utmCampaign: 'launch',
      utmTerm: null,
      utmContent: 'hero',
      countryName: 'Germany',
      regionCode: 'BE',
      regionName: 'Berlin',
      postalCode: '10115',
      latitude: 52.52,
      longitude: 13.405,
      timezone: 'Europe/Berlin',
      continentCode: 'EU',
      asnNumber: 3320,
      asnName: 'Deutsche Telekom AG',
      isEu: true,
      placeSource: 'ip2geo',
      userAgent: 'Mozilla/5.0 TEST',
      browserName: 'Chrome',
      browserVersion: '131.0.0.0',
      engineName: 'Blink',
      engineVersion: '131.0.0.0',
      osName: 'Mac OS',
      osVersion: '10.15.7',
      deviceVendor: 'Apple',
      deviceModel: 'Macintosh',
      cpuArch: null,
      language: 'de-DE',
      browserTimezone: 'Europe/Berlin',
      screenWidth: 1512,
      screenHeight: 982,
      viewportWidth: 1280,
      viewportHeight: 800,
      pixelRatio: 2,
      query: 'plan=pro&token=%5Bhidden%5D',
      title: 'Pricing',
      host: 'opensend.sh',
      viewId: null,
      tabId: null,
      languages: ['de-DE', 'en'],
      timezoneOffset: null,
      colorDepth: null,
      orientation: null,
      touchPoints: null,
      cores: 8,
      memory: null,
      prefersDark: true,
      reducedMotion: null,
      standalone: null,
      cookies: null,
      doNotTrack: null,
      privacyControl: null,
      online: null,
      connection: null,
      downlink: null,
      roundTrip: null,
      saveData: null,
      navigation: null,
      protocol: null,
      firstByteMs: null,
      readyMs: null,
      loadMs: null,
      historyLength: null,
      hintBrands: ['Chromium 131'],
      hintMobile: null,
      hintPlatform: null,
      hintPlatformVersion: null,
      hintModel: null,
      hintArchitecture: null,
      hintBitness: null,
      colo: 'FRA',
      httpProtocol: null,
      tlsVersion: null,
      tcpRoundTrip: 12,
      acceptLanguage: null,
      network: {
        visits: 3,
        firstAt: new Date(NOW - 2 * DAY).toISOString(),
        lastAt: new Date(NOW - HOUR / 2).toISOString(),
        accounts: [
          {
            userId: 'u_lin',
            name: 'Lin Park',
            email: 'lin@example.com',
            visits: 2,
            lastAt: new Date(NOW - 2 * HOUR).toISOString(),
          },
        ],
      },
    })
    const signed = await get(ada, VISIT(`vis_${NOW - 2 * HOUR}_u_lin`))
    expect(signed.body).toMatchObject({ userId: 'u_lin', name: 'Lin Park', known: false, path: '/dashboard/emails' })
    const gone = await get(ada, VISIT(`vis_${NOW - 3 * HOUR}_u_gone`))
    expect(gone.body).toMatchObject({ userId: 'u_gone', name: null, email: null })
    expect(gone.body.network.accounts).toEqual([
      { userId: 'u_gone', name: null, email: null, visits: 1, lastAt: new Date(NOW - 3 * HOUR).toISOString() },
    ])
  })

  test('a visit nobody has is missing, and so is one with an id too long to be one', async () => {
    const { ada } = await seeded()
    for (const id of ['vis_nothing', 'x'.repeat(200)]) {
      const answer = await get(ada, VISIT(id))
      expect([answer.status, codeOf(answer)]).toEqual([404, CODES.ADMIN_MISSING])
    }
  })

  test('the figures count people and bots apart, and rank pages, sources, parts and cities', async () => {
    const { world, ada } = await seeded()
    visit(world, null, NOW - HOUR / 2, { ip: '198.51.100.10', path: '/', surface: 'site', city: 'Berlin' })
    visit(world, null, NOW - HOUR / 4, { ip: '198.51.100.77', path: '/docs', surface: 'docs', bot: 'google', botReason: 'agent' })
    const body = (await get(ada, ADMIN_API_PATHS.VISITS_SUMMARY)).body
    expect(body).toMatchObject({ visits: 6, visitors: 4, people: 4, signedIn: 5, bots: 1 })
    expect(body.pages).toEqual([
      { id: '/dashboard', count: 2 },
      { id: '/', count: 1 },
      { id: '/dashboard/emails', count: 1 },
      { id: '/docs', count: 1 },
      { id: '/pricing', count: 1 },
    ])
    expect(body.sources).toEqual([
      { id: 'direct', count: 5 },
      { id: 'google.com', count: 1 },
    ])
    expect(body.surfaces).toEqual([
      { id: 'dashboard', count: 3 },
      { id: 'site', count: 2 },
      { id: 'docs', count: 1 },
    ])
    expect(body.cities).toEqual([
      { id: 'Berlin, DE', count: 3 },
      { id: 'Austin, US', count: 1 },
      { id: 'Paris, FR', count: 1 },
      { id: 'unknown', count: 1 },
    ])
  })
})

describe('a visit with the wrong shape', () => {
  test('is listed with what is known, and counted once under unknown', async () => {
    const { world, ada } = await seeded()
    row(world, 'visits', '_', 'vis_odd', NOW - 30 * 60_000, {
      userId: 'u_lin',
      countryCode: 5,
      browser: ['chrome'],
      system: null,
      device: '',
      path: 7,
      isBot: 'yes',
      ip: { at: 'home' },
    })
    const listed = await get(ada, ADMIN_API_PATHS.VISITS, { range: 'week' })
    expect(listed.body.data.find((entry: { id: string }) => entry.id === 'vis_odd')).toMatchObject({
      userId: 'u_lin',
      email: 'lin@example.com',
      countryCode: null,
      surface: 'unknown',
      path: '',
      ip: null,
      browser: 'unknown',
      system: 'unknown',
      device: 'unknown',
      bot: null,
    })
    const one = await get(ada, VISIT('vis_odd'))
    expect(one.status).toBe(200)
    expect(one.body).toMatchObject({ id: 'vis_odd', ip: null, network: { visits: 0, accounts: [] }, userAgent: '', screenWidth: null })
    const nowhere = await get(ada, ADMIN_API_PATHS.VISITS, { range: 'week', country: 'unknown' })
    expect(idsOf(nowhere)).toHaveLength(2)
    expect(idsOf(nowhere)).toContain('vis_odd')
    for (const name of ['browser', 'system', 'device']) {
      expect(idsOf(await get(ada, ADMIN_API_PATHS.VISITS, { range: 'week', [name]: 'unknown' }))).toEqual(['vis_odd'])
    }
    const summary = (await get(ada, ADMIN_API_PATHS.VISITS_SUMMARY, { range: 'week' })).body
    const unknownIn = (rows: { id: string; count: number }[]) => rows.filter((entry) => entry.id === 'unknown')
    expect(unknownIn(summary.countries)).toEqual([{ id: 'unknown', count: 2 }])
    expect(unknownIn(summary.browsers)).toEqual([{ id: 'unknown', count: 1 }])
    expect(unknownIn(summary.systems)).toEqual([{ id: 'unknown', count: 1 }])
    expect(unknownIn(summary.devices)).toEqual([{ id: 'unknown', count: 1 }])
  })
})

describe('the figures about visits', () => {
  test('counts visits and people for the time asked and for the time before it', async () => {
    const { ada } = await seeded()
    const answer = await get(ada, ADMIN_API_PATHS.VISITS_SUMMARY)
    expect(answer.status).toBe(200)
    expect(answer.body).toMatchObject({
      from: new Date(Date.parse(`${dayOf(NOW - 29 * DAY)}T00:00:00.000Z`)).toISOString(),
      to: new Date(NOW).toISOString(),
      visits: 5,
      visitors: 4,
      people: 4,
      signedIn: 5,
      bots: 0,
      visitsBefore: 2,
      visitorsBefore: 2,
      peopleBefore: 2,
    })
    expect(answer.body.days).toHaveLength(30)
    expect(answer.body.days[29]).toEqual({ day: TODAY, visits: 3, visitors: 3, people: 3 })
    expect(answer.body.days[28]).toEqual({ day: dayOf(NOW - DAY), visits: 1, visitors: 1, people: 1 })
    expect(answer.body.days[27]).toEqual({ day: dayOf(NOW - 2 * DAY), visits: 1, visitors: 1, people: 1 })
    expect(answer.body.days[0]).toEqual({ day: dayOf(NOW - 29 * DAY), visits: 0, visitors: 0, people: 0 })
    expect(answer.body.days.reduce((sum: number, entry: { visits: number }) => sum + entry.visits, 0)).toBe(5)
  })

  test('ranks where visits came from and what they came with, and keeps the unknown apart', async () => {
    const { ada } = await seeded()
    const answer = await get(ada, ADMIN_API_PATHS.VISITS_SUMMARY)
    expect(answer.body.countries).toEqual([
      { id: 'DE', count: 2 },
      { id: 'FR', count: 1 },
      { id: 'US', count: 1 },
      { id: 'unknown', count: 1 },
    ])
    expect(answer.body.browsers).toEqual([
      { id: 'chrome', count: 2 },
      { id: 'edge', count: 1 },
      { id: 'firefox', count: 1 },
      { id: 'safari', count: 1 },
    ])
    expect(answer.body.systems).toEqual([
      { id: 'windows', count: 2 },
      { id: 'ios', count: 1 },
      { id: 'linux', count: 1 },
      { id: 'macos', count: 1 },
    ])
    expect(answer.body.devices).toEqual([
      { id: 'desktop', count: 4 },
      { id: 'mobile', count: 1 },
    ])
  })

  test('one person who came twice in a day is two visits and one person', async () => {
    const { world, ada } = await seeded()
    visit(world, 'u_lin', NOW - 5 * HOUR, { ip: '198.51.100.10' })
    visit(world, 'u_lin', NOW - 9 * HOUR, { ip: '198.51.100.10' })
    const answer = await get(ada, ADMIN_API_PATHS.VISITS_SUMMARY, { range: 'week' })
    expect(answer.body).toMatchObject({ visits: 7, visitors: 4, people: 4 })
    expect(answer.body.days).toHaveLength(7)
    expect(answer.body.days[6]).toEqual({ day: TODAY, visits: 5, visitors: 3, people: 3 })
  })

  test('with no visit at all every figure is zero and every day is there', async () => {
    const world = await worldAt()
    const ada = world.browser()
    await ada.signIn(ADMIN_WORLD.ADA)
    const answer = await get(ada, ADMIN_API_PATHS.VISITS_SUMMARY, { range: 'week' })
    expect(answer.body).toMatchObject({
      visits: 0,
      visitors: 0,
      people: 0,
      signedIn: 0,
      bots: 0,
      visitsBefore: 0,
      visitorsBefore: 0,
      peopleBefore: 0,
      pages: [],
      sources: [],
      surfaces: [],
      countries: [],
      cities: [],
      browsers: [],
      systems: [],
      devices: [],
    })
    expect(answer.body.days).toHaveLength(7)
    expect(answer.body.days.every((entry: { visits: number; people: number }) => entry.visits === 0 && entry.people === 0)).toBe(true)
    const list = await get(ada, ADMIN_API_PATHS.VISITS)
    expect(list.body).toEqual({ data: [], total: 0, limit: ADMIN_PAGE_SIZE, offset: 0 })
  })

  test('only the twelve largest shares are listed', async () => {
    const { world, ada } = await seeded()
    const codes = ['AT', 'BE', 'CH', 'DK', 'ES', 'FI', 'GB', 'IE', 'IT', 'JP', 'KR', 'MX', 'NO', 'PL']
    codes.forEach((country, index) => visit(world, `u_many_${index}`, NOW - 6 * HOUR - index, { country }))
    const answer = await get(ada, ADMIN_API_PATHS.VISITS_SUMMARY, { range: 'week' })
    expect(answer.body.countries).toHaveLength(12)
    expect(answer.body.countries[0]).toEqual({ id: 'DE', count: 2 })
  })
})

const SENDERS = [
  {
    workspaceId: 'ws_bulk',
    name: 'Bulk Senders',
    sent: 9000,
    delivered: 8000,
    opened: 0,
    clicked: 0,
    bounced: 900,
    complained: 100,
  },
  {
    workspaceId: 'ws_acme',
    name: 'Acme Mail',
    sent: 170,
    delivered: 165,
    opened: 40,
    clicked: 5,
    bounced: 4,
    complained: 1,
  },
  {
    workspaceId: 'ws_solo',
    name: "Omar's workspace",
    sent: 7,
    delivered: 7,
    opened: 0,
    clicked: 0,
    bounced: 0,
    complained: 0,
  },
]

const NOTHING = { sent: 0, delivered: 0, opened: 0, clicked: 0, bounced: 0, complained: 0 }

describe('the figures of what every workspace sent', () => {
  test('counts what was sent, what became of it, and the same for the time before', async () => {
    const { ada } = await seeded()
    const { status, body } = await get(ada, ADMIN_API_PATHS.EMAILS_SUMMARY)
    expect(status).toBe(200)
    expect(body.from).toBe(`${dayOf(NOW - 29 * DAY)}T00:00:00.000Z`)
    expect(body.to).toBe(new Date(NOW).toISOString())
    expect(body.totals).toEqual({
      sent: 9177,
      delivered: 8172,
      opened: 40,
      clicked: 5,
      bounced: 904,
      complained: 101,
    })
    expect(body.before).toEqual({ ...NOTHING, sent: 5700, delivered: 5690, bounced: 10 })
    expect(body.senders).toEqual(SENDERS)
  })

  test('gives one row for each day, and the rows add up to the figures', async () => {
    const { ada } = await seeded()
    const { body } = await get(ada, ADMIN_API_PATHS.EMAILS_SUMMARY, { range: 'week' })
    expect(body.days).toHaveLength(7)
    expect(body.days[6]).toEqual({
      day: TODAY,
      sent: 120,
      delivered: 116,
      opened: 40,
      clicked: 5,
      bounced: 3,
      complained: 1,
    })
    expect(body.days[0]).toEqual({ day: dayOf(NOW - 6 * DAY), ...NOTHING })
    const summed = (key: string): number =>
      body.days.reduce((sum: number, entry: Record<string, number>) => sum + (entry[key] ?? 0), 0)
    for (const [key, total] of Object.entries(body.totals)) expect(summed(key)).toBe(Number(total))
    expect(body.before).toEqual(NOTHING)
  })

  test('with nothing sent every figure is zero, and a time nobody can read is refused', async () => {
    const world = await worldAt()
    const ada = world.browser()
    await ada.signIn(ADMIN_WORLD.ADA)
    const { body } = await get(ada, ADMIN_API_PATHS.EMAILS_SUMMARY, { range: 'today' })
    expect(body).toMatchObject({ totals: NOTHING, before: NOTHING, senders: [] })
    expect(body.days).toEqual([{ day: TODAY, ...NOTHING }])
    expect((await get(ada, ADMIN_API_PATHS.EMAILS_SUMMARY, { range: 'fortnight' })).status).toBe(400)
  })
})

describe('the overview', () => {
  test('counts people, workspaces, mail and visits for the time asked and the time before', async () => {
    const { ada } = await seeded()
    const answer = await get(ada, ADMIN_API_PATHS.OVERVIEW)
    expect(answer.status).toBe(200)
    const body = answer.body
    expect(body.from).toBe(new Date(Date.parse(`${dayOf(NOW - 29 * DAY)}T00:00:00.000Z`)).toISOString())
    expect(body.to).toBe(new Date(NOW).toISOString())
    expect(body.people).toEqual({ total: 5, added: 4, addedBefore: 1 })
    expect(body.workspaces).toEqual({ total: 5, added: 3, addedBefore: 1 })
    expect(body.paid).toBe(2)
    expect(body.emails).toEqual({
      sent: 9177,
      delivered: 8172,
      opened: 40,
      clicked: 5,
      bounced: 904,
      complained: 101,
      sentBefore: 5700,
    })
    expect(body.visits).toEqual({ visits: 5, visitors: 4, people: 4, visitsBefore: 2 })
  })

  test('gives one row for each day, with what happened on it', async () => {
    const { ada } = await seeded()
    const { body } = await get(ada, ADMIN_API_PATHS.OVERVIEW)
    expect(body.days).toHaveLength(30)
    expect(body.days[29]).toEqual({ day: TODAY, people: 1, workspaces: 0, sent: 120, visits: 3 })
    expect(body.days[28]).toEqual({ day: dayOf(NOW - DAY), people: 1, workspaces: 0, sent: 9007, visits: 1 })
    expect(body.days[27]).toEqual({ day: dayOf(NOW - 2 * DAY), people: 0, workspaces: 1, sent: 50, visits: 1 })
    expect(body.days[26]).toEqual({ day: dayOf(NOW - 3 * DAY), people: 1, workspaces: 1, sent: 0, visits: 0 })
    expect(body.days[19]).toEqual({ day: dayOf(NOW - 10 * DAY), people: 1, workspaces: 1, sent: 0, visits: 0 })
    expect(body.days[0]).toEqual({ day: dayOf(NOW - 29 * DAY), people: 0, workspaces: 0, sent: 0, visits: 0 })
    const summed = (key: string): number =>
      body.days.reduce((sum: number, entry: Record<string, number>) => sum + (entry[key] ?? 0), 0)
    expect([summed('people'), summed('workspaces'), summed('sent'), summed('visits')]).toEqual([4, 3, 9177, 5])
  })

  test('says how many workspaces are on each plan, and who sends the most', async () => {
    const { ada } = await seeded()
    const { body } = await get(ada, ADMIN_API_PATHS.OVERVIEW)
    expect(body.plans).toEqual([
      { id: 'free', count: 2 },
      { id: 'max', count: 1 },
      { id: 'none', count: 1 },
      { id: 'pro', count: 1 },
    ])
    expect(body.senders).toEqual(SENDERS)
  })

  test('follows the time asked for', async () => {
    const { ada } = await seeded()
    const week = (await get(ada, ADMIN_API_PATHS.OVERVIEW, { range: 'week' })).body
    expect(week.days).toHaveLength(7)
    expect(week.people).toEqual({ total: 5, added: 3, addedBefore: 1 })
    expect(week.workspaces).toEqual({ total: 5, added: 2, addedBefore: 1 })
    expect(week.emails.sent).toBe(9177)
    expect(week.emails.sentBefore).toBe(0)
    const year = (await get(ada, ADMIN_API_PATHS.OVERVIEW, { range: 'year' })).body
    expect(year.days).toHaveLength(365)
    expect(year.people).toEqual({ total: 5, added: 5, addedBefore: 0 })
    expect(year.workspaces).toEqual({ total: 5, added: 4, addedBefore: 1 })
    expect(year.emails.sent).toBe(14_877)
    expect(year.visits).toEqual({ visits: 7, visitors: 6, people: 4, visitsBefore: 0 })
    const custom = (
      await get(ada, ADMIN_API_PATHS.OVERVIEW, { range: 'custom', from: dayOf(NOW - 40 * DAY), to: dayOf(NOW - 35 * DAY) })
    ).body
    expect(custom.days).toHaveLength(6)
    expect(custom.to).toBe(new Date(Date.parse(`${dayOf(NOW - 35 * DAY)}T23:59:59.999Z`)).toISOString())
    expect(custom.people.added).toBe(1)
    expect(custom.workspaces.added).toBe(1)
    expect(custom.emails.sent).toBe(5700)
    expect(custom.senders.map((entry: { workspaceId: string }) => entry.workspaceId)).toEqual(['ws_bulk', 'ws_acme'])
  })

  test('a sender whose workspace is gone is still counted, with no name', async () => {
    const { world, ada } = await seeded()
    metric(world, 'ws_closed', dayOf(NOW), 'closed.test', { sent: 50_000, delivered: 1, bounced: 49_999 })
    const { body } = await get(ada, ADMIN_API_PATHS.OVERVIEW, { range: 'week' })
    expect(body.senders[0]).toEqual({
      workspaceId: 'ws_closed',
      name: null,
      sent: 50_000,
      delivered: 1,
      opened: 0,
      clicked: 0,
      bounced: 49_999,
      complained: 0,
    })
    expect(body.emails.sent).toBe(59_177)
  })

  test('lists ten senders at most, and none that sent nothing', async () => {
    const { world, ada } = await seeded()
    for (let index = 0; index < 14; index += 1) {
      metric(world, `ws_extra_${index}`, dayOf(NOW), 'extra.test', { sent: index, delivered: index })
    }
    const { body } = await get(ada, ADMIN_API_PATHS.OVERVIEW, { range: 'week' })
    expect(body.senders).toHaveLength(10)
    expect(body.senders.every((entry: { sent: number }) => entry.sent > 0)).toBe(true)
    const amounts: number[] = body.senders.map((entry: { sent: number }) => entry.sent)
    expect(amounts).toEqual(amounts.toSorted((a, b) => b - a))
  })

  test('with nothing in the database every figure is zero', async () => {
    const world = await worldAt()
    const ada = world.browser()
    await ada.signIn(ADMIN_WORLD.ADA)
    const { status, body } = await get(ada, ADMIN_API_PATHS.OVERVIEW, { range: 'week' })
    expect(status).toBe(200)
    expect(body).toMatchObject({
      people: { total: 1, added: 1, addedBefore: 0 },
      workspaces: { total: 0, added: 0, addedBefore: 0 },
      paid: 0,
      emails: { sent: 0, delivered: 0, opened: 0, clicked: 0, bounced: 0, complained: 0, sentBefore: 0 },
      visits: { visits: 0, visitors: 0, people: 0, visitsBefore: 0 },
      plans: [],
      senders: [],
    })
    expect(body.days).toHaveLength(7)
  })
})

describe('the time an admin asks about', () => {
  test('a preset ends now and starts at the first moment of its first day', () => {
    const week = adminPresetWindow('week', NOW)
    expect(week.to).toBe(NOW)
    expect(new Date(week.from).toISOString()).toBe(`${dayOf(NOW - 6 * DAY)}T00:00:00.000Z`)
    expect(week.days).toHaveLength(7)
    expect(week.days[0]).toBe(dayOf(NOW - 6 * DAY))
    expect(week.days[6]).toBe(TODAY)
    expect(adminPresetWindow('month', NOW).days).toHaveLength(30)
    expect(adminPresetWindow('year', NOW).days).toHaveLength(365)
  })

  test('refuses days that come without saying the time is custom', async () => {
    const { ada } = await seeded()
    const paths = [
      ADMIN_API_PATHS.OVERVIEW,
      ADMIN_API_PATHS.VISITS,
      ADMIN_API_PATHS.VISITS_SUMMARY,
      ADMIN_API_PATHS.USERS,
      ADMIN_API_PATHS.WORKSPACES,
    ]
    for (const path of paths) {
      const bare = await get(ada, path, { from: '2026-01-01', to: '2026-01-31' })
      expect([path, bare.status, fieldOf(bare)]).toEqual([path, 400, 'range'])
      const mixed = await get(ada, path, { range: 'week', to: '2026-01-31' })
      expect([path, mixed.status, fieldOf(mixed)]).toEqual([path, 400, 'range'])
    }
    const everything = await get(ada, ADMIN_API_PATHS.USERS, { range: 'all', from: '2026-01-01' })
    expect([everything.status, fieldOf(everything)]).toEqual([400, 'range'])
  })

  test('the time before is the same days one time earlier, up to the same hour', () => {
    const week = adminPresetWindow('week', NOW)
    expect(new Date(week.from).toISOString()).toBe('2026-12-05T00:00:00.000Z')
    expect(week.to).toBe(NOW)
    expect(new Date(week.earlier.from).toISOString()).toBe('2026-11-28T00:00:00.000Z')
    expect(new Date(week.earlier.to).toISOString()).toBe('2026-12-04T12:00:00.000Z')
    const month = adminPresetWindow('month', NOW)
    expect(new Date(month.earlier.from).toISOString()).toBe('2026-10-13T00:00:00.000Z')
    expect(new Date(month.earlier.to).toISOString()).toBe('2026-11-11T12:00:00.000Z')
    const custom = adminCustomWindow('2026-11-01', '2026-11-10', NOW)
    expect(new Date(custom.from).toISOString()).toBe('2026-11-01T00:00:00.000Z')
    expect(new Date(custom.to).toISOString()).toBe('2026-11-10T23:59:59.999Z')
    expect(custom.days).toHaveLength(10)
    expect(new Date(custom.earlier.from).toISOString()).toBe('2026-10-22T00:00:00.000Z')
    expect(new Date(custom.earlier.to).toISOString()).toBe('2026-10-31T23:59:59.999Z')
    const today = adminCustomWindow(TODAY, TODAY, NOW)
    expect(new Date(today.earlier.from).toISOString()).toBe('2026-12-10T00:00:00.000Z')
    expect(new Date(today.earlier.to).toISOString()).toBe('2026-12-10T12:00:00.000Z')
  })

  test('a week is held against the week before it, day for day: the hours left of that day count nowhere', async () => {
    const { world, ada } = await seeded()
    person(world, 'u_first', 'first@example.com', 'First Day', Date.parse('2026-11-28T06:00:00.000Z'))
    person(world, 'u_same_hour', 'same@example.com', 'Same Hour', Date.parse('2026-12-04T12:00:00.000Z'))
    person(world, 'u_later', 'later@example.com', 'Later That Day', Date.parse('2026-12-04T18:00:00.000Z'))
    person(world, 'u_too_early', 'early@example.com', 'Too Early', Date.parse('2026-11-27T23:59:59.999Z'))
    visit(world, 'u_first', Date.parse('2026-11-28T00:00:00.000Z'), { country: 'DE' })
    visit(world, 'u_later', Date.parse('2026-12-04T12:00:00.001Z'), { country: 'DE' })
    metric(world, 'ws_acme', '2026-11-28', 'acme.test', { sent: 11 })
    metric(world, 'ws_acme', '2026-12-04', 'acme.test', { sent: 13 })
    metric(world, 'ws_acme', '2026-11-27', 'acme.test', { sent: 1000 })
    const week = (await get(ada, ADMIN_API_PATHS.OVERVIEW, { range: 'week' })).body
    expect(week.people.addedBefore).toBe(3)
    expect(week.emails.sentBefore).toBe(24)
    expect(week.visits.visitsBefore).toBe(1)
    const visits = (await get(ada, ADMIN_API_PATHS.VISITS_SUMMARY, { range: 'week' })).body
    expect([visits.visitsBefore, visits.peopleBefore]).toEqual([1, 1])
  })

  test('a browser whose day is already tomorrow gets today, and never a time that runs backwards', async () => {
    const tomorrow = dayOf(NOW + DAY)
    const ahead = adminCustomWindow(tomorrow, tomorrow, NOW)
    expect(ahead.days).toEqual([TODAY])
    expect(new Date(ahead.from).toISOString()).toBe(`${TODAY}T00:00:00.000Z`)
    expect(ahead.to).toBe(NOW)
    expect(ahead.earlier.to).toBeLessThan(ahead.from)
    expect(ahead.earlier.from).toBeLessThanOrEqual(ahead.earlier.to)
    const atMidnight = adminCustomWindow(tomorrow, tomorrow, Date.parse(`${TODAY}T00:00:00.000Z`))
    expect(atMidnight.to).toBeGreaterThanOrEqual(atMidnight.from)
    expect(atMidnight.days).toEqual([TODAY])
    const { ada } = await seeded()
    const answer = await get(ada, ADMIN_API_PATHS.VISITS_SUMMARY, { range: 'custom', from: tomorrow, to: tomorrow })
    expect([answer.status, answer.body.days.length, answer.body.visits]).toEqual([200, 1, 3])
  })

  test('a time that ends today ends now, and the first moment of a day still has its day', () => {
    const custom = adminCustomWindow('2026-12-10', TODAY, NOW)
    expect(custom.to).toBe(NOW)
    expect(custom.days).toEqual(['2026-12-10', TODAY])
    const midnight = Date.parse(`${TODAY}T00:00:00.000Z`)
    expect(adminPresetWindow('week', midnight).days[6]).toBe(TODAY)
    expect(adminPresetWindow('week', midnight - 1).days[6]).toBe('2026-12-10')
  })
})

describe('how the admin reads are planned', () => {
  const planOf = (sql: string, values: (string | number)[]): string => {
    const db = sqliteD1()
    const steps = db.raw.query(`EXPLAIN QUERY PLAN ${sql}`).all(...values) as { detail: string }[]
    return steps.map((step) => step.detail).join(' | ')
  }

  test('the list of workspaces walks the index by age and sorts nothing', () => {
    const plan = planOf(
      `${ADMIN_SQL.WORKSPACES}${ADMIN_SQL.WHERE}${ADMIN_SQL.WORKSPACE_SCOPE}${ADMIN_SQL.WORKSPACES_ORDER}`,
      [25, 0],
    )
    expect(plan).toContain('dashboard_rows_span')
    expect(plan).not.toContain('TEMP B-TREE')
    expect(plan).not.toContain('SCAN')
    expect(plan).toContain('SEARCH m USING INDEX dashboard_rows_recent (collection=? AND workspace_id=?)')
    expect(plan).toContain('SEARCH d USING COVERING INDEX dashboard_rows_recent (collection=? AND workspace_id=?)')
  })

  test('the mail of a time is read by age, not by walking every day ever counted', () => {
    const plan = planOf(ADMIN_SQL.SENDING_DAYS, [0, 1])
    expect(plan).toContain('dashboard_rows_span')
    expect(planOf(ADMIN_SQL.SENDING_TOTAL, [0, 1])).toContain('dashboard_rows_span')
    expect(planOf(ADMIN_SQL.SENDERS, [0, 1, 10])).toContain('dashboard_rows_span')
  })

  test('the list of visits walks the index by time and sorts nothing', () => {
    const where = `${ADMIN_SQL.WHERE}${ADMIN_SQL.VISIT_SCOPE}${ADMIN_SQL.AND}${ADMIN_SQL.VISIT_SINCE}${ADMIN_SQL.AND}${ADMIN_SQL.VISIT_UNTIL}`
    const plan = planOf(`${ADMIN_SQL.VISITS}${where}${ADMIN_SQL.VISITS_ORDER}`, ['_', 0, 1, 25, 0])
    expect(plan).toContain('dashboard_rows_recent')
    expect(plan).not.toContain('TEMP B-TREE')
    expect(planOf(ADMIN_SQL.VISIT_TOTALS, ['_', 0, 1])).toContain('dashboard_rows_recent')
  })

  test('a network and the accounts seen on it are found through the index on the network', () => {
    const byNetwork = 'dashboard_rows_visit_network'
    expect(planOf(`${ADMIN_SQL.VISIT_KNOWN}?, ?${ADMIN_SQL.CLOSE}`, ['1.2.3.4', '5.6.7.8'])).toContain(byNetwork)
    expect(planOf(ADMIN_SQL.VISIT_NETWORK_TOTALS, ['1.2.3.4'])).toContain(byNetwork)
    expect(planOf(ADMIN_SQL.VISIT_ACCOUNTS, ['1.2.3.4', 20])).toContain(byNetwork)
    const one = planOf(ADMIN_SQL.VISIT_ONE, ['_', 'vis_1'])
    expect(one).not.toContain('SCAN v')
  })

  test('the visits and the workspaces of one person are found through the index on the person', () => {
    const visits = planOf(
      `${ADMIN_SQL.VISITS}${ADMIN_SQL.WHERE}${ADMIN_SQL.VISIT_USER}${ADMIN_SQL.VISITS_ORDER}`,
      ['u_1', 25, 0],
    )
    const byPerson = 'dashboard_rows_user (collection=? AND <expr>=?)'
    expect(visits).toContain(byPerson)
    expect(planOf(ADMIN_SQL.USER_MEMBERSHIPS, ['u_1', 100])).toContain(byPerson)
    expect(planOf(ADMIN_SQL.USER_VISIT_COUNT, ['u_1'])).toContain(byPerson)
  })

  test('the list of people walks the index by age and looks each count up by its index', () => {
    const plan = planOf(`${ADMIN_SQL.USERS}${ADMIN_SQL.USERS_ORDER}`, [25, 0])
    expect(plan).toContain('SCAN u USING INDEX auth_users_created')
    expect(plan).not.toContain('TEMP B-TREE')
    expect(plan.split('SEARCH m USING INDEX dashboard_rows_user (collection=? AND <expr>=?)')).toHaveLength(3)
    expect(plan).toContain('SEARCH a USING INDEX auth_accounts_user (user_id=?)')
    expect(planOf(ADMIN_SQL.PEOPLE_ADDED, [0, 1])).toContain('auth_users_created')
  })

  test('one workspace and what it holds are found by key', () => {
    const one = planOf(`${ADMIN_SQL.WORKSPACES}${ADMIN_SQL.WHERE}${ADMIN_SQL.WORKSPACE_ID}`, ['ws_1', 'ws_1'])
    expect(one).toContain('dashboard_rows_key')
    expect(one).not.toContain('SCAN')
    for (const sql of [ADMIN_SQL.WORKSPACE_MEMBERS, ADMIN_SQL.WORKSPACE_DOMAINS]) {
      const plan = planOf(sql, ['ws_1', 200])
      expect(plan).toMatch(/dashboard_rows_(recent|key)/)
      expect(plan).not.toContain('SCAN')
    }
    expect(planOf(ADMIN_SQL.WORKSPACE_COUNTS, ['ws_1'])).toMatch(
      /dashboard_rows_(recent|key) \(collection=\? AND workspace_id=\?\)/,
    )
    expect(planOf(ADMIN_SQL.WORKSPACE_SENDING, ['ws_1', 0, 1])).toContain('dashboard_rows_recent')
  })
})
