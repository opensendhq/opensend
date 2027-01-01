import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'

const REPO = resolve(import.meta.dir, '../../..')
const PRODUCT_CODE = join(REPO, 'packages/app')
const { keepAssets, keptAssetsRead, keptAssetsWanted } = await import(
  join(PRODUCT_CODE, 'lib/kept-assets')
)
const { KEPT_ASSETS_MAX } = await import(join(PRODUCT_CODE, 'constants/kept-assets'))

const NOW = new Date('2027-01-10T12:00:00.000Z')
const DAY_MS = 86_400_000
const ago = (days: number): string => new Date(NOW.getTime() - days * DAY_MS).toISOString()

const folders: string[] = []
const builtFolder = (files: Record<string, string>): string => {
  const folder = mkdtempSync(join(tmpdir(), 'kept-assets-'))
  folders.push(folder)
  mkdirSync(join(folder, 'assets'))
  for (const [name, text] of Object.entries(files)) writeFileSync(join(folder, 'assets', name), text)
  return folder
}

const live: Record<string, string> = {
  'page-old1.js': 'old page',
  'page-old2.css': 'older page',
  'shared-new.js': 'the live copy',
}
const asked: string[] = []
let list: unknown = {}
let listStatus = 200
let server: ReturnType<typeof Bun.serve>

beforeAll(() => {
  server = Bun.serve({
    port: 0,
    fetch(request) {
      const { pathname } = new URL(request.url)
      asked.push(pathname)
      if (pathname === '/kept-assets.json') return Response.json(list, { status: listStatus })
      if (pathname === '/moved/kept-assets.json') return Response.redirect('/kept-assets.json', 302)
      if (pathname === '/assets/shell.js') {
        return new Response('<!doctype html>', { headers: { 'content-type': 'text/html' } })
      }
      const text = live[pathname.slice('/assets/'.length)]
      return text === undefined ? new Response(null, { status: 404 }) : new Response(text)
    },
  })
})

afterAll(() => {
  server.stop(true)
  for (const folder of folders) rmSync(folder, { recursive: true, force: true })
})

const originOf = (): string => `http://127.0.0.1:${server.port}`

describe('the files of earlier builds', () => {
  test('only a plain file name with a time is read from the list', () => {
    expect(
      keptAssetsRead({
        'a-1.js': ago(1),
        '../worker.js': ago(1),
        'deep/a.js': ago(1),
        '.env': ago(1),
        'b-2.js': 'yesterday',
        'c-3.js': 4,
      }),
    ).toEqual({ 'a-1.js': ago(1) })
    for (const wrong of [null, undefined, 'text', 4, [['a.js', ago(1)]]]) {
      expect(keptAssetsRead(wrong)).toEqual({})
    }
  })

  test('the newest ones are wanted first, none older than a week and no more than fit', () => {
    const held = { 'a.js': ago(3), 'b.js': ago(1), 'c.js': ago(8), 'd.js': ago(0), 'e.js': ago(7) }
    expect(keptAssetsWanted(['d.js'], held, NOW)).toEqual(['b.js', 'a.js', 'e.js'])
    const many = Object.fromEntries(
      Array.from({ length: KEPT_ASSETS_MAX + 50 }, (_, index) => [`f${index}.js`, ago(index / 1000)]),
    )
    const wanted = keptAssetsWanted([], many, NOW)
    expect(wanted).toHaveLength(KEPT_ASSETS_MAX)
    expect(wanted[0]).toBe('f0.js')
  })

  test('a page that is still open finds its files after a release', async () => {
    list = {
      'page-old1.js': ago(1),
      'page-old2.css': ago(6),
      'shared-new.js': ago(1),
      'gone.js': ago(1),
      'shell.js': ago(1),
      'ancient.js': ago(30),
      '../../escape.js': ago(1),
    }
    asked.length = 0
    const folder = builtFolder({ 'shared-new.js': 'this build', 'page-new.js': 'new page' })
    const line = await keepAssets({ origin: originOf(), folder, now: NOW })
    const read = (name: string): string => readFileSync(join(folder, 'assets', name), 'utf8')

    expect(line).toBe('2 files of this build, 2 of 4 older ones kept for pages that are still open')
    expect(read('page-old1.js')).toBe('old page')
    expect(read('page-old2.css')).toBe('older page')
    expect(read('shared-new.js')).toBe('this build')
    for (const name of ['gone.js', 'shell.js', 'ancient.js']) {
      expect(existsSync(join(folder, 'assets', name))).toBe(false)
    }
    expect(asked).not.toContain('/assets/ancient.js')
    expect(asked).not.toContain('/assets/shared-new.js')
    expect(asked.some((path) => path.includes('escape'))).toBe(false)
    expect(JSON.parse(readFileSync(join(folder, 'kept-assets.json'), 'utf8'))).toEqual({
      'page-new.js': NOW.toISOString(),
      'page-old1.js': ago(1),
      'page-old2.css': ago(6),
      'shared-new.js': NOW.toISOString(),
    })
  })

  test('a live site that does not answer, or has no list yet, holds no release up', async () => {
    const own = { 'page-new.js': NOW.toISOString() }
    for (const [status, answer] of [
      [404, {}],
      [500, 'broken'],
      [200, 'not a list'],
    ] as const) {
      listStatus = status
      list = answer
      const folder = builtFolder({ 'page-new.js': 'new page' })
      await keepAssets({ origin: originOf(), folder, now: NOW })
      expect(JSON.parse(readFileSync(join(folder, 'kept-assets.json'), 'utf8'))).toEqual(own)
    }
    listStatus = 200
    const folder = builtFolder({ 'page-new.js': 'new page' })
    await keepAssets({ origin: 'http://127.0.0.1:1', folder, now: NOW })
    expect(JSON.parse(readFileSync(join(folder, 'kept-assets.json'), 'utf8'))).toEqual(own)
  })

  test('the list of another host is not taken for its own', async () => {
    list = { 'page-old1.js': ago(1) }
    const folder = builtFolder({ 'page-new.js': 'new page' })
    await keepAssets({ origin: `${originOf()}/moved`, folder, now: NOW })
    expect(JSON.parse(readFileSync(join(folder, 'kept-assets.json'), 'utf8'))).toEqual({
      'page-new.js': NOW.toISOString(),
    })
  })

  test('both apps keep them in their deploy, after the build and before the upload', () => {
    for (const [app, flag] of [
      ['web', ''],
      ['dashboard', ' --app'],
    ]) {
      const { scripts } = JSON.parse(readFileSync(join(REPO, `apps/${app}/package.json`), 'utf8'))
      const steps = (scripts.deploy as string).split(' && ')
      const at = steps.indexOf(`bun ../../packages/app/scripts/kept-assets.ts${flag}`)
      expect(at).toBeGreaterThan(steps.indexOf('bun run build'))
      expect(steps[at + 1]).toContain('wrangler')
      expect(scripts.build).not.toContain('kept-assets')
    }
  })
})
