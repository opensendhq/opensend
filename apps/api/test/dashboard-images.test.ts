import { describe, expect, test } from 'bun:test'
import { Glob } from 'bun'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_FREE_PLAN } from '#api/constants/dashboard-defaults'
import {
  DASHBOARD_IMAGE_CONTENT_MAX,
  DASHBOARD_IMAGE_MAX_BYTES,
  DASHBOARD_IMAGE_MAX_MEGABYTES,
  DASHBOARD_IMAGE_REASONS,
  DASHBOARD_IMAGES_PER_SAVE,
} from '#api/constants/dashboard-images'
import {
  FAKE_FONT_WOFF2,
  FAKE_IMAGE_GIF,
  FAKE_IMAGE_JPEG_BYTES,
  FAKE_IMAGE_PNG,
  FAKE_IMAGE_WEBP,
} from '#api/constants/fake-images'
import { fillPath } from '#api/constants/paths'
import { advanceAutomations } from '#api/lib/dashboard/automation-engine'
import { bucketFiles, dashboardFilesFor, memoryFiles } from '#api/lib/dashboard/files'
import { imageDownload } from '#api/lib/dashboard/image-download'
import { sweepMarkedWorkspace } from '#api/lib/dashboard/image-discovery'
import { copyDueImages, imageIdOf, removeImagesOf, uploadIdOf } from '#api/lib/dashboard/image-rows'
import { droppedPicture } from '#api/lib/dashboard/pictures'
import { planLimitsOf } from '#api/lib/dashboard/plan-usage'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { demoSeed } from '#api/lib/dashboard/seed'
import { closeWorkspace } from '#api/lib/dashboard/workspace-close'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { fakeImageBytes, fakeImages } from '#api/testing/fake-images'
import { claimPlanOf, sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardActor,
  DashboardEnv,
  DashboardOutgoing,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardBucket,
  DashboardImageRow,
} from '#api/types/interfaces/dashboard-images'
import type { DashboardBytes } from '#api/types/types/dashboard-images'

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(),
  d1: () => d1DashboardStore(sqliteD1()),
}

const ORIGIN = 'http://localhost'
const API = 'https://api.opensend.test'
const DEMO: DashboardEnv = { DASHBOARD_DEMO: 'on', COOKIE_DOMAIN: 'localhost' }
const WS = 'ws_demo'
const START = Date.UTC(2026, 10, 28, 12)
const LOGO = 'https://cdn.example.com/logo.png'
const HERO = 'https://cdn.example.com/hero.png?w=600&h=400'

const worldWith = (kind: string, override: Partial<DashboardPorts> = {}) => {
  const store =
    kind === 'd1' ? d1DashboardStore(sqliteD1(), () => demoSeed(START)) : memoryDashboardStore(demoSeed(START))
  const images = fakeImages()
  const files = memoryFiles()
  const clock = { now: START }
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    lookup: async () => [],
    now: () => clock.now,
    download: images.download,
    files,
    apiUrl: API,
    ...override,
  }
  const app = dashboardGroupApp({ store: () => store, ports: () => ports, auth: () => null, platform: () => null })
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
      DEMO,
    )
  const call = async (method: string, path: string, body?: unknown, token?: string) => {
    const answer = await send(method, path, body, token)
    return { status: answer.status, body: (await answer.json()) as any }
  }
  const rows = async () =>
    (await store.list('images', { workspaceId: WS, limit: 1000, offset: 0, oldestFirst: true })).rows
  return { store, ports, images, files, clock, send, call, rows }
}

const sendingWorld = (kind: string, override: Partial<DashboardPorts> = {}) => {
  const handed: DashboardOutgoing[] = []
  const took = (letter: DashboardOutgoing) => {
    handed.push(letter)
    return { accepted: true, detail: '', providerId: `sent_${handed.length}` }
  }
  const world = worldWith(kind, {
    deliver: async (letter) => took(letter),
    deliverMany: async (batch) => batch.map(took),
    ...override,
  })
  const copyOf = async (url: string): Promise<string> => {
    const added = await world.call('POST', API_PATHS.DASHBOARD_IMAGES, { url })
    expect(added.body.status).toBe('ready')
    return added.body.url as string
  }
  return { ...world, handed, copyOf }
}

const LETTER = { from: 'Acme <hello@mail.example.com>', to: 'ada@example.com', subject: 'With pictures' }

const answerOf = (bytes: DashboardBytes, type: string, headers: Record<string, string> = {}) =>
  new Response(bytes, { headers: { 'content-type': type, ...headers } })

const fetched = (answers: Record<string, () => Response | Promise<Response>>) => {
  const asked: string[] = []
  const download = imageDownload(async (url) => {
    asked.push(url)
    const answer = answers[url]
    if (!answer) throw new Error(`nothing listens at ${url}`)
    return answer()
  })
  return { asked, download }
}

const imageRow = (id: string, extra: Partial<DashboardImageRow> = {}): DashboardImageRow => ({
  id,
  workspaceId: 'ws_a',
  createdAt: 1000,
  updatedAt: 1000,
  source: `https://cdn.example.com/${id}.png`,
  status: 'pending',
  key: null,
  type: null,
  size: null,
  reason: null,
  attempts: 0,
  dueAt: 1000,
  ...extra,
})

describe('the rules for fetching an image', () => {
  test('takes each of the four kinds of image, whatever case or parameter the type is written with', async () => {
    const { download } = fetched({
      'https://cdn.example.com/a.png': () => answerOf(fakeImageBytes(FAKE_IMAGE_PNG), 'image/png'),
      'https://cdn.example.com/a.gif': () => answerOf(fakeImageBytes(FAKE_IMAGE_GIF), 'Image/GIF; charset=binary'),
      'https://cdn.example.com/a.webp': () => answerOf(fakeImageBytes(FAKE_IMAGE_WEBP), 'image/webp'),
      'https://cdn.example.com/a.jpg': () => answerOf(Uint8Array.from(FAKE_IMAGE_JPEG_BYTES), 'image/jpg'),
    })
    const png = await download('https://cdn.example.com/a.png')
    expect(png).toMatchObject({ ok: true, type: 'image/png' })
    expect(png.ok && png.bytes.byteLength).toBe(fakeImageBytes(FAKE_IMAGE_PNG).byteLength)
    expect(await download('https://cdn.example.com/a.gif')).toMatchObject({ ok: true, type: 'image/gif' })
    expect(await download('https://cdn.example.com/a.webp')).toMatchObject({ ok: true, type: 'image/webp' })
    expect(await download('https://cdn.example.com/a.jpg')).toMatchObject({ ok: true, type: 'image/jpeg' })
  })

  test('asks nothing of an address that is not public https', async () => {
    const { asked, download } = fetched({})
    for (const address of [
      'http://cdn.example.com/a.png',
      'ftp://cdn.example.com/a.png',
      'https://127.0.0.1/a.png',
      'https://2130706433/a.png',
      'https://[::1]/a.png',
      'https://localhost/a.png',
      'https://intranet/a.png',
      'https://printer.local/a.png',
      'https://files.internal/a.png',
      'https://ada:secret@cdn.example.com/a.png',
      'not an address',
    ]) {
      expect(await download(address)).toEqual({ ok: false, reason: DASHBOARD_IMAGE_REASONS.address })
    }
    expect(asked).toEqual([])
  })

  test('follows a redirect, checks every hop again and never asks a private one', async () => {
    const moved = (to: string) => () => new Response(null, { status: 302, headers: { location: to } })
    const { asked, download } = fetched({
      'https://cdn.example.com/old.png': moved('/new.png'),
      'https://cdn.example.com/new.png': () => answerOf(fakeImageBytes(), 'image/png'),
      'https://cdn.example.com/inside.png': moved('https://169.254.169.254/latest/meta-data'),
      'https://cdn.example.com/plain.png': moved('http://cdn.example.com/new.png'),
      'https://cdn.example.com/nowhere.png': () => new Response(null, { status: 301 }),
    })
    expect(await download('https://cdn.example.com/old.png')).toMatchObject({ ok: true, type: 'image/png' })
    expect(asked).toEqual(['https://cdn.example.com/old.png', 'https://cdn.example.com/new.png'])
    expect(await download('https://cdn.example.com/inside.png')).toEqual({
      ok: false,
      reason: DASHBOARD_IMAGE_REASONS.redirect,
    })
    expect(await download('https://cdn.example.com/plain.png')).toEqual({
      ok: false,
      reason: DASHBOARD_IMAGE_REASONS.redirect,
    })
    expect(asked.some((address) => address.includes('169.254') || address.startsWith('http://'))).toBe(false)
    expect(await download('https://cdn.example.com/nowhere.png')).toEqual({
      ok: false,
      reason: DASHBOARD_IMAGE_REASONS.unreachable,
    })
  })

  test('follows three redirects and gives up at the fourth', async () => {
    const hop = (to: string) => () => new Response(null, { status: 307, headers: { location: to } })
    const chain = (hops: number) =>
      Object.fromEntries([
        ...Array.from({ length: hops }, (_, index) => [
          `https://cdn.example.com/${index}`,
          hop(`https://cdn.example.com/${index + 1}`),
        ]),
        [`https://cdn.example.com/${hops}`, () => answerOf(fakeImageBytes(), 'image/png')],
      ])
    const three = fetched(chain(3))
    expect(await three.download('https://cdn.example.com/0')).toMatchObject({ ok: true })
    expect(three.asked).toHaveLength(4)
    const four = fetched(chain(4))
    expect(await four.download('https://cdn.example.com/0')).toEqual({
      ok: false,
      reason: DASHBOARD_IMAGE_REASONS.redirects,
    })
    expect(four.asked).toHaveLength(4)
  })

  test('refuses what is not one of the four kinds, SVG included, and a file that is not what it says', async () => {
    const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"></svg>')
    const { download } = fetched({
      'https://example.com/page': () => answerOf(new TextEncoder().encode('<html></html>'), 'text/html; charset=utf-8'),
      'https://example.com/untyped.png': () => new Response(fakeImageBytes()),
      'https://example.com/binary.png': () => answerOf(fakeImageBytes(), 'application/octet-stream'),
      'https://example.com/logo.svg': () => answerOf(svg, 'image/svg+xml'),
      'https://example.com/disguised.png': () => answerOf(svg, 'image/png'),
      'https://example.com/gif-as-png.png': () => answerOf(fakeImageBytes(FAKE_IMAGE_GIF), 'image/png'),
      'https://example.com/empty.png': () => answerOf(new Uint8Array(), 'image/png'),
      'https://example.com/gone.png': () => new Response('gone', { status: 404 }),
      'https://example.com/broken.png': () => new Response('no', { status: 500 }),
    })
    const reasonOf = async (address: string) => {
      const got = await download(address)
      return got.ok ? 'copied' : got.reason
    }
    expect(await reasonOf('https://example.com/page')).toBe(DASHBOARD_IMAGE_REASONS.type)
    expect(await reasonOf('https://example.com/untyped.png')).toBe(DASHBOARD_IMAGE_REASONS.type)
    expect(await reasonOf('https://example.com/binary.png')).toBe(DASHBOARD_IMAGE_REASONS.type)
    expect(await reasonOf('https://example.com/logo.svg')).toBe(DASHBOARD_IMAGE_REASONS.svg)
    expect(await reasonOf('https://example.com/disguised.png')).toBe(DASHBOARD_IMAGE_REASONS.svg)
    expect(await reasonOf('https://example.com/gif-as-png.png')).toBe(DASHBOARD_IMAGE_REASONS.mismatch)
    expect(await reasonOf('https://example.com/empty.png')).toBe(DASHBOARD_IMAGE_REASONS.empty)
    expect(await reasonOf('https://example.com/gone.png')).toBe('The address answered 404.')
    expect(await reasonOf('https://example.com/broken.png')).toBe('The address answered 500.')
    expect(await reasonOf('https://example.com/silent.png')).toBe(DASHBOARD_IMAGE_REASONS.unreachable)
  })

  test('stops reading at five megabytes instead of measuring afterwards', async () => {
    const megabyte = new Uint8Array(1024 * 1024)
    megabyte.set(fakeImageBytes())
    let pulled = 0
    let stopped = false
    const endless = () =>
      new ReadableStream<Uint8Array>({
        pull: (controller) => {
          pulled += 1
          controller.enqueue(megabyte)
        },
        cancel: () => {
          stopped = true
        },
      })
    const { asked, download } = fetched({
      'https://cdn.example.com/endless.png': () =>
        new Response(endless(), { headers: { 'content-type': 'image/png' } }),
      'https://cdn.example.com/declared.png': () =>
        new Response(endless(), {
          headers: { 'content-type': 'image/png', 'content-length': String(DASHBOARD_IMAGE_MAX_BYTES + 1) },
        }),
      'https://cdn.example.com/exact.png': () => {
        const full = new Uint8Array(DASHBOARD_IMAGE_MAX_BYTES)
        full.set(fakeImageBytes())
        return answerOf(full, 'image/png')
      },
    })
    expect(await download('https://cdn.example.com/endless.png')).toEqual({
      ok: false,
      reason: DASHBOARD_IMAGE_REASONS.large,
    })
    expect(pulled).toBeLessThanOrEqual(8)
    expect(stopped).toBe(true)
    pulled = 0
    expect(await download('https://cdn.example.com/declared.png')).toEqual({
      ok: false,
      reason: DASHBOARD_IMAGE_REASONS.large,
    })
    expect(pulled).toBeLessThanOrEqual(2)
    const exact = await download('https://cdn.example.com/exact.png')
    expect(exact.ok && exact.bytes.byteLength).toBe(DASHBOARD_IMAGE_MAX_BYTES)
    expect(asked).toHaveLength(3)
  })

  test('gives up on an address that takes longer than its limit', async () => {
    const slow = imageDownload(
      (_url, init) =>
        new Promise<Response>((_resolve, reject) => {
          init.signal?.addEventListener('abort', () => reject(new Error('aborted')))
        }),
      20,
    )
    expect(await slow('https://cdn.example.com/slow.png')).toEqual({
      ok: false,
      reason: DASHBOARD_IMAGE_REASONS.slow,
    })
  })
})

describe('where the copies are kept', () => {
  test('keeps a file in memory, hands back its own bytes and forgets it when it is removed', async () => {
    const files = memoryFiles()
    const bytes = fakeImageBytes()
    await files.put('img_1.png', bytes, 'image/png')
    bytes.fill(0)
    const kept = await files.get('img_1.png')
    expect(kept).toMatchObject({ type: 'image/png', size: fakeImageBytes().byteLength })
    expect(kept?.body).toEqual(fakeImageBytes())
    expect(await files.get('img_2.png')).toBeNull()
    await files.remove(['img_1.png', 'img_2.png'])
    expect(await files.get('img_1.png')).toBeNull()
  })

  test('writes to a bucket with the type of the file, and deletes many keys in batches', async () => {
    const calls: unknown[][] = []
    const bucket: DashboardBucket = {
      put: async (...given) => {
        calls.push(['put', ...given])
      },
      get: async (key) =>
        key === 'img_1.png'
          ? {
              size: 3,
              httpMetadata: { contentType: 'image/png' },
              body: new Response(new Uint8Array([1, 2, 3])).body!,
            }
          : null,
      delete: async (keys) => {
        calls.push(['delete', keys.length])
      },
      list: async () => ({ objects: [], truncated: false }),
    }
    const files = bucketFiles(bucket)
    await files.put('img_1.png', fakeImageBytes(), 'image/png')
    expect(calls[0]).toEqual(['put', 'img_1.png', fakeImageBytes(), { httpMetadata: { contentType: 'image/png' } }])
    const kept = await files.get('img_1.png')
    expect(kept).toMatchObject({ type: 'image/png', size: 3 })
    expect(new Uint8Array(await new Response(kept?.body).arrayBuffer())).toEqual(new Uint8Array([1, 2, 3]))
    expect(await files.get('img_9.png')).toBeNull()
    await files.remove(Array.from({ length: 2500 }, (_, index) => `img_${index}.png`))
    expect(calls.slice(1)).toEqual([
      ['delete', 1000],
      ['delete', 1000],
      ['delete', 500],
    ])
  })

  test('is the bucket when one is bound, nothing with a database and no bucket, and memory without either', () => {
    const bucket: DashboardBucket = {
      put: async () => null,
      get: async () => null,
      delete: async () => {},
      list: async () => ({ objects: [], truncated: false }),
    }
    expect(dashboardFilesFor({ FILES: bucket, DB: sqliteD1() })).not.toBeNull()
    expect(dashboardFilesFor({ DB: sqliteD1() })).toBeNull()
    const memory = dashboardFilesFor({})
    expect(memory).not.toBeNull()
    expect(dashboardFilesFor({})).toBe(memory)
  })
})

describe.each(Object.keys(STORES))('images that are due on the %s store', (kind) => {
  test('hands a due image out once and holds it until the lease ends', async () => {
    const store = STORES[kind]!()
    await store.insertMany('images', [
      imageRow('img_late', { dueAt: 900 }),
      imageRow('img_early', { dueAt: 100 }),
      imageRow('img_done', { status: 'ready', dueAt: null }),
      imageRow('img_later', { dueAt: 5000 }),
    ])
    const earliest = await store.claimDue('images', 1000, 2000, 1)
    expect(earliest.map((row) => row.id)).toEqual(['img_early'])
    const rest = await store.claimDue('images', 1000, 2000, 10)
    expect(rest.map((row) => row.id)).toEqual(['img_late'])
    expect(await store.claimDue('images', 1000, 2000, 10)).toEqual([])
    expect((await store.claimDue('images', 2500, 3500, 10)).map((row) => row.id).sort()).toEqual([
      'img_early',
      'img_late',
    ])
    expect((await store.get('images', 'ws_a', 'img_done'))?.dueAt).toBeNull()
  })

  test('adds an image once however often it is offered, and finds it by its address', async () => {
    const store = STORES[kind]!()
    expect(await store.insert('images', imageRow('img_one'))).toBe(true)
    expect(await store.insert('images', imageRow('img_one', { status: 'ready' }))).toBe(false)
    expect((await store.get('images', 'ws_a', 'img_one'))?.status).toBe('pending')
    const found = await store.list('images', { workspaceId: 'ws_a', search: 'img_one.png', limit: 5, offset: 0 })
    expect(found.rows.map((row) => row.id)).toEqual(['img_one'])
  })
})

describe('the migration that brings image hosting', () => {
  const migration = () =>
    readFileSync(
      join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations', '0022_image_hosting.sql'),
      'utf8',
    )

  test('switches hosting on for a workspace made before it, and keeps a choice that is there', async () => {
    const db = sqliteD1()
    const store = d1DashboardStore(db)
    const seed = demoSeed(Date.now())
    const older: Record<string, unknown> = { ...seed.workspace }
    delete older.hostImages
    const insert = db.raw.query(
      'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
    insert.run('workspaces', 'ws_old', 'ws_old', 1, 1, '', JSON.stringify({ ...older, id: 'ws_old', workspaceId: 'ws_old' }))
    insert.run('workspaces', 'ws_off', 'ws_off', 1, 1, '', JSON.stringify({ ...older, id: 'ws_off', workspaceId: 'ws_off', hostImages: false }))
    const read = async (id: string) => (await store.get('workspaces', id, id)) as unknown as Record<string, unknown>
    expect((await read('ws_old')).hostImages).toBeUndefined()
    db.raw.exec(migration())
    db.raw.exec(migration())
    expect((await read('ws_old')).hostImages).toBe(true)
    expect((await read('ws_off')).hostImages).toBe(false)
    expect((await read('ws_old')).billingEmail).toBe(seed.workspace.billingEmail)
  })

  test('lets the claim of due images use the index, without a sort', () => {
    const db = sqliteD1()
    expect(claimPlanOf(db, 'images')).toContain('dashboard_rows_due')
    expect(claimPlanOf(db, 'images')).not.toContain('SCAN dashboard_rows')
  })
})

describe.each(Object.keys(STORES))('adding an image on the %s store', (kind) => {
  test('copies it at once, serves it under its id, and answers the same copy the second time', async () => {
    const { call, images, files } = worldWith(kind)
    const added = await call('POST', API_PATHS.DASHBOARD_IMAGES, { url: LOGO })
    expect(added.status).toBe(200)
    expect(added.body).toMatchObject({
      object: 'image',
      source: LOGO,
      status: 'ready',
      type: 'image/png',
      size: fakeImageBytes().byteLength,
      reason: null,
    })
    expect(added.body.id).toMatch(/^img_[0-9a-f]{24}$/)
    expect(added.body.url).toBe(`${API}/v1/files/${added.body.id}.png`)
    expect((await files.get(`${added.body.id}.png`))?.type).toBe('image/png')
    const again = await call('POST', API_PATHS.DASHBOARD_IMAGES, { url: ` ${LOGO} ` })
    expect(again.body).toEqual(added.body)
    expect(images.calls).toEqual([LOGO])
    const read = await call('GET', fillPath(API_PATHS.DASHBOARD_IMAGE, { id: added.body.id }))
    expect(read.body).toEqual(added.body)
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_IMAGE, { id: 'img_nope' }))).status).toBe(404)
  })

  test('keeps an image that could not be copied with its reason, and tries it again when it is added again', async () => {
    const { call, images, files, rows } = worldWith(kind)
    images.faults.set(LOGO, DASHBOARD_IMAGE_REASONS.type)
    const failed = await call('POST', API_PATHS.DASHBOARD_IMAGES, { url: LOGO })
    expect(failed.status).toBe(200)
    expect(failed.body).toMatchObject({
      status: 'failed',
      url: null,
      type: null,
      size: null,
      reason: DASHBOARD_IMAGE_REASONS.type,
    })
    expect(await files.get(`${failed.body.id}.png`)).toBeNull()
    expect((await rows())[0]).toMatchObject({ attempts: 1, dueAt: null })
    images.faults.clear()
    const tried = await call('POST', API_PATHS.DASHBOARD_IMAGES, { url: LOGO })
    expect(tried.body).toMatchObject({ id: failed.body.id, status: 'ready', reason: null })
    expect(images.calls).toEqual([LOGO, LOGO])
    expect(await rows()).toHaveLength(1)
  })

  test('copies no SVG, however it is served, and says to upload it in the editor, which makes it a PNG', async () => {
    const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="10"></svg>')
    const { asked, download } = fetched({
      'https://cdn.example.com/logo.svg': () => answerOf(svg, 'image/svg+xml; charset=utf-8'),
      'https://cdn.example.com/logo-svg.png': () => answerOf(svg, 'image/png'),
    })
    const { call, rows, files, store } = worldWith(kind, { download })
    const usedBefore = (await store.get('workspaces', WS, WS))?.usage.storage ?? 0
    for (const url of ['https://cdn.example.com/logo.svg', 'https://cdn.example.com/logo-svg.png']) {
      const added = await call('POST', API_PATHS.DASHBOARD_IMAGES, { url })
      expect(added.status).toBe(200)
      expect(added.body).toMatchObject({ status: 'failed', url: null, type: null, size: null })
      expect(added.body.reason).toBe(DASHBOARD_IMAGE_REASONS.svg)
      expect(added.body.reason).toContain('Upload the file in the editor')
      expect(added.body.reason).toContain('PNG')
      expect(await files.get(`${added.body.id}.png`)).toBeNull()
    }
    expect(asked).toEqual(['https://cdn.example.com/logo.svg', 'https://cdn.example.com/logo-svg.png'])
    expect((await rows()).map((row) => [row.status, row.key, row.attempts])).toEqual([
      ['failed', null, 1],
      ['failed', null, 1],
    ])
    expect((await store.get('workspaces', WS, WS))?.usage.storage ?? 0).toBe(usedBefore)
  })

  test('refuses while storage is not connected, and an address that is not public https, without keeping anything', async () => {
    const off = worldWith(kind, { files: null })
    const refused = await off.call('POST', API_PATHS.DASHBOARD_IMAGES, { url: LOGO })
    expect(refused.status).toBe(409)
    expect(refused.body.error.code).toBe('images_off')
    const homeless = worldWith(kind, { apiUrl: null })
    expect((await homeless.call('POST', API_PATHS.DASHBOARD_IMAGES, { url: LOGO })).body.error.code).toBe('images_off')
    const { call, images, rows } = worldWith(kind)
    for (const url of ['http://cdn.example.com/logo.png', 'https://127.0.0.1/logo.png', 'https://localhost/a.png', 'logo.png']) {
      const answer = await call('POST', API_PATHS.DASHBOARD_IMAGES, { url })
      expect(answer.status).toBe(422)
      expect(answer.body.error.code).toBe('image_url')
      expect(answer.body.error.message).toContain('url')
    }
    const hosted = await call('POST', API_PATHS.DASHBOARD_IMAGES, { url: `${API}/v1/files/img_000000000000000000000000.png` })
    expect(hosted.status).toBe(422)
    expect(hosted.body.error.message).toContain('url')
    expect((await call('POST', API_PATHS.DASHBOARD_IMAGES, {})).status).toBe(422)
    expect(images.calls).toEqual([])
    expect(off.images.calls).toEqual([])
    expect(await rows()).toEqual([])
  })

  test('lists images by status and search, and removes one with its copy', async () => {
    const { call, images, files, clock } = worldWith(kind)
    const logo = (await call('POST', API_PATHS.DASHBOARD_IMAGES, { url: LOGO })).body
    clock.now += 1000
    images.faults.set(HERO, DASHBOARD_IMAGE_REASONS.large)
    const hero = (await call('POST', API_PATHS.DASHBOARD_IMAGES, { url: HERO })).body
    const all = await call('GET', API_PATHS.DASHBOARD_IMAGES)
    expect(all.body).toMatchObject({ object: 'list', total: 2, hasMore: false })
    expect(all.body.data.map((image: any) => image.id)).toEqual([hero.id, logo.id])
    const ready = await call('GET', `${API_PATHS.DASHBOARD_IMAGES}?status=ready`)
    expect(ready.body.data.map((image: any) => image.source)).toEqual([LOGO])
    const failed = await call('GET', `${API_PATHS.DASHBOARD_IMAGES}?status=failed`)
    expect(failed.body.data.map((image: any) => image.reason)).toEqual([DASHBOARD_IMAGE_REASONS.large])
    expect((await call('GET', `${API_PATHS.DASHBOARD_IMAGES}?q=hero.png`)).body.total).toBe(1)
    expect((await call('GET', `${API_PATHS.DASHBOARD_IMAGES}?limit=1`)).body).toMatchObject({ total: 2, hasMore: true })
    expect((await call('GET', `${API_PATHS.DASHBOARD_IMAGES}?status=gone`)).status).toBe(422)
    const gone = await call('DELETE', fillPath(API_PATHS.DASHBOARD_IMAGE, { id: logo.id }))
    expect(gone.body).toEqual({ object: 'image', id: logo.id, deleted: true })
    expect(await files.get(`${logo.id}.png`)).toBeNull()
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_IMAGE, { id: logo.id }))).status).toBe(404)
    expect((await call('DELETE', fillPath(API_PATHS.DASHBOARD_IMAGE, { id: logo.id }))).status).toBe(404)
    expect((await call('GET', API_PATHS.DASHBOARD_IMAGES)).body.total).toBe(1)
    const back = await call('POST', API_PATHS.DASHBOARD_IMAGES, { url: LOGO })
    expect(back.body).toMatchObject({ id: logo.id, status: 'ready' })
  })

  test('gives an address its own image in each workspace, and lets only a key that may write add one', async () => {
    const { call, ports } = worldWith(kind)
    expect(await imageIdOf(ports, 'ws_a', LOGO)).not.toBe(await imageIdOf(ports, 'ws_b', LOGO))
    expect(await imageIdOf(ports, 'ws_a', LOGO)).toBe(await imageIdOf(ports, 'ws_a', LOGO))
    const sending = await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Sender', access: 'sending' })
    const refused = await call('POST', API_PATHS.DASHBOARD_IMAGES, { url: LOGO }, sending.body.token)
    expect(refused.status).toBe(403)
    expect((await call('GET', API_PATHS.DASHBOARD_IMAGES, undefined, sending.body.token)).status).toBe(403)
    const full = await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Backend', access: 'full' })
    const added = await call('POST', API_PATHS.DASHBOARD_IMAGES, { url: LOGO }, full.body.token)
    expect(added.body.status).toBe('ready')
    expect((await call('GET', API_PATHS.DASHBOARD_IMAGES, undefined, full.body.token)).body.total).toBe(1)
  })
})

describe.each(Object.keys(STORES))('uploading an image on the %s store', (kind) => {
  const UPLOAD = API_PATHS.DASHBOARD_IMAGE_UPLOAD
  const encoded = (bytes: Uint8Array): string => Buffer.from(bytes).toString('base64')
  const padded = (size: number): string => {
    const bytes = new Uint8Array(size)
    bytes.set(fakeImageBytes())
    return encoded(bytes)
  }

  test('keeps the file, serves it at once at its own address, and answers the same image for the same file', async () => {
    const { call, send, files, images, rows } = worldWith(kind)
    const made = await call('POST', UPLOAD, { name: ' team-photo.png ', content: FAKE_IMAGE_PNG })
    expect(made.status).toBe(200)
    expect(made.body).toMatchObject({
      object: 'image',
      source: 'team-photo.png',
      origin: 'upload',
      status: 'ready',
      type: 'image/png',
      size: fakeImageBytes().byteLength,
      reason: null,
    })
    expect(made.body.id).toMatch(/^img_[0-9a-f]{24}$/)
    expect(made.body.url).toBe(`${API}/v1/files/${made.body.id}.png`)
    expect((await files.get(`${made.body.id}.png`))?.type).toBe('image/png')
    const served = await send('GET', new URL(made.body.url).pathname)
    expect(served.status).toBe(200)
    expect(served.headers.get('content-type')).toBe('image/png')
    expect(new Uint8Array(await served.arrayBuffer())).toEqual(fakeImageBytes())
    const again = await call('POST', UPLOAD, { name: 'another-name.png', content: FAKE_IMAGE_PNG })
    expect(again.body).toEqual(made.body)
    const bare = await call('POST', UPLOAD, { name: 'bare.png', content: FAKE_IMAGE_PNG.replace(/=+$/, '') })
    expect(bare.body).toEqual(made.body)
    expect(await rows()).toHaveLength(1)
    expect((await rows())[0]).toMatchObject({
      source: 'team-photo.png',
      status: 'ready',
      key: `${made.body.id}.png`,
      attempts: 0,
      dueAt: null,
    })
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_IMAGE, { id: made.body.id }))).body).toEqual(made.body)
    expect(images.calls).toEqual([])
  })

  test('reads the kind from the file itself, whatever its name says', async () => {
    const { call } = worldWith(kind)
    const kinds: [string, string, string][] = [
      [FAKE_IMAGE_PNG, 'image/png', 'png'],
      [FAKE_IMAGE_GIF, 'image/gif', 'gif'],
      [FAKE_IMAGE_WEBP, 'image/webp', 'webp'],
      [encoded(Uint8Array.from(FAKE_IMAGE_JPEG_BYTES)), 'image/jpeg', 'jpg'],
    ]
    for (const [content, type, extension] of kinds) {
      const made = await call('POST', UPLOAD, { name: 'picture.svg', content })
      expect(made.body).toMatchObject({ status: 'ready', type, origin: 'upload', source: 'picture.svg' })
      expect(made.body.url).toBe(`${API}/v1/files/${made.body.id}.${extension}`)
    }
    expect((await call('GET', API_PATHS.DASHBOARD_IMAGES)).body.total).toBe(4)
  })

  test('refuses what is not one of the four kinds, an SVG, a file over the limit and a name or content that is not one, and keeps nothing', async () => {
    const { call, rows, files } = worldWith(kind)
    const refusal = async (body: unknown) => {
      const answer = await call('POST', UPLOAD, body)
      expect(answer.status).toBe(422)
      return answer.body.error as { code: string; message: string }
    }
    const text = (value: string) => encoded(new TextEncoder().encode(value))
    expect((await refusal({ name: 'logo.png', content: text('<svg xmlns="http://www.w3.org/2000/svg"></svg>') })).code).toBe('image_svg')
    expect((await refusal({ name: 'logo.png', content: text('<?xml version="1.0"?>\n<svg xmlns="http://www.w3.org/2000/svg"/>') })).code).toBe('image_svg')
    expect((await refusal({ name: 'logo.png', content: text('%PDF-1.7 not a picture') })).code).toBe('image_kind')
    expect((await refusal({ name: 'logo.png', content: text('<html><body>logo.png</body></html>') })).code).toBe('image_kind')
    expect((await refusal({ name: 'logo.png', content: 'AA==' })).code).toBe('image_kind')
    const large = await refusal({ name: 'large.png', content: padded(DASHBOARD_IMAGE_MAX_BYTES + 1) })
    expect(large.code).toBe('image_large')
    expect(large.message).toContain(`${DASHBOARD_IMAGE_MAX_MEGABYTES} MB`)
    expect((await refusal({ name: 'huge.png', content: 'A'.repeat(DASHBOARD_IMAGE_CONTENT_MAX + 4) })).code).toBe('image_large')
    for (const content of ['not base64!', 'A', `data:image/png;base64,${FAKE_IMAGE_PNG}`, `${FAKE_IMAGE_PNG}\n`]) {
      const answer = await refusal({ name: 'logo.png', content })
      expect(answer.code).toBe('validation_error')
      expect(answer.message).toContain('content')
    }
    expect((await refusal({ name: 'logo.png' })).message).toContain('content')
    expect((await refusal({ name: 'logo.png', content: '' })).message).toContain('content')
    for (const name of ['', '   ', 'folder/logo.png', 'folder\\logo.png', 'https:cdn.example.com', 'x'.repeat(256)]) {
      const answer = await refusal({ name, content: FAKE_IMAGE_PNG })
      expect(answer.code).toBe('validation_error')
      expect(answer.message).toContain('name')
    }
    expect((await refusal({ content: FAKE_IMAGE_PNG })).message).toContain('name')
    expect(await rows()).toEqual([])
    const exact = await call('POST', UPLOAD, { name: 'exact.png', content: padded(DASHBOARD_IMAGE_MAX_BYTES) })
    expect(exact.body).toMatchObject({ status: 'ready', size: DASHBOARD_IMAGE_MAX_BYTES })
    expect((await files.get(`${exact.body.id}.png`))?.size).toBe(DASHBOARD_IMAGE_MAX_BYTES)
  })

  test('refuses while storage is not connected, and a key that may not write', async () => {
    const off = worldWith(kind, { files: null })
    const refused = await off.call('POST', UPLOAD, { name: 'logo.png', content: FAKE_IMAGE_PNG })
    expect(refused.status).toBe(409)
    expect(refused.body.error.code).toBe('images_off')
    const homeless = worldWith(kind, { apiUrl: null })
    expect((await homeless.call('POST', UPLOAD, { name: 'logo.png', content: FAKE_IMAGE_PNG })).body.error.code).toBe('images_off')
    expect(await off.rows()).toEqual([])
    const { call, ports } = worldWith(kind)
    const sending = await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Sender', access: 'sending' })
    expect((await call('POST', UPLOAD, { name: 'logo.png', content: FAKE_IMAGE_PNG }, sending.body.token)).status).toBe(403)
    const full = await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Backend', access: 'full' })
    const made = await call('POST', UPLOAD, { name: 'logo.png', content: FAKE_IMAGE_PNG }, full.body.token)
    expect(made.body).toMatchObject({ status: 'ready', origin: 'upload' })
    const binary = atob(FAKE_IMAGE_PNG)
    expect(await uploadIdOf(ports, WS, binary)).toBe(made.body.id)
    expect(await uploadIdOf(ports, 'ws_b', binary)).not.toBe(made.body.id)
    expect(await imageIdOf(ports, WS, binary)).not.toBe(made.body.id)
  })

  test('lists it beside the copies with where each came from, finds it by its name, and gives it its address back after a removal', async () => {
    const { call, send, files, clock } = worldWith(kind)
    const photo = (await call('POST', UPLOAD, { name: 'team-photo.png', content: FAKE_IMAGE_PNG })).body
    clock.now += 1000
    const logo = (await call('POST', API_PATHS.DASHBOARD_IMAGES, { url: LOGO })).body
    expect(logo).toMatchObject({ origin: 'address', source: LOGO })
    const all = await call('GET', API_PATHS.DASHBOARD_IMAGES)
    expect(all.body.data.map((image: any) => [image.id, image.origin])).toEqual([
      [logo.id, 'address'],
      [photo.id, 'upload'],
    ])
    expect((await call('GET', `${API_PATHS.DASHBOARD_IMAGES}?status=ready`)).body.total).toBe(2)
    const found = await call('GET', `${API_PATHS.DASHBOARD_IMAGES}?q=team-photo`)
    expect(found.body.data.map((image: any) => image.id)).toEqual([photo.id])
    const path = new URL(photo.url).pathname
    const gone = await call('DELETE', fillPath(API_PATHS.DASHBOARD_IMAGE, { id: photo.id }))
    expect(gone.body).toEqual({ object: 'image', id: photo.id, deleted: true })
    expect(await files.get(`${photo.id}.png`)).toBeNull()
    expect((await send('GET', path)).status).toBe(404)
    expect((await call('GET', API_PATHS.DASHBOARD_IMAGES)).body.total).toBe(1)
    clock.now += 1000
    const back = await call('POST', UPLOAD, { name: 'team-photo.png', content: FAKE_IMAGE_PNG })
    expect(back.body).toMatchObject({ id: photo.id, url: photo.url, status: 'ready' })
    expect((await send('GET', path)).status).toBe(200)
  })

  test('is not copied again when a template links it, and its address cannot be added as a copy', async () => {
    const world = worldWith(kind)
    const photo = (await world.call('POST', UPLOAD, { name: 'team-photo.png', content: FAKE_IMAGE_PNG })).body
    const designed = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, {
      name: 'Designed',
      design: {
        style: { backgroundImage: `url(${photo.url})` },
        body: [
          { kind: 'Img', src: photo.url, alt: 'The team' },
          { kind: 'Img', src: LOGO, alt: 'Logo' },
        ],
      },
    })
    expect(designed.status).toBe(200)
    expect(designed.body.design.body[0].src).toBe(photo.url)
    const written = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, {
      name: 'Written',
      html: `<img src="${photo.url}"><img src="${HERO.replace('&', '&amp;')}">`,
    })
    expect(written.status).toBe(200)
    expect((await world.rows()).map((row) => [row.source, row.status]).sort()).toEqual(
      [
        ['team-photo.png', 'ready'],
        [LOGO, 'pending'],
        [HERO, 'pending'],
      ].sort(),
    )
    const added = await world.call('POST', API_PATHS.DASHBOARD_IMAGES, { url: photo.url })
    expect(added.status).toBe(422)
    expect(added.body.error.message).toContain('url')
    expect(await copyDueImages(world.store, world.ports)).toBe(2)
    expect([...world.images.calls].sort()).toEqual([HERO, LOGO].sort())
    expect((await world.call('GET', fillPath(API_PATHS.DASHBOARD_IMAGE, { id: photo.id }))).body).toEqual(photo)
  })

  test('goes out in mail as it is written, also when a program asks to switch hosting off, and from a local address', async () => {
    const world = sendingWorld(kind)
    const photo = (await world.call('POST', UPLOAD, { name: 'team-photo.png', content: FAKE_IMAGE_PNG })).body
    const logo = await world.copyOf(LOGO)
    const written = (address: string) =>
      `<img src="${photo.url}"><td style="background-image:url(${photo.url})"><img src="${address}">`
    const sent = await world.call('POST', API_PATHS.DASHBOARD_EMAILS, { ...LETTER, html: written(LOGO) })
    expect(sent.status).toBe(200)
    expect(world.handed[0]!.email.html).toBe(written(logo))
    expect((await world.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { hostImages: false })).body.hostImages).toBe(true)
    const later = await world.call('POST', UPLOAD, { name: 'banner.gif', content: FAKE_IMAGE_GIF })
    expect(later.body).toMatchObject({ status: 'ready', origin: 'upload', type: 'image/gif', kind: 'image' })
    await world.call('POST', API_PATHS.DASHBOARD_EMAILS, { ...LETTER, html: `<img src="${later.body.url}">${written(LOGO)}` })
    expect(world.handed[1]!.email.html).toBe(`<img src="${later.body.url}">${written(logo)}`)
    const local = sendingWorld(kind, { apiUrl: 'http://localhost:2222' })
    const there = (await local.call('POST', UPLOAD, { name: 'team-photo.png', content: FAKE_IMAGE_PNG })).body
    expect(there.url).toBe(`http://localhost:2222/v1/files/${there.id}.png`)
    const kept = await local.call('POST', API_PATHS.DASHBOARD_TEMPLATES, {
      name: 'Local',
      design: { body: [{ kind: 'Img', src: there.url, alt: 'The team' }] },
    })
    expect(kept.status).toBe(200)
    expect(await local.rows()).toHaveLength(1)
    await local.call('POST', API_PATHS.DASHBOARD_EMAILS, { ...LETTER, html: `<img src="${there.url}">` })
    expect(local.handed[0]!.email.html).toBe(`<img src="${there.url}">`)
  })
})

describe.each(Object.keys(STORES))('finding the images of what is saved on the %s store', (kind) => {
  const sourcesOf = async (world: ReturnType<typeof worldWith>) => (await world.rows()).map((row) => row.source).sort()
  const forget = async (world: ReturnType<typeof worldWith>) => {
    for (const row of await world.rows()) await world.store.remove('images', WS, row.id)
  }

  test('takes the address of every image and background of a design, once, and fetches nothing while saving', async () => {
    const world = worldWith(kind)
    const made = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, {
      name: 'Designed',
      design: {
        style: { backgroundImage: "url('https://cdn.example.com/page.png')" },
        body: [
          {
            kind: 'Section',
            style: { backgroundImage: 'url(https://cdn.example.com/section.png)' },
            children: [
              { kind: 'Img', src: LOGO, alt: 'Logo' },
              { kind: 'Img', src: HERO, alt: 'Hero' },
              { kind: 'Img', src: LOGO, alt: 'The logo again' },
              { kind: 'Img', src: '{{PICTURE}}', alt: 'Filled in later' },
              { kind: 'Img', src: 'http://cdn.example.com/plain.png', alt: 'Not https' },
              { kind: 'Img', src: `${API}/v1/files/img_000000000000000000000000.png`, alt: 'Already ours' },
              { kind: 'Img', src: 'https://localhost/private.png', alt: 'Not public' },
              { kind: 'Text', text: 'See https://cdn.example.com/in-text.png' },
              { kind: 'Link', href: 'https://cdn.example.com/linked.png', text: 'A link to a picture' },
            ],
          },
        ],
      },
    })
    expect(made.status).toBe(200)
    expect(await sourcesOf(world)).toEqual(
      [HERO, LOGO, 'https://cdn.example.com/page.png', 'https://cdn.example.com/section.png'].sort(),
    )
    for (const row of await world.rows()) {
      expect(row).toMatchObject({ status: 'pending', key: null, attempts: 0, dueAt: START, workspaceId: WS })
    }
    expect(world.images.calls).toEqual([])
    const listed = await world.call('GET', `${API_PATHS.DASHBOARD_IMAGES}?status=pending`)
    expect(listed.body.total).toBe(4)
    expect(listed.body.data[0]).toMatchObject({ status: 'pending', url: null, type: null, size: null, reason: null })
  })

  test('takes the src of every img tag of hand-written HTML, and of no other tag', async () => {
    const world = worldWith(kind)
    const html = [
      `<p><img src="${LOGO}" alt="">`,
      `<img alt='two' src='https://cdn.example.com/a.png?x=1&amp;y=2'>`,
      '<IMG SRC="https://cdn.example.com/upper.png">',
      '<img data-src="https://cdn.example.com/lazy.png" src="{{PICTURE}}">',
      '<img src="https://cdn.example.com/{{NAME}}.png">',
      '<source src="https://cdn.example.com/film.mp4">',
      '<a href="https://cdn.example.com/linked.png">a link</a>',
      '<img src="/relative.png"><img src="http://cdn.example.com/plain.png"></p>',
    ].join('')
    const made = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Written', html })
    expect(made.status).toBe(200)
    expect(made.body.html).toBe(html)
    expect(await sourcesOf(world)).toEqual(
      [LOGO, 'https://cdn.example.com/a.png?x=1&y=2', 'https://cdn.example.com/upper.png'].sort(),
    )
    expect(world.images.calls).toEqual([])
  })

  test('takes an image named in a background attribute or in the CSS of hand-written HTML, and the font of an @font-face rule, and leaves data and text alone', async () => {
    const world = worldWith(kind)
    const picture = (name: string) => `https://cdn.example.com/${name}.png`
    const html = [
      `<table BACKGROUND='${picture('table')}?a=1&amp;b=2'><tr>`,
      `<td background="${picture('cell')}" style="background-image:url(${picture('cell')})">`,
      `<div style="background:#fff url(&quot;${picture('quoted')}&quot;) no-repeat; color:red">`,
      `<div style="font-family:&quot;Inter&quot;;background-image:url(&#x27;${picture('after-font')}?w=1&amp;h=2&#x27;)">`,
      `<div style='BACKGROUND-IMAGE: url("${picture('single')}")'>`,
      `<div style="background:image-set(&quot;${picture('set-quoted')}?a=1&amp;b=2&quot; 1x)">`,
      '<style type="text/css">',
      `@font-face{font-family:Brand;src:url(https://cdn.example.com/brand.woff2) format("woff2")}`,
      `.hero{background-image:url('${picture('style')}')}`,
      `/* .old{background:url(${picture('commented')})} */`,
      `@media (max-width:600px){.hero{background-image:url(${picture('phone')}) !important}}`,
      `li{list-style-image:url(${picture('bullet')})}`,
      `.s{background-image:-webkit-image-set("${picture('set')}" 1x, url(${picture('set-url')}) 2x)}`,
      `.x::before{content:url(${picture('before')})}`,
      '.y{background:url(data:image/png;base64,iVBORw0KGgo=)}',
      `.z{cursor:url(${picture('cursor')}),auto}`,
      `.v{background-image:url(${picture('{{NAME}}')})}`,
      `.w{background-image:url(http://cdn.example.com/plain.png)}`,
      '</style>',
      `<p>url(${picture('in-text')}) and background="${picture('in-text-attribute')}"</p>`,
      `<div data-background="${picture('data-attribute')}"></div>`,
      '</td></tr></table>',
    ].join('')
    const made = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Backgrounds', html })
    expect(made.status).toBe(200)
    expect(made.body.html).toBe(html)
    expect(await sourcesOf(world)).toEqual(
      [
        `${picture('table')}?a=1&b=2`,
        picture('cell'),
        picture('quoted'),
        `${picture('after-font')}?w=1&h=2`,
        picture('single'),
        picture('style'),
        picture('phone'),
        picture('bullet'),
        picture('set'),
        picture('set-url'),
        `${picture('set-quoted')}?a=1&b=2`,
        picture('before'),
        'https://cdn.example.com/brand.woff2',
      ].sort(),
    )
    const font = (await world.rows()).find((row) => row.source === 'https://cdn.example.com/brand.woff2')
    expect(font?.kind).toBe('font')
    expect((await world.rows()).filter((row) => row.kind === 'image')).toHaveLength(12)
    expect(world.images.calls).toEqual([])
  })

  test('takes the images and the fonts of a design: its custom code, its CSS and its list of fonts', async () => {
    const world = worldWith(kind)
    const picture = (name: string) => `https://cdn.example.com/${name}.png`
    const made = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, {
      name: 'Coded',
      design: {
        fonts: [
          {
            family: 'Brand',
            fallback: 'Arial, sans-serif',
            url: 'https://cdn.example.com/listed.woff2',
            format: 'woff2',
          },
        ],
        css: [
          `.hero{background-image:url(${picture('design-css')}) !important}`,
          '@font-face{font-family:Other;src:url(https://cdn.example.com/other.woff2)}',
        ].join(''),
        body: [
          {
            kind: 'Html',
            text: [
              `<table><tr><td background="${picture('code-cell')}" style="background:url('${picture('code-inline')}')">`,
              `<img src="${picture('code-img')}"></td></tr></table>`,
              `<style>.band{background-image:url(${picture('code-style')})}</style>`,
            ].join(''),
          },
          { kind: 'Text', text: `url(${picture('words')})` },
        ],
      },
    })
    expect(made.status).toBe(200)
    expect(await sourcesOf(world)).toEqual(
      [
        picture('design-css'),
        picture('code-cell'),
        picture('code-inline'),
        picture('code-img'),
        picture('code-style'),
        'https://cdn.example.com/listed.woff2',
        'https://cdn.example.com/other.woff2',
      ].sort(),
    )
    const fonts = (await world.rows()).filter((row) => row.kind === 'font').map((row) => row.source)
    expect(fonts.sort()).toEqual(['https://cdn.example.com/listed.woff2', 'https://cdn.example.com/other.woff2'])
    expect(world.images.calls).toEqual([])
  })

  test('keeps the limit of one save for images in CSS, and copies them into the storage they count toward', async () => {
    const world = worldWith(kind)
    const used = async () => (await world.store.get('workspaces', WS, WS))?.usage.storage ?? 0
    const css = Array.from(
      { length: 60 },
      (_, index) => `.p${index}{background-image:url(https://cdn.example.com/css-${index}.png)}`,
    ).join('')
    const made = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, {
      name: 'Styled',
      html: `<style>${css}</style><p>Hi</p>`,
    })
    expect(made.status).toBe(200)
    expect(await world.rows()).toHaveLength(DASHBOARD_IMAGES_PER_SAVE)
    await world.call('PATCH', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: made.body.id }), { name: 'Styled again' })
    expect(await world.rows()).toHaveLength(60)
    const before = await used()
    world.clock.now += 1000
    expect(await copyDueImages(world.store, world.ports)).toBe(10)
    expect((await world.rows()).filter((row) => row.status === 'ready')).toHaveLength(10)
    expect(await used()).toBe(before + 10 * fakeImageBytes().byteLength)
    const workspace = await world.store.get('workspaces', WS, WS)
    const limit = workspace ? (planLimitsOf(workspace).storage ?? 0) : 0
    expect(limit).toBeGreaterThan(0)
    await world.store.adjust('workspaces', WS, WS, { at: world.clock.now, set: { 'usage.storage': limit } })
    expect(await copyDueImages(world.store, world.ports)).toBe(10)
    const full = (await world.rows()).filter((row) => row.status === 'failed')
    expect(full).toHaveLength(10)
    expect(full.map((row) => row.reason)).toEqual(Array.from({ length: 10 }, () => DASHBOARD_IMAGE_REASONS.full))
    expect(await used()).toBe(limit)
  })

  test('adds fifty new addresses for one save at most, and the rest with the next one', async () => {
    const world = worldWith(kind)
    const html = Array.from({ length: 60 }, (_, index) => `<img src="https://cdn.example.com/many-${index}.png">`).join('')
    const made = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Many', html })
    expect(await world.rows()).toHaveLength(DASHBOARD_IMAGES_PER_SAVE)
    await world.call('PATCH', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: made.body.id }), { name: 'Many more' })
    expect(await world.rows()).toHaveLength(60)
    await world.call('PATCH', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: made.body.id }), { name: 'The same' })
    expect(await world.rows()).toHaveLength(60)
  })

  test('looks again whenever a template is created, updated, edited, duplicated or restored', async () => {
    const world = worldWith(kind)
    const picture = (name: string) => `https://cdn.example.com/${name}.png`
    const made = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, {
      name: 'Saved',
      design: { body: [{ kind: 'Img', id: 'picture', src: picture('created'), alt: 'A picture' }] },
    })
    const path = fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: made.body.id })
    expect(await sourcesOf(world)).toEqual([picture('created')])
    await world.call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: made.body.id }))
    await world.call('PATCH', path, {
      design: { body: [{ kind: 'Img', id: 'picture', src: picture('updated'), alt: 'A picture' }] },
    })
    expect(await sourcesOf(world)).toEqual([picture('created'), picture('updated')])
    const edited = await world.call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_EDIT, { id: made.body.id }), {
      operations: [{ op: 'update', id: 'picture', set: { src: picture('edited') } }],
    })
    expect(edited.status).toBe(200)
    expect(await sourcesOf(world)).toEqual([picture('created'), picture('edited'), picture('updated')])
    await forget(world)
    const copy = await world.call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_DUPLICATE, { id: made.body.id }))
    expect(copy.status).toBe(200)
    expect(await sourcesOf(world)).toEqual([picture('edited')])
    await forget(world)
    const restored = await world.call(
      'POST',
      fillPath(API_PATHS.DASHBOARD_TEMPLATE_RESTORE, { id: made.body.id, version: 1 }),
    )
    expect(restored.status).toBe(200)
    expect(await sourcesOf(world)).toEqual([picture('created')])
    await forget(world)
    await world.call('GET', path)
    await world.call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: made.body.id }))
    await world.call('POST', API_PATHS.DASHBOARD_TEMPLATE_RENDER, {
      design: { body: [{ kind: 'Img', src: picture('rendered'), alt: 'A picture' }] },
    })
    const sent = await world.call('POST', API_PATHS.DASHBOARD_EMAILS, {
      from: 'Acme <hello@mail.example.com>',
      to: 'ada@example.com',
      subject: 'A plain send',
      html: `<img src="${picture('sent')}">`,
    })
    expect(sent.status).toBe(200)
    expect(await world.rows()).toEqual([])
    expect(world.images.calls).toEqual([])
  })

  test('looks again whenever a broadcast is created, updated, edited or duplicated', async () => {
    const world = worldWith(kind)
    const picture = (name: string) => `https://cdn.example.com/${name}.png`
    const made = await world.call('POST', API_PATHS.DASHBOARD_BROADCASTS, {
      name: 'News',
      audienceId: 'aud_01',
      from: 'Acme <news@mail.example.com>',
      html: `<img src="${picture('created')}">`,
    })
    expect(made.status).toBe(200)
    expect(await sourcesOf(world)).toEqual([picture('created')])
    const path = fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: made.body.id })
    const changed = await world.call('PATCH', path, {
      design: { body: [{ kind: 'Img', src: picture('updated'), alt: 'A picture' }] },
    })
    expect(changed.status).toBe(200)
    expect(await sourcesOf(world)).toEqual([picture('created'), picture('updated')])
    const edited = await world.call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_EDIT, { id: made.body.id }), {
      operations: [{ op: 'update', id: 'b0', set: { src: picture('edited') } }],
    })
    expect(edited.status).toBe(200)
    expect(await sourcesOf(world)).toEqual([picture('created'), picture('edited'), picture('updated')])
    await forget(world)
    const copy = await world.call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_DUPLICATE, { id: made.body.id }))
    expect(copy.status).toBe(200)
    expect(await sourcesOf(world)).toEqual([picture('edited')])
  })

  test('keeps no address while storage is not connected, and one whatever the old hosting switch says', async () => {
    const body = { name: 'Quiet', html: `<img src="${LOGO}">` }
    const unconnected = worldWith(kind, { files: null })
    expect((await unconnected.call('POST', API_PATHS.DASHBOARD_TEMPLATES, body)).status).toBe(200)
    expect(await unconnected.rows()).toEqual([])
    const homeless = worldWith(kind, { apiUrl: null })
    await homeless.call('POST', API_PATHS.DASHBOARD_TEMPLATES, body)
    expect(await homeless.rows()).toEqual([])
    const world = worldWith(kind)
    await world.store.adjust('workspaces', WS, WS, { at: START, set: { hostImages: false } })
    const made = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, body)
    expect(made.status).toBe(200)
    expect(await sourcesOf(world)).toEqual([LOGO])
  })

  test('looks once more at every template and broadcast of a workspace that had hosting off', async () => {
    const world = worldWith(kind)
    const template = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Quiet', html: `<img src="${LOGO}">` })
    await world.call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: template.body.id }))
    await world.call('PATCH', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: template.body.id }), { html: `<img src="${HERO}">` })
    await forget(world)
    expect(await world.rows()).toEqual([])
    expect(await sweepMarkedWorkspace(world.store, world.ports)).toBe(false)
    await world.store.adjust('workspaces', WS, WS, { at: START, set: { imageSweep: 'due' } })
    expect(await sweepMarkedWorkspace(world.store, world.ports)).toBe(true)
    expect((await sourcesOf(world)).sort()).toEqual([HERO, LOGO].sort())
    expect((await world.rows()).map((row) => row.status)).toEqual(['pending', 'pending'])
    expect((await world.store.get('workspaces', WS, WS))?.imageSweep).toBe('done')
    expect(await sweepMarkedWorkspace(world.store, world.ports)).toBe(false)
    expect(world.images.calls).toEqual([])
  })
})

describe.each(Object.keys(STORES))('the schedule that copies images on the %s store', (kind) => {
  let made = 0
  const saved = async (world: ReturnType<typeof worldWith>, ...sources: string[]) => {
    made += 1
    const html = sources.map((source) => `<img src="${source}">`).join('')
    const answer = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: `Template ${made}`, html })
    expect(answer.status).toBe(200)
  }

  test('copies a waiting image once, however often it runs', async () => {
    const world = worldWith(kind)
    await saved(world, LOGO, HERO)
    world.clock.now += 5_000
    const ran = await Promise.all([
      copyDueImages(world.store, world.ports),
      copyDueImages(world.store, world.ports),
    ])
    expect(ran.reduce((sum, count) => sum + count, 0)).toBe(2)
    expect(await copyDueImages(world.store, world.ports)).toBe(0)
    expect([...world.images.calls].sort()).toEqual([HERO, LOGO].sort())
    for (const row of await world.rows()) {
      expect(row).toMatchObject({
        status: 'ready',
        key: `${row.id}.png`,
        type: 'image/png',
        size: fakeImageBytes().byteLength,
        attempts: 1,
        dueAt: null,
        reason: null,
        updatedAt: START + 5_000,
      })
      expect((await world.files.get(`${row.id}.png`))?.size).toBe(fakeImageBytes().byteLength)
    }
    const listed = await world.call('GET', `${API_PATHS.DASHBOARD_IMAGES}?status=ready`)
    expect(listed.body.total).toBe(2)
    expect(listed.body.data[0].url).toBe(`${API}/v1/files/${listed.body.data[0].id}.png`)
  })

  test('a slow host of one workspace keeps nobody else waiting, and what is left goes on in the next run', async () => {
    const world = worldWith(kind)
    const slow = Array.from({ length: 9 }, (_, index) => imageRow(`img_slow${index}`, { workspaceId: 'ws_slow', createdAt: 10 + index, dueAt: 10 + index }))
    const quick = imageRow('img_quick', { workspaceId: 'ws_quick', createdAt: 5_000, dueAt: 5_000 })
    const { workspace } = demoSeed(START)
    for (const id of ['ws_slow', 'ws_quick']) await world.store.put('workspaces', { ...workspace, id, workspaceId: id })
    await world.store.putMany('images', [...slow, quick])
    let going = 0
    let most = 0
    const ports: DashboardPorts = {
      ...world.ports,
      download: async (source) => {
        if (source === quick.source) return world.images.download(source)
        going += 1
        most = Math.max(most, going)
        await new Promise((resolve) => setTimeout(resolve, 2))
        world.clock.now += 9_000
        going -= 1
        return world.images.download(source)
      },
    }
    expect(await copyDueImages(world.store, ports)).toBe(4)
    expect(most).toBe(1)
    expect((await world.store.get('images', 'ws_quick', 'img_quick'))?.status).toBe('ready')
    const left = (await world.store.list('images', { workspaceId: 'ws_slow', filters: { status: 'pending' }, limit: 100, offset: 0 })).rows
    expect(left).toHaveLength(6)
    expect(left.every((row) => row.attempts === 0 && row.dueAt !== null && row.dueAt <= world.clock.now)).toBe(true)
    expect(await copyDueImages(world.store, world.ports)).toBe(6)
  })

  test('copies ten at most in one run', async () => {
    const world = worldWith(kind)
    await saved(world, ...Array.from({ length: 13 }, (_, index) => `https://cdn.example.com/batch-${index}.png`))
    expect(await copyDueImages(world.store, world.ports)).toBe(10)
    expect(world.images.calls).toHaveLength(10)
    expect(await copyDueImages(world.store, world.ports)).toBe(3)
    expect(world.images.calls).toHaveLength(13)
  })

  test('tries three times with a growing wait and then gives up with the reason', async () => {
    const world = worldWith(kind)
    world.images.faults.set(LOGO, DASHBOARD_IMAGE_REASONS.unreachable)
    await saved(world, LOGO)
    const row = async () => (await world.rows())[0]!
    expect(await copyDueImages(world.store, world.ports)).toBe(1)
    expect(await row()).toMatchObject({
      status: 'pending',
      attempts: 1,
      reason: DASHBOARD_IMAGE_REASONS.unreachable,
      dueAt: START + 60_000,
    })
    expect(await copyDueImages(world.store, world.ports)).toBe(0)
    world.clock.now = START + 60_000
    expect(await copyDueImages(world.store, world.ports)).toBe(1)
    expect(await row()).toMatchObject({ status: 'pending', attempts: 2, dueAt: START + 360_000 })
    world.clock.now = START + 359_999
    expect(await copyDueImages(world.store, world.ports)).toBe(0)
    world.clock.now = START + 360_000
    expect(await copyDueImages(world.store, world.ports)).toBe(1)
    expect(await row()).toMatchObject({
      status: 'failed',
      attempts: 3,
      dueAt: null,
      key: null,
      reason: DASHBOARD_IMAGE_REASONS.unreachable,
    })
    world.clock.now += 86_400_000
    expect(await copyDueImages(world.store, world.ports)).toBe(0)
    expect(world.images.calls).toEqual([LOGO, LOGO, LOGO])
    const shown = await world.call('GET', `${API_PATHS.DASHBOARD_IMAGES}?status=failed`)
    expect(shown.body.data[0]).toMatchObject({ url: null, reason: DASHBOARD_IMAGE_REASONS.unreachable })
    await saved(world, LOGO)
    expect(await copyDueImages(world.store, world.ports)).toBe(0)
    world.images.faults.clear()
    const again = await world.call('POST', API_PATHS.DASHBOARD_IMAGES, { url: LOGO })
    expect(again.body).toMatchObject({ status: 'ready', reason: null })
    expect(world.images.calls).toHaveLength(4)
  })

  test('copies at once an image that is added while it waits, and leaves it alone afterwards', async () => {
    const world = worldWith(kind)
    await saved(world, LOGO)
    const added = await world.call('POST', API_PATHS.DASHBOARD_IMAGES, { url: LOGO })
    expect(added.body.status).toBe('ready')
    expect(await copyDueImages(world.store, world.ports)).toBe(0)
    expect(world.images.calls).toEqual([LOGO])
    expect(await world.rows()).toHaveLength(1)
  })

  test('copies whatever the old hosting switch says, and fetches nothing while storage is not connected', async () => {
    const world = worldWith(kind)
    await saved(world, LOGO)
    await world.store.adjust('workspaces', WS, WS, { at: START, set: { hostImages: false } })
    expect(await copyDueImages(world.store, world.ports)).toBe(1)
    expect((await world.rows())[0]).toMatchObject({ status: 'ready', kind: 'image' })
    expect(world.images.calls).toEqual([LOGO])
    const later = worldWith(kind)
    await saved(later, LOGO)
    later.ports.files = null
    expect(await copyDueImages(later.store, later.ports)).toBe(0)
    expect((await later.rows())[0]).toMatchObject({ status: 'pending', attempts: 0 })
    expect(later.images.calls).toEqual([])
  })
})

describe.each(Object.keys(STORES))('linking the copy in outgoing mail on the %s store', (kind) => {
  test('swaps the whole address in src, in background and in the url() of CSS, in a plain send, and leaves every other mention alone', async () => {
    const world = sendingWorld(kind)
    const logo = await world.copyOf(LOGO)
    const hero = await world.copyOf(HERO)
    const escaped = HERO.replace('&', '&amp;')
    const written = (one: string, two: string) =>
      [
        `<img src="${one}" alt="Logo">`,
        `<img alt='Hero' src='${two}'>`,
        `<td style="background-image:url(${one})">`,
        `<td style="background:url(&#x27;${one}&#x27;) no-repeat">`,
        `<td style='background-image: url("${one}")'>`,
        `<v:fill type="frame" src="${one}" />`,
        `<td background="${one}">`,
        `<table BACKGROUND='${two}'>`,
        `<style>.hero{background-image:url(${one})} .band{background:#000 url('${two}')}</style>`,
      ].join('')
    const untouched = [
      `<a href="${LOGO}">${LOGO}</a>`,
      `<img src="${LOGO}?v=2">`,
      `<img src="${LOGO}.webp">`,
      '<img src="https://cdn.example.com/unknown.png">',
      `<p>src="${LOGO}" and url(https://cdn.example.com/unknown.png)</p>`,
      `<p>url(${LOGO}) and background="${LOGO}" are words here</p>`,
      `<td data-background="${LOGO}">`,
      '<style>@font-face{font-family:Brand;src:url(https://cdn.example.com/brand.woff2)}</style>',
      '<td style="background:url(data:image/png;base64,iVBORw0KGgo=)">',
      '<img src="{{PICTURE}}">',
    ].join('')
    const sent = await world.call('POST', API_PATHS.DASHBOARD_EMAILS, {
      ...LETTER,
      html: `${written(LOGO, escaped)}${untouched}`,
    })
    expect(sent.status).toBe(200)
    expect(world.handed).toHaveLength(1)
    expect(world.handed[0]!.email.html).toBe(`${written(logo, hero)}${untouched}`)
    expect(sent.body.html).toBe(world.handed[0]!.email.html)
    const read = await world.call('GET', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: sent.body.id }))
    expect(read.body.html).toBe(world.handed[0]!.email.html)
    expect(await world.rows()).toHaveLength(2)
    const batch = await world.call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, {
      emails: [
        { ...LETTER, html: `<img src="${LOGO}">` },
        { ...LETTER, to: 'linus@example.com', html: `<img src="${escaped}">`, text: `See ${LOGO}` },
      ],
    })
    expect(batch.body.sent).toBe(2)
    expect(world.handed.slice(1).map((letter) => letter.email.html)).toEqual([
      `<img src="${logo}">`,
      `<img src="${hero}">`,
    ])
    expect(world.handed[2]!.email.text).toBe(`See ${LOGO}`)
  })

  test('links the copy whatever the old switch says, copies a waiting image on its way out, leaves out one that failed, and links an address as it is only while storage is not connected', async () => {
    const html = `<img src="${LOGO}"><td style="background-image:url(${LOGO})">`
    const world = sendingWorld(kind)
    const logo = await world.copyOf(LOGO)
    await world.store.adjust('workspaces', WS, WS, { at: START, set: { hostImages: false } })
    await world.call('POST', API_PATHS.DASHBOARD_EMAILS, { ...LETTER, html })
    expect(world.handed[0]!.email.html).toBe(`<img src="${logo}"><td style="background-image:url(${logo})">`)
    world.ports.files = null
    await world.call('POST', API_PATHS.DASHBOARD_EMAILS, { ...LETTER, html })
    expect(world.handed[1]!.email.html).toBe(html)
    const waiting = sendingWorld(kind)
    await waiting.call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Waiting', html })
    waiting.images.faults.set(HERO, DASHBOARD_IMAGE_REASONS.large)
    await waiting.call('POST', API_PATHS.DASHBOARD_IMAGES, { url: HERO })
    expect((await waiting.rows()).map((row) => row.status).sort()).toEqual(['failed', 'pending'])
    await waiting.call('POST', API_PATHS.DASHBOARD_EMAILS, {
      ...LETTER,
      html: `${html}<img alt="Hero" src="${HERO}"><td style="background:url(${HERO}) no-repeat">`,
    })
    const copied = (await waiting.rows()).find((row) => row.source === LOGO)
    expect(copied?.status).toBe('ready')
    const kept = `${API}/v1/files/${copied?.key}`
    expect(waiting.handed[0]!.email.html).toBe(
      `<img src="${kept}"><td style="background-image:url(${kept})"><img alt="Hero"><td style="background:none no-repeat">`,
    )
    const homeless = sendingWorld(kind, { apiUrl: null })
    await homeless.call('POST', API_PATHS.DASHBOARD_EMAILS, { ...LETTER, html })
    expect(homeless.handed[0]!.email.html).toBe(html)
    const local = sendingWorld(kind, { apiUrl: 'http://localhost:2222' })
    expect(await local.copyOf(LOGO)).toContain('http://localhost:2222/v1/files/img_')
    await local.call('POST', API_PATHS.DASHBOARD_EMAILS, { ...LETTER, html })
    expect(local.handed[0]!.email.html).toBe(html)
    const unlinked = worldWith(kind)
    await unlinked.call('POST', API_PATHS.DASHBOARD_IMAGES, { url: LOGO })
    const queued = await unlinked.call('POST', API_PATHS.DASHBOARD_EMAILS, { ...LETTER, html })
    expect(queued.body.status).toBe('queued')
    expect(queued.body.html).toContain('/v1/files/img_')
  })

  test('links the copy in an email built from a template and in its test, and keeps the template as it was written', async () => {
    const world = sendingWorld(kind)
    const html = `<h1>Hi {{NAME}}</h1><img src="${LOGO}">`
    const made = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, {
      name: 'Welcome',
      subject: 'Welcome {{NAME}}',
      html,
      from: LETTER.from,
      defaults: { NAME: 'there' },
    })
    await world.call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: made.body.id }))
    expect(await copyDueImages(world.store, world.ports)).toBe(1)
    const logo = (await world.call('GET', `${API_PATHS.DASHBOARD_IMAGES}?status=ready`)).body.data[0].url as string
    const sent = await world.call('POST', API_PATHS.DASHBOARD_EMAILS, {
      to: 'ada@example.com',
      template: { id: made.body.id, variables: { NAME: 'Ada' } },
    })
    expect(sent.status).toBe(200)
    expect(world.handed[0]!.email.html).toBe(`<h1>Hi Ada</h1><img src="${logo}">`)
    const tried = await world.call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_TEST, { id: made.body.id }), {
      to: 'ada@example.com',
    })
    expect(tried.status).toBe(200)
    expect(world.handed[1]!.email.html).toBe(`<h1>Hi there</h1><img src="${logo}">`)
    const kept = await world.call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: made.body.id }))
    expect(kept.body.html).toBe(html)
  })

  test('links the copy in the HTML a design is compiled into, and shows the editor the copies too', async () => {
    const world = sendingWorld(kind)
    const design = {
      style: { backgroundImage: `url('${LOGO}')`, maxWidth: '600px' },
      css: `.band{background-image:url(${LOGO}) !important}`,
      body: [
        { kind: 'Img', id: 'hero', src: HERO, alt: 'Hero' },
        { kind: 'Section', id: 'band', style: { backgroundImage: `url(${LOGO})` }, children: [] },
        {
          kind: 'Html',
          id: 'code',
          text: `<table><tr><td background="${LOGO}" style="background-image:url('${HERO}')">Hi</td></tr></table>`,
        },
      ],
    }
    const made = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, {
      name: 'Designed',
      subject: 'Designed',
      from: LETTER.from,
      design,
    })
    expect(made.status).toBe(200)
    expect(made.body.html).toContain(HERO.replace('&', '&amp;'))
    await world.call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: made.body.id }))
    expect(await copyDueImages(world.store, world.ports)).toBe(2)
    const copies = (await world.call('GET', `${API_PATHS.DASHBOARD_IMAGES}?status=ready`)).body.data as any[]
    const logo = copies.find((image) => image.source === LOGO).url as string
    const hero = copies.find((image) => image.source === HERO).url as string
    await world.call('POST', API_PATHS.DASHBOARD_EMAILS, { to: 'ada@example.com', template: { id: made.body.id } })
    const handed = world.handed[0]!.email.html ?? ''
    expect(handed).toContain(`src="${hero}"`)
    expect(handed).toContain(`background="${logo}"`)
    expect(handed).toContain(`.band{background-image:url(${logo}) !important}`)
    expect(handed.split(logo)).toHaveLength(5)
    expect(handed.split(hero)).toHaveLength(3)
    expect(handed).not.toContain('cdn.example.com')
    const kept = await world.call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: made.body.id }))
    expect(kept.body.html).toBe(made.body.html)
    expect(kept.body.design.body[0].src).toBe(HERO)
    const rendered = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATE_RENDER, { design, marks: true })
    expect(rendered.body.html).toContain(`src="${hero}"`)
    expect(rendered.body.html).toContain(`background="${logo}"`)
    expect(rendered.body.html).not.toContain('cdn.example.com')
  })

  test('links the copy in every email of a broadcast and in its test', async () => {
    const world = sendingWorld(kind)
    const logo = await world.copyOf(LOGO)
    for (const email of ['ada@example.com', 'linus@example.com']) {
      const added = await world.call('POST', API_PATHS.DASHBOARD_CONTACTS, { audienceIds: ['aud_01'], email })
      expect(added.status).toBe(200)
    }
    const made = await world.call('POST', API_PATHS.DASHBOARD_BROADCASTS, {
      name: 'News',
      subject: 'News for {{email}}',
      audienceId: 'aud_01',
      from: 'Acme <news@mail.example.com>',
      html: `<body><img src="${LOGO}"><p>Hello {{email}}</p></body>`,
    })
    const tried = await world.call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_TEST, { id: made.body.id }), {
      to: 'ada@example.com',
    })
    expect(tried.status).toBe(200)
    expect(world.handed[0]!.email.html).toContain(`<img src="${logo}">`)
    const sent = await world.call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: made.body.id }))
    expect(sent.status).toBe(200)
    const letters = world.handed.slice(1)
    expect(letters.length).toBeGreaterThanOrEqual(2)
    for (const letter of letters) {
      expect(letter.email.broadcastId).toBe(made.body.id)
      expect(letter.email.html).toContain(`<img src="${logo}">`)
      expect(letter.email.html).not.toContain(LOGO)
    }
    const stored = (await world.store.list('emails', { workspaceId: WS, filters: { broadcastId: made.body.id }, limit: 50, offset: 0 })).rows
    expect(stored.length).toBe(letters.length)
    expect(stored.every((row) => row.html?.includes(logo))).toBe(true)
    const kept = await world.call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: made.body.id }))
    expect(kept.body.html).toContain(`<img src="${LOGO}">`)
  })

  test('links the copy in the email an automation step sends', async () => {
    const world = sendingWorld(kind)
    const logo = await world.copyOf(LOGO)
    const made = await world.call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
      name: 'Greets',
      trigger: { kind: 'manual' },
      steps: [
        {
          id: 'greet',
          kind: 'send_email',
          from: LETTER.from,
          subject: 'Hello',
          html: `<img src="${LOGO}"><p>Hello</p>`,
        },
      ],
    })
    expect(made.status).toBe(200)
    const live = await world.call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id: made.body.id }))
    expect(live.body.status).toBe('active')
    const run = await world.call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_ENROLL, { id: made.body.id }), {
      email: 'ada@example.com',
    })
    expect(run.status).toBe(200)
    await advanceAutomations(world.store, world.ports)
    expect(world.handed).toHaveLength(1)
    expect(world.handed[0]!.email.html).toBe(`<img src="${logo}"><p>Hello</p>`)
    const stored = await world.store.get('emails', WS, world.handed[0]!.email.id)
    expect(stored?.html).toBe(`<img src="${logo}"><p>Hello</p>`)
    expect(stored?.automation?.id).toBe(made.body.id)
  })

  test('hands every email to delivery through the one function that links the copies', async () => {
    const folder = join(import.meta.dir, '..', 'src', 'lib', 'dashboard')
    const callers: string[] = []
    for await (const file of new Glob('*.ts').scan(folder)) {
      const source = readFileSync(join(folder, file), 'utf8')
      if (/ports\s*\.\s*deliver(?:Many)?\s*(?:\?\.)?\s*\(/.test(source)) callers.push(file)
    }
    expect(callers).toEqual(['hand-over.ts'])
  })
})

describe.each(Object.keys(STORES))('serving a copy on the %s store', (kind) => {
  test('answers the bytes with their type, for ever, to anyone, and 404 for everything else', async () => {
    const world = worldWith(kind)
    const added = (await world.call('POST', API_PATHS.DASHBOARD_IMAGES, { url: LOGO })).body
    const path = new URL(added.url).pathname
    expect(path).toBe(fillPath(API_PATHS.DASHBOARD_FILE, { key: `${added.id}.png` }))
    const served = await world.send('GET', path)
    expect(served.status).toBe(200)
    expect(served.headers.get('content-type')).toBe('image/png')
    expect(served.headers.get('cache-control')).toBe('public, max-age=31536000, immutable')
    expect(served.headers.get('x-content-type-options')).toBe('nosniff')
    expect(new Uint8Array(await served.arrayBuffer())).toEqual(fakeImageBytes())
    for (const key of [
      'img_000000000000000000000000.png',
      `${added.id}.jpg`,
      `${added.id}.svg`,
      added.id,
      `${added.id}.png.html`,
      `${added.id.toUpperCase()}.png`,
      '..%2Fsecret',
      'nope',
    ]) {
      const missing = await world.send('GET', `/v1/files/${key}`)
      expect(missing.status).toBe(404)
      expect(missing.headers.get('cache-control')).toBeNull()
      expect(((await missing.json()) as any).error.code).toBe('not_found')
    }
    expect((await world.send('POST', path, {})).status).not.toBe(200)
    await world.call('DELETE', fillPath(API_PATHS.DASHBOARD_IMAGE, { id: added.id }))
    expect((await world.send('GET', path)).status).toBe(404)
    const off = worldWith(kind, { files: null })
    expect((await off.send('GET', path)).status).toBe(404)
  })

  test('writes no log and counts no request, even when a key comes with it', async () => {
    const world = worldWith(kind)
    const added = (await world.call('POST', API_PATHS.DASHBOARD_IMAGES, { url: LOGO })).body
    const path = new URL(added.url).pathname
    const key = (await world.call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Backend', access: 'full' })).body.token
    expect((await world.call('GET', API_PATHS.DASHBOARD_IMAGES, undefined, key)).status).toBe(200)
    const logs = async () => (await world.call('GET', API_PATHS.DASHBOARD_LOGS)).body
    const requests = async () => (await world.store.get('workspaces', WS, WS))?.usage.requests
    const before = { logs: await logs(), requests: await requests() }
    expect(before.logs.data[0].path).toBe('/images')
    for (const target of [path, '/v1/files/img_000000000000000000000000.png', '/v1/files/nope']) {
      await world.send('GET', target, undefined, key)
    }
    expect(await logs()).toEqual(before.logs)
    expect(await requests()).toBe(before.requests)
  })

  test('removes the copies of a workspace when it is closed', async () => {
    const world = worldWith(kind)
    const added = (await world.call('POST', API_PATHS.DASHBOARD_IMAGES, { url: LOGO })).body
    await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Waiting', html: `<img src="${HERO}">` })
    expect(await world.files.get(`${added.id}.png`)).not.toBeNull()
    const workspace = (await world.store.get('workspaces', WS, WS))!
    await world.store.put('workspaces', { ...workspace, plan: { ...workspace.plan, id: DASHBOARD_FREE_PLAN.id } })
    const owner: DashboardActor = {
      kind: 'session',
      workspaceId: WS,
      userId: 'usr_demo',
      keyId: null,
      name: 'Ada',
      email: 'ada@example.com',
      image: null,
      role: 'owner',
      scopes: [],
      domainId: null,
      mode: 'live',
    }
    const closed = await closeWorkspace({ actor: owner, store: world.store, ports: world.ports }, { confirm: workspace.name })
    expect(closed).toMatchObject({ object: 'workspace', deleted: true })
    expect(await world.files.get(`${added.id}.png`)).toBeNull()
    expect(await world.rows()).toEqual([])
  })
})

const withEdgeCache = async (
  work: (held: Map<string, Response>, asked: string[]) => Promise<void>,
  broken = false,
) => {
  const held = new Map<string, Response>()
  const asked: string[] = []
  const fails = async () => {
    throw new Error('the cache is away')
  }
  const cache = {
    match: async (address: Request) => {
      asked.push(address.url)
      return held.get(address.url)?.clone()
    },
    put: async (address: Request, copy: Response) => {
      held.set(address.url, new Response(await copy.arrayBuffer(), { headers: copy.headers }))
    },
    delete: async (address: Request) => held.delete(address.url),
  }
  const before = Reflect.get(globalThis, 'caches')
  Reflect.set(globalThis, 'caches', {
    default: broken ? { match: fails, put: fails, delete: fails } : cache,
  })
  try {
    await work(held, asked)
  } finally {
    if (before === undefined) Reflect.deleteProperty(globalThis, 'caches')
    else Reflect.set(globalThis, 'caches', before)
  }
}

describe('the copy of an image beside the Worker', () => {
  const servedWorld = async () => {
    const files = memoryFiles()
    const reads: string[] = []
    const world = worldWith('memory', {
      files: {
        ...files,
        get: (key) => {
          reads.push(key)
          return files.get(key)
        },
      },
    })
    const added = (await world.call('POST', API_PATHS.DASHBOARD_IMAGES, { url: LOGO })).body
    return { ...world, added, reads, path: new URL(added.url).pathname }
  }

  test('reads the storage for the first reader of an hour and answers the next ones the same without it', async () => {
    await withEdgeCache(async (held) => {
      const world = await servedWorld()
      const first = await world.send('GET', world.path)
      const next = await world.send('GET', `${world.path}?again=1`)
      expect(world.reads).toHaveLength(1)
      expect([...held.keys()]).toEqual([world.added.url])
      expect(held.get(world.added.url)?.headers.get('cache-control')).toBe('public, max-age=3600')
      for (const answer of [first, next]) {
        expect(answer.status).toBe(200)
        expect(answer.headers.get('content-type')).toBe('image/png')
        expect(answer.headers.get('cache-control')).toBe('public, max-age=31536000, immutable')
        expect(answer.headers.get('x-content-type-options')).toBe('nosniff')
        expect(answer.headers.get('access-control-allow-origin')).toBe('*')
        expect(new Uint8Array(await answer.arrayBuffer())).toEqual(fakeImageBytes())
      }
    })
  })

  test('goes with the image that is removed, with a picture that is replaced and with a workspace that is closed', async () => {
    await withEdgeCache(async (held) => {
      const world = await servedWorld()
      await world.send('GET', world.path)
      expect(held.size).toBe(1)
      await world.call('DELETE', fillPath(API_PATHS.DASHBOARD_IMAGE, { id: world.added.id }))
      expect(held.size).toBe(0)
      expect((await world.send('GET', world.path)).status).toBe(404)

      const again = (await world.call('POST', API_PATHS.DASHBOARD_IMAGES, { url: LOGO })).body
      await world.send('GET', new URL(again.url).pathname)
      expect(held.size).toBe(1)
      await droppedPicture(world.ports, new URL(again.url).pathname.split('/').at(-1)!, null)
      expect(held.size).toBe(0)

      const last = (await world.call('POST', API_PATHS.DASHBOARD_IMAGES, { url: HERO })).body
      await world.send('GET', new URL(last.url).pathname)
      expect(held.size).toBe(1)
      await removeImagesOf(world.store, world.ports, WS)
      expect(held.size).toBe(0)
    })
  })

  test('is never looked for under a key of another shape, and never kept of a file that is not there', async () => {
    await withEdgeCache(async (held, asked) => {
      const world = await servedWorld()
      for (const key of ['nope', '..%2Fsecret', `${world.added.id}.png.html`]) {
        expect((await world.send('GET', `/v1/files/${key}`)).status).toBe(404)
      }
      expect(asked).toEqual([])
      expect((await world.send('GET', '/v1/files/img_000000000000000000000000.png')).status).toBe(404)
      expect(asked).toHaveLength(1)
      expect(held.size).toBe(0)
    })
  })

  test('is done without while the cache is away', async () => {
    await withEdgeCache(async () => {
      const world = await servedWorld()
      for (const _ of [1, 2]) {
        const answer = await world.send('GET', world.path)
        expect(answer.status).toBe(200)
        expect(new Uint8Array(await answer.arrayBuffer())).toEqual(fakeImageBytes())
      }
      expect(world.reads).toHaveLength(2)
      const gone = await world.call('DELETE', fillPath(API_PATHS.DASHBOARD_IMAGE, { id: world.added.id }))
      expect(gone.status).toBe(200)
      expect((await world.send('GET', world.path)).status).toBe(404)
    }, true)
  })
})

describe.each(Object.keys(STORES))('the setting of a workspace on the %s store', (kind) => {
  test('is always on, takes the old switch and changes nothing, and says whether storage is connected', async () => {
    const world = worldWith(kind)
    const first = await world.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(first.body.hostImages).toBe(true)
    expect(first.body.services.find((service: any) => service.id === 'images')).toEqual({ id: 'images', state: 'ok' })
    const off = await world.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { hostImages: false })
    expect(off.status).toBe(200)
    expect(off.body.hostImages).toBe(true)
    expect((await world.store.get('workspaces', WS, WS))?.hostImages).toBe(true)
    const renamed = await world.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { name: 'Renamed' })
    expect(renamed.body).toMatchObject({ name: 'Renamed', hostImages: true })
    const on = await world.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { hostImages: true })
    expect(on.body.hostImages).toBe(true)
    expect((await world.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { hostImages: 'no' })).status).toBe(422)
    const unconnected = worldWith(kind, { files: null })
    const shown = await unconnected.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(shown.body.hostImages).toBe(true)
    expect(shown.body.services.find((service: any) => service.id === 'images')).toEqual({ id: 'images', state: 'off' })
    const homeless = worldWith(kind, { apiUrl: null })
    const there = await homeless.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(there.body.services.find((service: any) => service.id === 'images').state).toBe('off')
  })

  test('reads a workspace that was stored before the setting as switched on', async () => {
    const world = worldWith(kind)
    const stored = (await world.store.get('workspaces', WS, WS)) as unknown as Record<string, unknown>
    delete stored.hostImages
    await world.store.put('workspaces', stored as never)
    expect((await world.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.hostImages).toBe(true)
    await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Older', html: `<img src="${LOGO}">` })
    expect(await world.rows()).toHaveLength(1)
    expect(await copyDueImages(world.store, world.ports)).toBe(1)
    expect((await world.rows())[0]?.status).toBe('ready')
    const kept = await world.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { name: 'Still on' })
    expect(kept.body.hostImages).toBe(true)
  })
})

describe('fitting a picture in the browser before it is uploaded', () => {
  const planned = () => {
    const code = [
      "import { fitName, fitTypeOf, firstFitFrame, nextFitFrame, sizedSvg, svgDrawnFrame, svgFrameOf } from '#ui/lib/image-fit-plan'",
      "import { DASHBOARD_IMAGE_MAX_BYTES as LIMIT } from '@repo/api/constants/dashboard-images'",
      'const MB = 1024 * 1024',
      "const inches = '<?xml version=\"1.0\"?><!-- <svg width=\"9\" height=\"9\"> --><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"2in\" height=\"1in\" stroke-width=\"3\"><rect width=\"5\" height=\"5\"/></svg>'",
      "const boxed = '<svg viewBox=\"0 0 120 30\" xmlns=\"http://www.w3.org/2000/svg\"/>'",
      'console.log(JSON.stringify({',
      '  frames: [',
      '    svgFrameOf(inches),',
      '    svgFrameOf(boxed),',
      "    svgFrameOf('<svg width=\"240\" viewBox=\"0,0,120,30\">'),",
      "    svgFrameOf('<svg height=\"60\" viewBox=\"0 0 120 30\">'),",
      "    svgFrameOf('<svg width=\"100%\" viewBox=\"0 0 50 100\">'),",
      "    svgFrameOf('<svg width=\"72pt\" height=\"3pc\">'),",
      "    svgFrameOf('<svg stroke-width=\"3\" viewBox=\"0 0 10 20\">'),",
      "    svgFrameOf('<svg>'),",
      "    svgFrameOf('not a picture'),",
      '  ],',
      '  drawn: [',
      '    svgDrawnFrame({ width: 192, height: 96 }),',
      '    svgDrawnFrame({ width: 16, height: 16 }),',
      '    svgDrawnFrame({ width: 1500, height: 1500 }),',
      '    svgDrawnFrame({ width: 5000, height: 100 }),',
      '  ],',
      '  sized: [',
      '    sizedSvg(inches, { width: 192, height: 96 }, { width: 384, height: 192 }),',
      '    sizedSvg(boxed, { width: 120, height: 30 }, { width: 240, height: 60 }),',
      "    sizedSvg('no root here', { width: 1, height: 1 }, { width: 2, height: 2 }),",
      '  ],',
      "  types: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].map(fitTypeOf),",
      '  first: [',
      '    firstFitFrame({ width: 6000, height: 4000 }, 12 * MB, LIMIT),',
      '    firstFitFrame({ width: 2000, height: 1000 }, 6 * MB, LIMIT),',
      '    firstFitFrame({ width: 1000, height: 500 }, 20 * MB, LIMIT),',
      '  ],',
      '  next: [',
      '    nextFitFrame({ width: 2400, height: 1600 }, 9 * MB, LIMIT),',
      '    nextFitFrame({ width: 2400, height: 1600 }, 5.2 * MB, LIMIT),',
      '    nextFitFrame({ width: 2400, height: 1600 }, 100 * MB, LIMIT),',
      '    nextFitFrame({ width: 640, height: 400 }, 100 * MB, LIMIT),',
      '    nextFitFrame({ width: 330, height: 200 }, 9 * MB, LIMIT),',
      '  ],',
      '  names: [',
      "    fitName('logo.svg', 'image/png'),",
      "    fitName('photo.JPG', 'image/jpeg'),",
      "    fitName('a.b.jpeg', 'image/jpeg'),",
      "    fitName('shot.png', 'image/png'),",
      "    fitName('scan.webp', 'image/png'),",
      "    fitName('loop.gif', 'image/png'),",
      "    fitName('noext', 'image/png'),",
      '  ],',
      "  long: fitName('x'.repeat(255), 'image/png'),",
      '}))',
    ].join('\n')
    const run = Bun.spawnSync(['bun', '-e', code], {
      cwd: join(import.meta.dir, '../../../packages/ui'),
      env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '' },
    })
    expect(run.stderr.toString()).toBe('')
    expect(run.exitCode).toBe(0)
    return JSON.parse(run.stdout.toString())
  }

  test('reads the size an SVG declares, draws it at twice that, and sets that size on its root alone', () => {
    const seen = planned()
    expect(seen.frames).toEqual([
      { width: 192, height: 96 },
      { width: 120, height: 30 },
      { width: 240, height: 60 },
      { width: 240, height: 60 },
      { width: 50, height: 100 },
      { width: 96, height: 48 },
      { width: 10, height: 20 },
      { width: 300, height: 150 },
      { width: 300, height: 150 },
    ])
    expect(seen.drawn).toEqual([
      { width: 384, height: 192 },
      { width: 32, height: 32 },
      { width: 2400, height: 2400 },
      { width: 2400, height: 48 },
    ])
    expect(seen.sized).toEqual([
      '<?xml version="1.0"?><!-- <svg width="9" height="9"> --><svg width="384" height="192" viewBox="0 0 192 96" xmlns="http://www.w3.org/2000/svg" stroke-width="3"><rect width="5" height="5"/></svg>',
      '<svg width="240" height="60" viewBox="0 0 120 30" xmlns="http://www.w3.org/2000/svg"/>',
      'no root here',
    ])
  })

  test('keeps a JPEG a JPEG and writes every other kind as a PNG, under a name that says so', () => {
    const seen = planned()
    expect(seen.types).toEqual(['image/jpeg', 'image/png', 'image/png', 'image/png'])
    expect(seen.names).toEqual([
      'logo.png',
      'photo.JPG',
      'a.b.jpeg',
      'shot.png',
      'scan.png',
      'loop.png',
      'noext.png',
    ])
    expect(seen.long).toHaveLength(255)
    expect(seen.long.endsWith('.png')).toBe(true)
  })

  test('writes an animation as an animated GIF, each frame with its delay and its see-through pixels', () => {
    const code = [
      "import { encodedGif } from '#ui/lib/image-animated'",
      'const solid = (r, g, b, a) => new Uint8ClampedArray(Array.from({ length: 16 }, () => [r, g, b, a]).flat())',
      'const bytes = encodedGif([',
      '  { rgba: solid(255, 0, 0, 255), delay: 100 },',
      '  { rgba: solid(0, 0, 255, 255), delay: 250 },',
      '  { rgba: solid(0, 0, 0, 0), delay: 100 },',
      '], { width: 4, height: 4 })',
      'const controls = []',
      'for (let at = 0; at + 6 < bytes.length; at += 1) {',
      '  if (bytes[at] === 0x21 && bytes[at + 1] === 0xf9 && bytes[at + 2] === 0x04) {',
      '    controls.push({ clear: bytes[at + 3] & 1, delay: bytes[at + 4] | (bytes[at + 5] << 8) })',
      '  }',
      '}',
      "const text = Buffer.from(bytes).toString('latin1')",
      "console.log(JSON.stringify({ head: text.slice(0, 6), loop: text.includes('NETSCAPE2.0'), controls }))",
    ].join('\n')
    const run = Bun.spawnSync(['bun', '-e', code], { cwd: join(import.meta.dir, '../../../packages/ui') })
    expect(run.stderr.toString()).toBe('')
    expect(JSON.parse(run.stdout.toString())).toEqual({
      head: 'GIF89a',
      loop: true,
      controls: [
        { clear: 0, delay: 10 },
        { clear: 0, delay: 25 },
        { clear: 1, delay: 10 },
      ],
    })
  })

  test('makes a picture over the limit smaller by its longest edge, in steps, down to a floor', () => {
    const seen = planned()
    expect(seen.first).toEqual([
      { width: 2400, height: 1600 },
      { width: 1643, height: 822 },
      { width: 450, height: 225 },
    ])
    expect(seen.next).toEqual([
      { width: 1610, height: 1073 },
      { width: 2040, height: 1360 },
      { width: 1200, height: 800 },
      { width: 320, height: 200 },
      null,
    ])
  })
})

describe.each(Object.keys(STORES))('fonts in the library on the %s store', (kind) => {
  const FONT = 'https://cdn.example.com/fonts/brand.woff2'
  const GONE = 'https://cdn.example.com/fonts/gone.woff2'
  const APP = 'https://app.opensend.test'
  const font = (family: string, url: string) => ({
    family,
    fallback: 'Arial, sans-serif',
    url,
    format: 'woff2',
    weight: '100 900',
  })

  test('copies a font by its address, serves it to any page that asks, and lists it apart from images', async () => {
    const world = worldWith(kind)
    const added = await world.call('POST', API_PATHS.DASHBOARD_IMAGES, { url: FONT })
    expect(added.body).toMatchObject({ kind: 'font', status: 'ready', type: 'font/woff2', source: FONT })
    expect(added.body.url).toBe(`${API}/v1/files/${added.body.id}.woff2`)
    const served = await world.send('GET', new URL(added.body.url).pathname)
    expect(served.status).toBe(200)
    expect(served.headers.get('content-type')).toBe('font/woff2')
    expect(served.headers.get('access-control-allow-origin')).toBe('*')
    const logo = await world.call('POST', API_PATHS.DASHBOARD_IMAGES, { url: LOGO })
    const fonts = await world.call('GET', `${API_PATHS.DASHBOARD_IMAGES}?kind=font`)
    expect(fonts.body.data.map((item: any) => item.id)).toEqual([added.body.id])
    const images = await world.call('GET', `${API_PATHS.DASHBOARD_IMAGES}?kind=image`)
    expect(images.body.data.map((item: any) => item.id)).toEqual([logo.body.id])
  })

  test('takes a font file that is uploaded, and reads what it is from its bytes', async () => {
    const world = worldWith(kind)
    const up = await world.call('POST', API_PATHS.DASHBOARD_IMAGE_UPLOAD, {
      name: 'brand.woff2',
      content: FAKE_FONT_WOFF2,
    })
    expect(up.status).toBe(200)
    expect(up.body).toMatchObject({ kind: 'font', status: 'ready', origin: 'upload', type: 'font/woff2' })
    expect(up.body.url).toBe(`${API}/v1/files/${up.body.id}.woff2`)
    const named = await world.call('POST', API_PATHS.DASHBOARD_IMAGE_UPLOAD, {
      name: 'not-a-font.woff2',
      content: btoa('just some text'),
    })
    expect(named.status).toBe(422)
  })

  test('copies the fonts of a design, links the copies in mail, and leaves out a font that cannot be copied', async () => {
    const world = sendingWorld(kind)
    world.images.faults.set(GONE, DASHBOARD_IMAGE_REASONS.unreachable)
    const design = {
      fonts: [font('Brand', FONT), font('Gone', GONE)],
      body: [{ kind: 'Text', text: 'Hello', style: { fontFamily: 'Brand' } }],
    }
    const made = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, {
      name: 'Lettered',
      subject: 'Lettered',
      from: LETTER.from,
      design,
    })
    expect(made.status).toBe(200)
    expect(made.body.html).toContain('font-weight:100 900')
    expect((await world.rows()).map((row) => [row.source, row.kind]).sort()).toEqual([
      [FONT, 'font'],
      [GONE, 'font'],
    ])
    await world.call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: made.body.id }))
    await world.call('POST', API_PATHS.DASHBOARD_EMAILS, { to: 'ada@example.com', template: { id: made.body.id } })
    const copied = (await world.rows()).find((row) => row.source === FONT)
    expect(copied).toMatchObject({ status: 'ready', type: 'font/woff2' })
    const handed = world.handed[0]!.email.html ?? ''
    expect(handed).toContain(`src:url("${API}/v1/files/${copied?.key}") format('woff2')`)
    expect(handed).toContain(`src:none format('woff2')`)
    expect(handed).not.toContain('cdn.example.com')
    const kept = await world.call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: made.body.id }))
    expect(kept.body.design.fonts.map((each: any) => each.url)).toEqual([FONT, GONE])
  })

  test('leaves the fonts it hosts where they are and links them from the address of the app, copying only a font of someone else', async () => {
    const world = sendingWorld(kind, { appUrl: APP })
    const design = {
      fonts: [
        font('Inter', 'http://localhost:1111/fonts/inter.woff2'),
        font('Geist', `${APP}/fonts/geist.woff2`),
        font('Theirs', 'https://cdn.example.com/fonts/inter.woff2'),
      ],
      body: [{ kind: 'Text', text: 'Hello', style: { fontFamily: 'Inter' } }],
    }
    const made = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, {
      name: 'Hosted',
      subject: 'Hosted',
      from: LETTER.from,
      design,
    })
    expect(made.status).toBe(200)
    expect((await world.rows()).map((row) => row.source)).toEqual([
      'https://cdn.example.com/fonts/inter.woff2',
    ])
    await world.call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: made.body.id }))
    await world.call('POST', API_PATHS.DASHBOARD_EMAILS, { to: 'ada@example.com', template: { id: made.body.id } })
    const handed = world.handed[0]!.email.html ?? ''
    expect(handed).toContain(`src:url("${APP}/fonts/inter.woff2")`)
    expect(handed).toContain(`src:url("${APP}/fonts/geist.woff2")`)
    expect(handed).not.toContain('localhost')
    expect(handed).not.toContain('cdn.example.com')
    const rendered = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATE_RENDER, { design })
    expect(rendered.body.html).toContain(`src:url("${APP}/fonts/inter.woff2")`)
    const plain = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATE_RENDER, {
      design: { ...design, fonts: [font('Plain', 'http://cdn.example.com/fonts/inter.woff2')] },
    })
    expect(plain.status).toBe(422)
  })

  test('lists a file added by its address by what it is, and one that failed by what its address says', async () => {
    const world = worldWith(kind)
    const missing = 'https://cdn.example.com/missing.png'
    world.images.faults.set(GONE, DASHBOARD_IMAGE_REASONS.unreachable)
    world.images.faults.set(missing, DASHBOARD_IMAGE_REASONS.unreachable)
    expect((await world.call('POST', API_PATHS.DASHBOARD_IMAGES, { url: GONE })).body).toMatchObject({ kind: 'font', status: 'failed' })
    expect((await world.call('POST', API_PATHS.DASHBOARD_IMAGES, { url: missing })).body).toMatchObject({ kind: 'image', status: 'failed' })
    const made = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, {
      name: 'Mixed up',
      design: { body: [{ kind: 'Img', src: FONT, alt: 'Not a picture' }] },
    })
    expect(made.status).toBe(200)
    expect((await world.rows()).find((row) => row.source === FONT)?.kind).toBe('image')
    await copyDueImages(world.store, world.ports)
    expect((await world.rows()).find((row) => row.source === FONT)).toMatchObject({ kind: 'font', status: 'ready' })
    const fonts = await world.call('GET', `${API_PATHS.DASHBOARD_IMAGES}?kind=font`)
    expect(fonts.body.data.map((item: any) => item.source).sort()).toEqual([FONT, GONE].sort())
    const images = await world.call('GET', `${API_PATHS.DASHBOARD_IMAGES}?kind=image`)
    expect(images.body.data.map((item: any) => item.source)).toEqual([missing])
  })

  test('takes the weight of a variable font as a range, the lighter first', async () => {
    const world = worldWith(kind)
    const render = (weight: unknown) =>
      world.call('POST', API_PATHS.DASHBOARD_TEMPLATE_RENDER, {
        design: { fonts: [{ ...font('Brand', FONT), weight }], body: [{ kind: 'Text', text: 'Hi' }] },
      })
    expect((await render('200 900')).body.html).toContain('font-weight:200 900')
    expect((await render(700)).body.html).toContain('font-weight:700')
    expect((await render('bold')).body.html).toContain('font-weight:700')
    expect((await render('900 100')).status).toBe(422)
    expect((await render('150 900')).status).toBe(422)
    expect((await render('100')).status).toBe(422)
  })
})
