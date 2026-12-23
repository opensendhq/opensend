import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_INBOUND_DOWNLOAD_TTL_MS,
  DASHBOARD_INBOUND_EMAILS_PER_TICK,
  DASHBOARD_INBOUND_FILE_MAX_BYTES,
  DASHBOARD_INBOUND_FILES_PER_TICK,
  DASHBOARD_INBOUND_FIRST_BYTES,
  DASHBOARD_INBOUND_FIRST_FILES,
  DASHBOARD_INBOUND_LEASE_MS,
  DASHBOARD_INBOUND_RETRY_MS,
  DASHBOARD_INBOUND_WAIT_MAX_MS,
} from '#api/constants/dashboard-inbound'
import { DASHBOARD_INBOUND_FILES_MAX } from '#api/constants/dashboard-platform'
import { DASHBOARD_FREE_PLAN } from '#api/constants/dashboard-defaults'
import { fillPath } from '#api/constants/paths'
import { fileDownload } from '#api/lib/dashboard/file-download'
import { bucketFiles, fileBytes, memoryFiles } from '#api/lib/dashboard/files'
import {
  copyDueInboundFiles,
  inboundDispositionOf,
  inboundFileIdOf,
  inboundFileKeyOf,
  inboundFilesPrefixOf,
  inboundMediaTypeOf,
} from '#api/lib/dashboard/inbound-files'
import { dashboardPlatform } from '#api/lib/dashboard/platform'
import { dashboardPorts, platformPortsOf, vaultOf } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { closeWorkspace } from '#api/lib/dashboard/workspace-close'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { fakeInboundBytes, fakeInboundFiles } from '#api/testing/fake-inbound-files'
import { fakePlatform } from '#api/testing/fake-platform'
import { claimPlanOf, sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardActor,
  DashboardEnv,
  DashboardInboundRow,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardBucket } from '#api/types/interfaces/dashboard-images'
import type { DashboardBytes } from '#api/types/types/dashboard-images'
import { Resend } from 'resend'

const ORIGIN = 'http://localhost'
const API = 'https://api.opensend.test'
const OWNER = 'nm_live_owner'
const WORKSPACE = 'ws_demo'
const SECRET = 'a secret that is long enough to seal with'
const HOUR = 3_600_000
const PLATFORM_FILES = 'https://files.platform.test/'
const ENV: DashboardEnv = {
  DASHBOARD_DEMO: 'on',
  COOKIE_DOMAIN: 'localhost',
  NEXTMAIL_API_KEY: OWNER,
  NEXTMAIL_API_URL: 'https://platform.test',
  API_URL: API,
  AUTH_SECRET: SECRET,
}

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(Date.now())),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(Date.now())),
}

let makeStore = STORES.memory!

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

const world = (override: Partial<DashboardPorts> = {}) => {
  const store = makeStore()
  const api = fakePlatform(OWNER, Date.now)
  const clock = { now: Date.now() }
  const posts: { url: string; body: string; headers: Record<string, string> }[] = []
  const files = memoryFiles()
  const platformFiles = fakeInboundFiles()
  const base: DashboardPorts = {
    ...dashboardPorts(),
    now: () => clock.now,
    post: async (url, body, headers) => {
      posts.push({ url, body, headers })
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
  }
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => null,
    platform: () => platform,
  })
  const send = (method: string, path: string, body?: unknown, token?: string) =>
    app.fetch(
      new Request(`${ORIGIN}${path}`, {
        method,
        headers: {
          ...(body === undefined ? {} : { 'content-type': 'application/json' }),
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      ENV,
    )
  const call = async (method: string, path: string, body?: unknown, token?: string) => {
    const answer = await send(method, path, body, token)
    return { status: answer.status, body: (await answer.json()) as any }
  }
  const linked = async () => {
    const made = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'in.acme.test' })
    expect(made.status).toBe(200)
  }
  const fileOf = (name: string, size: number, more: Record<string, unknown> = {}) => ({
    id: `part-${name}`,
    filename: name,
    mimeType: 'application/pdf',
    size,
    url: `${PLATFORM_FILES}${name}`,
    expiresAt: new Date(clock.now + HOUR).toISOString(),
    ...more,
  })
  const held = (name: string, size: number, more: Record<string, unknown> = {}) => {
    platformFiles.hold(`${PLATFORM_FILES}${name}`, fakeInboundBytes(size))
    return fileOf(name, size, more)
  }
  const arrive = async (name: string, attachments: unknown[]): Promise<string> => {
    const text = JSON.stringify({
      id: `evt_${name}`,
      type: 'email.routed',
      createdAt: new Date(clock.now).toISOString(),
      data: {
        routedMessageId: `rm_${name}`,
        messageId: `<${name}@sender.test>`,
        from: 'grace@sender.test',
        fromName: 'Grace',
        subject: `Files of ${name}`,
        to: 'support@in.acme.test',
        recipient: 'support@in.acme.test',
        size: 2048,
        spam: false,
        content: { text: 'See attached.', html: '<p>See attached.</p>', truncated: false, attachments },
      },
    })
    const headers = await api.signed(api.state.hooks[0]?.secret ?? 'none', text, Date.now())
    const answer = await app.fetch(
      new Request(
        `${ORIGIN}${fillPath(API_PATHS.DASHBOARD_PLATFORM_EVENTS, { workspaceId: WORKSPACE })}`,
        { method: 'POST', headers, body: text },
      ),
      ENV,
    )
    expect(await answer.json()).toEqual({ outcome: 'accepted' })
    const listed = await call('GET', `${API_PATHS.DASHBOARD_INBOUND}?q=${encodeURIComponent(`Files of ${name}`)}`)
    return listed.body.data[0].id as string
  }
  const email = async (id: string) =>
    (await call('GET', fillPath(API_PATHS.DASHBOARD_INBOUND_EMAIL, { id }))).body
  const attachments = (id: string, token?: string) =>
    call('GET', fillPath(API_PATHS.DASHBOARD_INBOUND_ATTACHMENTS, { id }), undefined, token)
  const attachment = (id: string, file: string, token?: string) =>
    call('GET', fillPath(API_PATHS.DASHBOARD_INBOUND_ATTACHMENT, { id, attachment: file }), undefined, token)
  const row = async (id: string) => (await store.get('inbound', WORKSPACE, id)) as DashboardInboundRow
  const download = (url: string, token?: string) =>
    app.fetch(new Request(url, token ? { headers: { authorization: `Bearer ${token}` } } : {}), ENV)
  const tick = () => copyDueInboundFiles(store, ports)
  return {
    store, api, app, ports, clock, posts, files, platformFiles, send, call, linked, fileOf, held,
    arrive, email, attachments, attachment, row, download, tick,
  }
}

const bytesOf = async (answer: Response): Promise<DashboardBytes> =>
  new Uint8Array(await answer.arrayBuffer())

describe.each(Object.keys(STORES))('the files of received mail on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('copies a small file while the event is handled, under a private key', async () => {
    const { linked, held, arrive, email, row, files, platformFiles, send } = world()
    await linked()
    const id = await arrive('small', [held('report.pdf', 1200), held('notes.txt', 0, { mimeType: 'text/plain' })])

    const read = await email(id)
    expect(read.attachments).toBe(2)
    const plain = { reason: null, contentId: null, disposition: null }
    expect(read.files).toEqual([
      { id: inboundFileIdOf(id, 0), filename: 'report.pdf', mimeType: 'application/pdf', size: 1200, state: 'stored', ...plain },
      { id: inboundFileIdOf(id, 1), filename: 'notes.txt', mimeType: 'text/plain', size: 0, state: 'stored', ...plain },
    ])
    expect(read.files[0].id).toMatch(/^att_[0-9a-f]+_0$/)
    expect(JSON.stringify(read)).not.toContain('files.platform.test')

    const stored = await row(id)
    expect(stored.dueAt).toBeNull()
    expect(stored.attachments[0]).toMatchObject({ state: 'stored', link: null, expiresAt: null, attempts: 0 })
    const key = inboundFileKeyOf(WORKSPACE, id, inboundFileIdOf(id, 0))
    expect(stored.attachments[0]!.key).toBe(key)
    expect(key).toBe(`inbound/${WORKSPACE}/${id}/${inboundFileIdOf(id, 0)}`)
    const kept = await files.get(key)
    expect(kept).toMatchObject({ type: 'application/pdf', size: 1200 })
    expect(kept?.body).toEqual(fakeInboundBytes(1200))
    expect((await files.get(inboundFileKeyOf(WORKSPACE, id, inboundFileIdOf(id, 1))))?.size).toBe(0)
    expect(platformFiles.calls).toEqual([`${PLATFORM_FILES}report.pdf`])

    const open = await send('GET', fillPath(API_PATHS.DASHBOARD_FILE, { key }))
    expect(open.status).toBe(404)
    const listed = await send('GET', API_PATHS.DASHBOARD_INBOUND)
    expect(((await listed.json()) as any).data[0].files[0]).toMatchObject({ filename: 'report.pdf', state: 'stored' })
  })

  test('keeps the link of the platform sealed while a file waits, and out of every answer', async () => {
    const { linked, fileOf, arrive, email, attachments, row, platformFiles, posts, call } = world()
    await linked()
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/in', events: ['email.received'] })
    platformFiles.refuse(`${PLATFORM_FILES}later.pdf`, 503)
    const id = await arrive('sealed', [fileOf('later.pdf', 900)])

    const stored = await row(id)
    expect(stored.attachments[0]).toMatchObject({ state: 'pending', key: null, attempts: 1 })
    expect(stored.attachments[0]!.link).toMatch(/^v1\./)
    expect(JSON.stringify(stored)).not.toContain('files.platform.test')
    expect((await email(id)).files[0].state).toBe('pending')
    const seen = [await email(id), (await attachments(id)).body, ...posts.map((post) => post.body)]
    expect(JSON.stringify(seen)).not.toContain('files.platform.test')
    expect(JSON.stringify(seen)).not.toContain('v1.')
    expect((await attachments(id)).body.data[0]).toMatchObject({ state: 'pending', downloadUrl: null, expiresAt: null })
  })

  test('leaves what does not fit the first attempt to the schedule', async () => {
    const { linked, held, arrive, email, row, tick, platformFiles, clock } = world()
    await linked()
    const large = DASHBOARD_INBOUND_FIRST_BYTES + 1
    const id = await arrive('first', [held('big.bin', large), held('small.pdf', 300)])

    expect((await email(id)).files.map((file: any) => file.state)).toEqual(['pending', 'stored'])
    expect(platformFiles.calls).toEqual([`${PLATFORM_FILES}small.pdf`])
    const waiting = await row(id)
    expect(waiting.attachments[0]).toMatchObject({ state: 'pending', attempts: 0 })
    expect(waiting.dueAt).toBe(clock.now)

    expect(await tick()).toBe(1)
    expect((await email(id)).files.map((file: any) => file.state)).toEqual(['stored', 'stored'])
    expect((await row(id)).dueAt).toBeNull()
    expect(await tick()).toBe(0)
    expect(platformFiles.calls).toHaveLength(2)
  })

  test('tries a failed copy again after a minute, then every five, until it is stored', async () => {
    const { linked, fileOf, arrive, email, row, tick, platformFiles, clock } = world()
    await linked()
    const url = `${PLATFORM_FILES}flaky.pdf`
    platformFiles.refuse(url, 503)
    const id = await arrive('flaky', [fileOf('flaky.pdf', 640)])
    const [first = 0, later = 0] = DASHBOARD_INBOUND_RETRY_MS

    expect((await row(id)).attachments[0]).toMatchObject({ state: 'pending', attempts: 1 })
    expect((await row(id)).dueAt).toBe(clock.now + first)
    expect(await tick()).toBe(0)
    expect(platformFiles.calls).toHaveLength(1)

    clock.now += first
    expect(await tick()).toBe(1)
    expect((await row(id)).attachments[0]).toMatchObject({ state: 'pending', attempts: 2 })
    expect((await row(id)).dueAt).toBe(clock.now + later)
    clock.now += later - 1
    expect(await tick()).toBe(0)

    clock.now += 1
    platformFiles.hold(url, fakeInboundBytes(640))
    expect(await tick()).toBe(1)
    expect((await email(id)).files[0].state).toBe('stored')
    expect((await row(id)).attachments[0]).toMatchObject({ state: 'stored', link: null, attempts: 2 })
    expect((await row(id)).dueAt).toBeNull()
    expect(platformFiles.calls).toHaveLength(3)
  })

  test('holds a row it has claimed, so two runs never copy the same file', async () => {
    const { linked, held, arrive, store, clock } = world()
    await linked()
    const id = await arrive('leased', [held('big.bin', DASHBOARD_INBOUND_FIRST_BYTES + 1)])
    const first = await store.claimDue('inbound', clock.now, clock.now + DASHBOARD_INBOUND_LEASE_MS, 10)
    expect(first.map((row) => row.id)).toEqual([id])
    expect(await store.claimDue('inbound', clock.now, clock.now + DASHBOARD_INBOUND_LEASE_MS, 10)).toEqual([])
    const again = await store.claimDue(
      'inbound',
      clock.now + DASHBOARD_INBOUND_LEASE_MS,
      clock.now + 2 * DASHBOARD_INBOUND_LEASE_MS,
      10,
    )
    expect(again.map((row) => row.id)).toEqual([id])
  })

  test('marks a file as not kept once the link of the platform has expired, and never tries again', async () => {
    const { linked, fileOf, arrive, email, attachments, row, tick, platformFiles, clock } = world()
    await linked()
    const url = `${PLATFORM_FILES}lost.pdf`
    platformFiles.refuse(url, 503)
    const id = await arrive('lost', [fileOf('lost.pdf', 512, { expiresAt: new Date(clock.now + 90_000).toISOString() })])
    expect((await row(id)).dueAt).toBe(clock.now + 60_000)

    clock.now += 60_000
    expect(await tick()).toBe(1)
    expect((await row(id)).attachments[0]).toMatchObject({ state: 'pending', attempts: 2 })
    expect((await row(id)).dueAt).toBe(clock.now + 30_000)

    clock.now += 30_000
    expect((await email(id)).files[0].state).toBe('not_kept')
    expect((await row(id)).attachments[0]!.state).toBe('pending')
    platformFiles.hold(url, fakeInboundBytes(512))
    expect(await tick()).toBe(1)
    expect((await row(id)).attachments[0]).toMatchObject({ state: 'not_kept', key: null, link: null, expiresAt: null })
    expect((await row(id)).dueAt).toBeNull()
    expect(platformFiles.calls).toHaveLength(2)

    clock.now += HOUR
    expect(await tick()).toBe(0)
    expect(platformFiles.calls).toHaveLength(2)
    expect((await attachments(id)).body.data[0]).toMatchObject({ state: 'not_kept', downloadUrl: null, expiresAt: null })
  })

  test('never waits on a link for longer than a day, whatever the platform says', async () => {
    const { linked, fileOf, arrive, row, platformFiles, clock } = world()
    await linked()
    platformFiles.refuse(`${PLATFORM_FILES}forever.pdf`, 503)
    const id = await arrive('forever', [
      fileOf('forever.pdf', 64, { expiresAt: new Date(clock.now + 400 * 24 * HOUR).toISOString() }),
      fileOf('undated.pdf', 64, { expiresAt: undefined }),
    ])
    const [forever, undated] = (await row(id)).attachments
    expect(forever!.expiresAt).toBe(clock.now + DASHBOARD_INBOUND_WAIT_MAX_MS)
    expect(undated!.expiresAt).toBe(clock.now + HOUR)
  })

  test('lists a file over the limit as too large, and one that takes the message past it', async () => {
    const { linked, fileOf, arrive, email, attachments, row, tick, platformFiles } = world()
    await linked()
    const most = DASHBOARD_INBOUND_FILE_MAX_BYTES
    platformFiles.refuse(`${PLATFORM_FILES}half.bin`, 503)
    const id = await arrive('heavy', [
      fileOf('huge.iso', most + 1),
      fileOf('half.bin', most - 10),
      fileOf('rest.bin', 11),
      fileOf('fits.bin', 10),
    ])

    const read = await email(id)
    expect(read.files.map((file: any) => [file.filename, file.size, file.state])).toEqual([
      ['huge.iso', most + 1, 'too_large'],
      ['half.bin', most - 10, 'pending'],
      ['rest.bin', 11, 'too_large'],
      ['fits.bin', 10, 'pending'],
    ])
    expect((await row(id)).attachments[0]).toMatchObject({ state: 'too_large', link: null, key: null })
    expect((await attachments(id)).body.data[0]).toMatchObject({ state: 'too_large', downloadUrl: null })
    await tick()
    expect(platformFiles.calls.some((url) => url.includes('huge.iso') || url.includes('rest.bin'))).toBe(false)
  })

  test('keeps the first files of a message with more than it lists', async () => {
    const { linked, held, arrive, email, tick, platformFiles } = world()
    await linked()
    const many = Array.from({ length: DASHBOARD_INBOUND_FILES_MAX + 3 }, (_, index) => held(`f${index}.txt`, 4))
    const id = await arrive('many', many)
    const read = await email(id)
    expect(read.attachments).toBe(DASHBOARD_INBOUND_FILES_MAX)
    expect(read.files).toHaveLength(DASHBOARD_INBOUND_FILES_MAX)
    expect(new Set(read.files.map((file: any) => file.id)).size).toBe(DASHBOARD_INBOUND_FILES_MAX)
    expect(await tick()).toBe(1)
    expect((await email(id)).files.every((file: any) => file.state === 'stored')).toBe(true)
    expect(platformFiles.calls).toHaveLength(DASHBOARD_INBOUND_FILES_MAX)
    expect(platformFiles.calls.some((url) => url.endsWith(`f${DASHBOARD_INBOUND_FILES_MAX}.txt`))).toBe(false)
  })

  test('keeps nothing without storage, or from a link that is not a public https address', async () => {
    const bare = world({ files: null })
    await bare.linked()
    const unkept = await bare.arrive('bare', [bare.held('report.pdf', 100)])
    expect((await bare.email(unkept)).files[0]).toMatchObject({ filename: 'report.pdf', size: 100, state: 'not_kept' })
    expect((await bare.row(unkept)).dueAt).toBeNull()
    expect((await bare.row(unkept)).attachments[0]!.link).toBeNull()
    expect(bare.platformFiles.calls).toEqual([])

    const { linked, fileOf, arrive, email, row, tick, platformFiles } = world()
    await linked()
    const id = await arrive('private', [
      fileOf('plain.pdf', 10, { url: 'http://files.platform.test/plain.pdf' }),
      fileOf('local.pdf', 10, { url: 'https://localhost/local.pdf' }),
      fileOf('address.pdf', 10, { url: 'https://10.0.0.8/address.pdf' }),
      fileOf('nowhere.pdf', 10, { url: undefined }),
      fileOf('stale.pdf', 10, { expiresAt: new Date(Date.now() - 1000).toISOString() }),
    ])
    expect((await email(id)).files.map((file: any) => file.state)).toEqual(Array(5).fill('not_kept'))
    expect((await row(id)).dueAt).toBeNull()
    expect(await tick()).toBe(0)
    expect(platformFiles.calls).toEqual([])
  })

  test('takes an event whose files are not shaped as files', async () => {
    const { linked, held, arrive, email, row } = world()
    await linked()
    const odd = await arrive('odd', [
      null,
      'a string',
      { filename: 7, mimeType: null, size: 'large', url: 5, expiresAt: {} },
      { ...held('real.pdf', 12), filename: `${'x'.repeat(400)}.pdf`, size: 12.9 },
    ])
    const read = await email(odd)
    expect(read.files).toHaveLength(2)
    expect(read.files[0]).toEqual({
      id: inboundFileIdOf(odd, 0),
      filename: '',
      mimeType: '',
      size: 0,
      state: 'not_kept',
      reason: 'Its link was not a public https address.',
      contentId: null,
      disposition: null,
    })
    expect(read.files[1]).toMatchObject({ size: 12, state: 'stored' })
    expect(read.files[1].filename).toHaveLength(255)
    expect((await row(odd)).dueAt).toBeNull()

    const none = await arrive('none', 'not a list' as unknown as unknown[])
    expect((await email(none)).files).toEqual([])
    expect((await email(none)).attachments).toBe(0)
  })

  test('stores only a file that is exactly as long as it was announced', async () => {
    const { linked, fileOf, arrive, email, row, files, platformFiles } = world()
    await linked()
    platformFiles.hold(`${PLATFORM_FILES}short.pdf`, fakeInboundBytes(90))
    platformFiles.hold(`${PLATFORM_FILES}long.pdf`, fakeInboundBytes(110))
    platformFiles.hold(`${PLATFORM_FILES}right.pdf`, fakeInboundBytes(100))
    const id = await arrive('exact', [fileOf('short.pdf', 100), fileOf('long.pdf', 100), fileOf('right.pdf', 100)])
    expect((await email(id)).files.map((file: any) => file.state)).toEqual(['pending', 'pending', 'stored'])
    expect((await row(id)).attachments.map((file) => file.attempts)).toEqual([1, 1, 0])
    expect(await files.get(inboundFileKeyOf(WORKSPACE, id, inboundFileIdOf(id, 0)))).toBeNull()
    expect(await files.get(inboundFileKeyOf(WORKSPACE, id, inboundFileIdOf(id, 1)))).toBeNull()
  })

  test('stops starting copies once a run has taken its time, and goes on in the next', async () => {
    const stand = fakeInboundFiles()
    const pace = { ticking: false }
    const slow = world({
      downloadFile: fileDownload(async (url, init) => {
        if (pace.ticking) slow.clock.now += 25_000
        return stand.send(url, init)
      }),
    })
    await slow.linked()
    const names = ['a.bin', 'b.bin', 'c.bin']
    const id = await slow.arrive('slow', names.map((name) => slow.fileOf(name, 20)))
    expect((await slow.row(id)).attachments.map((file) => [file.state, file.attempts])).toEqual([
      ['pending', 1],
      ['pending', 1],
      ['pending', 1],
    ])
    for (const name of names) stand.hold(`${PLATFORM_FILES}${name}`, fakeInboundBytes(20))

    slow.clock.now += 60_000
    pace.ticking = true
    expect(await slow.tick()).toBe(1)
    expect((await slow.email(id)).files.map((file: any) => file.state)).toEqual(['stored', 'stored', 'pending'])
    expect((await slow.row(id)).attachments[2]).toMatchObject({ state: 'pending', attempts: 1 })
    expect((await slow.row(id)).dueAt).toBe(slow.clock.now)
    expect(await slow.tick()).toBe(1)
    expect((await slow.email(id)).files.map((file: any) => file.state)).toEqual(['stored', 'stored', 'stored'])
    expect((await slow.row(id)).dueAt).toBeNull()
  })

  test('copies two files at a time in the first attempt, and starts none once its time is up', async () => {
    const stand = fakeInboundFiles()
    const flight = { now: 0, most: 0, costMs: 0 }
    const paced = world({
      downloadFile: fileDownload(async (url, init) => {
        flight.now += 1
        flight.most = Math.max(flight.most, flight.now)
        await new Promise((resolve) => setTimeout(resolve, 5))
        flight.now -= 1
        paced.clock.now += flight.costMs
        return stand.send(url, init)
      }),
    })
    await paced.linked()
    const names = ['a.txt', 'b.txt', 'c.txt', 'd.txt', 'e.txt', 'f.txt']
    for (const name of names) stand.hold(`${PLATFORM_FILES}${name}`, fakeInboundBytes(10))

    const quick = await paced.arrive('quick', names.map((name) => paced.fileOf(name, 10)))
    expect((await paced.email(quick)).files.map((file: any) => file.state)).toEqual(Array(6).fill('stored'))
    expect(flight.most).toBe(2)

    flight.costMs = 2500
    const slow = await paced.arrive('late', names.map((name) => paced.fileOf(name, 10)))
    const states = (await paced.email(slow)).files.map((file: any) => file.state)
    expect(states.filter((state: string) => state === 'stored')).toHaveLength(2)
    expect(states.filter((state: string) => state === 'pending')).toHaveLength(4)
    const waiting = await paced.row(slow)
    expect(waiting.attachments.filter((file) => file.state === 'pending').every((file) => file.attempts === 0)).toBe(true)
    expect(waiting.dueAt).toBe(paced.clock.now)
    flight.costMs = 0
    expect(await paced.tick()).toBe(1)
    expect((await paced.email(slow)).files.map((file: any) => file.state)).toEqual(Array(6).fill('stored'))
  })

  test('starts twenty copies in the first attempt and fifty in a run, and no more', async () => {
    const { linked, held, fileOf, arrive, email, row, tick, platformFiles, clock } = world()
    await linked()
    const stored = async (id: string) =>
      (await email(id)).files.filter((file: any) => file.state === 'stored').length

    const first = await arrive('twenty', Array.from({ length: DASHBOARD_INBOUND_FIRST_FILES + 5 }, (_, index) => held(`s${index}.txt`, 3)))
    expect(await stored(first)).toBe(DASHBOARD_INBOUND_FIRST_FILES)
    expect((await row(first)).dueAt).toBe(clock.now)
    expect(await tick()).toBe(1)
    expect(await stored(first)).toBe(DASHBOARD_INBOUND_FIRST_FILES + 5)

    const names = (mail: string) => Array.from({ length: 30 }, (_, index) => `${mail}${index}.txt`)
    const one = await arrive('fifty-a', names('a').map((name) => fileOf(name, 3)))
    const two = await arrive('fifty-b', names('b').map((name) => fileOf(name, 3)))
    expect((await stored(one)) + (await stored(two))).toBe(0)
    for (const name of [...names('a'), ...names('b')]) platformFiles.hold(`${PLATFORM_FILES}${name}`, fakeInboundBytes(3))
    expect(await tick()).toBe(2)
    expect((await stored(one)) + (await stored(two))).toBe(DASHBOARD_INBOUND_FILES_PER_TICK)
    expect(await tick()).toBe(0)
    clock.now += 60_000
    expect(await tick()).toBe(1)
    expect(await stored(one)).toBe(30)
    expect(await stored(two)).toBe(30)
  })

  test('takes ten emails in a run and leaves the rest for the next', async () => {
    const { linked, fileOf, arrive, tick, store, platformFiles, clock } = world()
    await linked()
    const count = DASHBOARD_INBOUND_EMAILS_PER_TICK + 1
    for (let index = 0; index < count; index += 1) {
      await arrive(`run${index}`, [fileOf(`run${index}.bin`, 8)])
      platformFiles.hold(`${PLATFORM_FILES}run${index}.bin`, fakeInboundBytes(8))
    }
    expect(await tick()).toBe(0)
    clock.now += 60_000
    expect(await tick()).toBe(DASHBOARD_INBOUND_EMAILS_PER_TICK)
    expect(await tick()).toBe(1)
    const rows = await store.list('inbound', { workspaceId: WORKSPACE, limit: 50, offset: 0 })
    expect(rows.rows.filter((row) => row.attachments[0]?.state === 'stored')).toHaveLength(count)
  })

  test('answers a link for each stored file, and one file by its id', async () => {
    const { linked, held, fileOf, arrive, attachments, attachment, platformFiles, clock } = world()
    await linked()
    platformFiles.refuse(`${PLATFORM_FILES}later.pdf`, 503)
    const id = await arrive('links', [held('one.pdf', 50), fileOf('later.pdf', 60), held('two.png', 70, { mimeType: 'image/png' })])

    const all = await attachments(id)
    expect(all.status).toBe(200)
    expect(all.body).toMatchObject({ object: 'list', total: 3, hasMore: false })
    const [one, later, two] = all.body.data
    expect(one).toMatchObject({ id: inboundFileIdOf(id, 0), filename: 'one.pdf', mimeType: 'application/pdf', size: 50, state: 'stored' })
    expect(one.downloadUrl.startsWith(`${API}/v1/downloads/${WORKSPACE}.${id}.${one.id}.`)).toBe(true)
    expect(one.expiresAt).toBe(new Date(clock.now + DASHBOARD_INBOUND_DOWNLOAD_TTL_MS).toISOString())
    expect(later).toMatchObject({ state: 'pending', downloadUrl: null, expiresAt: null })
    expect(two.downloadUrl).not.toBe(one.downloadUrl)

    const single = await attachment(id, two.id)
    expect(single.status).toBe(200)
    expect({ ...single.body, downloadUrl: null, inlineUrl: null }).toEqual({
      ...two,
      downloadUrl: null,
      inlineUrl: null,
    })
    expect(one).toMatchObject({ object: 'attachment', inlineUrl: null, reason: null, contentId: null })
    expect(two.inlineUrl.startsWith(`${API}/v1/inline/${WORKSPACE}.${id}.${two.id}.`)).toBe(true)

    const none = await attachment(id, 'att_nope_9')
    expect(none.status).toBe(404)
    expect(none.body.error.message).toContain('att_nope_9')
    expect((await attachments('in_nope')).status).toBe(404)
  })

  test('answers the bytes as a download that cannot render where the session cookie lives', async () => {
    const { linked, held, arrive, attachments, download } = world()
    await linked()
    const id = await arrive('served', [
      held('page.html', 400, { mimeType: 'text/html; charset=utf-8' }),
      held('drawing.svg', 300, { mimeType: 'image/svg+xml' }),
      held('Rechnung "März" 100%.pdf', 200),
      held('../../etc/passwd', 100, { mimeType: 'not a type' }),
      held('line\r\nbreak.txt', 50, { mimeType: 'text/plain\r\nx-injected: 1' }),
    ])
    const { data } = (await attachments(id)).body
    const answers: Response[] = []
    for (const file of data) answers.push(await download(file.downloadUrl))

    for (const answer of answers) {
      expect(answer.status).toBe(200)
      expect(answer.headers.get('x-content-type-options')).toBe('nosniff')
      expect(answer.headers.get('content-security-policy')).toBe("default-src 'none'; sandbox")
      expect(answer.headers.get('cache-control')).toBe('no-store')
      expect(answer.headers.get('content-disposition')?.startsWith('attachment; filename="')).toBe(true)
      expect(answer.headers.get('x-injected')).toBeNull()
    }
    const [page, drawing, invoice, passwd, broken] = answers
    expect(page!.headers.get('content-type')).toBe('text/html')
    expect(page!.headers.get('content-disposition')).toBe(`attachment; filename="page.html"; filename*=UTF-8''page.html`)
    expect(await bytesOf(page!)).toEqual(fakeInboundBytes(400))
    expect(drawing!.headers.get('content-type')).toBe('image/svg+xml')
    expect(invoice!.headers.get('content-disposition')).toBe(
      `attachment; filename="Rechnung _M_rz_ 100_.pdf"; filename*=UTF-8''Rechnung%20%22M%C3%A4rz%22%20100%25.pdf`,
    )
    expect(passwd!.headers.get('content-type')).toBe('application/octet-stream')
    expect(passwd!.headers.get('content-disposition')).toBe(
      `attachment; filename=".._.._etc_passwd"; filename*=UTF-8''.._.._etc_passwd`,
    )
    expect(broken!.headers.get('content-type')).toBe('application/octet-stream')
    expect(broken!.headers.get('content-disposition')).toBe(
      `attachment; filename="linebreak.txt"; filename*=UTF-8''linebreak.txt`,
    )
  })

  test('answers an expired link 410 and a forged one 404, with nothing in the body', async () => {
    const { linked, held, arrive, attachments, download, clock, store, files } = world()
    await linked()
    const id = await arrive('guarded', [held('secret.pdf', 80), held('other.pdf', 81)])
    const [secret, other] = (await attachments(id)).body.data
    const good = secret.downloadUrl as string
    expect((await download(good)).status).toBe(200)

    const [origin, token = ''] = good.split('/v1/downloads/')
    const parts = token.split('.')
    const forged = (change: (parts: string[]) => string[]) =>
      `${origin}/v1/downloads/${change([...parts]).join('.')}`
    const wrong = [
      forged((next) => [...next.slice(0, 4), 'a'.repeat(64)]),
      forged((next) => ['ws_other', ...next.slice(1)]),
      forged((next) => [next[0]!, 'in_other', ...next.slice(2)]),
      forged((next) => [next[0]!, next[1]!, other.id, ...next.slice(3)]),
      forged((next) => [...next.slice(0, 3), String(Number(next[3]) + HOUR), next[4]!]),
      forged((next) => next.slice(0, 4)),
      forged((next) => [...next, 'more']),
      `${origin}/v1/downloads/nonsense`,
    ]
    for (const url of wrong) {
      const answer = await download(url)
      expect(answer.status).toBe(404)
      expect(await answer.text()).toBe('')
      expect(answer.headers.get('cache-control')).toBe('no-store')
    }

    clock.now += DASHBOARD_INBOUND_DOWNLOAD_TTL_MS - 1
    expect((await download(good)).status).toBe(200)
    clock.now += 1
    const late = await download(good)
    expect(late.status).toBe(410)
    expect(await late.text()).toBe('')
    expect(late.headers.get('cache-control')).toBe('no-store')
    const [fresh, second] = (await attachments(id)).body.data.map((file: any) => file.downloadUrl as string)
    expect(fresh).not.toBe(good)
    expect((await download(fresh)).status).toBe(200)

    await files.remove([inboundFileKeyOf(WORKSPACE, id, secret.id)])
    expect((await download(fresh)).status).toBe(404)
    expect((await download(second)).status).toBe(200)
    await store.remove('inbound', WORKSPACE, id)
    expect((await download(second)).status).toBe(404)
  })

  test('reads the link of another workspace with no method, and writes no log for a download', async () => {
    const { linked, held, arrive, attachments, attachment, download, call, store, files, ports } = world()
    await linked()
    const id = await arrive('ours', [held('ours.pdf', 40)])
    const theirs: DashboardInboundRow = {
      ...((await store.get('inbound', WORKSPACE, id)) as DashboardInboundRow),
      id: 'in_theirs',
      workspaceId: 'ws_other',
      attachments: [
        {
          id: 'att_theirs_0',
          filename: 'theirs.pdf',
          mimeType: 'application/pdf',
          size: 4,
          state: 'stored',
          key: inboundFileKeyOf('ws_other', 'in_theirs', 'att_theirs_0'),
          link: null,
          expiresAt: null,
          attempts: 0,
        },
      ],
    }
    await store.put('inbound', theirs)
    await files.put(theirs.attachments[0]!.key!, new Uint8Array([1, 2, 3, 4]), 'application/pdf')
    expect((await attachments('in_theirs')).status).toBe(404)
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_INBOUND_EMAIL, { id: 'in_theirs' }))).status).toBe(404)
    expect((await attachment(id, 'att_theirs_0')).status).toBe(404)

    const key = (await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Backend', access: 'full' })).body.token as string
    const logs = async () => (await store.list('logs', { workspaceId: WORKSPACE, limit: 100, offset: 0 })).total
    const requests = async () => (await store.get('workspaces', WORKSPACE, WORKSPACE))?.usage.requests
    const url = (await attachments(id, key)).body.data[0].downloadUrl as string
    const before = { logs: await logs(), requests: await requests() }
    const answer = await download(url, key)
    expect(answer.status).toBe(200)
    expect(await bytesOf(answer)).toEqual(fakeInboundBytes(40))
    expect(await logs()).toBe(before.logs)
    expect(await requests()).toBe(before.requests)
    expect(ports.apiUrl).toBe(API)
  })

  test('keeps the files of received mail from a test key and from a key that only sends', async () => {
    const { linked, held, arrive, attachments, call } = world()
    await linked()
    const id = await arrive('closed', [held('contract.pdf', 30)])
    const sandbox = (await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Sandbox', mode: 'test' })).body.token as string
    const sender = (await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Sender', access: 'sending' })).body.token as string
    const full = (await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Backend', access: 'full' })).body.token as string
    for (const token of [sandbox, sender]) {
      const refused = await attachments(id, token)
      expect(refused.status).toBe(403)
      expect(JSON.stringify(refused.body)).not.toContain('contract')
      expect(JSON.stringify(refused.body)).not.toContain('downloads')
    }
    const allowed = await attachments(id, full)
    expect(allowed.status).toBe(200)
    expect(allowed.body.data[0].downloadUrl).toContain('/v1/downloads/')
  })

  test('tells an endpoint about the files of received mail, in both formats', async () => {
    const { linked, held, fileOf, arrive, call, posts, platformFiles } = world()
    await linked()
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/native', events: ['email.received'] })
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/resend', events: ['email.received'], format: 'resend' })
    platformFiles.refuse(`${PLATFORM_FILES}later.pdf`, 503)
    const id = await arrive('told', [held('one.pdf', 50), fileOf('later.pdf', 60)])

    const native = JSON.parse(posts.find((post) => post.url.endsWith('/native'))!.body)
    expect(native).toMatchObject({
      type: 'email.received',
      data: {
        id,
        from: 'grace@sender.test',
        to: 'support@in.acme.test',
        subject: 'Files of told',
        attachments: [
          { id: inboundFileIdOf(id, 0), filename: 'one.pdf', mimeType: 'application/pdf', size: 50 },
          { id: inboundFileIdOf(id, 1), filename: 'later.pdf', mimeType: 'application/pdf', size: 60 },
        ],
      },
    })
    expect(Object.keys(native.data.attachments[0]).toSorted()).toEqual([
      'contentId',
      'disposition',
      'filename',
      'id',
      'mimeType',
      'size',
    ])

    const resend = JSON.parse(posts.find((post) => post.url.endsWith('/resend'))!.body)
    expect(resend.type).toBe('email.received')
    expect(resend.data).toMatchObject({
      email_id: id,
      from: 'grace@sender.test',
      to: ['support@in.acme.test'],
      received_for: ['support@in.acme.test'],
      subject: 'Files of told',
    })
    expect(resend.data.attachments).toEqual([
      { id: inboundFileIdOf(id, 0), filename: 'one.pdf', content_type: 'application/pdf', content_disposition: null, content_id: null },
      { id: inboundFileIdOf(id, 1), filename: 'later.pdf', content_type: 'application/pdf', content_disposition: null, content_id: null },
    ])
    expect(JSON.stringify(posts.map((post) => post.body))).not.toContain('files.platform.test')
  })

  test('spells the attachments of a received email the way Resend does', async () => {
    const { linked, held, fileOf, arrive, call, platformFiles, clock, download } = world()
    await linked()
    platformFiles.refuse(`${PLATFORM_FILES}later.pdf`, 503)
    const id = await arrive('dialect', [held('one.pdf', 50), fileOf('later.pdf', 60)])
    const base = `${API_PATHS.DASHBOARD_RESEND}/emails/receiving`
    const first = inboundFileIdOf(id, 0)

    const one = await call('GET', `${base}/${id}`)
    expect(one.body.attachments).toEqual([
      { id: first, filename: 'one.pdf', content_type: 'application/pdf', content_disposition: null, content_id: null, size: 50 },
      { id: inboundFileIdOf(id, 1), filename: 'later.pdf', content_type: 'application/pdf', content_disposition: null, content_id: null, size: 60 },
    ])
    const listed = await call('GET', base)
    expect(listed.body.data.find((entry: any) => entry.id === id).attachments).toEqual(one.body.attachments)

    const files = await call('GET', `${base}/${id}/attachments`)
    expect(files.status).toBe(200)
    expect(files.body).toMatchObject({ object: 'list', has_more: false })
    expect(files.body.data[0]).toEqual({
      id: first,
      filename: 'one.pdf',
      size: 50,
      content_type: 'application/pdf',
      content_disposition: null,
      content_id: null,
      download_url: files.body.data[0].download_url,
      expires_at: new Date(clock.now + DASHBOARD_INBOUND_DOWNLOAD_TTL_MS).toISOString(),
    })
    expect(files.body.data[1]).toMatchObject({ filename: 'later.pdf', download_url: null, expires_at: null })
    expect(await bytesOf(await download(files.body.data[0].download_url))).toEqual(fakeInboundBytes(50))

    const single = await call('GET', `${base}/${id}/attachments/${first}`)
    expect(single.status).toBe(200)
    expect(single.body).toEqual({ object: 'attachment', ...files.body.data[0] })
    const missing = await call('GET', `${base}/${id}/attachments/att_nope_9`)
    expect(missing.status).toBe(404)
    expect(missing.body).toMatchObject({ statusCode: 404, name: 'not_found' })
    expect((await call('GET', `${base}/in_nope/attachments`)).body).toMatchObject({ statusCode: 404, name: 'not_found' })
  })

  test('answers the official Resend SDK when it asks for the attachments', async () => {
    const { linked, held, arrive, call, app } = world()
    await linked()
    const id = await arrive('sdk', [held('one.pdf', 50)])
    const key = (await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Backend', access: 'full' })).body.token as string
    const real = globalThis.fetch
    globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) =>
      Promise.resolve(app.fetch(new Request(input, init), ENV))) as typeof fetch
    try {
      const resend = new Resend(key, { baseUrl: `${ORIGIN}${API_PATHS.DASHBOARD_RESEND}` })
      const read = await resend.emails.receiving.get(id)
      expect(read.error).toBeNull()
      expect(read.data!.attachments).toEqual([
        { id: inboundFileIdOf(id, 0), filename: 'one.pdf', content_type: 'application/pdf', content_disposition: null, content_id: null, size: 50 },
      ])
      const listed = await resend.emails.receiving.attachments.list({ emailId: id })
      expect(listed.error).toBeNull()
      expect(listed.data).toMatchObject({ object: 'list', has_more: false })
      const [file] = listed.data!.data
      expect(file).toMatchObject({ id: inboundFileIdOf(id, 0), filename: 'one.pdf', size: 50, content_type: 'application/pdf' })
      const one = await resend.emails.receiving.attachments.get({ emailId: id, id: file!.id })
      expect(one.error).toBeNull()
      expect(one.data).toMatchObject({ object: 'attachment', id: file!.id, filename: 'one.pdf' })
      const fetched = await fetch(one.data!.download_url)
      expect(fetched.status).toBe(200)
      expect(await bytesOf(fetched)).toEqual(fakeInboundBytes(50))
      const none = await resend.emails.receiving.attachments.get({ emailId: id, id: 'att_nope_9' })
      expect(none.error).toMatchObject({ statusCode: 404, name: 'not_found' })
    } finally {
      globalThis.fetch = real
    }
  })

  test('removes the files of a workspace that is closed, and no others', async () => {
    const { linked, held, arrive, attachments, download, store, files, ports } = world()
    await linked()
    const id = await arrive('closing', [held('one.pdf', 50), held('two.pdf', 60)])
    const url = (await attachments(id)).body.data[0].downloadUrl as string
    const kept = inboundFileKeyOf('ws_other', 'in_theirs', 'att_theirs_0')
    await files.put(kept, new Uint8Array([1, 2, 3]), 'application/pdf')
    await files.put(`inbound/${WORKSPACE}x/in_1/att_1_0`, new Uint8Array([4]), 'application/pdf')
    expect(await files.get(inboundFileKeyOf(WORKSPACE, id, inboundFileIdOf(id, 1)))).not.toBeNull()

    const workspace = (await store.get('workspaces', WORKSPACE, WORKSPACE))!
    await store.put('workspaces', { ...workspace, plan: { ...workspace.plan, id: DASHBOARD_FREE_PLAN.id } })
    const closed = await closeWorkspace({ actor: ownerOf(WORKSPACE), store, ports }, { confirm: workspace.name })
    expect(closed).toMatchObject({ object: 'workspace', deleted: true })

    expect(await files.get(inboundFileKeyOf(WORKSPACE, id, inboundFileIdOf(id, 0)))).toBeNull()
    expect(await files.get(inboundFileKeyOf(WORKSPACE, id, inboundFileIdOf(id, 1)))).toBeNull()
    expect(await files.removeUnder(inboundFilesPrefixOf(WORKSPACE))).toBe(0)
    expect(await files.get(kept)).not.toBeNull()
    expect(await files.get(`inbound/${WORKSPACE}x/in_1/att_1_0`)).not.toBeNull()
    expect(await store.get('inbound', WORKSPACE, id)).toBeNull()
    expect((await download(url)).status).toBe(404)
  })

  test('removes a copy that lands after its email is gone', async () => {
    const { linked, held, arrive, store, files, tick } = world()
    await linked()
    const id = await arrive('gone', [held('big.bin', DASHBOARD_INBOUND_FIRST_BYTES + 1)])
    const key = inboundFileKeyOf(WORKSPACE, id, inboundFileIdOf(id, 0))
    const real = store.replace.bind(store)
    store.replace = (async (collection: any, row: any, when: any) => {
      if (collection === 'inbound') await store.remove('inbound', row.workspaceId, row.id)
      return real(collection, row, when)
    }) as typeof store.replace
    expect(await tick()).toBe(1)
    expect(await files.get(key)).toBeNull()
    expect(await store.get('inbound', WORKSPACE, id)).toBeNull()
  })

  test('a file removed at the moment its copy lands stays removed, and the others are kept', async () => {
    const { linked, held, arrive, store, files, tick, call } = world()
    await linked()
    const id = await arrive('crossed', [
      held('private.bin', DASHBOARD_INBOUND_FIRST_BYTES + 1),
      held('public.bin', DASHBOARD_INBOUND_FIRST_BYTES + 2),
    ])
    const [first, second] = [inboundFileIdOf(id, 0), inboundFileIdOf(id, 1)]
    const real = store.replace.bind(store)
    let crossed = false
    store.replace = (async (collection: any, row: any, when: any) => {
      if (collection === 'inbound' && !crossed) {
        crossed = true
        const path = fillPath(API_PATHS.DASHBOARD_INBOUND_EMAIL, { id })
        expect((await call('PATCH', path, { removeAttachments: [first] })).status).toBe(200)
      }
      return real(collection, row, when)
    }) as typeof store.replace
    await tick()
    expect(crossed).toBe(true)
    const states = (await store.get('inbound', WORKSPACE, id))?.attachments.map((file: any) => [file.id, file.state])
    expect(states).toEqual([
      [first, 'removed'],
      [second, 'stored'],
    ])
    expect(await files.get(inboundFileKeyOf(WORKSPACE, id, first))).toBeNull()
    expect(await files.get(inboundFileKeyOf(WORKSPACE, id, second))).not.toBeNull()
  })

  test('reads an email from before files were kept: every file has an id and is not kept', async () => {
    const { linked, call, attachments, attachment, store, tick, clock } = world()
    await linked()
    await store.put('inbound', {
      id: 'in_0a1b2c',
      workspaceId: WORKSPACE,
      createdAt: clock.now,
      updatedAt: clock.now,
      from: 'grace@example.com',
      fromName: 'Grace',
      to: 'support@in.acme.test',
      subject: 'From before',
      text: 'Attached.',
      html: null,
      truncated: false,
      spam: false,
      size: 120,
      domain: 'in.acme.test',
      messageId: '<before@example.com>',
      providerId: 'rm_before',
      attachments: [
        { filename: 'old.pdf', mimeType: 'application/pdf', size: 10 },
        { filename: 'older.png', mimeType: 'image/png', size: 20 },
      ],
    })
    const read = await call('GET', fillPath(API_PATHS.DASHBOARD_INBOUND_EMAIL, { id: 'in_0a1b2c' }))
    expect(read.status).toBe(200)
    const before = { reason: 'It arrived before files were kept.', contentId: null, disposition: null }
    expect(read.body.files).toEqual([
      { id: 'att_0a1b2c_0', filename: 'old.pdf', mimeType: 'application/pdf', size: 10, state: 'not_kept', ...before },
      { id: 'att_0a1b2c_1', filename: 'older.png', mimeType: 'image/png', size: 20, state: 'not_kept', ...before },
    ])
    const listed = await call('GET', `${API_PATHS.DASHBOARD_INBOUND}?q=${encodeURIComponent('From before')}`)
    expect(listed.body.data[0].files).toEqual(read.body.files)
    const files = await attachments('in_0a1b2c')
    expect(files.status).toBe(200)
    expect(files.body.data).toEqual(
      read.body.files.map((file: any) => ({ object: 'attachment', ...file, downloadUrl: null, inlineUrl: null, expiresAt: null })),
    )
    expect((await attachment('in_0a1b2c', 'att_0a1b2c_1')).body.filename).toBe('older.png')
    const dialect = await call('GET', `${API_PATHS.DASHBOARD_RESEND}/emails/receiving/in_0a1b2c`)
    expect(dialect.body.attachments.map((file: any) => file.id)).toEqual(['att_0a1b2c_0', 'att_0a1b2c_1'])
    expect(await tick()).toBe(0)
    expect(Object.keys((await store.get('inbound', WORKSPACE, 'in_0a1b2c'))!.attachments[0]!)).toEqual(['filename', 'mimeType', 'size'])
  })
})

describe('what the header of a download says', () => {
  test('names a file so that no browser reads more into it', () => {
    const named = (name: string) => inboundDispositionOf(name, 'attachment')
    expect(named('')).toBe(`attachment; filename="attachment"; filename*=UTF-8''attachment`)
    expect(named('   ')).toBe(`attachment; filename="attachment"; filename*=UTF-8''attachment`)
    expect(named("it's (1)*.txt")).toBe(
      `attachment; filename="it's (1)*.txt"; filename*=UTF-8''it%27s%20%281%29%2A.txt`,
    )
    expect(named('a\\b/c.txt')).toBe(`attachment; filename="a_b_c.txt"; filename*=UTF-8''a_b_c.txt`)
    expect(named('\u202egpj.exe')).toBe(`attachment; filename="gpj.exe"; filename*=UTF-8''gpj.exe`)
    expect(named('\uD83D')).toBe('attachment; filename="_"')
    expect(named('x'.repeat(400)).length).toBeLessThan(600)
    expect(inboundDispositionOf('logo.png', 'inline')).toBe(
      `inline; filename="logo.png"; filename*=UTF-8''logo.png`,
    )
  })

  test('takes a media type only when it is one, without its parameters', () => {
    expect(inboundMediaTypeOf('Application/PDF')).toBe('application/pdf')
    expect(inboundMediaTypeOf('text/html; charset=utf-8')).toBe('text/html')
    expect(inboundMediaTypeOf('application/vnd.ms-excel.sheet.macroEnabled.12')).toBe(
      'application/vnd.ms-excel.sheet.macroenabled.12',
    )
    expect(inboundMediaTypeOf('')).toBe('application/octet-stream')
    expect(inboundMediaTypeOf('pdf')).toBe('application/octet-stream')
    expect(inboundMediaTypeOf('text/plain\r\nx: 1')).toBe('application/octet-stream')
    expect(inboundMediaTypeOf('text/<script>')).toBe('application/octet-stream')
  })
})

describe('fetching a file from the link of the platform', () => {
  const answered = (answers: Record<string, () => Response>) => {
    const asked: string[] = []
    const get = fileDownload(async (url, init) => {
      asked.push(url)
      expect(init.redirect).toBe('manual')
      const answer = answers[url]
      return answer ? answer() : new Response(null, { status: 404 })
    })
    return { asked, get }
  }

  test('asks only a public https address, and checks every hop of a redirect the same way', async () => {
    const { asked, get } = answered({
      'https://files.platform.test/a': () => new Response(new Uint8Array([1, 2, 3])),
      'https://files.platform.test/moved': () => new Response(null, { status: 302, headers: { location: '/a' } }),
      'https://files.platform.test/inside': () =>
        new Response(null, { status: 302, headers: { location: 'https://127.0.0.1/a' } }),
      'https://files.platform.test/loop': () => new Response(null, { status: 302, headers: { location: '/loop' } }),
      'https://files.platform.test/nowhere': () => new Response(null, { status: 302 }),
      'https://files.platform.test/gone': () => new Response('gone', { status: 404 }),
      'https://files.platform.test/empty': () => new Response(null, { status: 204 }),
    })
    for (const url of ['http://files.platform.test/a', 'https://localhost/a', 'https://10.1.2.3/a', 'https://user@files.platform.test/a', 'not an address']) {
      expect(await get(url, 1000)).toEqual({ ok: false, fault: 'address' })
    }
    expect(asked).toEqual([])

    const direct = await get('https://files.platform.test/a', 1000)
    expect(direct.ok && (await fileBytes(direct.body))).toEqual(new Uint8Array([1, 2, 3]))
    const moved = await get('https://files.platform.test/moved', 1000)
    expect(moved.ok && (await fileBytes(moved.body))).toEqual(new Uint8Array([1, 2, 3]))
    expect(await get('https://files.platform.test/inside', 1000)).toEqual({ ok: false, fault: 'address' })
    expect(asked.includes('https://127.0.0.1/a')).toBe(false)
    expect(await get('https://files.platform.test/loop', 1000)).toEqual({ ok: false, fault: 'redirects' })
    expect(asked.filter((url) => url.endsWith('/loop'))).toHaveLength(4)
    expect(await get('https://files.platform.test/nowhere', 1000)).toEqual({ ok: false, fault: 'unreachable' })
    expect(await get('https://files.platform.test/gone', 1000)).toEqual({ ok: false, fault: 'refused' })
    expect(await get('https://files.platform.test/empty', 1000)).toEqual({ ok: false, fault: 'empty' })
  })

  test('gives up on a link that takes longer than it is given, and on one that does not answer', async () => {
    const stand = fakeInboundFiles()
    stand.stall('https://files.platform.test/slow')
    expect(await stand.downloadFile('https://files.platform.test/slow', 20)).toEqual({ ok: false, fault: 'slow' })
    const down = fileDownload(async () => {
      throw new TypeError('fetch failed')
    })
    expect(await down('https://files.platform.test/a', 1000)).toEqual({ ok: false, fault: 'unreachable' })
  })
})

describe('where the files are kept, given a stream', () => {
  const streamOf = (...chunks: number[][]): ReadableStream<Uint8Array> =>
    new ReadableStream<Uint8Array>({
      start: (controller) => {
        for (const chunk of chunks) controller.enqueue(new Uint8Array(chunk))
        controller.close()
      },
    })

  afterEach(() => {
    Reflect.deleteProperty(globalThis, 'FixedLengthStream')
  })

  test('keeps a stream in memory only when it is as long as it was said to be', async () => {
    const files = memoryFiles()
    await files.put('a', streamOf([1, 2], [3]), 'text/plain', 3)
    expect(await files.get('a')).toMatchObject({ type: 'text/plain', size: 3 })
    expect((await files.get('a'))?.body).toEqual(new Uint8Array([1, 2, 3]))
    await expect(files.put('short', streamOf([1, 2]), 'text/plain', 3)).rejects.toThrow()
    await expect(files.put('long', streamOf([1, 2], [3, 4]), 'text/plain', 3)).rejects.toThrow()
    expect(await files.get('short')).toBeNull()
    expect(await files.get('long')).toBeNull()
    await files.put('unmeasured', streamOf([9, 9]), 'text/plain')
    expect((await files.get('unmeasured'))?.size).toBe(2)
  })

  test('removes everything under a prefix and nothing beside it', async () => {
    const files = memoryFiles()
    for (const key of ['inbound/ws_1/in_a/att_a_0', 'inbound/ws_1/in_b/att_b_0', 'inbound/ws_10/in_c/att_c_0', 'img_1.png']) {
      await files.put(key, new Uint8Array([1]), 'text/plain')
    }
    expect(await files.removeUnder(inboundFilesPrefixOf('ws_1'))).toBe(2)
    expect(await files.get('inbound/ws_1/in_a/att_a_0')).toBeNull()
    expect(await files.get('inbound/ws_10/in_c/att_c_0')).not.toBeNull()
    expect(await files.get('img_1.png')).not.toBeNull()
  })

  const bucketOf = (pages: string[][] = []) => {
    const puts: { key: string; value: unknown; bytes: DashboardBytes | null }[] = []
    const lists: unknown[] = []
    const deleted: string[][] = []
    const bucket: DashboardBucket = {
      put: async (key, value) => {
        const bytes = value instanceof ReadableStream ? await fileBytes(value) : value
        puts.push({ key, value, bytes })
      },
      get: async () => null,
      delete: async (keys) => {
        deleted.push(keys)
      },
      list: async (options) => {
        lists.push(options)
        const at = Number(options.cursor ?? 0)
        const more = at + 1 < pages.length
        return {
          objects: (pages[at] ?? []).map((key) => ({ key })),
          truncated: more,
          ...(more ? { cursor: String(at + 1) } : {}),
        }
      },
    }
    return { bucket, puts, lists, deleted }
  }

  test('hands a bucket the stream itself where the runtime has no fixed length stream', async () => {
    const { bucket, puts } = bucketOf()
    const files = bucketFiles(bucket)
    await files.put('a', streamOf([1, 2], [3]), 'application/pdf', 3)
    expect(puts[0]!.value).toBeInstanceOf(ReadableStream)
    expect(puts[0]!.bytes).toEqual(new Uint8Array([1, 2, 3]))
    await expect(files.put('short', streamOf([1]), 'application/pdf', 3)).rejects.toThrow()
    await files.put('unmeasured', streamOf([7, 7]), 'application/pdf')
    expect(puts.at(-1)!.value).toEqual(new Uint8Array([7, 7]))
  })

  test('gives a bucket a stream of a known length where the runtime has one', async () => {
    const made: number[] = []
    class Fixed {
      readable: ReadableStream<Uint8Array>
      writable: WritableStream<Uint8Array>
      constructor(size: number) {
        made.push(size)
        let seen = 0
        const pipe = new TransformStream<Uint8Array, Uint8Array>({
          transform: (chunk, controller) => {
            seen += chunk.byteLength
            if (seen > size) throw new TypeError('too long')
            controller.enqueue(chunk)
          },
          flush: () => {
            if (seen !== size) throw new TypeError('too short')
          },
        })
        this.readable = pipe.readable
        this.writable = pipe.writable
      }
    }
    Reflect.set(globalThis, 'FixedLengthStream', Fixed)
    const { bucket, puts } = bucketOf()
    const files = bucketFiles(bucket)
    await files.put('a', streamOf([1, 2], [3]), 'application/pdf', 3)
    expect(made).toEqual([3])
    expect(puts[0]!.bytes).toEqual(new Uint8Array([1, 2, 3]))
    await expect(files.put('short', streamOf([1]), 'application/pdf', 3)).rejects.toThrow()
    await expect(files.put('long', streamOf([1, 2, 3, 4]), 'application/pdf', 3)).rejects.toThrow()
    await files.put('bytes', new Uint8Array([5]), 'application/pdf')
    expect(made).toHaveLength(3)
  })

  test('lists a prefix page by page and deletes what each page holds', async () => {
    const { bucket, lists, deleted } = bucketOf([['k1', 'k2'], ['k3'], []])
    const files = bucketFiles(bucket)
    expect(await files.removeUnder('inbound/ws_1/')).toBe(3)
    expect(lists).toEqual([{ prefix: 'inbound/ws_1/' }, { prefix: 'inbound/ws_1/', cursor: '1' }, { prefix: 'inbound/ws_1/', cursor: '2' }])
    expect(deleted).toEqual([['k1', 'k2'], ['k3']])
  })
})

describe('the migration that lets the schedule find received mail', () => {
  test('puts received mail into the index of what is due, and claims use it', () => {
    const db = sqliteD1()
    expect(claimPlanOf(db, 'inbound')).toContain('dashboard_rows_due')
    expect(claimPlanOf(db, 'inbound')).not.toContain('SCAN dashboard_rows')
    const index = db.raw
      .query("SELECT sql FROM sqlite_master WHERE type = 'index' AND name = 'dashboard_rows_due'")
      .get() as { sql: string }
    expect(index.sql).toContain("'inbound'")
    expect(index.sql).toContain("'notices'")
  })
})
