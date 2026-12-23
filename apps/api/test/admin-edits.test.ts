import { afterEach, beforeEach, describe, expect, mock, setSystemTime, spyOn, test } from 'bun:test'
import { ADMIN_API_PATHS } from '#api/constants/admin-api-paths'
import { ADMIN_ACCESS, ADMIN_ERROR_CODES } from '#api/constants/admin-contract'
import { ADMIN_ID_MAX, ADMIN_SQL } from '#api/constants/admin-data'
import { ADMIN_WORLD } from '#api/constants/admin-world'
import { fillPath } from '#api/constants/paths'
import { forgetAdminAccessKeys } from '#api/lib/admin/access-keys'
import { accessTeam, adminWorld } from '#api/testing/admin-world'
import type { AdminCallAnswer, AdminWorldOptions } from '#api/types/interfaces/admin-world'

const access = await accessTeam()
const realFetch = globalThis.fetch
const CODES = ADMIN_ERROR_CODES
const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const NOW = Date.UTC(2026, 11, 11, 12, 0, 0)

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

const worldAt = async (options: AdminWorldOptions = {}): Promise<World> => {
  options.token = await access.tokenFor({ expiresIn: '48h' })
  options.admins = [ADMIN_WORLD.ADA]
  return adminWorld(options)
}

const person = (
  world: World,
  id: string,
  email: string,
  name: string,
  held: { twoFactor?: boolean; admin?: boolean } = {},
): void => {
  world.db.raw
    .query(
      'INSERT INTO auth_users (id, name, email, email_verified, image, created_at, updated_at, two_factor_enabled, admin) VALUES (?1, ?2, ?3, 1, NULL, ?4, ?4, ?5, ?6)',
    )
    .run(id, name, email, NOW - 30 * DAY, held.twoFactor ? 1 : 0, held.admin ? 1 : 0)
}

const linked = (world: World, userId: string): void => {
  for (const provider of ['credential', 'github']) {
    world.db.raw
      .query(
        'INSERT INTO auth_accounts (id, account_id, provider_id, user_id, created_at, updated_at) VALUES (?1, ?1, ?2, ?3, 1, 1)',
      )
      .run(`${provider}_${userId}`, provider, userId)
  }
  world.db.raw
    .query(
      'INSERT INTO auth_sessions (id, expires_at, token, created_at, updated_at, ip_address, user_agent, user_id) VALUES (?1, ?2, ?1, 1, 1, NULL, NULL, ?3)',
    )
    .run(`linked_${userId}`, NOW + DAY, userId)
}

const waysIn = (world: World, userId: string): string[] =>
  world
    .rows('auth_accounts')
    .filter((entry) => entry.user_id === userId)
    .map((entry) => String(entry.provider_id))
    .toSorted()

const row = (
  world: World,
  collection: string,
  workspaceId: string,
  id: string,
  createdAt: number,
  data: Record<string, unknown>,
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
      collection === 'members' ? `${data.name} ${data.email}`.toLowerCase() : '',
      JSON.stringify({ id, workspaceId, createdAt, updatedAt: createdAt, ...data }),
    )
}

const workspace = (world: World, id: string, name: string, extra: Record<string, unknown> = {}): void =>
  row(world, 'workspaces', id, id, NOW - 20 * DAY, {
    name,
    slug: id,
    image: null,
    named: false,
    plan: { id: 'pro', renewsAt: NOW + 10 * DAY },
    usage: { transactional: 10 },
    billingEmail: `billing@${id}.test`,
    replyTo: '',
    hostImages: true,
    requireTwoFactor: false,
    ...extra,
  })

const member = (
  world: World,
  workspaceId: string,
  id: string,
  userId: string,
  name: string,
  email: string,
  role: string,
): void =>
  row(world, 'members', workspaceId, id, NOW - 20 * DAY, {
    userId,
    name,
    email,
    role,
    status: 'active',
    invitedBy: '',
    invitedAt: null,
    lastActiveAt: NOW - HOUR,
    twoFactor: false,
  })

const email = (
  world: World,
  workspaceId: string,
  id: string,
  at: number,
  data: Record<string, unknown> = {},
): void =>
  row(world, 'emails', workspaceId, id, at, {
    from: 'Acme <hello@acme.test>',
    to: ['reader@customer.test'],
    cc: [],
    bcc: [],
    subject: 'Welcome aboard',
    html: 'EMAIL_BODY_HTML',
    text: 'EMAIL_BODY_TEXT',
    headers: { 'X-Secret-Header': 'HEADER_VALUE' },
    tags: { campaign: 'TAG_VALUE' },
    attachments: [{ filename: 'ATTACHMENT_NAME.pdf', content: 'ATTACHMENT_CONTENT' }],
    status: 'delivered',
    mode: 'live',
    domain: 'acme.test',
    broadcastId: null,
    providerId: 'PROVIDER_ID',
    automation: null,
    scheduledAt: null,
    replyTo: null,
    templateId: null,
    topicId: null,
    events: [],
    ...data,
  })

const seeded = async (options: AdminWorldOptions = {}): Promise<{ world: World; ada: Browser }> => {
  const world = await worldAt(options)
  person(world, 'u_lin', 'lin@example.com', 'Lin Park', { twoFactor: true })
  person(world, 'u_omar', 'omar@example.com', 'Omar Haddad')
  workspace(world, 'ws_acme', 'Acme Mail')
  member(world, 'ws_acme', 'mem_lin', 'u_lin', 'Lin Park', 'lin@example.com', 'owner')
  member(world, 'ws_acme', 'mem_omar', 'u_omar', 'Omar Haddad', 'omar@example.com', 'member')
  workspace(world, 'ws_omar', 'Omar Solo')
  member(world, 'ws_omar', 'mem_omar_solo', 'u_omar', 'Omar Haddad', 'omar@example.com', 'owner')
  workspace(world, 'ws_other', 'Other Co')
  email(world, 'ws_acme', 'em_1', NOW - 3 * HOUR)
  email(world, 'ws_acme', 'em_2', NOW - 2 * HOUR, {
    subject: 'Émile, your invoice',
    to: ['emile@customer.test', 'second@customer.test', 'third@customer.test', 'fourth@customer.test'],
    cc: ['cc@customer.test'],
    bcc: ['hidden@customer.test'],
    status: 'bounced',
    broadcastId: 'bc_1',
    events: [
      { type: 'sent', at: NOW - 2 * HOUR, detail: '' },
      { type: 'bounced', at: NOW - 2 * HOUR + MINUTE, detail: '550 5.1.1 mailbox unavailable' },
    ],
  })
  email(world, 'ws_acme', 'em_3', NOW - HOUR, {
    subject: 'Try it out',
    mode: 'test',
    status: 'queued',
    automation: { automationId: 'aut_1', runId: 'run_1', stepId: 'step_1' },
    scheduledAt: NOW + HOUR,
  })
  email(world, 'ws_acme', 'em_old', NOW - 40 * DAY, { subject: 'Old news' })
  email(world, 'ws_other', 'em_other', NOW - HOUR, { subject: 'Welcome aboard' })
  const ada = world.browser()
  expect((await ada.signIn(ADMIN_WORLD.ADA)).status).toBe(200)
  return { world, ada }
}

const EMAIL = (id: string): string => fillPath(ADMIN_API_PATHS.EMAIL, { id })
const SETTINGS = (id: string): string => fillPath(ADMIN_API_PATHS.WORKSPACE_SETTINGS, { id })
const PROFILE = (id: string): string => fillPath(ADMIN_API_PATHS.USER_PROFILE, { id })
const TWO_FACTOR_OFF = (id: string): string => fillPath(ADMIN_API_PATHS.USER_TWO_FACTOR_OFF, { id })
const WORKSPACE = (id: string): string => fillPath(ADMIN_API_PATHS.WORKSPACE, { id })
const USER = (id: string): string => fillPath(ADMIN_API_PATHS.USER, { id })

const get = (browser: Browser, path: string, query: Record<string, string | number> = {}) => {
  const search = new URLSearchParams(
    Object.entries(query).map(([name, value]): [string, string] => [name, String(value)]),
  ).toString()
  return browser.call('GET', search ? `${path}?${search}` : path)
}

const emailsOf = (browser: Browser, workspace: string, query: Record<string, string | number> = {}) =>
  get(browser, ADMIN_API_PATHS.EMAILS, { workspace, ...query })

const codeOf = (answer: AdminCallAnswer): string | undefined => answer.body?.error?.code
const fieldOf = (answer: AdminCallAnswer): string | undefined => answer.body?.error?.field
const ids = (answer: AdminCallAnswer): string[] => answer.body.data.map((entry: { id: string }) => entry.id)

const ACME_SETTINGS = {
  name: 'Acme Mail',
  billingEmail: 'billing@ws_acme.test',
  replyTo: '',
  requireTwoFactor: false,
}

const LIN = { name: 'Lin Park', email: 'lin@example.com' }

const dataOf = (world: World, collection: string, id: string): Record<string, unknown> => {
  const found = world.db.raw
    .query('SELECT data FROM dashboard_rows WHERE collection = ?1 AND id = ?2')
    .get(collection, id) as { data: string }
  return JSON.parse(found.data)
}

const userOf = (world: World, id: string): Record<string, unknown> =>
  world.db.raw.query('SELECT * FROM auth_users WHERE id = ?1').get(id) as Record<string, unknown>

const changes = (world: World): Record<string, unknown>[] => world.rows('admin_changes')

const changedLines = (): unknown[] =>
  logged.filter((entry) => entry[1] === 'data_changed').map((entry) => entry[2])

describe('the emails a workspace sent', () => {
  test('lists them newest first with who, what and how it went, and nothing of their content', async () => {
    const { ada } = await seeded()
    const answer = await emailsOf(ada, 'ws_acme')
    expect(answer.status).toBe(200)
    expect(answer.body.total).toBe(4)
    expect(ids(answer)).toEqual(['em_3', 'em_2', 'em_1', 'em_old'])
    const [automated, broadcast, plain] = answer.body.data
    expect(plain).toEqual({
      id: 'em_1',
      workspaceId: 'ws_acme',
      workspaceName: 'Acme Mail',
      createdAt: new Date(NOW - 3 * HOUR).toISOString(),
      from: 'Acme <hello@acme.test>',
      to: ['reader@customer.test'],
      recipients: 1,
      subject: 'Welcome aboard',
      status: 'delivered',
      mode: 'live',
      domain: 'acme.test',
      origin: 'api',
      scheduledAt: null,
    })
    expect(broadcast.origin).toBe('broadcast')
    expect(broadcast.to).toEqual(['emile@customer.test', 'second@customer.test', 'third@customer.test'])
    expect(broadcast.recipients).toBe(6)
    expect(automated.origin).toBe('automation')
    expect(automated.mode).toBe('test')
    expect(automated.scheduledAt).toBe(new Date(NOW + HOUR).toISOString())
    const text = JSON.stringify(answer.body)
    for (const secret of [
      'EMAIL_BODY_HTML',
      'EMAIL_BODY_TEXT',
      'HEADER_VALUE',
      'TAG_VALUE',
      'ATTACHMENT_NAME',
      'ATTACHMENT_CONTENT',
      'PROVIDER_ID',
      'hidden@customer.test',
      'cc@customer.test',
    ]) {
      expect([secret, text.includes(secret)]).toEqual([secret, false])
    }
  })

  test('only holds the emails of that workspace', async () => {
    const { ada } = await seeded()
    expect(ids(await emailsOf(ada, 'ws_other'))).toEqual(['em_other'])
    const none = await emailsOf(ada, 'ws_nobody')
    expect(none.status).toBe(200)
    expect(none.body).toEqual({ data: [], total: 0, limit: 25, offset: 0 })
  })

  test('pages through them', async () => {
    const { ada } = await seeded()
    const first = await emailsOf(ada, 'ws_acme', { limit: 2 })
    const second = await emailsOf(ada, 'ws_acme', { limit: 2, offset: 2 })
    expect([ids(first), first.body.total]).toEqual([['em_3', 'em_2'], 4])
    expect([ids(second), second.body.offset]).toEqual([['em_1', 'em_old'], 2])
  })

  test('finds them by subject in any case, by recipient, by sender and by id', async () => {
    const { ada } = await seeded()
    expect(ids(await emailsOf(ada, 'ws_acme', { q: 'welcome' }))).toEqual(['em_1'])
    expect(ids(await emailsOf(ada, 'ws_acme', { q: 'émile' }))).toEqual(['em_2'])
    expect(ids(await emailsOf(ada, 'ws_acme', { q: 'ÉMILE' }))).toEqual(['em_2'])
    expect(ids(await emailsOf(ada, 'ws_acme', { q: 'Second@Customer' }))).toEqual(['em_2'])
    expect(ids(await emailsOf(ada, 'ws_acme', { q: 'hello@acme' }))).toHaveLength(4)
    expect(ids(await emailsOf(ada, 'ws_acme', { q: 'em_3' }))).toEqual(['em_3'])
    expect((await emailsOf(ada, 'ws_acme', { q: 'nothing like it' })).body.total).toBe(0)
  })

  test('filters them by status, by mode and by time', async () => {
    const { ada } = await seeded()
    expect(ids(await emailsOf(ada, 'ws_acme', { status: 'bounced' }))).toEqual(['em_2'])
    expect(ids(await emailsOf(ada, 'ws_acme', { mode: 'test' }))).toEqual(['em_3'])
    expect(ids(await emailsOf(ada, 'ws_acme', { range: 'week' }))).toEqual(['em_3', 'em_2', 'em_1'])
    expect(
      ids(await emailsOf(ada, 'ws_acme', { range: 'custom', from: '2026-10-01', to: '2026-11-15' })),
    ).toEqual(['em_old'])
  })

  test('refuses a filter that is not one, naming it', async () => {
    const { ada } = await seeded()
    for (const [name, value] of [
      ['status', 'lost'],
      ['mode', 'live,test'],
      ['origin', 'somewhere'],
      ['workspace', 'w'.repeat(ADMIN_ID_MAX + 1)],
      ['range', 'forever'],
      ['limit', 'many'],
    ]) {
      const answer = await emailsOf(ada, 'ws_acme', { [name]: value })
      expect([name, answer.status, codeOf(answer), fieldOf(answer)]).toEqual([
        name,
        400,
        CODES.ADMIN_BAD_REQUEST,
        name,
      ])
    }
  })

  test('answers a signed-in admin only', async () => {
    const { world } = await seeded()
    const stranger = world.browser()
    expect(codeOf(await emailsOf(stranger, 'ws_acme'))).toBe(CODES.ADMIN_SIGNED_OUT)
  })

  test('is read along the index of a workspace by age', async () => {
    const { world } = await seeded()
    const plan = world.db.raw
      .query(
        `EXPLAIN QUERY PLAN ${ADMIN_SQL.EMAILS} WHERE ${ADMIN_SQL.EMAIL_SCOPE} AND ${ADMIN_SQL.EMAIL_WORKSPACE}${ADMIN_SQL.EMAILS_ORDER}`,
      )
      .all('ws_acme', 25, 0)
      .map((step) => (step as { detail: string }).detail)
      .join(' | ')
    expect(plan).toContain('dashboard_rows_recent')
    expect(plan).not.toContain('TEMP B-TREE')
  })
})

describe('the emails of every workspace', () => {
  test('lists them newest first, each with the workspace that sent it', async () => {
    const { ada } = await seeded()
    const answer = await get(ada, ADMIN_API_PATHS.EMAILS)
    expect([answer.status, answer.body.total]).toEqual([200, 5])
    expect(ids(answer)).toEqual(['em_other', 'em_3', 'em_2', 'em_1', 'em_old'])
    const [other] = answer.body.data
    expect([other.workspaceId, other.workspaceName, other.subject]).toEqual([
      'ws_other',
      'Other Co',
      'Welcome aboard',
    ])
    const text = JSON.stringify(answer.body)
    for (const content of ['EMAIL_BODY_HTML', 'HEADER_VALUE', 'hidden@customer.test', 'PROVIDER_ID']) {
      expect([content, text.includes(content)]).toEqual([content, false])
    }
  })

  test('filters them by who sent them and by workspace', async () => {
    const { ada } = await seeded()
    expect(ids(await get(ada, ADMIN_API_PATHS.EMAILS, { origin: 'broadcast' }))).toEqual(['em_2'])
    expect(ids(await get(ada, ADMIN_API_PATHS.EMAILS, { origin: 'automation' }))).toEqual(['em_3'])
    expect(ids(await get(ada, ADMIN_API_PATHS.EMAILS, { origin: 'api' }))).toEqual([
      'em_other',
      'em_1',
      'em_old',
    ])
    expect(ids(await get(ada, ADMIN_API_PATHS.EMAILS, { workspace: 'ws_other' }))).toEqual(['em_other'])
    expect(ids(await get(ada, ADMIN_API_PATHS.EMAILS, { q: 'welcome', status: 'delivered' }))).toEqual([
      'em_other',
      'em_1',
    ])
  })

  test('are read along the index of emails by age, with no sort of their own', async () => {
    const { world } = await seeded()
    const plan = world.db.raw
      .query(`EXPLAIN QUERY PLAN ${ADMIN_SQL.EMAILS} WHERE ${ADMIN_SQL.EMAIL_SCOPE}${ADMIN_SQL.EMAILS_ORDER}`)
      .all(25, 0)
      .map((step) => (step as { detail: string }).detail)
      .join(' | ')
    expect(plan).toContain('dashboard_rows_sends_age')
    expect(plan).not.toContain('TEMP B-TREE')
  })
})

describe('the page of one email', () => {
  test('holds all of it: its content, who it went to, its headers and what the platform said', async () => {
    const { ada } = await seeded()
    const answer = await get(ada, EMAIL('em_2'))
    expect(answer.status).toBe(200)
    const body = answer.body
    expect([body.id, body.workspaceId, body.workspaceName, body.plan]).toEqual([
      'em_2',
      'ws_acme',
      'Acme Mail',
      'pro',
    ])
    expect(body.owner).toEqual({ userId: 'u_lin', name: 'Lin Park', email: 'lin@example.com' })
    expect([body.html, body.text]).toEqual(['EMAIL_BODY_HTML', 'EMAIL_BODY_TEXT'])
    expect(body.to).toEqual([
      'emile@customer.test',
      'second@customer.test',
      'third@customer.test',
      'fourth@customer.test',
    ])
    expect([body.cc, body.bcc, body.recipients]).toEqual([
      ['cc@customer.test'],
      ['hidden@customer.test'],
      6,
    ])
    expect([body.headers, body.tags]).toEqual([
      { 'X-Secret-Header': 'HEADER_VALUE' },
      { campaign: 'TAG_VALUE' },
    ])
    expect(body.attachments).toEqual([
      { filename: 'ATTACHMENT_NAME.pdf', contentType: null, size: null },
    ])
    expect([body.origin, body.broadcastId, body.automation, body.providerId]).toEqual([
      'broadcast',
      'bc_1',
      null,
      'PROVIDER_ID',
    ])
    expect(body.events).toEqual([
      {
        status: 'bounced',
        at: new Date(NOW - 2 * HOUR + MINUTE).toISOString(),
        detail: '550 5.1.1 mailbox unavailable',
      },
      { status: 'sent', at: new Date(NOW - 2 * HOUR).toISOString(), detail: '' },
    ])
    expect(JSON.stringify(body).includes('ATTACHMENT_CONTENT')).toBe(false)
  })

  test('names the automation that sent an email, and answers a missing one as missing', async () => {
    const { world, ada } = await seeded()
    email(world, 'ws_other', 'em_auto', NOW - MINUTE, {
      automation: { id: 'aut_9', runId: 'run_9', stepId: 'step_9', depth: 0 },
    })
    const automated = await get(ada, EMAIL('em_auto'))
    expect([automated.body.origin, automated.body.automation, automated.body.owner]).toEqual([
      'automation',
      { automationId: 'aut_9', runId: 'run_9', stepId: 'step_9' },
      null,
    ])
    const missing = await get(ada, EMAIL('em_nobody'))
    expect([missing.status, codeOf(missing)]).toEqual([404, CODES.ADMIN_MISSING])
  })

  test('answers a signed-in admin only, and logs who read it', async () => {
    const { world, ada } = await seeded()
    const stranger = world.browser()
    expect(codeOf(await get(stranger, EMAIL('em_1')))).toBe(CODES.ADMIN_SIGNED_OUT)
    expect(codeOf(await get(stranger, ADMIN_API_PATHS.EMAILS))).toBe(CODES.ADMIN_SIGNED_OUT)
    logged = []
    await get(ada, EMAIL('em_1'))
    const reads = logged.filter((entry) => entry[1] === 'data_read').map((entry) => entry[2])
    expect<unknown>(reads).toEqual([
      { admin: ADMIN_WORLD.ADA, path: ADMIN_API_PATHS.EMAIL, id: 'em_1' },
    ])
  })

  test('is found by its id along the index of emails by id', async () => {
    const { world } = await seeded()
    const plan = world.db.raw
      .query(`EXPLAIN QUERY PLAN ${ADMIN_SQL.EMAIL}`)
      .all('em_1')
      .map((step) => (step as { detail: string }).detail)
      .join(' | ')
    expect(plan).toContain('dashboard_rows_sends_id')
  })
})

describe('changing the settings of a workspace', () => {
  test('changes what was asked, records who did it and answers the page', async () => {
    const { world, ada } = await seeded()
    logged = []
    const answer = await ada.call('POST', SETTINGS('ws_acme'), {
      before: ACME_SETTINGS,
      after: {
        name: '  Acme Labs  ',
        billingEmail: ' Money@Acme.TEST ',
        replyTo: 'Replies@Acme.test',
        requireTwoFactor: false,
      },
    })
    expect(answer.status).toBe(200)
    expect([answer.body.name, answer.body.billingEmail, answer.body.replyTo]).toEqual([
      'Acme Labs',
      'money@acme.test',
      'Replies@Acme.test',
    ])
    const data = dataOf(world, 'workspaces', 'ws_acme')
    expect([data.name, data.named, data.billingEmail, data.replyTo, data.usage]).toEqual([
      'Acme Labs',
      true,
      'money@acme.test',
      'Replies@Acme.test',
      { transactional: 10 },
    ])
    const recorded = changes(world)
    expect(recorded).toHaveLength(1)
    expect([recorded[0]?.admin_email, recorded[0]?.target_kind, recorded[0]?.target_id]).toEqual([
      ADMIN_WORLD.ADA,
      'workspace',
      'ws_acme',
    ])
    expect(JSON.parse(String(recorded[0]?.fields))).toEqual([
      { field: 'name', from: 'Acme Mail', to: 'Acme Labs' },
      { field: 'billingEmail', from: 'billing@ws_acme.test', to: 'money@acme.test' },
      { field: 'replyTo', from: '', to: 'Replies@Acme.test' },
    ])
    expect(answer.body.changes).toHaveLength(1)
    expect(answer.body.changes[0].adminEmail).toBe(ADMIN_WORLD.ADA)
    expect(answer.body.changes[0].fields[0]).toEqual({ field: 'name', from: 'Acme Mail', to: 'Acme Labs' })
    expect(changedLines()).toEqual([
      {
        admin: ADMIN_WORLD.ADA,
        path: ADMIN_API_PATHS.WORKSPACE_SETTINGS,
        id: 'ws_acme',
        fields: ['name', 'billingEmail', 'replyTo'],
      },
    ])
  })

  test('nothing different changes nothing and records nothing', async () => {
    const { world, ada } = await seeded()
    const before = JSON.stringify(world.rows('dashboard_rows'))
    const answer = await ada.call('POST', SETTINGS('ws_acme'), {
      before: ACME_SETTINGS,
      after: { ...ACME_SETTINGS, name: ' Acme Mail ' },
    })
    expect(answer.status).toBe(200)
    expect(JSON.stringify(world.rows('dashboard_rows'))).toBe(before)
    expect(changes(world)).toEqual([])
    expect(changedLines()).toEqual([])
  })

  test('a setting changed since the page was opened is refused, and nothing is written', async () => {
    const { world, ada } = await seeded()
    world.db.raw
      .query("UPDATE dashboard_rows SET data = json_set(data, '$.name', 'Acme Renamed') WHERE id = 'ws_acme'")
      .run()
    const answer = await ada.call('POST', SETTINGS('ws_acme'), {
      before: ACME_SETTINGS,
      after: { ...ACME_SETTINGS, name: 'Acme Labs' },
    })
    expect([answer.status, codeOf(answer), fieldOf(answer)]).toEqual([409, CODES.ADMIN_CONFLICT, 'name'])
    expect(dataOf(world, 'workspaces', 'ws_acme').name).toBe('Acme Renamed')
    expect(changes(world)).toEqual([])
  })

  test('a change made between the read and the write is not overwritten', async () => {
    const { world, ada } = await seeded()
    const batch = world.db.batch.bind(world.db)
    world.db.batch = async (statements) => {
      world.db.raw
        .query("UPDATE dashboard_rows SET data = json_set(data, '$.name', 'Sneaky') WHERE id = 'ws_acme'")
        .run()
      return batch(statements)
    }
    const answer = await ada.call('POST', SETTINGS('ws_acme'), {
      before: ACME_SETTINGS,
      after: { ...ACME_SETTINGS, name: 'Acme Labs' },
    })
    expect([answer.status, codeOf(answer)]).toEqual([409, CODES.ADMIN_CONFLICT])
    expect(dataOf(world, 'workspaces', 'ws_acme').name).toBe('Sneaky')
    expect(changes(world)).toEqual([])
  })

  test('mail sent meanwhile does not count as a change of its settings', async () => {
    const { world, ada } = await seeded()
    world.db.raw
      .query(
        "UPDATE dashboard_rows SET updated_at = updated_at + 1000, data = json_set(data, '$.usage.transactional', 99) WHERE id = 'ws_acme'",
      )
      .run()
    const answer = await ada.call('POST', SETTINGS('ws_acme'), {
      before: ACME_SETTINGS,
      after: { ...ACME_SETTINGS, replyTo: 'help@acme.test' },
    })
    expect(answer.status).toBe(200)
    expect(dataOf(world, 'workspaces', 'ws_acme').usage).toEqual({ transactional: 99 })
  })

  test('requiring two-factor needs an owner who has it, and turning it off needs nothing', async () => {
    const { world, ada } = await seeded()
    const refused = await ada.call('POST', SETTINGS('ws_omar'), {
      before: { ...ACME_SETTINGS, name: 'Omar Solo', billingEmail: 'billing@ws_omar.test' },
      after: { ...ACME_SETTINGS, name: 'Omar Solo', billingEmail: 'billing@ws_omar.test', requireTwoFactor: true },
    })
    expect([refused.status, codeOf(refused), fieldOf(refused)]).toEqual([
      409,
      CODES.ADMIN_OWNER_TWO_FACTOR,
      'requireTwoFactor',
    ])
    const page = await get(ada, WORKSPACE('ws_acme'))
    expect(page.body.ownerTwoFactor).toBe(true)
    const required = await ada.call('POST', SETTINGS('ws_acme'), {
      before: ACME_SETTINGS,
      after: { ...ACME_SETTINGS, requireTwoFactor: true },
    })
    expect([required.status, required.body.requireTwoFactor]).toEqual([200, true])
    expect(dataOf(world, 'workspaces', 'ws_acme').requireTwoFactor).toBe(true)
    const off = await ada.call('POST', SETTINGS('ws_acme'), {
      before: { ...ACME_SETTINGS, requireTwoFactor: true },
      after: ACME_SETTINGS,
    })
    expect([off.status, off.body.requireTwoFactor]).toEqual([200, false])
    expect(dataOf(world, 'workspaces', 'ws_acme').requireTwoFactor).toBe(false)
    expect(changes(world)).toHaveLength(2)
  })

  test('refuses a value that is not one, naming the field', async () => {
    const { world, ada } = await seeded()
    const cases: [unknown, string][] = [
      [{ before: ACME_SETTINGS, after: { ...ACME_SETTINGS, name: '   ' } }, 'name'],
      [{ before: ACME_SETTINGS, after: { ...ACME_SETTINGS, name: 'x'.repeat(200) } }, 'name'],
      [{ before: ACME_SETTINGS, after: { ...ACME_SETTINGS, billingEmail: 'nobody' } }, 'billingEmail'],
      [{ before: ACME_SETTINGS, after: { ...ACME_SETTINGS, replyTo: 'not an address' } }, 'replyTo'],
      [{ before: ACME_SETTINGS, after: { ...ACME_SETTINGS, requireTwoFactor: 'yes' } }, 'after.requireTwoFactor'],
      [{ before: ACME_SETTINGS, after: { ...ACME_SETTINGS, plan: 'max' } }, 'after.plan'],
      [{ after: ACME_SETTINGS }, 'before'],
      [{ before: ACME_SETTINGS, after: [] }, 'after'],
      ['not json', 'body'],
      [JSON.stringify({ before: ACME_SETTINGS, after: { ...ACME_SETTINGS, name: 'y'.repeat(9000) } }), 'body'],
    ]
    for (const [body, field] of cases) {
      const answer = await ada.call('POST', SETTINGS('ws_acme'), body)
      expect([field, answer.status, codeOf(answer), fieldOf(answer)]).toEqual([
        field,
        400,
        CODES.ADMIN_BAD_REQUEST,
        field,
      ])
    }
    const cleared = await ada.call('POST', SETTINGS('ws_acme'), {
      before: { ...ACME_SETTINGS, replyTo: '' },
      after: { ...ACME_SETTINGS, replyTo: '   ' },
    })
    expect(cleared.status).toBe(200)
    expect(changes(world)).toEqual([])
  })

  test('a workspace nobody has is missing', async () => {
    const { ada } = await seeded()
    const answer = await ada.call('POST', SETTINGS('ws_nobody'), {
      before: ACME_SETTINGS,
      after: { ...ACME_SETTINGS, name: 'Ghost' },
    })
    expect([answer.status, codeOf(answer)]).toEqual([404, CODES.ADMIN_MISSING])
  })

  test('only an admin, from the panel, can change anything', async () => {
    const { world, ada } = await seeded()
    const body = { before: ACME_SETTINGS, after: { ...ACME_SETTINGS, name: 'Taken Over' } }
    expect(codeOf(await world.browser().call('POST', SETTINGS('ws_acme'), body))).toBe(
      CODES.ADMIN_SIGNED_OUT,
    )
    const foreign = await ada.call('POST', SETTINGS('ws_acme'), body, { origin: 'https://evil.test' })
    expect([foreign.status, codeOf(foreign)]).toEqual([403, CODES.ADMIN_ORIGIN_REFUSED])
    const scripted = await ada.call('POST', SETTINGS('ws_acme'), body, {
      [ADMIN_ACCESS.REQUESTED_WITH_HEADER]: null,
    })
    expect([scripted.status, codeOf(scripted)]).toEqual([403, CODES.ADMIN_ORIGIN_REFUSED])
    world.revoke(ADMIN_WORLD.ADA)
    expect(codeOf(await ada.call('POST', SETTINGS('ws_acme'), body))).toBe(CODES.ADMIN_SIGNED_OUT)
    expect(dataOf(world, 'workspaces', 'ws_acme').name).toBe('Acme Mail')
    expect(changes(world)).toEqual([])
  })

  test.each([
    ['says how long it is', true],
    ['does not say how long it is', false],
  ])('a change held open does not outlast the rights of the admin who began it, when it %s', async (_, sized) => {
    const { world, ada } = await seeded()
    const text = JSON.stringify({ before: ACME_SETTINGS, after: { ...ACME_SETTINGS, name: 'Taken Over' } })
    const bytes = new TextEncoder().encode(text)
    let begun = false
    const halfSent = new ReadableStream<Uint8Array>(
      {
        pull: (controller) => {
          if (!begun) {
            begun = true
            controller.enqueue(bytes.slice(0, 5))
            return
          }
          world.revoke(ADMIN_WORLD.ADA)
          controller.enqueue(bytes.slice(5))
          controller.close()
        },
      },
      { highWaterMark: 0 },
    )
    const headers = { 'content-length': sized ? String(bytes.byteLength) : null }
    const answer = await ada.call('POST', SETTINGS('ws_acme'), halfSent, headers)
    expect(codeOf(answer)).toBe(CODES.ADMIN_SIGNED_OUT)
    expect(dataOf(world, 'workspaces', 'ws_acme').name).toBe('Acme Mail')
    expect(changes(world)).toEqual([])
  })

  test('a body past its limit is refused before it is read to its end', async () => {
    const { world, ada } = await seeded()
    const piece = new TextEncoder().encode('x'.repeat(1024))
    let pieces = 0
    const endless = new ReadableStream<Uint8Array>({
      pull: (controller) => {
        pieces += 1
        if (pieces > 1000) controller.close()
        else controller.enqueue(piece)
      },
    })
    const answer = await ada.call('POST', SETTINGS('ws_acme'), endless)
    expect([answer.status, codeOf(answer), fieldOf(answer)]).toEqual([400, CODES.ADMIN_BAD_REQUEST, 'body'])
    expect(pieces).toBeLessThan(20)
    expect(changes(world)).toEqual([])
  })

  test('the page of a workspace shows its changes, newest first', async () => {
    const { ada } = await seeded()
    await ada.call('POST', SETTINGS('ws_acme'), { before: ACME_SETTINGS, after: { ...ACME_SETTINGS, name: 'One' } })
    setSystemTime(new Date(NOW + MINUTE))
    await ada.call('POST', SETTINGS('ws_acme'), {
      before: { ...ACME_SETTINGS, name: 'One' },
      after: { ...ACME_SETTINGS, name: 'Two' },
    })
    const page = await get(ada, WORKSPACE('ws_acme'))
    expect(page.body.changes.map((change: { fields: { to: string }[] }) => change.fields[0]?.to)).toEqual([
      'Two',
      'One',
    ])
  })

  test('the page still answers before the table of changes exists', async () => {
    const { world, ada } = await seeded()
    world.db.raw.query('DROP TABLE admin_changes').run()
    const page = await get(ada, WORKSPACE('ws_acme'))
    expect([page.status, page.body.changes]).toEqual([200, []])
    const user = await get(ada, USER('u_lin'))
    expect([user.status, user.body.changes]).toEqual([200, []])
  })
})

describe('changing the profile of a person', () => {
  test('a new name reaches the account and every workspace the person is in', async () => {
    const { world, ada } = await seeded()
    const answer = await ada.call('POST', PROFILE('u_omar'), {
      before: { name: 'Omar Haddad', email: 'omar@example.com' },
      after: { name: ' Omar H. ', email: 'omar@example.com' },
    })
    expect([answer.status, answer.body.name]).toEqual([200, 'Omar H.'])
    expect(userOf(world, 'u_omar').name).toBe('Omar H.')
    expect(dataOf(world, 'members', 'mem_omar').name).toBe('Omar H.')
    expect(dataOf(world, 'members', 'mem_omar_solo').name).toBe('Omar H.')
    expect(dataOf(world, 'members', 'mem_lin').name).toBe('Lin Park')
    expect(answer.body.changes[0].fields).toEqual([{ field: 'name', from: 'Omar Haddad', to: 'Omar H.' }])
    expect(world.sent.filter((mail) => mail.to === 'omar@example.com')).toEqual([])
  })

  test('the team list finds a person by the new name and address, and no longer by the old', async () => {
    const { world, ada } = await seeded()
    const renamed = { name: 'Élodie Haddad', email: 'elodie@example.org' }
    const before = { name: 'Omar Haddad', email: 'omar@example.com' }
    expect((await ada.call('POST', PROFILE('u_omar'), { before, after: renamed })).status).toBe(200)
    const searched = (id: string) =>
      world.rows('dashboard_rows').find((entry) => entry.id === id)?.search
    expect(searched('mem_omar')).toBe('élodie haddad elodie@example.org')
    expect(searched('mem_omar_solo')).toBe('élodie haddad elodie@example.org')
    expect(searched('mem_lin')).toBe('lin park lin@example.com')
    const back = { before: renamed, after: { ...renamed, email: 'omar@example.com' } }
    expect((await ada.call('POST', PROFILE('u_omar'), back)).status).toBe(200)
    expect(searched('mem_omar')).toBe('élodie haddad omar@example.com')
  })

  test('a new address moves the sign-in and the memberships, and the old address is told', async () => {
    const { world, ada } = await seeded()
    const answer = await ada.call('POST', PROFILE('u_lin'), {
      before: LIN,
      after: { ...LIN, email: ' Lin.Park@Example.org ' },
    })
    expect([answer.status, answer.body.email]).toEqual([200, 'lin.park@example.org'])
    expect(userOf(world, 'u_lin').email).toBe('lin.park@example.org')
    expect(dataOf(world, 'members', 'mem_lin').email).toBe('lin.park@example.org')
    const notice = world.sent.find((mail) => mail.to === 'lin@example.com')
    expect(notice?.subject).toContain('another address')
    expect(notice?.text).toContain('lin.park@example.org')
    expect(JSON.parse(String(changes(world)[0]?.fields))).toEqual([
      { field: 'email', from: 'lin@example.com', to: 'lin.park@example.org' },
    ])
  })

  test('moving an admin to a new address takes the admin right away', async () => {
    const { world, ada } = await seeded()
    person(world, 'u_grace', 'grace@example.com', 'Grace', { admin: true })
    const answer = await ada.call('POST', PROFILE('u_grace'), {
      before: { name: 'Grace', email: 'grace@example.com' },
      after: { name: 'Grace', email: 'grace@example.org' },
    })
    expect([answer.status, answer.body.admin]).toEqual([200, false])
    expect(userOf(world, 'u_grace').admin).toBe(0)
  })

  test('an address another account signs in with is refused, and nothing changes', async () => {
    const { world, ada } = await seeded()
    const answer = await ada.call('POST', PROFILE('u_lin'), {
      before: LIN,
      after: { name: 'Lin Q', email: 'OMAR@example.com' },
    })
    expect([answer.status, codeOf(answer), fieldOf(answer)]).toEqual([409, CODES.ADMIN_TAKEN, 'email'])
    expect(userOf(world, 'u_lin')).toMatchObject({ name: 'Lin Park', email: 'lin@example.com' })
    expect(dataOf(world, 'members', 'mem_lin').name).toBe('Lin Park')
    expect(changes(world)).toEqual([])
    expect(world.sent.filter((mail) => mail.to === 'lin@example.com')).toEqual([])
  })

  test('a moved address ends every session and every link to a provider, a new name ends none', async () => {
    const { world, ada } = await seeded()
    linked(world, 'u_lin')
    linked(world, 'u_omar')
    const renamed = { ...LIN, name: 'Lin Two' }
    expect((await ada.call('POST', PROFILE('u_lin'), { before: LIN, after: renamed })).status).toBe(200)
    expect(waysIn(world, 'u_lin')).toEqual(['credential', 'github'])
    expect(world.rows('auth_sessions').filter((row) => row.user_id === 'u_lin')).toHaveLength(1)

    const moved = { ...renamed, email: 'lin@example.net' }
    expect((await ada.call('POST', PROFILE('u_lin'), { before: renamed, after: moved })).status).toBe(200)
    expect(waysIn(world, 'u_lin')).toEqual(['credential'])
    expect(world.rows('auth_sessions').filter((row) => row.user_id === 'u_lin')).toEqual([])
    expect(waysIn(world, 'u_omar')).toEqual(['credential', 'github'])
    expect(world.rows('auth_sessions').filter((row) => row.user_id === 'u_omar')).toHaveLength(1)
  })

  test('an address taken between the read and the write is refused the same way', async () => {
    const { world, ada } = await seeded()
    const batch = world.db.batch.bind(world.db)
    world.db.batch = async (statements) => {
      person(world, 'u_quick', 'lin.new@example.com', 'Quick')
      return batch(statements)
    }
    const answer = await ada.call('POST', PROFILE('u_lin'), {
      before: LIN,
      after: { ...LIN, email: 'lin.new@example.com' },
    })
    expect([answer.status, codeOf(answer)]).toEqual([409, CODES.ADMIN_TAKEN])
    expect(userOf(world, 'u_lin').email).toBe('lin@example.com')
    expect(dataOf(world, 'members', 'mem_lin').email).toBe('lin@example.com')
    expect(changes(world)).toEqual([])
  })

  test('a profile changed since the page was opened is refused', async () => {
    const { world, ada } = await seeded()
    world.db.raw.query("UPDATE auth_users SET name = 'Lin Renamed' WHERE id = 'u_lin'").run()
    const answer = await ada.call('POST', PROFILE('u_lin'), {
      before: LIN,
      after: { ...LIN, name: 'Lin Two' },
    })
    expect([answer.status, codeOf(answer), fieldOf(answer)]).toEqual([409, CODES.ADMIN_CONFLICT, 'name'])
    expect(userOf(world, 'u_lin').name).toBe('Lin Renamed')
  })

  test('refuses a name or an address that is not one, naming the field', async () => {
    const { ada } = await seeded()
    for (const [after, field] of [
      [{ ...LIN, name: '' }, 'name'],
      [{ ...LIN, email: 'lin at example' }, 'email'],
      [{ ...LIN, email: `${'l'.repeat(250)}@example.com` }, 'email'],
      [{ ...LIN, image: 'x' }, 'after.image'],
    ] as [Record<string, unknown>, string][]) {
      const answer = await ada.call('POST', PROFILE('u_lin'), { before: LIN, after })
      expect([field, answer.status, codeOf(answer), fieldOf(answer)]).toEqual([
        field,
        400,
        CODES.ADMIN_BAD_REQUEST,
        field,
      ])
    }
  })

  test('when the notice cannot be sent, the address still moves and that is logged', async () => {
    const options: AdminWorldOptions = {}
    const { world, ada } = await seeded(options)
    options.mail = 'failing'
    const answer = await ada.call('POST', PROFILE('u_lin'), {
      before: LIN,
      after: { ...LIN, email: 'lin@example.net' },
    })
    expect(answer.status).toBe(200)
    expect(userOf(world, 'u_lin').email).toBe('lin@example.net')
    expect(logged.some((entry) => entry[1] === 'change_notice_unsent')).toBe(true)
  })

  test('a person nobody has is missing', async () => {
    const { ada } = await seeded()
    const answer = await ada.call('POST', PROFILE('u_nobody'), { before: LIN, after: { ...LIN, name: 'X' } })
    expect([answer.status, codeOf(answer)]).toEqual([404, CODES.ADMIN_MISSING])
  })
})

describe('turning off the two-factor authentication of a person', () => {
  const armed = (world: World): void => {
    world.db.raw
      .query(
        "INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES ('two_factors', '_', 'u_lin', 1, 1, '', '{\"secret\":\"SEALED_SECRET\"}')",
      )
      .run()
    world.db.raw
      .query("UPDATE dashboard_rows SET data = json_set(data, '$.twoFactor', json('true')) WHERE id = 'mem_lin'")
      .run()
    world.db.raw
      .query(
        "INSERT INTO auth_sessions (id, expires_at, token, created_at, updated_at, ip_address, user_agent, user_id) VALUES ('ses_1', ?1, 'TOKEN_1', 1, 1, NULL, NULL, 'u_lin')",
      )
      .run(NOW + DAY)
  }

  test('turns it off, drops the keys, signs the person out everywhere, records it and tells them', async () => {
    const { world, ada } = await seeded()
    armed(world)
    linked(world, 'u_lin')
    logged = []
    const answer = await ada.call('POST', TWO_FACTOR_OFF('u_lin'), { email: 'Lin@example.com ' })
    expect([answer.status, answer.body.twoFactor]).toEqual([200, false])
    expect(userOf(world, 'u_lin').two_factor_enabled).toBe(0)
    expect(world.rows('dashboard_rows').some((row) => row.collection === 'two_factors')).toBe(false)
    expect(dataOf(world, 'members', 'mem_lin').twoFactor).toBe(false)
    expect(world.rows('auth_sessions').filter((row) => row.user_id === 'u_lin')).toEqual([])
    expect(waysIn(world, 'u_lin')).toEqual(['credential'])
    expect(JSON.parse(String(changes(world)[0]?.fields))).toEqual([{ field: 'twoFactor', from: true, to: false }])
    expect(answer.body.changes[0].fields).toEqual([{ field: 'twoFactor', from: true, to: false }])
    const notice = world.sent.find((mail) => mail.to === 'lin@example.com')
    expect(notice?.subject).toContain('Two-factor authentication is off')
    expect(notice?.text).toContain('At your request')
    expect(changedLines()).toEqual([
      { admin: ADMIN_WORLD.ADA, path: ADMIN_API_PATHS.USER_TWO_FACTOR_OFF, id: 'u_lin', fields: ['twoFactor'] },
    ])
  })

  test('a person without it is left as they are, and nothing is recorded', async () => {
    const { world, ada } = await seeded()
    const answer = await ada.call('POST', TWO_FACTOR_OFF('u_omar'), { email: 'omar@example.com' })
    expect([answer.status, answer.body.twoFactor]).toEqual([200, false])
    expect(changes(world)).toEqual([])
    expect(world.sent.filter((mail) => mail.to === 'omar@example.com')).toEqual([])
  })

  test('a request that does not name the person by their address changes nothing', async () => {
    const { world, ada } = await seeded()
    armed(world)
    for (const body of [{}, { email: 'omar@example.com' }, { email: '' }, { email: 1 }]) {
      const answer = await ada.call('POST', TWO_FACTOR_OFF('u_lin'), body)
      expect([answer.status, codeOf(answer)]).toEqual([400, CODES.ADMIN_BAD_REQUEST])
    }
    expect(userOf(world, 'u_lin').two_factor_enabled).toBe(1)
    expect(world.rows('auth_sessions').filter((row) => row.user_id === 'u_lin')).toHaveLength(1)
    expect(changes(world)).toEqual([])
  })

  test('only an admin from the panel can do it, and a person nobody has is missing', async () => {
    const { world, ada } = await seeded()
    armed(world)
    expect(codeOf(await world.browser().call('POST', TWO_FACTOR_OFF('u_lin'), {}))).toBe(CODES.ADMIN_SIGNED_OUT)
    const foreign = await ada.call('POST', TWO_FACTOR_OFF('u_lin'), {}, { origin: 'https://evil.test' })
    expect([foreign.status, codeOf(foreign)]).toEqual([403, CODES.ADMIN_ORIGIN_REFUSED])
    expect(userOf(world, 'u_lin').two_factor_enabled).toBe(1)
    const missing = await ada.call('POST', TWO_FACTOR_OFF('u_nobody'), {})
    expect([missing.status, codeOf(missing)]).toEqual([404, CODES.ADMIN_MISSING])
  })
})
