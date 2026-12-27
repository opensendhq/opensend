import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { join } from 'node:path'

interface Asked {
  method: string
  address: URL
  header: string | null
  custom: string[]
  credentials: string | undefined
}

const CLIENT_FOLDER = join(import.meta.dir, '../../../packages/client/lib')
const { dashboardFetch } = await import(join(CLIENT_FOLDER, 'dashboard-fetch'))
const { chooseWorkspace, chosenWorkspace, onWorkspaceMoved, workspaceLookedAt } = await import(join(CLIENT_FOLDER, 'dashboard-workspace'))

const APP = 'https://app.example.com'
const READ = 'https://api.example.com/v1/trpc/emails.list?batch=1&input=%7B%220%22%3A%7B%22json%22%3A%7B%22q%22%3A%22a%2Bb%20c%22%7D%7D%7D'
const WRITE = 'https://api.example.com/v1/trpc/emails.send?batch=1'

const kept = {
  fetch: globalThis.fetch,
  window: Reflect.get(globalThis, 'window'),
  localStorage: Reflect.get(globalThis, 'localStorage'),
  sessionStorage: Reflect.get(globalThis, 'sessionStorage'),
}

const shelfOf = () => {
  const shelf = new Map<string, string>()
  return {
    getItem: (key: string) => shelf.get(key) ?? null,
    setItem: (key: string, value: string) => void shelf.set(key, value),
    removeItem: (key: string) => void shelf.delete(key),
  }
}

let asked: Asked[] = []
let answers: Response[] = []
let moves = 0
let leave = () => {}

const inTab = (tab: ReturnType<typeof shelfOf>): void => void Reflect.set(globalThis, 'sessionStorage', tab)

beforeEach(() => {
  asked = []
  answers = []
  moves = 0
  leave = onWorkspaceMoved(() => {
    moves += 1
  })
  Reflect.set(globalThis, 'window', { location: { origin: APP } })
  Reflect.set(globalThis, 'localStorage', shelfOf())
  inTab(shelfOf())
  Reflect.set(globalThis, 'fetch', async (address: string, init: RequestInit) => {
    const headers = new Headers(init.headers)
    asked.push({
      method: init.method ?? 'GET',
      address: new URL(address, APP),
      header: headers.get('x-workspace'),
      custom: [...headers.keys()],
      credentials: init.credentials,
    })
    return answers.shift() ?? new Response('{}')
  })
})

afterEach(() => {
  leave()
  for (const [name, value] of Object.entries(kept)) {
    if (value === undefined) Reflect.deleteProperty(globalThis, name)
    else Reflect.set(globalThis, name, value)
  }
})

const answer = (workspace: string | null, status = 200) =>
  new Response('[]', { status, headers: workspace ? { 'x-workspace': workspace } : {} })

describe('what the dashboard asks the API with', () => {
  test('a read names its workspace in its address and carries no header a browser would ask about first', async () => {
    chooseWorkspace('ws_1')
    answers = [answer('ws_1')]
    await dashboardFetch(READ, { method: 'GET', headers: {} })
    expect(asked).toHaveLength(1)
    expect(asked[0]).toMatchObject({ method: 'GET', header: null, custom: [], credentials: 'include' })
    expect(asked[0]!.address.searchParams.get('x-workspace')).toBe('ws_1')
    expect(asked[0]!.address.searchParams.get('input')).toBe(new URL(READ).searchParams.get('input'))
  })

  test('a read at an address of the app itself works the same way', async () => {
    chooseWorkspace('ws_1')
    answers = [answer('ws_1')]
    await dashboardFetch('/v1/trpc/emails.list?batch=1', { method: 'GET' })
    expect(asked[0]!.address.origin).toBe(APP)
    expect(asked[0]!.address.searchParams.get('x-workspace')).toBe('ws_1')
  })

  test('a write names it in the header', async () => {
    chooseWorkspace('ws_1')
    await dashboardFetch(WRITE, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })
    expect(asked).toHaveLength(1)
    expect(asked[0]).toMatchObject({ method: 'POST', header: 'ws_1', custom: ['content-type', 'x-workspace'], credentials: 'include' })
    expect(asked[0]!.address.href).toBe(WRITE)
  })

  test('an API that does not say whose answer it is gets asked again with the header, found or not', async () => {
    chooseWorkspace('ws_1')
    for (const status of [200, 404]) {
      asked = []
      answers = [answer(null, status), answer(null)]
      const got = await dashboardFetch(READ, { method: 'GET' })
      expect(got.status).toBe(200)
      expect(asked.map((each) => each.header)).toEqual([null, 'ws_1'])
      expect(asked[1]!.address.href).toBe(READ)
    }
  })

  test('an API that is down is asked once, so an outage does not double what it gets', async () => {
    chooseWorkspace('ws_1')
    for (const status of [500, 502, 503]) {
      asked = []
      answers = [answer(null, status)]
      expect((await dashboardFetch(READ, { method: 'GET' })).status).toBe(status)
      expect(asked).toHaveLength(1)
    }
  })

  test('a person who is not signed in is asked for once', async () => {
    chooseWorkspace('ws_1')
    answers = [answer(null, 401)]
    expect((await dashboardFetch(READ, { method: 'GET' })).status).toBe(401)
    expect(asked).toHaveLength(1)
  })

  test('with no workspace chosen nothing is added', async () => {
    await dashboardFetch(READ, { method: 'GET' })
    await dashboardFetch(WRITE, { method: 'POST' })
    expect(asked.map((each) => each.address.href)).toEqual([READ, WRITE])
    expect(asked.every((each) => each.header === null && each.credentials === 'include')).toBe(true)
  })
})

describe('the workspace a tab works in', () => {
  test('a new tab starts in the one that was chosen last, and another tab does not move it', async () => {
    const [first, second] = [shelfOf(), shelfOf()]
    inTab(first)
    chooseWorkspace('ws_1')
    inTab(second)
    expect(chosenWorkspace()).toBe('ws_1')
    inTab(first)
    chooseWorkspace('ws_2')
    inTab(second)
    await dashboardFetch(WRITE, { method: 'POST' })
    expect(asked[0]!.header).toBe('ws_1')
    inTab(shelfOf())
    expect(chosenWorkspace()).toBe('ws_2')
  })

  test('a tab opened from another one starts in the same workspace, whatever a third tab chose since', () => {
    const [first, second] = [shelfOf(), shelfOf()]
    inTab(first)
    chooseWorkspace('ws_1')
    inTab(second)
    chooseWorkspace('ws_2')
    inTab(first)
    workspaceLookedAt()
    inTab(shelfOf())
    expect(chosenWorkspace()).toBe('ws_1')
    inTab(second)
    expect(chosenWorkspace()).toBe('ws_2')
  })

  test('a tab nobody chose a workspace in leaves nothing behind when it is looked at', () => {
    workspaceLookedAt()
    inTab(shelfOf())
    expect(chosenWorkspace()).toBeNull()
  })

  test('a tab with none keeps the one the API answered for, and nothing is asked again', async () => {
    answers = [answer('ws_home'), answer('ws_home')]
    await dashboardFetch(READ, { method: 'GET' })
    await dashboardFetch(WRITE, { method: 'POST' })
    expect(asked.map((each) => each.header)).toEqual([null, 'ws_home'])
    expect(moves).toBe(0)
    inTab(shelfOf())
    expect(chosenWorkspace()).toBeNull()
  })

  test('an answer for another one says the person is not in this one any more: the tab moves there, once', async () => {
    chooseWorkspace('ws_left')
    answers = [answer('ws_home'), answer('ws_home'), answer('ws_home')]
    await Promise.all([dashboardFetch(READ, { method: 'GET' }), dashboardFetch(READ, { method: 'GET' })])
    expect(moves).toBe(1)
    expect(chosenWorkspace()).toBe('ws_home')
    await dashboardFetch(READ, { method: 'GET' })
    expect(moves).toBe(1)
    expect(asked).toHaveLength(3)
  })

  test('an answer asked for before the person changed it moves nothing', async () => {
    chooseWorkspace('ws_1')
    answers = [answer('ws_1')]
    const early = dashboardFetch(READ, { method: 'GET' })
    chooseWorkspace('ws_2')
    await early
    expect(chosenWorkspace()).toBe('ws_2')
    expect(moves).toBe(0)
  })

  test('a browser that keeps nothing still gets its answers', async () => {
    const refusing = () => {
      throw new Error('storage is off')
    }
    const off = { getItem: refusing, setItem: refusing, removeItem: refusing }
    Reflect.set(globalThis, 'localStorage', off)
    Reflect.set(globalThis, 'sessionStorage', off)
    chooseWorkspace('ws_1')
    answers = [answer('ws_home')]
    expect((await dashboardFetch(READ, { method: 'GET' })).status).toBe(200)
    expect(moves).toBe(0)
  })
})
