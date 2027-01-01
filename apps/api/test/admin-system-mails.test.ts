import { afterEach, beforeEach, describe, expect, mock, setSystemTime, spyOn, test } from 'bun:test'
import { ADMIN_API_PATHS } from '#api/constants/admin-api-paths'
import { ADMIN_ERROR_CODES, ADMIN_SYSTEM_MAIL_HAPPENINGS } from '#api/constants/admin-contract'
import { ADMIN_SQL, ADMIN_SYSTEM_MAIL_EVENTS_MAX } from '#api/constants/admin-data'
import { ADMIN_WORLD } from '#api/constants/admin-world'
import { DASHBOARD_SYSTEM_LETTER_SAMPLES } from '#api/constants/dashboard-system-mail'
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
    aboutWorkspaceId: null,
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
  mail(world, 'sml_2', NOW - 2 * HOUR, { to: 'grace@example.com', letter: 'invitation', subject: 'Join Analytical Engines', delivered: 1, aboutWorkspaceId: 'ws_engines' })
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
  row(world, 'workspaces', 'ws_engines', 'ws_engines', NOW - 90 * DAY, { name: 'Analytical Engines' })
  const ada = world.browser()
  expect((await ada.signIn(ADMIN_WORLD.ADA)).status).toBe(200)
  return { world, ada }
}

const notice = (world: World, id: string, data: Record<string, unknown>, workspaceId = 'ws_engines'): void =>
  row(world, 'notices', workspaceId, id, NOW - HOUR, {
    kind: 'renewal_ahead',
    to: '',
    values: { at: String(NOW + 9 * DAY) },
    dueAt: null,
    tries: 0,
    outcome: 'waiting',
    ...data,
  })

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
    expect(ids(await listOf(ada, { happened: 'problem' }))).toEqual(['sml_3', 'sml_4'])
    expect(ids(await listOf(ada, { recipient: 'Grace@Example.com' }))).toEqual(['sml_2'])
    expect(ids(await listOf(ada, { workspace: 'ws_engines' }))).toEqual(['sml_2'])
    expect(ids(await listOf(ada, { workspace: 'ws_other' }))).toEqual([])
    const today = await listOf(ada, { range: 'custom', from: '2026-12-13', to: '2026-12-13' })
    expect(ids(today)).toContain('sml_1')
    expect(ids(today)).not.toContain('sml_old')
    expect(ids(await listOf(ada, { limit: 2, offset: 2 }))).toEqual(['sml_3', 'sml_4'])
    const refused = await listOf(ada, { happened: 'nothing' })
    expect(refused.status).toBe(400)
    expect(refused.body.error.field).toBe('happened')
  })

  test('is found by a word of its subject, however it is written', async () => {
    const { world, ada } = await seeded()
    mail(world, 'sml_eclair', NOW - 10 * HOUR, { subject: 'Your invitation to Éclair Österreich' })
    row(world, 'system_mail_events', 'sml_eclair', 'evt_eclair', NOW - 9 * HOUR, { type: 'email.opened', at: NOW - 9 * HOUR })
    for (const q of ['éclair', 'Éclair', 'ÉCLAIR', 'österreich']) {
      expect([q, ids(await listOf(ada, { q }))]).toEqual([q, ['sml_eclair']])
      expect([q, ids(await get(ada, ADMIN_API_PATHS.SYSTEM_MAIL_EVENTS, { q }))]).toEqual([q, ['evt_eclair']])
    }
  })

  test('an email the platform took is not refused, even when its answer never came', async () => {
    const { world, ada } = await seeded()
    const late = { outcome: 'refused', failure: 'The operation timed out.', providerId: null, lastEventAt: NOW - HOUR }
    mail(world, 'sml_late', NOW - 6 * HOUR, { ...late, sent: 1 })
    mail(world, 'sml_read', NOW - 7 * HOUR, { ...late, sent: 1, delivered: 1, opens: 2 })
    mail(world, 'sml_lost', NOW - 8 * HOUR, { ...late, sent: 0, lastEventAt: null })
    const held = Object.fromEntries(
      (await listOf(ada)).body.data.map((entry: { id: string; status: string }) => [entry.id, entry.status]),
    )
    expect(held).toMatchObject({ sml_late: 'sent', sml_read: 'opened', sml_lost: 'refused', sml_4: 'refused' })
    const reasonOf = async (id: string) =>
      (await get(ada, fillPath(ADMIN_API_PATHS.SYSTEM_MAIL, { id }))).body.failure
    expect(await reasonOf('sml_read')).toBeNull()
    expect(await reasonOf('sml_lost')).toBe('The operation timed out.')
    expect(ids(await listOf(ada, { happened: 'failed' }))).toEqual(['sml_4', 'sml_lost'])
    const { totals } = (await get(ada, ADMIN_API_PATHS.SYSTEM_MAILS_SUMMARY, { range: 'week' })).body
    expect(totals).toMatchObject({ emails: 6, opened: 2, failed: 2, problem: 3 })
  })

  test('counts an email with two problems once, and a try that never left as no email sent', async () => {
    const { world, ada } = await seeded()
    mail(world, 'sml_twice', NOW - 6 * HOUR, { bounced: 1, suppressed: 1, letter: 'payment-failed' })
    for (const turn of [1, 2, 3, 4, 5]) {
      mail(world, `sml_try_${turn}`, NOW - 7 * HOUR, { outcome: 'refused', letter: 'plan-ended', sent: 0, providerId: null })
    }
    const { body } = await get(ada, ADMIN_API_PATHS.SYSTEM_MAILS_SUMMARY, { range: 'week' })
    expect(body.totals).toMatchObject({ emails: 5, bounced: 2, suppressed: 1, failed: 6, problem: 8 })
    expect(body.letters.find((entry: { letter: string }) => entry.letter === 'payment-failed')).toMatchObject({ emails: 1, problem: 1 })
    expect(body.letters.find((entry: { letter: string }) => entry.letter === 'plan-ended')).toMatchObject({ emails: 0, problem: 5, lastAt: null })
  })

  test('names a link by the words most people clicked', async () => {
    const { world, ada } = await seeded()
    const click = (id: string, label: string | null): void =>
      row(world, 'system_mail_events', 'sml_2', id, NOW - 2 * HOUR, {
        type: 'email.clicked',
        at: NOW - 2 * HOUR,
        url: 'https://invoice.stripe.com/••••••',
        label,
      })
    click('evt_a', 'KL7QH2-0005')
    click('evt_b', 'Confirm the payment')
    click('evt_c', 'Confirm the payment')
    for (const id of ['evt_d', 'evt_e', 'evt_f']) click(id, null)
    const { clicks } = (await get(ada, ADMIN_API_PATHS.SYSTEM_MAILS_SUMMARY, { range: 'week' })).body
    expect(clicks[0]).toMatchObject({ letter: 'invitation', label: 'Confirm the payment', clicks: 6 })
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

  test('says which workspace a letter was about, in the list and on its page', async () => {
    const { world, ada } = await seeded()
    const engines = { id: 'ws_engines', name: 'Analytical Engines' }
    mail(world, 'sml_closed', NOW - 30 * HOUR, { aboutWorkspaceId: 'ws_closed' })
    const answer = await listOf(ada)
    const held = Object.fromEntries(
      answer.body.data.map((entry: { id: string; workspace: unknown }) => [entry.id, entry.workspace]),
    )
    expect(held).toMatchObject({ sml_1: null, sml_2: engines, sml_closed: { id: 'ws_closed', name: null } })
    const one = await get(ada, fillPath(ADMIN_API_PATHS.SYSTEM_MAIL, { id: 'sml_2' }))
    expect(one.body.workspace).toEqual(engines)
  })

  test('is summed up for a time and the time before it: by day, by letter, by link and by mail app', async () => {
    const { world, ada } = await seeded()
    mail(world, 'sml_before', NOW - 9 * DAY, { delivered: 1, opens: 1 })
    mail(world, 'sml_week', NOW - 3 * DAY, { delivered: 1, delayed: 2, opens: 1, complained: 1 })
    mail(world, 'sml_first', NOW - 5 * DAY, { letter: 'access-ended' })
    const event = (id: string, mailId: string, type: string, data: Record<string, unknown>): void =>
      row(world, 'system_mail_events', mailId, id, NOW - 2 * HOUR, { type, at: NOW - 2 * HOUR, ...data })
    event('evt_5', 'sml_2', 'email.clicked', { url: 'https://app.opensend.sh/invitation', label: 'Join' })
    event('evt_6', 'sml_2', 'email.opened', { client: 'Apple Mail' })
    event('evt_7', 'sml_2', 'email.opened', { client: 'Apple Mail' })
    event('evt_8', 'sml_2', 'email.clicked', { url: null })
    notice(world, 'ntc_1', { dueAt: NOW + DAY })
    notice(world, 'ntc_2', { dueAt: NOW + 2 * DAY })
    notice(world, 'ntc_3', { outcome: 'given_up', tries: 5 })
    notice(world, 'ntc_4', { outcome: 'sent', tries: 1 })
    notice(world, 'ntc_look', { kind: 'card_expiring', values: {}, dueAt: NOW + 300_000 })

    const answer = await get(ada, ADMIN_API_PATHS.SYSTEM_MAILS_SUMMARY, { range: 'week' })
    expect(answer.status).toBe(200)
    const { body } = answer
    expect(body.totals).toEqual({
      emails: 6,
      delivered: 3,
      opened: 2,
      clicked: 1,
      delayed: 1,
      bounced: 1,
      complained: 1,
      suppressed: 0,
      failed: 1,
      problem: 3,
    })
    expect(body.before).toMatchObject({ emails: 1, delivered: 1, opened: 1, clicked: 0 })
    expect(body.days).toHaveLength(7)
    expect(body.days.at(-1)).toMatchObject({ day: '2026-12-13', emails: 4, delivered: 2, clicked: 1, problem: 2 })
    expect(body.days.at(-4)).toMatchObject({ day: '2026-12-10', emails: 1, complained: 1 })
    expect(body.days[0]).toMatchObject({ day: '2026-12-07', emails: 0, opened: 0 })
    expect(body.letters).toEqual([
      expect.objectContaining({ letter: 'sign-in-code', emails: 4, opened: 2, clicked: 1, lastAt: new Date(NOW - HOUR).toISOString() }),
      expect.objectContaining({ letter: 'access-ended', emails: 1, delivered: 0 }),
      expect.objectContaining({ letter: 'invitation', emails: 1, delivered: 1, opened: 0 }),
    ])
    expect(body.clicks).toEqual([
      {
        letter: 'sign-in-code',
        url: 'https://app.opensend.sh/reset',
        label: 'Choose a password',
        clicks: 2,
        lastAt: new Date(NOW - 20 * 60_000).toISOString(),
      },
      expect.objectContaining({ letter: 'invitation', url: 'https://app.opensend.sh/invitation', clicks: 1 }),
    ])
    expect(body.readers).toEqual([
      { id: 'Apple Mail', count: 2 },
      { id: 'unknown', count: 1 },
    ])
    expect(body).toMatchObject({ waiting: 2, givenUp: 1 })
  })

  test('agrees with its own filters: each number of the summary is the length of the list behind it', async () => {
    const { ada } = await seeded()
    const time = { range: 'year' }
    const { totals } = (await get(ada, ADMIN_API_PATHS.SYSTEM_MAILS_SUMMARY, time)).body
    const all = await listOf(ada, time)
    const refused = all.body.data.filter((entry: { status: string }) => entry.status === 'refused')
    expect(totals.emails).toBe(all.body.total - refused.length)
    for (const happened of Object.values(ADMIN_SYSTEM_MAIL_HAPPENINGS)) {
      const list = await listOf(ada, { ...time, happened })
      expect([happened, totals[happened]]).toEqual([happened, list.body.total])
    }
  })

  test('is zeros, never a gap, while nothing was sent', async () => {
    const world = adminWorld({ token: await access.tokenFor({ expiresIn: '48h' }), admins: [ADMIN_WORLD.ADA] })
    const ada = world.browser()
    await ada.signIn(ADMIN_WORLD.ADA)
    const { body } = await get(ada, ADMIN_API_PATHS.SYSTEM_MAILS_SUMMARY, { range: 'month' })
    expect(body.days).toHaveLength(30)
    expect(new Set(Object.values(body.totals))).toEqual(new Set([0]))
    expect(body).toMatchObject({ letters: [], clicks: [], readers: [], waiting: 0, givenUp: 0 })
  })

  test('lists what happened to every mail, newest first, each with the mail it happened to', async () => {
    const { ada } = await seeded()
    const feed = (query: Record<string, string | number> = {}) =>
      get(ada, ADMIN_API_PATHS.SYSTEM_MAIL_EVENTS, query)
    const all = await feed()
    expect(all.status).toBe(200)
    expect(all.body.total).toBe(5)
    expect(ids(all)).toEqual(['evt_other', 'evt_4', 'evt_3', 'evt_2', 'evt_1'])
    expect(all.body.data[2]).toMatchObject({
      type: 'email.clicked',
      label: 'Choose a password',
      mail: { id: 'sml_1', to: 'ada@example.com', letter: 'sign-in-code', subject: '•••••• is your code' },
    })
    expect(ids(await feed({ happened: 'clicked' }))).toEqual(['evt_4', 'evt_3'])
    expect(ids(await feed({ happened: 'problem' }))).toEqual([])
    expect(ids(await feed({ q: 'GRACE@' }))).toEqual(['evt_other'])
    expect(ids(await feed({ q: '/reset' }))).toEqual(['evt_4', 'evt_3'])
    expect(ids(await feed({ q: 'sml_2' }))).toEqual(['evt_other'])
    expect(ids(await feed({ limit: 2, offset: 1 }))).toEqual(['evt_4', 'evt_3'])
    expect(ids(await feed({ range: 'custom', from: '2026-12-12', to: '2026-12-12' }))).toEqual([])
    expect((await feed({ happened: 'nothing' })).body.error.field).toBe('happened')
  })

  test('shows every letter as it looks, with what became of it, and no letter nobody wrote', async () => {
    const { ada } = await seeded()
    const letter = (id: string, query = {}) =>
      get(ada, fillPath(ADMIN_API_PATHS.SYSTEM_MAIL_LETTER, { id }), query)
    for (const sample of DASHBOARD_SYSTEM_LETTER_SAMPLES) {
      const answer = await letter(sample.letter.id)
      expect([sample.letter.id, answer.status]).toEqual([sample.letter.id, 200])
      expect(answer.body.subject).not.toContain('{{')
      expect(answer.body.html).not.toContain('{{')
      expect(answer.body.text).not.toContain('{{')
    }
    const { body } = await letter('invitation', { range: 'week' })
    expect(body).toMatchObject({ letter: 'invitation', emails: 1, delivered: 1, opened: 0, lastAt: new Date(NOW - 2 * HOUR).toISOString() })
    expect((await letter('plan-started')).body).toMatchObject({ emails: 0, lastAt: null })
    expect((await letter('no-such-letter')).status).toBe(404)
  })

  test('says what goes out next, what was given up and what was not needed any more', async () => {
    const { world, ada } = await seeded()
    notice(world, 'ntc_late', { dueAt: NOW + 9 * DAY })
    notice(world, 'ntc_soon', { kind: 'payment_failed', to: 'ada@example.com', dueAt: NOW + 60_000, tries: 1 })
    notice(world, 'ntc_closed', { kind: 'card_expiring', dueAt: NOW + 3 * DAY }, 'ws_closed')
    notice(world, 'ntc_failed', { kind: 'plan_started', to: 'grace@example.com', outcome: 'given_up', tries: 5 })
    notice(world, 'ntc_passed', { outcome: 'passed', tries: 1 })
    notice(world, 'ntc_sent', { to: 'ada@example.com', outcome: 'sent', tries: 1 })
    notice(world, 'ntc_told', { outcome: 'sent', tries: 1 })
    notice(world, 'ntc_look', { kind: 'card_expiring', values: {}, dueAt: NOW + 300_000 })
    notice(world, 'ntc_looked', { kind: 'card_expiring', values: {}, outcome: 'passed', tries: 1 })
    const waiting = (query: Record<string, string> = {}) =>
      get(ada, ADMIN_API_PATHS.SYSTEM_MAILS_WAITING, query)
    const next = await waiting()
    expect(next.status).toBe(200)
    expect(next.body.total).toBe(3)
    expect(next.body.data).toEqual([
      expect.objectContaining({ id: 'ntc_soon', letter: 'payment-failed', to: 'ada@example.com', tries: 1, state: 'waiting', dueAt: new Date(NOW + 60_000).toISOString() }),
      expect.objectContaining({ id: 'ntc_closed', letter: 'card-expiring', to: '', workspace: { id: 'ws_closed', name: null } }),
      expect.objectContaining({ id: 'ntc_late', letter: 'renewal-ahead', workspace: { id: 'ws_engines', name: 'Analytical Engines' } }),
    ])
    expect(ids(await waiting({ status: 'given_up' }))).toEqual(['ntc_failed'])
    expect(ids(await waiting({ status: 'passed' }))).toEqual(['ntc_passed'])
    expect(ids(await waiting({ status: 'sent' }))).toEqual(['ntc_sent'])
    expect(ids(await waiting({ workspace: 'ws_closed' }))).toEqual(['ntc_closed'])
    expect(ids(await waiting({ q: 'ANALYTICAL' }))).toEqual(['ntc_soon', 'ntc_late'])
    expect(ids(await waiting({ q: 'ADA@example' }))).toEqual(['ntc_soon'])
    expect(ids(await waiting({ q: 'ws_closed' }))).toEqual(['ntc_closed'])
    expect((await waiting({ q: 'nobody-of-that-name' })).body).toMatchObject({ data: [], total: 0 })
    expect((await waiting({ status: 'lost' })).body.error.field).toBe('status')
  })

  test('is closed to anyone who is not a signed-in admin, on every address', async () => {
    const { world } = await seeded()
    for (const path of [
      ADMIN_API_PATHS.SYSTEM_MAILS,
      ADMIN_API_PATHS.SYSTEM_MAILS_SUMMARY,
      ADMIN_API_PATHS.SYSTEM_MAIL_EVENTS,
      ADMIN_API_PATHS.SYSTEM_MAILS_WAITING,
      fillPath(ADMIN_API_PATHS.SYSTEM_MAIL_LETTER, { id: 'invitation' }),
      fillPath(ADMIN_API_PATHS.SYSTEM_MAIL, { id: 'sml_1' }),
    ]) {
      const answer = await get(world.browser(), path)
      expect([path, answer.body.error.code]).toEqual([path, ADMIN_ERROR_CODES.ADMIN_SIGNED_OUT])
    }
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
    const about = planOf(
      world,
      `${ADMIN_SQL.SYSTEM_MAILS} WHERE ${ADMIN_SQL.SYSTEM_MAIL_SCOPE} AND ${ADMIN_SQL.SYSTEM_MAIL_WORKSPACE}${ADMIN_SQL.SYSTEM_MAILS_ORDER}`,
      ['ws_engines', 25, 0],
    )
    expect(about).toContain('dashboard_rows_mail_about')
    expect(about).not.toContain('TEMP B-TREE')
    const feed = planOf(
      world,
      `${ADMIN_SQL.SYSTEM_MAIL_FEED} WHERE ${ADMIN_SQL.SYSTEM_MAIL_FEED_SCOPE} AND ${ADMIN_SQL.SYSTEM_MAIL_FEED_SINCE}${ADMIN_SQL.SYSTEM_MAIL_FEED_ORDER}`,
      [NOW - DAY, 25, 0],
    )
    expect(feed).toContain('dashboard_rows_age')
    expect(feed).not.toContain('TEMP B-TREE')
    const clicks = planOf(
      world,
      `${ADMIN_SQL.SYSTEM_MAIL_CLICKS} WHERE ${ADMIN_SQL.SYSTEM_MAIL_FEED_SCOPE} AND ${ADMIN_SQL.SYSTEM_MAIL_FEED_SINCE}${ADMIN_SQL.SYSTEM_MAIL_CLICKS_BY}`,
      [NOW - DAY, 25],
    )
    expect(clicks).toContain('dashboard_rows_age')
  })
})
