import { APP_PATHS } from '#api/constants/app-paths'
import { describe, expect, test } from 'bun:test'
import { join, resolve } from 'node:path'

const PRODUCT_CODE = join(resolve(import.meta.dir, '../../..'), 'packages/app')
const TOOLS = ['analytics-google', 'analytics-clarity', 'analytics-hotjar']
const MASKS = { 'data-clarity-mask': 'True', 'data-hj-suppress': '' }

const SCRIPT = `
import { analyticsQueued, analyticsToolsOf } from '@/lib/analytics'

const IDS = { GOOGLE: 'G-ABCD123456', CLARITY: 'abcdefghij', HOTJAR: '1234567' }

const pageAt = (pathname, readyState) => {
  const added = []
  const idle = []
  const masks = {}
  const listeners = {}
  globalThis.window = {
    location: { pathname, search: '' },
    addEventListener: (name, run) => { listeners[name] = run },
    removeEventListener: (name) => { delete listeners[name] },
    requestIdleCallback: (run) => idle.push(run),
    cancelIdleCallback: (handle) => { idle[handle - 1] = undefined },
  }
  globalThis.document = {
    readyState,
    getElementById: (id) => added.find((script) => script.id === id) ?? null,
    createElement: () => {
      const on = {}
      return { on, addEventListener: (name, run) => { on[name] = run } }
    },
    head: { appendChild: (script) => added.push(script) },
    body: { setAttribute: (name, value) => { masks[name] = value } },
  }
  return {
    masks,
    scripts: added,
    names: () => added.map(({ id }) => id),
    load: () => listeners.load?.(),
    rest: () => { for (const run of idle.splice(0)) run?.() },
    settle: (event) => added.at(-1)?.on[event]?.(),
  }
}

const first = pageAt('/', 'loading')
analyticsQueued(analyticsToolsOf(IDS), true)
const order = { before: first.names(), masks: first.masks }
first.rest()
order.idleBeforeLoad = first.names()
first.load()
order.loaded = first.names()
first.rest()
order.one = first.names()
first.rest()
order.oneOnItsWay = first.names()
first.settle('load')
order.oneArrived = first.names()
first.rest()
order.two = first.names()
first.settle('error')
first.rest()
order.three = first.names()
order.scripts = first.scripts.map(({ async, fetchPriority, src }) => ({ async, fetchPriority, src }))
order.settings = globalThis.window._hjSettings
order.google = globalThis.window.dataLayer.map((call) => call[0])

const held = pageAt(${JSON.stringify(APP_PATHS.DASHBOARD_INVITATION)}, 'complete')
analyticsQueued(analyticsToolsOf(IDS), true)
held.rest()
const secret = held.names()

const moved = pageAt('/', 'complete')
const stop = analyticsQueued(analyticsToolsOf(IDS), false)
moved.rest()
stop()
moved.settle('load')
moved.rest()
const walk = { left: moved.names(), masks: moved.masks }
analyticsQueued(analyticsToolsOf(IDS), false)
for (let turn = 0; turn < 4; turn += 1) { moved.rest(); moved.settle('load') }
walk.next = moved.names()

const some = pageAt('/', 'complete')
analyticsQueued(analyticsToolsOf({ GOOGLE: '', CLARITY: '', HOTJAR: IDS.HOTJAR }), false)
for (let turn = 0; turn < 3; turn += 1) { some.rest(); some.settle('load') }

process.stdout.write(JSON.stringify({ order, secret, walk, alone: some.names() }))
`

type Order = {
  before: string[]
  masks: Record<string, string>
  idleBeforeLoad: string[]
  loaded: string[]
  one: string[]
  oneOnItsWay: string[]
  oneArrived: string[]
  two: string[]
  three: string[]
  scripts: { async: boolean; fetchPriority: string; src: string }[]
  settings: { hjid: number; hjsv: number }
  google: string[]
}
type Read = {
  order: Order
  secret: string[]
  walk: { left: string[]; masks: Record<string, string>; next: string[] }
  alone: string[]
}

const read = ((): Read => {
  const run = Bun.spawnSync(['bun', '-e', SCRIPT], {
    cwd: PRODUCT_CODE,
    env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '' },
  })
  if (run.exitCode !== 0) throw new Error(run.stderr.toString())
  return JSON.parse(run.stdout.toString()) as Read
})()

describe('the analytics of the site and the app', () => {
  test('wait until the page has loaded and the browser has nothing else to do', () => {
    expect(read.order.before).toEqual([])
    expect(read.order.idleBeforeLoad).toEqual([])
    expect(read.order.loaded).toEqual([])
  })

  test('come one after another, and one that is blocked does not hold up the next', () => {
    expect(read.order.one).toEqual(TOOLS.slice(0, 1))
    expect(read.order.oneOnItsWay).toEqual(TOOLS.slice(0, 1))
    expect(read.order.oneArrived).toEqual(TOOLS.slice(0, 1))
    expect(read.order.two).toEqual(TOOLS.slice(0, 2))
    expect(read.order.three).toEqual(TOOLS)
  })

  test('are all three there, each at a low priority', () => {
    expect(read.order.scripts.map(({ src }) => new URL(src).host)).toEqual([
      'www.googletagmanager.com',
      'www.clarity.ms',
      'static.hotjar.com',
    ])
    for (const { async, fetchPriority } of read.order.scripts)
      expect({ async, fetchPriority }).toEqual({ async: true, fetchPriority: 'low' })
    expect(read.order.settings).toEqual({ hjid: 1234567, hjsv: 6 })
    expect(read.order.google).toEqual(['js', 'config'])
  })

  test('find the text of the app masked before the first of them starts', () => {
    expect(read.order.masks).toEqual(MASKS)
    expect(read.walk.masks).toEqual({})
  })

  test('do not load on an address that carries a secret', () => {
    expect(read.secret).toEqual([])
  })

  test('go on where they were on the next page, and none is added twice', () => {
    expect(read.walk.left).toEqual(TOOLS.slice(0, 1))
    expect(read.walk.next).toEqual(TOOLS)
  })

  test('leave out a tool that has no ID', () => {
    expect(read.alone).toEqual(TOOLS.slice(2))
  })
})
