import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_GLOBAL_SCOPE } from '#api/constants/dashboard'
import { DASHBOARD_SYSTEM_MAIL_KEEP_MS } from '#api/constants/dashboard-emails'
import { DASHBOARD_RESET_LINK_SLOT } from '#api/constants/dashboard-host'
import {
  DASHBOARD_PLATFORM_TAG_LETTER,
  DASHBOARD_PLATFORM_TAG_WORKSPACE,
} from '#api/constants/dashboard-platform'
import {
  DASHBOARD_ACCOUNT_DELETED_LETTER,
  DASHBOARD_CODE_LETTER,
  DASHBOARD_CODE_SLOT,
  DASHBOARD_INVITATION_LETTER,
  DASHBOARD_PASSWORD_RESET_LETTER,
  DASHBOARD_SYSTEM_LETTER_SAMPLES,
  DASHBOARD_SYSTEM_PREVIEW_BRAND,
} from '#api/constants/dashboard-system-mail'
import { DASHBOARD_SYSTEM_SECRET_MASK } from '#api/constants/dashboard-system-mail-log'
import { fillPath } from '#api/constants/paths'
import { tidyOldRows } from '#api/lib/dashboard/housekeeping'
import { dashboardPorts, dashboardPortsFor } from '#api/lib/dashboard/ports'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { slotsIn } from '#api/lib/dashboard/slots'
import { systemLetterBody } from '#api/lib/dashboard/system-mail'
import { forgetSystemMail, keptSystemMail } from '#api/lib/dashboard/system-mail-log'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { fakePlatform } from '#api/testing/fake-platform'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardEnv,
  DashboardStore,
  DashboardSystemMail,
  DashboardTransportResult,
} from '#api/types/interfaces/dashboard'
import { beforeEach, describe, expect, spyOn, test } from 'bun:test'

const ORIGIN = 'http://localhost'
const OWNER = 'nm_live_owner'
const SECRET = 'whsec_platform_mail'
const RESET = 'https://app.opensend.test/reset?token=usr_1.1765.abcdef&lang=en'
const ENV: DashboardEnv = {
  COOKIE_DOMAIN: 'localhost',
  NEXTMAIL_API_KEY: OWNER,
  NEXTMAIL_API_URL: 'https://platform.test',
  NEXTMAIL_WEBHOOK_SECRET: SECRET,
  MAIL_FROM: 'OpenSend <no-reply@opensend.test>',
  API_URL: 'https://api.opensend.test',
  APP_URL: 'https://app.opensend.test/',
  AUTH_SECRET: 'a secret that is long enough to seal with',
}

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(Date.now())),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(Date.now())),
}

const letterTo = async (
  letter: Parameters<typeof systemLetterBody>[0],
  values: Record<string, string>,
  to = 'Ada@Example.com',
): Promise<DashboardSystemMail> => ({
  to,
  ...(await systemLetterBody(letter, DASHBOARD_SYSTEM_PREVIEW_BRAND, values)),
})

const worldOf = (store: DashboardStore, env: DashboardEnv = ENV) => {
  const ports = dashboardPorts()
  const sent: DashboardSystemMail[] = []
  const answers: DashboardTransportResult[] = []
  const send = async (mail: DashboardSystemMail): Promise<DashboardTransportResult> => {
    sent.push(mail)
    return answers.shift() ?? { accepted: true, detail: '', providerId: `email_${sent.length}` }
  }
  const mail = keptSystemMail(send, store, env, ports)
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => null,
    platform: () => null,
  })
  const api = fakePlatform(OWNER)
  const post = async (path: string, payload: unknown, secret = SECRET) => {
    const text = JSON.stringify(payload)
    const answer = await app.fetch(
      new Request(`${ORIGIN}${path}`, {
        method: 'POST',
        headers: await api.signed(secret, text),
        body: text,
      }),
      env,
    )
    return { status: answer.status, body: (await answer.json()) as { outcome?: string } }
  }
  const rows = () => store.findMany('system_mails', 'workspaceId', DASHBOARD_GLOBAL_SCOPE)
  return { mail, sent, answers, post, rows }
}

const eventOf = (id: string, type: string, data: Record<string, unknown>) => ({
  id,
  type,
  createdAt: new Date().toISOString(),
  data,
})

describe('the copy a letter keeps', () => {
  test('masks the sign-in code in the subject, the text and the HTML, and the mail that goes out keeps it', async () => {
    const body = await systemLetterBody(DASHBOARD_CODE_LETTER, DASHBOARD_SYSTEM_PREVIEW_BRAND, {
      [DASHBOARD_CODE_SLOT]: '481920',
    })
    expect(body.letter).toBe(DASHBOARD_CODE_LETTER.id)
    for (const part of [body.subject, body.text, body.html]) expect(part).toContain('481920')
    for (const part of [body.kept.subject, body.kept.text, body.kept.html]) {
      expect(part).not.toContain('481920')
    }
    expect(body.kept.html).toContain(DASHBOARD_SYSTEM_SECRET_MASK)
  })

  test('masks the code of every letter that has one, so a new letter cannot forget to', async () => {
    const coded = DASHBOARD_SYSTEM_LETTER_SAMPLES.filter(({ letter }) => letter.code)
    expect(coded.length).toBeGreaterThan(0)
    for (const { letter, values } of coded) {
      const body = await systemLetterBody(letter, DASHBOARD_SYSTEM_PREVIEW_BRAND, values)
      const codes = slotsIn(letter.code!).flatMap((slot) => values[slot] ?? [])
      expect(codes.length).toBeGreaterThan(0)
      for (const code of codes) {
        expect(body.html).toContain(code)
        for (const part of [body.kept.subject, body.kept.text, body.kept.html]) {
          expect(part).not.toContain(code)
        }
      }
    }
  })

  test('masks the token of a reset link and leaves the rest of the link readable', async () => {
    const body = await systemLetterBody(DASHBOARD_PASSWORD_RESET_LETTER, DASHBOARD_SYSTEM_PREVIEW_BRAND, {
      [DASHBOARD_RESET_LINK_SLOT]: RESET,
    })
    expect(body.text).toContain('usr_1.1765.abcdef')
    for (const part of [body.kept.text, body.kept.html]) {
      expect(part).not.toContain('usr_1.1765.abcdef')
      expect(part).toContain(`token=${DASHBOARD_SYSTEM_SECRET_MASK}`)
      expect(part).toContain('https://app.opensend.test/reset')
    }
  })

  test('keeps a letter with no secret as it was sent', async () => {
    const body = await systemLetterBody(DASHBOARD_INVITATION_LETTER, DASHBOARD_SYSTEM_PREVIEW_BRAND, {
      workspace: 'Analytical Engines',
      inviter: 'Ada',
      link: 'https://app.opensend.test/auth',
    })
    expect(body.kept.subject).toBe(body.subject)
    expect(body.kept.text).toBe(body.text)
    expect(body.kept.html).toBe(body.html)
  })
})

describe.each(Object.entries(STORES))('the record of the platform’s own mail, %s store', (_name, makeStore) => {
  let store: DashboardStore

  beforeEach(() => {
    store = makeStore()
  })

  test('is a line of the log on a server of its own when a letter is refused, with its secret masked', async () => {
    const said = spyOn(console, 'error').mockImplementation(() => undefined)
    const world = worldOf(store, { ...ENV, SELF_HOSTED: 'on' })
    world.answers.push({ accepted: false, detail: `Refused: ${RESET}` })
    const result = await world.mail(await letterTo(DASHBOARD_PASSWORD_RESET_LETTER, { [DASHBOARD_RESET_LINK_SLOT]: RESET }))
    expect(result.accepted).toBe(false)
    expect(await world.rows()).toEqual([])
    const lines = JSON.stringify(said.mock.calls)
    said.mockRestore()
    expect(lines).toContain('system_mail_refused')
    expect(lines).toContain(DASHBOARD_PASSWORD_RESET_LETTER.id)
    expect(lines).toContain(DASHBOARD_SYSTEM_SECRET_MASK)
    expect(lines).not.toContain('usr_1.1765.abcdef')
  })

  test('is written before the mail goes out, tags the mail with its id and settles with the platform’s id', async () => {
    const world = worldOf(store)
    const result = await world.mail(await letterTo(DASHBOARD_CODE_LETTER, { [DASHBOARD_CODE_SLOT]: '481920' }))
    expect(result.accepted).toBe(true)
    const [row] = await world.rows()
    expect(row).toMatchObject({
      letter: DASHBOARD_CODE_LETTER.id,
      to: 'ada@example.com',
      outcome: 'sent',
      providerId: 'email_1',
      opens: 0,
      clicks: 0,
    })
    expect(row!.html).not.toContain('481920')
    const [out] = world.sent
    expect(out!.html).toContain('481920')
    expect(out!.tags).toEqual({ [DASHBOARD_PLATFORM_TAG_LETTER]: row!.id, [DASHBOARD_PLATFORM_TAG_WORKSPACE]: DASHBOARD_GLOBAL_SCOPE })
    expect(out!.tracking).toEqual({ opens: true, clicks: true })
  })

  test('says why a mail was refused, with secrets masked', async () => {
    const world = worldOf(store)
    world.answers.push({ accepted: false, detail: 'Bad link https://x.test/?token=abc.def', providerId: null })
    const result = await world.mail(await letterTo(DASHBOARD_CODE_LETTER, { [DASHBOARD_CODE_SLOT]: '481920' }))
    expect(result.accepted).toBe(false)
    const [row] = await world.rows()
    expect(row).toMatchObject({ outcome: 'refused', providerId: null })
    expect(row!.failure).toBe(`Bad link https://x.test/?token=${DASHBOARD_SYSTEM_SECRET_MASK}`)
  })

  test('is not kept for the farewell of a deleted account, for mail that is no letter, or on a self-hosted server', async () => {
    const world = worldOf(store)
    await world.mail(await letterTo(DASHBOARD_ACCOUNT_DELETED_LETTER, {}))
    await world.mail({ to: 'support@opensend.test', subject: 'Contact form', text: 'Hello' })
    const hosted = worldOf(store, { ...ENV, SELF_HOSTED: 'on' })
    await hosted.mail(await letterTo(DASHBOARD_CODE_LETTER, { [DASHBOARD_CODE_SLOT]: '481920' }))
    expect(await world.rows()).toEqual([])
    for (const out of [...world.sent, ...hosted.sent]) {
      expect(out.tags).toBeUndefined()
      expect(out.tracking).toBeUndefined()
    }
  })

  test('never stops a mail: a store that cannot write still lets it go out', async () => {
    const broken: DashboardStore = {
      ...store,
      insert: () => Promise.reject(new Error('the database is busy')),
    }
    const world = worldOf(broken)
    const result = await world.mail(await letterTo(DASHBOARD_CODE_LETTER, { [DASHBOARD_CODE_SLOT]: '481920' }))
    expect(result.accepted).toBe(true)
    expect(world.sent).toHaveLength(1)
    expect(world.sent[0]!.html).toContain('481920')
    expect(await world.rows()).toEqual([])
  })

  test('hears the platform’s events at /webhooks/nextmail, counts opens and clicks, and keeps each one once', async () => {
    const world = worldOf(store)
    await world.mail(await letterTo(DASHBOARD_PASSWORD_RESET_LETTER, { [DASHBOARD_RESET_LINK_SLOT]: RESET }))
    const id = world.sent[0]!.tags![DASHBOARD_PLATFORM_TAG_LETTER]!
    const about = {
      emailId: 'email_1',
      subject: 'Reset your password',
      tags: { [DASHBOARD_PLATFORM_TAG_LETTER]: id },
      client: 'Apple Mail',
      device: 'iPhone',
      os: 'iOS',
      ip: '203.0.113.7',
      country: 'XK',
      city: 'Pristina',
      userAgent: 'Mozilla/5.0',
      via: 'human',
      first: true,
    }
    const hook = API_PATHS.DASHBOARD_HOOK_NEXTMAIL
    expect(await world.post(hook, eventOf('evt_1', 'email.delivered', about))).toEqual({ status: 200, body: { outcome: 'accepted' } })
    expect(await world.post(hook, eventOf('evt_2', 'email.opened', about))).toEqual({ status: 200, body: { outcome: 'accepted' } })
    expect(await world.post(hook, eventOf('evt_3', 'email.opened', about))).toEqual({ status: 200, body: { outcome: 'accepted' } })
    expect(await world.post(hook, eventOf('evt_4', 'email.clicked', { ...about, url: RESET, label: 'Choose a password' }))).toEqual({ status: 200, body: { outcome: 'accepted' } })
    expect(await world.post(hook, eventOf('evt_4', 'email.clicked', { ...about, url: RESET }))).toEqual({ status: 200, body: { outcome: 'duplicate' } })

    const row = await store.get('system_mails', DASHBOARD_GLOBAL_SCOPE, id)
    expect(row).toMatchObject({ delivered: 1, opens: 2, clicks: 1, bounced: 0 })
    expect(row!.lastEventAt).toBeGreaterThan(0)
    const click = await store.get('system_mail_events', id, 'evt_4')
    expect(click).toMatchObject({ type: 'email.clicked', client: 'Apple Mail', city: 'Pristina', ip: '203.0.113.7', first: true, label: 'Choose a password' })
    expect(click!.url).toBe(`https://app.opensend.test/reset?token=${DASHBOARD_SYSTEM_SECRET_MASK}&lang=en`)
    const kept = JSON.stringify(await Promise.all(['evt_1', 'evt_2', 'evt_3', 'evt_4'].map((event) => store.get('system_mail_events', id, event))))
    expect(kept).not.toContain('usr_1.1765.abcdef')
    expect(kept).not.toContain('Reset your password')
  })

  test('knows the newest event of a mail, whatever order they arrive in', async () => {
    const world = worldOf(store)
    await world.mail(await letterTo(DASHBOARD_CODE_LETTER, { [DASHBOARD_CODE_SLOT]: '481920' }))
    const id = world.sent[0]!.tags![DASHBOARD_PLATFORM_TAG_LETTER]!
    const at = Date.now() - 60_000
    const happened = (event: string, type: string, when: number) =>
      world.post(API_PATHS.DASHBOARD_HOOK_NEXTMAIL, {
        ...eventOf(event, type, { tags: { [DASHBOARD_PLATFORM_TAG_LETTER]: id } }),
        createdAt: new Date(when).toISOString(),
      })
    const newest = async () => (await store.get('system_mails', DASHBOARD_GLOBAL_SCOPE, id))!.lastEventAt
    await happened('evt_click', 'email.clicked', at)
    expect(await newest()).toBe(at)
    await happened('evt_delivery', 'email.delivered', at - 30_000)
    expect(await newest()).toBe(at)
    await happened('evt_again', 'email.clicked', at + 5_000)
    expect(await newest()).toBe(at + 5_000)
  })

  test('keeps a link of ours as it was clicked, and of any other site no more than where it leads', async () => {
    const world = worldOf(store)
    await world.mail(await letterTo(DASHBOARD_CODE_LETTER, { [DASHBOARD_CODE_SLOT]: '481920' }))
    const id = world.sent[0]!.tags![DASHBOARD_PLATFORM_TAG_LETTER]!
    const clicked = async (event: string, url: string): Promise<string | null> => {
      const data = { tags: { [DASHBOARD_PLATFORM_TAG_LETTER]: id }, url }
      await world.post(API_PATHS.DASHBOARD_HOOK_NEXTMAIL, eventOf(event, 'email.clicked', data))
      return (await store.get('system_mail_events', id, event))!.url
    }
    const billing = 'https://app.opensend.test/settings/billing?from=mail'
    expect(await clicked('evt_ours', billing)).toBe(billing)
    const invoice = await clicked('evt_invoice', 'https://invoice.stripe.com/i/acct_1/live_c2VjcmV0?s=em')
    expect(invoice).toBe(`https://invoice.stripe.com/${DASHBOARD_SYSTEM_SECRET_MASK}`)
    const alike = await clicked('evt_alike', 'https://app.opensend.test.evil.example/settings')
    expect(alike).toBe(`https://app.opensend.test.evil.example/${DASHBOARD_SYSTEM_SECRET_MASK}`)
    expect(await clicked('evt_mail', 'mailto:support@opensend.test')).toBe('mailto:support@opensend.test')
  })

  test('says which workspace a letter is about, when it is about one', async () => {
    const world = worldOf(store)
    const letter = await letterTo(DASHBOARD_INVITATION_LETTER, { workspace: 'Engines', inviter: 'Ada', link: 'https://app.opensend.test/auth' })
    await world.mail({ ...letter, aboutWorkspaceId: 'ws_engines' })
    await world.mail(letter)
    const rows = await world.rows()
    expect(new Set(rows.map((row) => row.aboutWorkspaceId))).toEqual(new Set(['ws_engines', null]))
    expect(rows.map((row) => row.workspaceId)).toEqual([DASHBOARD_GLOBAL_SCOPE, DASHBOARD_GLOBAL_SCOPE])
  })

  test('refuses a wrong signature and a missing secret, and leaves the mail of others alone', async () => {
    const world = worldOf(store)
    const hook = API_PATHS.DASHBOARD_HOOK_NEXTMAIL
    const event = eventOf('evt_9', 'email.opened', { emailId: 'email_9', tags: {} })
    expect(await world.post(hook, event, 'whsec_wrong')).toEqual({ status: 401, body: { outcome: 'unverified' } })
    const unset = worldOf(store, { ...ENV, NEXTMAIL_WEBHOOK_SECRET: '' })
    expect((await unset.post(hook, event)).status).toBe(401)
    expect(await world.post(hook, event)).toEqual({ status: 200, body: { outcome: 'ignored' } })
    const gone = eventOf('evt_10', 'email.opened', { emailId: 'email_10', tags: { [DASHBOARD_PLATFORM_TAG_LETTER]: 'sml_gone' } })
    expect(await world.post(hook, gone)).toEqual({ status: 200, body: { outcome: 'ignored' } })
    const other = eventOf('evt_11', 'domain.verified', { tags: { [DASHBOARD_PLATFORM_TAG_LETTER]: 'sml_any' } })
    expect(await world.post(hook, other)).toEqual({ status: 200, body: { outcome: 'ignored' } })
  })

  test('answers the payment provider and the events of a linked workspace at /webhooks/<service> too', async () => {
    const world = worldOf(store)
    expect((await world.post(API_PATHS.DASHBOARD_HOOK_STRIPE, {})).status).toBe(401)
    const workspace = { workspaceId: 'ws_demo' }
    const linked = await world.post(fillPath(API_PATHS.DASHBOARD_HOOK_NEXTMAIL_WORKSPACE, workspace), {})
    expect(linked).toEqual(await world.post(fillPath(API_PATHS.DASHBOARD_PLATFORM_EVENTS, workspace), {}))
    expect(linked.status).toBe(401)
  })

  test('goes with the account it was sent to, and everything goes after a year', async () => {
    const world = worldOf(store)
    await world.mail(await letterTo(DASHBOARD_CODE_LETTER, { [DASHBOARD_CODE_SLOT]: '481920' }))
    await world.mail(await letterTo(DASHBOARD_CODE_LETTER, { [DASHBOARD_CODE_SLOT]: '481921' }, 'grace@example.com'))
    const [ada, grace] = world.sent.map((mail) => mail.tags![DASHBOARD_PLATFORM_TAG_LETTER]!)
    const opened = (id: string, event: string) =>
      world.post(API_PATHS.DASHBOARD_HOOK_NEXTMAIL, eventOf(event, 'email.opened', { tags: { [DASHBOARD_PLATFORM_TAG_LETTER]: id } }))
    await opened(ada!, 'evt_a')
    await opened(grace!, 'evt_g')

    await forgetSystemMail(store, 'ADA@example.com')
    expect(await store.get('system_mails', DASHBOARD_GLOBAL_SCOPE, ada!)).toBeNull()
    expect(await store.get('system_mail_events', ada!, 'evt_a')).toBeNull()
    expect(await store.get('system_mails', DASHBOARD_GLOBAL_SCOPE, grace!)).not.toBeNull()
    expect(await store.get('system_mail_events', grace!, 'evt_g')).not.toBeNull()

    await tidyOldRows(store, Date.now() + DASHBOARD_SYSTEM_MAIL_KEEP_MS + 60_000)
    expect(await store.get('system_mails', DASHBOARD_GLOBAL_SCOPE, grace!)).toBeNull()
    expect(await store.get('system_mail_events', grace!, 'evt_g')).toBeNull()
  })

  test('is what the product’s own ports send through, with tracking and the tag on the wire', async () => {
    const api = fakePlatform(OWNER)
    const before = globalThis.fetch
    globalThis.fetch = api.fetcher
    try {
      const ports = dashboardPortsFor(ENV, store)
      const result = await ports.mail!(await letterTo(DASHBOARD_CODE_LETTER, { [DASHBOARD_CODE_SLOT]: '481920' }))
      expect(result.accepted).toBe(true)
      const [row] = await store.findMany('system_mails', 'workspaceId', DASHBOARD_GLOBAL_SCOPE)
      expect(row).toMatchObject({ outcome: 'sent', providerId: result.providerId })
      const wire = JSON.stringify(api.state.calls.map((call) => call.body ?? null))
      expect(wire).toContain(row!.id)
      expect(wire).toContain('"tracking":{"opens":true,"clicks":true}')
    } finally {
      globalThis.fetch = before
    }
  })
})
