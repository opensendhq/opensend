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
import { lazyPart } from '@repo/ui/lib/lazy-chunk'
import { createElement, Suspense } from 'react'
import { renderToReadableStream } from ${JSON.stringify(RENDERER)}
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
process.stdout.write(JSON.stringify({
  built, builtAsked, heldAsked, laterAsked, builtFigure, opened, openedAsked: inBrowser.asked, openedFigure,
}))
process.exit(0)
`

interface Drawn {
  problems: string[]
  settled: boolean
}

interface Seen {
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
