import { beforeAll, describe, expect, test } from 'bun:test'
import { join, resolve } from 'node:path'

const REPO = resolve(import.meta.dir, '../../..')
const PRODUCT_CODE = join(REPO, 'packages/app')
const RENDERER = join(REPO, 'apps/web/node_modules/react-dom/server.browser.js')
const TIMEOUT_MS = 60_000
const ID = 'some_id'
const UNDECLARED_VIEWS = { '/settings': ['usage/sending', 'billing/payments', 'team/roles'] }

const SCRIPT = `
import { DASHBOARD_PAGE_ROUTES } from '@/constants/app-routes'
import { DOCS_SAMPLES } from '@/constants/docs-samples.generated'
import { DASHBOARD_LAYOUT_ROUTE_ID, DASHBOARD_ROOT_ROUTE_ID } from '@/constants/dashboard-opening-place'
import { DASHBOARD_OPENINGS } from '@/constants/dashboard-openings'
import { dashboardOpeningPlanOf } from '@/lib/dashboard-opening-plan'
import { askDashboardOpening } from '@/lib/dashboard-opening'
import { dashboardQueryClient } from '@/lib/dashboard-query-client'
import { ofTheDashboard } from '@/lib/web-surface'
import { dashboardReads } from '@repo/client/lib/dashboard-reads'
import { DashboardProvider } from '@repo/client/providers/dashboard-provider'
import { TooltipProvider } from '@repo/ui/components/tooltip'
import { QueryClient, QueryClientProvider, skipToken } from '@tanstack/react-query'
import { createElement } from 'react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { renderToReadableStream } from ${JSON.stringify(RENDERER)}

const ID = ${JSON.stringify(ID)}
const UNDECLARED_VIEWS = ${JSON.stringify(UNDECLARED_VIEWS)}
const DRAFT = { 'broadcasts.get': { status: 'draft' } }
const nameOf = (key) => (Array.isArray(key[0]) ? key[0].join('.') : '')

class Watched extends QueryClient {
  asked = new Map()
  defaultQueryOptions(options) {
    const whole = super.defaultQueryOptions(options)
    if (nameOf(whole.queryKey ?? []) && whole.enabled !== false && whole.queryFn !== skipToken)
      this.asked.set(whole.queryHash, nameOf(whole.queryKey))
    return whole
  }
}

const layers = (client, page) =>
  createElement(
    QueryClientProvider,
    { client },
    createElement(DashboardProvider, null, createElement(TooltipProvider, null, page)),
  )

const drawn = async (client, at, path, element) => {
  const page = createElement(Routes, null, createElement(Route, { path, element }))
  const view = createElement(MemoryRouter, { initialEntries: [at] }, layers(client, page))
  const problems = []
  const stream = await renderToReadableStream(view, { onError: (error) => problems.push(String(error)) })
  await stream.allReady
  await new Response(stream).text()
  if (problems.length) throw new Error(at + ': ' + problems.join(', '))
}

const answered = (client) => {
  for (const { queryKey } of client.getQueryCache().getAll()) {
    const name = nameOf(queryKey)
    const sample = DOCS_SAMPLES.find((entry) => entry.name === name)
    if (!sample) continue
    const answer = { ...JSON.parse(sample.example.response), ...DRAFT[name] }
    const pages = queryKey[1]?.type === 'infinite'
    client.setQueryData(queryKey, pages ? { pages: [answer], pageParams: [null] } : answer)
  }
}

const never = () => Promise.race([])
const heldBy = (asks) => {
  const client = new QueryClient()
  asks(dashboardReads(never, client), ID)
  return client.getQueryCache().getAll().map(({ queryHash }) => queryHash)
}

const screens = []
for (const [path, file] of DASHBOARD_PAGE_ROUTES) {
  const opening = DASHBOARD_OPENINGS.find((entry) => entry.path === path)
  if (!opening) {
    screens.push({ path, at: path, declared: false, held: [], first: {}, then: {} })
    continue
  }
  const element = createElement((await import('@/app/' + file)).default)
  for (const place of ['', ...Object.keys(opening.tabs ?? {}), ...(UNDECLARED_VIEWS[path] ?? [])]) {
    const [tab, view] = place.split('/')
    const at = path.replace(':id', ID) + (tab ? '?tab=' + tab : '') + (view ? '&view=' + view : '')
    const asks = opening.tabs?.[place] ?? opening.tabs?.[tab] ?? opening.asks
    const client = new Watched()
    await drawn(client, at, path, element)
    const first = Object.fromEntries(client.asked)
    answered(client)
    client.asked.clear()
    await drawn(client, at, path, element)
    const then = Object.fromEntries([...client.asked].filter(([hash]) => !(hash in first)))
    screens.push({ path, at, declared: true, held: heldBy(asks), first, then })
  }
}

const routes = {
  [DASHBOARD_ROOT_ROUTE_ID]: { module: '/assets/root-1.js', imports: ['/assets/shared-1.js'] },
  [DASHBOARD_LAYOUT_ROUTE_ID]: { module: '/assets/layout-1.js', imports: ['/assets/shared-1.js', '/assets/frame-1.js'] },
  auth: { path: '/auth', module: '/assets/auth-1.js', imports: ['/assets/shared-1.js'] },
  none: { path: '/*', module: '/assets/none-1.js' },
  ...Object.fromEntries(
    DASHBOARD_PAGE_ROUTES.map(([path, , id]) => [
      id,
      { path, module: '/assets/' + id + '-1.js', imports: ['/assets/shared-1.js', '/assets/frame-1.js'] },
    ]),
  ),
}
const plan = await dashboardOpeningPlanOf({ routes })

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const answerTo = (address) => {
  const calls = new URL(address).pathname.split('/').pop().split(',')
  const body = calls.map(() => ({ result: { data: { json: null } } }))
  return Response.json(body, { headers: { 'x-workspace': 'ws_1' } })
}

const opened = async (at, { leaving = false, broken = false, load = '' } = {}) => {
  const { pathname, search } = new URL(at, 'https://app.example.com')
  const links = []
  const requests = []
  globalThis.window = { location: { origin: 'https://app.example.com', pathname, search } }
  globalThis.localStorage = { getItem: () => 'ws_1' }
  globalThis.document = {
    documentElement: { style: { visibility: leaving ? 'hidden' : '' } },
    createElement: () => ({}),
    head: { append: (link) => links.push(link.href) },
  }
  globalThis.fetch = async (address) => {
    requests.push(String(address))
    if (broken && requests.length <= broken) throw new TypeError('Failed to fetch')
    return answerTo(address)
  }
  const { open } = await import('@/lib/dashboard-opening-start?at=' + encodeURIComponent(at + leaving + broken + load))
  open(plan)
  await pause(1)
  const early = [...requests]
  dashboardQueryClient().clear()
  if (!leaving) askDashboardOpening({ pathname, search })
  await pause(8)
  const left = [...(window.openingAnswers?.keys() ?? [])]
  return { files: links, early, requests, left }
}

const loads = {}
for (const { at } of screens) loads[at] = await opened(at)
for (const at of ${JSON.stringify(['/emails?q=welcome', '/audiences?tab=nothing', '/audiences?tab=constructor', '/audiences?tab=topics&q=a', '/auth?next=/emails', '/emails/a/b'])})
  loads[at] = await opened(at)
loads.leaving = await opened('/emails', { leaving: true })
loads.broken = await opened('/emails', { broken: 2 })

const shelf = new Map()
globalThis.sessionStorage = { getItem: (key) => shelf.get(key) ?? null, setItem: (key, value) => shelf.set(key, value) }
const clock = Date.now
const asksOfLoad = async (load) => (await opened('/emails', { broken: 0, leaving: false, load })).early.length > 0
const overAndOver = []
for (let load = 0; load < 7; load += 1) overAndOver.push(await asksOfLoad(load))
Date.now = () => clock() + 11_000
overAndOver.push(await asksOfLoad('later'))
Date.now = clock

const handedOver = DASHBOARD_PAGE_ROUTES.flatMap(([path]) => (ofTheDashboard(path.replace(/^\\/$/, '')) ? [] : [path]))
process.stdout.write(JSON.stringify({ screens, loads, overAndOver, handedOver }))
process.exit(0)
`

interface Screen {
  path: string
  at: string
  declared: boolean
  held: string[]
  first: Record<string, string>
  then: Record<string, string>
}

interface Load {
  files: string[]
  early: string[]
  requests: string[]
  left: string[]
}

const FRAME = ['workspace.get', 'server.get', 'account.get', 'account.inspect']

const NEEDS_THE_BROWSER: Record<string, string[]> = {
  '/metrics?tab=statistics': ['metrics.inspect'],
}

const WAITS_FOR_AN_ANSWER: Record<string, string[]> = {
  '/automations/some_id': ['server.inspect'],
  '/broadcasts': ['server.inspect'],
  '/domains': ['server.inspect'],
  '/domains/some_id': ['server.inspect'],
  '/emails/received': ['server.inspect'],
  '/inboxes': ['server.inspect'],
  '/inboxes/some_id?tab=settings': ['server.inspect'],
  '/inboxes/drafts/some_id': ['inboxes.get'],
  '/inboxes/threads/some_id': ['inboxes.get'],
  '/metrics': ['server.inspect'],
  '/settings?tab=usage&view=sending': ['metrics.get'],
  '/webhooks': ['server.inspect'],
}

const ASKED_BY_LATE_CODE: Record<string, string[]> = {
  '/broadcasts/some_id': ['topics.list', 'contactProperties.list'],
  '/profile': ['members.inspect'],
}

let screens: Screen[]
let loads: Record<string, Load>
let overAndOver: boolean[]
let handedOver: string[]

const loadOf = (at: string): Load => {
  const load = loads[at]
  if (!load) throw new Error(`${at} was not opened`)
  return load
}

const callsOf = (addresses: string[]): string[] =>
  addresses.flatMap((address) => (new URL(address).pathname.split('/').pop() ?? '').split(','))

const missing = (screen: Screen, asked: Record<string, string>): string[] =>
  Object.entries(asked)
    .filter(([hash, name]) => !screen.held.includes(hash) && !FRAME.includes(name))
    .map(([, name]) => name)

beforeAll(async () => {
  const run = Bun.spawn(['bun', '-e', SCRIPT], {
    cwd: PRODUCT_CODE,
    env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '', SSR: '1' },
    stdout: 'pipe',
    stderr: 'pipe',
    timeout: TIMEOUT_MS,
  })
  const [printed, problems] = await Promise.all([
    new Response(run.stdout).text(),
    new Response(run.stderr).text(),
  ])
  if ((await run.exited) !== 0) throw new Error(problems)
  ;({ screens, loads, overAndOver, handedOver } = JSON.parse(printed))
}, TIMEOUT_MS)

describe('what a page of the dashboard asks before it is drawn', () => {
  test('every page of the dashboard is in the list', () => {
    expect(screens.length).toBeGreaterThan(30)
    expect(screens.filter(({ declared }) => !declared).map(({ path }) => path)).toEqual([])
  })

  test('every page is at an address the app keeps, and none is handed to the site', () => {
    expect(handedOver).toEqual([])
  })

  test('holds every read the page asks for as it opens', () => {
    for (const screen of screens)
      expect([screen.at, missing(screen, screen.first)]).toEqual([
        screen.at,
        NEEDS_THE_BROWSER[screen.at] ?? [],
      ])
  })

  test('holds a read that would wait for another one, unless it depends on the answer', () => {
    for (const screen of screens)
      expect([screen.at, missing(screen, screen.then)]).toEqual([
        screen.at,
        WAITS_FOR_AN_ANSWER[screen.at] ?? [],
      ])
  })

  test('holds nothing the page never asks for', () => {
    for (const { at, held, first, then } of screens) {
      const unasked = held.filter((hash) => !(hash in first) && !(hash in then))
      expect([at, unasked.map((hash) => JSON.parse(hash)[0].join('.'))]).toEqual([
        at,
        ASKED_BY_LATE_CODE[at] ?? [],
      ])
    }
  })
})

describe('the requests that leave before the code of the page is there', () => {
  test('are the very ones the page asks for, and none is sent twice', () => {
    for (const { at } of screens) {
      const { early, requests, left } = loadOf(at)
      expect(callsOf(early)).toEqual(expect.arrayContaining(FRAME))
      expect([at, requests]).toEqual([at, early])
      expect([at, left]).toEqual([at, []])
    }
  })

  test('go to the page that is open, with its ID and its tab', () => {
    expect(callsOf(loadOf('/emails/received').early)).toContain('inbound.list')
    expect(callsOf(loadOf('/emails/some_id').early)).toContain('emails.get')
    expect(loadOf('/emails/some_id').early.join()).toContain(encodeURIComponent('"id":"some_id"'))
    expect(callsOf(loadOf('/audiences').early)).toContain('audiences.list')
    expect(callsOf(loadOf('/audiences?tab=topics').early)).toContain('topics.list')
    expect(callsOf(loadOf('/audiences?tab=topics').early)).not.toContain('audiences.list')
    expect(loadOf('/audiences?tab=nothing').early).toEqual(loadOf('/audiences').early)
    expect(loadOf('/audiences?tab=constructor').early).toEqual(loadOf('/audiences').early)
    expect(callsOf(loadOf('/settings?tab=integrations').early)).toContain('apiKeys.list')
    expect(callsOf(loadOf('/settings?tab=integrations&view=connections').early)).toEqual(FRAME)
    expect(callsOf(loadOf('/settings?tab=billing&view=payments').early)).toContain('billing.invoices')
  })

  test('leave out what a filter in the address would change', () => {
    expect(callsOf(loadOf('/emails?q=welcome').early)).toEqual(FRAME)
    expect(callsOf(loadOf('/audiences?tab=topics&q=a').early)).toEqual(FRAME)
  })

  test('keep a read that waits for another service or counts a lot in a request of its own', () => {
    const domain = loadOf('/domains/some_id').early
    expect(domain.map((address) => callsOf([address]))).toContainEqual(['domains.dns'])
    expect(callsOf([domain[0] ?? ''])).toEqual(['workspace.get', 'server.get'])
  })

  test('are not sent for the sign-in page, for no page, or while the page is left for another', () => {
    expect(loadOf('/auth?next=/emails').early).toEqual([])
    expect(loadOf('/auth?next=/emails').files).toEqual(['/assets/auth-1.js'])
    expect(loadOf('/emails/a/b').early).toEqual([])
    expect(loadOf('leaving')).toEqual({ files: [], early: [], requests: [], left: [] })
  })

  test('are asked again by the page when they did not get through', () => {
    const { early, requests } = loadOf('broken')
    expect(early).toHaveLength(2)
    expect(requests).toEqual([...early, ...early])
  })

  test('stop while the page is loaded over and over, as it is when one of its files is gone', () => {
    expect(overAndOver).toEqual([true, true, true, true, true, false, false, true])
  })

  test('go out beside the files of the page, without those the page already links', () => {
    expect(loadOf('/emails').files.sort()).toEqual([
      '/assets/dashboard-emails-1.js',
      '/assets/frame-1.js',
      '/assets/layout-1.js',
    ])
  })
})
