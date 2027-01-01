import { beforeEach, describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_FREE_PLAN } from '#api/constants/dashboard-defaults'
import { DASHBOARD_IMAGE_REASONS } from '#api/constants/dashboard-images'
import {
  DASHBOARD_INBOUND_BODY_REASONS,
  DASHBOARD_INBOUND_DOWNLOAD_TTL_MS,
  DASHBOARD_INBOUND_FILE_REASONS,
  DASHBOARD_INBOUND_FIRST_BYTES,
  DASHBOARD_INBOUND_REMOVED_REASON,
  DASHBOARD_INBOUND_RETRY_MS,
} from '#api/constants/dashboard-inbound'
import { DASHBOARD_STORAGE_IMAGES_PER_STEP } from '#api/constants/dashboard-storage'
import { fillPath } from '#api/constants/paths'
import { memoryFiles } from '#api/lib/dashboard/files'
import {
  copyDueInboundFiles,
  inboundFileIdOf,
  inboundFileKeyOf,
} from '#api/lib/dashboard/inbound-files'
import { inboundPartsFit, inboundPartsOf } from '#api/lib/dashboard/inbound-parts'
import { dashboardPlatform } from '#api/lib/dashboard/platform'
import { dashboardPorts, platformPortsOf, vaultOf } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { storageKept } from '#api/lib/dashboard/storage'
import { measureStorage } from '#api/lib/dashboard/storage-measure'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { closeWorkspace } from '#api/lib/dashboard/workspace-close'
import { inboundCidOf, inboundImageResolver } from '#api/lib/inbound-images'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { fakeImageBytes, fakeImages } from '#api/testing/fake-images'
import { fakeInboundBytes, fakeInboundFiles } from '#api/testing/fake-inbound-files'
import { fakePlatform } from '#api/testing/fake-platform'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardActor,
  DashboardEnv,
  DashboardInboundRow,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardInboundFile } from '#api/types/interfaces/dashboard-inbound'
import type { DashboardBytes } from '#api/types/types/dashboard-images'

const ORIGIN = 'http://localhost'
const API = 'https://api.opensend.test'
const OWNER = 'nm_live_owner'
const WORKSPACE = 'ws_demo'
const SECRET = 'a secret that is long enough to seal with'
const HOUR = 3_600_000
const FILES_AT = 'https://files.platform.test/'
const RAW_AT = 'https://files.platform.test/raw/'
const ENV: DashboardEnv = {
  DASHBOARD_DEMO: 'on',
  COOKIE_DOMAIN: 'localhost',
  NEXTMAIL_API_KEY: OWNER,
  NEXTMAIL_API_URL: 'https://platform.test',
  API_URL: API,
  AUTH_SECRET: SECRET,
}
const PDF = new TextEncoder().encode('%PDF-1.4 not an image at all')
const TEXT = 'See attached, café.'
const HTML = '<p>See attached, café.</p>'
const BODY = new TextEncoder().encode(`${TEXT}${HTML}`).byteLength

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

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(Date.now())),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(Date.now())),
}

let makeStore = STORES.memory!

const mimeOf = (lines: string[]): DashboardBytes => new TextEncoder().encode(lines.join('\r\n'))

const OUTLOOK = mimeOf([
  'From: Grace <grace@sender.test>',
  'Content-Type: multipart/mixed; boundary="outer"',
  '',
  '--outer',
  'Content-Type: multipart/related; boundary="rel"',
  '',
  '--rel',
  'Content-Type: text/html; charset=utf-8',
  '',
  '<p>Hello <img src="cid:logo@acme"></p>',
  '--rel',
  'Content-Type: image/png; name="logo.png"',
  'Content-Disposition: inline; filename="logo.png"',
  'Content-ID: <logo@acme>',
  'Content-Transfer-Encoding: base64',
  '',
  'iVBORw0KGgo=',
  '--rel--',
  '--outer',
  'Content-Type: application/pdf; name="report.pdf"',
  'Content-Disposition: attachment; filename="report.pdf"',
  '',
  'JVBERi0=',
  '--outer--',
])

const world = () => {
  const store = makeStore()
  const api = fakePlatform(OWNER, Date.now)
  const clock = { now: Date.now() }
  const posts: { url: string; body: string }[] = []
  const files = memoryFiles()
  const platformFiles = fakeInboundFiles()
  const images = fakeImages()
  const base: DashboardPorts = {
    ...dashboardPorts(),
    now: () => clock.now,
    post: async (url, body) => {
      posts.push({ url, body })
      return { status: 200 }
    },
    files,
    download: images.download,
    downloadFile: platformFiles.downloadFile,
    vault: vaultOf(SECRET),
    lookup: async () => [],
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
  const call = async (method: string, path: string, body?: unknown, token?: string) => {
    const answer = await app.fetch(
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
    return { status: answer.status, body: (await answer.json()) as any }
  }
  const open = (url: string) => app.fetch(new Request(url), ENV)
  const linked = async () => {
    const made = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'in.acme.test' })
    expect(made.status).toBe(200)
  }
  const fileOf = (name: string, size: number, more: Record<string, unknown> = {}) => ({
    id: `part-${name}`,
    filename: name,
    mimeType: 'application/pdf',
    size,
    url: `${FILES_AT}${name}`,
    expiresAt: new Date(clock.now + HOUR).toISOString(),
    ...more,
  })
  const held = (name: string, bytes: DashboardBytes, more: Record<string, unknown> = {}) => {
    platformFiles.hold(`${FILES_AT}${name}`, bytes)
    return fileOf(name, bytes.byteLength, more)
  }
  const arrive = async (
    name: string,
    attachments: unknown[],
    html = HTML,
    raw?: Record<string, unknown>,
  ): Promise<string> => {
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
        size: 4096,
        spam: false,
        content: { text: TEXT, html, truncated: false, attachments },
        ...(raw ? { raw } : {}),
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
    const listed = await call(
      'GET',
      `${API_PATHS.DASHBOARD_INBOUND}?q=${encodeURIComponent(`Files of ${name}`)}`,
    )
    return listed.body.data[0].id as string
  }
  const rawOf = (name: string, bytes: DashboardBytes, more: Record<string, unknown> = {}) => {
    platformFiles.hold(`${RAW_AT}${name}`, bytes)
    return {
      url: `${RAW_AT}${name}`,
      size: bytes.byteLength,
      source: 'original',
      expiresAt: new Date(clock.now + HOUR).toISOString(),
      ...more,
    }
  }
  const email = async (id: string) =>
    (await call('GET', fillPath(API_PATHS.DASHBOARD_INBOUND_EMAIL, { id }))).body
  const attachments = (id: string, token?: string) =>
    call('GET', fillPath(API_PATHS.DASHBOARD_INBOUND_ATTACHMENTS, { id }), undefined, token)
  const update = (id: string, removeAttachments: string[], token?: string) =>
    call('PATCH', fillPath(API_PATHS.DASHBOARD_INBOUND_EMAIL, { id }), { removeAttachments }, token)
  const remove = (id: string, token?: string) =>
    call('DELETE', fillPath(API_PATHS.DASHBOARD_INBOUND_EMAIL, { id }), undefined, token)
  const row = async (id: string) =>
    (await store.get('inbound', WORKSPACE, id)) as DashboardInboundRow
  const workspace = async () => (await store.get('workspaces', WORKSPACE, WORKSPACE))!
  const used = async () => (await workspace()).usage.storage ?? 0
  const roomLeft = async (room: number) => {
    const limit = (await workspace()).plan.limits.storage ?? 0
    await store.adjust('workspaces', WORKSPACE, WORKSPACE, {
      at: clock.now,
      set: { 'usage.storage': limit - room },
    })
  }
  const keyOf = async (name: string) =>
    (await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name, access: 'full' })).body.token as string
  const tick = () => copyDueInboundFiles(store, ports)
  return {
    store, ports, clock, posts, files, platformFiles, images, call, open, linked, fileOf, held,
    arrive, rawOf, email, attachments, update, remove, row, workspace, used, roomLeft, keyOf, tick,
  }
}

describe.each(Object.keys(STORES))('received mail on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('deletes one file: its bytes go, its entry stays as removed and its storage comes back', async () => {
    const { linked, held, arrive, email, attachments, update, row, files, used, open } = world()
    await linked()
    const before = await used()
    const id = await arrive('one', [held('report.pdf', fakeInboundBytes(1200)), held('notes.pdf', fakeInboundBytes(300))])
    expect(await used()).toBe(before + BODY + 1500)
    const [report, notes] = (await attachments(id)).body.data
    expect(report).toMatchObject({ object: 'attachment', state: 'stored', reason: null })

    const done = await update(id, [report.id])
    expect(done.status).toBe(200)
    expect(done.body.files[0]).toMatchObject({ id: report.id, state: 'removed', reason: DASHBOARD_INBOUND_REMOVED_REASON })
    expect(done.body.files[1]).toMatchObject({ id: notes.id, state: 'stored' })
    expect(await files.get(inboundFileKeyOf(WORKSPACE, id, report.id))).toBeNull()
    expect((await open(report.downloadUrl)).status).toBe(404)
    expect((await row(id)).attachments[0]).toMatchObject({ state: 'removed', key: null, link: null })
    expect(await used()).toBe(before + BODY + 300)
    expect((await email(id)).files[0].state).toBe('removed')

    const again = await update(id, [report.id])
    expect(again.status).toBe(200)
    expect(await used()).toBe(before + BODY + 300)

    const unknown = await update(id, [notes.id, 'att_nope_9'])
    expect(unknown.status).toBe(404)
    expect(unknown.body.error.message).toContain('att_nope_9')
    expect((await email(id)).files[1].state).toBe('stored')
    expect((await update(id, [])).status).toBe(422)
    expect((await update('in_nope', [notes.id])).status).toBe(404)
  })

  test('deletes a file that still waits, and a copy that lands later does not bring it back', async () => {
    const { linked, fileOf, arrive, update, row, files, platformFiles, clock, tick, used } = world()
    await linked()
    const before = await used()
    platformFiles.refuse(`${FILES_AT}late.pdf`, 503)
    const id = await arrive('late', [fileOf('late.pdf', 900)])
    const file = (await row(id)).attachments[0]!
    expect(file.state).toBe('pending')

    expect((await update(id, [file.id!])).body.files[0].state).toBe('removed')
    platformFiles.hold(`${FILES_AT}late.pdf`, fakeInboundBytes(900))
    clock.now += DASHBOARD_INBOUND_RETRY_MS[0]! + 1
    await tick()
    expect((await row(id)).attachments[0]).toMatchObject({ state: 'removed', key: null })
    expect(await files.get(inboundFileKeyOf(WORKSPACE, id, file.id!))).toBeNull()
    expect(await used()).toBe(before + BODY)
  })

  test('deletes a received email with every file it kept, and gives the storage back', async () => {
    const { linked, held, arrive, attachments, remove, call, files, used, workspace, open } = world()
    await linked()
    const before = await used()
    const id = await arrive('gone', [held('a.pdf', fakeInboundBytes(400)), held('b.pdf', fakeInboundBytes(500))])
    const received = (await workspace()).usage.received
    const links = (await attachments(id)).body.data
    expect(await used()).toBe(before + BODY + 900)

    const done = await remove(id)
    expect(done.status).toBe(200)
    expect(done.body).toEqual({ object: 'inbound_email', id, deleted: true })
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_INBOUND_EMAIL, { id }))).status).toBe(404)
    for (const file of links) {
      expect(await files.get(inboundFileKeyOf(WORKSPACE, id, file.id))).toBeNull()
      expect((await open(file.downloadUrl)).status).toBe(404)
    }
    expect(await used()).toBe(before)
    expect((await workspace()).usage.received).toBe(received)
    expect((await remove(id)).status).toBe(404)
  })

  test('lets only a key that may write received mail delete it, and never a test key', async () => {
    const { linked, held, arrive, update, remove, call } = world()
    await linked()
    const id = await arrive('guarded', [held('c.pdf', fakeInboundBytes(10))])
    const sender = (await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Sender', access: 'sending' })).body.token as string
    const sandbox = (await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Sandbox', mode: 'test' })).body.token as string
    for (const token of [sender, sandbox]) {
      expect((await update(id, [inboundFileIdOf(id, 0)], token)).status).toBe(403)
      expect((await remove(id, token)).status).toBe(403)
    }
    const full = (await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Backend', access: 'full' })).body.token as string
    expect((await update(id, [inboundFileIdOf(id, 0)], full)).status).toBe(200)
    expect((await remove(id, full)).status).toBe(200)
  })

  test('counts a stored file once, and keeps no new file once the storage is full', async () => {
    const { linked, held, arrive, email, roomLeft, used, workspace, tick, files, store, ports } = world()
    await linked()
    await roomLeft(1000)
    const limit = (await workspace()).plan.limits.storage!
    const id = await arrive('full', [held('fits.pdf', fakeInboundBytes(600)), held('over.pdf', fakeInboundBytes(600))])
    const read = await email(id)
    expect(read.files[0]).toMatchObject({ state: 'stored', reason: null })
    expect(read.files[1]).toMatchObject({
      state: 'not_kept',
      reason: DASHBOARD_INBOUND_FILE_REASONS.storage_full,
    })
    expect(await used()).toBe(limit - 400 + BODY)
    expect(await files.get(inboundFileKeyOf(WORKSPACE, id, read.files[1].id))).toBeNull()
    await tick()
    expect((await email(id)).files[1].state).toBe('not_kept')
    expect(await files.get(inboundFileKeyOf(WORKSPACE, id, read.files[0].id))).not.toBeNull()
    const again = await storageKept(store, ports.now(), WORKSPACE, {
      id: read.files[0].id,
      key: inboundFileKeyOf(WORKSPACE, id, read.files[0].id),
      size: 600,
    })
    expect(again).toBe(false)
    expect(await used()).toBe(limit - 400 + BODY)
  })

  test('counts the text and HTML of a received email, keeps neither once the storage is full, and gives them back when it goes', async () => {
    const { linked, held, arrive, email, remove, used, roomLeft, workspace, row, store, ports } = world()
    await linked()
    const before = await used()
    const kept = await arrive('kept', [])
    expect(await used()).toBe(before + BODY)
    expect(await email(kept)).toMatchObject({ text: TEXT, html: HTML, bodyReason: null })
    expect(await store.get('stored_files', WORKSPACE, kept)).toMatchObject({ id: kept, size: BODY })

    await roomLeft(BODY - 1)
    const limit = (await workspace()).plan.limits.storage!
    const received = (await workspace()).usage.received ?? 0
    const full = await arrive('full', [held('small.pdf', fakeInboundBytes(5))])
    const read = await email(full)
    expect(read).toMatchObject({
      from: 'grace@sender.test',
      to: 'support@in.acme.test',
      subject: 'Files of full',
      text: null,
      html: null,
      bodyReason: DASHBOARD_INBOUND_BODY_REASONS.storage_full,
    })
    expect(read.files).toHaveLength(1)
    expect(read.files[0]).toMatchObject({ filename: 'small.pdf', state: 'stored' })
    expect((await row(full)).bodyCause).toBe('storage_full')
    expect(await store.get('stored_files', WORKSPACE, full)).toBeNull()
    expect((await workspace()).usage.received).toBe(received + 1)
    expect(await used()).toBe(limit - (BODY - 1) + 5)
    expect(await email(kept)).toMatchObject({ text: TEXT, html: HTML, bodyReason: null })

    expect((await remove(full)).status).toBe(200)
    expect((await remove(kept)).status).toBe(200)
    expect(await used()).toBe(limit - (BODY - 1) - BODY)
    expect(await store.get('stored_files', WORKSPACE, kept)).toBeNull()

    const next = await arrive('next', [])
    expect(await email(next)).toMatchObject({ text: TEXT, html: HTML, bodyReason: null })
    expect(await store.get('stored_files', WORKSPACE, next)).toMatchObject({ size: BODY })
    const owned = await workspace()
    await store.put('workspaces', { ...owned, plan: { ...owned.plan, id: DASHBOARD_FREE_PLAN.id } })
    await closeWorkspace({ actor: ownerOf(WORKSPACE), store, ports }, { confirm: owned.name })
    expect(
      (await store.list('stored_files', { workspaceId: WORKSPACE, limit: 10, offset: 0 })).rows,
    ).toEqual([])
  })

  test('counts the copies of images, gives them back when removed, and makes none once full', async () => {
    const { call, used, roomLeft, images } = world()
    const before = await used()
    const size = fakeImageBytes().byteLength
    const added = await call('POST', API_PATHS.DASHBOARD_IMAGES, { url: 'https://cdn.example.com/a.png' })
    expect(added.body.status).toBe('ready')
    expect(await used()).toBe(before + size)
    const content = btoa(String.fromCharCode(...fakeImageBytes()))
    const uploaded = await call('POST', API_PATHS.DASHBOARD_IMAGE_UPLOAD, { name: 'b.png', content })
    expect(uploaded.status).toBe(200)
    expect(await used()).toBe(before + 2 * size)
    expect((await call('POST', API_PATHS.DASHBOARD_IMAGE_UPLOAD, { name: 'c.png', content })).status).toBe(200)
    expect(await used()).toBe(before + 2 * size)

    const removed = await call('DELETE', fillPath(API_PATHS.DASHBOARD_IMAGE, { id: added.body.id }))
    expect(removed.status).toBe(200)
    expect(await used()).toBe(before + size)

    await roomLeft(size - 1)
    const full = await call('POST', API_PATHS.DASHBOARD_IMAGES, { url: 'https://cdn.example.com/d.png' })
    expect(full.body).toMatchObject({ status: 'failed', reason: DASHBOARD_IMAGE_REASONS.full, url: null })
    expect(images.calls).toContain('https://cdn.example.com/d.png')
    await roomLeft(0)
    expect(images.calls.filter((url) => url === 'https://cdn.example.com/e.png')).toEqual([])
    const none = await call('POST', API_PATHS.DASHBOARD_IMAGES, { url: 'https://cdn.example.com/e.png' })
    expect(none.body).toMatchObject({ status: 'failed', reason: DASHBOARD_IMAGE_REASONS.full })
    expect(images.calls.filter((url) => url === 'https://cdn.example.com/e.png')).toEqual([])
    const refused = await call('POST', API_PATHS.DASHBOARD_IMAGE_UPLOAD, {
      name: 'f.png',
      content: btoa(String.fromCharCode(...fakeImageBytes('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'))),
    })
    expect(refused.status).toBe(403)
    expect(refused.body.error.code).toBe('storage_full')
  })

  test('measures what was stored before counting began, once, and walks past rows that went', async () => {
    const { store, ports, files, used } = world()
    await store.adjust('workspaces', WORKSPACE, WORKSPACE, { at: ports.now(), set: { 'usage.storage': 0 } })
    const now = ports.now()
    const count = DASHBOARD_STORAGE_IMAGES_PER_STEP + 3
    for (let index = 0; index < count; index += 1) {
      await store.put('images', {
        id: `img_old_${String(index).padStart(3, '0')}`,
        workspaceId: WORKSPACE,
        createdAt: now + index,
        updatedAt: now + index,
        source: `https://cdn.example.com/${index}.png`,
        status: index === 0 ? 'failed' : 'ready',
        key: index === 0 ? null : `img_old_${index}.png`,
        type: index === 0 ? null : 'image/png',
        size: index === 0 ? null : 10,
        reason: null,
        attempts: 1,
        dueAt: null,
      })
    }
    const stored: DashboardInboundFile = {
      id: 'att_old_0',
      filename: 'old.pdf',
      mimeType: 'application/pdf',
      size: 70,
      state: 'stored',
      key: inboundFileKeyOf(WORKSPACE, 'in_old', 'att_old_0'),
      link: null,
      expiresAt: null,
      attempts: 0,
      contentId: null,
      disposition: null,
      cause: null,
    }
    await files.put(stored.key!, fakeInboundBytes(70), 'application/pdf')
    const old: DashboardInboundRow = {
      id: 'in_old',
      workspaceId: WORKSPACE,
      createdAt: now,
      updatedAt: now,
      from: 'grace@sender.test',
      fromName: null,
      to: 'support@in.acme.test',
      subject: 'Old',
      text: null,
      html: null,
      truncated: false,
      spam: false,
      size: 100,
      domain: 'in.acme.test',
      messageId: '<old@sender.test>',
      providerId: 'rm_old',
      attachments: [stored, { ...stored, id: 'att_old_1', state: 'not_kept', key: null, size: 5 }],
    }
    const written = { text: 'Old text, café', html: '<p>Old text, café</p>' }
    const kept = new TextEncoder().encode(`${written.text}${written.html}`).byteLength
    await store.put('inbound', old)
    await store.put('inbound', { ...old, id: 'in_old_text', createdAt: now + 1, attachments: [], ...written })
    await store.put('inbound', { ...old, id: 'in_old_full', createdAt: now + 2, attachments: [], bodyCause: 'storage_full' })
    await store.put('storage_measures', {
      id: 'storage',
      workspaceId: '_',
      createdAt: now,
      updatedAt: now,
      workspaces: ['ws_closed', WORKSPACE],
      phase: 'images',
      after: null,
      afterAt: null,
      found: 0,
    })
    for (let run = 0; run < 10; run += 1) await measureStorage(store, ports)
    expect(await used()).toBe((count - 1) * 10 + 70 + kept)
    expect(await store.get('stored_files', WORKSPACE, 'in_old_text')).toMatchObject({ size: kept })
    expect(await store.get('stored_files', WORKSPACE, 'in_old')).toBeNull()
    expect(await store.get('stored_files', WORKSPACE, 'in_old_full')).toBeNull()
    expect(await store.get('storage_measures', '_', 'storage')).toBeNull()
    expect(await measureStorage(store, ports)).toBe(0)
    expect(await used()).toBe((count - 1) * 10 + 70 + kept)

    await store.put('storage_measures', {
      id: 'storage',
      workspaceId: '_',
      createdAt: now,
      updatedAt: now,
      workspaces: [WORKSPACE],
      phase: 'images',
      after: 'img_gone',
      afterAt: 0,
      found: 0,
    })
    for (let run = 0; run < 10; run += 1) await measureStorage(store, ports)
    expect(await used()).toBe((count - 1) * 10 + 70 + kept)
    expect(await store.get('storage_measures', '_', 'storage')).toBeNull()
  })

  test('reads the content ids of the files from the message itself when its HTML shows one', async () => {
    const { linked, held, arrive, rawOf, email, attachments, call, row, posts, platformFiles } = world()
    await linked()
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/in', events: ['email.received'] })
    const id = await arrive(
      'cid',
      [held('logo.png', fakeImageBytes(), { mimeType: 'image/png' }), held('report.pdf', PDF)],
      '<p>Hello <img src="cid:logo@acme"></p>',
      rawOf('cid', OUTLOOK),
    )
    const read = await email(id)
    expect(read.files[0]).toMatchObject({ contentId: 'logo@acme', disposition: 'inline', state: 'stored' })
    expect(read.files[1]).toMatchObject({ contentId: null, disposition: 'attachment', state: 'stored' })
    expect((await row(id)).raw).toBeNull()
    expect(JSON.stringify(await row(id))).not.toContain(RAW_AT)
    expect(platformFiles.calls.filter((url) => url.startsWith(RAW_AT))).toEqual([`${RAW_AT}cid`])

    const [logo, report] = (await attachments(id)).body.data
    expect(logo.inlineUrl.startsWith(`${API}/v1/inline/`)).toBe(true)
    expect(report.inlineUrl).toBeNull()
    const shown = inboundImageResolver((await attachments(id)).body.data)
    expect(shown('cid:logo@acme')?.startsWith(`${API}/v1/inline/`)).toBe(true)
    expect(shown('cid:report.pdf')).toBeNull()

    const dialect = await call('GET', `${API_PATHS.DASHBOARD_RESEND}/emails/receiving/${id}/attachments`)
    expect(dialect.body.data.map((file: any) => [file.content_id, file.content_disposition])).toEqual([
      ['logo@acme', 'inline'],
      [null, 'attachment'],
    ])
    const native = JSON.parse(posts.find((post) => post.url === 'https://hooks.acme.test/in')!.body)
    expect(native.data.attachments[0]).toMatchObject({ contentId: 'logo@acme', disposition: 'inline' })
  })

  test('leaves the content ids unknown when the message does not match its files', async () => {
    const { linked, held, arrive, rawOf, email, row } = world()
    await linked()
    const id = await arrive(
      'odd',
      [held('logo.png', fakeImageBytes(), { mimeType: 'image/png' }), held('extra.pdf', PDF), held('more.pdf', PDF)],
      '<img src="cid:logo@acme">',
      rawOf('odd', OUTLOOK),
    )
    expect((await email(id)).files.map((file: any) => file.contentId)).toEqual([null, null, null])
    expect((await row(id)).raw).toBeNull()
  })

  test('does not read the message when its HTML shows no file in place', async () => {
    const { linked, held, arrive, rawOf, row, platformFiles } = world()
    await linked()
    const id = await arrive('plain', [held('report.pdf', PDF)], '<p>No pictures.</p>', rawOf('plain', OUTLOOK))
    expect((await row(id)).raw).toBeNull()
    expect(platformFiles.calls.filter((url) => url.startsWith(RAW_AT))).toEqual([])
  })

  test('reads a large message in the schedule, and gives up on one whose link runs out', async () => {
    const { linked, held, arrive, rawOf, email, row, tick, clock, platformFiles } = world()
    await linked()
    const big = await arrive(
      'big',
      [held('logo.png', fakeImageBytes(), { mimeType: 'image/png' }), held('report.pdf', PDF)],
      '<img src="cid:logo@acme">',
      rawOf('big', OUTLOOK, { size: DASHBOARD_INBOUND_FIRST_BYTES + 1 }),
    )
    expect((await row(big)).raw).toMatchObject({ attempts: 0 })
    expect((await email(big)).files[0].contentId).toBeNull()
    await tick()
    expect((await email(big)).files[0].contentId).toBe('logo@acme')
    expect((await row(big)).raw).toBeNull()

    platformFiles.refuse(`${RAW_AT}down`, 503)
    const down = await arrive(
      'down',
      [held('logo2.png', fakeImageBytes(), { mimeType: 'image/png' })],
      '<img src="cid:logo2">',
      { url: `${RAW_AT}down`, size: 100, expiresAt: new Date(clock.now + HOUR).toISOString() },
    )
    expect((await row(down)).raw).toMatchObject({ attempts: 1 })
    clock.now += DASHBOARD_INBOUND_RETRY_MS[0]! + 1
    await tick()
    expect((await row(down)).raw).toMatchObject({ attempts: 2 })
    clock.now += HOUR
    await tick()
    expect((await row(down)).raw).toBeNull()
    expect((await row(down)).dueAt).toBeNull()
  })

  test('shows an image in place only as an image, and refuses everything else', async () => {
    const { linked, held, arrive, rawOf, attachments, open, clock, ports } = world()
    await linked()
    const id = await arrive(
      'shown',
      [held('logo.png', fakeImageBytes(), { mimeType: 'image/png' }), held('report.pdf', PDF)],
      '<img src="cid:logo@acme">',
      rawOf('shown', OUTLOOK),
    )
    const [logo] = (await attachments(id)).body.data
    const shown = await open(logo.inlineUrl)
    expect(shown.status).toBe(200)
    expect(shown.headers.get('content-type')).toBe('image/png')
    expect(shown.headers.get('content-disposition')).toBe(
      `inline; filename="logo.png"; filename*=UTF-8''logo.png`,
    )
    expect(shown.headers.get('x-content-type-options')).toBe('nosniff')
    expect(shown.headers.get('content-security-policy')).toBe("default-src 'none'; sandbox")
    expect(shown.headers.get('cache-control')).toBe('no-store')
    expect(new Uint8Array(await shown.arrayBuffer())).toEqual(fakeImageBytes())
    const taken = await open(logo.downloadUrl)
    expect(taken.headers.get('content-disposition')?.startsWith('attachment;')).toBe(true)

    const downloadToken = logo.downloadUrl.split('/').pop()
    expect((await open(`${API}/v1/inline/${downloadToken}`)).status).toBe(404)

    const fake = await arrive('fake', [held('fake.png', PDF, { mimeType: 'image/png' })], '<p>x</p>')
    const [pretend] = (await attachments(fake)).body.data
    expect(pretend.inlineUrl).not.toBeNull()
    const refused = await open(pretend.inlineUrl)
    expect(refused.status).toBe(415)
    expect(await refused.text()).toBe('')

    const svg = await arrive('svg', [held('drawing.svg', new TextEncoder().encode('<svg onload="x()"/>'), { mimeType: 'image/svg+xml' })], '<p>x</p>')
    const [drawing] = (await attachments(svg)).body.data
    expect(drawing.inlineUrl).toBeNull()
    const until = ports.now() + DASHBOARD_INBOUND_DOWNLOAD_TTL_MS
    const subject = [WORKSPACE, svg, drawing.id, String(until)].join('.')
    const forged = `${subject}.${await signedWith(SECRET, `inbound-inline:${subject}`)}`
    const asked = await open(`${API}/v1/inline/${forged}`)
    expect(asked.status).toBe(415)
    expect(asked.headers.get('content-type')).toBeNull()

    clock.now += DASHBOARD_INBOUND_DOWNLOAD_TTL_MS + 1
    expect((await open(logo.inlineUrl)).status).toBe(410)
  })
})

describe('which file a cid: names', () => {
  const files = [
    { filename: 'logo.png', contentId: 'Logo@Acme', inlineUrl: 'https://api.test/v1/inline/a' },
    { filename: 'image001.png', contentId: null, inlineUrl: 'https://api.test/v1/inline/b' },
    { filename: 'twice.png', contentId: null, inlineUrl: 'https://api.test/v1/inline/c' },
    { filename: 'twice.png', contentId: null, inlineUrl: 'https://api.test/v1/inline/d' },
    { filename: 'report.pdf', contentId: 'report', inlineUrl: null },
  ]
  const shown = inboundImageResolver(files)

  test('reads the id out of a cid: address', () => {
    expect(inboundCidOf('cid:logo@acme')).toBe('logo@acme')
    expect(inboundCidOf(' CID:%3Clogo%40acme%3E ')).toBe('logo@acme')
    expect(inboundCidOf('cid:%E0%A4%A')).toBe('%E0%A4%A')
    expect(inboundCidOf('https://cdn.example.com/a.png')).toBeNull()
    expect(inboundCidOf('cid:')).toBeNull()
  })

  test('finds a file by its content id, then by its name when the message gave no id', () => {
    expect(shown('cid:Logo@Acme')).toBe('https://api.test/v1/inline/a')
    expect(shown('cid:logo@acme')).toBe('https://api.test/v1/inline/a')
    expect(shown('cid:image001.png@01DA0000.11112222')).toBe('https://api.test/v1/inline/b')
    expect(shown('cid:IMAGE001.PNG')).toBe('https://api.test/v1/inline/b')
    expect(shown('cid:logo.png')).toBeNull()
    expect(shown('cid:twice.png')).toBeNull()
    expect(shown('cid:report')).toBeNull()
    expect(shown('https://cdn.example.com/logo.png')).toBeNull()
  })
})

const streamOf = (bytes: Uint8Array, chunk = 7): ReadableStream<Uint8Array> =>
  new ReadableStream({
    start(controller) {
      for (let at = 0; at < bytes.length; at += chunk) controller.enqueue(bytes.subarray(at, at + chunk))
      controller.close()
    },
  })

describe('the parts of a raw message', () => {
  test('lists the files of a message in the order the platform does, by their headers only', async () => {
    const read = await inboundPartsOf(streamOf(OUTLOOK), 1_000_000)
    expect(read).toEqual({
      retry: false,
      parts: [
        { type: 'image/png', filename: 'logo.png', plainName: true, contentId: 'logo@acme', disposition: 'inline' },
        { type: 'application/pdf', filename: 'report.pdf', plainName: true, contentId: null, disposition: 'attachment' },
      ],
    })
  })

  test('follows the platform on parts without headers, digests, comments and loose boundaries', async () => {
    const message = mimeOf([
      'Content-Type: multipart/mixed (a comment); boundary="sp ace"',
      '',
      '--sp ace   ',
      'Content-Type: image/png;',
      ' name="a.png"',
      '',
      'png',
      '--sp acex',
      'still the png',
      '--sp ace\t',
      'Content-Type: image/webp',
      '--sp ace',
      'Content-Type: multipart/digest; boundary=d',
      '',
      '--d',
      '',
      'Subject: inner',
      '--d--',
      '--sp ace',
      'Content-Disposition: attachment; filename*=UTF-8\'\'%C3%A9.txt',
      '',
      'text attached',
      '--sp ace',
      'Content-Type: text/plain',
      'Content-Disposition: inline',
      '',
      'the body',
      '--sp ace--',
    ])
    const read = await inboundPartsOf(streamOf(message, 3), 1_000_000)
    expect(read.parts?.map((part) => [part.type, part.filename, part.plainName])).toEqual([
      ['image/png', 'a.png', true],
      ['image/webp', null, false],
      ['message/rfc822', null, false],
      ['text/plain', null, false],
    ])
  })

  test('gives up on a message past its limit, and asks again after a broken stream', async () => {
    expect(await inboundPartsOf(streamOf(OUTLOOK), 100)).toEqual({ parts: null, retry: false })
    const broken = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(OUTLOOK.subarray(0, 50))
        controller.error(new Error('reset'))
      },
    })
    expect(await inboundPartsOf(broken, 1_000_000)).toEqual({ parts: null, retry: true })
  })

  test('takes the parts only when they are the files of the email, in number, kind and name', async () => {
    const { parts } = await inboundPartsOf(streamOf(OUTLOOK), 1_000_000)
    const fileOf = (filename: string, mimeType: string): DashboardInboundFile => ({
      id: 'att_x_0',
      filename,
      mimeType,
      size: 1,
      state: 'stored',
      key: null,
      link: null,
      expiresAt: null,
      attempts: 0,
      contentId: null,
      disposition: null,
      cause: null,
    })
    const both = [fileOf('logo.png', 'image/png'), fileOf('report.pdf', 'application/pdf')]
    expect(inboundPartsFit(parts!, both, 2)).toBe(true)
    expect(inboundPartsFit(parts!, both, 3)).toBe(false)
    expect(inboundPartsFit(parts!, [fileOf('logo.png', 'image/gif'), both[1]!], 2)).toBe(false)
    expect(inboundPartsFit(parts!, [fileOf('other.png', 'image/png'), both[1]!], 2)).toBe(false)
    expect(inboundPartsFit(parts!, [fileOf('logo.png', 'IMAGE/PNG'), both[1]!], 2)).toBe(true)
  })
})

describe('the migration that starts the measure of storage', () => {
  const SQL = readFileSync(
    join(import.meta.dir, '../src/db/dashboard-migrations/0047_storage_measure.sql'),
    'utf8',
  )

  test('writes nothing into a database with no workspace', () => {
    const db = sqliteD1()
    expect(db.raw.query("SELECT id FROM dashboard_rows WHERE collection = 'storage_measures'").all()).toEqual([])
  })

  test('lists every workspace of a database that has some, once', () => {
    const db = sqliteD1()
    db.raw.exec(
      "INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES ('workspaces', 'ws_a', 'ws_a', 1, 1, '', '{}'), ('workspaces', 'ws_b', 'ws_b', 2, 2, '', '{}')",
    )
    db.raw.exec(SQL)
    db.raw.exec(SQL)
    const rows = db.raw
      .query("SELECT workspace_id, id, data FROM dashboard_rows WHERE collection = 'storage_measures'")
      .all() as { workspace_id: string; id: string; data: string }[]
    expect(rows.map((entry) => [entry.workspace_id, entry.id])).toEqual([['_', 'storage']])
    expect(JSON.parse(rows[0]!.data)).toMatchObject({
      workspaces: ['ws_a', 'ws_b'],
      phase: 'images',
      after: null,
      found: 0,
    })
  })
})

describe('the migration that measures storage again, for the text and HTML of received mail', () => {
  const SQL = readFileSync(
    join(import.meta.dir, '../src/db/dashboard-migrations/0051_storage_measure_mail.sql'),
    'utf8',
  )
  const measures = (db: ReturnType<typeof sqliteD1>) =>
    db.raw
      .query("SELECT workspace_id, id, data FROM dashboard_rows WHERE collection = 'storage_measures'")
      .all() as { workspace_id: string; id: string; data: string }[]

  test('writes nothing into a database with no workspace', () => {
    const db = sqliteD1()
    db.raw.exec(SQL)
    expect(measures(db)).toEqual([])
  })

  test('starts the walk over every workspace again, also over a walk that is still going', () => {
    const db = sqliteD1()
    db.raw.exec(
      "INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES ('workspaces', 'ws_a', 'ws_a', 1, 1, '', '{}'), ('workspaces', 'ws_b', 'ws_b', 2, 2, '', '{}')",
    )
    db.raw.exec(
      "INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES ('storage_measures', '_', 'storage', 1, 1, '', json_object('id', 'storage', 'workspaceId', '_', 'createdAt', 1, 'updatedAt', 1, 'workspaces', json_array('ws_b'), 'phase', 'inbound', 'after', 'in_9', 'afterAt', 9, 'found', 40))",
    )
    db.raw.exec(SQL)
    db.raw.exec(SQL)
    const rows = measures(db)
    expect(rows.map((entry) => [entry.workspace_id, entry.id])).toEqual([['_', 'storage']])
    expect(JSON.parse(rows[0]!.data)).toMatchObject({
      workspaces: ['ws_a', 'ws_b'],
      phase: 'images',
      after: null,
      afterAt: null,
      found: 0,
    })
  })
})

describe('the frame that draws a received message', () => {
  test('loads exactly the links it was given for cid: images, and nothing else', () => {
    const code = [
      "import { emailFrameOwnImage, emailFramePolicyOf, emailFrameShownImage, emailFrameSourceOf } from '#ui/lib/email-body-frame'",
      "const brand = 'https://app.test/brand/'",
      "const images = (source) => (source === 'cid:logo@acme' ? 'https://api.test/v1/inline/logo' : source === 'cid:bad' ? 'javascript:alert(1)' : null)",
      'console.log(JSON.stringify({',
      "  swapped: emailFrameShownImage('src', 'cid:logo@acme', images),",
      "  background: emailFrameShownImage('background', 'cid:logo@acme', images),",
      "  srcset: emailFrameShownImage('srcset', 'cid:logo@acme', images),",
      "  unknown: emailFrameShownImage('src', 'cid:other', images),",
      "  unsafe: emailFrameShownImage('src', 'cid:bad', images),",
      "  remote: emailFrameShownImage('src', 'https://tracker.example/pixel.gif', images),",
      "  without: emailFrameShownImage('src', 'cid:logo@acme', undefined),",
      "  link: emailFrameSourceOf('https://api.test/v1/inline/ws.in.att.1.abc'),",
      "  local: emailFrameSourceOf('http://localhost:2222/v1/inline/x'),",
      "  script: emailFrameSourceOf('javascript:alert(1)'),",
      "  data: emailFrameSourceOf('data:image/png;base64,AAAA'),",
      "  user: emailFrameSourceOf('https://u:p@api.test/v1/inline/x'),",
      "  split: emailFrameSourceOf('https://api.test/v1/inline/x;y'),",
      "  none: emailFrameSourceOf(null),",
      "  logo: emailFrameOwnImage('src', 'https://app.test/brand/logo.png', brand),",
      "  elsewhere: emailFrameOwnImage('src', 'https://app.test/v1/files/a.png', brand),",
      "  alike: emailFrameOwnImage('src', 'https://app.test.evil.example/brand/logo.png', brand),",
      "  climbs: emailFrameOwnImage('src', 'https://app.test/brand/../v1/inline/x', brand),",
      "  linked: emailFrameOwnImage('href', 'https://app.test/brand/logo.png', brand),",
      "  received: emailFrameOwnImage('src', 'https://app.test/brand/logo.png', undefined),",
      '  bare: emailFramePolicyOf([]),',
      "  shown: emailFramePolicyOf(['https://api.test/v1/inline/a', 'https://api.test/v1/inline/b']),",
      '}))',
    ].join('\n')
    const run = Bun.spawnSync(['bun', '-e', code], {
      cwd: join(import.meta.dir, '../../../packages/ui'),
      env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '' },
    })
    expect(run.exitCode).toBe(0)
    const seen = JSON.parse(run.stdout.toString())
    expect(seen).toEqual({
      swapped: 'https://api.test/v1/inline/logo',
      background: 'https://api.test/v1/inline/logo',
      srcset: null,
      unknown: null,
      unsafe: null,
      remote: null,
      without: null,
      link: 'https://api.test/v1/inline/ws.in.att.1.abc',
      local: 'http://localhost:2222/v1/inline/x',
      script: null,
      data: null,
      user: null,
      split: null,
      none: null,
      logo: 'https://app.test/brand/logo.png',
      elsewhere: null,
      alike: null,
      climbs: null,
      linked: null,
      received: null,
      bare: "default-src 'none'; img-src data:; style-src 'unsafe-inline'; font-src data:; form-action 'none'; base-uri 'none'",
      shown:
        "default-src 'none'; img-src data: https://api.test/v1/inline/a https://api.test/v1/inline/b; style-src 'unsafe-inline'; font-src data:; form-action 'none'; base-uri 'none'",
    })
  })
})
