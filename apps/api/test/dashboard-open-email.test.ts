import { beforeEach, describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_PLATFORM_SEND_KEY } from '#api/constants/dashboard-platform'
import { OPEN_EMAIL_SENDER_LOCAL } from '#api/constants/open-email'
import { fillPath } from '#api/constants/paths'
import { advanceDueBroadcasts } from '#api/lib/dashboard/broadcast-send'
import { handOverHeldEmails } from '#api/lib/dashboard/email-holds'
import { memoryFiles } from '#api/lib/dashboard/files'
import { dashboardOpenEmail, openEmailKeyProblem } from '#api/lib/dashboard/open-email'
import { openEmailPortsOf } from '#api/lib/dashboard/open-email-ports'
import { dashboardHash, dashboardPorts, vaultOf } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { fakeInboundBytes, fakeInboundFiles } from '#api/testing/fake-inbound-files'
import { fakeOpenEmail } from '#api/testing/fake-open-email'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardEnv, DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'

const ORIGIN = 'http://localhost'
const API = 'https://api.opensend.test'
const KEY = 'oek_account_key'
const WORKSPACE = 'ws_demo'
const SECRET = 'a secret that is long enough to seal with'
const DOMAIN = 'send.acme.test'
const SENDER = `${OPEN_EMAIL_SENDER_LOCAL}@${DOMAIN}`
const HOOK_SECRET = `oehook_${'s'.repeat(32)}`
const ENV: DashboardEnv = {
  DASHBOARD_DEMO: 'on',
  COOKIE_DOMAIN: 'localhost',
  SELF_HOSTED: 'on',
  OPENEMAIL_API_KEY: KEY,
  OPENEMAIL_API_URL: 'https://openemail.test',
  API_URL: API,
  AUTH_SECRET: SECRET,
}
const EVENTS = fillPath(API_PATHS.DASHBOARD_HOOK_OPEN_EMAIL_WORKSPACE, { workspaceId: WORKSPACE })
const INBOUND = fillPath(API_PATHS.DASHBOARD_HOOK_OPEN_EMAIL_MAIL, { workspaceId: WORKSPACE })

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(Date.now())),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(Date.now())),
}

let makeStore = STORES.memory!

const linked = (env: DashboardEnv = ENV) => {
  const store = makeStore()
  const clock = { now: Date.now() }
  const api = fakeOpenEmail(KEY, () => clock.now)
  const files = memoryFiles()
  const links = fakeInboundFiles()
  const outbox = { posts: [] as { url: string; body: string; headers: Record<string, string> }[] }
  const waits: number[] = []
  const base: DashboardPorts = {
    ...dashboardPorts(),
    now: () => clock.now,
    post: async (url, body, headers) => {
      outbox.posts.push({ url, body, headers })
      return { status: 200 }
    },
    files,
    downloadFile: links.downloadFile,
    vault: vaultOf(SECRET),
  }
  const openEmail = dashboardOpenEmail(
    env,
    store,
    { now: () => clock.now, secret: (prefix) => `${prefix}${'s'.repeat(32)}`, hash: dashboardHash, wait: async (ms) => { waits.push(ms) } },
    { fetcher: api.fetcher },
  )
  const ports: DashboardPorts = {
    ...base,
    ...(openEmail ? openEmailPortsOf(openEmail, env, store, links.downloadFile) : {}),
    apiUrl: API,
    sign: (value) => signedWith(SECRET, value),
  }
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => null,
    platform: () => null,
    openEmail: () => openEmail,
  })
  const call = async (method: string, path: string, body?: unknown, headers: Record<string, string> = {}) => {
    const answer = await app.fetch(
      new Request(`${ORIGIN}${path}`, {
        method,
        headers: { ...(body === undefined ? {} : { 'content-type': 'application/json' }), ...headers },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      env,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  const hook = async (path: string, payload: unknown, secret: string = HOOK_SECRET) => {
    const text = JSON.stringify(payload)
    const answer = await app.fetch(
      new Request(`${ORIGIN}${path}`, { method: 'POST', headers: await api.signed(secret, text), body: text }),
      env,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  let batches = 0
  const events = (list: { type: string; data: Record<string, unknown>; ts?: number }[], id?: string) => {
    batches += 1
    return hook(EVENTS, {
      id: id ?? `batch_${batches}`,
      scope: 'mailbox',
      sentAt: Math.floor(clock.now / 1000),
      events: list.map((event) => ({ actor: null, ts: Math.floor(clock.now / 1000), ...event })),
    })
  }
  const domainAdded = async (name: string = DOMAIN) => {
    api.publish(name, 'ownership')
    api.publish(name, 'send')
    const made = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name })
    return made.body
  }
  return { store, api, call, hook, events, domainAdded, openEmail, ports, clock, outbox, files, links, waits }
}

const letter = { from: `Acme <hello@${DOMAIN}>`, to: 'ada@example.com', subject: 'Hi', text: 'Hello' }

describe.each(Object.keys(STORES))('sending through OpenEmail on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('is offered only on a server of one\'s own, and never with the platform\'s key missing its own', () => {
    const store = makeStore()
    const tools = { now: Date.now, secret: (prefix: string) => prefix, hash: dashboardHash, wait: async () => undefined }
    expect(dashboardOpenEmail({ ...ENV, SELF_HOSTED: '' }, store, tools)).toBeNull()
    expect(dashboardOpenEmail({ ...ENV, OPENEMAIL_API_KEY: ' ' }, store, tools)).toBeNull()
    expect(dashboardOpenEmail(ENV, store, tools)).not.toBeNull()
  })

  test('takes a domain in two steps, as a domain that only sends: the ownership record first, then the records that turn sending on', async () => {
    const { call, api, store } = linked()
    const made = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: DOMAIN })
    expect(made.status).toBe(200)
    expect(made.body.status).toBe('pending')
    expect(made.body.records).toEqual([
      expect.objectContaining({ id: 'txt-ownership', type: 'TXT', host: '_openemail', value: 'openemail-verification=token-of-the-account', status: 'pending' }),
    ])
    expect(api.state.identities).toHaveLength(0)
    expect(made.body.events.map((event: any) => event.detail)).toEqual(['', expect.stringContaining('ownership record')])
    const waiting = await call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: made.body.id }))
    expect(waiting.body.events).toHaveLength(2)

    api.publish(DOMAIN, 'ownership')
    const claimed = await call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: made.body.id }))
    expect(claimed.body.status).toBe('pending')
    expect(claimed.body.events).toHaveLength(3)
    expect(new Set(claimed.body.events.map((event: any) => event.id)).size).toBe(3)
    expect(claimed.body.events.at(-1).detail).toContain('Publish the other records')
    expect(api.made('POST /api/v1/domains').at(-1)!.body).toEqual({ domain: DOMAIN, sendOnly: true })
    expect(api.state.domains).toEqual([expect.objectContaining({ domain: DOMAIN, sendOnly: true })])
    expect(claimed.body.records.map((record: any) => `${record.type} ${record.host} ${record.status}`)).toEqual([
      'TXT _openemail verified',
      'CNAME oe-bounce pending',
      'CNAME oe1._domainkey pending',
      'CNAME oe2._domainkey pending',
      'TXT _dmarc pending',
    ])
    expect(new Set(claimed.body.records.map((record: any) => record.id)).size).toBe(5)
    const [mailbox] = api.state.identities
    expect(mailbox).toMatchObject({
      primaryAddress: SENDER,
      ephemeral: true,
      discardIncoming: true,
      messageWebhook: { url: `${API}${INBOUND}`, secret: HOOK_SECRET },
      eventWebhook: { url: `${API}${EVENTS}`, secret: HOOK_SECRET },
    })
    expect(api.made('POST /api/v1/identities').at(-1)!.body).not.toHaveProperty('discardIncoming')
    expect(api.made(`PUT /api/v1/mailboxes/${mailbox!.id}/filtering`)).toHaveLength(1)
    expect(api.state.patterns).toEqual([
      expect.objectContaining({ domain: DOMAIN, pattern: '*', destinationType: 'mailbox', mailboxId: mailbox!.id }),
    ])
    const row = await store.get('domains', WORKSPACE, made.body.id)
    expect(row).toMatchObject({ platformDomainId: DOMAIN, platformRouteId: mailbox!.id })

    api.publish(DOMAIN, 'send')
    const verified = await call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: made.body.id }))
    expect(verified.body.status).toBe('verified')
    expect(verified.body.records.map((record: any) => `${record.type} ${record.host} ${record.status}`)).toEqual([
      'CNAME oe-bounce verified',
      'CNAME oe1._domainkey verified',
      'CNAME oe2._domainkey verified',
      'TXT _dmarc pending',
    ])
    expect(api.state.identities).toHaveLength(1)
    expect(api.state.patterns).toHaveLength(1)
    const link = await store.get('platform_links', WORKSPACE, 'link')
    expect(link).toMatchObject({ state: 'ready', platformWorkspaceId: null, keyId: 'openemail', keyToken: null, webhookId: null, refusal: null })
    expect(link!.webhookSecret).not.toContain(HOOK_SECRET)
  })

  test('checks a domain that sends without asking for the ownership record again', async () => {
    const { call, api, domainAdded } = linked()
    const made = await domainAdded()
    expect(made.status).toBe('verified')
    api.state.published = api.state.published.filter((entry) => !entry.endsWith(':ownership'))
    const claims = api.made('POST /api/v1/domains').length
    const again = await call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: made.id }))
    expect(again.body.status).toBe('verified')
    expect(again.body.records.map((record: any) => record.host)).toEqual(['oe-bounce', 'oe1._domainkey', 'oe2._domainkey', '_dmarc'])
    expect(api.made('POST /api/v1/domains')).toHaveLength(claims)
    expect(api.made(`POST /api/v1/domains/${DOMAIN}/dns/check`)).toHaveLength(1)
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status).toBe(200)
  })

  test('leaves a domain that receives at OpenEmail as it is, and lists its MX record', async () => {
    const { call, api } = linked()
    api.publish(DOMAIN, 'ownership')
    api.publish(DOMAIN, 'send')
    api.state.domains.push({ domain: DOMAIN, sendVerified: true, sendHold: null, sendOnly: false })
    const made = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: DOMAIN })
    expect(made.body.status).toBe('verified')
    expect(api.state.domains[0]).toMatchObject({ sendOnly: false })
    expect(made.body.records.map((record: any) => `${record.type} ${record.host} ${record.status}`)).toEqual([
      'MX @ pending',
      'CNAME oe-bounce verified',
      'CNAME oe1._domainkey verified',
      'CNAME oe2._domainkey verified',
      'TXT _dmarc pending',
    ])
    expect(made.body.records[0]).toMatchObject({ value: 'smtp.open.email', priority: 10 })
  })

  test('gives a domain to one workspace of the server only', async () => {
    const { call, api, store, ports, domainAdded } = linked()
    await domainAdded()
    const other = { id: 'dom_other', workspaceId: 'ws_other', createdAt: Date.now() + 1_000, updatedAt: Date.now(), name: DOMAIN, status: 'pending', region: 'us-east-1', openTracking: true, clickTracking: false, platformDomainId: null, platformRouteId: null, records: [], events: [] }
    await expect(ports.domains!.add(other as any)).rejects.toMatchObject({ code: 'domain_refused', message: expect.stringContaining('Another workspace of this server has this domain.') })
    await store.put('domains', other as any)
    await expect(ports.domains!.check(other as any)).rejects.toMatchObject({ code: 'domain_refused' })
    const mine = (await call('GET', API_PATHS.DASHBOARD_DOMAINS)).body.data[0]
    const again = await call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: mine.id }))
    expect(again.body.status).toBe('verified')
    expect(api.state.identities).toHaveLength(1)
  })

  test('says in the history of a domain that the account is still in its sandbox', async () => {
    const { api, domainAdded, store } = linked()
    api.state.sandbox = true
    const made = await domainAdded()
    expect(made.status).toBe('verified')
    const row = await store.get('domains', WORKSPACE, made.id)
    expect(row!.events.at(-1)!.detail).toContain('sandbox')
  })

  test('leaves a catch-all that leads somewhere else alone, and says why the domain cannot send', async () => {
    const { call, api, store } = linked()
    api.publish(DOMAIN, 'ownership')
    api.publish(DOMAIN, 'send')
    api.state.domains.push({ domain: DOMAIN, sendVerified: true, sendHold: null, sendOnly: false })
    api.state.patterns.push({ id: 9, domain: DOMAIN, pattern: '*', destinationType: 'webhook', mailboxId: null })
    const made = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: DOMAIN })
    expect(made.body.status).toBe('failed')
    const row = await store.get('domains', WORKSPACE, made.body.id)
    expect(row!.events.at(-1)!.detail).toContain('catch-all')
    expect(row!.platformRouteId).toBeNull()
    expect(api.state.patterns).toHaveLength(1)

    api.state.patterns.length = 0
    const again = await call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: made.body.id }))
    expect(again.body.status).toBe('verified')
    expect(api.state.identities).toHaveLength(1)
  })

  test('adopts the sender mailbox it made before, and refuses a mailbox somebody else keeps at that address', async () => {
    const first = linked()
    first.api.publish(DOMAIN, 'ownership')
    first.api.state.domains.push({ domain: DOMAIN, sendVerified: true, sendHold: null, sendOnly: false })
    first.api.state.identities.push({ id: 'mbx_old', primaryAddress: SENDER, ephemeral: true, discardIncoming: false, messageWebhook: null, eventWebhook: null, made: null, body: '' })
    first.api.state.routes.push({ address: SENDER, destinationType: 'mailbox', mailboxId: 'mbx_old' })
    const adopted = await first.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: DOMAIN })
    expect(adopted.body.status).toBe('verified')
    expect(first.api.state.identities).toHaveLength(1)
    expect(first.api.state.identities[0]).toMatchObject({ id: 'mbx_old', discardIncoming: true, messageWebhook: { url: `${API}${INBOUND}` } })

    const second = linked()
    second.api.publish(DOMAIN, 'ownership')
    second.api.state.domains.push({ domain: DOMAIN, sendVerified: true, sendHold: null, sendOnly: false })
    second.api.state.identities.push({ id: 'mbx_theirs', primaryAddress: SENDER, ephemeral: false, discardIncoming: false, messageWebhook: null, eventWebhook: null, made: null, body: '' })
    second.api.state.routes.push({ address: SENDER, destinationType: 'mailbox', mailboxId: 'mbx_theirs' })
    const refused = await second.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: DOMAIN })
    expect(refused.body.status).toBe('failed')
    expect(second.api.state.identities[0]).toMatchObject({ discardIncoming: false, messageWebhook: null })
  })

  test('still sends where OpenEmail cannot call this server, keeps the mail it receives there, and says receiving is degraded', async () => {
    const { call, api, domainAdded } = linked()
    api.state.refuseHooks = true
    const made = await domainAdded()
    expect(made.status).toBe('verified')
    expect(made.events.at(-1).detail).toContain('public https address')
    expect(api.state.identities[0]).toMatchObject({ discardIncoming: false, messageWebhook: null, eventWebhook: null })
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(sent.status).toBe(200)
    const workspace = await call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    const state = (id: string) => workspace.body.services.find((service: any) => service.id === id).state
    expect(state('sending')).toBe('ok')
    expect(state('receiving')).toBe('degraded')

    api.state.refuseHooks = false
    await call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: made.id }))
    expect(api.state.identities[0]).toMatchObject({ discardIncoming: true, messageWebhook: { url: `${API}${INBOUND}` } })
    const after = await call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(after.body.services.find((service: any) => service.id === 'receiving').state).toBe('ok')
  })

  test('waits where the account may make no mailbox for now, and says so in the history', async () => {
    const { call, api, domainAdded } = linked()
    api.state.creationsLeft = 0
    const made = await domainAdded()
    expect(made.status).toBe('pending')
    expect(made.events.at(-1).detail).toContain('no more mailboxes for now')
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status).toBe(422)
    api.state.creationsLeft = null
    const again = await call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: made.id }))
    expect(again.body.status).toBe('verified')
    expect(api.state.identities).toHaveLength(1)
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status).toBe(200)
  })

  test('makes the sender mailbox again when somebody deleted it at OpenEmail', async () => {
    const { call, api, domainAdded } = linked()
    const made = await domainAdded()
    const [first] = api.state.identities
    api.state.patterns.length = 0
    api.state.routes.length = 0
    api.state.identities.length = 0
    api.state.spent.push(first!.made!)
    const lost = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(lost.status).toBe(422)
    expect(lost.body.error.message).toContain('not_found')

    const again = await call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: made.id }))
    expect(again.body.status).toBe('verified')
    expect(api.state.identities).toHaveLength(1)
    expect(api.state.identities[0]!.id).not.toBe(first!.id)
    expect(api.state.patterns).toEqual([expect.objectContaining({ mailboxId: api.state.identities[0]!.id })])
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status).toBe(200)
  })

  test('removes what it made at OpenEmail with a domain, and leaves a domain that holds other addresses', async () => {
    const { call, api, domainAdded } = linked()
    const made = await domainAdded()
    const gone = await call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: made.id }))
    expect(gone.status).toBe(200)
    expect(api.state.identities).toHaveLength(0)
    expect(api.state.patterns).toHaveLength(0)
    expect(api.state.domains).toHaveLength(0)

    const again = await domainAdded()
    api.state.routes.push({ address: `ceo@${DOMAIN}`, destinationType: 'mailbox', mailboxId: 'mbx_person' })
    await call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: again.id }))
    expect(api.state.identities).toHaveLength(0)
    expect(api.state.patterns).toHaveLength(0)
    expect(api.state.domains.map((domain) => domain.domain)).toEqual([DOMAIN])
  })

  test('hands an email to the sender mailbox of its domain, with nothing kept there', async () => {
    const { call, api, store, domainAdded } = linked()
    await domainAdded()
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, {
      ...letter,
      to: ['ada@example.com', 'grace@example.com'],
      cc: 'linus@example.com',
      replyTo: 'support@acme.test',
      html: '<p>Hello</p>',
      headers: { 'X-Order': '42', 'In-Reply-To': '<first@acme.test>', References: '<zero@acme.test> <first@acme.test>' },
      attachments: [{ filename: 'note.txt', content: btoa('a note'), contentType: 'text/plain' }],
    })
    expect(sent.status).toBe(200)
    expect(sent.body.status).toBe('queued')
    const [mail] = api.sent()
    expect(mail!.mailboxId).toBe(api.state.identities[0]!.id)
    expect(mail!.query).toEqual({ save: 'false', bounce: 'false' })
    expect(mail!.deliveryId).toBe(`${DASHBOARD_PLATFORM_SEND_KEY}${sent.body.id}`)
    expect(mail!.body).toEqual({
      from: { email: `hello@${DOMAIN}`, name: 'Acme' },
      to: [{ email: 'ada@example.com' }, { email: 'grace@example.com' }],
      cc: [{ email: 'linus@example.com' }],
      replyTo: [{ email: 'support@acme.test' }],
      subject: 'Hi',
      text: 'Hello',
      html: '<p>Hello</p>',
      headers: { 'X-Order': '42' },
      inReplyTo: '<first@acme.test>',
      references: ['<zero@acme.test>', '<first@acme.test>'],
      attachments: [{ filename: 'note.txt', content: btoa('a note'), contentType: 'text/plain' }],
    })
    const row = await store.get('emails', WORKSPACE, sent.body.id)
    expect(row!.providerId).toBe(mail!.deliveryId)
  })

  test('refuses an email whose files carry a content id, since OpenEmail shows no file in place', async () => {
    const { call, api, domainAdded } = linked()
    await domainAdded()
    const refused = await call('POST', API_PATHS.DASHBOARD_EMAILS, {
      ...letter,
      html: '<p><img src="cid:logo"></p>',
      attachments: [{ filename: 'logo.png', content: btoa('png'), contentType: 'image/png', contentId: 'logo' }],
    })
    expect(refused.status).toBe(422)
    expect(refused.body.error.code).toBe('send_refused')
    expect(refused.body.error.message).toContain('contentId')
    expect(api.sent()).toHaveLength(0)
  })

  test('calls an email delivered at once when everyone it is for has a mailbox at OpenEmail', async () => {
    const { call, api, domainAdded } = linked()
    await domainAdded()
    api.state.local.push('ada@example.com')
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(sent.body.status).toBe('delivered')
  })

  test('refuses an email the sandbox of the account does not let out, with the reason, and stores nothing', async () => {
    const { call, api, domainAdded } = linked()
    await domainAdded()
    api.state.sandbox = true
    const before = (await call('GET', API_PATHS.DASHBOARD_EMAILS)).body.total
    const refused = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(refused.status).toBe(422)
    expect(refused.body.error.code).toBe('send_refused')
    expect(refused.body.error.message).toContain('ada@example.com')
    expect(refused.body.error.message).toContain('sandbox')
    expect((await call('GET', API_PATHS.DASHBOARD_EMAILS)).body.total).toBe(before)

    api.state.verified.push('ada@example.com')
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status).toBe(200)
  })

  test('waits out a sending limit instead of asking again, and says nothing was sent', async () => {
    const { call, api, clock, domainAdded } = linked()
    await domainAdded()
    api.state.limits.mailboxHour = 1
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status).toBe(200)
    const limited = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(limited.status).toBe(503)
    expect(limited.body.error.code).toBe('platform_unreachable')
    const asked = api.made(`POST /api/v1/mailboxes/${api.state.identities[0]!.id}/send`).length
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status).toBe(503)
    expect(api.made(`POST /api/v1/mailboxes/${api.state.identities[0]!.id}/send`)).toHaveLength(asked)

    api.state.limits.mailboxHour = null
    clock.now += 121_000
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status).toBe(200)
  })

  test('tries a recipient again when OpenEmail could not take it just now, under the same delivery id', async () => {
    const { call, api, waits, domainAdded } = linked()
    await domainAdded()
    api.state.faults['ada@example.com'] = ['temporary_failure']
    const before = (await call('GET', API_PATHS.DASHBOARD_EMAILS)).body.total
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(sent.status).toBe(200)
    expect(waits).toEqual([500])
    expect(api.sent().map((mail) => mail.deliveryId)).toEqual([`${DASHBOARD_PLATFORM_SEND_KEY}${sent.body.id}`, `${DASHBOARD_PLATFORM_SEND_KEY}${sent.body.id}`])

    api.state.faults['ada@example.com'] = ['temporary_failure', 'internal', 'superseded']
    const waiting = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(waiting.status).toBe(503)
    expect(waiting.body.error.code).toBe('platform_unreachable')
    expect(waits).toEqual([500, 500, 1_500])
    expect((await call('GET', API_PATHS.DASHBOARD_EMAILS)).body.total).toBe(before + 1)

    api.state.faults['ada@example.com'] = ['temporary_failure', 'temporary_failure', 'temporary_failure']
    api.state.lists.push({ id: 'lst_1', name: 'Do not send', scopeKind: 'account', scopeId: 'acc_01', direction: 'outbound', verdict: 'block', entries: [{ pattern: 'stop@example.com', note: null, createdAt: 0 }] })
    const refused = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, cc: 'stop@example.com' })
    expect(refused.status).toBe(422)
    expect(refused.body.error.code).toBe('send_refused')
    expect(refused.body.error.message).toContain('could not take the email just now')
    expect(refused.body.error.message).toContain('do-not-send list')
  })

  test('gives an email that reuses an idempotency key on another day a delivery id of its own', async () => {
    const { call, api, clock, domainAdded } = linked()
    await domainAdded()
    const keyed = { ...letter, idempotencyKey: 'daily-digest-42' }
    const first = await call('POST', API_PATHS.DASHBOARD_EMAILS, keyed)
    const replayed = await call('POST', API_PATHS.DASHBOARD_EMAILS, keyed)
    expect(replayed.body.id).toBe(first.body.id)
    expect(api.sent()).toHaveLength(1)
    clock.now += 90_000_000
    const next = await call('POST', API_PATHS.DASHBOARD_EMAILS, keyed)
    expect(next.status).toBe(200)
    expect(next.body.id).not.toBe(first.body.id)
    const ids = api.sent().map((mail) => mail.deliveryId)
    expect(ids).toHaveLength(2)
    expect(new Set(ids).size).toBe(2)
    expect(ids.every((id) => /^[\w.:-]{1,200}$/.test(id))).toBe(true)
  })

  test('sends a batch one email at a time, each under an id of its own, and says which ones a limit left unsent', async () => {
    const { call, api, domainAdded } = linked()
    await domainAdded()
    api.state.lists.push({ id: 'lst_1', name: 'Do not send', scopeKind: 'account', scopeId: 'acc_01', direction: 'outbound', verdict: 'block', entries: [{ pattern: 'stop@example.com', note: null, createdAt: 0 }] })
    api.state.limits.accountDay = 2
    const emails = [letter, { ...letter, to: 'stop@example.com' }, { ...letter, to: 'grace@example.com' }, { ...letter, to: 'linus@example.com' }]
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, { emails }, { 'Idempotency-Key': 'batch-1' })
    expect(sent.status).toBe(200)
    expect(sent.body).toMatchObject({ object: 'list', sent: 1, failed: 3 })
    expect(sent.body.data.map((item: any) => [item.index, item.status, item.error?.code ?? null])).toEqual([
      [0, 'queued', null],
      [1, null, 'send_refused'],
      [2, null, 'platform_unreachable'],
      [3, null, 'platform_unreachable'],
    ])
    expect(sent.body.data[1].error.message).toContain('do-not-send list')
    const asked = api.made(`POST /api/v1/mailboxes/${api.state.identities[0]!.id}/send`)
    expect(asked.map((made) => (made.body.to as { email: string }[])[0]!.email)).toEqual(['ada@example.com', 'stop@example.com', 'grace@example.com'])
    expect(new Set(asked.map((made) => made.deliveryId)).size).toBe(3)
    expect(asked.every((made) => /^[\w.:-]{1,200}$/.test(made.deliveryId ?? ''))).toBe(true)

    const again = await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, { emails }, { 'Idempotency-Key': 'batch-1' })
    expect(again.body).toEqual(sent.body)
    expect(api.made(`POST /api/v1/mailboxes/${api.state.identities[0]!.id}/send`)).toHaveLength(3)
  })

  test('sends the type of a file without its parameters, and says which header OpenEmail does not take', async () => {
    const { call, api, domainAdded } = linked()
    await domainAdded()
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, {
      ...letter,
      attachments: [
        { filename: 'report.csv', content: btoa('a,b'), contentType: 'text/csv; charset=utf-8' },
        { filename: 'odd.bin', content: btoa('x'), contentType: 'not a type' },
      ],
    })
    expect(sent.status).toBe(200)
    expect(api.sent()[0]!.body.attachments).toEqual([
      { filename: 'report.csv', contentType: 'text/csv', content: btoa('a,b') },
      { filename: 'odd.bin', content: btoa('x') },
    ])
    const refused = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, headers: { 'X-Envelope-To': 'someone@example.com' } })
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toContain('does not take a header that servers write on the way')
    expect(refused.body.error.message).toContain('(x-envelope-to)')
  })

  test('sets its webhooks again on a send once half a day has passed, so one OpenEmail switched off comes back', async () => {
    const { call, api, clock, domainAdded } = linked()
    await domainAdded()
    const [mailbox] = api.state.identities
    const sets = () => api.made(`PUT /api/v1/mailboxes/${mailbox!.id}/event-webhook`).length
    await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(sets()).toBe(0)
    mailbox!.eventWebhook = null
    clock.now += 43_200_001
    await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(sets()).toBe(1)
    expect(mailbox!.eventWebhook).toMatchObject({ url: `${API}${EVENTS}` })
    await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(sets()).toBe(1)
  })

  test('fetches a file given by address and carries it in the email, and refuses one it cannot fetch', async () => {
    const { call, api, links, domainAdded } = linked()
    await domainAdded()
    links.hold('https://files.acme.test/report.pdf', fakeInboundBytes(1_000))
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, {
      ...letter,
      attachments: [{ filename: 'report.pdf', path: 'https://files.acme.test/report.pdf' }],
    })
    expect(sent.status).toBe(200)
    const [file] = api.sent()[0]!.body.attachments as { filename: string; content: string }[]
    expect(file!.filename).toBe('report.pdf')
    expect(atob(file!.content)).toHaveLength(1_000)

    const lost = await call('POST', API_PATHS.DASHBOARD_EMAILS, {
      ...letter,
      attachments: [{ filename: 'gone.pdf', path: 'https://files.acme.test/gone.pdf' }],
    })
    expect(lost.status).toBe(422)
    expect(lost.body.error.message).toContain('could not be fetched')
    expect(api.sent()).toHaveLength(1)
  })

  test('says a domain that was never taken to OpenEmail has to be verified first', async () => {
    const { call } = linked()
    const refused = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, from: 'hello@mail.example.com' })
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toContain('Verify the domain first')
  })

  test('refuses a key that is not an unlimited account key, and connects nothing with it', async () => {
    const mailbox = linked()
    mailbox.api.state.who = { type: 'mailbox' }
    const refused = await mailbox.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: DOMAIN })
    expect(refused.status).toBe(409)
    expect(refused.body.error.code).toBe('platform_link_refused')
    expect(refused.body.error.message).toContain('not an account API key')

    const scoped = linked()
    scoped.api.state.who = { type: 'account', domains: ['acme.test'] }
    const narrow = await scoped.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: DOMAIN })
    expect(narrow.body.error.message).toContain('limited to some domains')

    expect(await openEmailKeyProblem(KEY, 'https://openemail.test', mailbox.api.fetcher)).toContain('not an account API key')
    expect(await openEmailKeyProblem('oek_wrong', 'https://openemail.test', scoped.api.fetcher)).toContain('did not accept the API key')
    expect(await openEmailKeyProblem(KEY, 'http://openemail.test', scoped.api.fetcher)).toContain('not an https address')
    const fine = linked()
    expect(await openEmailKeyProblem(KEY, 'https://openemail.test', fine.api.fetcher)).toBeNull()
    fine.api.state.down = true
    expect(await openEmailKeyProblem(KEY, 'https://openemail.test', fine.api.fetcher)).toBeNull()
  })

  test('tries again a minute later when OpenEmail does not answer', async () => {
    const { call, api, clock } = linked()
    api.publish(DOMAIN, 'ownership')
    api.publish(DOMAIN, 'send')
    api.state.down = true
    const first = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: DOMAIN })
    expect(first.status).toBe(503)
    expect(first.body.error.code).toBe('platform_unreachable')
    api.state.down = false
    expect((await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: DOMAIN })).status).toBe(503)
    expect(api.state.calls).toHaveLength(0)
    clock.now += 60_001
    expect((await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: DOMAIN })).body.status).toBe('verified')
  })

  test('moves an email as OpenEmail reports each recipient, once, and tells the workspace', async () => {
    const { call, events, store, outbox, domainAdded } = linked()
    await domainAdded()
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/in', events: ['email.delivered', 'email.bounced'] })
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const leg = `${DASHBOARD_PLATFORM_SEND_KEY}${sent.body.id}#rcpt:ada@example.com`

    const submitted = await events([{ type: 'email.submitted', data: { deliveryId: leg, recipient: 'ada@example.com', status: 'queued' } }])
    expect(submitted.status).toBe(200)
    expect(submitted.body.outcome).toBe('accepted')
    expect((await store.get('emails', WORKSPACE, sent.body.id))!.status).toBe('sent')

    const relayed = await events([{ type: 'email.relayed', data: { deliveryId: leg, recipient: 'ada@example.com', dkim: 'pass' } }], 'batch_relayed')
    expect(relayed.body.outcome).toBe('accepted')
    const row = await store.get('emails', WORKSPACE, sent.body.id)
    expect(row!.status).toBe('delivered')
    expect(outbox.posts.filter((post) => post.body.includes('email.delivered'))).toHaveLength(1)

    const again = await events([{ type: 'email.relayed', data: { deliveryId: leg, recipient: 'ada@example.com', dkim: 'pass' } }], 'batch_relayed')
    expect(again.body.outcome).toBe('duplicate')
    expect((await store.get('emails', WORKSPACE, sent.body.id))!.events).toHaveLength(row!.events.length)
    expect(outbox.posts.filter((post) => post.body.includes('email.delivered'))).toHaveLength(1)
  })

  test('does not call an email failed over the notice of a try before the one that was taken', async () => {
    const { call, events, api, store, domainAdded } = linked()
    await domainAdded()
    api.state.faults['ada@example.com'] = ['temporary_failure']
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(sent.status).toBe(200)
    const leg = `${DASHBOARD_PLATFORM_SEND_KEY}${sent.body.id}#rcpt:ada@example.com`
    const told = await events([
      { type: 'email.submitted', data: { deliveryId: leg, recipient: 'ada@example.com', status: 'failed' } },
      { type: 'email.submitted', data: { deliveryId: leg, recipient: 'ada@example.com', status: 'queued' } },
    ])
    expect(told.status).toBe(200)
    const row = await store.get('emails', WORKSPACE, sent.body.id)
    expect(row!.status).toBe('sent')
    expect(row!.events.map((event) => event.type)).not.toContain('failed')

    api.state.lists.push({ id: 'lst_1', name: 'Do not send', scopeKind: 'account', scopeId: 'acc_01', direction: 'outbound', verdict: 'block', entries: [{ pattern: 'stop@example.com', note: null, createdAt: 0 }] })
    const partly = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, cc: 'stop@example.com' })
    expect(partly.status).toBe(200)
    const stopped = `${DASHBOARD_PLATFORM_SEND_KEY}${partly.body.id}#rcpt:stop@example.com`
    await events([{ type: 'email.submitted', data: { deliveryId: stopped, recipient: 'stop@example.com', status: 'failed' } }])
    const mixed = await store.get('emails', WORKSPACE, partly.body.id)
    expect(mixed!.events.map((event) => event.type)).toContain('failed')
  })

  test('reads a refusal at the door of the receiving server as a bounce, with its answer', async () => {
    const { call, events, store, domainAdded } = linked()
    await domainAdded()
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const leg = `${DASHBOARD_PLATFORM_SEND_KEY}${sent.body.id}#rcpt:ada@example.com`
    await events([{ type: 'email.failed', data: { deliveryId: leg, recipient: 'ada@example.com', reason: 'rejected', smtpReply: '550 5.1.1 no such user' } }])
    const bounced = await store.get('emails', WORKSPACE, sent.body.id)
    expect(bounced!.status).toBe('bounced')
    expect(bounced!.events.at(-1)!.detail).toBe('550 5.1.1 no such user')

    const other = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const otherLeg = `${DASHBOARD_PLATFORM_SEND_KEY}${other.body.id}#rcpt:ada@example.com`
    await events([{ type: 'email.failed', data: { deliveryId: otherLeg, recipient: 'ada@example.com', reason: 'suppressed' } }])
    const held = await store.get('emails', WORKSPACE, other.body.id)
    expect(held!.status).toBe('failed')
    expect(held!.events.at(-1)!.detail).toContain('do-not-send list')
  })

  test('puts a bounce that comes later as mail on the newest email to that address, and tells of the suppression', async () => {
    const { call, api, events, store, outbox, clock, domainAdded } = linked()
    await domainAdded()
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/in', events: ['suppression.added'] })
    const older = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    clock.now += 5_000
    const newer = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    api.state.suppressions.push({ address: 'ada@example.com', reason: 'hard_bounce', detail: '550 no such user', accountId: null, firstEventAt: Math.floor(clock.now / 1000) })
    const reported = await events([{ type: 'email.bounced', data: { recipient: 'ada@example.com', suppressed: true, status: '5.1.1' } }])
    expect(reported.body.outcome).toBe('accepted')
    expect((await store.get('emails', WORKSPACE, newer.body.id))!.status).toBe('bounced')
    expect((await store.get('emails', WORKSPACE, older.body.id))!.status).toBe('queued')
    const told = outbox.posts.filter((post) => post.body.includes('suppression.added'))
    expect(told).toHaveLength(1)
    expect(told[0]!.body).toContain('ada@example.com')

    const stranger = await events([{ type: 'email.complained', data: { recipient: 'nobody@example.com', suppressed: false } }])
    expect(stranger.body.outcome).toBe('ignored')
  })

  test('answers no to a batch it cannot trust, and asks again for one that came before its email was written', async () => {
    const { call, hook, events, store, clock, domainAdded } = linked()
    await domainAdded()
    const forged = await hook(EVENTS, { id: 'batch_x', scope: 'mailbox', sentAt: Math.floor(clock.now / 1000), events: [] }, 'another secret that nobody gave us at all')
    expect(forged.status).toBe(401)
    const stale = await hook(EVENTS, { id: 'batch_y', scope: 'mailbox', sentAt: Math.floor(clock.now / 1000) - 3_600, events: [] })
    expect(stale.status).toBe(401)

    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const leg = `${DASHBOARD_PLATFORM_SEND_KEY}${sent.body.id}#rcpt:ada@example.com`
    const early = `${DASHBOARD_PLATFORM_SEND_KEY}em_not_written_yet#rcpt:ada@example.com`
    const ts = Math.floor(clock.now / 1000)
    const batch = [
      { type: 'email.relayed', ts, data: { deliveryId: leg, recipient: 'ada@example.com', dkim: 'pass' } },
      { type: 'email.relayed', ts, data: { deliveryId: early, recipient: 'ada@example.com', dkim: 'pass' } },
    ]
    const first = await events(batch, 'batch_mixed')
    expect(first.status).toBe(503)
    expect((await store.get('emails', WORKSPACE, sent.body.id))!.status).toBe('delivered')

    clock.now += 601_000
    const later = await events(batch, 'batch_mixed')
    expect(later.status).toBe(200)
    const row = await store.get('emails', WORKSPACE, sent.body.id)
    expect(row!.events.filter((event) => event.type === 'delivered')).toHaveLength(1)
  })

  test('drops what OpenEmail says of an email this server refused, and waits half a minute for one it may still be writing', async () => {
    const { call, events, api, clock, domainAdded } = linked()
    await domainAdded()
    api.state.lists.push({ id: 'lst_1', name: 'Do not send', scopeKind: 'account', scopeId: 'acc_01', direction: 'outbound', verdict: 'block', entries: [{ pattern: 'ada@example.com', note: null, createdAt: 0 }] })
    const refused = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(refused.status).toBe(422)
    const [handed] = api.sent()
    const said = [{ type: 'email.submitted', data: { deliveryId: `${handed!.deliveryId}#rcpt:ada@example.com`, recipient: 'ada@example.com', status: 'failed' } }]
    const early = await events(said, 'batch_refused')
    expect(early.status).toBe(503)
    clock.now += 31_000
    const late = await events(said.map((event) => ({ ...event, ts: Math.floor((clock.now - 31_000) / 1000) })), 'batch_refused')
    expect(late.status).toBe(200)
    expect(late.body.outcome).toBe('ignored')
  })

  test('takes no message that is older than the marks that say it was taken', async () => {
    const { hook, call, clock, domainAdded } = linked()
    await domainAdded()
    const arrival = {
      deliveryId: 'dlv_old',
      from: 'grace@example.net',
      to: `support@${DOMAIN}`,
      receivedAt: Math.floor(clock.now / 1000) - 6 * 86_400 - 60,
      size: 100,
      message: { from: [{ email: 'grace@example.net', name: null }], subject: 'Old', text: 'Hi', attachments: [] },
    }
    const replayed = await hook(INBOUND, arrival)
    expect(replayed.status).toBe(200)
    expect(replayed.body.outcome).toBe('ignored')
    const fresh = await hook(INBOUND, { ...arrival, deliveryId: 'dlv_new', receivedAt: Math.floor(clock.now / 1000) - 3 * 86_400 })
    expect(fresh.body.outcome).toBe('accepted')
    expect((await call('GET', API_PATHS.DASHBOARD_INBOUND)).body.data).toHaveLength(1)
  })

  test('keeps mail that arrives for a domain that receives at OpenEmail, with the files it carries in the message and the ones it links', async () => {
    const { call, hook, api, links, files, outbox, clock, domainAdded } = linked()
    api.state.domains.push({ domain: DOMAIN, sendVerified: false, sendHold: null, sendOnly: false })
    await domainAdded()
    expect(api.state.domains).toEqual([expect.objectContaining({ sendOnly: false, sendVerified: true })])
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/in', events: ['email.received'] })
    const large = fakeInboundBytes(300_000)
    links.hold('https://openemail.test/api/v1/deliveries/fetch/tok_1', large)
    const arrival = {
      blobHash: 'abc',
      deliveryId: 'dlv_in_1',
      from: 'bounce@mailer.example.net',
      to: `support@${DOMAIN}`,
      receivedAt: Math.floor(clock.now / 1000),
      size: 310_000,
      message: {
        from: [{ email: 'grace@example.net', name: 'Grace Hopper' }],
        to: [{ email: `support@${DOMAIN}`, name: null }],
        cc: [],
        replyTo: [],
        subject: 'A question',
        text: 'See the picture.',
        html: '<p>See <img src="cid:logo@acme"></p>',
        messageId: '<q1@example.net>',
        inReplyTo: null,
        references: [],
        date: null,
        headers: {},
        auth: { spf: 'pass', dkim: 'pass', dmarc: 'pass', arc: null, junk: false },
        attachments: [
          { filename: 'logo.png', contentType: 'image/png', size: 5, content: btoa('12345'), contentId: '<logo@acme>', inline: true, section: '2' },
          { filename: 'scan.pdf', contentType: 'application/pdf', size: 300_000, content: null, contentOmitted: 'too_large', contentId: null, inline: false, section: '3', url: 'https://openemail.test/api/v1/deliveries/fetch/tok_1' },
        ],
      },
    }
    const taken = await hook(INBOUND, arrival)
    expect(taken.status).toBe(200)
    expect(taken.body.outcome).toBe('accepted')
    const list = await call('GET', API_PATHS.DASHBOARD_INBOUND)
    const [mail] = list.body.data
    expect(mail).toMatchObject({ from: 'grace@example.net', to: `support@${DOMAIN}`, subject: 'A question' })
    const shown = await call('GET', fillPath(API_PATHS.DASHBOARD_INBOUND_EMAIL, { id: mail.id }))
    expect(shown.body.text).toBe('See the picture.')
    expect(shown.body.files).toEqual([
      expect.objectContaining({ filename: 'logo.png', state: 'stored', contentId: 'logo@acme', disposition: 'inline', size: 5 }),
      expect.objectContaining({ filename: 'scan.pdf', state: 'stored', disposition: 'attachment', size: 300_000 }),
    ])
    const kept = await files.get(`inbound/${WORKSPACE}/${mail.id}/${shown.body.files[0].id}`)
    expect(await new Response(kept!.body).text()).toBe('12345')
    expect(outbox.posts.filter((post) => post.body.includes('email.received'))).toHaveLength(1)

    const again = await hook(INBOUND, arrival)
    expect(again.body.outcome).toBe('duplicate')
    expect((await call('GET', API_PATHS.DASHBOARD_INBOUND)).body.total).toBe(list.body.total)

    const stranger = await hook(INBOUND, { ...arrival, deliveryId: 'dlv_in_2', to: 'someone@not-ours.test' })
    expect(stranger.body.outcome).toBe('ignored')
    expect((await hook(INBOUND, arrival, 'another secret that nobody gave us at all')).status).toBe(401)
    expect(api.state.identities[0]!.discardIncoming).toBe(true)
  })

  test('puts mail that is forwarded to it into the inbox whose address it carries', async () => {
    const { call, hook, api, clock, domainAdded } = linked()
    api.state.domains.push({ domain: DOMAIN, sendVerified: false, sendHold: null, sendOnly: false })
    await domainAdded()
    const address = `help@${DOMAIN}`
    const made = await call('POST', API_PATHS.DASHBOARD_INBOXES, { address, forwarding: true })
    expect(made.status).toBe(200)
    const to = made.body.receivingAddress
    expect(to).toMatch(/^fwd-[0-9a-f]{32}@/)
    await hook(INBOUND, {
      deliveryId: 'dlv_forwarded',
      from: 'help+caf@elsewhere.test',
      to,
      receivedAt: Math.floor(clock.now / 1000),
      size: 400,
      message: {
        from: [{ email: 'grace@example.net', name: 'Grace Hopper' }],
        to: [{ email: address, name: null }],
        subject: 'Forwarded to you',
        text: 'Hello',
        messageId: '<fwd@example.net>',
        headers: { to: [`${address}, ${to}`] },
        attachments: [],
      },
    })
    const threads = (await call('GET', API_PATHS.DASHBOARD_THREADS)).body.data
    expect(threads).toHaveLength(1)
    expect(threads[0]).toMatchObject({ inboxId: made.body.id, subject: 'Forwarded to you', to: [address] })
    const [mail] = (await call('GET', API_PATHS.DASHBOARD_INBOUND)).body.data
    expect(mail).toMatchObject({ to: address, senderCheck: null })
  })

  test('joins an answer to its thread in an inbox by the headers OpenEmail reads out of the message', async () => {
    const { call, hook, api, clock, store, domainAdded } = linked()
    api.state.domains.push({ domain: DOMAIN, sendVerified: false, sendHold: null, sendOnly: false })
    await domainAdded()
    const support = `support@${DOMAIN}`
    const made = await call('POST', API_PATHS.DASHBOARD_INBOXES, { address: support })
    expect(made.status).toBe(200)
    let arrived = 0
    const arrive = (subject: string, text: string, headers: Record<string, unknown>, more: Record<string, unknown> = {}) => {
      arrived += 1
      clock.now += 1_000
      return hook(INBOUND, {
        deliveryId: `dlv_thread_${arrived}`,
        from: 'grace@example.net',
        to: support,
        receivedAt: Math.floor(clock.now / 1000),
        size: 400,
        message: { from: [{ email: 'grace@example.net', name: 'Grace Hopper' }], subject, text, messageId: `<g${arrived}@example.net>`, headers, attachments: [], ...more },
      })
    }
    const threads = async () => (await call('GET', API_PATHS.DASHBOARD_THREADS)).body.data
    const emailsOf = async (id: string) => (await call('GET', fillPath(API_PATHS.DASHBOARD_THREAD_EMAILS, { id }))).body.data

    await arrive('Where is my order?', 'It never came.', {
      'reply-to': ['=?UTF-8?Q?Orders=2C_Grace?= <orders@example.net>'],
      cc: ['Bo <bo@example.net>, "Lee, Kim" <kim@example.net>'],
      to: [`Support <${support}>`],
    })
    const [first] = await threads()
    const [question] = await emailsOf(first.id)
    expect(question).toMatchObject({ replyTo: ['Orders, Grace <orders@example.net>'], cc: ['Bo <bo@example.net>', 'Lee, Kim <kim@example.net>'], to: [`Support <${support}>`] })

    const answered = await call('POST', fillPath(API_PATHS.DASHBOARD_THREAD_REPLY, { id: first.id }), { text: 'It is on its way.' })
    expect(answered.status).toBe(200)
    const sent = api.sent().at(-1)!.body
    expect(sent.to).toEqual([{ email: 'orders@example.net' }])
    expect(sent.inReplyTo).toBe('<g1@example.net>')
    expect(sent.references).toEqual([`<${first.id}@${DOMAIN}>`, '<g1@example.net>'])
    expect(sent.headers ?? {}).not.toHaveProperty('References')

    await arrive('Thanks, and one more thing', 'Can it come on Friday?', { references: [(sent.references as string[]).join(' ')], 'in-reply-to': ['<unknown@example.net>'] })
    expect(await threads()).toHaveLength(1)
    await arrive('Something else', 'A new question.', {})
    expect(await threads()).toHaveLength(2)
    expect((await emailsOf(first.id)).map((email: any) => email.subject)).toEqual(['Where is my order?', 'Re: Where is my order?', 'Thanks, and one more thing'])

    await arrive('No headers were read', 'Still kept.', {}, { headers: 'broken' })
    expect(await threads()).toHaveLength(3)
    const links = await store.rows('inbox_emails', { workspaceId: WORKSPACE, limit: 10, offset: 0 })
    expect(links.every((link: any) => link.threadId && link.dueAt === null)).toBe(true)
  })

  test('holds a scheduled email here until its time, since OpenEmail keeps no schedule for it', async () => {
    const { call, api, store, ports, clock, domainAdded } = linked()
    await domainAdded()
    const at = new Date(clock.now + 3_600_000).toISOString()
    const made = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, scheduledAt: at })
    expect(made.status).toBe(200)
    expect(made.body.status).toBe('scheduled')
    expect(api.sent()).toHaveLength(0)
    expect(await handOverHeldEmails(store, ports)).toBe(0)

    const later = new Date(clock.now + 7_200_000).toISOString()
    const moved = await call('PATCH', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: made.body.id }), { scheduledAt: later })
    expect(moved.status).toBe(200)
    clock.now += 3_600_001
    expect(await handOverHeldEmails(store, ports)).toBe(0)
    clock.now += 3_600_001
    expect(await handOverHeldEmails(store, ports)).toBe(1)
    expect(api.sent()).toHaveLength(1)
    expect(api.sent()[0]!.body.sendAt).toBeUndefined()
    const row = await store.get('emails', WORKSPACE, made.body.id)
    expect(row!.status).toBe('queued')
    expect(row!.events.map((event) => event.detail)).toContain('Queued at its time.')
    expect(row!.providerId).toBe(`${DASHBOARD_PLATFORM_SEND_KEY}${made.body.id}`)

    const second = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, scheduledAt: new Date(clock.now + 3_600_000).toISOString() })
    const cancelled = await call('POST', fillPath(API_PATHS.DASHBOARD_EMAIL_CANCEL, { id: second.body.id }))
    expect(cancelled.body.status).toBe('canceled')
    clock.now += 3_600_001
    await handOverHeldEmails(store, ports)
    expect(api.sent()).toHaveLength(1)
  })

  test('keeps a held email waiting while OpenEmail is at its limit, and sends it once there is room', async () => {
    const { call, api, store, ports, clock, domainAdded } = linked()
    await domainAdded()
    const made = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, scheduledAt: new Date(clock.now + 60_000).toISOString() })
    api.state.limits.mailboxHour = 0
    clock.now += 60_001
    await handOverHeldEmails(store, ports)
    expect(api.sent()).toHaveLength(0)
    expect((await store.get('emails', WORKSPACE, made.body.id))!.status).toBe('queued')
    api.state.limits.mailboxHour = null
    clock.now += 300_000
    await handOverHeldEmails(store, ports)
    expect(api.sent()).toHaveLength(1)
  })

  test('keeps the do-not-send list of the account, shows who complained, and lifts a hard bounce', async () => {
    const { call, api, clock } = linked()
    const empty = await call('GET', API_PATHS.DASHBOARD_SUPPRESSIONS)
    expect(empty.body).toMatchObject({ data: [], connected: true })

    const added = await call('POST', API_PATHS.DASHBOARD_SUPPRESSIONS, { email: 'Stop@Example.com' })
    expect(added.status).toBe(200)
    expect(added.body).toMatchObject({ id: 'manual:stop@example.com', email: 'stop@example.com', reason: 'manual', removable: true })
    expect(api.state.lists).toEqual([
      expect.objectContaining({ name: 'Do not send', scopeKind: 'account', scopeId: 'acc_01', direction: 'outbound', verdict: 'block' }),
    ])
    api.state.suppressions.push(
      { address: 'angry@example.com', reason: 'complaint', detail: 'abuse', accountId: 'acc_01', firstEventAt: Math.floor(clock.now / 1000) },
      { address: 'gone@example.com', reason: 'hard_bounce', detail: '550 no such user', accountId: null, firstEventAt: Math.floor(clock.now / 1000) },
    )
    const listed = await call('GET', API_PATHS.DASHBOARD_SUPPRESSIONS)
    expect(listed.body.data.map((entry: any) => entry.id)).toEqual(['manual:stop@example.com', 'complaint:angry@example.com'])
    expect(listed.body.data[1]).toMatchObject({ reason: 'complaint', removable: false })
    expect(listed.body.hasMore).toBe(false)
    const full = await call('GET', `${API_PATHS.DASHBOARD_SUPPRESSIONS}?limit=1`)
    expect(full.body.data.map((entry: any) => entry.id)).toEqual(['manual:stop@example.com'])
    expect(full.body.hasMore).toBe(true)
    const rest = await call('GET', `${API_PATHS.DASHBOARD_SUPPRESSIONS}?limit=1&cursor=${encodeURIComponent(full.body.next)}`)
    expect(rest.body.data).toEqual([expect.objectContaining({ id: 'complaint:angry@example.com', reason: 'complaint', removable: false })])
    expect(rest.body.hasMore).toBe(false)

    const found = await call('GET', `${API_PATHS.DASHBOARD_SUPPRESSIONS}?q=gone@example.com`)
    expect(found.body.data).toEqual([expect.objectContaining({ id: 'bounce:gone@example.com', reason: 'bounce', removable: true })])
    const lifted = await call('DELETE', fillPath(API_PATHS.DASHBOARD_SUPPRESSION, { id: 'bounce:gone@example.com' }))
    expect(lifted.status).toBe(200)
    expect(api.state.suppressions.map((row) => row.address)).toEqual(['angry@example.com'])

    const kept = await call('DELETE', fillPath(API_PATHS.DASHBOARD_SUPPRESSION, { id: 'complaint:angry@example.com' }))
    expect(kept.status).toBe(422)
    expect(kept.body.error.code).toBe('suppression_refused')
    expect(kept.body.error.message).toContain('only OpenEmail can lift it')

    const removed = await call('DELETE', fillPath(API_PATHS.DASHBOARD_SUPPRESSION, { id: 'manual:stop@example.com' }))
    expect(removed.status).toBe(200)
    expect(api.state.lists[0]!.entries).toHaveLength(0)
    expect((await call('DELETE', fillPath(API_PATHS.DASHBOARD_SUPPRESSION, { id: 'manual:stop@example.com' }))).status).toBe(404)
  })

  test('refuses an address on the do-not-send list when an email names nobody else', async () => {
    const { call, domainAdded } = linked()
    await domainAdded()
    await call('POST', API_PATHS.DASHBOARD_SUPPRESSIONS, { email: 'ada@example.com' })
    const refused = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toContain('do-not-send list')
  })

  test('sends the mail of the server itself from the mailbox of its own domain, marked as written by a program', async () => {
    const { api, store, openEmail, domainAdded } = linked({ ...ENV, MAIL_FROM: `Acme <no-reply@${DOMAIN}>`, SUPPORT_EMAIL: 'help@acme.test' })
    const mail = openEmailPortsOf(openEmail!, { ...ENV, MAIL_FROM: `Acme <no-reply@${DOMAIN}>`, SUPPORT_EMAIL: 'help@acme.test' }, store).mail!
    const early = await mail({ to: 'ada@example.com', subject: 'Your code', text: '123456' })
    expect(early.accepted).toBe(false)
    expect(early.detail).toContain('Verify the domain first')

    await domainAdded()
    const sent = await mail({ to: 'ada@example.com', subject: 'Your code', text: '123456' })
    expect(sent.accepted).toBe(true)
    expect(api.sent()[0]!.body).toMatchObject({
      from: { email: `no-reply@${DOMAIN}`, name: 'Acme' },
      to: [{ email: 'ada@example.com' }],
      replyTo: [{ email: 'help@acme.test' }],
      autoSubmitted: 'auto-generated',
    })
  })
})

describe.each(Object.keys(STORES))('a broadcast through OpenEmail on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  const audienceWith = async (call: (method: string, path: string, body?: unknown) => Promise<any>, people: string[]) => {
    const audience = await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Product news' })
    for (const person of people) {
      await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: person, firstName: person.split('@')[0], audienceIds: [audience.body.id] })
    }
    return audience.body
  }

  test('goes out as fast as the account may send, leaves room for other mail, and loses nobody', async () => {
    const { call, api, store, ports, clock, domainAdded } = linked()
    await domainAdded()
    const people = Array.from({ length: 9 }, (_, index) => `reader${index}@example.com`)
    const audience = await audienceWith(call, people)
    api.state.limits.mailboxHour = 5
    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'News', subject: 'News', audienceId: audience.id, from: `news@${DOMAIN}`, text: 'Hi' })
    const started = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }))
    expect(started.body).toMatchObject({ status: 'sending', recipients: 4, failed: 0 })
    expect(api.sent()).toHaveLength(4)

    expect(await advanceDueBroadcasts(store, ports)).toBe(1)
    expect(api.sent()).toHaveLength(4)
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: draft.body.id }))).body).toMatchObject({ status: 'sending', recipients: 4, failed: 0 })

    api.state.counted = {}
    clock.now += 3_600_000
    await advanceDueBroadcasts(store, ports)
    expect(api.sent()).toHaveLength(8)
    api.state.counted = {}
    await advanceDueBroadcasts(store, ports)
    const done = await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: draft.body.id }))
    expect(done.body).toMatchObject({ status: 'sent', recipients: 9, failed: 0 })
    expect(api.sent().map((mail) => (mail.body.to as { email: string }[])[0]!.email).toSorted()).toEqual(people)
  })

  test('asks again for a reader under the same delivery id, so one OpenEmail already took is not sent twice', async () => {
    const { call, api, store, ports, clock, domainAdded } = linked()
    await domainAdded()
    const people = ['reader0@example.com', 'reader1@example.com', 'reader2@example.com']
    const audience = await audienceWith(call, people)
    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'News', subject: 'News', audienceId: audience.id, from: `news@${DOMAIN}`, text: 'Hi' })
    api.state.limits.accountDay = 1
    ports.room = null
    await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }))
    const sends = () => api.made(`POST /api/v1/mailboxes/${api.state.identities[0]!.id}/send`)
    const firstTry = sends().find((made) => (made.body.to as { email: string }[])[0]!.email === 'reader1@example.com')
    expect(firstTry).toBeDefined()
    api.state.limits.accountDay = null
    clock.now += 121_000
    await advanceDueBroadcasts(store, ports)
    const tries = sends().filter((made) => (made.body.to as { email: string }[])[0]!.email === 'reader1@example.com')
    expect(tries).toHaveLength(2)
    expect(tries[1]!.deliveryId).toBe(tries[0]!.deliveryId)
    expect(new Set(sends().map((made) => made.deliveryId)).size).toBe(3)
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: draft.body.id }))).body).toMatchObject({ status: 'sent', recipients: 3, failed: 0 })
  })

  test('counts a reader OpenEmail keeps failing on as failed and goes on with the others', async () => {
    const { call, api, waits, domainAdded } = linked()
    await domainAdded()
    const people = ['reader0@example.com', 'reader1@example.com', 'reader2@example.com']
    const audience = await audienceWith(call, people)
    api.state.faults['reader1@example.com'] = ['temporary_failure', 'temporary_failure', 'temporary_failure']
    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'News', subject: 'News', audienceId: audience.id, from: `news@${DOMAIN}`, text: 'Hi' })
    const done = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }))
    expect(done.body).toMatchObject({ status: 'sent', recipients: 2, failed: 1 })
    expect(waits).toEqual([500, 1_500])
  })

  test('keeps its counts right when a test address sits beside a reader OpenEmail makes wait', async () => {
    const { call, api, store, ports, clock, domainAdded } = linked()
    await domainAdded()
    const people = ['reader0@example.com', 'delivered@opensend.test', 'reader1@example.com']
    const audience = await audienceWith(call, people)
    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'News', subject: 'News', audienceId: audience.id, from: `news@${DOMAIN}`, text: 'Hi' })
    api.state.limits.accountDay = 0
    ports.room = async () => ({ left: 10, waitsFor: '' })
    const before = (await call('GET', API_PATHS.DASHBOARD_EMAILS)).body.total
    const started = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }))
    expect(started.status).toBe(200)
    expect(started.body).toMatchObject({ status: 'sending', recipients: 1, failed: 0 })
    clock.now += 121_000
    await advanceDueBroadcasts(store, ports)
    const waiting = await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: draft.body.id }))
    expect(waiting.body).toMatchObject({ status: 'sending', recipients: 1, failed: 0 })
    expect((await call('GET', API_PATHS.DASHBOARD_EMAILS)).body.total).toBe(before + 1)

    api.state.limits.accountDay = null
    for (let run = 0; run < 3; run += 1) {
      clock.now += 121_000
      await advanceDueBroadcasts(store, ports)
    }
    const done = await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: draft.body.id }))
    expect(done.body).toMatchObject({ status: 'sent', recipients: 3, failed: 0 })
    expect((await call('GET', API_PATHS.DASHBOARD_EMAILS)).body.total).toBe(before + 3)
    expect(api.sent().map((mail) => (mail.body.to as { email: string }[])[0]!.email).toSorted()).toEqual(['reader0@example.com', 'reader1@example.com'])
  })

  test('picks up where the limit stopped it, without sending anybody a second copy', async () => {
    const { call, api, store, ports, clock, domainAdded } = linked()
    await domainAdded()
    const people = Array.from({ length: 6 }, (_, index) => `reader${index}@example.com`)
    const audience = await audienceWith(call, people)
    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'News', subject: 'News', audienceId: audience.id, from: `news@${DOMAIN}`, text: 'Hi' })
    api.state.limits.accountDay = 2
    ports.room = null
    const started = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }))
    expect(started.body).toMatchObject({ status: 'sending', recipients: 2, failed: 0 })
    expect(api.sent()).toHaveLength(2)

    api.state.limits.accountDay = null
    clock.now += 121_000
    await advanceDueBroadcasts(store, ports)
    const done = await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: draft.body.id }))
    expect(done.body).toMatchObject({ status: 'sent', recipients: 6, failed: 0 })
    expect(api.sent().map((mail) => (mail.body.to as { email: string }[])[0]!.email).toSorted()).toEqual(people)
  })
})
