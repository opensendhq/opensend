import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { dashboardCloudflareEmail } from '#api/lib/dashboard/cloudflare-email'
import { cloudflareEmailPortsOf } from '#api/lib/dashboard/cloudflare-email-ports'
import { memoryFiles } from '#api/lib/dashboard/files'
import { noteDashboardHost } from '#api/lib/dashboard/host'
import { dashboardHash, dashboardPorts, vaultOf } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { fakeCloudflareEmail } from '#api/testing/fake-cloudflare-email'
import { fakeInboundFiles } from '#api/testing/fake-inbound-files'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardEnv, DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardMailRead } from '#api/types/interfaces/dashboard-host'
import type { FakeCloudflareTold } from '#api/types/interfaces/fake-cloudflare-email'

export const ORIGIN = 'http://localhost'
export const API = 'https://api.opensend.test'
export const TOKEN = 'cf_token_that_is_forty_characters_long_x'
export const WORKSPACE = 'ws_demo'
export const ZONE = 'acme.test'
export const APEX = ZONE
export const SUB = `send.${ZONE}`
export const MINUTE = 60_000
export const HOUR = 60 * MINUTE
export const SECRET = 'a secret that is long enough to seal with'
export const ENV: DashboardEnv = {
  DASHBOARD_DEMO: 'on',
  COOKIE_DOMAIN: 'localhost',
  SELF_HOSTED: 'on',
  CLOUDFLARE_EMAIL_TOKEN: TOKEN,
  CLOUDFLARE_EMAIL_API_URL: 'https://cloudflare.test',
  API_URL: API,
  AUTH_SECRET: SECRET,
}

export const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(Date.now())),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(Date.now())),
}

export interface Mail {
  from?: string
  fromName?: string | null
  envelopeFrom?: string
  to?: string
  subject?: string
  text?: string | null
  html?: string | null
  messageId?: string | null
  date?: string | null
  headers?: [string, string][]
  files?: { filename: string; contentType: string; content: string; contentId?: string; inline?: boolean }[]
}

const readsMail = (bytes: Uint8Array): Promise<DashboardMailRead | null> => {
  const text = new TextDecoder().decode(bytes)
  if (!text.startsWith('{')) return Promise.resolve(null)
  const { files, ...mail } = JSON.parse(text)
  return Promise.resolve({
    ...mail,
    files: files.map((file: any) => ({ ...file, content: new TextEncoder().encode(file.content) })),
  })
}

export const cloudflareWorld = (
  kind: string,
  {
    env = ENV,
    store = STORES[kind]!(),
    api: shared,
    override = {},
    wait: waited,
    clock = { now: Date.now() },
  }: {
    env?: DashboardEnv
    store?: DashboardStore
    api?: ReturnType<typeof fakeCloudflareEmail>
    override?: Partial<DashboardPorts>
    wait?: (ms: number) => Promise<void>
    clock?: { now: number }
  } = {},
) => {
  const api = shared ?? fakeCloudflareEmail(TOKEN, () => clock.now)
  const files = memoryFiles()
  const links = fakeInboundFiles()
  const outbox: { url: string; body: any; headers: Record<string, string> }[] = []
  const waits: number[] = []
  const found: Record<string, string[]> = {}
  const dns = { silent: false }
  const cloudflare = dashboardCloudflareEmail(
    env,
    store,
    {
      now: () => clock.now,
      hash: dashboardHash,
      lookup: async (name, type) => {
        if (dns.silent) throw new Error('nobody answers')
        return found[`${type} ${name}`] ?? []
      },
      wait: async (ms) => {
        waits.push(ms)
        await waited?.(ms)
      },
    },
    { fetcher: api.fetcher },
  )
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    now: () => clock.now,
    post: async (url, body, headers) => {
      outbox.push({ url, body: JSON.parse(body), headers })
      return { status: 200 }
    },
    files,
    downloadFile: links.downloadFile,
    vault: vaultOf(SECRET),
    ...(cloudflare ? cloudflareEmailPortsOf(cloudflare, env, store, links.downloadFile) : {}),
    apiUrl: API,
    sign: (value) => signedWith(SECRET, value),
    ...override,
  }
  noteDashboardHost(store, {
    setupCode: null,
    engine: false,
    running: 'cloudflare',
    platformUrl: null,
    readsMail,
  })
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => null,
    platform: () => null,
    cloudflare: () => cloudflare,
  })
  const reach = { down: false, status: 0 }
  api.reachedBy(async (request) => {
    if (reach.down) throw new TypeError('fetch failed')
    if (reach.status) return new Response('gateway', { status: reach.status })
    const at = request.url.replace(API, ORIGIN)
    return app.fetch(new Request(at, request), env)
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
  const domainAdded = async (name: string = SUB) => {
    if (api.state.zones.length === 0) api.zone(ZONE)
    const made = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name })
    return made.body
  }
  const verified = async (id: string) =>
    (await call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id }))).body
  const published = (id: string, body: unknown = {}) =>
    call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_PUBLISH, { id }), body)
  const receives = async (name: string = SUB) => {
    const made = await domainAdded(name)
    await published(made.id)
    return made
  }
  let arrived = 0
  const arrive = (mail: Mail = {}) => {
    arrived += 1
    clock.now += 1_000
    const {
      from = 'grace@example.net',
      fromName = 'Grace Hopper',
      envelopeFrom = from,
      to = `support@${SUB}`,
      subject = 'A question',
      text = 'Hello',
      html = null,
      messageId = `<g${arrived}@example.net>`,
      date = 'Wed, 30 Dec 2026 10:00:00 +0000',
      headers = [],
      files: carried = [],
    } = mail
    const fields = [
      ...headers,
      ['from', `${fromName ?? ''} <${from}>`],
      ['to', to],
      ['subject', subject],
      ...(messageId ? [['message-id', messageId]] : []),
      ...(date ? [['date', date]] : []),
    ].map(([name, value]) => ({ name, value }))
    const raw = JSON.stringify({
      fields,
      from: [{ email: from, name: fromName }],
      subject,
      text,
      html,
      files: carried.map(({ contentId = null, inline = false, ...file }: any) => ({
        ...file,
        contentId,
        inline,
      })),
    })
    return api.arrive({ from: envelopeFrom, to, raw })
  }
  const told = async (kindOf: string, about: Omit<FakeCloudflareTold, 'sender'> & { sender?: string }) => {
    api.tell(kindOf, { sender: `hello@${SUB}`, ...about } as FakeCloudflareTold)
    return api.pump()
  }
  return {
    store,
    clock,
    api,
    files,
    links,
    outbox,
    waits,
    found,
    dns,
    cloudflare,
    ports,
    app,
    reach,
    call,
    domainAdded,
    verified,
    published,
    receives,
    arrive,
    told,
  }
}

export const addressesOf = (given: unknown): string[] =>
  (given as { address: string }[]).map(({ address }) => address)

export const letter = {
  from: `Acme <hello@${SUB}>`,
  to: 'ada@example.com',
  subject: 'Hi',
  text: 'Hello',
}
