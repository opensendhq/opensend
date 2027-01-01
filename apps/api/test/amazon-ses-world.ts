import { AMAZON_SES_LISTED_PATIENCE_MS } from '#api/constants/amazon-ses'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { dashboardAmazonSes } from '#api/lib/dashboard/amazon-ses'
import { amazonSesPortsOf } from '#api/lib/dashboard/amazon-ses-ports'
import { amazonSesQueueTurn } from '#api/lib/dashboard/amazon-ses-queue'
import { DashboardDnsFailure } from '#api/lib/dashboard/dns'
import { memoryFiles } from '#api/lib/dashboard/files'
import { noteDashboardHost } from '#api/lib/dashboard/host'
import { dashboardHash, dashboardPorts, vaultOf } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { fakeAmazonSes } from '#api/testing/fake-amazon-ses'
import { fakeInboundFiles } from '#api/testing/fake-inbound-files'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { AwsKey } from '#api/types/interfaces/aws'
import type { DashboardEnv, DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardMailRead } from '#api/types/interfaces/dashboard-host'

export const ORIGIN = 'http://localhost'
export const API = 'https://api.opensend.test'
export const REGION = 'eu-west-1'
export const ACCOUNT = '123456789012'
export const KEY: AwsKey = {
  region: REGION,
  accessKeyId: 'AKIAIOSFODNN7EXAMPLE',
  secretAccessKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
}
export const WORKSPACE = 'ws_demo'
export const APEX = 'acme.test'
export const SUB = `send.${APEX}`
export const MINUTE = 60_000
export const HOUR = 60 * MINUTE
export const DAY = 24 * HOUR
export const SECRET = 'a secret that is long enough to seal with'

export const envOf = (key: AwsKey = KEY): DashboardEnv => ({
  DASHBOARD_DEMO: 'on',
  COOKIE_DOMAIN: 'localhost',
  SELF_HOSTED: 'on',
  AWS_SES_REGION: key.region,
  AWS_SES_ACCESS_KEY_ID: key.accessKeyId,
  AWS_SES_SECRET_ACCESS_KEY: key.secretAccessKey,
  API_URL: API,
  AUTH_SECRET: SECRET,
})
export const ENV = envOf()

export const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(Date.now())),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(Date.now())),
}

export interface Mail {
  from?: string
  fromName?: string | null
  envelopeFrom?: string
  to?: string | string[]
  subject?: string
  text?: string | null
  html?: string | null
  messageId?: string | null
  date?: string | null
  headers?: [string, string][]
  verdicts?: Record<string, string>
  files?: { filename: string; contentType: string; content: string; contentId?: string; inline?: boolean }[]
}

const outlasts = (ms: number): Promise<void> =>
  ms === AMAZON_SES_LISTED_PATIENCE_MS
    ? new Promise((resolve) => setTimeout(resolve, 2_000).unref())
    : Promise.resolve()

export const readsMail = (bytes: Uint8Array): Promise<DashboardMailRead | null> => {
  const text = new TextDecoder().decode(bytes)
  if (!text.startsWith('{')) return Promise.resolve(null)
  const { files, ...mail } = JSON.parse(text)
  return Promise.resolve({
    ...mail,
    files: files.map((file: any) => ({ ...file, content: new TextEncoder().encode(file.content) })),
  })
}

export const amazonWorld = (
  kind: string,
  {
    env = ENV,
    store = STORES[kind]!(),
    api: shared,
    override = {},
    wait: waited = outlasts,
    clock = { now: Date.now() },
  }: {
    env?: DashboardEnv
    store?: DashboardStore
    api?: ReturnType<typeof fakeAmazonSes>
    override?: Partial<DashboardPorts>
    wait?: (ms: number) => Promise<void>
    clock?: { now: number }
  } = {},
) => {
  const key: AwsKey = {
    region: env.AWS_SES_REGION ?? '',
    accessKeyId: env.AWS_SES_ACCESS_KEY_ID ?? '',
    secretAccessKey: env.AWS_SES_SECRET_ACCESS_KEY ?? '',
  }
  const api = shared ?? fakeAmazonSes(key, () => clock.now)
  const files = memoryFiles()
  const links = fakeInboundFiles()
  const outbox: { url: string; body: any; headers: Record<string, string> }[] = []
  const waits: number[] = []
  const found: Record<string, string[]> = {}
  const dns: { silent: boolean | string; broken: boolean } = { silent: false, broken: false }
  const amazon = dashboardAmazonSes(
    env,
    store,
    {
      now: () => clock.now,
      hash: dashboardHash,
      lookup: async (name, type) => {
        if (dns.silent === true || dns.silent === `${type} ${name}`) throw new DashboardDnsFailure(false)
        if (dns.broken) throw new DashboardDnsFailure(true)
        return found[`${type} ${name}`] ?? []
      },
      wait: async (ms) => {
        waits.push(ms)
        await waited(ms)
      },
    },
    { fetcher: api.fetcher },
  )!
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
    selfHosted: true,
    ...(amazon ? amazonSesPortsOf(amazon, env, store, links.downloadFile) : {}),
    apiUrl: API,
    sign: (value) => signedWith(SECRET, value),
    ...override,
  }
  const reads = { mail: true }
  const hosted = () =>
    noteDashboardHost(store, {
      setupCode: null,
      engine: false,
      running: 'ses',
      platformUrl: null,
      readsMail: reads.mail ? readsMail : null,
    })
  hosted()
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => null,
    platform: () => null,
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
  const domainAdded = async (name: string = SUB) =>
    (await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name })).body
  const checked = async (id: string) =>
    (await call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id }))).body
  const publishes = ({ name, records }: any, only: (record: any) => boolean = () => true) => {
    for (const { type, host, value, priority } of records.filter(only)) {
      const full = host === '@' ? name : `${host}.${name}`
      const written = type === 'MX' ? `${priority} ${value}.` : type === 'CNAME' ? `${value}.` : value
      found[`${type} ${full}`] = [...(found[`${type} ${full}`] ?? []), written]
    }
  }
  const ready = async (name: string = SUB) => {
    const made = await domainAdded(name)
    publishes(made)
    api.verify(name)
    return checked(made.id)
  }
  const signal = new AbortController().signal
  const deps = { store, ports, platform: null }
  const turn = async (stop: AbortSignal = signal) => {
    const pause = await amazonSesQueueTurn(deps, amazon, stop)
    await amazon.flow.looking
    return pause
  }
  const drained = async (most = 20) => {
    const pauses: number[] = []
    for (let turns = 0; turns < most && (turns === 0 || api.waiting() > 0); turns += 1) {
      pauses.push(await turn())
    }
    return pauses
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
      verdicts,
      files: carried = [],
    } = mail
    const fields = [
      ...headers,
      ['from', `${fromName ?? ''} <${from}>`],
      ['to', [to].flat().join(', ')],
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
    return api.arrive({ from: envelopeFrom, to, raw, verdicts })
  }
  const sentOf = (emailId: string) =>
    api.state.sends.findLast(({ tags }) => tags.email === emailId || Object.values(tags).includes(emailId))
  const told = async (emailId: string, kindOf: string, about?: Record<string, unknown>) => {
    const sent = sentOf(emailId)
    if (!sent || !api.tell(sent.messageId, kindOf, about)) throw new Error(`nothing told of ${emailId}`)
    await drained()
    return (await call('GET', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: emailId }))).body
  }
  const did = (operation: string) => api.state.calls.filter((each) => each.operation === operation)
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
    amazon,
    ports,
    deps,
    app,
    reads,
    hosted,
    call,
    domainAdded,
    checked,
    publishes,
    ready,
    turn,
    drained,
    arrive,
    sentOf,
    told,
    did,
  }
}

export const letter = {
  from: `Acme <hello@${SUB}>`,
  to: 'ada@example.com',
  subject: 'Hi',
  text: 'Hello',
}
