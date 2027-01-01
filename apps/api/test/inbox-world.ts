import { expect } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { memoryFiles } from '#api/lib/dashboard/files'
import { advanceInboxes, askInboxAgents, emptyTrash } from '#api/lib/dashboard/inbox-schedule'
import { dashboardPlatform } from '#api/lib/dashboard/platform'
import { dashboardPorts, platformPortsOf, vaultOf } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { fakeInboundFiles } from '#api/testing/fake-inbound-files'
import { fakePlatform } from '#api/testing/fake-platform'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardEnv, DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import type {
  DashboardInboxEmailRow,
  DashboardInboxRow,
  DashboardInboxThreadRow,
} from '#api/types/interfaces/dashboard-inboxes'

export const ORIGIN = 'http://localhost'
export const API = 'https://api.opensend.test'
export const OWNER = 'nm_live_owner'
export const WORKSPACE = 'ws_demo'
export const DOMAIN = 'in.acme.test'
export const SUPPORT = `support@${DOMAIN}`
export const HOUR = 3_600_000
const DAY = 24 * HOUR
const SECRET = 'a secret that is long enough to seal with'
const RAW_AT = 'https://files.platform.test/raw/'
export const ENV: DashboardEnv = {
  DASHBOARD_DEMO: 'on',
  COOKIE_DOMAIN: 'localhost',
  NEXTMAIL_API_KEY: OWNER,
  NEXTMAIL_API_URL: 'https://platform.test',
  API_URL: API,
  AUTH_SECRET: SECRET,
}

export const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(Date.now())),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(Date.now())),
}

export interface Letter {
  from?: string
  fromName?: string | null
  to?: string
  subject?: string
  text?: string | null
  html?: string | null
  spam?: boolean
  messageId?: string
  headers?: string[] | null
  lost?: boolean
  attachments?: unknown[]
  verdicts?: Record<string, string | null> | null
  envelopeFrom?: string | null
}

const PASSED = { spf: 'pass', dkim: 'pass', dmarc: 'pass', spam: 'pass', virus: 'pass', arc: null }

export const inboxWorld = (kind: string, override: Partial<DashboardPorts> = {}) => {
  const store = STORES[kind]!()
  const clock = { now: (Math.floor(Date.now() / DAY) + 0.5) * DAY }
  const api = fakePlatform(OWNER, () => clock.now)
  const posts: { url: string; body: any; headers: Record<string, string> }[] = []
  const files = memoryFiles()
  const platformFiles = fakeInboundFiles()
  const base: DashboardPorts = {
    ...dashboardPorts(),
    now: () => clock.now,
    post: async (url, body, headers) => {
      posts.push({ url, body: JSON.parse(body), headers })
      return { status: 200 }
    },
    files,
    downloadFile: platformFiles.downloadFile,
    vault: vaultOf(SECRET),
    ...override,
  }
  const platform = dashboardPlatform(ENV, store, base, { fetcher: api.fetcher, maxRetries: 0 })
  const ports: DashboardPorts = {
    ...base,
    ...platformPortsOf(platform, ENV, store),
    apiUrl: API,
    sign: (value) => signedWith(SECRET, value),
    ...override,
  }
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => null,
    platform: () => platform,
  })
  const send = (method: string, path: string, body?: unknown, token?: string, more = {}) =>
    app.fetch(
      new Request(`${ORIGIN}${path}`, {
        method,
        headers: {
          ...(body === undefined ? {} : { 'content-type': 'application/json' }),
          ...(token ? { authorization: `Bearer ${token}` } : {}),
          ...more,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      ENV,
    )
  const call = async (method: string, path: string, body?: unknown, token?: string, more = {}) => {
    const answer = await send(method, path, body, token, more)
    return { status: answer.status, body: (await answer.json()) as any, headers: answer.headers }
  }
  const linked = async (name = DOMAIN) => {
    const made = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name })
    expect(made.status).toBe(200)
    const held = api.state.domains.find((domain) => domain.domain === name)
    if (held) held.canSend = true
    const checked = await call(
      'POST',
      fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: made.body.id }),
    )
    expect(checked.status).toBe(200)
    return made.body.id as string
  }
  const inbox = async (over: Partial<DashboardInboxRow> = {}): Promise<DashboardInboxRow> => {
    const address = over.address ?? SUPPORT
    const row: DashboardInboxRow = {
      id: `inb_${address.replace(/[^a-z0-9]/g, '')}`,
      workspaceId: WORKSPACE,
      createdAt: clock.now,
      updatedAt: clock.now,
      address,
      domain: address.slice(address.indexOf('@') + 1),
      name: address,
      fromName: null,
      agent: { instructions: null, tone: null, actions: [] },
      labels: [],
      receivingAddress: null,
      forwardedAt: null,
      blocked: [],
      editedAt: clock.now,
      lastReceivedAt: null,
      ...over,
    }
    return store.put('inboxes', row)
  }
  let count = 0
  const later: { context: Parameters<typeof app.fetch>[2] } = { context: undefined }
  const event = async (type: string, data: unknown, id = `evt_${(count += 1)}`) => {
    const text = JSON.stringify({ id, type, createdAt: new Date(clock.now).toISOString(), data })
    const headers = await api.signed(api.state.hooks[0]?.secret ?? 'none', text, Date.now())
    const answer = await app.fetch(
      new Request(
        `${ORIGIN}${fillPath(API_PATHS.DASHBOARD_PLATFORM_EVENTS, { workspaceId: WORKSPACE })}`,
        { method: 'POST', headers, body: text },
      ),
      ENV,
      later.context,
    )
    return (await answer.json()) as any
  }
  const arrive = async (letter: Letter = {}, id?: string) => {
    count += 1
    const name = `m${count}`
    const messageId = letter.messageId ?? `<${name}@sender.test>`
    const from = letter.from ?? 'grace@sender.test'
    const raw = letter.headers
      ? { url: `${RAW_AT}${name}`, size: 100, expiresAt: new Date(clock.now + HOUR).toISOString() }
      : null
    const found = () =>
      platformFiles.hold(
        raw?.url ?? '',
        new TextEncoder().encode(
          [...(letter.headers ?? []), '', 'References: <not@a.header>', 'the body'].join('\r\n'),
        ),
      )
    if (raw && letter.lost) platformFiles.refuse(raw.url, 503)
    else if (raw) found()
    const outcome = await event(
      'email.routed',
      {
        routedMessageId: `rm_${name}`,
        messageId,
        from,
        fromName: letter.fromName === undefined ? 'Grace' : letter.fromName,
        envelopeFrom: letter.envelopeFrom === undefined ? from : letter.envelopeFrom,
        subject: letter.subject ?? 'Where is my order?',
        to: letter.to ?? SUPPORT,
        recipient: letter.to ?? SUPPORT,
        size: 2048,
        spam: letter.spam ?? false,
        ...(letter.verdicts === null ? {} : { verdicts: { ...PASSED, ...letter.verdicts } }),
        content: {
          text: letter.text === undefined ? 'It has not come yet.' : letter.text,
          html: letter.html ?? null,
          truncated: false,
          attachments: letter.attachments ?? [],
        },
        ...(raw ? { raw } : {}),
      },
      id,
    )
    return { outcome, messageId, raw: raw?.url ?? '', found }
  }
  const threads = async (): Promise<DashboardInboxThreadRow[]> =>
    store.rows('inbox_threads', { workspaceId: WORKSPACE, limit: 1_000, offset: 0 })
  const emailsOf = async (threadId: string): Promise<DashboardInboxEmailRow[]> =>
    store.rows('inbox_emails', {
      workspaceId: WORKSPACE,
      filters: { threadId },
      limit: 1_000,
      offset: 0,
      oldestFirst: true,
    })
  const hooked = async (events: string[]) => {
    const made = await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, {
      url: 'https://hooks.acme.test/in',
      events,
    })
    expect(made.status).toBe(200)
  }
  const told = (type?: string) =>
    posts.map((post) => post.body).filter((body) => !type || body.type === type)
  const pass = (ms: number) => {
    clock.now += ms
  }
  const minutes = async (count = 1) => {
    for (let at = 0; at < count; at += 1) {
      pass(60_000)
      await advanceInboxes(store, ports)
      await emptyTrash(store, ports)
      await askInboxAgents(store, ports)
    }
  }
  return {
    store,
    api,
    app,
    ports,
    clock,
    posts,
    files,
    platformFiles,
    send,
    call,
    linked,
    inbox,
    later,
    event,
    arrive,
    threads,
    emailsOf,
    hooked,
    told,
    pass,
    minutes,
  }
}
