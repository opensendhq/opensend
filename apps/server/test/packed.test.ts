import { afterEach, describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, readdirSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { brotliCompressSync, brotliDecompressSync, gunzipSync } from 'node:zlib'
import {
  PACKED_TEST_BROWSER,
  PACKED_TEST_COOKIES,
  PACKED_TEST_INDEX,
  PACKED_TEST_MIGRATING,
  PACKED_TEST_NEXT_SCRIPT,
  PACKED_TEST_NO_BROTLI,
  PACKED_TEST_ODD_ADDRESSES,
  PACKED_TEST_ORIGIN,
  PACKED_TEST_PROCESSES,
  PACKED_TEST_ROWS,
  PACKED_TEST_SCRIPT,
  PACKED_TEST_SCRIPT_FILE,
  PACKED_TEST_SCRIPT_PATH,
  PACKED_TEST_TAG,
} from '#server/constants/packed-tests'
import { SERVER_CACHE_ASSETS, SERVER_PACKED_SUFFIX, SERVER_SITE_INDEX } from '#server/constants/server'
import { SERVER_PATHS } from '#server/constants/server-paths'
import { SERVER_TEST_ASSETS_DIR, SERVER_TEST_TEMP_PREFIX } from '#server/constants/server-tests'
import { SERVER_TEST_PATHS } from '#server/constants/server-test-paths'
import { migrationsFolder, openServerDatabase } from '#server/lib/database'
import { packedAnswer } from '#server/lib/packed-answer'
import { siteHandler } from '#server/lib/site'

const folders: string[] = []

const folder = (): string => {
  const made = mkdtempSync(join(tmpdir(), SERVER_TEST_TEMP_PREFIX))
  folders.push(made)
  return made
}

const written = (path: string, text: string): void => {
  writeFileSync(path, text)
  writeFileSync(`${path}${SERVER_PACKED_SUFFIX}`, brotliCompressSync(text))
}

const builtSite = (): string => {
  const root = folder()
  mkdirSync(join(root, SERVER_TEST_ASSETS_DIR))
  written(join(root, SERVER_SITE_INDEX), PACKED_TEST_INDEX)
  written(join(root, SERVER_TEST_ASSETS_DIR, PACKED_TEST_SCRIPT_FILE), PACKED_TEST_SCRIPT)
  return root
}

const asked = (path: string, headers: Record<string, string> = {}): Request =>
  new Request(new URL(path, PACKED_TEST_ORIGIN), { headers })

afterEach(() => {
  for (const made of folders.splice(0)) rmSync(made, { recursive: true, force: true })
})

describe('the files of the app', () => {
  test('go out compressed to a browser that takes them so, and as they are to anything else', async () => {
    const site = siteHandler(builtSite(), false)
    const packed = site(asked(PACKED_TEST_SCRIPT_PATH, { 'accept-encoding': PACKED_TEST_BROWSER }))
    expect(packed.headers.get('content-encoding')).toBe('br')
    expect(packed.headers.get('content-type')).toContain('javascript')
    expect(packed.headers.get('vary')).toBe('Accept-Encoding')
    expect(packed.headers.get('cache-control')).toBe(SERVER_CACHE_ASSETS)
    const bytes = await packed.bytes()
    expect(bytes.byteLength).toBeLessThan(PACKED_TEST_SCRIPT.length)
    expect(brotliDecompressSync(bytes).toString()).toBe(PACKED_TEST_SCRIPT)
    for (const offer of PACKED_TEST_NO_BROTLI) {
      const plain = site(asked(PACKED_TEST_SCRIPT_PATH, { 'accept-encoding': offer }))
      expect(plain.headers.get('content-encoding')).toBeNull()
      expect(plain.headers.get('vary')).toBe('Accept-Encoding')
      expect(await plain.text()).toBe(PACKED_TEST_SCRIPT)
    }
  })

  test('are not sent again to a browser that holds them, in the form it holds', async () => {
    const site = siteHandler(builtSite(), false)
    const { DEEP_PAGE } = SERVER_TEST_PATHS
    const taking = asked(DEEP_PAGE, { 'accept-encoding': PACKED_TEST_BROWSER })
    const first = site(taking)
    const tag = first.headers.get('etag') ?? ''
    expect(tag).toMatch(PACKED_TEST_TAG)
    for (const held of [tag, `W/${tag}`, `"another", ${tag}`]) {
      const again = site(
        asked(DEEP_PAGE, { 'accept-encoding': PACKED_TEST_BROWSER, 'if-none-match': held }),
      )
      expect(again.status).toBe(304)
      expect(again.headers.get('etag')).toBe(tag)
      expect(again.headers.get('cache-control')).toBe('no-cache')
      expect(await again.text()).toBe('')
    }
    const plain = site(asked(DEEP_PAGE, { 'if-none-match': tag }))
    expect(plain.status).toBe(200)
    expect(plain.headers.get('etag')).not.toBe(tag)
    expect(await plain.text()).toBe(PACKED_TEST_INDEX)
  })

  test('get a new tag with new content, even when a package gives every version the same date and size', async () => {
    const day = new Date('1985-10-26T08:15:00.000Z')
    const tagOf = (script: string): string => {
      const root = builtSite()
      const file = join(root, SERVER_TEST_ASSETS_DIR, PACKED_TEST_SCRIPT_FILE)
      written(file, script)
      utimesSync(file, day, day)
      expect(statSync(file).size).toBe(PACKED_TEST_SCRIPT.length)
      return siteHandler(root, false)(asked(PACKED_TEST_SCRIPT_PATH)).headers.get('etag') ?? ''
    }
    expect(PACKED_TEST_NEXT_SCRIPT).toHaveLength(PACKED_TEST_SCRIPT.length)
    expect(tagOf(PACKED_TEST_SCRIPT)).not.toBe(tagOf(PACKED_TEST_NEXT_SCRIPT))
    expect(tagOf(PACKED_TEST_SCRIPT)).toBe(tagOf(PACKED_TEST_SCRIPT))
  })

  test('answer an address no file can have as any other that is not there', async () => {
    const site = siteHandler(builtSite(), false)
    for (const odd of PACKED_TEST_ODD_ADDRESSES) {
      const page = site(asked(odd))
      expect(page.status).toBe(200)
      expect(await page.text()).toBe(PACKED_TEST_INDEX)
      expect(site(asked(`${SERVER_PATHS.ASSETS}${odd}`)).status).toBe(404)
    }
  })

  test('are read again when they change under a running server', async () => {
    const root = builtSite()
    const site = siteHandler(root, false)
    const before = site(asked(PACKED_TEST_SCRIPT_PATH)).headers.get('etag')
    writeFileSync(join(root, SERVER_TEST_ASSETS_DIR, PACKED_TEST_SCRIPT_FILE), 'changed()')
    const after = site(asked(PACKED_TEST_SCRIPT_PATH))
    expect(after.headers.get('etag')).not.toBe(before)
    expect(await after.text()).toBe('changed()')
  })
})

describe('an answer of the API', () => {
  const rows = Array.from({ length: PACKED_TEST_ROWS }, (_, index) => ({ id: index, status: 'delivered' }))
  const taking = asked('/', { 'accept-encoding': PACKED_TEST_BROWSER })

  test('goes out compressed once it is long enough, with its status and every cookie', async () => {
    const headers = new Headers({ 'content-type': 'application/json; charset=UTF-8', vary: 'Origin' })
    for (const cookie of PACKED_TEST_COOKIES) headers.append('set-cookie', cookie)
    const packed = await packedAnswer(taking, new Response(JSON.stringify(rows), { status: 201, headers }))
    expect(packed.status).toBe(201)
    expect(packed.headers.get('content-encoding')).toBe('gzip')
    expect(packed.headers.get('vary')).toBe('Origin, Accept-Encoding')
    expect(packed.headers.getSetCookie()).toEqual(PACKED_TEST_COOKIES)
    expect(JSON.parse(gunzipSync(await packed.bytes()).toString())).toEqual(rows)
  })

  test('stays as it is when it is short, a stream, a file, already packed or not asked for so', async () => {
    const kept = async (response: Response, request = taking): Promise<string | null> =>
      (await packedAnswer(request, response)).headers.get('content-encoding')
    const text = JSON.stringify(rows)
    const typed = (type: string, more: Record<string, string> = {}): ResponseInit => ({
      headers: { 'content-type': type, ...more },
    })
    expect(await kept(Response.json({ ok: true }))).toBeNull()
    expect(await (await packedAnswer(taking, Response.json({ ok: true }))).json()).toEqual({ ok: true })
    expect(await kept(new Response(text, typed('text/event-stream')))).toBeNull()
    expect(await kept(new Response(text, typed('application/jsonl')))).toBeNull()
    expect(
      await kept(new Response(text, typed('application/json', { 'content-disposition': 'attachment' }))),
    ).toBeNull()
    expect(await kept(new Response(text, typed('application/json', { 'content-encoding': 'zstd' })))).toBe('zstd')
    expect(await kept(new Response(text, typed('application/json')), asked('/'))).toBeNull()
    expect(await kept(new Response(null, { status: 204 }))).toBeNull()
  })
})

describe('a database a new version changes', () => {
  test('is changed once when the server starts while a command runs on it', async () => {
    const dataDir = folder()
    openServerDatabase(dataDir).raw.close()
    const started = Array.from({ length: PACKED_TEST_PROCESSES }, () =>
      Bun.spawn([process.execPath, '-e', PACKED_TEST_MIGRATING], {
        cwd: join(import.meta.dir, '..'),
        env: { ...process.env, FOLDER: dataDir },
        stdout: 'pipe',
        stderr: 'pipe',
      }),
    )
    const done = await Promise.all(
      started.map(async (child) => ({
        said: await new Response(child.stderr).text(),
        applied: Number(await new Response(child.stdout).text()),
        code: await child.exited,
      })),
    )
    expect(done.map(({ said, code }) => ({ said, code }))).toEqual(
      done.map(() => ({ said: '', code: 0 })),
    )
    const files = readdirSync(migrationsFolder()).filter((name) => name.endsWith('.sql'))
    expect(done.reduce((sum, { applied }) => sum + applied, 0)).toBe(files.length)
  })
})
