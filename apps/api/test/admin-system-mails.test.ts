import { afterEach, beforeEach, describe, expect, mock, setSystemTime, spyOn, test } from 'bun:test'
import { ADMIN_API_PATHS } from '#api/constants/admin-api-paths'
import { ADMIN_ERROR_CODES } from '#api/constants/admin-contract'
import { ADMIN_SQL, ADMIN_SYSTEM_MAIL_EVENTS_MAX } from '#api/constants/admin-data'
import { ADMIN_WORLD } from '#api/constants/admin-world'
import { fillPath } from '#api/constants/paths'
import { forgetAdminAccessKeys } from '#api/lib/admin/access-keys'
import { accessTeam, adminWorld } from '#api/testing/admin-world'
import type { AdminCallAnswer } from '#api/types/interfaces/admin-world'

const access = await accessTeam()
const realFetch = globalThis.fetch
const HOUR = 3_600_000
const DAY = 24 * HOUR
const NOW = Date.UTC(2026, 11, 13, 12, 0, 0)

type World = ReturnType<typeof adminWorld>
type Browser = ReturnType<World['browser']>

beforeEach(() => {
  forgetAdminAccessKeys()
  setSystemTime(new Date(NOW))
  globalThis.fetch = mock(async () => Response.json(access.published)) as unknown as typeof fetch
  spyOn(console, 'warn').mockImplementation(() => undefined)
  spyOn(console, 'error').mockImplementation(() => undefined)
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

const mail = (world: World, id: string, createdAt: number, data: Record<string, unknown> = {}): void =>
  row(world, 'system_mails', '_', id, createdAt, {
    letter: 'sign-in-code',
    to: 'ada@example.com',
    replyTo: null,
    subject: '•••••• is your code',
    text: 'Your code is ••••••',
    html: '<p>Your code is <b>••••••</b></p>',
    outcome: 'sent',
    failure: null,
    providerId: `email_${id}`,
    sent: 1,
    delivered: 0,
    delayed: 0,
    bounced: 0,
    complained: 0,
    failed: 0,
    suppressed: 0,
    opens: 0,
    clicks: 0,
    lastEventAt: null,
    ...data,
  })

const seeded = async (): Promise<{ world: World; ada: Browser }> => {
  const world = adminWorld({
    token: await access.tokenFor({ expiresIn: '48h' }),
    admins: [ADMIN_WORLD.ADA],
  })
  mail(world, 'sml_1', NOW - HOUR, { delivered: 1, opens: 3, clicks: 2, lastEventAt: NOW - 60_000 })
  mail(world, 'sml_2', NOW - 2 * HOUR, { to: 'grace@example.com', letter: 'invitation', subject: 'Join Analytical Engines', delivered: 1 })
  mail(world, 'sml_3', NOW - 3 * HOUR, { to: 'bounce@example.com', bounced: 1 })
  mail(world, 'sml_4', NOW - 4 * HOUR, { outcome: 'refused', failure: 'The domain is not verified', sent: 0, providerId: null })
  mail(world, 'sml_5', NOW - 5 * HOUR, { outcome: 'sending', sent: 0, providerId: null })
  mail(world, 'sml_old', NOW - 40 * DAY)
  const at = (minutes: number): number => NOW - minutes * 60_000
  const event = (id: string, type: string, when: number, data: Record<string, unknown> = {}): void =>
    row(world, 'system_mail_events', 'sml_1', id, when, { type, at: when, ...data })
  event('evt_1', 'email.delivered', at(50))
  event('evt_2', 'email.opened', at(40), { client: 'Apple Mail', device: 'iPhone', city: 'Pristina', first: true })
  event('evt_3', 'email.clicked', at(30), { url: 'https://app.opensend.sh/reset?token=••••••', label: 'Choose a password' })
  event('evt_4', 'email.clicked', at(20), { url: 'https://app.opensend.sh/reset?token=••••••' })
  row(world, 'system_mail_events', 'sml_2', 'evt_other', at(10), { type: 'email.opened', at: at(10) })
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

const listOf = (browser: Browser, query: Record<string, string | number> = {}) =>
  get(browser, ADMIN_API_PATHS.SYSTEM_MAILS, query)

const ids = (answer: AdminCallAnswer): string[] =>
  answer.body.data.map((entry: { id: string }) => entry.id)

const planOf = (world: World, sql: string, values: (string | number)[]): string =>
  world.db.raw
    .query(`EXPLAIN QUERY PLAN ${sql}`)
    .all(...values)
    .map((step) => (step as { detail: string }).detail)
    .join(' | ')

describe('the platform’s own mail in the admin', () => {
  test('is listed newest first, with one status read from what happened', async () => {
    const { ada } = await seeded()
    const answer = await listOf(ada)
    expect(answer.status).toBe(200)
    expect(answer.body.total).toBe(6)
    expect(ids(answer)).toEqual(['sml_1', 'sml_2', 'sml_3', 'sml_4', 'sml_5', 'sml_old'])
    expect(answer.body.data.map((entry: { status: string }) => entry.status)).toEqual([
      'clicked',
      'delivered',
      'bounced',
      'refused',
      'sending',
      'sent',
    ])
    expect(answer.body.data[0]).toMatchObject({ to: 'ada@example.com', opens: 3, clicks: 2, letter: 'sign-in-code' })
  })

  test('is searched, filtered by letter, by what happened, by person and by time, and paged', async () => {
    const { ada } = await seeded()
    expect(ids(await listOf(ada, { q: 'GRACE@' }))).toEqual(['sml_2'])
    expect(ids(await listOf(ada, { q: 'analytical' }))).toEqual(['sml_2'])
    expect(ids(await listOf(ada, { q: 'email_sml_3' }))).toEqual(['sml_3'])
    expect(ids(await listOf(ada, { letter: 'invitation' }))).toEqual(['sml_2'])
    expect(ids(await listOf(ada, { happened: 'clicked' }))).toEqual(['sml_1'])
    expect(ids(await listOf(ada, { happened: 'delivered' }))).toEqual(['sml_1', 'sml_2'])
    expect(ids(await listOf(ada, { happened: 'failed' }))).toEqual(['sml_4'])
    expect(ids(await listOf(ada, { recipient: 'Grace@Example.com' }))).toEqual(['sml_2'])
    const today = await listOf(ada, { range: 'custom', from: '2026-12-13', to: '2026-12-13' })
    expect(ids(today)).toContain('sml_1')
    expect(ids(today)).not.toContain('sml_old')
    expect(ids(await listOf(ada, { limit: 2, offset: 2 }))).toEqual(['sml_3', 'sml_4'])
    const refused = await listOf(ada, { happened: 'nothing' })
    expect(refused.status).toBe(400)
    expect(refused.body.error.field).toBe('happened')
  })

  test('opens one email with the copy that was kept, its counts, its events and its links', async () => {
    const { ada } = await seeded()
    const answer = await get(ada, fillPath(ADMIN_API_PATHS.SYSTEM_MAIL, { id: 'sml_1' }))
    expect(answer.status).toBe(200)
    expect(answer.body).toMatchObject({
      id: 'sml_1',
      status: 'clicked',
      providerId: 'email_sml_1',
      html: '<p>Your code is <b>••••••</b></p>',
      counts: { sent: 1, delivered: 1, opens: 3, clicks: 2 },
      links: [{ url: 'https://app.opensend.sh/reset?token=••••••', label: 'Choose a password', clicks: 2 }],
    })
    expect(answer.body.events.map((entry: { id: string }) => entry.id)).toEqual(['evt_4', 'evt_3', 'evt_2', 'evt_1'])
    expect(answer.body.events[2]).toMatchObject({ client: 'Apple Mail', city: 'Pristina', first: true })
    const missing = await get(ada, fillPath(ADMIN_API_PATHS.SYSTEM_MAIL, { id: 'sml_nope' }))
    expect(missing.status).toBe(404)
    expect(missing.body.error.code).toBe(ADMIN_ERROR_CODES.ADMIN_MISSING)
  })

  test('is closed to anyone who is not a signed-in admin', async () => {
    const { world } = await seeded()
    const answer = await listOf(world.browser())
    expect(answer.body.error.code).toBe(ADMIN_ERROR_CODES.ADMIN_SIGNED_OUT)
  })

  test('is read along indexes, with nothing sorted by hand', async () => {
    const { world } = await seeded()
    const list = planOf(
      world,
      `${ADMIN_SQL.SYSTEM_MAILS} WHERE ${ADMIN_SQL.SYSTEM_MAIL_SCOPE}${ADMIN_SQL.SYSTEM_MAILS_ORDER}`,
      [25, 0],
    )
    expect(list).toContain('dashboard_rows_recent')
    expect(list).not.toContain('TEMP B-TREE')
    const events = planOf(world, ADMIN_SQL.SYSTEM_MAIL_EVENTS, ['sml_1', ADMIN_SYSTEM_MAIL_EVENTS_MAX])
    expect(events).toContain('dashboard_rows_recent')
    expect(events).not.toContain('TEMP B-TREE')
    const one = planOf(world, ADMIN_SQL.SYSTEM_MAIL, ['sml_1'])
    expect(one).toContain('dashboard_rows_key')
  })
})
