import {
  DASHBOARD_BROADCAST_CHUNK,
  DASHBOARD_BROADCAST_LANES,
  DASHBOARD_BROADCAST_ROUNDS_MS,
} from '#api/constants/dashboard-broadcasts'
import {
  DASHBOARD_PLATFORM_KEY_SCOPES,
  DASHBOARD_PLATFORM_OWNER_SCOPES,
  DASHBOARD_PLATFORM_TAG_EMAIL,
  DASHBOARD_PLATFORM_TAG_WORKSPACE,
} from '#api/constants/dashboard-platform'
import { beforeEach, describe, expect, test } from 'bun:test'
import { DASHBOARD_PLAN_ORDER, DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import { API_PATHS } from '#api/constants/api-paths'
import { APP_API_ORIGIN } from '#api/constants/app-config'
import { fillPath } from '#api/constants/paths'
import { dashboardPlatform, platformKeyRefused } from '#api/lib/dashboard/platform'
import { dashboardPorts, platformPortsOf } from '#api/lib/dashboard/ports'
import { advanceAutomations } from '#api/lib/dashboard/automation-engine'
import { advanceDueBroadcasts } from '#api/lib/dashboard/broadcast-send'
import { tidyOldRows } from '#api/lib/dashboard/housekeeping'
import { signedWith } from '#api/lib/dashboard/seal'
import { deliverDueWebhooks } from '#api/lib/dashboard/webhook-delivery'
import { closeWorkspace } from '#api/lib/dashboard/workspace-close'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { fakePlatform } from '#api/testing/fake-platform'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardActor,
  DashboardEnv,
  DashboardPorts,
  DashboardStore,
  DashboardTransportResult,
} from '#api/types/interfaces/dashboard'

const ORIGIN = 'http://localhost'
const OWNER = 'nm_live_owner'
const WORKSPACE = 'ws_demo'
const BROADCAST_ROUND = DASHBOARD_BROADCAST_CHUNK * DASHBOARD_BROADCAST_LANES
const APP = 'https://app.opensend.test'
const INVITATION = `${APP}/invitation`
const ENV: DashboardEnv = {
  DASHBOARD_DEMO: 'on',
  COOKIE_DOMAIN: 'localhost',
  NEXTMAIL_API_KEY: OWNER,
  NEXTMAIL_API_URL: 'https://platform.test',
  API_URL: 'https://api.opensend.test',
  AUTH_SECRET: 'a secret that is long enough to seal with',
}
const EVENTS = fillPath(API_PATHS.DASHBOARD_PLATFORM_EVENTS, { workspaceId: WORKSPACE })

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(Date.now())),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(Date.now())),
}

let makeStore = STORES.memory!

const freePlan = async (store: DashboardStore) => {
  const workspace = await store.get('workspaces', WORKSPACE, WORKSPACE)
  return store.put('workspaces', { ...workspace!, plan: { ...workspace!.plan, id: 'free' } })
}

const ownerOf = (workspaceId: string): DashboardActor => ({
  kind: 'session',
  workspaceId,
  userId: 'user_owner',
  keyId: null,
  name: 'Ada',
  email: 'ada@example.com',
  image: null,
  role: 'owner',
  scopes: [],
  domainId: null,
  mode: 'live',
})

const slowly = (ports: DashboardPorts, clock: { now: number }) => {
  const deliver = ports.deliverMany!
  ports.deliverMany = (...given) => {
    clock.now += DASHBOARD_BROADCAST_ROUNDS_MS
    return deliver(...given)
  }
}

const losesFirstAnswer = (ports: DashboardPorts) => {
  const { deliver, deliverMany } = ports
  let answers = 0
  const cut = (taken: DashboardTransportResult): DashboardTransportResult =>
    answers > 1 ? taken : { accepted: false, unreachable: true, providerId: null, detail: 'The line was cut.' }
  ports.deliver = async (...given) => {
    const taken = await deliver!(...given)
    answers += 1
    return cut(taken)
  }
  ports.deliverMany = async (...given) => {
    const taken = await deliverMany!(...given)
    answers += 1
    return taken.map(cut)
  }
}

const linked = (env: DashboardEnv = ENV, ownerScopes?: readonly string[]) => {
  const store = makeStore()
  const api = fakePlatform(OWNER, Date.now, ownerScopes)
  const clock = { now: Date.now() }
  const outbox = {
    status: 200,
    posts: [] as { url: string; body: string; headers: Record<string, string> }[],
  }
  const base: DashboardPorts = {
    ...dashboardPorts(),
    now: () => clock.now,
    post: async (url, body, headers) => {
      outbox.posts.push({ url, body, headers })
      if (outbox.status === 0) throw new TypeError('fetch failed')
      return { status: outbox.status }
    },
  }
  const platform = dashboardPlatform(env, store, base, { fetcher: api.fetcher, maxRetries: 0 })
  const ports: DashboardPorts = {
    ...base,
    ...platformPortsOf(platform, env, store),
    appUrl: APP,
    apiUrl: 'https://api.opensend.test',
    sign: (value) => signedWith(env.AUTH_SECRET ?? '', value),
  }
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => null,
    platform: () => platform,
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
  const page = async (method: string, path: string) => {
    const answer = await app.fetch(new Request(`${ORIGIN}${path}`, { method }), env)
    return { status: answer.status, type: answer.headers.get('content-type') ?? '', text: await answer.text() }
  }
  const event = async (payload: unknown, secret?: string, path: string = EVENTS) => {
    const text = JSON.stringify(payload)
    const headers = await api.signed(secret ?? api.state.hooks[0]?.secret ?? 'none', text, clock.now)
    const answer = await app.fetch(
      new Request(`${ORIGIN}${path}`, { method: 'POST', headers, body: text }),
      env,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  const made = (route: string) =>
    api.state.calls.filter((made) => `${made.method} ${made.path.split('?')[0]}` === route)
  return { store, api, call, event, made, platform, ports, clock, outbox, page }
}

const hmac = async (secret: string, text: string): Promise<string> => {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const signed = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text))
  return [...new Uint8Array(signed)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

const letter = { from: 'Acme <hello@mail.example.com>', to: 'ada@example.com', subject: 'Hi', text: 'Hello' }

describe.each(Object.keys(STORES))('the platform layer on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('links a workspace to the platform once, with its own key and its own hook', async () => {
    const { call, made, api, store } = linked()
    const first = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'send.acme.test' })
    expect(first.status).toBe(200)
    expect(made('POST /profiles')).toHaveLength(1)
    expect(made('POST /profiles')[0]!.key).toBe(OWNER)
    const link = await store.get('platform_links', WORKSPACE, 'link')
    expect(made('POST /profiles')[0]!.idempotencyKey).toBe(
      `opensend-profile:${WORKSPACE}:${link!.createdAt}`,
    )
    expect(made('POST /profiles')[0]!.body).toEqual({ name: WORKSPACE, externalId: WORKSPACE })
    const profile = Object.values(api.state.profiles)[0]!
    expect(profile.startsWith('prf_')).toBe(true)
    expect(link?.platformWorkspaceId).toBe(profile)
    expect(made('POST /keys')[0]!.body.workspaceId).toBe(profile)
    expect(made('POST /keys')[0]!.idempotencyKey).toBe(
      `opensend-key:${WORKSPACE}:${link!.createdAt}`,
    )
    expect(made('POST /keys')[0]!.body.scopes).toContain('emails:send')
    const hook = fillPath(API_PATHS.DASHBOARD_HOOK_NEXTMAIL_WORKSPACE, { workspaceId: WORKSPACE })
    expect(api.state.hooks[0]!.url).toBe(`https://api.opensend.test${hook}`)

    const tenant = made('POST /domains')[0]!.key
    expect(tenant).not.toBe(OWNER)
    expect(tenant.startsWith('nm_live_')).toBe(true)

    expect(link?.state).toBe('ready')
    expect(link?.keyToken).not.toContain(tenant)
    expect(link?.webhookSecret).not.toContain(api.state.hooks[0]!.secret)

    await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'two.acme.test' })
    expect(made('POST /profiles')).toHaveLength(1)
    expect(made('POST /keys')).toHaveLength(1)
    expect(made('POST /webhooks')).toHaveLength(1)
  })

  test('shows the platform records of a new domain, routes its inbound mail and verifies through it', async () => {
    const { call, api, made } = linked()
    const added = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'Send.Acme.test' })
    expect(added.body.status).toBe('pending')
    expect(added.body.records).toEqual([
      { id: 'mx-0', type: 'MX', host: 'send', value: 'feedback.platform.test', priority: 10, ttl: 'Auto', status: 'pending' },
      { id: 'txt-1', type: 'TXT', host: '@', value: 'v=spf1 include:platform.test ~all', priority: null, ttl: 'Auto', status: 'pending' },
      { id: 'mx-3', type: 'MX', host: '@', value: 'inbound.platform.test', priority: 10, ttl: 'Auto', status: 'pending' },
    ])
    expect(api.state.routes[0]).toMatchObject({ pattern: '*', action: 'webhook', webhookId: api.state.hooks[0]!.id })

    const path = fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: added.body.id })
    const waiting = await call('POST', path)
    expect(waiting.body.status).toBe('pending')

    api.state.domains[0]!.canSend = true
    const verified = await call('POST', path)
    expect(verified.body.status).toBe('verified')
    expect(verified.body.records.every((record: any) => record.status === 'verified')).toBe(true)
    expect(verified.body.events.at(-1).title).toBe('Every record verified')
    expect(made('POST /domains')).toHaveLength(1)
    expect(api.state.routes).toHaveLength(1)
  })

  test('calls a new domain pending while the platform has not checked it, though it lets it send', async () => {
    const { call, api } = linked()
    api.state.uncheckedDomains = true
    const added = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'fresh.acme.test' })
    expect(api.state.domains[0]).toMatchObject({ unchecked: true })
    expect(added.body.status).toBe('pending')
    const path = fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: added.body.id })
    expect((await call('POST', path)).body.status).toBe('pending')
    api.state.domains[0]!.canSend = true
    expect((await call('POST', path)).body.status).toBe('verified')
  })

  test('adopts a domain the platform workspace already holds', async () => {
    const { call, api, made } = linked()
    await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'warm.acme.test' })
    const tenant = made('POST /domains')[0]!.key
    api.state.domains.push({ id: 'pd_held', workspace: api.state.keys[tenant]!, domain: 'held.acme.test', canSend: true, unchecked: false })
    const adopted = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'held.acme.test' })
    expect(adopted.status).toBe(200)
    expect(adopted.body.status).toBe('verified')
  })

  test('refuses a domain another platform workspace holds', async () => {
    const { call, api } = linked()
    api.state.domains.push({ id: 'pd_other', workspace: 'pw_other', domain: 'taken.acme.test', canSend: true, unchecked: false })
    const refused = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'taken.acme.test' })
    expect(refused.status).toBe(409)
    expect(refused.body.error.code).toBe('domain_refused')
    expect(refused.body.error.message).toBe('The sending platform refused this domain. It may belong to another account.')
    const mine = await call('GET', `${API_PATHS.DASHBOARD_DOMAINS}?q=taken.acme.test`)
    expect(mine.body.total).toBe(0)
  })

  test('removes the platform domain with ours', async () => {
    const { call, api, made } = linked()
    const added = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'gone.acme.test' })
    const removed = await call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: added.body.id }))
    expect(removed.status).toBe(200)
    expect(api.state.domains).toHaveLength(0)
    expect(api.state.calls.at(-1)!.path).toContain('confirm=gone.acme.test')
    expect(made(`DELETE /domains/${api.state.calls.at(-1)!.path.split('/')[2]!.split('?')[0]}`)).toHaveLength(1)
  })

  test('sends through the platform with the workspace key and remembers the platform id', async () => {
    const { call, api, store } = linked()
    const before = await call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(sent.status).toBe(200)
    expect(sent.body.status).toBe('queued')

    const [mail] = api.state.emails
    expect(mail!.key).not.toBe(OWNER)
    expect(mail!.idempotencyKey).toBe(`opensend-email:${sent.body.id}`)
    expect(mail!.body).toMatchObject({
      from: letter.from,
      to: ['ada@example.com'],
      subject: 'Hi',
      text: 'Hello',
      stream: 'transactional',
      tracking: { opens: true, clicks: false },
      tags: { opensend_email: sent.body.id, opensend_workspace: WORKSPACE },
    })
    const row = await store.get('emails', WORKSPACE, sent.body.id)
    expect(row?.providerId?.startsWith('pe_')).toBe(true)

    const after = await call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    const used = (answer: any) => answer.body.limits.find((limit: any) => limit.id === 'transactional').used
    expect(used(after)).toBe(used(before) + 1)
  })

  test('on a server of one\'s own, its own mail leaves through the workspace that verified the sender\'s domain', async () => {
    const note = { to: 'new@example.com', subject: 'Your code', text: '123456' }
    const cloud = linked({ ...ENV, MAIL_FROM: 'Acme <hello@mail.example.com>' })
    expect((await cloud.ports.mail!(note)).accepted).toBe(true)
    expect(cloud.api.state.emails.at(-1)!.key).toBe(OWNER)

    const own = linked({ ...ENV, SELF_HOSTED: 'on', MAIL_FROM: 'Acme <hello@mail.example.com>' })
    expect((await own.ports.mail!(note)).accepted).toBe(true)
    const [mail] = own.api.state.emails
    expect(mail!.key).not.toBe(OWNER)
    expect(own.api.state.keys[mail!.key]).toBe(own.api.state.keys[(await own.platform!.keyFor(WORKSPACE))])
    expect(mail!.body).toMatchObject({ from: 'Acme <hello@mail.example.com>', to: ['new@example.com'], subject: 'Your code' })

    const elsewhere = linked({ ...ENV, SELF_HOSTED: 'on', MAIL_FROM: 'hello@unknown.test' })
    await elsewhere.ports.mail!(note)
    expect(elsewhere.api.state.emails.at(-1)!.key).toBe(OWNER)
  })

  test('reaches the server NEXTMAIL_API_URL names for every call, so a team can send through its own', async () => {
    const { call, api } = linked({ ...ENV, NEXTMAIL_API_URL: 'https://mail.team.test' })
    expect((await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'send.acme.test' })).status).toBe(200)
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status).toBe(200)
    expect((await call('POST', API_PATHS.DASHBOARD_SUPPRESSIONS, { email: 'gone@example.com' })).status).toBe(200)
    const kinds = new Set(
      api.state.calls.map((made) => `${made.method} ${made.path.split('?')[0]!.split('/')[1]}`),
    )
    for (const kind of [
      'POST profiles',
      'POST keys',
      'POST webhooks',
      'POST domains',
      'POST emails',
      'POST suppressions',
    ]) {
      expect(kinds.has(kind)).toBe(true)
    }
    expect([...new Set(api.state.calls.map((made) => made.origin))]).toEqual(['https://mail.team.test'])
  })

  test('reaches the platform at its own address when no other is named', async () => {
    const env: DashboardEnv = { ...ENV }
    delete env.NEXTMAIL_API_URL
    const { call, api } = linked(env)
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status).toBe(200)
    expect(api.state.calls.length).toBeGreaterThan(0)
    expect([...new Set(api.state.calls.map((made) => made.origin))]).toEqual([APP_API_ORIGIN])
  })

  test('an email that answers another goes out as a raw message, which keeps its thread headers', async () => {
    const { call, api, made } = linked()
    const headers = { 'In-Reply-To': '<a@b.test>', references: '<a@b.test> <c@d.test>', 'X-Order': '42' }
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, {
      ...letter,
      cc: 'cara@example.com',
      bcc: 'bea@example.com',
      replyTo: 'desk@acme.test',
      subject: 'Re: Größe',
      html: '<p>Grüße</p>',
      attachments: [{ filename: 'a.txt', content: 'aGVsbG8=' }],
      headers,
    })
    expect([sent.status, sent.body.status]).toEqual([200, 'queued'])
    expect(made('POST /emails/raw').map((one) => one.idempotencyKey?.endsWith('-raw'))).toEqual([true])
    const [mail] = api.state.emails
    expect(mail!.body).toMatchObject({
      to: ['ada@example.com'],
      cc: ['cara@example.com'],
      bcc: ['bea@example.com'],
      stream: 'transactional',
    })
    expect(mail!.body.headers).toMatchObject({
      From: 'Acme <hello@mail.example.com>',
      To: 'ada@example.com',
      Cc: 'cara@example.com',
      'Reply-To': 'desk@acme.test',
      ...headers,
    })
    const message = String(mail!.body.message)
    expect(message).not.toContain('bea@example.com')
    expect(message).toContain('Gr=C3=BC=C3=9Fe')
    expect(message).toContain('aGVsbG8=')
    expect(Object.keys(mail!.body.headers as object)).not.toContain('Message-ID')
    expect(Object.keys(mail!.body.headers as object)).not.toContain('Date')
  })

  test('an answer keeps the headers that say how it was written, and a moved one no old date', async () => {
    const { call, api, made, clock } = linked()
    const headers = {
      'In-Reply-To': '<a@b.test>',
      'Auto-Submitted': 'auto-replied',
      Precedence: 'bulk',
      Importance: 'high',
      Priority: 'urgent',
      'Feedback-ID': 'one:acme',
    }
    const at = (days: number) => new Date(clock.now + days * 86_400_000).toISOString()
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, headers, scheduledAt: at(20) })
    expect([sent.status, sent.body.status]).toEqual([200, 'scheduled'])
    expect(made('POST /emails/raw')).toHaveLength(1)
    expect(api.state.emails[0]!.body.headers).toMatchObject(headers)
    const moved = await call('PATCH', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: sent.body.id }), { scheduledAt: at(1) })
    expect(moved.status).toBe(200)
    expect(api.state.emails.map((mail) => String(mail.body.message).match(/^date:/im))).toEqual([null])
  })

  test('an answer that cannot be written in plain letters still goes out, alone and in a batch', async () => {
    const { call, api, made } = linked()
    const headers = { 'In-Reply-To': '<a@b.test>' }
    const named = { attachments: [{ filename: 'Zo\u00eb \ud83d.txt', content: 'aGVsbG8=' }] }
    for (const over of [{ from: 'почта@mail.example.com' }, { from: 'Zoë <héllo@mail.example.com>' }]) {
      const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, headers, ...over })
      expect([over, sent.status, sent.body.status]).toEqual([over, 200, 'queued'])
    }
    expect(made('POST /emails/raw')).toEqual([])
    expect(api.state.emails.map((mail) => mail.body.headers)).toEqual([undefined, undefined])
    const broken = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, headers, ...named })
    expect(broken.status).toBe(200)
    expect(made('POST /emails/raw')).toHaveLength(1)
    expect(String(api.state.emails.at(-1)!.body.message)).toContain("filename*=UTF-8''Zo%C3%AB%20%EF%BF%BD.txt")
    api.state.emails.length = 0
    const batch = await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, {
      emails: [
        { ...letter, to: 'one@example.com', headers },
        { ...letter, to: 'two@example.com', headers, from: 'почта@mail.example.com' },
        { ...letter, to: 'three@example.com' },
      ],
    })
    expect(batch.body.data.map((item: any) => item.status)).toEqual(['queued', 'queued', 'queued'])
    expect(api.state.emails.map((mail) => (mail.body.to as string[])[0]).toSorted()).toEqual([
      'one@example.com',
      'three@example.com',
      'two@example.com',
    ])
  })

  test('an answer that cannot go out raw goes out as any other email', async () => {
    const { call, api, made } = linked()
    const headers = { 'In-Reply-To': '<a@b.test>' }
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, {
      ...letter,
      headers,
      attachments: [{ filename: 'a.pdf', path: 'https://files.acme.test/a.pdf' }],
    })
    expect(sent.status).toBe(200)
    expect(made('POST /emails/raw')).toEqual([])
    expect(api.state.emails.map((mail) => mail.body.headers)).toEqual([undefined])
    const refused = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, headers: { ...headers, Sender: 'boss@acme.test' } })
    expect([refused.status, refused.body.error.code]).toEqual([422, 'send_refused'])
    expect(made('POST /emails/raw')).toEqual([])
  })

  test('answers in a batch go out raw, and the others together', async () => {
    const { call, api, made, store } = linked()
    const thread = { 'In-Reply-To': '<a@b.test>' }
    api.state.refuseRecipients = ['left@example.com']
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, {
      emails: [
        { ...letter, to: 'one@example.com', headers: thread },
        { ...letter, to: 'two@example.com' },
        { ...letter, to: 'left@example.com', headers: thread },
        { ...letter, to: 'three@example.com' },
        { ...letter, to: 'four@example.com', headers: thread },
      ],
    })
    expect(sent.body.data.map((item: any) => item.error?.code ?? item.status)).toEqual([
      'queued',
      'queued',
      'send_refused',
      'queued',
      'queued',
    ])
    expect(made('POST /emails/batch')).toHaveLength(1)
    const raws = made('POST /emails/raw')
    expect(raws).toHaveLength(3)
    expect(new Set(raws.map((one) => one.idempotencyKey)).size).toBe(3)
    const joined = api.state.emails.filter((mail) => mail.body.raw)
    expect(joined.map((mail) => (mail.body.to as string[])[0]).toSorted()).toEqual([
      'four@example.com',
      'one@example.com',
    ])
    expect(await store.get('emails', WORKSPACE, sent.body.data[4].id)).toMatchObject({
      to: ['four@example.com'],
      status: 'queued',
    })
  })

  test('an email that answers another goes out alone where the platform takes no thread headers, and joined where it does', async () => {
    const { call, api, made } = linked()
    api.state.rawMissing = true
    const headers = { 'In-Reply-To': '<a@b.test>', references: '<a@b.test>', 'X-Order': '42' }
    const alone = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, headers })
    expect([alone.status, alone.body.status]).toEqual([200, 'queued'])
    expect(api.state.emails.map((mail) => mail.body.headers)).toEqual([{ 'X-Order': '42' }])

    api.state.joinsThreads = true
    const joined = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, headers })
    expect(joined.status).toBe(200)
    expect(api.state.emails.map((mail) => mail.body.headers)).toEqual([{ 'X-Order': '42' }, headers])

    const tries = made('POST /emails').length
    const refused = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, headers: { Sender: 'boss@acme.test' } })
    expect([refused.status, refused.body.error.code]).toEqual([422, 'send_refused'])
    expect(made('POST /emails')).toHaveLength(tries + 1)
    expect(made('POST /emails/raw')).toHaveLength(1)
  })

  test('a batch with answers in it hands every letter over once, and keeps the order', async () => {
    const { call, api, made, store } = linked()
    const thread = { 'In-Reply-To': '<a@b.test>', References: '<a@b.test>' }
    api.state.rawMissing = true
    await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, headers: thread })
    api.state.emails.length = 0
    api.state.refuseRecipients = ['gone@example.com', 'left@example.com']
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, {
      emails: [
        { ...letter, to: 'one@example.com', headers: thread },
        { ...letter, to: 'two@example.com' },
        { ...letter, to: 'gone@example.com' },
        { ...letter, to: 'left@example.com', headers: thread },
        { ...letter, to: 'three@example.com', headers: { ...thread, 'X-Order': '7' } },
      ],
    })
    expect(sent.body.data.map((item: any) => item.error?.code ?? item.status)).toEqual([
      'queued',
      'queued',
      'send_refused',
      'send_refused',
      'queued',
    ])
    expect(made('POST /emails/batch').map((one) => one.idempotencyKey?.endsWith('-alone'))).toEqual([false, true])
    const handed = api.state.emails.map((mail) => [(mail.body.to as string[])[0], mail.body.headers])
    expect(handed.toSorted()).toEqual([
      ['one@example.com', undefined],
      ['three@example.com', { 'X-Order': '7' }],
      ['two@example.com', undefined],
    ])
    const row = await store.get('emails', WORKSPACE, sent.body.data[4].id)
    expect(row).toMatchObject({ to: ['three@example.com'], status: 'queued' })
  })

  test('answers with the reason when the platform refuses, and keeps nothing', async () => {
    const { call, api } = linked()
    const before = await call('GET', API_PATHS.DASHBOARD_EMAILS)
    api.state.refuseSend = { status: 422, code: 'recipient_not_allowed', message: 'That recipient is suppressed.' }
    const refused = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(refused.status).toBe(422)
    expect(refused.body.error.code).toBe('send_refused')
    expect(refused.body.error.message).toContain('That recipient is suppressed.')
    expect((await call('GET', API_PATHS.DASHBOARD_EMAILS)).body.total).toBe(before.body.total)
  })

  test('says so when the platform cannot be reached, and keeps nothing', async () => {
    const { call, api } = linked()
    await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const before = await call('GET', API_PATHS.DASHBOARD_EMAILS)
    api.state.down = true
    const failed = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(failed.status).toBe(503)
    expect(failed.body.error.code).toBe('platform_unreachable')
    api.state.down = false
    expect((await call('GET', API_PATHS.DASHBOARD_EMAILS)).body.total).toBe(before.body.total)
  })

  test('has the platform send an event again when it comes before its send has written the email', async () => {
    const { call, event, store, clock } = linked()
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const row = await store.get('emails', WORKSPACE, sent.body.id)
    const tags = { [DASHBOARD_PLATFORM_TAG_EMAIL]: row!.id, [DASHBOARD_PLATFORM_TAG_WORKSPACE]: WORKSPACE }
    const about = { emailId: row!.providerId, recipients: ['ada@example.com'], tags }
    const path = fillPath(API_PATHS.DASHBOARD_EMAIL, { id: sent.body.id })
    const now = () => new Date(clock.now).toISOString()

    await store.remove('emails', WORKSPACE, row!.id)
    const delivered = { id: 'evt_early', type: 'email.delivered', createdAt: now(), data: about }
    expect((await event(delivered)).status).toBe(503)
    await store.put('emails', row!)
    expect(await event(delivered)).toEqual({ status: 200, body: { outcome: 'accepted' } })
    expect((await call('GET', path)).body.status).toBe('delivered')

    const kept = await store.get('emails', WORKSPACE, row!.id)
    await store.put('emails', { ...kept!, providerId: null })
    const opened = { id: 'evt_late', type: 'email.opened', createdAt: now(), data: about }
    expect((await event(opened)).status).toBe(503)
    await store.put('emails', kept!)
    expect(await event(opened)).toEqual({ status: 200, body: { outcome: 'accepted' } })
    expect((await call('GET', path)).body.status).toBe('opened')

    const old = new Date(clock.now - 20 * 60 * 1000).toISOString()
    await store.remove('emails', WORKSPACE, row!.id)
    const stale = await event({ id: 'evt_stale', type: 'email.clicked', createdAt: old, data: about })
    expect(stale).toEqual({ status: 200, body: { outcome: 'ignored' } })
    await store.put('emails', { ...kept!, providerId: null })
    const stuck = await event({ id: 'evt_stuck', type: 'email.clicked', createdAt: old, data: about })
    expect(stuck).toEqual({ status: 200, body: { outcome: 'ignored' } })
  })

  test('leaves an event of another workspace, or of mail it did not send, alone', async () => {
    const { call, event } = linked()
    await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const elsewhere = { [DASHBOARD_PLATFORM_TAG_EMAIL]: 'em_other', [DASHBOARD_PLATFORM_TAG_WORKSPACE]: 'ws_other' }
    const other = await event({ id: 'evt_other', type: 'email.delivered', createdAt: new Date().toISOString(), data: { emailId: 'pe_other', recipients: ['x@example.com'], tags: elsewhere } })
    expect(other).toEqual({ status: 200, body: { outcome: 'ignored' } })
    const untagged = await event({ id: 'evt_untagged', type: 'email.delivered', createdAt: new Date().toISOString(), data: { emailId: 'pe_other', recipients: ['x@example.com'], tags: {} } })
    expect(untagged).toEqual({ status: 200, body: { outcome: 'ignored' } })
  })

  test('takes the platform events in: status, timeline and metrics, once each', async () => {
    const { call, event, store } = linked()
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const row = await store.get('emails', WORKSPACE, sent.body.id)
    const about = { emailId: row!.providerId, recipients: ['ada@example.com'], tags: {} }
    const path = fillPath(API_PATHS.DASHBOARD_EMAIL, { id: sent.body.id })

    const delivered = await event({ id: 'evt_1', type: 'email.delivered', createdAt: new Date().toISOString(), data: { ...about, smtpResponse: '250 OK' } })
    expect(delivered).toEqual({ status: 200, body: { outcome: 'accepted' } })
    const first = await call('GET', path)
    expect(first.body.status).toBe('delivered')
    expect(first.body.events.at(-1)).toMatchObject({ type: 'delivered', detail: '250 OK' })

    expect((await event({ id: 'evt_1', type: 'email.delivered', createdAt: new Date().toISOString(), data: about })).body.outcome).toBe('duplicate')
    expect((await call('GET', path)).body.events).toHaveLength(first.body.events.length)

    await event({ id: 'evt_2', type: 'email.opened', createdAt: new Date().toISOString(), data: about })
    expect((await call('GET', path)).body.status).toBe('opened')
    await event({ id: 'evt_3', type: 'email.delivered', createdAt: new Date().toISOString(), data: about })
    expect((await call('GET', path)).body.status).toBe('opened')

    const day = new Date().toISOString().slice(0, 10)
    const counted = await store.get('metric_days', WORKSPACE, `${day}:mail.example.com`)
    expect(counted?.delivered).toBeGreaterThanOrEqual(2)
    expect(counted?.opened).toBeGreaterThanOrEqual(1)
  })

  test('counts an email once as opened and once as clicked, however often that happens, and tells of each', async () => {
    const { call, event, store, outbox, clock } = linked()
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/mail' })
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const row = await store.get('emails', WORKSPACE, sent.body.id)
    const day = new Date(clock.now).toISOString().slice(0, 10)
    const counts = async () => {
      const held = await store.get('metric_days', WORKSPACE, `${day}:mail.example.com`)
      return [held?.opened, held?.clicked]
    }
    const before = (await counts()).map((count) => count ?? 0)
    const happens = (id: string, type: string, first?: boolean) =>
      event({
        id,
        type,
        createdAt: new Date(clock.now).toISOString(),
        data: { emailId: row!.providerId, recipient: 'ada@example.com', tags: {}, first },
      })

    await happens('evt_open_1', 'email.opened', true)
    await happens('evt_open_2', 'email.opened', false)
    await happens('evt_open_3', 'email.opened')
    await happens('evt_open_4', 'email.opened', true)
    await happens('evt_click_1', 'email.clicked', true)
    await happens('evt_click_2', 'email.clicked', false)

    expect(await counts()).toEqual([before[0]! + 1, before[1]! + 1])
    const events = (await call('GET', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: sent.body.id }))).body.events
    expect(events.filter((moment: any) => moment.type === 'opened')).toHaveLength(4)
    expect(events.filter((moment: any) => moment.type === 'clicked')).toHaveLength(2)
    expect(outbox.posts.map((post) => JSON.parse(post.body).type).filter((type) => type === 'email.opened')).toHaveLength(4)
  })

  test('of an email to several people counts each of them who opened it', async () => {
    const { call, event, store, clock } = linked()
    const people = ['ada@example.com', 'grace@example.com', 'alan@example.com']
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, to: people })
    const row = await store.get('emails', WORKSPACE, sent.body.id)
    const day = new Date(clock.now).toISOString().slice(0, 10)
    const opened = async () => (await store.get('metric_days', WORKSPACE, `${day}:mail.example.com`))?.opened ?? 0
    const before = await opened()
    const opens = (id: string, recipient: string, first: boolean) =>
      event({
        id,
        type: 'email.opened',
        createdAt: new Date(clock.now).toISOString(),
        data: { emailId: row!.providerId, recipient, tags: {}, first },
      })

    await opens('evt_ada_1', people[0]!, true)
    await opens('evt_ada_2', people[0]!, false)
    await opens('evt_grace_1', people[1]!, true)
    await opens('evt_grace_2', people[1]!, false)

    expect(await opened()).toBe(before + 2)
  })

  test('keeps one sent in the timeline when the platform says it sent what it was handed, and still tells the endpoints', async () => {
    const { call, event, store, outbox } = linked()
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/mail' })
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const row = await store.get('emails', WORKSPACE, sent.body.id)
    await store.put('emails', {
      ...row!,
      status: 'sent',
      events: [...row!.events, { type: 'sent', at: Date.now(), detail: 'Handed to the sending provider.' }],
    })
    const about = { emailId: row!.providerId, recipients: ['ada@example.com'], tags: {} }
    const path = fillPath(API_PATHS.DASHBOARD_EMAIL, { id: sent.body.id })
    const before = (await call('GET', path)).body.events
    expect(before.filter((moment: any) => moment.type === 'sent')).toHaveLength(1)

    await event({ id: 'evt_s1', type: 'email.sent', createdAt: new Date().toISOString(), data: about })
    await event({ id: 'evt_s2', type: 'email.delivered', createdAt: new Date().toISOString(), data: { ...about, smtpResponse: '250 OK' } })

    const after = (await call('GET', path)).body.events
    expect(after.map((moment: any) => moment.type)).toEqual([...before.map((moment: any) => moment.type), 'delivered'])
    expect(after.find((moment: any) => moment.type === 'sent')).toEqual(before.find((moment: any) => moment.type === 'sent'))
    expect(outbox.posts.map((post) => JSON.parse(post.body).type)).toEqual(['email.sent', 'email.delivered'])
  })

  test('keeps the sent the platform reports when the email was only queued here', async () => {
    const { call, event, store } = linked()
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const row = await store.get('emails', WORKSPACE, sent.body.id)
    const path = fillPath(API_PATHS.DASHBOARD_EMAIL, { id: sent.body.id })
    expect((await call('GET', path)).body.events.some((moment: any) => moment.type === 'sent')).toBe(false)

    await event({ id: 'evt_q1', type: 'email.sent', createdAt: new Date().toISOString(), data: { emailId: row!.providerId, recipients: ['ada@example.com'], tags: {} } })

    const after = await call('GET', path)
    expect(after.body.status).toBe('sent')
    expect(after.body.events.filter((moment: any) => moment.type === 'sent')).toHaveLength(1)
  })

  test('marks a bounce and keeps the diagnostic', async () => {
    const { call, event, store } = linked()
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const row = await store.get('emails', WORKSPACE, sent.body.id)
    await event({ id: 'evt_b', type: 'email.bounced', createdAt: new Date().toISOString(), data: { emailId: row!.providerId, recipients: ['ada@example.com'], diagnostic: '550 no such user' } })
    const seen = await call('GET', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: sent.body.id }))
    expect(seen.body.status).toBe('bounced')
    expect(seen.body.events.at(-1).detail).toBe('550 no such user')
  })

  test('refuses an event that is not signed with the workspace secret', async () => {
    const { call, event } = linked()
    await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const payload = { id: 'evt_x', type: 'email.delivered', createdAt: new Date().toISOString(), data: { emailId: 'pe_1' } }
    expect((await event(payload, 'whsec_wrong')).status).toBe(401)
    const elsewhere = fillPath(API_PATHS.DASHBOARD_PLATFORM_EVENTS, { workspaceId: 'ws_nobody' })
    expect((await event(payload, undefined, elsewhere)).status).toBe(401)
  })

  test('ignores an event about an email this workspace did not send', async () => {
    const { call, event } = linked()
    await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const ignored = await event({ id: 'evt_n', type: 'email.delivered', createdAt: new Date().toISOString(), data: { emailId: 'pe_unknown' } })
    expect(ignored).toEqual({ status: 200, body: { outcome: 'ignored' } })
  })

  test('refreshes a domain when the platform says it changed', async () => {
    const { call, event, api } = linked()
    const added = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'later.acme.test' })
    api.state.domains[0]!.canSend = true
    const told = await event({ id: 'evt_d', type: 'domain.verified', createdAt: new Date().toISOString(), data: { domainId: api.state.domains[0]!.id, domain: 'later.acme.test' } })
    expect(told.body.outcome).toBe('accepted')
    const seen = await call('GET', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: added.body.id }))
    expect(seen.body.status).toBe('verified')
  })

  test('keeps the mail the platform routes to one of its domains, and counts it', async () => {
    const { call, event, made } = linked()
    await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'in.acme.test' })
    expect(made('POST /webhooks')[0]!.body.includeContent).toBeUndefined()
    expect(made('POST /webhooks')[0]!.body.eventTypes).toContain('email.routed')
    const before = await call('GET', API_PATHS.DASHBOARD_WORKSPACE)

    const arrived = await event({
      id: 'evt_in',
      type: 'email.routed',
      createdAt: new Date().toISOString(),
      data: {
        routedMessageId: 'rm_1',
        messageId: '<abc@sender.test>',
        from: 'Grace@Sender.test',
        fromName: 'Grace',
        subject: 'A question',
        to: 'support@in.acme.test',
        recipient: 'Support@in.acme.test',
        size: 2048,
        spam: false,
        content: {
          text: 'Does it work?',
          html: '<p>Does it work?</p>',
          truncated: false,
          attachments: [{ id: 'a1', filename: 'log.txt', mimeType: 'text/plain', size: 12, url: 'https://files.test/a1' }],
        },
      },
    })
    expect(arrived).toEqual({ status: 200, body: { outcome: 'accepted' } })

    const listed = await call('GET', `${API_PATHS.DASHBOARD_INBOUND}?domain=in.acme.test`)
    expect(listed.body.total).toBe(1)
    expect(listed.body.data[0]).toMatchObject({
      object: 'inbound_email',
      from: 'grace@sender.test',
      fromName: 'Grace',
      to: 'support@in.acme.test',
      subject: 'A question',
      attachments: 1,
    })
    const one = await call('GET', fillPath(API_PATHS.DASHBOARD_INBOUND_EMAIL, { id: listed.body.data[0].id }))
    expect(one.body).toMatchObject({
      text: 'Does it work?',
      html: '<p>Does it work?</p>',
      files: [{ filename: 'log.txt', mimeType: 'text/plain', size: 12 }],
    })
    expect(JSON.stringify(one.body)).not.toContain('files.test')

    const after = await call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    const received = (answer: any) => answer.body.limits.find((limit: any) => limit.id === 'received').used
    expect(received(after)).toBe(received(before) + 1)
  })

  test('keeps no more of a subject, a name or an id than a header line holds', async () => {
    const { call, event, store } = linked()
    await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'in.acme.test' })
    const long = 'x'.repeat(2_500_000)
    const arrived = await event({
      id: 'evt_long',
      type: 'email.routed',
      createdAt: new Date().toISOString(),
      data: {
        routedMessageId: 'rm_long',
        messageId: `<${long}>`,
        from: 'grace@sender.test',
        fromName: long,
        subject: `Hello ${long}`,
        to: 'support@in.acme.test',
        recipient: 'support@in.acme.test',
        content: { text: 'Hi' },
      },
    })
    expect(arrived.body).toEqual({ outcome: 'accepted' })
    const listed = await call('GET', `${API_PATHS.DASHBOARD_INBOUND}?domain=in.acme.test`)
    const row = await store.get('inbound', WORKSPACE, listed.body.data[0].id)
    expect([row!.subject, row!.fromName, row!.messageId].map((text) => text?.length)).toEqual([1_000, 1_000, 1_000])
    expect(row!.subject.startsWith('Hello x')).toBe(true)
    expect(JSON.stringify(row).length).toBeLessThan(5_000)
  })

  test('ignores routed mail for a domain the workspace does not have', async () => {
    const { call, event } = linked()
    await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'in.acme.test' })
    const stray = await event({
      id: 'evt_stray',
      type: 'email.routed',
      createdAt: new Date().toISOString(),
      data: { routedMessageId: 'rm_2', from: 'x@sender.test', to: 'who@elsewhere.test', recipient: 'who@elsewhere.test' },
    })
    expect(stray.body.outcome).toBe('ignored')
    expect((await call('GET', API_PATHS.DASHBOARD_INBOUND)).body.total).toBe(0)
  })

  test('posts a signed event to the endpoints that asked for it, and records the delivery', async () => {
    const { call, event, store, outbox } = linked()
    const wanted = await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/mail' })
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/opens', events: ['email.opened'] })
    const off = await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/off' })
    await call('PATCH', fillPath(API_PATHS.DASHBOARD_WEBHOOK, { id: off.body.id }), { status: 'disabled' })

    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const row = await store.get('emails', WORKSPACE, sent.body.id)
    await event({ id: 'evt_w1', type: 'email.delivered', createdAt: new Date().toISOString(), data: { emailId: row!.providerId, recipients: ['ada@example.com'], smtpResponse: '250 OK' } })

    expect(outbox.posts.map((post) => post.url)).toEqual(['https://hooks.acme.test/mail'])
    const [post] = outbox.posts
    const body = JSON.parse(post!.body)
    expect(body).toMatchObject({
      id: 'evt_w1',
      type: 'email.delivered',
      data: { emailId: sent.body.id, to: ['ada@example.com'], subject: 'Hi', detail: '250 OK' },
    })
    expect(post!.headers['opensend-event']).toBe('email.delivered')
    const [stamp, signature] = post!.headers['opensend-signature']!.split(',')
    expect(signature).toBe(`v1=${await hmac(wanted.body.secret, `${stamp!.slice(2)}.${post!.body}`)}`)

    const listed = await call('GET', fillPath(API_PATHS.DASHBOARD_WEBHOOK_DELIVERIES, { id: wanted.body.id }))
    expect(listed.body.total).toBe(1)
    expect(listed.body.data[0]).toMatchObject({ object: 'webhook_delivery', type: 'email.delivered', state: 'delivered', status: 200, attempts: 1 })
    const hooks = await call('GET', API_PATHS.DASHBOARD_WEBHOOKS)
    expect(hooks.body.data.find((hook: any) => hook.id === wanted.body.id).lastStatus).toBe(200)
  })

  test('takes only a public https address for an endpoint', async () => {
    const { call } = linked()
    const refused = [
      'http://hooks.acme.test/mail',
      'https://127.0.0.1/hook',
      'https://[::1]/hook',
      'https://localhost/hook',
      'https://intranet/hook',
      'https://db.internal/hook',
      'https://printer.local/hook',
      'https://user:secret@hooks.acme.test/mail',
      'https://localhost./hook',
      'https://localhost%2e/hook',
      'https://intranet./hook',
      'https://metadata.google.internal./hook',
      'https://printer.local./hook',
      'https://localhost.localdomain/hook',
      'https://router.home.arpa/hook',
      'https://127.0.0.1./hook',
      'https://0x7f000001/hook',
      'not an address',
    ]
    for (const url of refused) {
      const answer = await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url })
      expect([url, answer.status]).toEqual([url, 422])
    }
    const made = await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/mail' })
    expect(made.status).toBe(200)
    const moved = await call('PATCH', fillPath(API_PATHS.DASHBOARD_WEBHOOK, { id: made.body.id }), { url: 'https://10.0.0.8/hook' })
    expect(moved.status).toBe(422)
  })

  test('redelivers one delivery by hand: the same event and id, a new signature, one more try', async () => {
    const { call, event, store, outbox } = linked()
    const hook = await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/mail' })
    const other = await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/other' })
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const row = await store.get('emails', WORKSPACE, sent.body.id)
    outbox.status = 500
    await event({ id: 'evt_r1', type: 'email.delivered', createdAt: new Date().toISOString(), data: { emailId: row!.providerId, recipients: ['ada@example.com'] } })
    const listed = (await call('GET', fillPath(API_PATHS.DASHBOARD_WEBHOOK_DELIVERIES, { id: hook.body.id }))).body.data[0]
    expect(listed).toMatchObject({ state: 'pending', status: 500, attempts: 1 })

    outbox.status = 200
    const before = outbox.posts.length
    const again = await call('POST', fillPath(API_PATHS.DASHBOARD_WEBHOOK_REDELIVER, { id: hook.body.id, deliveryId: listed.id }))
    expect(again.status).toBe(200)
    expect(again.body).toMatchObject({ object: 'webhook_delivery', id: listed.id, state: 'delivered', status: 200, attempts: 2, nextAttemptAt: null })
    const posted = outbox.posts.slice(before).filter((post) => post.url === 'https://hooks.acme.test/mail')
    expect(posted).toHaveLength(1)
    expect(JSON.parse(posted[0]!.body).id).toBe(JSON.parse(outbox.posts.find((post) => post.url === 'https://hooks.acme.test/mail')!.body).id)

    const elsewhere = await call('POST', fillPath(API_PATHS.DASHBOARD_WEBHOOK_REDELIVER, { id: other.body.id, deliveryId: listed.id }))
    expect(elsewhere.status).toBe(404)
    const unknown = await call('POST', fillPath(API_PATHS.DASHBOARD_WEBHOOK_REDELIVER, { id: hook.body.id, deliveryId: 'evt_none:wh_none' }))
    expect(unknown.status).toBe(404)
  })

  test('tries a failed delivery again later, waits longer each time and then gives up', async () => {
    const { call, event, store, ports, clock, outbox } = linked()
    const hook = await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/mail' })
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const row = await store.get('emails', WORKSPACE, sent.body.id)
    outbox.status = 500
    const taken = await event({ id: 'evt_w2', type: 'email.bounced', createdAt: new Date().toISOString(), data: { emailId: row!.providerId, recipients: ['ada@example.com'] } })
    expect(taken.body.outcome).toBe('accepted')

    const path = fillPath(API_PATHS.DASHBOARD_WEBHOOK_DELIVERIES, { id: hook.body.id })
    const first = (await call('GET', path)).body.data[0]
    expect(first).toMatchObject({ state: 'pending', status: 500, attempts: 1 })

    expect(await deliverDueWebhooks(store, ports)).toBe(0)
    clock.now += 61_000
    expect(await deliverDueWebhooks(store, ports)).toBe(1)
    expect((await call('GET', path)).body.data[0]).toMatchObject({ state: 'pending', attempts: 2 })

    outbox.status = 0
    for (const wait of [300_000, 1_800_000, 7_200_000, 28_800_000]) {
      clock.now += wait + 1_000
      await deliverDueWebhooks(store, ports)
    }
    const last = (await call('GET', path)).body.data[0]
    expect(last).toMatchObject({ state: 'failed', attempts: 6, status: 0, nextAttemptAt: null })
    expect(last.error).toContain('fetch failed')
    clock.now += 90_000_000
    expect(await deliverDueWebhooks(store, ports)).toBe(0)
    expect(outbox.posts).toHaveLength(6)
  })

  test('delivers a waiting event once the endpoint answers again', async () => {
    const { call, event, store, ports, clock, outbox } = linked()
    const hook = await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/mail' })
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const row = await store.get('emails', WORKSPACE, sent.body.id)
    outbox.status = 503
    await event({ id: 'evt_w3', type: 'email.delivered', createdAt: new Date().toISOString(), data: { emailId: row!.providerId } })
    outbox.status = 204
    clock.now += 61_000
    await deliverDueWebhooks(store, ports)
    const seen = await call('GET', fillPath(API_PATHS.DASHBOARD_WEBHOOK_DELIVERIES, { id: hook.body.id }))
    expect(seen.body.data[0]).toMatchObject({ state: 'delivered', status: 204, attempts: 2 })
  })

  test('sends a test event on request and answers with what the endpoint said', async () => {
    const { call, outbox } = linked()
    const hook = await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/mail', events: ['email.bounced'] })
    const tested = await call('POST', fillPath(API_PATHS.DASHBOARD_WEBHOOK_TEST, { id: hook.body.id }))
    expect(tested.status).toBe(200)
    expect(tested.body).toMatchObject({ object: 'webhook_delivery', type: 'email.bounced', state: 'delivered', status: 200 })
    expect(JSON.parse(outbox.posts[0]!.body).data.test).toBe(true)
  })

  test('tells an endpoint about received mail', async () => {
    const { call, event, outbox } = linked()
    await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'in.acme.test' })
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/in', events: ['email.received'] })
    await event({ id: 'evt_w4', type: 'email.routed', createdAt: new Date().toISOString(), data: { routedMessageId: 'rm_9', from: 'grace@sender.test', to: 'support@in.acme.test', recipient: 'support@in.acme.test', subject: 'Hello' } })
    expect(outbox.posts).toHaveLength(1)
    expect(JSON.parse(outbox.posts[0]!.body)).toMatchObject({ type: 'email.received', data: { from: 'grace@sender.test', to: 'support@in.acme.test', subject: 'Hello' } })
  })

  const audienceWith = async (call: (method: string, path: string, body?: unknown) => Promise<any>, people: string[]) => {
    const audience = await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Product news' })
    const contacts = `${API_PATHS.DASHBOARD_CONTACTS}?audienceId=${audience.body.id}`
    const added = []
    for (const person of people) {
      const [first] = person.split('@')
      added.push(
        (await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: person, firstName: first, audienceIds: [audience.body.id] })).body,
      )
    }
    return { audience: audience.body, contacts, added }
  }

  test('keeps one contact for an address, in as many audiences as it joins, with the counts right', async () => {
    const { call } = linked()
    const people = async () =>
      (await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.limits.find((limit: any) => limit.id === 'contacts').used
    const start = await people()
    const { audience, contacts, added } = await audienceWith(call, ['Ada@Example.com', 'grace@example.com'])
    expect(added[0]).toMatchObject({
      object: 'contact',
      email: 'ada@example.com',
      firstName: 'Ada',
      status: 'subscribed',
      audienceIds: [audience.id],
      topics: {},
    })
    const counts = async (id: string = audience.id) =>
      (await call('GET', API_PATHS.DASHBOARD_AUDIENCES)).body.data.find((each: any) => each.id === id)
    expect(await counts()).toMatchObject({ contacts: 2, subscribed: 2, unsubscribed: 0 })
    expect(await people()).toBe(start + 2)

    const twice = await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'ADA@example.com' })
    expect(twice.status).toBe(409)
    expect(twice.body.error.code).toBe('contact_taken')
    expect((await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'new@example.com', audienceIds: ['aud_nope'] })).body.error.code).toBe('audience_missing')

    const other = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Beta' })).body
    const member = (id: string, contact: string) => fillPath(API_PATHS.DASHBOARD_AUDIENCE_CONTACT, { id, contact })
    const joined = await call('POST', member(other.id, 'ada@example.com'))
    expect(joined.status).toBe(200)
    expect(joined.body.audienceIds).toEqual([audience.id, other.id])
    expect((await call('POST', member(other.id, added[0].id))).body.audienceIds).toEqual([audience.id, other.id])
    expect(await counts(other.id)).toMatchObject({ contacts: 1, subscribed: 1, unsubscribed: 0 })
    expect(await people()).toBe(start + 2)
    expect((await call('POST', member(other.id, 'nobody@example.com'))).status).toBe(404)
    expect((await call('POST', member('aud_nope', added[0].id))).body.error.code).toBe('audience_missing')

    const one = fillPath(API_PATHS.DASHBOARD_CONTACT, { id: added[0].id })
    const off = await call('PATCH', one, { status: 'unsubscribed' })
    expect(off.body.status).toBe('unsubscribed')
    expect(off.body.unsubscribedAt).not.toBeNull()
    expect(await counts()).toMatchObject({ contacts: 2, subscribed: 1, unsubscribed: 1 })
    expect(await counts(other.id)).toMatchObject({ contacts: 1, subscribed: 0, unsubscribed: 1 })
    expect((await call('GET', `${contacts}&status=unsubscribed`)).body.total).toBe(1)
    expect((await call('GET', `${contacts}&q=ada`)).body.data.map((each: any) => each.email)).toEqual(['ada@example.com'])
    expect((await call('GET', `${API_PATHS.DASHBOARD_CONTACTS}?q=grace`)).body.data.map((each: any) => each.email)).toEqual(['grace@example.com'])
    expect((await call('GET', `${API_PATHS.DASHBOARD_CONTACTS}?status=unsubscribed`)).body.data.map((each: any) => each.id)).toEqual([added[0].id])
    const named = await call('PATCH', fillPath(API_PATHS.DASHBOARD_CONTACT, { id: 'ada@example.com' }), { firstName: 'Augusta' })
    expect(named.body).toMatchObject({ id: added[0].id, firstName: 'Augusta' })
    expect((await call('GET', `${contacts}&q=augusta`)).body.data.map((each: any) => each.email)).toEqual(['ada@example.com'])
    const byAddress = await call('GET', fillPath(API_PATHS.DASHBOARD_CONTACT, { id: 'ada@example.com' }))
    expect(byAddress.body).toMatchObject({ id: added[0].id, audienceIds: [audience.id, other.id] })
    const theirs = await call('GET', `${API_PATHS.DASHBOARD_AUDIENCES}?contact=ada@example.com`)
    expect(theirs.body.data.map((each: any) => each.id)).toEqual([audience.id, other.id])
    expect(theirs.body.total).toBe(2)

    const left = await call('DELETE', member(audience.id, added[0].id))
    expect(left.body.audienceIds).toEqual([other.id])
    expect((await call('DELETE', member(audience.id, added[0].id))).body.audienceIds).toEqual([other.id])
    expect(await counts()).toMatchObject({ contacts: 1, subscribed: 1, unsubscribed: 0 })
    expect((await call('GET', contacts)).body.data.map((each: any) => each.email)).toEqual(['grace@example.com'])

    const renamed = await call('PATCH', fillPath(API_PATHS.DASHBOARD_AUDIENCE, { id: other.id }), { name: 'Early access' })
    expect(renamed.body).toMatchObject({ id: other.id, name: 'Early access', contacts: 1 })

    expect((await call('DELETE', fillPath(API_PATHS.DASHBOARD_CONTACT, { id: 'nobody@example.com' }))).status).toBe(404)
    expect((await call('DELETE', one)).status).toBe(200)
    expect(await counts(other.id)).toMatchObject({ contacts: 0, subscribed: 0, unsubscribed: 0 })
    expect(await people()).toBe(start + 1)

    expect((await call('DELETE', fillPath(API_PATHS.DASHBOARD_AUDIENCE, { id: audience.id }))).status).toBe(200)
    const grace = await call('GET', fillPath(API_PATHS.DASHBOARD_CONTACT, { id: 'grace@example.com' }))
    expect(grace.body.audienceIds).toEqual([])
    expect(await people()).toBe(start + 1)
  })

  test('sends a broadcast to the subscribed contacts, each with their own unsubscribe link', async () => {
    const { call, api, store } = linked()
    const { audience, contacts, added } = await audienceWith(call, ['ada@example.com', 'grace@example.com', 'linus@example.com'])
    await call('PATCH', fillPath(API_PATHS.DASHBOARD_CONTACT, { id: added[2].id }), { status: 'unsubscribed' })
    api.state.calls.length = 0
    const before = await call('GET', API_PATHS.DASHBOARD_WORKSPACE)

    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, {
      name: 'December news',
      audienceId: audience.id,
      subject: 'News for {{first_name}}',
      from: 'Acme <news@mail.example.com>',
      text: 'Hello {{first_name}}.',
    })
    expect(draft.body.status).toBe('draft')
    const sent = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }))
    expect(sent.status).toBe(200)
    expect(sent.body).toMatchObject({ status: 'sent', recipients: 2, failed: 0 })

    expect(api.state.emails.map((mail) => (mail.body.to as string[])[0])).toEqual(['ada@example.com', 'grace@example.com'])
    const [first] = api.state.emails
    expect(first!.body).toMatchObject({ subject: 'News for ada', stream: 'broadcast', from: 'Acme <news@mail.example.com>' })
    const link = String(first!.body.text).split('Unsubscribe: ')[1]!
    expect(String(first!.body.text).startsWith('Hello ada.')).toBe(true)
    expect(link.startsWith('https://api.opensend.test/v1/unsubscribe/')).toBe(true)
    expect(first!.body.headers).toEqual({ 'List-Unsubscribe': `<${link}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' })
    expect(String(api.state.emails[1]!.body.text)).not.toContain(link)

    const mine = await call('GET', `${API_PATHS.DASHBOARD_EMAILS}?q=News for`)
    expect(mine.body.total).toBe(2)
    const stored = await store.get('emails', WORKSPACE, mine.body.data[0].id)
    expect(stored?.broadcastId).toBe(draft.body.id)
    expect(stored?.providerId?.startsWith('pe_')).toBe(true)
    const after = await call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    const used = (answer: any) => answer.body.limits.find((limit: any) => limit.id === 'marketing').used
    expect(used(after)).toBe(used(before) + 2)

    const again = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }))
    expect(again.status).toBe(409)
    expect((await call('GET', contacts)).body.total).toBe(3)
  })

  test('lets a reader unsubscribe from the link, once they confirm', async () => {
    const { call, api, page } = linked()
    const { audience, contacts } = await audienceWith(call, ['ada@example.com'])
    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'News', subject: 'News', audienceId: audience.id, from: 'news@mail.example.com', html: '<p>Hi {{first_name}}</p>' })
    await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }))
    const html = String(api.state.emails[0]!.body.html)
    expect(html).toContain('<p>Hi ada</p>')
    const link = html.match(/href="([^"]+)"/)![1]!
    const path = new URL(link).pathname

    const asked = await page('GET', path)
    expect(asked.status).toBe(200)
    expect(asked.type).toContain('text/html')
    expect(asked.text).toContain('Unsubscribe from this list?')
    expect((await call('GET', contacts)).body.data[0].status).toBe('subscribed')

    const done = await page('POST', path)
    expect(done.status).toBe(200)
    expect(done.text).toContain('You are unsubscribed')
    expect((await call('GET', contacts)).body.data[0].status).toBe('unsubscribed')
    expect((await page('POST', path)).status).toBe(200)
    const counts = (await call('GET', API_PATHS.DASHBOARD_AUDIENCES)).body.data.find((each: any) => each.id === audience.id)
    expect(counts).toMatchObject({ subscribed: 0, unsubscribed: 1 })

    const forged = `${path.slice(0, -4)}0000`
    expect((await page('GET', forged)).status).toBe(404)
    expect((await page('POST', forged)).status).toBe(404)
  })

  test('counts a delivered broadcast email on its broadcast, and reports who was refused', async () => {
    const { call, api, event, store } = linked()
    const { audience } = await audienceWith(call, ['ada@example.com', 'blocked@example.com'])
    api.state.refuseRecipients = ['blocked@example.com']
    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'News', subject: 'News', audienceId: audience.id, from: 'news@mail.example.com', text: 'Hi' })
    const sent = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }))
    expect(sent.body).toMatchObject({ status: 'sent', recipients: 1, failed: 1 })
    const mail = (await call('GET', `${API_PATHS.DASHBOARD_EMAILS}?q=ada@example.com`)).body.data[0]
    const row = await store.get('emails', WORKSPACE, mail.id)
    await event({ id: 'evt_bc', type: 'email.delivered', createdAt: new Date().toISOString(), data: { emailId: row!.providerId, recipients: ['ada@example.com'] } })
    const seen = await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: draft.body.id }))
    expect(seen.body.delivered).toBe(1)
  })

  test('finds the email of a broadcast whose answer was lost by the mark it carries, for two events in the same moment too', async () => {
    const { call, api, event, store, ports, clock } = linked()
    const { audience, added } = await audienceWith(call, ['ada@example.com'])
    losesFirstAnswer(ports)
    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'News', subject: 'News', audienceId: audience.id, from: 'news@mail.example.com', text: 'Hi {{first_name}}' })
    await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }))
    await call('PATCH', fillPath(API_PATHS.DASHBOARD_CONTACT, { id: added[0].id }), { firstName: 'Augusta' })
    await advanceDueBroadcasts(store, ports)
    expect(api.state.emails).toHaveLength(1)
    const rows = () => store.list('emails', { workspaceId: WORKSPACE, filters: { broadcastId: draft.body.id }, limit: 5, offset: 0 })
    expect((await rows()).rows).toMatchObject([{ status: 'queued', providerId: null }])

    const [taken] = Object.values(api.state.keyed).map(({ answer }) => JSON.parse(answer))
    const about = { emailId: taken.id, recipients: ['ada@example.com'], tags: taken.tags }
    const createdAt = new Date(clock.now).toISOString()
    const amend = store.amend.bind(store)
    const between: string[] = []
    store.amend = (async (...given: Parameters<DashboardStore['amend']>) => {
      if (given[0] === 'emails' && between.length === 0) {
        between.push('evt_lost_2')
        between.push((await event({ id: 'evt_lost_2', type: 'email.opened', createdAt, data: about })).body.outcome)
      }
      return amend(...given)
    }) as DashboardStore['amend']
    const delivered = await event({ id: 'evt_lost_1', type: 'email.delivered', createdAt, data: about })
    expect([delivered.body.outcome, ...between]).toEqual(['accepted', 'evt_lost_2', 'accepted'])
    expect((await rows()).rows).toMatchObject([{ status: 'opened', providerId: taken.id }])
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: draft.body.id }))).body).toMatchObject({ status: 'sent', recipients: 1, delivered: 1, failed: 0 })
  })

  test.each([
    ['the same email on the next try', null],
    ['found by its mark when it reads differently by then', 'Augusta'],
  ])('an email of an automation whose answer was lost is %s, and what became of it is told', async (_, renamed) => {
    const { call, api, event, store, ports, clock } = linked()
    const { added } = await audienceWith(call, ['ada@example.com'])
    losesFirstAnswer(ports)
    const { id } = (
      await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
        name: 'Welcome',
        trigger: { kind: 'event', event: 'user.arrived' },
        steps: [{ id: 'hello', kind: 'send_email', from: 'Acme <hello@mail.example.com>', subject: 'Hello', html: '<p>Hello {{first_name}}</p>' }],
      })
    ).body
    await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id }))
    await call('POST', API_PATHS.DASHBOARD_EVENT_SEND, { name: 'user.arrived', email: 'ada@example.com' })
    if (renamed) await call('PATCH', fillPath(API_PATHS.DASHBOARD_CONTACT, { id: added[0].id }), { firstName: renamed })
    for (let minute = 0; minute < 7; minute += 1) {
      clock.now += 60_000
      await advanceAutomations(store, ports)
    }
    const [taken] = Object.values(api.state.keyed).map(({ answer }) => JSON.parse(answer))
    const mail = async () =>
      (await store.list('emails', { workspaceId: WORKSPACE, limit: 50, offset: 0 })).rows.filter((row) => row.automation?.id === id)
    expect(api.state.emails).toHaveLength(1)
    expect(await mail()).toMatchObject([{ id: taken.tags[DASHBOARD_PLATFORM_TAG_EMAIL], providerId: renamed ? null : taken.id }])

    const about = { emailId: taken.id, recipients: ['ada@example.com'], tags: taken.tags }
    clock.now = Date.now()
    const bounced = await event({ id: 'evt_lost_3', type: 'email.bounced', createdAt: new Date(clock.now).toISOString(), data: { ...about, diagnostic: '550 no such user' } })
    expect(bounced).toEqual({ status: 200, body: { outcome: 'accepted' } })
    expect(await mail()).toMatchObject([{ status: 'bounced', providerId: taken.id }])
  })

  test('a send step that is walked again after its email was kept sends nothing and counts nothing twice, and one to a blocked address counts nothing', async () => {
    const { call, api, store, ports, clock } = linked()
    const { id } = (
      await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
        name: 'Welcome',
        trigger: { kind: 'event', event: 'user.arrived' },
        steps: [{ id: 'hello', kind: 'send_email', from: 'Acme <hello@mail.example.com>', subject: 'Hello', html: '<p>Hello</p>' }],
      })
    ).body
    await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id }))
    const used = async () => (await store.get('workspaces', WORKSPACE, WORKSPACE))!.usage.transactional
    const before = await used()
    api.state.blockedRecipients = ['gone@example.com']
    await call('POST', API_PATHS.DASHBOARD_EVENT_SEND, { name: 'user.arrived', email: 'gone@example.com' })
    const { rows: unsent } = await store.list('emails', { workspaceId: WORKSPACE, filters: { status: 'failed' }, limit: 5, offset: 0 })
    expect(unsent).toMatchObject([{ to: ['gone@example.com'] }])
    expect(await used()).toBe(before)
    await call('POST', API_PATHS.DASHBOARD_EVENT_SEND, { name: 'user.arrived', email: 'ada@example.com' })
    const [run] = (await store.list('automation_runs', { workspaceId: WORKSPACE, filters: { automationId: id }, limit: 5, offset: 0 })).rows
    expect(run!.log.at(-1)?.outcome).toBe('sent')
    const emailId = run!.log.at(-1)!.emailId!
    const kept = await store.get('emails', WORKSPACE, emailId)
    await store.put('emails', { ...kept!, status: 'delivered' })

    await store.put('automation_runs', { ...run!, status: 'running', stepId: 'hello', log: [], visits: {}, dueAt: clock.now, finishedAt: null })
    await advanceAutomations(store, ports)
    const walked = await store.get('automation_runs', WORKSPACE, run!.id)
    expect([walked!.status, walked!.log.at(-1)?.outcome, walked!.log.at(-1)?.emailId]).toEqual(['completed', 'sent', emailId])
    expect(api.state.emails).toHaveLength(1)
    expect((await store.get('emails', WORKSPACE, emailId))!.status).toBe('delivered')
    expect(await used()).toBe(before! + 1)
  })

  test('refuses a broadcast with nobody to send to, no subject, no body or a sender it may not use', async () => {
    const { call } = linked()
    const empty = await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Empty' })
    const send = async (body: Record<string, unknown>) => {
      const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'News', subject: 'News', ...body })
      return call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }))
    }
    const nobody = await send({ audienceId: empty.body.id, from: 'news@mail.example.com', text: 'Hi' })
    expect(nobody.status).toBe(409)
    expect(nobody.body.error.code).toBe('broadcast_empty')
    const { audience } = await audienceWith(call, ['ada@example.com'])
    expect((await send({ audienceId: audience.id, from: 'news@mail.example.com' })).body.error.code).toBe('email_no_body')
    const bare = await send({ audienceId: audience.id, from: 'news@mail.example.com', text: 'Hi', subject: ' ' })
    expect(bare.status).toBe(422)
    expect(bare.body.error.code).toBe('email_no_subject')
    const later = new Date(Date.now() + 3_600_000).toISOString()
    const unsent = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'Later', audienceId: audience.id, from: 'news@mail.example.com', text: 'Hi' })
    expect((await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: unsent.body.id }), { scheduledAt: later })).body.error.code).toBe('email_no_subject')
    expect((await send({ audienceId: audience.id, from: 'news@not-mine.test', text: 'Hi' })).body.error.code).toBe('email_domain_missing')
  })

  test('holds a scheduled broadcast until its time, then sends a large one in parts', async () => {
    const { call, api, store, ports, clock } = linked()
    const people = Array.from({ length: 280 }, (_, index) => `reader${index}@example.com`)
    const { audience } = await audienceWith(call, people)
    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'Big', subject: 'Big news', audienceId: audience.id, from: 'news@mail.example.com', text: 'Hi' })
    const later = new Date(clock.now + 3_600_000).toISOString()
    const held = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }), { scheduledAt: later })
    expect(held.body.status).toBe('scheduled')
    expect(await advanceDueBroadcasts(store, ports)).toBe(0)
    expect(api.state.emails).toHaveLength(0)

    clock.now += 3_600_001
    slowly(ports, clock)
    expect(await advanceDueBroadcasts(store, ports)).toBe(1)
    const part = await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: draft.body.id }))
    expect(part.body).toMatchObject({ status: 'sending', recipients: BROADCAST_ROUND })
    for (let tick = 1; tick < Math.ceil(people.length / BROADCAST_ROUND); tick++) {
      expect(await advanceDueBroadcasts(store, ports)).toBe(1)
    }
    const whole = await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: draft.body.id }))
    expect(whole.body).toMatchObject({ status: 'sent', recipients: 280, failed: 0 })
    expect(api.state.emails).toHaveLength(280)
    expect(new Set(api.state.emails.map((mail) => (mail.body.to as string[])[0])).size).toBe(280)
    expect(await advanceDueBroadcasts(store, ports)).toBe(0)
  })

  test('counts the opens and clicks of a broadcast unless they are switched off for it', async () => {
    const { call, api } = linked()
    const { audience } = await audienceWith(call, ['ada@example.com'])
    const draftOf = (name: string, extra: Record<string, unknown>) =>
      call('POST', API_PATHS.DASHBOARD_BROADCASTS, {
        name,
        audienceId: audience.id,
        subject: 'News',
        from: 'news@mail.example.com',
        text: 'Hello.',
        ...extra,
      })
    const counted = await draftOf('Counted', {})
    expect(counted.body).toMatchObject({ openTracking: true, clickTracking: true })
    const quiet = await draftOf('Quiet', { clickTracking: false })
    expect(quiet.body).toMatchObject({ openTracking: true, clickTracking: false })
    const changed = await call('PATCH', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: quiet.body.id }), { openTracking: false })
    expect(changed.body).toMatchObject({ openTracking: false, clickTracking: false })
    const copy = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_DUPLICATE, { id: quiet.body.id }))
    expect(copy.body).toMatchObject({ openTracking: false, clickTracking: false })
    const tried = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_TEST, { id: quiet.body.id }), { to: ['grace@example.com'] })
    expect(tried.status).toBe(200)

    for (const draft of [counted, quiet]) {
      const sent = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }))
      expect(sent.body.status).toBe('sent')
    }
    expect(api.state.emails.map((mail) => mail.body.tracking)).toEqual([
      { opens: false, clicks: false },
      { opens: true, clicks: true },
      { opens: false, clicks: false },
    ])
  })

  test('gives a broadcast the reply address of the workspace unless it has its own', async () => {
    const { call, api } = linked()
    const { audience } = await audienceWith(call, ['ada@example.com', 'grace@example.com'])
    await call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { replyTo: 'help@mail.example.com' })
    const draft = (extra: Record<string, unknown>) =>
      call('POST', API_PATHS.DASHBOARD_BROADCASTS, {
        name: 'News',
        audienceId: audience.id,
        subject: 'News',
        from: 'Acme <news@mail.example.com>',
        text: 'Hello.',
        ...extra,
      })
    const bare = await draft({})
    expect(bare.body.replyTo).toBe('')
    const test = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_TEST, { id: bare.body.id }), { to: 'me@example.com' })
    expect(test.body.replyTo).toBe('help@mail.example.com')
    await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: bare.body.id }))
    expect(api.state.emails.slice(-2).map((mail) => mail.body.replyTo)).toEqual(['help@mail.example.com', 'help@mail.example.com'])

    const own = await draft({ name: 'More news', replyTo: 'editor@mail.example.com' })
    await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: own.body.id }))
    expect(api.state.emails.slice(-2).map((mail) => mail.body.replyTo)).toEqual(['editor@mail.example.com', 'editor@mail.example.com'])
    const listed = await call('GET', `${API_PATHS.DASHBOARD_EMAILS}?q=News`)
    const kept = await Promise.all(
      listed.body.data.map((mail: any) => call('GET', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: mail.id }))),
    )
    expect(kept.map((mail: any) => mail.body.replyTo).toSorted()).toEqual([
      'editor@mail.example.com',
      'editor@mail.example.com',
      'help@mail.example.com',
      'help@mail.example.com',
      'help@mail.example.com',
    ])
  })

  test('copies a broadcast and sends a test of it without sending the broadcast', async () => {
    const { call, api } = linked()
    const { audience } = await audienceWith(call, ['ada@example.com', 'grace@example.com'])
    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, {
      name: 'December news',
      audienceId: audience.id,
      subject: 'News for {{first_name}}',
      from: 'Acme <news@mail.example.com>',
      replyTo: 'editor@mail.example.com',
      text: 'Hello {{email}}.',
    })
    expect(draft.body).toMatchObject({ replyTo: 'editor@mail.example.com', status: 'draft' })
    expect((await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'Bad', audienceId: audience.id, replyTo: 'nobody' })).status).toBe(422)

    const test = fillPath(API_PATHS.DASHBOARD_BROADCAST_TEST, { id: draft.body.id })
    const stranger = await call('POST', test, { to: 'me@example.com' })
    expect(stranger.status).toBe(200)
    expect(stranger.body).toMatchObject({ subject: '[Test] News for', to: ['me@example.com'], replyTo: 'editor@mail.example.com' })
    expect(api.state.emails[0]!.body.text).toBe('Hello me@example.com.')
    const known = await call('POST', test, { to: 'ada@example.com' })
    expect(known.body.subject).toBe('[Test] News for ada')
    expect(String(api.state.emails[1]!.body.text)).toContain('Unsubscribe: https://api.opensend.test/v1/unsubscribe/')
    const { token } = (await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Sender', access: 'sending' })).body
    const blind = await call('POST', test, { to: 'ada@example.com' }, { authorization: `Bearer ${token}` })
    expect(blind.body).toMatchObject({ subject: '[Test] News for', text: 'Hello ada@example.com.' })
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: draft.body.id }))).body).toMatchObject({ status: 'draft', delivered: 0 })

    const sent = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }))
    expect(sent.body.status).toBe('sent')
    expect(api.state.emails.at(-1)!.body.replyTo).toBe('editor@mail.example.com')
    const copy = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_DUPLICATE, { id: draft.body.id }))
    expect(copy.body).toMatchObject({
      name: 'December news (copy)',
      status: 'draft',
      scheduledAt: null,
      sentAt: null,
      delivered: 0,
      recipients: 2,
      replyTo: 'editor@mail.example.com',
      subject: 'News for {{first_name}}',
    })
    expect(copy.body.id).not.toBe(draft.body.id)
    const edited = await call('PATCH', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: copy.body.id }), { replyTo: '' })
    expect(edited.body.replyTo).toBe('')
  })

  test('lists the plans, marks the current one and refuses a checkout while payments are off', async () => {
    const { call } = linked()
    const plans = await call('GET', API_PATHS.DASHBOARD_BILLING_PLANS)
    expect(plans.status).toBe(200)
    expect(plans.body.connected).toBe(false)
    expect(plans.body.data.map((plan: any) => [plan.id, plan.priceCents, plan.sold, plan.soldYearly])).toEqual(
      DASHBOARD_PLAN_ORDER.map((id) => [id, DASHBOARD_PLANS[id].priceCents, false, false]),
    )
    const refused = await call('POST', API_PATHS.DASHBOARD_BILLING_CHECKOUT, { planId: 'pro' })
    expect(refused.status).toBe(409)
    expect(refused.body.error.code).toBe('billing_off')
    expect((await call('GET', API_PATHS.DASHBOARD_BILLING_INVOICES)).body.data).toEqual([])
  })

  test('reports which services are connected, and when the link to the platform is refused', async () => {
    const { call, api } = linked()
    const states = async () =>
      Object.fromEntries((await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.services.map((service: any) => [service.id, service.state]))
    expect(await states()).toEqual({ api: 'ok', sending: 'ok', receiving: 'ok', webhooks: 'ok', payments: 'off', assistant: 'off', images: 'off' })

    api.state.refuseHooks = { status: 422, code: 'webhook_url_private', message: 'That address cannot be called.' }
    await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(await states()).toMatchObject({ sending: 'ok', receiving: 'degraded' })
  })

  test('says sending is down for a workspace the platform will not link', async () => {
    const { call, api } = linked()
    api.state.refuseProfiles = { status: 403, code: 'workspace_limit', message: 'No more workspaces.' }
    await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const services = (await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.services
    expect(services.find((service: any) => service.id === 'sending').state).toBe('down')
    expect(services.find((service: any) => service.id === 'receiving').state).toBe('down')
  })

  test('takes any key the platform knows, whatever that key may do, and refuses one it does not know', async () => {
    const narrow = fakePlatform(OWNER, Date.now, DASHBOARD_PLATFORM_KEY_SCOPES)
    const asked = { fetcher: narrow.fetcher }
    expect(await platformKeyRefused(OWNER, 'https://platform.test', asked)).toBe(false)
    expect(narrow.state.calls.map((call) => `${call.method} ${call.path}`)).toEqual(['GET /keys/self'])
    expect(await platformKeyRefused('nm_live_nobody', 'https://platform.test', asked)).toBe(true)
    narrow.state.down = true
    expect(await platformKeyRefused(OWNER, 'https://platform.test', asked)).toBe(false)
  })

  test('uses the one key for everything when tenancy is shared', async () => {
    const { call, api, made } = linked({ ...ENV, PLATFORM_TENANCY: 'shared' })
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(sent.status).toBe(200)
    expect(made('POST /profiles')).toHaveLength(0)
    expect(made('POST /keys')).toHaveLength(0)
    expect(api.state.emails[0]!.key).toBe(OWNER)
    expect(api.state.hooks).toHaveLength(1)
  })

  test('gives a domain to one workspace where every workspace sends through the one key', async () => {
    const shared = linked({ ...ENV, PLATFORM_TENANCY: 'shared' })
    const mine = await shared.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'one.acme.test' })
    expect(mine.status).toBe(200)
    const theirs = { ...(await shared.store.get('domains', WORKSPACE, mine.body.id))!, id: 'dom_theirs', workspaceId: 'ws_theirs', createdAt: Date.now() + 1_000, platformDomainId: null, platformRouteId: null }
    const domains = shared.made('POST /domains').length
    await expect(shared.ports.domains!.add(theirs)).rejects.toMatchObject({
      code: 'domain_refused',
      message: 'The sending platform refused this domain. Another workspace of this server has this domain.',
      messageKey: 'errors.dashboard.domainRefused',
      params: { reason: 'Another workspace of this server has this domain.' },
    })
    await expect(shared.ports.domains!.check(theirs)).rejects.toMatchObject({ code: 'domain_refused' })
    expect(shared.made('POST /domains')).toHaveLength(domains)
    const again = await shared.call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: mine.body.id }))
    expect(again.status).toBe(200)

    const apart = linked()
    const first = await apart.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'one.acme.test' })
    const other = { ...(await apart.store.get('domains', WORKSPACE, first.body.id))!, id: 'dom_theirs', workspaceId: 'ws_theirs', createdAt: Date.now() + 1_000, platformDomainId: null, platformRouteId: null }
    const said = await apart.ports.domains!.add(other).then(() => '', (error: Error) => error.message)
    expect(said).not.toContain('Another workspace of this server has this domain.')
  })

  test('takes its webhook away with a workspace where the workspaces share the one key', async () => {
    const { call, api, made, store, ports } = linked({ ...ENV, PLATFORM_TENANCY: 'shared' })
    await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const [hook] = api.state.hooks
    expect(hook).toBeDefined()
    const workspace = await freePlan(store)
    await closeWorkspace({ actor: ownerOf(WORKSPACE), store, ports }, { confirm: workspace!.name })
    expect(made(`DELETE /webhooks/${hook!.id}`)).toHaveLength(1)
    expect(api.state.calls.filter((call) => call.method === 'DELETE' && call.path.startsWith('/workspaces'))).toHaveLength(0)
    expect(api.state.hooks).toHaveLength(0)
    expect(await store.get('platform_links', WORKSPACE, 'link')).toBeNull()
  })

  test('closes a workspace though the platform does not let its webhook go', async () => {
    const { call, api, store, ports } = linked({ ...ENV, PLATFORM_TENANCY: 'shared' })
    await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    api.state.refuseHooks = { status: 403, code: 'insufficient_scope', message: 'This API key does not have the "webhooks:write" scope.' }
    const workspace = await freePlan(store)
    await closeWorkspace({ actor: ownerOf(WORKSPACE), store, ports }, { confirm: workspace!.name })
    expect(api.state.hooks).toHaveLength(1)
    expect(await store.get('platform_links', WORKSPACE, 'link')).toBeNull()
    expect(await store.get('workspaces', WORKSPACE, WORKSPACE)).toBeNull()
  })

  test('closing a workspace removes its domains and its profile on the platform, then its rows', async () => {
    const { call, api, made, store, ports } = linked()
    await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'closing.example.com' })
    const ours = api.state.domains.filter((domain) => domain.domain === 'closing.example.com')
    expect(ours).toHaveLength(1)
    expect(Object.keys(api.state.profiles)).toHaveLength(1)
    const workspace = await freePlan(store)
    const closed = await closeWorkspace(
      { actor: ownerOf(WORKSPACE), store, ports },
      { confirm: workspace!.name },
    )
    expect(closed).toEqual({ object: 'workspace', id: WORKSPACE, deleted: true })
    expect(api.state.domains.some((domain) => domain.domain === 'closing.example.com')).toBe(false)
    expect(Object.keys(api.state.profiles)).toHaveLength(0)
    expect(made('DELETE /profiles/' + ours[0]!.workspace)).toHaveLength(1)
    expect(await store.get('platform_links', WORKSPACE, 'link')).toBeNull()
    expect(await store.get('workspaces', WORKSPACE, WORKSPACE)).toBeNull()
    expect((await store.list('emails', { workspaceId: WORKSPACE, limit: 5, offset: 0 })).total).toBe(0)
  })

  test('closing a workspace whose profile is already gone on the platform still closes it', async () => {
    const { call, api, store, ports, made } = linked()
    await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const profile = Object.values(api.state.profiles)[0]!
    for (const key of Object.keys(api.state.profiles)) delete api.state.profiles[key]
    const workspace = await freePlan(store)
    const closed = await closeWorkspace({ actor: ownerOf(WORKSPACE), store, ports }, { confirm: workspace!.name })
    expect(closed).toEqual({ object: 'workspace', id: WORKSPACE, deleted: true })
    expect(made('DELETE /profiles/' + profile)).toHaveLength(1)
    expect(await store.get('platform_links', WORKSPACE, 'link')).toBeNull()
  })

  test('makes a platform workspace instead where the platform has no profiles, as the engine', async () => {
    const { call, api, store, ports, made } = linked(ENV, [...DASHBOARD_PLATFORM_OWNER_SCOPES, 'account:write'])
    api.state.profilesMissing = true
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status).toBe(200)
    expect(made('POST /profiles')).toHaveLength(1)
    expect(made('POST /workspaces')).toHaveLength(1)
    const remote = Object.values(api.state.workspaces)[0]!
    expect(remote.startsWith('pw_')).toBe(true)
    expect((await store.get('platform_links', WORKSPACE, 'link'))?.platformWorkspaceId).toBe(remote)
    expect(made('POST /keys')[0]!.body.workspaceId).toBe(remote)
    const workspace = await freePlan(store)
    await closeWorkspace({ actor: ownerOf(WORKSPACE), store, ports }, { confirm: workspace!.name })
    expect(made('DELETE /workspaces/' + remote)).toHaveLength(1)
    expect(Object.keys(api.state.workspaces)).toHaveLength(0)
  })

  test('a workspace made again after closing gets a profile of its own', async () => {
    const { call, api, store, ports, platform, clock } = linked()
    await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const first = Object.values(api.state.profiles)[0]
    const workspace = await freePlan(store)
    await closeWorkspace({ actor: ownerOf(WORKSPACE), store, ports }, { confirm: workspace!.name })
    clock.now += 1000
    await platform!.keyFor(WORKSPACE)
    const second = Object.values(api.state.profiles)
    expect(second).toHaveLength(1)
    expect(second[0]).not.toBe(first)
  })

  test('nothing is removed when the platform refuses to let the workspace go', async () => {
    const { call, api, store, ports } = linked()
    await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const workspace = await freePlan(store)
    api.state.down = true
    await expect(
      closeWorkspace({ actor: ownerOf(WORKSPACE), store, ports }, { confirm: workspace!.name }),
    ).rejects.toBeDefined()
    api.state.down = false
    expect(await store.get('workspaces', WORKSPACE, WORKSPACE)).not.toBeNull()
    expect(await store.get('platform_links', WORKSPACE, 'link')).not.toBeNull()
    expect((await store.list('emails', { workspaceId: WORKSPACE, limit: 5, offset: 0 })).total).toBeGreaterThan(0)
  })

  test('still sends when the platform will not call our address, and says why on the link', async () => {
    const { call, api, store } = linked()
    api.state.refuseHooks = { status: 422, code: 'webhook_url_not_public', message: 'Use a public https address.' }
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(sent.status).toBe(200)
    expect(api.state.emails).toHaveLength(1)
    const link = await store.get('platform_links', WORKSPACE, 'link')
    expect(link?.state).toBe('ready')
    expect(link?.webhookId).toBeNull()
    expect(link?.refusal).toBe('events:webhook_url_not_public')
  })

  test('holds back and does not hammer the platform when linking is refused, and says the account is full', async () => {
    const { call, api, made, store } = linked()
    api.state.refuseProfiles = { status: 422, code: 'workspace_limit_reached', message: 'This workspace holds as many profiles as it may.' }
    const first = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(first.status).toBe(409)
    expect(first.body.error.code).toBe('platform_workspaces_full')
    expect((await store.get('platform_links', WORKSPACE, 'link'))?.refusal).toBe('workspace_limit_reached')
    const second = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(second.body.error.code).toBe('platform_workspaces_full')
    expect(made('POST /profiles')).toHaveLength(1)
  })

  test('says a link is still being made only while it is, and not once the platform refused it', async () => {
    const { call, api, store, ports } = linked()
    api.state.refuseProfiles = { status: 403, code: 'workspace_limit', message: 'No more workspaces.' }
    const refused = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(refused.status).toBe(409)
    expect(refused.body.error.code).toBe('platform_link_refused')
    expect(refused.body.error.message).toContain('workspace_limit')
    const link = await store.get('platform_links', WORKSPACE, 'link')
    await store.put('platform_links', { ...link!, state: 'pending', refusal: null, attempts: 1, updatedAt: ports.now() })
    const waiting = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(waiting.status).toBe(503)
    expect(waiting.body.error.code).toBe('platform_not_linked')
  })

  test('needs an owner key that holds every scope it gives a workspace, and says which one is missing', async () => {
    const without = DASHBOARD_PLATFORM_OWNER_SCOPES.filter((scope) => scope !== 'settings:write')
    const { call, store } = linked(ENV, without)
    const refused = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(refused.status).toBe(409)
    expect(refused.body.error.code).toBe('platform_link_refused')
    expect(refused.body.error.message).toContain('beyond_caller_authority')
    expect((await store.get('platform_links', WORKSPACE, 'link'))?.refusal).toBe('beyond_caller_authority')
    const enough = linked()
    expect((await enough.call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status).toBe(200)
    expect((await enough.call('GET', API_PATHS.DASHBOARD_SUPPRESSIONS)).status).toBe(200)
    expect(Object.values(enough.api.state.scopes).filter((scopes) => scopes !== enough.api.state.scopes[OWNER])).toEqual([
      DASHBOARD_PLATFORM_KEY_SCOPES,
    ])
  })

  test('will not link without a secret to seal the key with', async () => {
    const { call, made } = linked({ ...ENV, AUTH_SECRET: 'short' })
    const refused = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(refused.status).toBe(503)
    expect(made('POST /profiles')).toHaveLength(0)
  })

  test('emails an invitation from the system address when one is set', async () => {
    const { call, api } = linked({ ...ENV, MAIL_FROM: 'OpenSend <hello@opensend.test>' })
    const invited = await call('POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'new@example.com', role: 'member' })
    expect(invited.status).toBe(200)
    const [mail] = api.state.emails
    expect(mail!.key).toBe(OWNER)
    expect(mail!.body.from).toBe('OpenSend <hello@opensend.test>')
    expect(mail!.body.to).toEqual(['new@example.com'])
    expect(String(mail!.body.text)).toContain(INVITATION)
    expect(String(mail!.body.html)).toContain(`href="${INVITATION}"`)
    expect(String(mail!.body.html)).toContain('prefers-color-scheme: dark')
  })

  test('an answer to its own mail goes to the support address when one is set', async () => {
    const note = { to: 'new@example.com', subject: 'Your code', text: '123456' }
    const sender = { ...ENV, MAIL_FROM: 'OpenSend <no-reply@opensend.test>' }
    const bare = linked(sender)
    expect((await bare.ports.mail!(note)).accepted).toBe(true)
    expect(bare.api.state.emails.at(-1)!.body).not.toHaveProperty('replyTo')

    const helped = linked({ ...sender, SUPPORT_EMAIL: ' support@opensend.test ' })
    expect((await helped.ports.mail!(note)).accepted).toBe(true)
    expect(helped.api.state.emails.at(-1)!.body.replyTo).toBe('support@opensend.test')
    expect((await helped.ports.mail!({ ...note, replyTo: 'ada@example.com' })).accepted).toBe(true)
    expect(helped.api.state.emails.at(-1)!.body.replyTo).toBe('ada@example.com')

    const invited = await helped.call('POST', API_PATHS.DASHBOARD_MEMBERS, {
      email: 'new@example.com',
      role: 'member',
    })
    expect(invited.status).toBe(200)
    expect(helped.api.state.emails.at(-1)!.body.replyTo).toBe('support@opensend.test')
  })
})

describe.each(Object.keys(STORES))('the email API on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  const used = async (call: ReturnType<typeof linked>['call']): Promise<number> =>
    (await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.limits.find((limit: any) => limit.id === 'transactional').used

  test('passes every option of an email on to the platform and shows them on the email', async () => {
    const { call, api, store } = linked()
    const before = await used(call)
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, {
      ...letter,
      cc: 'grace@example.com',
      bcc: ['audit@example.com'],
      replyTo: 'support@example.com',
      headers: { 'X-Order': '1042', 'List-Unsubscribe': '<https://acme.test/u>' },
      tags: { kind: 'receipt', month: '2026-11' },
      attachments: [
        { filename: 'hello.txt', content: 'aGVsbG8=', contentType: 'text/plain' },
        { filename: 'invoice.pdf', path: 'https://files.acme.test/invoice.pdf' },
        { filename: 'logo.png', content: 'aGk=', contentType: 'image/png', contentId: 'logo' },
      ],
    })
    expect(sent.status).toBe(200)
    const [mail] = api.state.emails
    expect(mail!.body).toMatchObject({
      to: ['ada@example.com'],
      cc: ['grace@example.com'],
      bcc: ['audit@example.com'],
      replyTo: 'support@example.com',
      headers: { 'X-Order': '1042', 'List-Unsubscribe': '<https://acme.test/u>' },
      attachments: [
        { filename: 'hello.txt', content: 'aGVsbG8=', contentType: 'text/plain' },
        { url: 'https://files.acme.test/invoice.pdf', filename: 'invoice.pdf' },
        { filename: 'logo.png', content: 'aGk=', contentType: 'image/png', contentId: 'logo' },
      ],
      tags: { kind: 'receipt', month: '2026-11', opensend_email: sent.body.id, opensend_workspace: WORKSPACE },
    })
    expect(sent.body).toMatchObject({
      cc: ['grace@example.com'],
      bcc: ['audit@example.com'],
      replyTo: 'support@example.com',
      headers: { 'X-Order': '1042' },
      tags: { kind: 'receipt', month: '2026-11' },
      attachments: [
        { filename: 'hello.txt', contentType: 'text/plain', size: 5, contentId: null },
        { filename: 'invoice.pdf', contentType: null, size: null, contentId: null },
        { filename: 'logo.png', contentType: 'image/png', size: 2, contentId: 'logo' },
      ],
      scheduledAt: null,
      templateId: null,
    })
    expect(JSON.stringify(await store.get('emails', WORKSPACE, sent.body.id))).not.toContain('aGVsbG8=')
    expect(await used(call)).toBe(before + 3)
  })

  test('refuses what an email may not carry', async () => {
    const { call, api } = linked()
    const send = (extra: Record<string, unknown>) => call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, ...extra })
    expect((await send({ headers: { Subject: 'Another' } })).body.error.message).toContain('set by the service')
    expect((await send({ headers: { 'X-Bad': 'one\r\ntwo' } })).status).toBe(422)
    for (const name of ['opensend_email', 'opensend_workspace', 'opensend_system_mail']) {
      expect((await send({ tags: { [name]: 'mine' } })).body.error.message).toContain('used by the service')
    }
    expect((await send({ attachments: [{ filename: 'a.txt', content: 'aGVsbG8=', path: 'https://files.acme.test/a.txt' }] })).status).toBe(422)
    expect((await send({ attachments: [{ filename: '../a.txt', content: 'aGVsbG8=' }] })).status).toBe(422)
    expect((await send({ attachments: [{ filename: 'a.txt', content: 'aGVsbG8=', contentType: 'text/plain\r\nX-Injected: yes' }] })).body.error.message).toContain('on one line')
    expect((await send({ attachments: [{ filename: 'a.txt', path: 'http://files.acme.test/a.txt' }] })).status).toBe(422)
    expect((await send({ subject: 'Two\nlines' })).status).toBe(422)
    const bracketed = await send({ attachments: [{ filename: 'logo.png', content: 'aGk=', contentId: '<logo>' }] })
    expect(bracketed.status).toBe(422)
    expect(bracketed.body.error.message).toContain('contentId')
    const twice = await send({
      attachments: [
        { filename: 'a.png', content: 'aGk=', contentId: 'logo' },
        { filename: 'b.png', content: 'aGk=', contentId: 'LOGO' },
      ],
    })
    expect(twice.status).toBe(422)
    expect(twice.body.error.message).toContain('attachments.0')
    const heavy = await send({ attachments: [{ filename: 'big.bin', content: 'A'.repeat(14_000_000) }] })
    expect(heavy.body.error.code).toBe('attachments_too_large')
    const crowd = Array.from({ length: 30 }, (_, index) => `p${index}@example.com`)
    expect((await send({ to: crowd, cc: crowd })).body.error.code).toBe('email_recipients_many')
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, { from: letter.from, to: letter.to, text: 'No subject' })).body.error.code).toBe('email_no_subject')
    expect(api.state.emails).toHaveLength(0)
  })

  test('sends from a published template and fills its variables safely', async () => {
    const { call, api } = linked()
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, {
      from: letter.from,
      to: letter.to,
      template: { id: 'welcome-email', variables: { NAME: '<b>Ada</b> & co' } },
    })
    expect(sent.status).toBe(200)
    expect(sent.body).toMatchObject({ subject: 'Welcome to Acme', templateId: 'tmpl_06' })
    expect(api.state.emails[0]!.body.html).toBe('<h1>Welcome, &lt;b&gt;Ada&lt;/b&gt; &amp; co</h1><p>Here is how to get started.</p>')

    const byId = await call('POST', API_PATHS.DASHBOARD_EMAILS, {
      from: letter.from,
      to: letter.to,
      subject: 'Hello again',
      template: { id: 'tmpl_06', variables: { NAME: 'Ada' } },
    })
    expect(byId.body.subject).toBe('Hello again')

    const missing = await call('POST', API_PATHS.DASHBOARD_EMAILS, { from: letter.from, to: letter.to, template: { id: 'welcome-email' } })
    expect(missing.status).toBe(422)
    expect(missing.body.error.code).toBe('template_variable_missing')
    expect(missing.body.error.message).toContain('NAME')
    const unknown = await call('POST', API_PATHS.DASHBOARD_EMAILS, { from: letter.from, to: letter.to, template: { id: 'no-such-template' } })
    expect(unknown.body.error.code).toBe('template_missing')
    expect(api.state.emails).toHaveLength(2)
  })

  test('keeps sending the published version of a template while it is edited', async () => {
    const { call, api } = linked()
    const path = fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: 'tmpl_06' })
    const before = await call('GET', path)
    expect(before.body).toMatchObject({ status: 'published', variables: ['NAME'], changed: false })
    expect(before.body.publishedAt).not.toBeNull()

    const edited = await call('PATCH', path, { subject: 'Hello {{NAME}}', html: '<p>New body for {{NAME}}, from {{TEAM}}</p>' })
    expect(edited.status).toBe(200)
    expect(edited.body).toMatchObject({ status: 'published', subject: 'Hello {{NAME}}', variables: ['NAME', 'TEAM'], changed: true })

    const send = () => call('POST', API_PATHS.DASHBOARD_EMAILS, { from: letter.from, to: letter.to, template: { id: 'welcome-email', variables: { NAME: 'Ada' } } })
    const old = await send()
    expect(old.status).toBe(200)
    expect(old.body.subject).toBe('Welcome to Acme')
    expect(String(api.state.emails[0]!.body.html)).toContain('Here is how to get started.')

    const published = await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: 'tmpl_06' }))
    expect(published.body).toMatchObject({ changed: false })
    const missing = await send()
    expect(missing.body.error.code).toBe('template_variable_missing')
    expect(missing.body.error.message).toContain('TEAM')
    const fresh = await call('POST', API_PATHS.DASHBOARD_EMAILS, { from: letter.from, to: letter.to, template: { id: 'tmpl_06', variables: { NAME: 'Ada', TEAM: 'Acme' } } })
    expect(fresh.body.subject).toBe('Hello Ada')
    expect(api.state.emails.at(-1)!.body.html).toBe('<p>New body for Ada, from Acme</p>')

    const renamed = await call('PATCH', path, { name: 'Welcome', alias: 'Hello There' })
    expect(renamed.body).toMatchObject({ name: 'Welcome', alias: 'hello-there' })
    expect((await call('PATCH', path, { alias: 'password-reset' })).body.error.code).toBe('alias_taken')
    expect((await call('PATCH', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: 'tmpl_nothing' }), { name: 'X' })).status).toBe(404)

    const draft = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Not out yet', html: '<p>Draft</p>' })
    expect(draft.body).toMatchObject({ status: 'draft', publishedAt: null, changed: false })
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, { from: letter.from, to: letter.to, template: { id: draft.body.id } })).body.error.code).toBe('template_missing')
  })

  test('a template carries its own sender, reply address, plain text and defaults', async () => {
    const { call, api } = linked()
    const path = fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: 'tmpl_06' })
    expect((await call('GET', path)).body).toMatchObject({ text: null, from: '', replyTo: '', defaults: {} })
    const send = (extra: Record<string, unknown> = {}, variables: Record<string, string> = { NAME: 'Ada' }) =>
      call('POST', API_PATHS.DASHBOARD_EMAILS, { to: letter.to, template: { id: 'welcome-email', variables }, ...extra })

    expect((await send()).body.error.code).toBe('email_no_sender')
    const edited = await call('PATCH', path, {
      text: 'Welcome, {{NAME}}. From {{TEAM}}.',
      from: 'Acme <hello@mail.example.com>',
      replyTo: 'help@mail.example.com',
      defaults: { TEAM: 'Acme' },
    })
    expect(edited.body).toMatchObject({
      text: 'Welcome, {{NAME}}. From {{TEAM}}.',
      from: 'Acme <hello@mail.example.com>',
      replyTo: 'help@mail.example.com',
      defaults: { TEAM: 'Acme' },
      variables: ['NAME', 'TEAM'],
      changed: true,
    })
    expect((await send()).body.error.code).toBe('email_no_sender')
    expect(api.state.emails).toHaveLength(0)

    expect((await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: 'tmpl_06' }))).body.changed).toBe(false)
    const plain = await send()
    expect(plain.status).toBe(200)
    expect(plain.body).toMatchObject({ from: 'Acme <hello@mail.example.com>', replyTo: 'help@mail.example.com' })
    expect(api.state.emails[0]!.body).toMatchObject({
      from: 'Acme <hello@mail.example.com>',
      replyTo: 'help@mail.example.com',
      text: 'Welcome, Ada. From Acme.',
    })

    const own = await send({ from: 'Billing <billing@mail.example.com>', replyTo: 'pay@mail.example.com', text: 'Only this.' }, { NAME: 'Ada', TEAM: 'Billing' })
    expect(own.body).toMatchObject({ from: 'Billing <billing@mail.example.com>', replyTo: 'pay@mail.example.com' })
    expect(api.state.emails[1]!.body.text).toBe('Only this.')
    expect((await send({}, {})).body.error.message).toContain('NAME')

    expect((await call('PATCH', path, { defaults: { 'not a name': 'x' } })).status).toBe(422)
    expect((await call('PATCH', path, { replyTo: 'not an address' })).status).toBe(422)
    expect((await call('PATCH', path, { subject: ' ' })).status).toBe(422)
    const cleared = await call('PATCH', path, { text: null, from: '', replyTo: '', defaults: {} })
    expect(cleared.body).toMatchObject({ text: null, from: '', replyTo: '', defaults: {}, variables: ['NAME'], changed: true })
  })

  test('copies a template into a draft and sends a test of what is saved', async () => {
    const { call, api } = linked()
    const path = fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: 'tmpl_06' })
    await call('PATCH', path, { subject: 'Hello {{NAME}}', html: '<p>{{NAME}} of {{TEAM}}</p>', defaults: { TEAM: 'Acme' } })

    const copy = await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_DUPLICATE, { id: 'tmpl_06' }))
    expect(copy.status).toBe(200)
    expect(copy.body).toMatchObject({
      name: 'Welcome email (copy)',
      alias: 'welcome-email-copy',
      status: 'draft',
      publishedAt: null,
      subject: 'Hello {{NAME}}',
      html: '<p>{{NAME}} of {{TEAM}}</p>',
      defaults: { TEAM: 'Acme' },
    })
    expect(copy.body.id).not.toBe('tmpl_06')
    const second = await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_DUPLICATE, { id: 'welcome-email' }), { name: 'Second' })
    expect(second.status).toBe(404)
    const again = await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_DUPLICATE, { id: 'tmpl_06' }), { name: 'Second' })
    expect(again.body).toMatchObject({ name: 'Second', alias: 'welcome-email-copy-2' })

    const test = fillPath(API_PATHS.DASHBOARD_TEMPLATE_TEST, { id: copy.body.id })
    expect((await call('POST', test, { to: 'me@example.com' })).body.error.code).toBe('email_no_sender')
    const sent = await call('POST', test, { to: 'me@example.com', from: letter.from, variables: { NAME: '<Ada>' } })
    expect(sent.status).toBe(200)
    expect(sent.body).toMatchObject({ subject: '[Test] Hello <Ada>', to: ['me@example.com'], templateId: null })
    expect(api.state.emails[0]!.body.html).toBe('<p>&lt;Ada&gt; of Acme</p>')
    const bare = await call('POST', test, { to: ['me@example.com', 'you@example.com'], from: letter.from })
    expect(bare.body.subject).toBe('[Test] Hello {{NAME}}')
    const untitled = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'No subject yet', html: '<p>Body</p>' })
    const refused = await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_TEST, { id: untitled.body.id }), { to: 'me@example.com', from: letter.from })
    expect(refused.body.error.code).toBe('email_no_subject')
    const empty = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'No message yet', subject: 'Only a subject' })
    expect((await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_TEST, { id: empty.body.id }), { to: 'me@example.com', from: letter.from })).body.error.code).toBe('email_no_body')
    expect(api.state.emails).toHaveLength(2)
    expect(api.state.emails[1]!.body.to).toEqual(['me@example.com', 'you@example.com'])
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: copy.body.id }))).body.status).toBe('draft')
  })

  test('keeps a version of a template for every publish and restores one into the draft', async () => {
    const { call, api, store } = linked()
    const path = fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: 'tmpl_06' })
    const versions = fillPath(API_PATHS.DASHBOARD_TEMPLATE_VERSIONS, { id: 'tmpl_06' })
    const version = (number: number) => fillPath(API_PATHS.DASHBOARD_TEMPLATE_VERSION, { id: 'tmpl_06', version: String(number) })
    const restore = (number: number) => fillPath(API_PATHS.DASHBOARD_TEMPLATE_RESTORE, { id: 'tmpl_06', version: String(number) })
    const publish = fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: 'tmpl_06' })
    const kept = async (templateId: string) =>
      (await store.list('template_versions', { workspaceId: WORKSPACE, filters: { templateId }, limit: 100, offset: 0 })).total

    expect((await call('GET', path)).body.version).toBe(1)
    const first = await call('GET', versions)
    expect(first.body).toMatchObject({ object: 'list', total: 1, hasMore: false })
    expect(first.body.data[0]).toMatchObject({ object: 'template_version', templateId: 'tmpl_06', version: 1, subject: 'Welcome to Acme', live: true })
    expect((await call('POST', publish)).body.version).toBe(1)
    expect(await kept('tmpl_06')).toBe(1)

    await call('PATCH', path, { subject: 'Hello {{NAME}}', html: '<p>Second for {{NAME}}</p>', text: 'Second', defaults: { NAME: 'there' } })
    expect((await call('GET', versions)).body.data.map((each: any) => [each.version, each.live])).toEqual([[1, true]])
    const second = await call('POST', publish)
    expect(second.body).toMatchObject({ version: 2, changed: false })
    const listed = await call('GET', versions)
    expect(listed.body.data.map((each: any) => [each.version, each.live, each.subject])).toEqual([
      [2, true, 'Hello {{NAME}}'],
      [1, false, 'Welcome to Acme'],
    ])
    expect((await call('GET', `${versions}?limit=1&offset=1`)).body).toMatchObject({ total: 2, hasMore: false, data: [{ version: 1 }] })
    expect((await call('GET', `${versions}?limit=1`)).body).toMatchObject({ total: 2, hasMore: true, data: [{ version: 2 }] })

    const old = await call('GET', version(1))
    expect(old.status).toBe(200)
    expect(old.body).toMatchObject({
      object: 'template_version',
      version: 1,
      live: false,
      subject: 'Welcome to Acme',
      html: '<h1>Welcome, {{NAME}}</h1><p>Here is how to get started.</p>',
      text: null,
      from: '',
      replyTo: '',
      defaults: {},
    })
    expect((await call('GET', version(2))).body).toMatchObject({ live: true, text: 'Second', defaults: { NAME: 'there' } })
    expect((await call('GET', version(3))).status).toBe(404)
    expect((await call('POST', restore(9))).status).toBe(404)
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE_VERSION, { id: 'tmpl_06', version: 'two' }))).status).toBe(422)
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE_VERSIONS, { id: 'tmpl_nothing' }))).status).toBe(404)

    const restored = await call('POST', restore(1))
    expect(restored.status).toBe(200)
    expect(restored.body).toMatchObject({ subject: 'Welcome to Acme', text: null, defaults: {}, version: 2, changed: true, status: 'published' })
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, { from: letter.from, to: letter.to, template: { id: 'tmpl_06' } })
    expect(sent.body.subject).toBe('Hello there')
    expect(api.state.emails[0]!.body.html).toBe('<p>Second for there</p>')
    const third = await call('POST', publish)
    expect(third.body).toMatchObject({ version: 3, changed: false, subject: 'Welcome to Acme' })
    expect((await call('GET', versions)).body.data.map((each: any) => [each.version, each.live])).toEqual([[3, true], [2, false], [1, false]])

    const copy = await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_DUPLICATE, { id: 'tmpl_06' }))
    expect(copy.body.version).toBe(0)
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE_VERSIONS, { id: copy.body.id }))).body).toMatchObject({ total: 0, data: [] })

    expect(await kept('tmpl_06')).toBe(3)
    expect((await call('DELETE', path)).status).toBe(200)
    expect(await kept('tmpl_06')).toBe(0)
  })

  test('keeps the last fifty versions of a template, and counts one that was published before versions were kept', async () => {
    const { call, store } = linked()
    const made = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Often published', subject: 'Round 0' })
    const id = made.body.id as string
    const path = fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id })
    const publish = fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id })
    expect(made.body.version).toBe(0)
    for (let round = 1; round <= 52; round += 1) {
      expect((await call('PATCH', path, { subject: `Round ${round}` })).status).toBe(200)
      expect((await call('POST', publish)).body.version).toBe(round)
    }
    const listed = await call('GET', `${fillPath(API_PATHS.DASHBOARD_TEMPLATE_VERSIONS, { id })}?limit=100`)
    expect(listed.body.total).toBe(50)
    expect(listed.body.data[0]).toMatchObject({ version: 52, live: true, subject: 'Round 52' })
    expect(listed.body.data.at(-1)).toMatchObject({ version: 3, subject: 'Round 3' })
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE_VERSION, { id, version: '2' }))).status).toBe(404)

    const seeded = (await store.get('templates', WORKSPACE, 'tmpl_05'))!
    const { version: _dropped, ...older } = seeded
    await store.put('templates', older as typeof seeded)
    await store.remove('template_versions', WORKSPACE, 'tmpl_05.v1')
    const legacy = fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: 'tmpl_05' })
    const versions = fillPath(API_PATHS.DASHBOARD_TEMPLATE_VERSIONS, { id: 'tmpl_05' })
    expect((await call('GET', legacy)).body).toMatchObject({ status: 'published', version: 1 })
    expect((await call('GET', versions)).body.data).toMatchObject([{ version: 1, live: true, subject: seeded.subject }])
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE_VERSION, { id: 'tmpl_05', version: '1' }))).body.html).toBe(seeded.html)
    await call('PATCH', legacy, { subject: 'A newer subject' })
    expect((await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: 'tmpl_05' }))).body.version).toBe(2)
    expect((await call('GET', versions)).body.data.map((each: any) => [each.version, each.live, each.subject])).toEqual([
      [2, true, 'A newer subject'],
      [1, false, seeded.subject],
    ])
    expect((await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_RESTORE, { id: 'tmpl_05', version: '1' }))).body.subject).toBe(seeded.subject)
  })

  test('schedules an email, moves it, cancels it and tells the endpoints', async () => {
    const { call, api, clock, outbox, store } = linked()
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/plans', events: ['email.scheduled', 'email.canceled'] })
    const before = await used(call)
    const at = new Date(clock.now + 3_600_000).toISOString()
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, scheduledAt: at })
    expect(sent.body).toMatchObject({ status: 'scheduled', scheduledAt: at })
    expect(api.state.emails[0]!.body.scheduledAt).toBe(at)
    expect(await used(call)).toBe(before + 1)
    const day = new Date(clock.now).toISOString().slice(0, 10)
    const counted = async () => (await store.get('metric_days', WORKSPACE, `${day}:mail.example.com`))?.sent ?? 0
    const sentBefore = await counted()
    expect(JSON.parse(outbox.posts[0]!.body)).toMatchObject({ type: 'email.scheduled', data: { emailId: sent.body.id, detail: at } })

    const path = fillPath(API_PATHS.DASHBOARD_EMAIL, { id: sent.body.id })
    const later = new Date(clock.now + 7_200_000).toISOString()
    const moved = await call('PATCH', path, { scheduledAt: later })
    expect(moved.body).toMatchObject({ status: 'scheduled', scheduledAt: later })
    const row = await store.get('emails', WORKSPACE, sent.body.id)
    expect(api.state.moved[row!.providerId!]).toBe(later)
    expect((await call('PATCH', path, { scheduledAt: new Date(clock.now - 1000).toISOString() })).body.error.code).toBe('email_schedule_past')
    expect((await call('PATCH', path, { scheduledAt: new Date(clock.now + 40 * 86_400_000).toISOString() })).body.error.code).toBe('email_schedule_far')

    const cancel = fillPath(API_PATHS.DASHBOARD_EMAIL_CANCEL, { id: sent.body.id })
    api.state.refuseCancel = { status: 409, code: 'email_not_cancellable', message: 'It is already on its way.' }
    const late = await call('POST', cancel)
    expect(late.status).toBe(409)
    expect(late.body.error.code).toBe('email_change_refused')
    expect(late.body.error.message).toContain('It is already on its way.')
    api.state.refuseCancel = null
    const cancelled = await call('POST', cancel)
    expect(cancelled.body.status).toBe('canceled')
    expect(cancelled.body.events.at(-1)).toMatchObject({ type: 'canceled' })
    expect(api.state.cancelled).toEqual([row!.providerId ?? ''])
    expect(await used(call)).toBe(before)
    expect(await counted()).toBe(sentBefore)
    expect(JSON.parse(outbox.posts.at(-1)!.body).type).toBe('email.canceled')
    expect((await call('POST', cancel)).body.error.code).toBe('email_not_scheduled')
    expect((await call('PATCH', path, { scheduledAt: later })).body.error.code).toBe('email_not_scheduled')

    const plain = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect((await call('POST', fillPath(API_PATHS.DASHBOARD_EMAIL_CANCEL, { id: plain.body.id }))).status).toBe(409)
  })

  test('counts a scheduled email as sent when the platform says it went out', async () => {
    const { call, event, clock, store } = linked()
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, cc: 'grace@example.com', scheduledAt: new Date(clock.now + 60_000).toISOString() })
    const day = new Date(clock.now).toISOString().slice(0, 10)
    const counted = async () => (await store.get('metric_days', WORKSPACE, `${day}:mail.example.com`))?.sent ?? 0
    const before = await counted()
    const row = await store.get('emails', WORKSPACE, sent.body.id)
    await event({ id: 'evt_s1', type: 'email.sent', createdAt: new Date(clock.now).toISOString(), data: { emailId: row!.providerId, recipients: ['ada@example.com'], tags: {} } })
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: sent.body.id }))).body.status).toBe('sent')
    expect(await counted()).toBe(before + 2)
  })

  test('answers a repeat with the same idempotency key with the first email', async () => {
    const { call, api } = linked()
    const first = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter, { 'Idempotency-Key': 'order-1042' })
    const again = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter, { 'Idempotency-Key': 'order-1042' })
    expect(first.status).toBe(200)
    expect(again.body.id).toBe(first.body.id)
    expect(api.state.emails).toHaveLength(1)
    expect(api.state.emails[0]!.idempotencyKey).toMatch(/^opensend-email:[0-9a-f]{64}\.\d+$/)

    const other = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, subject: 'Changed' }, { 'Idempotency-Key': 'order-1042' })
    expect(other.status).toBe(409)
    expect(other.body.error.code).toBe('idempotency_mismatch')

    const inBody = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, idempotencyKey: 'order-1043' })
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, idempotencyKey: 'order-1043' })).body.id).toBe(inBody.body.id)
    expect(api.state.emails).toHaveLength(2)
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter, { 'Idempotency-Key': 'not a key' })).status).toBe(422)
  })

  test('lets an idempotency key be used again once its day is over, though the platform keeps a key for good', async () => {
    const { call, api, clock } = linked()
    const first = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter, { 'Idempotency-Key': 'daily-digest' })
    expect(first.status).toBe(200)
    clock.now += 90_000_000
    const next = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter, { 'Idempotency-Key': 'daily-digest' })
    expect(next.status).toBe(200)
    expect(next.body.id).not.toBe(first.body.id)
    expect(api.state.emails).toHaveLength(2)
    expect(new Set(api.state.emails.map((mail) => mail.idempotencyKey)).size).toBe(2)
  })

  test('frees an idempotency key when the send was refused, and never sends twice at once', async () => {
    const { call, api } = linked()
    api.state.refuseSend = { status: 422, code: 'recipient_not_allowed', message: 'That recipient is suppressed.' }
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter, { 'Idempotency-Key': 'retry-1' })).status).toBe(422)
    api.state.refuseSend = null
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter, { 'Idempotency-Key': 'retry-1' })).status).toBe(200)
    expect(api.state.emails).toHaveLength(1)

    const both = await Promise.all([
      call('POST', API_PATHS.DASHBOARD_EMAILS, letter, { 'Idempotency-Key': 'race-1' }),
      call('POST', API_PATHS.DASHBOARD_EMAILS, letter, { 'Idempotency-Key': 'race-1' }),
    ])
    expect(api.state.emails).toHaveLength(2)
    expect(both.filter((answer) => answer.status === 200).length).toBeGreaterThanOrEqual(1)
    for (const answer of both) {
      if (answer.status !== 200) expect(answer.body.error.code).toBe('idempotency_busy')
    }
  })

  test('uses the reply address of the workspace when a message names none', async () => {
    const { call, api } = linked()
    expect((await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.replyTo).toBe('')
    expect((await call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { replyTo: 'not an address' })).status).toBe(422)
    const set = await call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { replyTo: 'Help@mail.example.com' })
    expect(set.status).toBe(200)
    expect(set.body.replyTo).toBe('Help@mail.example.com')
    const renamed = await call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { name: 'Acme Mail' })
    expect(renamed.body).toMatchObject({ name: 'Acme Mail', replyTo: 'Help@mail.example.com' })
    const replies = () => api.state.emails.map((mail) => mail.body.replyTo)

    const plain = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(plain.body.replyTo).toBe('Help@mail.example.com')
    const own = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, replyTo: 'me@mail.example.com' })
    expect(own.body.replyTo).toBe('me@mail.example.com')

    const template = { id: 'welcome-email', variables: { NAME: 'Ada' } }
    const bare = await call('POST', API_PATHS.DASHBOARD_EMAILS, { from: letter.from, to: letter.to, template })
    expect(bare.body.replyTo).toBe('Help@mail.example.com')
    await call('PATCH', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: 'tmpl_06' }), { replyTo: 'welcome@mail.example.com' })
    await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: 'tmpl_06' }))
    const templated = await call('POST', API_PATHS.DASHBOARD_EMAILS, { from: letter.from, to: letter.to, template })
    expect(templated.body.replyTo).toBe('welcome@mail.example.com')
    const overridden = await call('POST', API_PATHS.DASHBOARD_EMAILS, { from: letter.from, to: letter.to, template, replyTo: 'me@mail.example.com' })
    expect(overridden.body.replyTo).toBe('me@mail.example.com')
    const tested = await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_TEST, { id: 'tmpl_04' }), { to: 'me@example.com', from: letter.from })
    expect(tested.body.replyTo).toBe('Help@mail.example.com')
    expect(replies()).toEqual([
      'Help@mail.example.com',
      'me@mail.example.com',
      'Help@mail.example.com',
      'welcome@mail.example.com',
      'me@mail.example.com',
      'Help@mail.example.com',
    ])

    const batch = await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, {
      emails: [letter, { ...letter, to: 'grace@example.com', replyTo: 'me@mail.example.com' }],
    })
    expect(batch.body.sent).toBe(2)
    expect(replies().slice(-2)).toEqual(['Help@mail.example.com', 'me@mail.example.com'])

    const cleared = await call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { replyTo: '' })
    expect(cleared.body.replyTo).toBe('')
    const after = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(after.body.replyTo).toBeNull()
    expect(api.state.emails.at(-1)!.body.replyTo).toBeUndefined()
  })

  test('sends a batch, each email accepted or refused by itself', async () => {
    const { call, api } = linked()
    const before = await used(call)
    api.state.refuseRecipients = ['blocked@example.com']
    const emails = [
      letter,
      { ...letter, to: 'blocked@example.com' },
      { ...letter, to: ['grace@example.com', 'linus@example.com'], tags: { kind: 'news' } },
    ]
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, { emails }, { 'Idempotency-Key': 'batch-7' })
    expect(sent.status).toBe(200)
    expect(sent.body).toMatchObject({ object: 'list', sent: 2, failed: 1 })
    expect(sent.body.data.map((item: any) => [item.index, item.status, item.error?.code ?? null])).toEqual([
      [0, 'queued', null],
      [1, null, 'send_refused'],
      [2, 'queued', null],
    ])
    expect(api.state.emails).toHaveLength(2)
    expect(await used(call)).toBe(before + 3)
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: sent.body.data[2].id }))).body.tags).toEqual({ kind: 'news' })

    const again = await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, { emails }, { 'Idempotency-Key': 'batch-7' })
    expect(again.body).toEqual(sent.body)
    expect(api.state.emails).toHaveLength(2)

    const wrong = await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, { emails: [letter, { ...letter, from: 'me@not-mine.test' }] })
    expect(wrong.status).toBe(422)
    expect(wrong.body.error.message.startsWith('Email 1: ')).toBe(true)
    expect(api.state.emails).toHaveLength(2)
    expect((await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, { emails: [] })).status).toBe(422)
  })

  test('keeps the subject of a broadcast on one line, whatever a contact is called', async () => {
    const { call, api } = linked()
    const audience = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Readers' })).body
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, {
      email: 'tom@example.com',
      firstName: 'Tom\r\nBcc: stranger@evil.test',
      audienceIds: [audience.id],
    })
    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, {
      name: 'One line',
      audienceId: audience.id,
      subject: 'News for {{first_name}}',
      from: 'Acme <news@mail.example.com>',
      text: 'Hello',
    })
    await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }))
    expect(api.state.emails.map((mail) => mail.body.subject)).toEqual(['News for Tom Bcc: stranger@evil.test'])
  })

  test('escapes what a contact wrote when it goes into the HTML of a broadcast', async () => {
    const { call, api } = linked()
    const audience = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Readers' })).body
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'tom@example.com', firstName: '<b>Tom</b> & co', audienceIds: [audience.id] })
    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, {
      name: 'Escaping',
      audienceId: audience.id,
      subject: 'For {{ first_name }}',
      from: 'Acme <news@mail.example.com>',
      html: '<p>Hello {{first_name}}</p>',
      text: 'Hello {{first_name}}',
    })
    await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }))
    const [mail] = api.state.emails
    expect(String(mail!.body.html).startsWith('<p>Hello &lt;b&gt;Tom&lt;/b&gt; &amp; co</p>')).toBe(true)
    expect(String(mail!.body.text).startsWith('Hello <b>Tom</b> & co')).toBe(true)
    expect(mail!.body.subject).toBe('For <b>Tom</b> & co')
  })

  test('keeps the suppression list of the workspace on the platform', async () => {
    const { call, api, made } = linked()
    const empty = await call('GET', API_PATHS.DASHBOARD_SUPPRESSIONS)
    expect(empty.body).toEqual({ object: 'list', data: [], hasMore: false, next: null, connected: true })

    const added = await call('POST', API_PATHS.DASHBOARD_SUPPRESSIONS, { email: 'Ada@Example.com' })
    expect(added.status).toBe(200)
    expect(added.body).toMatchObject({ object: 'suppression', email: 'ada@example.com', reason: 'manual', removable: true })
    expect(made('POST /suppressions')[0]!.key).not.toBe(OWNER)
    const tenant = api.state.keys[made('POST /suppressions')[0]!.key]!
    api.state.suppressions.push(
      { object: 'suppression', id: 'sup_b', workspace: tenant, email: 'gone@example.com', reason: 'bounce', detail: '550 No such user', removable: true, createdAt: '2026-11-20T10:00:00.000Z' },
      { object: 'suppression', id: 'sup_c', workspace: tenant, email: 'angry@example.com', reason: 'complaint', detail: null, removable: false, createdAt: '2026-11-21T10:00:00.000Z' },
      { object: 'suppression', id: 'sup_x', workspace: 'pw_someone_else', email: 'theirs@example.com', reason: 'bounce', detail: null, removable: true, createdAt: '2026-11-22T10:00:00.000Z' },
    )

    const all = await call('GET', API_PATHS.DASHBOARD_SUPPRESSIONS)
    expect(all.body.data.map((row: any) => row.email)).toEqual(['ada@example.com', 'gone@example.com', 'angry@example.com'])
    const bounced = await call('GET', `${API_PATHS.DASHBOARD_SUPPRESSIONS}?reason=bounce`)
    expect(bounced.body.data).toEqual([
      { object: 'suppression', id: 'sup_b', email: 'gone@example.com', reason: 'bounce', detail: '550 No such user', removable: true, createdAt: '2026-11-20T10:00:00.000Z' },
    ])
    const first = await call('GET', `${API_PATHS.DASHBOARD_SUPPRESSIONS}?limit=2`)
    expect(first.body).toMatchObject({ hasMore: true, next: '2' })
    const second = await call('GET', `${API_PATHS.DASHBOARD_SUPPRESSIONS}?limit=2&cursor=${first.body.next}`)
    expect(second.body.data.map((row: any) => row.email)).toEqual(['angry@example.com'])
    expect(second.body).toMatchObject({ hasMore: false, next: null })
    expect((await call('GET', `${API_PATHS.DASHBOARD_SUPPRESSIONS}?q=gone`)).body.data).toHaveLength(1)

    const removed = await call('DELETE', fillPath(API_PATHS.DASHBOARD_SUPPRESSION, { id: 'sup_b' }))
    expect(removed.body).toEqual({ object: 'suppression', id: 'sup_b', deleted: true })
    const kept = await call('DELETE', fillPath(API_PATHS.DASHBOARD_SUPPRESSION, { id: 'sup_c' }))
    expect(kept.status).toBe(422)
    expect(kept.body.error.code).toBe('suppression_refused')
    expect(kept.body.error.message).toContain('A complaint cannot be removed.')
    const theirs = await call('DELETE', fillPath(API_PATHS.DASHBOARD_SUPPRESSION, { id: 'sup_x' }))
    expect(theirs.status).toBe(404)
    expect(theirs.body.error.code).toBe('suppression_missing')
    expect((await call('POST', API_PATHS.DASHBOARD_SUPPRESSIONS, { email: 'not an address' })).status).toBe(422)

    api.state.down = true
    expect((await call('GET', API_PATHS.DASHBOARD_SUPPRESSIONS)).body.error.code).toBe('platform_unreachable')
  })

  test('lets a key that is limited to one domain send from that domain only', async () => {
    const { call, api } = linked()
    const domains = (await call('GET', API_PATHS.DASHBOARD_DOMAINS)).body.data
    const mine = domains.find((domain: any) => domain.name === 'mail.example.com')
    const other = (await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'second.acme.test' })).body
    api.state.domains.find((domain) => domain.domain === 'second.acme.test')!.canSend = true
    await call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: other.id }))

    const key = await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Shop only', access: 'sending', domainId: mine.id })
    expect(key.body).toMatchObject({ domainId: mine.id, domain: 'mail.example.com' })
    const withKey = { authorization: `Bearer ${key.body.token}` }
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter, withKey)).status).toBe(200)
    const elsewhere = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, from: 'Acme <hello@second.acme.test>' }, withKey)
    expect(elsewhere.status).toBe(403)
    expect(elsewhere.body.error.code).toBe('key_domain')
    const batch = await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, { emails: [letter, { ...letter, from: 'Acme <hello@second.acme.test>' }] }, withKey)
    expect(batch.status).toBe(403)
    expect(api.state.emails).toHaveLength(1)

    const planned = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, from: 'Acme <hello@second.acme.test>', scheduledAt: new Date(Date.now() + 3_600_000).toISOString() })
    const foreign = await call('POST', fillPath(API_PATHS.DASHBOARD_EMAIL_CANCEL, { id: planned.body.id }), undefined, withKey)
    expect(foreign.status).toBe(403)
    expect(foreign.body.error.code).toBe('key_domain')
    const own = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, scheduledAt: new Date(Date.now() + 3_600_000).toISOString() }, withKey)
    expect((await call('POST', fillPath(API_PATHS.DASHBOARD_EMAIL_CANCEL, { id: own.body.id }), undefined, withKey)).body.status).toBe('canceled')

    const free = await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Anything', access: 'sending' })
    expect(free.body.domainId).toBeNull()
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, from: 'Acme <hello@second.acme.test>' }, { authorization: `Bearer ${free.body.token}` })).status).toBe(200)

    expect((await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Wrong', access: 'full', domainId: mine.id })).body.error.code).toBe('key_domain_access')
    expect((await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Wrong', access: 'sending', domainId: 'dom_nothing' })).status).toBe(404)
    const listed = (await call('GET', API_PATHS.DASHBOARD_API_KEYS)).body.data.find((row: any) => row.id === key.body.id)
    expect(listed.domain).toBe('mail.example.com')
  })

  test('takes a sender only when it holds one address, so what is checked is what goes out', async () => {
    const { call, api, store } = linked()
    const domains = (await call('GET', API_PATHS.DASHBOARD_DOMAINS)).body.data
    const mine = domains.find((domain: any) => domain.name === 'mail.example.com')
    const other = (await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'second.acme.test' })).body
    api.state.domains.find((domain) => domain.domain === 'second.acme.test')!.canSend = true
    await call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: other.id }))
    const key = await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Shop only', access: 'sending', domainId: mine.id })
    const withKey = { authorization: `Bearer ${key.body.token}` }
    const twofold = [
      'Acme <hello@second.acme.test> x@mail.example.com',
      'Acme <hello@second.acme.test>@mail.example.com',
      'hello@second.acme.test@mail.example.com',
      'hello@second.acme.test, x@mail.example.com',
      'Acme hello@mail.example.com',
      'hello@mail.example.com>',
      '@mail.example.com',
    ]
    for (const from of twofold) {
      const answer = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, from }, withKey)
      expect([from, answer.status, answer.body.error?.code]).toEqual([from, 422, 'email_domain_missing'])
      const tried = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, from, to: 'delivered@opensend.test' }, withKey)
      expect([from, tried.status]).toEqual([from, 422])
    }
    expect(api.state.emails).toHaveLength(0)

    const audience = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Readers' })).body
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'tom@example.com', audienceIds: [audience.id] })
    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, {
      name: 'Twofold',
      audienceId: audience.id,
      subject: 'Hello',
      from: twofold[0],
      text: 'Hello',
    })
    const sent = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }))
    expect(sent.body.error?.code).toBe('email_domain_missing')
    expect(api.state.emails).toHaveLength(0)

    const ordinary = ['hello@mail.example.com', '"Acme, Inc." <hello@mail.example.com>', 'I <3 mail <hello@mail.example.com>', '<hello@mail.example.com>', 'Acme <Hello@Mail.Example.com>']
    for (const from of ordinary) {
      const answer = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, from }, withKey)
      expect([from, answer.status]).toEqual([from, 200])
      expect((await store.get('emails', WORKSPACE, answer.body.id))?.domain).toBe('mail.example.com')
    }
    expect(api.state.emails).toHaveLength(ordinary.length)
  })

  test('forgets what is safe to forget once it is old, and nothing else', async () => {
    const { call, store, clock } = linked()
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter, { 'Idempotency-Key': 'old-1' })
    clock.now += 2 * 86_400_000
    expect(await tidyOldRows(store, clock.now)).toBeGreaterThanOrEqual(1)
    expect(await store.get('emails', WORKSPACE, sent.body.id)).not.toBeNull()
    const again = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter, { 'Idempotency-Key': 'old-1' })
    expect(again.body.id).not.toBe(sent.body.id)
  })

  test('keeps the logs for good: a delivery to a webhook and a received event outlive every clean-up', async () => {
    const { call, event, store, clock } = linked()
    const hook = await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/mail' })
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const row = await store.get('emails', WORKSPACE, sent.body.id)
    await event({ id: 'evt_kept', type: 'email.delivered', createdAt: new Date().toISOString(), data: { emailId: row!.providerId } })
    const received = await call('POST', API_PATHS.DASHBOARD_EVENT_SEND, { name: 'order.paid', email: 'ada@example.com' })
    expect(received.status).toBe(200)
    const deliveries = fillPath(API_PATHS.DASHBOARD_WEBHOOK_DELIVERIES, { id: hook.body.id })
    const before = (await call('GET', deliveries)).body.total
    expect(before).toBeGreaterThanOrEqual(1)
    const logged = (await store.list('event_logs', { workspaceId: WORKSPACE, limit: 5, offset: 0 })).total
    expect(logged).toBeGreaterThanOrEqual(1)

    clock.now += 400 * 86_400_000
    await tidyOldRows(store, clock.now)

    expect((await call('GET', deliveries)).body.total).toBe(before)
    expect((await store.list('event_logs', { workspaceId: WORKSPACE, limit: 5, offset: 0 })).total).toBe(logged)
  })
})

describe.each(Object.keys(STORES))('a template built from blocks on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  const design = {
    preview: 'A note for {{NAME}}',
    style: { 'background-color': '#f4f4f5', maxWidth: '600px', fontFamily: 'Arial, sans-serif', fontSize: '16px' },
    body: [
      {
        kind: 'Container',
        style: { padding: '24px' },
        children: [
          { kind: 'Heading', as: 'h2', text: 'Hi {{NAME}}' },
          { kind: 'Text', text: 'First line\nSecond <line> & more' },
          {
            kind: 'Row',
            children: [
              { kind: 'Column', width: '50%', valign: 'top', children: [{ kind: 'Img', src: '{{PICTURE}}', alt: 'A picture' }] },
              { kind: 'Column', children: [{ kind: 'Button', id: 'cta', href: '{{URL}}', text: 'Open' }] },
            ],
          },
        ],
      },
    ],
  }
  const values = { NAME: '<b>Ada</b>', PICTURE: 'https://cdn.example.com/p.png', URL: 'https://example.com/go?a=1&b=2' }
  const idsOf = (blocks: any[]): string[] => blocks.flatMap((block) => [block.id, ...idsOf(block.children ?? [])])

  test('makes the HTML and the text of a template from its blocks, and gives every block an id', async () => {
    const { call } = linked()
    const made = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Built', subject: 'For {{NAME}}', design })
    expect(made.status).toBe(200)
    expect(idsOf(made.body.design.body)).toEqual(['b0', 'b0-0', 'b0-1', 'b0-2', 'b0-2-0', 'b0-2-0-0', 'b0-2-1', 'cta'])
    expect(made.body.design.style).toEqual({ backgroundColor: '#f4f4f5', maxWidth: '600px', fontFamily: 'Arial, sans-serif', fontSize: '16px' })
    const html = made.body.html as string
    expect(html.startsWith('<!DOCTYPE html')).toBe(true)
    expect(html).toContain('<body style="background-color:#f4f4f5">')
    expect(html).toContain('<h2 style="font-family:Arial, sans-serif">Hi {{NAME}}</h2>')
    expect(html).toContain('First line<br/>Second &lt;line&gt; &amp; more</p>')
    expect(html).toContain('<td width="50%" valign="top"')
    expect(html).toContain('src="{{PICTURE}}"')
    expect(html).toContain('<a href="{{URL}}"')
    expect(html).not.toContain('data-block')
    expect(html).not.toContain('data-variable')
    expect(html).not.toContain('<!--$-->')
    expect(html).not.toContain('rel="preload"')
    expect(made.body.text).toBe('Hi {{NAME}}\n\nFirst line\nSecond <line> & more\n\nOpen {{URL}}')
    expect([...made.body.variables].sort()).toEqual(['NAME', 'PICTURE', 'URL'])
    const read = await call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: made.body.id }))
    expect(read.body.design).toEqual(made.body.design)
    expect(read.body.html).toBe(html)
    const plain = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Written', html: '<p>Hi</p>' })
    expect(plain.body.design).toBeNull()
    const none = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Written too', html: '<p>Hi</p>', design: null })
    expect(none.body.design).toBeNull()
    expect(none.body.html).toBe('<p>Hi</p>')
  })

  test('refuses what a design cannot hold, and says where', async () => {
    const { call } = linked()
    const refused = async (body: unknown[], extra: Record<string, unknown> = {}) => {
      const answer = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: `Bad ${Math.random()}`, design: { body, ...extra } })
      expect(answer.status).toBe(422)
      return answer.body.error.message as string
    }
    expect(await refused([{ kind: 'Text' }])).toBe('design.body.0.text: A Text block needs text.')
    expect(await refused([{ kind: 'Text', text: 'a', href: 'https://example.com' }])).toBe('design.body.0.href: A Text block does not take href.')
    expect(await refused([{ kind: 'Button', text: 'a', href: 'javascript:alert(1)' }])).toContain('design.body.0.href: An address that starts with javascript: is not allowed here.')
    expect(await refused([{ kind: 'Button', text: 'a', href: 'https://example.com/{{PATH}}' }])).toContain('has to be the whole value')
    expect(await refused([{ kind: 'Img', src: '/relative.png' }])).toContain('design.body.0.src: /relative.png is not a full web address.')
    expect(await refused([{ kind: 'Row', children: [{ kind: 'Text', text: 'x' }] }])).toBe('design.body.0.children.0: A Row takes Column blocks only. Put this block inside a Column.')
    expect(await refused([{ kind: 'Column', children: [] }])).toBe('design.body.0: A Column sits inside a Row only. Wrap it in a Row.')
    expect(await refused([{ kind: 'Text', text: 'a', id: 'x' }, { kind: 'Section', children: [{ kind: 'Text', text: 'b', id: 'x' }] }])).toBe('design.body.1.children.0.id: Two blocks have the id x. An id names one block.')
    expect(await refused([{ kind: 'Text', text: 'a', style: { position: 'fixed' } }])).toContain('design.body.0.style.position: position cannot be set from a design.')
    expect(await refused([{ kind: 'Text', text: 'a', style: { color: 'url(javascript:1)' } }])).toBe('design.body.0.style.color: url(javascript:1) is not a value color takes.')
    expect(await refused([{ kind: 'Section', children: [{ kind: 'Text', text: 'a', nope: 1 }] }])).toContain('design.body.0.children.0')
    expect(await refused([{ kind: 'Nope' }])).toContain('design.body.0.kind')
    expect(await refused([{ kind: 'Text', text: 'a', id: 'Not An Id' }])).toContain('design.body.0.id: An id is lowercase letters')
    expect(await refused([], { tailwind: true })).toContain('design')
    const nest = (depth: number): unknown => (depth === 0 ? { kind: 'Text', text: 'deep' } : { kind: 'Section', children: [nest(depth - 1)] })
    expect((await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Deep enough', design: { body: [nest(7)] } })).status).toBe(200)
    expect(await refused([nest(8)])).toContain('Blocks can sit 8 deep at most.')
    const many = Array.from({ length: 501 }, () => ({ kind: 'Hr' }))
    expect(await refused([{ kind: 'Section', children: many }])).toContain('500')
    expect(await refused(Array.from({ length: 30 }, () => ({ kind: 'Text', text: 'x'.repeat(10_000) })))).toContain('larger than 200000 characters')
    expect((await call('GET', `${API_PATHS.DASHBOARD_TEMPLATES}?q=Bad`)).body.total).toBe(0)
  })

  test('keeps html and design apart, because one is made from the other', async () => {
    const { call } = linked()
    const both = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Both', html: '<p>Hi</p>', design })
    expect(both.status).toBe(422)
    expect(both.body.error.message).toBe('html: Leave html out when you send design. The HTML of a template built from blocks is made from its design.')
    const worded = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Worded', text: 'Hi', design })
    expect(worded.status).toBe(422)
    expect(worded.body.error.message.startsWith('text: Leave text out when you send design.')).toBe(true)

    const made = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Built', subject: 'Hi', design })
    const path = fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: made.body.id })
    const written = await call('PATCH', path, { html: '<p>By hand</p>' })
    expect(written.status).toBe(422)
    expect(written.body.error.code).toBe('template_designed')
    expect(written.body.error.message).toContain('design: null')
    expect((await call('PATCH', path, { text: 'By hand' })).body.error.code).toBe('template_designed')
    expect((await call('PATCH', path, { html: '<p>x</p>', design })).body.error.message.startsWith('html: Leave html out')).toBe(true)
    expect((await call('GET', path)).body.html).toBe(made.body.html)

    const renamed = await call('PATCH', path, { name: 'Built again', subject: 'Hello {{NAME}}', defaults: { NAME: 'there' } })
    expect(renamed.status).toBe(200)
    expect(renamed.body.design).toEqual(made.body.design)
    expect(renamed.body.html).toBe(made.body.html)

    const next = { body: [{ kind: 'Text', id: 'only', text: 'Just this {{NAME}}' }] }
    const changed = await call('PATCH', path, { design: next })
    expect(changed.status).toBe(200)
    expect(changed.body.design).toEqual(next)
    expect(changed.body.html).toContain('Just this {{NAME}}</p>')
    expect(changed.body.html).not.toContain('Hi {{NAME}}')
    expect(changed.body.text).toBe('Just this {{NAME}}')

    const turned = await call('PATCH', path, { design: null })
    expect(turned.status).toBe(200)
    expect(turned.body.design).toBeNull()
    expect(turned.body.html).toBe(changed.body.html)
    expect(turned.body.text).toBe('Just this {{NAME}}')
    const free = await call('PATCH', path, { html: '<p>By hand {{NAME}}</p>', text: null })
    expect(free.body).toMatchObject({ html: '<p>By hand {{NAME}}</p>', text: null, design: null })
    const swapped = await call('PATCH', path, { design: null, html: '<p>Both at once</p>' })
    expect(swapped.body).toMatchObject({ html: '<p>Both at once</p>', design: null })
    const back = await call('PATCH', path, { design: next })
    expect(back.body.design).toEqual(next)
    expect(back.body.text).toBe('Just this {{NAME}}')
  })

  test('carries the design through publish, versions, restore and a copy', async () => {
    const { call } = linked()
    const made = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Built', subject: 'Hi', design })
    const id = made.body.id as string
    const path = fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id })
    const first = await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id }))
    expect(first.body).toMatchObject({ status: 'published', version: 1, changed: false })
    const next = { body: [{ kind: 'Text', id: 'only', text: 'Second take' }] }
    const edited = await call('PATCH', path, { design: next })
    expect(edited.body.changed).toBe(true)
    await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id }))
    const one = await call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE_VERSION, { id, version: 1 }))
    expect(one.body.design).toEqual(made.body.design)
    expect(one.body.html).toBe(made.body.html)
    const two = await call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE_VERSION, { id, version: 2 }))
    expect(two.body.design).toEqual(next)
    const restored = await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_RESTORE, { id, version: 1 }))
    expect(restored.body.design).toEqual(made.body.design)
    expect(restored.body.html).toBe(made.body.html)
    expect(restored.body.changed).toBe(true)
    const copy = await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_DUPLICATE, { id }))
    expect(copy.body.design).toEqual(made.body.design)
    expect(copy.body).toMatchObject({ status: 'draft', html: made.body.html, text: made.body.text })
    const hand = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'By hand', subject: 'Hi', html: '<p>Hi</p>' })
    await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: hand.body.id }))
    await call('PATCH', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: hand.body.id }), { design: next })
    const older = await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_RESTORE, { id: hand.body.id, version: 1 }))
    expect(older.body).toMatchObject({ html: '<p>Hi</p>', design: null })
  })

  test('renders a design without saving anything, with marks for an editor', async () => {
    const { call, store } = linked()
    const before = (await store.list('templates', { workspaceId: WORKSPACE, limit: 100, offset: 0 })).total
    const plain = await call('POST', API_PATHS.DASHBOARD_TEMPLATE_RENDER, { design })
    expect(plain.status).toBe(200)
    expect(Object.keys(plain.body).sort()).toEqual(['html', 'text'])
    expect(plain.body.html).toContain('Hi {{NAME}}</h2>')
    expect(plain.body.html).not.toContain('data-block')
    const marked = await call('POST', API_PATHS.DASHBOARD_TEMPLATE_RENDER, { design, marks: true })
    const marks = [...String(marked.body.html).matchAll(/data-block="([^"]*)"/g)].map((match) => match[1])
    expect(marks).toEqual(['b0', 'b0-0', 'b0-1', 'b0-2', 'b0-2-0', 'b0-2-0-0', 'b0-2-1', 'cta'])
    expect(marked.body.html).toContain('<h2 data-block="b0-0" style="font-family:Arial, sans-serif">Hi <span data-variable="NAME">{{NAME}}</span></h2>')
    expect(marked.body.html).toContain('data-page=""')
    expect(marked.body.html).toContain('href="{{URL}}"')
    expect(marked.body.text).toBe(plain.body.text)
    const filled = await call('POST', API_PATHS.DASHBOARD_TEMPLATE_RENDER, { design, marks: true, variables: { NAME: '<b>Ada</b>', URL: 'javascript:alert(1)' } })
    expect(filled.body.html).toContain('Hi <span data-variable="NAME">&lt;b&gt;Ada&lt;/b&gt;</span></h2>')
    expect(filled.body.html).toContain('<a href="#"')
    expect(filled.body.html).not.toContain('javascript:')
    expect(filled.body.html).toContain('src="{{PICTURE}}"')
    expect(filled.body.text.startsWith('Hi <b>Ada</b>')).toBe(true)
    const rich = await call('POST', API_PATHS.DASHBOARD_TEMPLATE_RENDER, {
      design: {
        body: [
          { kind: 'Markdown', text: '# Title\n\nSome **bold** for {{NAME}}' },
          { kind: 'CodeBlock', language: 'ts', lineNumbers: true, text: 'const token = "{{TOKEN}}"\nconsole.log(token)' },
          { kind: 'Text', text: 'Run it' },
          { kind: 'CodeInline', text: 'bun test' },
          { kind: 'Link', href: 'https://example.com/docs', text: 'Read more' },
          { kind: 'Hr' },
        ],
      },
      marks: true,
    })
    expect(rich.status).toBe(200)
    expect(rich.body.html).toContain('<strong style="font-weight:bold">bold</strong> for {{NAME}}')
    expect(rich.body.html).toContain('{{TOKEN}}')
    expect(rich.body.html).not.toContain('CODEPH9Z')
    expect(rich.body.html).toContain('<div data-block="b1"><pre')
    expect(rich.body.text).toContain('Title\n\nSome bold for {{NAME}}')
    expect(rich.body.text).toContain('const token = "{{TOKEN}}"')
    expect(rich.body.text).toContain('Read more https://example.com/docs')
    for (const language of ['text', 'bash', 'c', 'cpp', 'csharp', 'css', 'diff', 'go', 'graphql', 'html', 'http', 'java', 'javascript', 'json', 'jsx', 'kotlin', 'markdown', 'php', 'python', 'ruby', 'rust', 'sql', 'swift', 'toml', 'tsx', 'typescript', 'xml', 'yaml', 'js', 'no-such-language']) {
      const coded = await call('POST', API_PATHS.DASHBOARD_TEMPLATE_RENDER, { design: { body: [{ kind: 'CodeBlock', language, theme: 'nord', text: 'a = 1' }] } })
      expect([language, coded.status]).toEqual([language, 200])
    }
    const bad = await call('POST', API_PATHS.DASHBOARD_TEMPLATE_RENDER, { design: { body: [{ kind: 'Button', text: 'x' }] } })
    expect(bad.status).toBe(422)
    expect(bad.body.error.message).toBe('design.body.0.href: A Button block needs href.')
    expect((await call('POST', API_PATHS.DASHBOARD_TEMPLATE_RENDER, {})).status).toBe(422)
    expect((await store.list('templates', { workspaceId: WORKSPACE, limit: 100, offset: 0 })).total).toBe(before)
  })

  test('sends what the design makes, with values filled and a link that is checked', async () => {
    const { call, api } = linked()
    const made = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Built', alias: 'built', subject: 'For {{NAME}}', design })
    await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: made.body.id }))
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, { from: letter.from, to: letter.to, template: { id: 'built', variables: values } })
    expect(sent.status).toBe(200)
    const [first] = api.state.emails
    const html = String(first!.body.html)
    expect(first!.body.subject).toBe('For <b>Ada</b>')
    expect(html).toContain('Hi &lt;b&gt;Ada&lt;/b&gt;</h2>')
    expect(html).toContain('<a href="https://example.com/go?a=1&amp;b=2"')
    expect(html).toContain('src="https://cdn.example.com/p.png"')
    expect(html).not.toContain('{{')
    expect(first!.body.text).toBe('Hi <b>Ada</b>\n\nFirst line\nSecond <line> & more\n\nOpen https://example.com/go?a=1&b=2')

    const unsafe = await call('POST', API_PATHS.DASHBOARD_EMAILS, { from: letter.from, to: letter.to, template: { id: 'built', variables: { ...values, URL: 'javascript:alert(document.cookie)', PICTURE: '" onerror="alert(1)' } } })
    expect(unsafe.status).toBe(200)
    const second = String(api.state.emails[1]!.body.html)
    expect(second).toContain('<a href="#"')
    expect(second).toContain('src="#"')
    expect(second).not.toContain('javascript:')
    expect(second).not.toContain('onerror')

    const missing = await call('POST', API_PATHS.DASHBOARD_EMAILS, { from: letter.from, to: letter.to, template: { id: 'built', variables: { NAME: 'Ada' } } })
    expect(missing.body.error.code).toBe('template_variable_missing')
    expect(missing.body.error.message).toContain('URL')

    const tested = await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_TEST, { id: made.body.id }), { to: 'you@example.com', from: letter.from, variables: { NAME: 'Tess' } })
    expect(tested.status).toBe(200)
    const third = api.state.emails[2]!.body
    expect(third.subject).toBe('[Test] For Tess')
    expect(String(third.html)).toContain('Hi Tess</h2>')
    expect(String(third.html)).toContain('href="{{URL}}"')

    const written = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Written', alias: 'written', subject: 'Hi', html: '<a href="{{URL}}">Go</a> to {{URL}}' })
    await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: written.body.id }))
    await call('POST', API_PATHS.DASHBOARD_EMAILS, { from: letter.from, to: letter.to, template: { id: 'written', variables: { URL: 'javascript:alert(1)' } } })
    expect(api.state.emails[3]!.body.html).toBe('<a href="#">Go</a> to javascript:alert(1)')
  })

  test('fills a broadcast written from a design, for each contact, with its own unsubscribe link', async () => {
    const { call, api } = linked()
    const audience = await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Readers of the design' })
    const contacts = API_PATHS.DASHBOARD_CONTACTS
    await call('POST', contacts, { email: 'ada@example.com', firstName: 'Ada <3', audienceIds: [audience.body.id] })
    await call('POST', contacts, { email: 'grace@example.com', firstName: 'Grace', audienceIds: [audience.body.id] })
    const news = {
      body: [
        { kind: 'Heading', text: 'Hi {{first_name}}' },
        { kind: 'Text', text: 'This month in short.' },
        { kind: 'Link', href: '{{unsubscribe_url}}', text: 'Stop these emails' },
      ],
    }
    const rendered = await call('POST', API_PATHS.DASHBOARD_TEMPLATE_RENDER, { design: news })
    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, {
      name: 'From a design',
      audienceId: audience.body.id,
      subject: 'News for {{first_name}}',
      from: 'Acme <news@mail.example.com>',
      html: rendered.body.html,
      text: rendered.body.text,
    })
    expect(draft.status).toBe(200)
    const sent = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }))
    expect(sent.body).toMatchObject({ status: 'sent', recipients: 2, failed: 0 })
    const mails = api.state.emails.map((mail) => mail.body)
    const ada = mails.find((mail) => (mail.to as string[])[0] === 'ada@example.com')!
    const grace = mails.find((mail) => (mail.to as string[])[0] === 'grace@example.com')!
    expect(String(ada.html)).toContain('Hi Ada &lt;3</h1>')
    const link = /<a href="(https:\/\/api\.opensend\.test\/v1\/unsubscribe\/[^"]+)"/.exec(String(ada.html))?.[1]
    expect(link).toBeDefined()
    expect(String(ada.html).split('/v1/unsubscribe/')).toHaveLength(2)
    expect(String(ada.html).endsWith('</html>')).toBe(true)
    expect(String(ada.text)).toBe(`Hi Ada <3\n\nThis month in short.\n\nStop these emails ${link}`)
    expect(String(grace.html)).toContain('Hi Grace</h1>')
    expect(String(grace.html)).not.toContain(link!)
  })
})

describe.each(Object.keys(STORES))('single blocks of a design, changed by operations, on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  const design = {
    preview: 'A note for {{NAME}}',
    style: { maxWidth: '600px', fontFamily: 'Arial, sans-serif' },
    body: [
      {
        kind: 'Container',
        id: 'card',
        children: [
          { kind: 'Heading', id: 'title', text: 'Hi {{NAME}}' },
          { kind: 'Text', id: 'intro', text: 'First line' },
          {
            kind: 'Row',
            id: 'row',
            children: [
              { kind: 'Column', id: 'left', children: [{ kind: 'Img', id: 'picture', src: 'https://cdn.example.com/p.png', alt: 'A picture' }] },
              { kind: 'Column', id: 'right', children: [{ kind: 'Button', id: 'cta', href: '{{URL}}', text: 'Open' }] },
            ],
          },
        ],
      },
      { kind: 'Hr', id: 'rule' },
    ],
  }
  const idsOf = (blocks: any[]): string[] => blocks.flatMap((block) => [block.id, ...idsOf(block.children ?? [])])
  const blockOf = (blocks: any[], id: string): any => blocks.flatMap((block) => [block, ...(block.children ? [blockOf(block.children, id)] : [])]).find((block) => block?.id === id)
  const withoutIds = (blocks: any[]): any[] => blocks.map(({ id: _id, children, ...own }) => ({ ...own, ...(children ? { children: withoutIds(children) } : {}) }))
  const built = async () => {
    const world = linked()
    const made = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Built', subject: 'For {{NAME}}', design })
    expect(made.status).toBe(200)
    const id = made.body.id as string
    const edit = (operations: unknown) => world.call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_EDIT, { id }), { operations })
    const read = () => world.call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id }))
    const refusal = async (operations: unknown) => {
      const answer = await edit(operations)
      expect(answer.status).toBe(422)
      expect(answer.body.error.code).toBe('validation_error')
      return answer.body.error.message as string
    }
    return { ...world, made, id, edit, read, refusal }
  }

  test('adds a block where it is told to, with the ids it was given or new ones', async () => {
    const { edit, read, made } = await built()
    const between = await edit([{ op: 'insert', parent: 'card', index: 1, block: { kind: 'Text', text: 'Between' } }])
    expect(between.status).toBe(200)
    expect(between.body.object).toBe('template')
    expect(idsOf(between.body.design.body)).toEqual(['card', 'title', 'b0-1', 'intro', 'row', 'left', 'picture', 'right', 'cta', 'rule'])
    expect(blockOf(between.body.design.body, 'b0-1')).toEqual({ kind: 'Text', id: 'b0-1', text: 'Between' })
    expect(between.body.html).toContain('Between</p>')
    expect(between.body.html.indexOf('Hi {{NAME}}')).toBeLessThan(between.body.html.indexOf('Between'))
    expect(between.body.html.indexOf('Between')).toBeLessThan(between.body.html.indexOf('First line'))
    expect(between.body.text.startsWith('Hi {{NAME}}\n\nBetween\n\nFirst line\n\nOpen {{URL}}')).toBe(true)
    const last = await edit([{ op: 'insert', block: { kind: 'Text', id: 'footer', text: 'Bye {{NAME}}', style: { 'font-size': '12px' } } }])
    expect(idsOf(last.body.design.body).at(-1)).toBe('footer')
    expect(last.body.design.body).toHaveLength(3)
    expect(blockOf(last.body.design.body, 'footer').style).toEqual({ fontSize: '12px' })
    const first = await edit([{ op: 'insert', parent: null, index: 0, block: { kind: 'Text', id: 'hello', text: 'Hello' } }])
    expect(first.body.design.body.map((block: any) => block.id)).toEqual(['hello', 'card', 'rule', 'footer'])
    const column = await edit([{ op: 'insert', parent: 'row', block: { kind: 'Column', id: 'third', width: '33%', children: [{ kind: 'Text', text: 'Third' }, { kind: 'Link', href: 'https://example.com/more', text: 'More' }] } }])
    expect(column.status).toBe(200)
    expect(blockOf(column.body.design.body, 'row').children.map((block: any) => block.id)).toEqual(['left', 'right', 'third'])
    expect(blockOf(column.body.design.body, 'third').children.map((block: any) => block.id)).toEqual(['b1-3-2-0', 'b1-3-2-1'])
    expect(column.body.html).toContain('<td width="33%"')
    expect(column.body.variables).toEqual(made.body.variables)
    expect((await read()).body.design).toEqual(column.body.design)
    expect((await read()).body.html).toBe(column.body.html)
  })

  test('changes the fields and the style of one block, and takes off what is set to null', async () => {
    const { edit, read, made } = await built()
    const changed = await edit([{ op: 'update', id: 'title', set: { text: 'Hello {{NAME}}', as: 'h2', align: 'center' }, style: { 'font-size': '28px', color: '#111111' } }])
    expect(changed.status).toBe(200)
    expect(blockOf(changed.body.design.body, 'title')).toEqual({ kind: 'Heading', id: 'title', text: 'Hello {{NAME}}', as: 'h2', align: 'center', style: { fontSize: '28px', color: '#111111' } })
    expect(changed.body.html).toContain('Hello {{NAME}}</h2>')
    expect(changed.body.html).toContain('font-size:28px;color:#111111')
    expect(changed.body.html).not.toContain('Hi {{NAME}}')
    expect(changed.body.text.startsWith('Hello {{NAME}}\n\nFirst line')).toBe(true)
    const others = withoutIds(changed.body.design.body)
    others[0].children[0] = withoutIds(made.body.design.body)[0].children[0]
    expect(others).toEqual(withoutIds(made.body.design.body))
    const taken = await edit([{ op: 'update', id: 'title', set: { as: null, align: null }, style: { color: null, fontSize: '30px', lineHeight: '36px' } }])
    expect(blockOf(taken.body.design.body, 'title')).toEqual({ kind: 'Heading', id: 'title', text: 'Hello {{NAME}}', style: { fontSize: '30px', lineHeight: '36px' } })
    expect(taken.body.html).toContain('Hello {{NAME}}</h1>')
    const bare = await edit([{ op: 'update', id: 'title', style: { 'font-size': null, lineHeight: null } }])
    expect(blockOf(bare.body.design.body, 'title')).toEqual({ kind: 'Heading', id: 'title', text: 'Hello {{NAME}}' })
    const picture = await edit([{ op: 'update', id: 'picture', set: { src: '{{PICTURE}}', alt: null, width: 320 } }])
    expect(blockOf(picture.body.design.body, 'picture')).toEqual({ kind: 'Img', id: 'picture', src: '{{PICTURE}}', width: 320 })
    expect(picture.body.html).toContain('src="{{PICTURE}}"')
    expect([...picture.body.variables].sort()).toEqual(['NAME', 'PICTURE', 'URL'])
    expect((await read()).body.design).toEqual(picture.body.design)
  })

  test('moves a block, takes one out with what is inside it, and copies one with new ids', async () => {
    const { edit, read, made } = await built()
    const across = await edit([{ op: 'move', id: 'cta', parent: 'left', index: 0 }])
    expect(across.status).toBe(200)
    expect(blockOf(across.body.design.body, 'left').children.map((block: any) => block.id)).toEqual(['cta', 'picture'])
    expect(blockOf(across.body.design.body, 'right').children).toEqual([])
    expect(blockOf(across.body.design.body, 'cta')).toEqual(blockOf(made.body.design.body, 'cta'))
    const within = await edit([{ op: 'move', id: 'title', parent: 'card', index: 2 }])
    expect(blockOf(within.body.design.body, 'card').children.map((block: any) => block.id)).toEqual(['intro', 'row', 'title'])
    const out = await edit([{ op: 'move', id: 'intro' }])
    expect(out.body.design.body.map((block: any) => block.id)).toEqual(['card', 'rule', 'intro'])
    expect(out.body.text.endsWith('First line')).toBe(true)
    const top = await edit([{ op: 'move', id: 'intro', parent: null, index: 0 }])
    expect(top.body.design.body.map((block: any) => block.id)).toEqual(['intro', 'card', 'rule'])

    const copied = await edit([{ op: 'duplicate', id: 'card' }])
    expect(copied.status).toBe(200)
    const [, card, copy, rule] = copied.body.design.body
    expect([card.id, rule.id]).toEqual(['card', 'rule'])
    expect(withoutIds([copy])).toEqual(withoutIds([card]))
    const fresh = idsOf([copy])
    expect(fresh).toHaveLength(idsOf([card]).length)
    expect(fresh.filter((id) => idsOf([card]).includes(id))).toEqual([])
    expect(new Set(idsOf(copied.body.design.body)).size).toBe(idsOf(copied.body.design.body).length)
    expect(copied.body.html.split('href="{{URL}}"')).toHaveLength(3)
    const leaf = await edit([{ op: 'duplicate', id: 'rule' }])
    expect(leaf.body.design.body.map((block: any) => block.kind)).toEqual(['Text', 'Container', 'Container', 'Hr', 'Hr'])

    const gone = await edit([{ op: 'remove', id: 'row' }])
    expect(gone.status).toBe(200)
    expect(idsOf(gone.body.design.body)).not.toContain('row')
    expect(idsOf(gone.body.design.body)).not.toContain('cta')
    expect(idsOf(gone.body.design.body)).toContain(fresh[0])
    expect(gone.body.html.split('href="{{URL}}"')).toHaveLength(2)
    expect((await read()).body.design).toEqual(gone.body.design)
  })

  test('changes the page: its style, its preview and nothing else', async () => {
    const { edit, made } = await built()
    const paged = await edit([{ op: 'page', style: { 'background-color': '#f4f4f5', maxWidth: null }, preview: 'Something new' }])
    expect(paged.status).toBe(200)
    expect(paged.body.design.style).toEqual({ fontFamily: 'Arial, sans-serif', backgroundColor: '#f4f4f5' })
    expect(paged.body.design.preview).toBe('Something new')
    expect(paged.body.design.body).toEqual(made.body.design.body)
    expect(paged.body.html).toContain('<body style="background-color:#f4f4f5">')
    expect(paged.body.html).toContain('Something new')
    expect(paged.body.html).not.toContain('max-width:600px')
    const quiet = await edit([{ op: 'page', preview: null, style: { fontFamily: null, backgroundColor: null } }])
    expect(quiet.body.design).toEqual({ body: made.body.design.body })
    expect(quiet.body.html).not.toContain('Something new')
    expect(quiet.body.html).toContain('<body>')
  })

  test('runs several operations in order, each on what the one before it left', async () => {
    const { edit, read } = await built()
    const answer = await edit([
      { op: 'insert', parent: 'card', index: 0, block: { kind: 'Text', id: 'hello', text: 'Hello' } },
      { op: 'update', id: 'hello', style: { color: '#333333' } },
      { op: 'move', id: 'cta', parent: 'left', index: 0 },
      { op: 'duplicate', id: 'hello' },
      { op: 'remove', id: 'rule' },
      { op: 'page', preview: 'Changed in one call' },
      { op: 'insert', parent: 'right', block: { kind: 'Text', text: 'In the place the button left' } },
    ])
    expect(answer.status).toBe(200)
    const body = answer.body.design.body
    expect(body).toHaveLength(1)
    expect(blockOf(body, 'card').children.map((block: any) => block.id)).toEqual(['hello', 'b0-1', 'title', 'intro', 'row'])
    expect(blockOf(body, 'b0-1')).toEqual({ kind: 'Text', id: 'b0-1', text: 'Hello', style: { color: '#333333' } })
    expect(blockOf(body, 'left').children.map((block: any) => block.id)).toEqual(['cta', 'picture'])
    expect(blockOf(body, 'right').children.map((block: any) => block.text)).toEqual(['In the place the button left'])
    expect(answer.body.design.preview).toBe('Changed in one call')
    expect(answer.body.text).toBe('Hello\n\nHello\n\nHi {{NAME}}\n\nFirst line\n\nOpen {{URL}}\n\nIn the place the button left')
    expect((await read()).body).toEqual(answer.body)
  })

  test('saves nothing when one operation is refused, and names it by its place', async () => {
    const { edit, read, refusal, made } = await built()
    const before = (await read()).body
    expect(
      await refusal([
        { op: 'update', id: 'title', set: { text: 'Changed' } },
        { op: 'remove', id: 'rule' },
        { op: 'update', id: 'b0-9', set: { text: 'x' } },
      ]),
    ).toBe('operations.2.id: No block has the id b0-9. The ids in this design are: card, title, intro, row, left, picture, right, cta.')
    expect((await read()).body).toEqual(before)
    expect(before.html).toBe(made.body.html)
    expect(await refusal([{ op: 'update', id: 'title', set: { text: 'Changed' } }, { op: 'insert', parent: 'row', block: { kind: 'Text', text: 'Not a column' } }])).toBe('operations.1.block: A Row takes Column blocks only. Put this block inside a Column.')
    expect(await refusal([{ op: 'insert', block: { kind: 'Column', children: [] } }])).toBe('operations.0.block: A Column sits inside a Row only. Wrap it in a Row.')
    expect(await refusal([{ op: 'move', id: 'intro', parent: 'row' }])).toBe('operations.0.parent: A Row takes Column blocks only. Put this block inside a Column.')
    expect(await refusal([{ op: 'move', id: 'left' }])).toBe('operations.0.parent: A Column sits inside a Row only. Wrap it in a Row.')
    expect(await refusal([{ op: 'move', id: 'card', parent: 'left' }])).toBe('operations.0.parent: A block cannot move into itself or into a block inside it.')
    expect(await refusal([{ op: 'move', id: 'card', parent: 'card' }])).toBe('operations.0.parent: A block cannot move into itself or into a block inside it.')
    expect(await refusal([{ op: 'move', id: 'row', parent: 'picture' }])).toBe('operations.0.parent: A block cannot move into itself or into a block inside it.')
    expect(await refusal([{ op: 'move', id: 'intro', parent: 'nowhere' }])).toContain('operations.0.parent: No block has the id nowhere.')
    expect(await refusal([{ op: 'insert', parent: 'title', block: { kind: 'Text', text: 'x' } }])).toContain('operations.0.parent: The block title is of the kind Heading, which holds no other blocks.')
    expect(await refusal([{ op: 'insert', parent: 'row', index: 3, block: { kind: 'Column' } }])).toBe('operations.0.index: The last place there is 2. Leave index out to put the block at the end.')
    expect(await refusal([{ op: 'move', id: 'title', parent: 'card', index: 3 }])).toBe('operations.0.index: The last place there is 2. Leave index out to put the block at the end.')
    expect(await refusal([{ op: 'update', id: 'title', set: { href: 'https://example.com' } }])).toBe('operations.0.set.href: A Heading block does not take href.')
    expect(await refusal([{ op: 'update', id: 'title', set: { text: null } }])).toBe('operations.0.set.text: A Heading block needs text.')
    expect(await refusal([{ op: 'update', id: 'cta', set: { href: 'javascript:alert(1)' } }])).toContain('operations.0.set.href: An address that starts with javascript: is not allowed here.')
    expect(await refusal([{ op: 'update', id: 'cta', set: { href: 'https://example.com/{{PATH}}' } }])).toContain('operations.0.set.href: A variable in a link or an image address has to be the whole value')
    expect(await refusal([{ op: 'update', id: 'title', style: { position: 'fixed' } }])).toContain('operations.0.style.position: position cannot be set from a design.')
    expect(await refusal([{ op: 'update', id: 'title', style: { color: 'url(javascript:1)' } }])).toBe('operations.0.style.color: url(javascript:1) is not a value color takes.')
    expect(await refusal([{ op: 'page', style: { position: 'fixed' } }])).toContain('operations.0.style.position: position cannot be set from a design.')
    expect(await refusal([{ op: 'insert', block: { kind: 'Section', children: [{ kind: 'Button', text: 'No address' }] } }])).toBe('operations.0.block.children.0.href: A Button block needs href.')
    expect(await refusal([{ op: 'insert', block: { kind: 'Section', children: [{ kind: 'Img', src: 'https://cdn.example.com/p.png', width: true }] } }])).toBe('operations.0.block.children.0.width has to be text, not true or false.')
    expect(await refusal([{ op: 'insert', block: { kind: 'Button', text: 'x', href: 'javascript:alert(1)' } }])).toContain('operations.0.block.href: An address that starts with javascript: is not allowed here.')
    expect(await refusal([{ op: 'insert', block: { kind: 'Text', id: 'cta', text: 'Taken' } }])).toBe('operations.0.block.id: Two blocks have the id cta. An id names one block.')
    expect(await refusal([{ op: 'insert', index: 0, block: { kind: 'Text', id: 'cta', text: 'Taken' } }])).toBe('operations.0: design.body.1.children.2.children.1.children.0.id: Two blocks have the id cta. An id names one block.')
    const nest = (depth: number): unknown => (depth === 0 ? { kind: 'Text', text: 'deep' } : { kind: 'Section', children: [nest(depth - 1)] })
    expect(await refusal([{ op: 'insert', parent: 'left', block: nest(5) }])).toContain('Blocks can sit 8 deep at most.')
    expect(await refusal([{ op: 'insert', block: { kind: 'Section', children: Array.from({ length: 495 }, () => ({ kind: 'Hr' })) } }])).toContain('A design holds 500 blocks at most.')
    expect(await refusal([{ op: 'remove', id: 'rule', index: 0 }])).toBe('operations.0.index: The remove operation does not take index.')
    expect(await refusal([{ op: 'insert', parent: 'card' }])).toBe('operations.0.block: The insert operation needs block.')
    expect(await refusal([{ op: 'duplicate' }])).toBe('operations.0.id: The duplicate operation needs id.')
    expect(await refusal([{ op: 'update', id: 'title' }])).toBe('operations.0: The update operation changes nothing as it is. Give it one of: set, style, phone, dark.')
    expect(await refusal([{ op: 'page' }])).toBe('operations.0: The page operation changes nothing as it is. Give it one of: style, preview, fonts, dark, css.')
    expect(await refusal([{ op: 'update', id: 'title', text: 'Loose' }])).toBe('operations.0 does not take "text".')
    expect(await refusal([{ op: 'update', id: 'title', set: { kind: 'Text' } }])).toBe('operations.0.set does not take "kind".')
    expect(await refusal([{ op: 'replace', id: 'title' }])).toBe('operations.0.op has to be one of: insert, update, move, remove, duplicate, page.')
    expect(await refusal([])).toBe('operations takes at least 1 item.')
    expect(await refusal(Array.from({ length: 51 }, () => ({ op: 'remove', id: 'rule' })))).toBe('operations takes at most 50 items.')
    expect(await refusal(undefined)).toBe('operations is missing. It takes a list.')
    expect((await read()).body).toEqual(before)
    expect((await edit([{ op: 'insert', parent: 'left', block: nest(4) }])).status).toBe(200)
  })

  test('refuses a template written as HTML, and one that is not there', async () => {
    const { call, edit, id } = await built()
    const written = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Written', subject: 'Hi', html: '<p>By hand</p>' })
    const refused = await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_EDIT, { id: written.body.id }), { operations: [{ op: 'remove', id: 'b0' }] })
    expect(refused.status).toBe(422)
    expect(refused.body.error.code).toBe('template_written')
    expect(refused.body.error.message).toContain('written as HTML')
    expect(refused.body.error.message).toContain('templates.update with a design')
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: written.body.id }))).body.html).toBe('<p>By hand</p>')
    await call('PATCH', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id }), { design: null })
    expect((await edit([{ op: 'remove', id: 'rule' }])).body.error.code).toBe('template_written')
    await call('PATCH', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: written.body.id }), { design: { body: [{ kind: 'Text', text: 'Now in blocks' }] } })
    const now = await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_EDIT, { id: written.body.id }), { operations: [{ op: 'update', id: 'b0', set: { text: 'And changed' } }] })
    expect(now.status).toBe(200)
    expect(now.body.text).toBe('And changed')
    const missing = await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_EDIT, { id: 'tmpl_nothing' }), { operations: [{ op: 'remove', id: 'b0' }] })
    expect(missing.status).toBe(404)
  })

  test('stores the HTML and the text the changed design makes, and leaves what is published alone', async () => {
    const { call, edit, id, made } = await built()
    await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id }))
    const edited = await edit([{ op: 'update', id: 'title', set: { text: 'A new headline for {{NAME}}' } }, { op: 'remove', id: 'rule' }])
    expect(edited.status).toBe(200)
    expect(edited.body.html).not.toBe(made.body.html)
    expect(edited.body.html).toContain('A new headline for {{NAME}}</h1>')
    expect(edited.body.html).not.toContain('<hr')
    expect(edited.body.text).toBe('A new headline for {{NAME}}\n\nFirst line\n\nOpen {{URL}}')
    expect(edited.body).toMatchObject({ status: 'published', version: 1, changed: true })
    const rendered = await call('POST', API_PATHS.DASHBOARD_TEMPLATE_RENDER, { design: edited.body.design })
    expect(edited.body.html).toBe(rendered.body.html)
    expect(edited.body.text).toBe(rendered.body.text)
    const whole = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Sent whole', design: edited.body.design })
    expect(whole.body.html).toBe(edited.body.html)
    expect(whole.body.design).toEqual(edited.body.design)
    const live = await call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE_VERSION, { id, version: 1 }))
    expect(live.body.html).toBe(made.body.html)
    expect(live.body.design).toEqual(made.body.design)
    const again = await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id }))
    expect(again.body).toMatchObject({ version: 2, changed: false, html: edited.body.html })
  })

  test('is a tool an agent can call, behind the scope that changes templates', async () => {
    const { call, id } = await built()
    const tools = await call('POST', API_PATHS.DASHBOARD_MCP, { jsonrpc: '2.0', id: 1, method: 'tools/list' })
    const tool = tools.body.result.tools.find((offered: any) => offered.name === 'templates_edit')
    expect(tool.inputSchema.required).toEqual(['id', 'operations'])
    expect(Object.keys(tool.inputSchema.properties.operations.items.properties)).toEqual(['op', 'id', 'block', 'parent', 'index', 'set', 'style', 'preview', 'fonts', 'phone', 'dark', 'css'])
    const done = await call('POST', API_PATHS.DASHBOARD_MCP, { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'templates_edit', arguments: { id, operations: [{ op: 'update', id: 'intro', set: { text: 'Changed by an agent' } }] } } })
    expect(done.body.result.isError).toBe(false)
    expect(done.body.result.structuredContent.text).toContain('Changed by an agent')
    const bad = await call('POST', API_PATHS.DASHBOARD_MCP, { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'templates_edit', arguments: { id, operations: [{ op: 'remove', id: 'b9' }] } } })
    expect(bad.body.result.isError).toBe(true)
    expect(bad.body.result.content[0].text).toContain('validation_error: operations.0.id: No block has the id b9.')
    const key = await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Sender', access: 'sending' })
    const closed = await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_EDIT, { id }), { operations: [{ op: 'remove', id: 'rule' }] }, { authorization: `Bearer ${key.body.token}` })
    expect(closed.status).toBe(403)
  })
})

describe.each(Object.keys(STORES))('single blocks of a broadcast, changed by the operations of a template, on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  const from = 'Acme <news@mail.example.com>'
  const design = {
    preview: 'News for {{first_name}}',
    style: { maxWidth: '600px', fontFamily: 'Arial, sans-serif' },
    body: [
      {
        kind: 'Container',
        id: 'card',
        children: [
          { kind: 'Heading', id: 'title', text: 'Hi {{first_name}}' },
          { kind: 'Text', id: 'intro', text: 'This month in short.' },
          {
            kind: 'Row',
            id: 'row',
            children: [
              { kind: 'Column', id: 'left', children: [{ kind: 'Img', id: 'picture', src: 'https://cdn.example.com/p.png', alt: 'A picture' }] },
              { kind: 'Column', id: 'right', children: [{ kind: 'Button', id: 'cta', href: 'https://example.com/news', text: 'Read more' }] },
            ],
          },
        ],
      },
      { kind: 'Link', id: 'leave', href: '{{unsubscribe_url}}', text: 'Stop these emails' },
    ],
  }
  const faultOf = (body: any) => {
    const { requestId: _requestId, ...fault } = body.error
    return fault
  }
  const built = async () => {
    const world = linked()
    const audience = await world.call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Readers of the blocks' })
    const audienceId = audience.body.id as string
    await world.call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'ada@example.com', firstName: 'Ada', audienceIds: [audienceId] })
    const made = await world.call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'Built', audienceId, subject: 'News for {{first_name}}', from, design })
    expect(made.status).toBe(200)
    const id = made.body.id as string
    const editOf = (target: string, operations: unknown) => world.call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_EDIT, { id: target }), { operations })
    const edit = (operations: unknown) => editOf(id, operations)
    const read = () => world.call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id }))
    const twin = async () => {
      const template = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Twin', subject: 'News', design })
      return (operations: unknown) => world.call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_EDIT, { id: template.body.id }), { operations })
    }
    return { ...world, audienceId, made, id, edit, editOf, read, twin }
  }

  test('runs the operations of templates.edit on its design, with the answers templates.edit gives', async () => {
    const { call, edit, read, made, twin } = await built()
    const editTemplate = await twin()
    const operations = [
      { op: 'insert', parent: 'card', index: 1, block: { kind: 'Text', text: 'Between' } },
      { op: 'update', id: 'title', set: { text: 'Hello {{first_name}}', align: 'center' }, style: { color: '#111111' }, dark: { color: '#fafafa' } },
      { op: 'move', id: 'cta', parent: 'left', index: 0 },
      { op: 'duplicate', id: 'intro' },
      { op: 'remove', id: 'picture' },
      { op: 'page', preview: 'Changed in one call', style: { backgroundColor: '#f4f4f5' } },
    ]
    const edited = await edit(operations)
    expect(edited.status).toBe(200)
    expect(edited.body.object).toBe('broadcast')
    const same = await editTemplate(operations)
    expect(same.status).toBe(200)
    expect(edited.body.design).toEqual(same.body.design)
    expect(edited.body.html).toBe(same.body.html)
    expect(edited.body.text).toBe(same.body.text)
    expect(edited.body.design.body[0].children.map((block: any) => block.id)).toEqual(['title', 'b0-1', 'intro', 'b0-3', 'row'])
    expect(edited.body.html).not.toBe(made.body.html)
    expect(edited.body.html).toContain('Hello {{first_name}}</h1>')
    expect(edited.body.html).toContain('Changed in one call')
    expect(edited.body.html).not.toContain('https://cdn.example.com/p.png')
    expect(edited.body.text.startsWith('Hello {{first_name}}\n\nBetween\n\nThis month in short.\n\nThis month in short.')).toBe(true)
    expect((await read()).body).toEqual(edited.body)
    const rendered = await call('POST', API_PATHS.DASHBOARD_TEMPLATE_RENDER, { design: edited.body.design })
    expect(edited.body.html).toBe(rendered.body.html)
    expect(edited.body.text).toBe(rendered.body.text)
  })

  test('refuses what templates.edit refuses, in the same words, and saves nothing', async () => {
    const { edit, read, twin } = await built()
    const editTemplate = await twin()
    const before = (await read()).body
    const first = await edit([{ op: 'update', id: 'title', set: { text: 'Changed' } }, { op: 'update', id: 'b0-9', set: { text: 'x' } }])
    expect(first.status).toBe(422)
    expect(first.body.error.message).toBe('operations.1.id: No block has the id b0-9. The ids in this design are: card, title, intro, row, left, picture, right, cta, leave.')
    for (const operations of [
      [{ op: 'update', id: 'title', set: { text: 'Changed' } }, { op: 'update', id: 'b0-9', set: { text: 'x' } }],
      [{ op: 'insert', parent: 'row', block: { kind: 'Text', text: 'Not a column' } }],
      [{ op: 'move', id: 'card', parent: 'left' }],
      [{ op: 'insert', parent: 'row', index: 3, block: { kind: 'Column' } }],
      [{ op: 'update', id: 'cta', set: { href: 'javascript:alert(1)' } }],
      [{ op: 'insert', index: 0, block: { kind: 'Text', id: 'cta', text: 'Taken' } }],
      [{ op: 'update', id: 'title' }],
      [{ op: 'replace', id: 'title' }],
      [],
    ]) {
      const refused = await edit(operations)
      const same = await editTemplate(operations)
      expect(refused.status).toBe(422)
      expect(faultOf(refused.body)).toEqual(faultOf(same.body))
    }
    expect((await read()).body).toEqual(before)
  })

  test('refuses a broadcast written as HTML with broadcast_written, and one that is not there', async () => {
    const { call, edit, editOf, id, audienceId } = await built()
    const written = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'Written', audienceId, subject: 'Hi', from, html: '<p>By hand</p>' })
    const refused = await editOf(written.body.id, [{ op: 'remove', id: 'b0' }])
    expect(refused.status).toBe(422)
    expect(refused.body.error.code).toBe('broadcast_written')
    expect(refused.body.error.message).toContain('written as HTML')
    expect(refused.body.error.message).toContain('broadcasts.update with a design')
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: written.body.id }))).body.html).toBe('<p>By hand</p>')
    await call('PATCH', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id }), { design: null })
    expect((await edit([{ op: 'remove', id: 'leave' }])).body.error.code).toBe('broadcast_written')
    await call('PATCH', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: written.body.id }), { design: { body: [{ kind: 'Text', text: 'Now in blocks' }] } })
    const now = await editOf(written.body.id, [{ op: 'update', id: 'b0', set: { text: 'And changed' } }])
    expect(now.status).toBe(200)
    expect(now.body.text).toBe('And changed')
    expect((await editOf('bc_nothing', [{ op: 'remove', id: 'b0' }])).status).toBe(404)
  })

  test('changes a scheduled broadcast and keeps its recipients and its schedule, and refuses one that went out', async () => {
    const { call, edit, editOf, read, id, audienceId, api } = await built()
    const at = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()
    const scheduled = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id }), { scheduledAt: at })
    expect(scheduled.body).toMatchObject({ status: 'scheduled', scheduledAt: at, recipients: 1 })
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'grace@example.com', firstName: 'Grace', audienceIds: [audienceId] })
    const before = (await read()).body
    expect(before.recipients).toBe(1)
    const edited = await edit([{ op: 'update', id: 'intro', set: { text: 'Changed while it waits.' } }])
    expect(edited.status).toBe(200)
    const { html: _html, text, design: changed, ...kept } = edited.body
    const { html: _heldHtml, text: _heldText, design: _heldDesign, ...held } = before
    expect(kept).toEqual(held)
    expect(kept).toMatchObject({ status: 'scheduled', scheduledAt: at, recipients: 1, audienceId })
    expect(text).toContain('Changed while it waits.')
    expect(changed.body[0].children[1]).toEqual({ kind: 'Text', id: 'intro', text: 'Changed while it waits.' })

    const sent = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id }))
    expect(sent.body).toMatchObject({ status: 'sent', recipients: 2, failed: 0 })
    const grace = api.state.emails.map((mail) => mail.body).find((mail) => (mail.to as string[])[0] === 'grace@example.com')!
    expect(String(grace.html)).toContain('Hi Grace</h1>')
    expect(String(grace.html)).toContain('Changed while it waits.')
    const late = await edit([{ op: 'remove', id: 'intro' }])
    expect(late.status).toBe(409)
    expect(late.body.error.code).toBe('broadcast_sent')
    expect((await read()).body.design).toEqual(changed)
    expect((await editOf('bc_04', [{ op: 'remove', id: 'b0' }])).body.error.code).toBe('broadcast_sent')
  })

  test('is a tool an agent can call, behind the scope that changes broadcasts', async () => {
    const { call, id } = await built()
    const tools = await call('POST', API_PATHS.DASHBOARD_MCP, { jsonrpc: '2.0', id: 1, method: 'tools/list' })
    const tool = tools.body.result.tools.find((offered: any) => offered.name === 'broadcasts_edit')
    const twin = tools.body.result.tools.find((offered: any) => offered.name === 'templates_edit')
    expect(tool.inputSchema.required).toEqual(['id', 'operations'])
    const { description, items, ...limits } = twin.inputSchema.properties.operations
    expect(tool.inputSchema.properties.operations).toEqual({
      ...limits,
      items: { type: items.type },
      description: `${description} Each is shaped like an operation of \`templates_edit\`.`,
    })
    const done = await call('POST', API_PATHS.DASHBOARD_MCP, { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'broadcasts_edit', arguments: { id, operations: [{ op: 'update', id: 'intro', set: { text: 'Changed by an agent' } }] } } })
    expect(done.body.result.isError).toBe(false)
    expect(done.body.result.structuredContent.text).toContain('Changed by an agent')
    const bad = await call('POST', API_PATHS.DASHBOARD_MCP, { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'broadcasts_edit', arguments: { id, operations: [{ op: 'remove', id: 'b9' }] } } })
    expect(bad.body.result.isError).toBe(true)
    expect(bad.body.result.content[0].text).toContain('validation_error: operations.0.id: No block has the id b9.')
    const key = await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Sender', access: 'sending' })
    const closed = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_EDIT, { id }), { operations: [{ op: 'remove', id: 'leave' }] }, { authorization: `Bearer ${key.body.token}` })
    expect(closed.status).toBe(403)
  })
})

describe.each(Object.keys(STORES))('fonts a design loads by address, on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  const inter = { family: 'Inter', fallback: 'Helvetica, Arial, sans-serif', url: 'https://cdn.example.com/fonts/inter.woff2', format: 'woff2' }
  const fonts = [
    inter,
    { ...inter, url: 'https://cdn.example.com/fonts/inter-bold.woff2', weight: 700 },
    { family: 'Acme Serif', fallback: "Georgia, 'Times New Roman', serif", url: 'https://fonts.acme.test/acme-serif-italic.ttf?v=2&subset=latin', format: 'truetype', weight: 'normal', style: 'italic' },
  ]
  const body = [
    { kind: 'Heading', id: 'title', text: 'Hi {{NAME}}', style: { fontFamily: 'Acme Serif' } },
    { kind: 'Text', id: 'intro', text: 'Body text' },
    { kind: 'Text', id: 'own', text: 'Own stack', style: { fontFamily: 'Inter, Georgia, serif' } },
    { kind: 'Text', id: 'other', text: 'Not declared', style: { fontFamily: 'Verdana' } },
    { kind: 'Button', id: 'cta', href: 'https://example.com', text: 'Open', style: { 'font-family': '"inter"' } },
  ]
  const design = { style: { fontFamily: 'Inter', maxWidth: '600px' }, fonts, body }
  const face = (family: string, style: string, weight: number, alt: string, url: string, format: string) =>
    `@font-face{font-family:${family};font-style:${style};font-weight:${weight};font-display:swap;mso-font-alt:${alt};src:url("${url}") format('${format}')}`
  const rules = [
    face('Inter', 'normal', 400, 'Helvetica', 'https://cdn.example.com/fonts/inter.woff2', 'woff2'),
    face('Inter', 'normal', 700, 'Helvetica', 'https://cdn.example.com/fonts/inter-bold.woff2', 'woff2'),
    face("'Acme Serif'", 'italic', 400, 'Georgia', 'https://fonts.acme.test/acme-serif-italic.ttf?v=2&subset=latin', 'truetype'),
  ].join('')

  test('writes one font rule for each font into the head, and the fallback after every family that names one', async () => {
    const { call } = linked()
    const made = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Lettered', subject: 'Hi', design })
    expect(made.status).toBe(200)
    expect(made.body.design.fonts).toEqual(fonts)
    expect(made.body.design.style).toEqual({ fontFamily: 'Inter', maxWidth: '600px' })
    expect(made.body.design.body[0].style).toEqual({ fontFamily: 'Acme Serif' })
    expect(Object.keys(made.body.design)).toEqual(['style', 'fonts', 'body'])
    const html = made.body.html as string
    expect(html).toContain(`<style>${rules}</style></head>`)
    expect(html.split('<style>')).toHaveLength(2)
    expect(html.split('@font-face')).toHaveLength(4)
    expect(html).toContain('<h1 style="font-family:&#x27;Acme Serif&#x27;, Georgia, &#x27;Times New Roman&#x27;, serif">Hi {{NAME}}</h1>')
    expect(html).toContain('font-family:Inter, Helvetica, Arial, sans-serif;max-width:600px')
    expect(html).toContain('font-family:Inter, Helvetica, Arial, sans-serif;margin-top:16px;margin-bottom:16px">Body text</p>')
    expect(html).toContain('font-family:Inter, Georgia, serif;margin-top:16px;margin-bottom:16px">Own stack</p>')
    expect(html).toContain('font-family:Verdana;margin-top:16px;margin-bottom:16px">Not declared</p>')
    expect(html).toContain('font-family:inter, Helvetica, Arial, sans-serif')
    const plain = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Plain', subject: 'Hi', design: { style: design.style, body } })
    expect(plain.body.html).not.toContain('<style>')
    expect(plain.body.html).toContain('<h1 style="font-family:Acme Serif">Hi {{NAME}}</h1>')
    expect(plain.body.design.fonts).toBeUndefined()
    expect(made.body.text).toBe(plain.body.text)
    expect(made.body.text).toBe('Hi {{NAME}}\n\nBody text\n\nOwn stack\n\nNot declared\n\nOpen https://example.com')
    expect(made.body.variables).toEqual(['NAME'])
    const read = await call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: made.body.id }))
    expect(read.body.design).toEqual(made.body.design)
    const listed = await call('GET', `${API_PATHS.DASHBOARD_TEMPLATES}?q=Lettered`)
    expect(listed.body.data[0].design.fonts).toEqual(fonts)
    const none = await call('PATCH', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: made.body.id }), { design: { ...design, fonts: [] } })
    expect(none.body.design.fonts).toBeUndefined()
    expect(none.body.html).toBe(plain.body.html)
  })

  test('refuses a font it cannot load safely, a fifth one and the same one twice', async () => {
    const { call } = linked()
    const refused = async (given: unknown) => {
      const answer = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: `Bad ${Math.random()}`, design: { fonts: given, body } })
      expect(answer.status).toBe(422)
      return answer.body.error.message as string
    }
    expect(await refused([{ ...inter, url: 'http://cdn.example.com/fonts/inter.woff2' }])).toBe('design.fonts.0.url: An address that starts with http: is not allowed for a font. Use one that starts with https:')
    expect(await refused([inter, { ...inter, weight: 700, url: 'data:font/woff2;base64,AAAA' }])).toContain('design.fonts.1.url: An address that starts with data: is not allowed for a font.')
    expect(await refused([{ ...inter, url: '{{FONT_URL}}' }])).toBe('design.fonts.0.url: The address of a font cannot be a variable. Give the full https address of the font file.')
    expect(await refused([{ ...inter, url: 'https://cdn.example.com/{{FONT}}.woff2' }])).toBe('design.fonts.0.url: The address of a font cannot be a variable. Give the full https address of the font file.')
    expect(await refused([{ ...inter, url: '/fonts/inter.woff2' }])).toContain('design.fonts.0.url: /fonts/inter.woff2 is not a full web address.')
    expect(await refused([inter, { ...inter, weight: 500 }, { ...inter, weight: 600 }, { ...inter, weight: 700 }, { ...inter, weight: 800 }])).toBe('design.fonts takes at most 4 items.')
    expect(await refused([inter, inter])).toBe('design.fonts.1: Inter is listed twice with the weight 400 and the style normal. List a family once for each weight and style.')
    expect(await refused([inter, { ...inter, family: 'inter', weight: 'normal', style: 'normal', url: 'https://cdn.example.com/other.woff2' }])).toBe('design.fonts.1: inter is listed twice with the weight 400 and the style normal. List a family once for each weight and style.')
    expect(await refused([inter, { ...inter, weight: 'bold' }, { ...inter, weight: 700 }])).toBe('design.fonts.2: Inter is listed twice with the weight 700 and the style normal. List a family once for each weight and style.')
    expect(await refused([{ ...inter, weight: 450 }])).toBe('design.fonts.0.weight: A font weight is a number from 100 to 900 in hundreds, normal or bold, or for a variable font two of those numbers, the lighter first, such as 100 900.')
    expect(await refused([{ ...inter, weight: 'heavy' }])).toBe('design.fonts.0.weight: A font weight is a number from 100 to 900 in hundreds, normal or bold, or for a variable font two of those numbers, the lighter first, such as 100 900.')
    expect(await refused([{ ...inter, style: 'oblique' }])).toBe('design.fonts.0.style has to be one of: normal, italic.')
    expect(await refused([{ ...inter, format: 'svg' }])).toBe('design.fonts.0.format has to be one of: woff2, woff, truetype, opentype.')
    expect(await refused([{ ...inter, family: 'Inter, Arial' }])).toContain('design.fonts.0.family: A font family is one name')
    expect(await refused([{ ...inter, fallback: 'Arial; } body { display: none' }])).toContain('design.fonts.0.fallback: A fallback is font names with commas between them')
    expect(await refused([{ family: 'Inter', url: inter.url, format: 'woff2' }])).toBe('design.fonts.0.fallback is missing. It takes text.')
    expect(await refused([{ ...inter, src: inter.url }])).toBe('design.fonts.0 does not take "src".')
    const four = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Four', design: { fonts: [inter, { ...inter, weight: 700 }, { ...inter, style: 'italic' }, { ...inter, weight: 'bold', style: 'italic' }], body } })
    expect(four.status).toBe(200)
    expect(four.body.html.split('@font-face')).toHaveLength(5)
    expect((await call('GET', `${API_PATHS.DASHBOARD_TEMPLATES}?q=Bad`)).body.total).toBe(0)
  })

  test('keeps the fonts through publish, versions, restore and a copy', async () => {
    const { call } = linked()
    const made = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Lettered', subject: 'Hi', design })
    const id = made.body.id as string
    const first = await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id }))
    expect(first.body).toMatchObject({ status: 'published', version: 1, changed: false })
    expect(first.body.design.fonts).toEqual(fonts)
    const next = { ...design, fonts: [inter] }
    const edited = await call('PATCH', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id }), { design: next })
    expect(edited.body.changed).toBe(true)
    expect(edited.body.design.fonts).toEqual([inter])
    expect(edited.body.html.split('@font-face')).toHaveLength(2)
    expect(edited.body.html).toContain('<h1 style="font-family:Acme Serif">')
    await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id }))
    const one = await call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE_VERSION, { id, version: 1 }))
    expect(one.body.design.fonts).toEqual(fonts)
    expect(one.body.html).toBe(made.body.html)
    const two = await call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE_VERSION, { id, version: 2 }))
    expect(two.body.design.fonts).toEqual([inter])
    const restored = await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_RESTORE, { id, version: 1 }))
    expect(restored.body.design).toEqual(made.body.design)
    expect(restored.body.design.fonts).toEqual(fonts)
    expect(restored.body.html).toBe(made.body.html)
    expect(restored.body.changed).toBe(true)
    const copy = await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_DUPLICATE, { id }))
    expect(copy.body.design.fonts).toEqual(fonts)
    expect(copy.body).toMatchObject({ status: 'draft', html: made.body.html, text: made.body.text })
    const read = await call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: copy.body.id }))
    expect(read.body.design).toEqual(made.body.design)
  })

  test('renders a design with fonts without saving it, and sends what it made', async () => {
    const { call, api } = linked()
    const plain = await call('POST', API_PATHS.DASHBOARD_TEMPLATE_RENDER, { design })
    expect(plain.status).toBe(200)
    expect(plain.body.html).toContain(`<style>${rules}</style></head>`)
    const marked = await call('POST', API_PATHS.DASHBOARD_TEMPLATE_RENDER, { design, marks: true, variables: { NAME: 'Ada' } })
    expect(marked.body.html).toContain(`<style>${rules}</style></head>`)
    expect(marked.body.html).toContain('<h1 data-block="title" style="font-family:&#x27;Acme Serif&#x27;, Georgia, &#x27;Times New Roman&#x27;, serif">Hi <span data-variable="NAME">Ada</span></h1>')
    expect(marked.body.text).toBe(plain.body.text.replace('{{NAME}}', 'Ada'))
    const bad = await call('POST', API_PATHS.DASHBOARD_TEMPLATE_RENDER, { design: { ...design, fonts: [{ ...inter, url: 'http://cdn.example.com/a.woff2' }] } })
    expect(bad.status).toBe(422)
    expect(bad.body.error.message.startsWith('design.fonts.0.url: An address that starts with http:')).toBe(true)
    const made = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Lettered', alias: 'lettered', subject: 'Hi', design })
    await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: made.body.id }))
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, { from: letter.from, to: letter.to, template: { id: 'lettered', variables: { NAME: 'Ada' } } })
    expect(sent.status).toBe(200)
    const mail = api.state.emails[0]!.body
    expect(String(mail.html)).toContain(`<style>${rules}</style></head>`)
    expect(String(mail.html)).toContain('serif">Hi Ada</h1>')
    expect(mail.text).toBe('Hi Ada\n\nBody text\n\nOwn stack\n\nNot declared\n\nOpen https://example.com')
  })

  test('sets and removes the fonts of a template with the page operation', async () => {
    const { call } = linked()
    const made = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Lettered later', subject: 'Hi', design: { style: design.style, body } })
    const edit = (operations: unknown) => call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_EDIT, { id: made.body.id }), { operations })
    expect(made.body.html).not.toContain('@font-face')
    const set = await edit([{ op: 'page', fonts }])
    expect(set.status).toBe(200)
    expect(set.body.design.fonts).toEqual(fonts)
    expect(set.body.design.body).toEqual(made.body.design.body)
    expect(set.body.html).toContain(`<style>${rules}</style></head>`)
    expect(set.body.text).toBe(made.body.text)
    const fewer = await edit([{ op: 'page', fonts: [inter] }, { op: 'update', id: 'title', style: { fontFamily: 'Inter' } }])
    expect(fewer.body.design.fonts).toEqual([inter])
    expect(fewer.body.html).toContain('<h1 style="font-family:Inter, Helvetica, Arial, sans-serif">')
    const http = await edit([{ op: 'page', fonts: [{ ...inter, url: 'http://cdn.example.com/a.woff2' }] }])
    expect(http.status).toBe(422)
    expect(http.body.error.message).toBe('operations.0.fonts.0.url: An address that starts with http: is not allowed for a font. Use one that starts with https:')
    expect((await edit([{ op: 'page', fonts: [inter, inter] }])).body.error.message).toBe('operations.0.fonts.1: Inter is listed twice with the weight 400 and the style normal. List a family once for each weight and style.')
    expect((await edit([{ op: 'page', fonts: [inter, { ...inter, weight: 200 }, { ...inter, weight: 300 }, { ...inter, weight: 500 }, { ...inter, weight: 600 }] }])).body.error.message).toBe('operations.0.fonts takes at most 4 items.')
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: made.body.id }))).body.design.fonts).toEqual([inter])
    const cleared = await edit([{ op: 'page', fonts: null }])
    expect(cleared.status).toBe(200)
    expect(cleared.body.design.fonts).toBeUndefined()
    expect(cleared.body.html).not.toContain('<style>')
    expect(cleared.body.html).toContain('<h1 style="font-family:Inter">')
  })
})

describe.each(Object.keys(STORES))('a broadcast built from blocks on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  type Call = ReturnType<typeof linked>['call']
  type Api = ReturnType<typeof linked>['api']
  const design = {
    style: { maxWidth: '600px' },
    body: [
      { kind: 'Heading', text: 'Hi {{first_name}}' },
      { kind: 'Text', text: 'You are on {{plan}}.' },
      { kind: 'Button', id: 'cta', href: '{{site}}', text: 'Open your page' },
    ],
  }
  const footer = (link: string): string => `<p style="font-size:12px;color:#6b7280"><a href="${link}">Unsubscribe</a></p>`
  const readers = async (call: Call, people: Record<string, unknown>[]) => {
    const audience = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Readers of blocks' })).body
    for (const person of people) {
      expect((await call('POST', API_PATHS.DASHBOARD_CONTACTS, { ...person, audienceIds: [audience.id] })).status).toBe(200)
    }
    return audience
  }
  const drafted = (call: Call, audienceId: string, extra: Record<string, unknown>) =>
    call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'Built', audienceId, subject: 'News for {{first_name}}', from: 'Acme <news@mail.example.com>', ...extra })
  const one = (id: string) => fillPath(API_PATHS.DASHBOARD_BROADCAST, { id })
  const send = (id: string) => fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id })
  const mailTo = (api: Api, address: string) => api.state.emails.map((mail) => mail.body).find((mail) => (mail.to as string[])[0] === address)!

  test('makes the HTML and the text of a broadcast from its blocks, and keeps html and design apart', async () => {
    const { call } = linked()
    const audience = await readers(call, [{ email: 'ada@example.com' }])
    const made = await drafted(call, audience.id, { design })
    expect(made.status).toBe(200)
    expect(made.body).toMatchObject({ object: 'broadcast', status: 'draft', recipients: 1 })
    expect(made.body.design.body.map((block: any) => block.id)).toEqual(['b0', 'b1', 'cta'])
    expect(made.body.design.style).toEqual({ maxWidth: '600px' })
    const html = made.body.html as string
    expect(html.startsWith('<!DOCTYPE html')).toBe(true)
    expect(html).toContain('<h1>Hi {{first_name}}</h1>')
    expect(html).toContain('<a href="{{site}}"')
    expect(html).not.toContain('data-block')
    expect(made.body.text).toBe('Hi {{first_name}}\n\nYou are on {{plan}}.\n\nOpen your page {{site}}')
    const path = one(made.body.id)
    const read = await call('GET', path)
    expect(read.body.design).toEqual(made.body.design)
    expect(read.body.html).toBe(html)
    const listed = await call('GET', `${API_PATHS.DASHBOARD_BROADCASTS}?audienceId=${audience.id}`)
    expect(listed.body.data.map((each: any) => each.design)).toEqual([made.body.design])

    const plain = await drafted(call, audience.id, { html: '<p>Hi</p>' })
    expect(plain.body).toMatchObject({ design: null, html: '<p>Hi</p>', text: null })
    const none = await drafted(call, audience.id, { html: '<p>Hi</p>', text: 'Hi', design: null })
    expect(none.body).toMatchObject({ design: null, html: '<p>Hi</p>', text: 'Hi' })
    const both = await drafted(call, audience.id, { html: '<p>Hi</p>', design })
    expect(both.status).toBe(422)
    expect(both.body.error.message).toBe('html: Leave html out when you send design. The HTML of a broadcast built from blocks is made from its design.')
    const worded = await drafted(call, audience.id, { text: 'Hi', design })
    expect(worded.status).toBe(422)
    expect(worded.body.error.message).toBe('text: Leave text out when you send design. The plain text of a broadcast built from blocks is made from its design.')
    const wrong = await drafted(call, audience.id, { design: { body: [{ kind: 'Button', text: 'x' }] } })
    expect(wrong.status).toBe(422)
    expect(wrong.body.error.message).toBe('design.body.0.href: A Button block needs href.')

    const written = await call('PATCH', path, { html: '<p>By hand</p>' })
    expect(written.status).toBe(422)
    expect(written.body.error.code).toBe('broadcast_designed')
    expect(written.body.error.message).toContain('design: null')
    expect((await call('PATCH', path, { text: 'By hand' })).body.error.code).toBe('broadcast_designed')
    expect((await call('PATCH', path, { html: null })).body.error.code).toBe('broadcast_designed')
    expect((await call('PATCH', path, { html: '<p>x</p>', design })).body.error.message.startsWith('html: Leave html out')).toBe(true)
    expect((await call('PATCH', path, { text: null, design })).body.error.message.startsWith('text: Leave text out')).toBe(true)
    expect((await call('GET', path)).body.html).toBe(html)

    const renamed = await call('PATCH', path, { name: 'Built again', subject: 'Hello {{first_name}}', replyTo: 'editor@mail.example.com' })
    expect(renamed.status).toBe(200)
    expect(renamed.body).toMatchObject({ name: 'Built again', subject: 'Hello {{first_name}}', replyTo: 'editor@mail.example.com', html })
    expect(renamed.body.design).toEqual(made.body.design)

    const next = { body: [{ kind: 'Text', id: 'only', text: 'Just this for {{first_name}}' }] }
    const changed = await call('PATCH', path, { design: next })
    expect(changed.status).toBe(200)
    expect(changed.body.design).toEqual(next)
    expect(changed.body.html).toContain('Just this for {{first_name}}</p>')
    expect(changed.body.html).not.toContain('Open your page')
    expect(changed.body.text).toBe('Just this for {{first_name}}')

    const turned = await call('PATCH', path, { design: null })
    expect(turned.status).toBe(200)
    expect(turned.body).toMatchObject({ design: null, html: changed.body.html, text: 'Just this for {{first_name}}' })
    const free = await call('PATCH', path, { html: '<p>By hand {{first_name}}</p>', text: null })
    expect(free.body).toMatchObject({ html: '<p>By hand {{first_name}}</p>', text: null, design: null })
    const swapped = await call('PATCH', path, { design: null, html: '<p>Both at once</p>', text: 'Both at once' })
    expect(swapped.body).toMatchObject({ html: '<p>Both at once</p>', text: 'Both at once', design: null })
    const back = await call('PATCH', path, { design: next })
    expect(back.body.design).toEqual(next)
    expect(back.body.text).toBe('Just this for {{first_name}}')
  })

  test('takes a new design while a broadcast is scheduled, and none once it is sending or sent', async () => {
    const { call, api, store, ports, clock } = linked()
    const audience = await readers(call, Array.from({ length: 130 }, (_, index) => ({ email: `reader${index}@example.com` })))
    const made = await drafted(call, audience.id, { design })
    const path = one(made.body.id)
    const later = new Date(clock.now + 3_600_000).toISOString()
    const held = await call('POST', send(made.body.id), { scheduledAt: later })
    expect(held.body.status).toBe('scheduled')
    const next = { body: [{ kind: 'Text', id: 'only', text: 'Changed while it waits' }] }
    const waiting = await call('PATCH', path, { design: next })
    expect(waiting.status).toBe(200)
    expect(waiting.body).toMatchObject({ status: 'scheduled', text: 'Changed while it waits' })
    expect(waiting.body.design).toEqual(next)

    clock.now += 3_600_001
    slowly(ports, clock)
    expect(await advanceDueBroadcasts(store, ports)).toBe(1)
    expect((await call('GET', path)).body).toMatchObject({ status: 'sending', recipients: BROADCAST_ROUND })
    expect(String(api.state.emails[0]!.body.text).startsWith('Changed while it waits')).toBe(true)
    const going = await call('PATCH', path, { design })
    expect({ status: going.status, code: going.body.error.code }).toEqual({ status: 409, code: 'broadcast_sent' })
    expect((await call('PATCH', path, { design: null })).body.error.code).toBe('broadcast_sent')

    expect(await advanceDueBroadcasts(store, ports)).toBe(1)
    expect((await call('GET', path)).body).toMatchObject({ status: 'sent', recipients: 130, failed: 0 })
    const gone = await call('PATCH', path, { design })
    expect({ status: gone.status, code: gone.body.error.code }).toEqual({ status: 409, code: 'broadcast_sent' })
    expect((await call('PATCH', path, { design: null })).body.error.code).toBe('broadcast_sent')
    const kept = await call('GET', path)
    expect(kept.body.design).toEqual(next)
    expect(kept.body.html).toBe(waiting.body.html)
  })

  test('copies the design of a broadcast, and sends a test of what the design made', async () => {
    const { call, api } = linked()
    const audience = await readers(call, [{ email: 'ada@example.com', firstName: 'Ada' }])
    const made = await drafted(call, audience.id, { design })
    const copy = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_DUPLICATE, { id: made.body.id }))
    expect(copy.status).toBe(200)
    expect(copy.body).toMatchObject({ name: 'Built (copy)', status: 'draft', html: made.body.html, text: made.body.text })
    expect(copy.body.design).toEqual(made.body.design)
    expect(copy.body.id).not.toBe(made.body.id)
    const edited = await call('PATCH', one(copy.body.id), { design: { body: [{ kind: 'Text', text: 'Only in the copy' }] } })
    expect(edited.body.text).toBe('Only in the copy')
    expect((await call('GET', one(made.body.id))).body.design).toEqual(made.body.design)
    const hand = await drafted(call, audience.id, { name: 'By hand', html: '<p>Hi</p>' })
    const plain = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_DUPLICATE, { id: hand.body.id }))
    expect(plain.body).toMatchObject({ name: 'By hand (copy)', design: null, html: '<p>Hi</p>', text: null })

    const test = fillPath(API_PATHS.DASHBOARD_BROADCAST_TEST, { id: made.body.id })
    const stranger = await call('POST', test, { to: 'me@example.com' })
    expect(stranger.status).toBe(200)
    expect(stranger.body).toMatchObject({ subject: '[Test] News for', to: ['me@example.com'] })
    const first = api.state.emails[0]!.body
    expect(String(first.html)).toContain('<h1>Hi </h1>')
    expect(String(first.html).endsWith('</table></body></html>')).toBe(true)
    expect(first.text).toBe('Hi \n\nYou are on {{plan}}.\n\nOpen your page {{site}}')
    const known = await call('POST', test, { to: 'ada@example.com' })
    expect(known.body.subject).toBe('[Test] News for Ada')
    const second = api.state.emails[1]!.body
    const link = /<a href="(https:\/\/api\.opensend\.test\/v1\/unsubscribe\/[^"]+)">Unsubscribe<\/a>/.exec(String(second.html))?.[1]
    expect(link).toBeDefined()
    expect(String(second.html)).toContain('<h1>Hi Ada</h1>')
    expect(String(second.html).endsWith(`</table>${footer(link!)}</body></html>`)).toBe(true)
    expect(String(second.text).endsWith(`Unsubscribe: ${link}`)).toBe(true)
    const after = await call('GET', one(made.body.id))
    expect(after.body).toMatchObject({ status: 'draft', delivered: 0, html: made.body.html })
    expect(after.body.design).toEqual(made.body.design)
  })

  test('fills a designed broadcast for each contact, and adds the unsubscribe footer only when the design has no link of its own', async () => {
    const { call, api } = linked()
    await call('POST', API_PATHS.DASHBOARD_CONTACT_PROPERTIES, { key: 'plan', fallback: 'free' })
    const audience = await readers(call, [
      { email: 'ada@example.com', firstName: 'Ada <3', properties: { plan: 'pro', site: 'https://example.com/ada?a=1&b=2' } },
      { email: 'grace@example.com', firstName: 'Grace', properties: { site: 'javascript:alert(1)' } },
    ])
    const made = await drafted(call, audience.id, { design })
    const sent = await call('POST', send(made.body.id))
    expect(sent.body).toMatchObject({ status: 'sent', recipients: 2, failed: 0 })
    const ada = mailTo(api, 'ada@example.com')
    const grace = mailTo(api, 'grace@example.com')
    expect(ada.subject).toBe('News for Ada <3')
    const link = (ada.headers as Record<string, string>)['List-Unsubscribe']!.slice(1, -1)
    expect(link.startsWith('https://api.opensend.test/v1/unsubscribe/')).toBe(true)
    const html = String(ada.html)
    expect(html).toContain('<h1>Hi Ada &lt;3</h1>')
    expect(html).toContain('You are on pro.</p>')
    expect(html).toContain('<a href="https://example.com/ada?a=1&amp;b=2"')
    expect(html).not.toContain('{{')
    expect(html.endsWith(`</table>${footer(link)}</body></html>`)).toBe(true)
    expect(html.split('/v1/unsubscribe/')).toHaveLength(2)
    expect(ada.text).toBe(`Hi Ada <3\n\nYou are on pro.\n\nOpen your page https://example.com/ada?a=1&b=2\n\nUnsubscribe: ${link}`)
    expect(String(grace.html)).toContain('<h1>Hi Grace</h1>')
    expect(String(grace.html)).toContain('You are on free.</p>')
    expect(String(grace.html)).toContain('<a href="#"')
    expect(String(grace.html)).not.toContain('javascript:')
    expect(String(grace.html)).not.toContain(link)
    expect(String(grace.html).split('/v1/unsubscribe/')).toHaveLength(2)

    api.state.emails.length = 0
    const own = { ...design, body: [...design.body, { kind: 'Section', children: [{ kind: 'Link', href: '{{unsubscribe_url}}', text: 'Stop these emails' }] }] }
    const second = await drafted(call, audience.id, { name: 'With its own link', design: own })
    expect(second.body.html).toContain('<a href="{{unsubscribe_url}}"')
    expect((await call('POST', send(second.body.id))).body).toMatchObject({ status: 'sent', recipients: 2 })
    const again = mailTo(api, 'ada@example.com')
    const kept = String(again.html)
    expect(kept).toContain(`<a href="${link}"`)
    expect(kept.split('/v1/unsubscribe/')).toHaveLength(2)
    expect(kept).not.toContain('>Unsubscribe</a>')
    expect(kept.endsWith('</table></body></html>')).toBe(true)
    expect(again.text).toBe(`Hi Ada <3\n\nYou are on pro.\n\nOpen your page https://example.com/ada?a=1&b=2\n\nStop these emails ${link}`)
    expect(again.headers).toEqual({ 'List-Unsubscribe': `<${link}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' })
  })

  test('does not send a design that has no blocks', async () => {
    const { call, api } = linked()
    const audience = await readers(call, [{ email: 'ada@example.com' }])
    const empty = await drafted(call, audience.id, { design: { body: [] } })
    expect(empty.status).toBe(200)
    expect(empty.body.design).toEqual({ body: [] })
    expect(empty.body.text).toBe('')
    const refused = await call('POST', send(empty.body.id))
    expect({ status: refused.status, code: refused.body.error.code }).toEqual({ status: 422, code: 'email_no_body' })
    const later = new Date(Date.now() + 3_600_000).toISOString()
    expect((await call('POST', send(empty.body.id), { scheduledAt: later })).body.error.code).toBe('email_no_body')
    expect(api.state.emails).toHaveLength(0)
    await call('PATCH', one(empty.body.id), { design })
    expect((await call('POST', send(empty.body.id))).body).toMatchObject({ status: 'sent', recipients: 1 })
  })

  test('reads a broadcast that was stored before designs as one written as HTML', async () => {
    const { call, api, store } = linked()
    const audience = await readers(call, [{ email: 'ada@example.com', firstName: 'Ada' }])
    const made = await drafted(call, audience.id, { html: '<p>Hi {{first_name}}</p>' })
    const older = async (id: string) => {
      const { design: _design, ...row } = (await store.get('broadcasts', WORKSPACE, id))!
      await store.put('broadcasts', row as any)
      expect(Object.keys((await store.get('broadcasts', WORKSPACE, id))!)).not.toContain('design')
    }
    await older(made.body.id)
    const read = await call('GET', one(made.body.id))
    expect(read.status).toBe(200)
    expect(read.body).toMatchObject({ design: null, html: '<p>Hi {{first_name}}</p>', text: null })
    const listed = await call('GET', `${API_PATHS.DASHBOARD_BROADCASTS}?audienceId=${audience.id}`)
    expect(listed.body.data.map((each: any) => each.design)).toEqual([null])
    const copy = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_DUPLICATE, { id: made.body.id }))
    expect(copy.body).toMatchObject({ design: null, html: '<p>Hi {{first_name}}</p>' })
    const renamed = await call('PATCH', one(made.body.id), { name: 'Older', html: '<p>Hello {{first_name}}</p>' })
    expect(renamed.body).toMatchObject({ name: 'Older', design: null, html: '<p>Hello {{first_name}}</p>' })
    await older(made.body.id)
    const built = await call('PATCH', one(made.body.id), { design })
    expect(built.status).toBe(200)
    expect(built.body.design.body.map((block: any) => block.id)).toEqual(['b0', 'b1', 'cta'])
    await older(copy.body.id)
    expect((await call('POST', send(copy.body.id))).body).toMatchObject({ status: 'sent', recipients: 1 })
    expect(String(api.state.emails[0]!.body.html).startsWith('<p>Hi Ada</p>')).toBe(true)
  })
})
