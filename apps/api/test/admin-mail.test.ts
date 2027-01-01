import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from 'bun:test'
import { ADMIN_LOG_EVENTS } from '#api/constants/admin'
import { ADMIN_WORLD } from '#api/constants/admin-world'
import { APP_PATHS } from '#api/constants/app-paths'
import { DASHBOARD_PLATFORM_TAG_LETTER } from '#api/constants/dashboard-platform'
import { DASHBOARD_CODE_LETTER, DASHBOARD_CODE_SLOT } from '#api/constants/dashboard-system-mail'
import { forgetAdminAccessKeys } from '#api/lib/admin/access-keys'
import { adminPortsFor } from '#api/lib/admin/mail'
import { adminMailKeeper } from '#api/lib/admin/mail-keeper'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { systemBrandOf, systemLetterBody } from '#api/lib/dashboard/system-mail'
import { mailKeptBy } from '#api/lib/dashboard/system-mail-keep'
import { keptSystemMail } from '#api/lib/dashboard/system-mail-log'
import { accessTeam, adminWorld } from '#api/testing/admin-world'
import { fakePlatform } from '#api/testing/fake-platform'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { AdminEnv } from '#api/types/interfaces/admin'
import type { DashboardSystemMail } from '#api/types/interfaces/dashboard'

const { ADA, EVE } = ADMIN_WORLD
const OWNER = 'nm_live_owner_key_for_the_admin_mail_tests'
const FROM = 'No reply <no-reply@mail.example.test>'
const SUPPORT = 'support@example.test'
const SITE = 'https://site.example.test'
const MAIL: AdminEnv = {
  NEXTMAIL_API_KEY: OWNER,
  MAIL_FROM: FROM,
  SUPPORT_EMAIL: SUPPORT,
  APP_URL: `${SITE}/`,
}

const access = await accessTeam()
const realFetch = globalThis.fetch

beforeEach(() => {
  forgetAdminAccessKeys()
  globalThis.fetch = mock(async () => Response.json(access.published)) as unknown as typeof fetch
  spyOn(console, 'warn').mockImplementation(() => {})
  spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  globalThis.fetch = realFetch
  mock.restore()
  forgetAdminAccessKeys()
})

const wired = (env: AdminEnv = MAIL) => {
  const platform = fakePlatform(OWNER)
  const world = adminWorld({
    token: access.valid,
    env,
    ports: (made) => adminPortsFor(made, { fetcher: platform.fetcher }),
  })
  return { ...world, platform }
}

describe('the mail the admin sign-in sends', () => {
  test('the code leaves through the product mail port, as the product sign-in letter, with the support address to reply to', async () => {
    const { browser, platform, rows } = wired()
    const ada = browser()
    const asked = await ada.askCode(ADA)
    expect(asked.status).toBe(200)
    expect(platform.state.emails).toHaveLength(1)
    const [sent] = platform.state.emails
    const body = sent?.body as Record<string, any>
    const code = /\b(\d{6})\b/.exec(body.text ?? '')?.[1] ?? ''
    expect(code).toMatch(/^\d{6}$/)
    const letter = await systemLetterBody(DASHBOARD_CODE_LETTER, systemBrandOf({ appUrl: SITE }), {
      [DASHBOARD_CODE_SLOT]: code,
    })
    expect(body.from).toBe(FROM)
    expect([body.to].flat()).toEqual([ADA])
    expect(body.replyTo).toBe(SUPPORT)
    expect(body.subject).toBe(letter.subject)
    expect(body.text).toBe(letter.text)
    expect(body.html).toBe(letter.html)
    expect(body.html).toContain(`${SITE}${APP_PATHS.BRAND_LOGO}`)
    expect(sent?.key).toBe(OWNER)
    const done = await ada.enterCode(ADA, code)
    expect(done.status).toBe(200)
    const kept = rows('dashboard_rows') as { id: string; collection: string; data: string }[]
    expect(kept.map(({ collection }) => collection)).toEqual(['system_mails'])
    expect(JSON.stringify(kept)).not.toContain(code)
    expect(JSON.parse(kept[0]!.data)).toMatchObject({
      to: ADA,
      letter: DASHBOARD_CODE_LETTER.id,
      outcome: 'sent',
      providerId: expect.any(String),
    })
    expect(body.tags[DASHBOARD_PLATFORM_TAG_LETTER]).toBe(kept[0]!.id)
    expect(body.tracking).toEqual({ opens: true, clicks: true })
  })

  test('a letter of the admin is kept as the product keeps one, a refusal too', async () => {
    const letter = await systemLetterBody(DASHBOARD_CODE_LETTER, systemBrandOf({ appUrl: SITE }), {
      [DASHBOARD_CODE_SLOT]: '481920',
    })
    const mail: DashboardSystemMail = { to: 'Ada@Example.test', replyTo: SUPPORT, ...letter }
    const rowsAfter = async (accepted: boolean, isAdmin: boolean): Promise<unknown[]> => {
      const db = sqliteD1()
      let now = 1_798_000_000_000
      const clock = { now: () => (now += 5), id: (prefix: string) => `${prefix}_1` }
      const send = async () => ({
        accepted,
        detail: accepted ? '' : 'No such sender https://x.test/?token=abc.def',
        ...(accepted ? { providerId: 'email_1' } : {}),
      })
      const kept = isAdmin
        ? mailKeptBy(send, adminMailKeeper(db), {}, clock)
        : keptSystemMail(send, d1DashboardStore(db), {}, clock)
      expect((await kept(mail)).accepted).toBe(accepted)
      const held = db.raw.query('SELECT * FROM dashboard_rows').all() as { data: string }[]
      return held.map((row) => ({ ...row, data: JSON.parse(row.data) }))
    }
    for (const accepted of [true, false]) {
      const byAdmin = await rowsAfter(accepted, true)
      expect(byAdmin).toHaveLength(1)
      expect(byAdmin).toEqual(await rowsAfter(accepted, false))
    }
  })

  test('the code leaves even when the log cannot be written', async () => {
    const platform = fakePlatform(OWNER)
    const broken = {
      prepare: () => {
        throw new Error('the database is busy')
      },
      batch: async () => [],
    } as unknown as NonNullable<AdminEnv['DB']>
    const ports = adminPortsFor({ ...MAIL, DB: broken }, { fetcher: platform.fetcher })
    const letter = await systemLetterBody(DASHBOARD_CODE_LETTER, systemBrandOf({ appUrl: SITE }), {
      [DASHBOARD_CODE_SLOT]: '481920',
    })
    expect((await ports.mail?.({ to: ADA, ...letter }))?.accepted).toBe(true)
    expect(platform.state.emails).toHaveLength(1)
  })

  test('an unlisted address reaches the platform with nothing', async () => {
    const { browser, platform } = wired()
    expect((await browser().askCode(EVE)).status).toBe(200)
    expect(platform.state.emails).toEqual([])
    expect(platform.state.calls).toEqual([])
  })

  test('a platform that refuses the letter changes nothing in the answer and is logged as an error', async () => {
    const { browser, platform } = wired()
    const errors = spyOn(console, 'error').mockImplementation(() => {})
    platform.state.down = true
    const asked = await browser().askCode(ADA)
    expect(asked.status).toBe(200)
    expect(asked.body).toEqual({ success: true })
    expect(platform.state.emails).toEqual([])
    expect(errors.mock.calls.map((call) => call[1])).toContain(ADMIN_LOG_EVENTS.CODE_UNSENT)
  })

  test('without a key or a sender there is no mail port, and without a site the letter has no pictures', () => {
    expect(adminPortsFor({ ...MAIL, NEXTMAIL_API_KEY: undefined }).mail).toBeNull()
    expect(adminPortsFor({ ...MAIL, NEXTMAIL_API_KEY: '  ' }).mail).toBeNull()
    expect(adminPortsFor({ ...MAIL, MAIL_FROM: undefined }).mail).toBeNull()
    expect(adminPortsFor({ ...MAIL, MAIL_FROM: '' }).mail).toBeNull()
    expect(adminPortsFor({}).mail).toBeNull()
    expect(typeof adminPortsFor(MAIL).mail).toBe('function')
    expect(adminPortsFor(MAIL).appUrl).toBe(SITE)
    expect(adminPortsFor({ ...MAIL, APP_URL: undefined }).appUrl).toBeNull()
  })

  test('the letter leaves with the owner key, whatever else the Worker was handed', async () => {
    const platform = fakePlatform(OWNER)
    const everything = {
      ...MAIL,
      SELF_HOSTED: 'on',
      AUTH_SECRET: 'a-product-secret-that-must-not-matter-0123456789',
      PLATFORM_TENANCY: 'shared',
    } as AdminEnv
    const ports = adminPortsFor(everything, { fetcher: platform.fetcher })
    const sent = await ports.mail?.({ to: ADA, subject: 'A subject', text: 'A text' })
    expect(sent?.accepted).toBe(true)
    expect(platform.state.emails).toHaveLength(1)
    expect(platform.state.calls.map((call) => call.key)).toEqual([OWNER])
  })
})
