import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { DASHBOARD_HOST_NONE, DASHBOARD_PRIVATE_ADDRESS } from '#api/constants/dashboard-host'
import { DASHBOARD_IMAGE_FAULTS, DASHBOARD_IMAGE_REASONS } from '#api/constants/dashboard-images'
import { emailPlain } from '#api/lib/dashboard/email-shape'
import { fileDownload } from '#api/lib/dashboard/file-download'
import { imageDownload } from '#api/lib/dashboard/image-download'
import { instanceHosted } from '#api/lib/dashboard/instance'
import { outboundFetch } from '#api/lib/dashboard/outbound'
import { dashboardPortsFor } from '#api/lib/dashboard/ports'
import { dashboardStoreFor } from '#api/lib/dashboard/store'
import { FAKE_AMAZON_ACCOUNT } from '#api/constants/fake-amazon-ses'
import { FAKE_CLOUDFLARE_ACCOUNT } from '#api/constants/fake-cloudflare-email'
import { amazonSesPlaceText } from '#api/lib/dashboard/amazon-ses-place'
import { fakeAmazonSes } from '#api/testing/fake-amazon-ses'
import { fakeCloudflareEmail } from '#api/testing/fake-cloudflare-email'
import { fakeOpenEmail } from '#api/testing/fake-open-email'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { AwsKey } from '#api/types/interfaces/aws'
import type { DashboardEmailRow, DashboardEnv } from '#api/types/interfaces/dashboard'
import type { DashboardImageFetch } from '#api/types/types/dashboard-images'

const WORKSPACE = 'ws_outbound'
const SENDER = 'mail.example.com'
const INSIDE = 'https://inside.example.com/secret'
const OUTSIDE = 'https://files.example.com/report'
const MOVED = 'https://files.example.com/moved'
const OWN = 'https://mail.example.net'
const OWN_FILE = `${OWN}/engine/attachments/att_1?token=abc`
const OWN_MOVED = `${OWN}/moved`
const NOW = 1_900_000_000_000
const HOST = 'https://host.example.org'
const AMAZON_HOST = 'https://aws.example.org'
const KEY = `oek_${'a'.repeat(40)}`
const AWS_KEY: AwsKey = {
  region: 'us-east-1',
  accessKeyId: 'AKIAIOSFODNN7EXAMPLE',
  secretAccessKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
}

const OPEN_EMAIL: Partial<DashboardEnv> = { OPENEMAIL_API_KEY: KEY, OPENEMAIL_API_URL: HOST }
const CLOUDFLARE: Partial<DashboardEnv> = { CLOUDFLARE_EMAIL_TOKEN: KEY, CLOUDFLARE_EMAIL_API_URL: HOST }
const AMAZON_SES: Partial<DashboardEnv> = {
  AWS_SES_REGION: AWS_KEY.region,
  AWS_SES_ACCESS_KEY_ID: AWS_KEY.accessKeyId,
  AWS_SES_SECRET_ACCESS_KEY: AWS_KEY.secretAccessKey,
  AWS_SES_API_URL: AMAZON_HOST,
}
const SERVICES = [
  { service: 'OpenEmail', sending: OPEN_EMAIL, platformDomainId: null, platformRouteId: 'mbx_outbound' },
  {
    service: 'Cloudflare',
    sending: CLOUDFLARE,
    platformDomainId: `cloudflare:${FAKE_CLOUDFLARE_ACCOUNT}:zone_outbound:tag_outbound`,
    platformRouteId: 'linked',
  },
  {
    service: 'Amazon SES',
    sending: AMAZON_SES,
    platformDomainId: amazonSesPlaceText({
      region: AWS_KEY.region,
      accountId: FAKE_AMAZON_ACCOUNT,
      domain: SENDER,
    }),
    platformRouteId: null,
  },
]

const PRIVATE = new Set([INSIDE, OWN].map((url) => new URL(url).hostname))

const onlyOutside: DashboardImageFetch = async (url, init) => {
  expect(init.redirect).toBe('manual')
  if (PRIVATE.has(new URL(url).hostname)) throw new Error(DASHBOARD_PRIVATE_ADDRESS)
  return globalThis.fetch(url, init)
}

const neverAnswers: DashboardImageFetch = () => new Promise(() => undefined)

const worldOf = (reach: DashboardImageFetch | null, sending: Partial<DashboardEnv> = OPEN_EMAIL) => {
  const env: DashboardEnv = {
    DB: sqliteD1(),
    SELF_HOSTED: 'on',
    AUTH_SECRET: 'a-secret-that-is-long-enough-for-tests-0123456789',
    API_URL: OWN,
    APP_URL: OWN,
    ...sending,
  }
  instanceHosted(env, { ...DASHBOARD_HOST_NONE, reach })
  const store = dashboardStoreFor(env)
  return { store, ports: dashboardPortsFor(env, store) }
}

const letterWith = (path: string): DashboardEmailRow => ({
  id: 'em_outbound',
  workspaceId: WORKSPACE,
  createdAt: NOW,
  updatedAt: NOW,
  from: `Acme <hello@${SENDER}>`,
  to: ['ada@example.com'],
  subject: path,
  html: null,
  text: 'Hello',
  status: 'queued',
  mode: 'live',
  domain: SENDER,
  broadcastId: null,
  providerId: null,
  ...emailPlain(),
  events: [],
})

describe("what a server of one's own asks for at an address somebody typed", () => {
  const real = globalThis.fetch
  const hosts = {
    OpenEmail: fakeOpenEmail(KEY),
    Cloudflare: fakeCloudflareEmail(KEY, Date.now),
    Amazon: fakeAmazonSes(AWS_KEY, Date.now),
  }
  const asked: string[] = []

  beforeEach(() => {
    asked.length = 0
    globalThis.fetch = Object.assign(
      async (input: string | URL | Request, init?: RequestInit) => {
        const url = input instanceof Request ? input.url : String(input)
        if (url.startsWith(`${HOST}/client/v4`)) return hosts.Cloudflare.fetcher(url, init)
        if (url.startsWith(HOST)) return hosts.OpenEmail.fetcher(url, init)
        if (url.startsWith(AMAZON_HOST)) return hosts.Amazon.fetcher(url, init)
        asked.push(url)
        return url === MOVED || url === OWN_MOVED
          ? new Response(null, { status: 302, headers: { location: INSIDE } })
          : new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } })
      },
      { preconnect: real.preconnect },
    )
  })

  afterEach(() => {
    globalThis.fetch = real
  })

  test('sends no webhook to an address that leads into a private network, and says why', async () => {
    const { ports } = worldOf(onlyOutside)
    await expect(ports.post(INSIDE, '{}', {})).rejects.toThrow(DASHBOARD_PRIVATE_ADDRESS)
    expect(asked).toEqual([])
    expect(await ports.post(OUTSIDE, '{}', {})).toEqual({ status: 200 })
    expect(asked).toEqual([OUTSIDE])
  })

  test('reads no image and no file from there either, not even after a redirect', async () => {
    const { ports } = worldOf(onlyOutside)
    expect((await ports.download(INSIDE)).ok).toBe(false)
    expect((await ports.downloadFile(INSIDE, 1_000)).ok).toBe(false)
    expect(asked).toEqual([])
    expect((await ports.download(MOVED)).ok).toBe(false)
    expect((await ports.downloadFile(MOVED, 1_000)).ok).toBe(false)
    expect(asked).toEqual([MOVED, MOVED])
    expect((await ports.downloadFile(OUTSIDE, 1_000)).ok).toBe(true)
  })

  test('says why no picture came from there', async () => {
    const { ports } = worldOf(onlyOutside)
    expect(await ports.download(INSIDE)).toEqual({ ok: false, reason: DASHBOARD_PRIVATE_ADDRESS })
    expect(await ports.download(MOVED)).toEqual({ ok: false, reason: DASHBOARD_PRIVATE_ADDRESS })
  })

  test('fetches a received file from its own address, whatever that address leads to', async () => {
    const { ports } = worldOf(onlyOutside)
    expect((await ports.downloadFile(OWN_FILE, 1_000)).ok).toBe(true)
    expect(asked).toEqual([OWN_FILE])
    expect((await ports.downloadFile(OWN_MOVED, 1_000)).ok).toBe(false)
    expect((await ports.downloadFile(`${OWN}:8443/admin`, 1_000)).ok).toBe(false)
    expect(asked).toEqual([OWN_FILE, OWN_MOVED])
  })

  test('sends nothing to its own address for anybody else when that leads into a private network', async () => {
    const { ports } = worldOf(onlyOutside)
    await expect(ports.post(`${OWN}/hook`, '{}', {})).rejects.toThrow(DASHBOARD_PRIVATE_ADDRESS)
    expect((await ports.download(`${OWN}/logo.png`)).ok).toBe(false)
    expect(asked).toEqual([])
  })

  test('waits for a name no longer than for the answer itself', async () => {
    const { store } = worldOf(neverAnswers)
    const send = outboundFetch(store)
    const begun = performance.now()
    expect(await fileDownload(send)(OUTSIDE, 50)).toEqual({ ok: false, fault: 'slow' })
    expect(await imageDownload(send, 50)(OUTSIDE)).toEqual({
      ok: false,
      reason: DASHBOARD_IMAGE_REASONS[DASHBOARD_IMAGE_FAULTS.SLOW],
    })
    await expect(send(OUTSIDE, { signal: AbortSignal.timeout(50) })).rejects.toThrow('timed out')
    await expect(send(OUTSIDE, { signal: AbortSignal.abort() })).rejects.toThrow('aborted')
    expect(performance.now() - begun).toBeLessThan(2_000)
    expect(asked).toEqual([])
  })

  test.each(SERVICES)('mails no file from there to anybody through $service', async (given) => {
    const { ports, store } = worldOf(onlyOutside, given.sending)
    await store.put('domains', {
      id: 'dom_outbound',
      workspaceId: WORKSPACE,
      createdAt: NOW,
      updatedAt: NOW,
      name: SENDER,
      status: 'verified',
      region: 'us-east-1',
      openTracking: false,
      clickTracking: false,
      records: [],
      platformDomainId: given.platformDomainId,
      platformRouteId: given.platformRouteId,
      events: [],
    })
    const sent = async (path: string) =>
      ports.deliver?.(
        { email: letterWith(path), headers: {}, files: [{ filename: 'report.txt', path }] },
        { opens: false, clicks: false },
      )
    const refused = await sent(INSIDE)
    expect(refused?.accepted).toBe(false)
    expect(asked).toEqual([])
    await sent(OUTSIDE)
    expect(asked).toEqual([OUTSIDE])
  })

  test('goes wherever it is told when the server allows private hosts, as our own cloud does', async () => {
    const { ports } = worldOf(null)
    expect(await ports.post(INSIDE, '{}', {})).toEqual({ status: 200 })
    expect(asked).toEqual([INSIDE])
  })
})
