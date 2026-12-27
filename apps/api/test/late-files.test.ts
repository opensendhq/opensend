import { beforeAll, describe, expect, test } from 'bun:test'
import { join, resolve } from 'node:path'

const REPO = resolve(import.meta.dir, '../../..')
const PRODUCT_CODE = join(REPO, 'packages/app')
const RENDERER = join(REPO, 'apps/web/node_modules/react-dom/server.browser.js')
const TIMEOUT_MS = 20_000
const ENOUGH = 40

const SCRIPT = `
import { KEPT_REFUSAL_MS } from '@repo/ui/constants/lib'
import { useKeptPromise } from '@repo/ui/hooks/use-kept-promise'
import { keptPromise } from '@repo/ui/lib/kept-promise'
import { installChunkReload, lazyChunk, lazyPart, partQuietly, quietly } from '@repo/ui/lib/lazy-chunk'
import { createElement, Suspense } from 'react'
import { renderToReadableStream, renderToString } from ${JSON.stringify(RENDERER)}
const forgets = []
const timer = globalThis.setTimeout
globalThis.setTimeout = (run, ms, ...rest) => (ms === KEPT_REFUSAL_MS ? (forgets.push(run), 0) : timer(run, ms, ...rest))
const pause = (ms) => new Promise((done) => timer(done, ms))
const refusing = () => {
  const load = () => {
    load.asked += 1
    if (load.asked > ${ENOUGH}) process.exit(3)
    return Promise.reject(new Error('gone'))
  }
  load.asked = 0
  return load
}
const drawn = async (view) => {
  const problems = []
  const stream = await renderToReadableStream(createElement(Suspense, { fallback: 'waiting' }, view), {
    onError: (error) => void problems.push(error.message),
  })
  const settled = await Promise.race([stream.allReady.then(() => true), pause(300).then(() => false)])
  void stream.cancel().catch(() => undefined)
  return { problems: problems.filter((problem) => problem === 'gone'), settled }
}
const pageOf = (load) => {
  const kept = new Map()
  const Page = () => createElement('p', null, useKeptPromise(keptPromise(kept, 'page', load)))
  return { view: createElement(Page), again: () => keptPromise(kept, 'page', load).catch(() => undefined) }
}
const figureOf = (load) => createElement(lazyPart(load))

const onServer = refusing()
const page = pageOf(onServer)
const built = await drawn(page.view)
const builtAsked = onServer.asked
await page.again()
const heldAsked = onServer.asked
forgets.splice(0).forEach((forget) => forget())
await page.again()
const laterAsked = onServer.asked
const builtFigure = await drawn(figureOf(refusing()))

globalThis.window = {}
const inBrowser = refusing()
const open = pageOf(inBrowser)
await open.again()
const opened = await drawn(open.view)
const openedFigure = await drawn(figureOf(refusing()))
const arriving = (asked) => () => {
  asked.push(asked.length)
  return Promise.resolve({ default: ({ name }) => createElement('p', null, name) })
}
const shownNow = (Part) =>
  renderToString(createElement(Suspense, { fallback: 'waiting' }, createElement(Part, { name: 'Ada' })))
const asked = []
const load = arriving(asked)
const Part = lazyChunk(load)
quietly(load)
const beforeArrival = shownNow(Part)
await pause(5)
quietly(load)
const afterArrival = shownNow(Part)
const never = arriving([])
const missing = lazyChunk(() => Promise.reject(new Error('gone')))
quietly(() => Promise.reject(new Error('gone')))
await pause(5)
const late = {
  before: beforeArrival.includes('waiting') && !beforeArrival.includes('Ada'),
  after: afterArrival.includes('<p>Ada</p>') && !afterArrival.includes('waiting'),
  unasked: shownNow(lazyChunk(never)).includes('waiting'),
  missing: shownNow(missing).includes('waiting'),
  asked: asked.length,
}
await pause(5)
const listeners = []
const reloads = []
globalThis.window = {
  addEventListener: (name, run) => listeners.push(run),
  sessionStorage: { getItem: () => null, setItem: () => undefined },
  location: { reload: () => reloads.push('reload') },
}
installChunkReload()
const goneAfterDeploy = () => {
  for (const run of listeners) run({ preventDefault: () => undefined })
  return Promise.reject(new Error('gone'))
}
const came = arriving([])
const asQuietly = {
  part: typeof (await partQuietly(came)) === 'function',
  gone: (await partQuietly(goneAfterDeploy)) === undefined,
  reloads: reloads.length,
}
await goneAfterDeploy().catch(() => undefined)
asQuietly.loudReloads = reloads.length
process.stdout.write(JSON.stringify({
  late, asQuietly,
  built, builtAsked, heldAsked, laterAsked, builtFigure, opened, openedAsked: inBrowser.asked, openedFigure,
}))
process.exit(0)
`

interface Drawn {
  problems: string[]
  settled: boolean
}

interface Late {
  before: boolean
  after: boolean
  unasked: boolean
  missing: boolean
  asked: number
}

interface Quiet {
  part: boolean
  gone: boolean
  reloads: number
  loudReloads: number
}

interface Seen {
  late: Late
  asQuietly: Quiet
  built: Drawn
  builtAsked: number
  heldAsked: number
  laterAsked: number
  builtFigure: Drawn
  opened: Drawn
  openedAsked: number
  openedFigure: Drawn
}

let seen: Seen

beforeAll(async () => {
  const run = Bun.spawn(['bun', '-e', SCRIPT], {
    cwd: PRODUCT_CODE,
    env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '' },
    stdout: 'pipe',
    stderr: 'pipe',
    timeout: TIMEOUT_MS,
  })
  const [printed, problems] = await Promise.all([
    new Response(run.stdout).text(),
    new Response(run.stderr).text(),
  ])
  if ((await run.exited) !== 0) throw new Error(problems || 'a missing file was asked for again and again')
  seen = JSON.parse(printed)
}, TIMEOUT_MS)

describe('a file of a page that cannot be had', () => {
  test('is asked for once, not again and again while React draws the page', () => {
    expect(seen.builtAsked).toBe(1)
    expect(seen.openedAsked).toBe(1)
  })

  test('is remembered as missing for a moment, and asked for again later', () => {
    expect(seen.heldAsked).toBe(1)
    expect(seen.laterAsked).toBe(2)
  })

  test('leaves the text of an open page alone: nothing is thrown, the page waits', () => {
    expect(seen.opened).toEqual({ problems: [], settled: false })
    expect(seen.openedFigure).toEqual({ problems: [], settled: false })
  })

  test('stops the build, which has nothing to fall back on', () => {
    expect(seen.built).toEqual({ problems: ['gone'], settled: true })
    expect(seen.builtFigure).toEqual({ problems: ['gone'], settled: true })
  })
})

describe('a part of a screen that loads late', () => {
  test('is drawn at once when its file has arrived, with no placeholder in between', () => {
    expect(seen.late).toEqual({ before: true, after: true, unasked: true, missing: true, asked: 2 })
  })

  test('can be asked for without losing the page: what is typed stays when the file is gone', () => {
    expect(seen.asQuietly).toEqual({ part: true, gone: true, reloads: 0, loudReloads: 1 })
  })
})
