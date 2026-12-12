import { afterEach, beforeEach, describe, expect, mock, setSystemTime, spyOn, test } from 'bun:test'
import { ADMIN_API_PATHS } from '#api/constants/admin-api-paths'
import { ADMIN_ERROR_CODES } from '#api/constants/admin-contract'
import { ADMIN_SQL } from '#api/constants/admin-data'
import { ADMIN_WORLD } from '#api/constants/admin-world'
import { fillPath } from '#api/constants/paths'
import { forgetAdminAccessKeys } from '#api/lib/admin/access-keys'
import { accessTeam, adminWorld } from '#api/testing/admin-world'
import type { AdminCallAnswer } from '#api/types/interfaces/admin-world'

const access = await accessTeam()
const realFetch = globalThis.fetch
const CODES = ADMIN_ERROR_CODES
const HOUR = 3_600_000
const DAY = 24 * HOUR
const NOW = Date.UTC(2026, 11, 12, 12, 0, 0)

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
      '',
      JSON.stringify({ id, workspaceId, createdAt, updatedAt: createdAt, ...data }),
    )
}

const RECORDS = [
  { id: 'rec_mx', type: 'MX', host: 'send.acme.test', value: 'feedback-smtp.example.net', priority: 10, ttl: 'Auto', status: 'verified' },
  { id: 'rec_spf', type: 'TXT', host: 'send.acme.test', value: 'v=spf1 include:example.net ~all', priority: null, ttl: 'Auto', status: 'verified' },
  { id: 'rec_dkim', type: 'TXT', host: 'mail._domainkey.acme.test', value: 'p=MIGfMA0GCSqGSIb3DQEB', priority: null, ttl: 'Auto', status: 'pending' },
]

const domain = (
  world: World,
  workspaceId: string,
  id: string,
  name: string,
  at: number,
  extra: Record<string, unknown> = {},
): void =>
  row(world, 'domains', workspaceId, id, at, {
    name,
    status: 'verified',
    region: 'eu-west-1',
    openTracking: true,
    clickTracking: false,
    platformDomainId: `pd_${id}`,
    platformRouteId: `pr_${id}`,
    records: RECORDS,
    events: [
      { id: 'ev_1', title: 'Domain added', at: at, status: 'pending', detail: 'Waiting for DNS' },
      { id: 'ev_2', title: 'Domain verified', at: at + HOUR, status: 'verified', detail: '' },
    ],
    ...extra,
  })

const inbound = (
  world: World,
  workspaceId: string,
  id: string,
  at: number,
  to: string,
  extra: Record<string, unknown> = {},
): void =>
  row(world, 'inbound', workspaceId, id, at, {
    from: 'customer@elsewhere.test',
    fromName: 'A Customer',
    to,
    subject: 'Question about my order',
    text: 'RECEIVED_BODY_TEXT',
    html: 'RECEIVED_BODY_HTML',
    truncated: false,
    spam: false,
    size: 2048,
    domain: to.split('@')[1],
    messageId: '<m@elsewhere.test>',
    providerId: 'PROVIDER_ID',
    attachments: [],
    ...extra,
  })

const seeded = async (): Promise<{ world: World; ada: Browser }> => {
  const world = adminWorld({ token: await access.tokenFor({ expiresIn: '48h' }), admins: [ADMIN_WORLD.ADA] })
  world.db.raw
    .query(
      "INSERT INTO auth_users (id, name, email, email_verified, image, created_at, updated_at, two_factor_enabled, admin) VALUES ('u_lin', 'Lin Park', 'lin@example.com', 1, NULL, ?1, ?1, 0, 0)",
    )
    .run(NOW - 30 * DAY)
  row(world, 'workspaces', 'ws_acme', 'ws_acme', NOW - 30 * DAY, { name: 'Acme Mail', slug: 'acme', plan: { id: 'pro' }, usage: {} })
  row(world, 'workspaces', 'ws_other', 'ws_other', NOW - 30 * DAY, { name: 'Other Co', slug: 'other', plan: { id: 'free' }, usage: {} })
  row(world, 'members', 'ws_acme', 'mem_lin', NOW - 30 * DAY, {
    userId: 'u_lin',
    name: 'Lin Park',
    email: 'lin@example.com',
    role: 'owner',
    status: 'active',
  })
  domain(world, 'ws_acme', 'dom_acme', 'acme.test', NOW - 20 * DAY)
  domain(world, 'ws_acme', 'dom_news', 'news.acme.test', NOW - 2 * DAY, {
    status: 'pending',
    region: 'us-east-1',
    platformRouteId: null,
    records: [RECORDS[2]],
  })
  domain(world, 'ws_other', 'dom_other', 'other.test', NOW - DAY, { status: 'failed', region: 'ap-northeast-1' })
  row(world, 'api_keys', 'ws_acme', 'key_acme', NOW - DAY, { name: 'acme only', domainId: 'dom_acme', hash: 'API_KEY_HASH' })
  row(world, 'metric_days', 'ws_acme', '2026-12-11:acme.test', Date.parse('2026-12-11T00:00:00.000Z'), {
    day: '2026-12-11',
    domain: 'acme.test',
    sent: 40,
    delivered: 38,
    opened: 10,
    clicked: 2,
    bounced: 2,
    complained: 0,
  })
  row(world, 'metric_days', 'ws_acme', '2026-12-11:news.acme.test', Date.parse('2026-12-11T00:00:00.000Z'), {
    day: '2026-12-11',
    domain: 'news.acme.test',
    sent: 500,
    delivered: 500,
    opened: 0,
    clicked: 0,
    bounced: 0,
    complained: 0,
  })
  inbound(world, 'ws_acme', 'in_1', NOW - 5 * HOUR, 'support@acme.test')
  inbound(world, 'ws_acme', 'in_2', NOW - 4 * HOUR, 'Support@Acme.test', {
    subject: 'Émile wants a refund',
    spam: true,
    attachments: [{ filename: 'RECEIPT_NAME.pdf', mimeType: 'application/pdf', size: 100, link: 'FILE_LINK', key: 'FILE_KEY' }],
  })
  inbound(world, 'ws_acme', 'in_3', NOW - 3 * HOUR, 'hello@acme.test', { from: 'partner@company.test', fromName: 'Partner' })
  inbound(world, 'ws_acme', 'in_4', NOW - 40 * DAY, 'old@acme.test', { subject: 'Ancient' })
  inbound(world, 'ws_acme', 'in_news', NOW - HOUR, 'editor@news.acme.test')
  inbound(world, 'ws_other', 'in_other', NOW - HOUR, 'support@acme.test', { domain: 'acme.test' })
  const ada = world.browser()
  expect((await ada.signIn(ADMIN_WORLD.ADA)).status).toBe(200)
  return { world, ada }
}

const get = (browser: Browser, path: string, query: Record<string, string | number> = {}) => {
  const search = new URLSearchParams(
    Object.entries(query).map(([name, value]): [string, string] => [name, String(value)]),
  ).toString()
  return browser.call('GET', search ? `${path}?${search}` : path)
}

const codeOf = (answer: AdminCallAnswer): string | undefined => answer.body?.error?.code
const fieldOf = (answer: AdminCallAnswer): string | undefined => answer.body?.error?.field
const ids = (answer: AdminCallAnswer): string[] => answer.body.data.map((entry: { id: string }) => entry.id)
const DOMAIN = (id: string): string => fillPath(ADMIN_API_PATHS.DOMAIN, { id })
const MAILBOXES = (id: string): string => fillPath(ADMIN_API_PATHS.DOMAIN_MAILBOXES, { id })
const MAILBOX = (id: string, address: string): string =>
  fillPath(ADMIN_API_PATHS.DOMAIN_MAILBOX, { id, address })
const RECEIVED = (id: string): string => fillPath(ADMIN_API_PATHS.DOMAIN_RECEIVED, { id })

describe('the domains workspaces added', () => {
  test('lists every domain, newest first, with its workspace, its records and whether it receives', async () => {
    const { ada } = await seeded()
    const answer = await get(ada, ADMIN_API_PATHS.DOMAINS)
    expect(answer.status).toBe(200)
    expect([ids(answer), answer.body.total]).toEqual([['dom_other', 'dom_news', 'dom_acme'], 3])
    expect(answer.body.data[2]).toEqual({
      id: 'dom_acme',
      name: 'acme.test',
      status: 'verified',
      region: 'eu-west-1',
      workspaceId: 'ws_acme',
      workspaceName: 'Acme Mail',
      records: 3,
      recordsVerified: 2,
      receiving: true,
      createdAt: new Date(NOW - 20 * DAY).toISOString(),
    })
    expect(answer.body.data[1].receiving).toBe(false)
  })

  test('finds a domain by its name, its id, or the name or id of its workspace', async () => {
    const { ada } = await seeded()
    expect(ids(await get(ada, ADMIN_API_PATHS.DOMAINS, { q: 'NEWS' }))).toEqual(['dom_news'])
    expect(ids(await get(ada, ADMIN_API_PATHS.DOMAINS, { q: 'dom_other' }))).toEqual(['dom_other'])
    expect(ids(await get(ada, ADMIN_API_PATHS.DOMAINS, { q: 'acme mail' }))).toEqual(['dom_news', 'dom_acme'])
    expect(ids(await get(ada, ADMIN_API_PATHS.DOMAINS, { q: 'ws_other' }))).toEqual(['dom_other'])
  })

  test('filters domains by state, region, receiving, workspace and time', async () => {
    const { ada } = await seeded()
    expect(ids(await get(ada, ADMIN_API_PATHS.DOMAINS, { status: 'pending' }))).toEqual(['dom_news'])
    expect(ids(await get(ada, ADMIN_API_PATHS.DOMAINS, { region: 'ap-northeast-1' }))).toEqual(['dom_other'])
    expect(ids(await get(ada, ADMIN_API_PATHS.DOMAINS, { receiving: 'no' }))).toEqual(['dom_news'])
    expect(ids(await get(ada, ADMIN_API_PATHS.DOMAINS, { workspace: 'ws_acme' }))).toEqual(['dom_news', 'dom_acme'])
    expect(ids(await get(ada, ADMIN_API_PATHS.DOMAINS, { range: 'week' }))).toEqual(['dom_other', 'dom_news'])
  })

  test('refuses a filter that is not one, naming it', async () => {
    const { ada } = await seeded()
    for (const [name, value] of [
      ['status', 'lost'],
      ['region', 'moon-1'],
      ['receiving', 'maybe'],
      ['workspace', 'w'.repeat(200)],
    ]) {
      const answer = await get(ada, ADMIN_API_PATHS.DOMAINS, { [name]: value })
      expect([name, answer.status, codeOf(answer), fieldOf(answer)]).toEqual([name, 400, CODES.ADMIN_BAD_REQUEST, name])
    }
  })

  test('answers a signed-in admin only', async () => {
    const { world } = await seeded()
    expect(codeOf(await get(world.browser(), ADMIN_API_PATHS.DOMAINS))).toBe(CODES.ADMIN_SIGNED_OUT)
    expect(codeOf(await get(world.browser(), DOMAIN('dom_acme')))).toBe(CODES.ADMIN_SIGNED_OUT)
    expect(codeOf(await get(world.browser(), MAILBOXES('dom_acme')))).toBe(CODES.ADMIN_SIGNED_OUT)
    expect(codeOf(await get(world.browser(), RECEIVED('dom_acme')))).toBe(CODES.ADMIN_SIGNED_OUT)
  })
})

describe('the page of one domain', () => {
  test('holds its setup, its DNS records, its events, its owner and what it sent and received', async () => {
    const { ada } = await seeded()
    const answer = await get(ada, DOMAIN('dom_acme'))
    expect(answer.status).toBe(200)
    const body = answer.body
    expect([body.name, body.workspaceName, body.plan, body.owner]).toEqual([
      'acme.test',
      'Acme Mail',
      'pro',
      { userId: 'u_lin', name: 'Lin Park', email: 'lin@example.com' },
    ])
    expect([body.openTracking, body.clickTracking, body.platformDomainId, body.platformRouteId]).toEqual([
      true,
      false,
      'pd_dom_acme',
      'pr_dom_acme',
    ])
    expect(body.recordList).toEqual(RECORDS)
    expect(body.events.map((event: { id: string }) => event.id)).toEqual(['ev_2', 'ev_1'])
    expect(body.received).toEqual({
      messages: 4,
      mailboxes: 3,
      spam: 1,
      lastAt: new Date(NOW - 3 * HOUR).toISOString(),
    })
    expect([body.keys, body.sentEver, body.sending.totals.sent]).toEqual([1, 40, 40])
  })

  test('a domain nobody has is missing', async () => {
    const { ada } = await seeded()
    const answer = await get(ada, DOMAIN('dom_nobody'))
    expect([answer.status, codeOf(answer)]).toEqual([404, CODES.ADMIN_MISSING])
  })

  test('a domain with the wrong shape gives nothing it does not hold', async () => {
    const { world, ada } = await seeded()
    row(world, 'domains', 'ws_acme', 'dom_shape', NOW - HOUR, { name: 7, records: 'many', events: { at: 'soon' } })
    const answer = await get(ada, DOMAIN('dom_shape'))
    expect(answer.status).toBe(200)
    expect([answer.body.name, answer.body.recordList, answer.body.events, answer.body.receiving]).toEqual(['', [], [], false])
  })
})

describe('the mailboxes of a domain', () => {
  test('are the addresses that received mail there, the latest first, in any case', async () => {
    const { ada } = await seeded()
    const answer = await get(ada, MAILBOXES('dom_acme'))
    expect(answer.status).toBe(200)
    expect(answer.body.total).toBe(3)
    expect(answer.body.data).toEqual([
      {
        address: 'hello@acme.test',
        received: 1,
        spam: 0,
        firstAt: new Date(NOW - 3 * HOUR).toISOString(),
        lastAt: new Date(NOW - 3 * HOUR).toISOString(),
      },
      {
        address: 'support@acme.test',
        received: 2,
        spam: 1,
        firstAt: new Date(NOW - 5 * HOUR).toISOString(),
        lastAt: new Date(NOW - 4 * HOUR).toISOString(),
      },
      {
        address: 'old@acme.test',
        received: 1,
        spam: 0,
        firstAt: new Date(NOW - 40 * DAY).toISOString(),
        lastAt: new Date(NOW - 40 * DAY).toISOString(),
      },
    ])
  })

  test('are searched, filtered by spam and time, and paged', async () => {
    const { ada } = await seeded()
    const addresses = (answer: AdminCallAnswer): string[] =>
      answer.body.data.map((entry: { address: string }) => entry.address)
    expect(addresses(await get(ada, MAILBOXES('dom_acme'), { q: 'SUPP' }))).toEqual(['support@acme.test'])
    expect(addresses(await get(ada, MAILBOXES('dom_acme'), { spam: 'yes' }))).toEqual(['support@acme.test'])
    expect(addresses(await get(ada, MAILBOXES('dom_acme'), { spam: 'no' }))).toEqual(['hello@acme.test', 'old@acme.test'])
    expect(addresses(await get(ada, MAILBOXES('dom_acme'), { range: 'week' }))).toEqual(['hello@acme.test', 'support@acme.test'])
    const paged = await get(ada, MAILBOXES('dom_acme'), { limit: 1, offset: 1 })
    expect([addresses(paged), paged.body.total]).toEqual([['support@acme.test'], 3])
    expect((await get(ada, MAILBOXES('dom_acme'), { spam: 'no', limit: 1 })).body.total).toBe(2)
  })

  test('one mailbox says how much it received, and an address of another domain is missing', async () => {
    const { ada } = await seeded()
    const answer = await get(ada, MAILBOX('dom_acme', 'Support@acme.test'))
    expect(answer.body).toEqual({
      address: 'support@acme.test',
      domainId: 'dom_acme',
      domainName: 'acme.test',
      workspaceId: 'ws_acme',
      workspaceName: 'Acme Mail',
      received: 2,
      spam: 1,
      firstAt: new Date(NOW - 5 * HOUR).toISOString(),
      lastAt: new Date(NOW - 4 * HOUR).toISOString(),
    })
    const quiet = await get(ada, MAILBOX('dom_acme', 'nobody@acme.test'))
    expect([quiet.status, quiet.body.received, quiet.body.lastAt]).toEqual([200, 0, null])
    for (const address of ['editor@news.acme.test', 'support@other.test', 'not-an-address']) {
      const missing = await get(ada, MAILBOX('dom_acme', address))
      expect([address, missing.status, codeOf(missing)]).toEqual([address, 404, CODES.ADMIN_MISSING])
    }
  })
})

describe('the mail a domain received', () => {
  test('lists it newest first with who sent it and what it carried, never its content', async () => {
    const { ada } = await seeded()
    const answer = await get(ada, RECEIVED('dom_acme'))
    expect([ids(answer), answer.body.total]).toEqual([['in_3', 'in_2', 'in_1', 'in_4'], 4])
    expect(answer.body.data[1]).toEqual({
      id: 'in_2',
      receivedAt: new Date(NOW - 4 * HOUR).toISOString(),
      from: 'customer@elsewhere.test',
      fromName: 'A Customer',
      to: 'Support@Acme.test',
      subject: 'Émile wants a refund',
      spam: true,
      size: 2048,
      files: 1,
      truncated: false,
    })
    const text = JSON.stringify(answer.body)
    for (const secret of ['RECEIVED_BODY_TEXT', 'RECEIVED_BODY_HTML', 'FILE_LINK', 'FILE_KEY', 'RECEIPT_NAME', 'PROVIDER_ID']) {
      expect([secret, text.includes(secret)]).toEqual([secret, false])
    }
  })

  test('narrows to one mailbox, searches subject, sender and id, and filters spam, files and time', async () => {
    const { ada } = await seeded()
    expect(ids(await get(ada, RECEIVED('dom_acme'), { mailbox: 'SUPPORT@acme.test' }))).toEqual(['in_2', 'in_1'])
    expect(ids(await get(ada, RECEIVED('dom_acme'), { q: 'émile' }))).toEqual(['in_2'])
    expect(ids(await get(ada, RECEIVED('dom_acme'), { q: 'ÉMILE' }))).toEqual(['in_2'])
    expect(ids(await get(ada, RECEIVED('dom_acme'), { q: 'partner' }))).toEqual(['in_3'])
    expect(ids(await get(ada, RECEIVED('dom_acme'), { q: 'in_4' }))).toEqual(['in_4'])
    expect(ids(await get(ada, RECEIVED('dom_acme'), { spam: 'yes' }))).toEqual(['in_2'])
    expect(ids(await get(ada, RECEIVED('dom_acme'), { files: 'no', spam: 'no' }))).toEqual(['in_3', 'in_1', 'in_4'])
    expect(ids(await get(ada, RECEIVED('dom_acme'), { range: 'week' }))).toEqual(['in_3', 'in_2', 'in_1'])
    const elsewhere = await get(ada, RECEIVED('dom_acme'), { mailbox: 'editor@news.acme.test' })
    expect([elsewhere.status, codeOf(elsewhere)]).toEqual([404, CODES.ADMIN_MISSING])
  })

  test('mail of another domain or another workspace is never in it', async () => {
    const { ada } = await seeded()
    const all = ids(await get(ada, RECEIVED('dom_acme'), { limit: 100 }))
    expect(all.includes('in_news') || all.includes('in_other')).toBe(false)
    expect(ids(await get(ada, RECEIVED('dom_news')))).toEqual(['in_news'])
  })

  test('mailboxes and mail are read along the index of a workspace by age', async () => {
    const { world } = await seeded()
    const plan = (sql: string, values: unknown[]): string =>
      world.db.raw
        .query(`EXPLAIN QUERY PLAN ${sql}`)
        .all(...(values as string[]))
        .map((step) => (step as { detail: string }).detail)
        .join(' | ')
    expect(plan(`${ADMIN_SQL.RECEIVED} WHERE ${ADMIN_SQL.MAILBOX_SCOPE}${ADMIN_SQL.RECEIVED_ORDER}`, ['ws_acme', 'acme.test', 25, 0])).toContain('dashboard_rows_recent')
    expect(plan(`${ADMIN_SQL.MAILBOXES} WHERE ${ADMIN_SQL.MAILBOX_SCOPE}${ADMIN_SQL.MAILBOX_GROUP}`, ['ws_acme', 'acme.test'])).toContain('dashboard_rows_recent')
  })
})
