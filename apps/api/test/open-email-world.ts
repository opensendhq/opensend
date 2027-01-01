import type { DashboardEnv, DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import { dashboardHash, dashboardPorts, vaultOf } from '#api/lib/dashboard/ports'
import { openEmailPortsOf } from '#api/lib/dashboard/open-email-ports'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { OPEN_EMAIL_SENDER_LOCAL } from '#api/constants/open-email'
import { fakeInboundFiles } from '#api/testing/fake-inbound-files'
import { dashboardOpenEmail } from '#api/lib/dashboard/open-email'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { fakeOpenEmail } from '#api/testing/fake-open-email'
import { memoryFiles } from '#api/lib/dashboard/files'
import { API_PATHS } from '#api/constants/api-paths'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import { fillPath } from '#api/constants/paths'

export const ORIGIN = 'http://localhost'
export const API = 'https://api.opensend.test'
export const KEY = 'oek_account_key'
export const WORKSPACE = 'ws_demo'
export const SECRET = 'a secret that is long enough to seal with'
export const DOMAIN = 'send.acme.test'
export const SENDER = `${OPEN_EMAIL_SENDER_LOCAL}@${DOMAIN}`
export const HOOK_SECRET = `oehook_${'s'.repeat(32)}`
export const ENV: DashboardEnv = {
  DASHBOARD_DEMO: 'on',
  COOKIE_DOMAIN: 'localhost',
  SELF_HOSTED: 'on',
  OPENEMAIL_API_KEY: KEY,
  OPENEMAIL_API_URL: 'https://openemail.test',
  API_URL: API,
  AUTH_SECRET: SECRET,
}
export const EVENTS = fillPath(API_PATHS.DASHBOARD_HOOK_OPEN_EMAIL_WORKSPACE, {
  workspaceId: WORKSPACE,
})
export const INBOUND = fillPath(API_PATHS.DASHBOARD_HOOK_OPEN_EMAIL_MAIL, {
  workspaceId: WORKSPACE,
})

export const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(Date.now())),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(Date.now())),
}

export const openEmailWorld = (kind: string, env: DashboardEnv = ENV) => {
  const store = STORES[kind]!()
  const clock = { now: Date.now() }
  const api = fakeOpenEmail(KEY, () => clock.now)
  const files = memoryFiles()
  const links = fakeInboundFiles()
  const outbox = { posts: [] as { url: string; body: string; headers: Record<string, string> }[] }
  const waits: number[] = []
  const dns: { mx: Record<string, string[]>; down: boolean } = { mx: {}, down: false }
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
    {
      now: () => clock.now,
      secret: (prefix) => `${prefix}${'s'.repeat(32)}`,
      hash: dashboardHash,
      lookup: async (name) => {
        if (dns.down) throw new Error('no resolver answered')
        return dns.mx[name] ?? []
      },
      wait: async (ms) => {
        waits.push(ms)
      },
    },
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
  const call = async (
    method: string,
    path: string,
    body?: unknown,
    headers: Record<string, string> = {},
  ) => {
    const answer = await app.fetch(
      new Request(`${ORIGIN}${path}`, {
        method,
        headers: {
          ...(body === undefined ? {} : { 'content-type': 'application/json' }),
          ...headers,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      env,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  const hook = async (path: string, payload: unknown, secret: string = HOOK_SECRET) => {
    const text = JSON.stringify(payload)
    const answer = await app.fetch(
      new Request(`${ORIGIN}${path}`, {
        method: 'POST',
        headers: await api.signed(secret, text),
        body: text,
      }),
      env,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  let batches = 0
  const events = (
    list: { type: string; data: Record<string, unknown>; ts?: number }[],
    id?: string,
  ) => {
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
  return {
    store,
    api,
    app,
    call,
    hook,
    events,
    domainAdded,
    openEmail,
    ports,
    clock,
    outbox,
    files,
    links,
    waits,
    dns,
  }
}

export const letter = {
  from: `Acme <hello@${DOMAIN}>`,
  to: 'ada@example.com',
  subject: 'Hi',
  text: 'Hello',
}
