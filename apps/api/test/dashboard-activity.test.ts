import { afterEach, beforeEach, describe, expect, mock, setSystemTime, spyOn, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_GLOBAL_SCOPE } from '#api/constants/dashboard'
import {
  DASHBOARD_ACTIVITY_CLOCK_SLACK_MS,
  DASHBOARD_ACTIVITY_PER_USER,
  dashboardActivityHides,
  dashboardActivityQuery,
} from '#api/constants/dashboard-activity'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { activityDataOf, activityWayOf, actionRowOf } from '#api/lib/dashboard/activity-record'
import { createDashboardAuth } from '#api/lib/dashboard/auth'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { forgetVisitPlaces } from '#api/lib/dashboard/visit-place'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardActor,
  DashboardEnv,
  DashboardPorts,
  DashboardStore,
  DashboardSystemMail,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardActivityAction,
  DashboardActivityRow,
} from '#api/types/interfaces/dashboard-activity'

const APP = 'http://localhost:1111'
const SITE = 'http://localhost:5555'
const API = 'http://localhost:2222'
const SECRET = 'a-secret-that-is-long-enough-for-tests-0123456789'
const BASE: DashboardEnv = { AUTH_SECRET: SECRET, APP_URL: APP, SITE_URL: SITE, API_URL: API }
const MAC_CHROME =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

const activityOf = async (store: DashboardStore): Promise<DashboardActivityRow[]> =>
  (
    await store.list(DASHBOARD_COLLECTIONS.ACTIVITY, {
      workspaceId: DASHBOARD_GLOBAL_SCOPE,
      limit: 1000,
      offset: 0,
      oldestFirst: true,
    })
  ).rows

beforeEach(() => {
  forgetVisitPlaces()
  spyOn(console, 'warn').mockImplementation(() => undefined)
})

afterEach(() => {
  setSystemTime()
  mock.restore()
})

const worldOf = (kind: string, changes: Partial<DashboardPorts> = {}) => {
  const db = kind === 'd1' ? sqliteD1() : undefined
  const env: DashboardEnv = { ...BASE, ...(db ? { DB: db } : {}) }
  const store = db ? d1DashboardStore(db) : memoryDashboardStore()
  const sent: DashboardSystemMail[] = []
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    now: () => Date.now(),
    sign: (value) => signedWith(SECRET, value),
    appUrl: APP,
    apiUrl: API,
    siteUrl: SITE,
    mail: async (mail) => {
      sent.push(mail)
      return { accepted: true, detail: '' }
    },
    ...changes,
  }
  const auth = createDashboardAuth(env, store, ports)
  if (!auth) throw new Error('sign-in is off in this world')
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => auth,
    platform: () => null,
  })
  let browsers = 0

  const browser = () => {
    browsers += 1
    const address = `203.0.113.${browsers}`
    const jar = new Map<string, string>()
    const call = async (method: string, path: string, body?: unknown, headers: Record<string, string> = {}) => {
      const plain = typeof body === 'string'
      const answer = await app.fetch(
        new Request(`${API}${path}`, {
          method,
          redirect: 'manual',
          headers: {
            origin: APP,
            'cf-connecting-ip': address,
            'user-agent': MAC_CHROME,
            'cf-ipcountry': 'DE',
            ...(body === undefined ? {} : { 'content-type': plain ? 'text/plain' : 'application/json' }),
            ...(jar.size ? { cookie: [...jar].map(([name, value]) => `${name}=${value}`).join('; ') } : {}),
            ...headers,
          },
          body: body === undefined ? undefined : plain ? body : JSON.stringify(body),
        }),
        env,
      )
      for (const cookie of answer.headers.getSetCookie()) {
        const [pair = ''] = cookie.split(';')
        const at = pair.indexOf('=')
        const name = pair.slice(0, at)
        const value = pair.slice(at + 1)
        if (!value || /max-age=0/i.test(cookie)) jar.delete(name)
        else jar.set(name, value)
      }
      const text = await answer.text()
      let parsed: any = null
      try {
        parsed = text ? JSON.parse(text) : null
      } catch {
        parsed = text
      }
      return { status: answer.status, body: parsed }
    }
    const codeFor = (email: string): string => {
      const mail = [...sent].reverse().find((entry) => entry.to === email && /sign-in code/.test(entry.subject))
      return /\b(\d{6})\b/.exec(mail?.text ?? '')?.[1] ?? ''
    }
    const signIn = async (email: string) => {
      await call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email, type: 'sign-in' })
      const done = await call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, { email, otp: codeFor(email) })
      expect(done.status).toBe(200)
      const account = await call('GET', API_PATHS.DASHBOARD_ACCOUNT)
      return { userId: account.body.user.id as string, workspaceId: account.body.workspaces[0].id as string }
    }
    const send = (body: unknown, origin: string = APP) =>
      call('POST', API_PATHS.DASHBOARD_ACTIVITY, JSON.stringify(body), { origin })
    return { call, signIn, send, address }
  }

  return { browser, store, ports }
}

for (const kind of ['memory', 'd1']) {
  describe(`what a browser tells of a person, on the ${kind} store`, () => {
    test('a click, a form and a change of filters are kept with where they happened', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      const me = await ada.signIn('ada@example.com')
      const at = Date.now()
      const answer = await ada.send({
        workspaceId: me.workspaceId,
        events: [
          {
            kind: 'click',
            at,
            sequence: 1,
            path: '/dashboard/domains',
            query: '?page=2&token=tok-quokka',
            title: 'Domains',
            viewId: 'view-1',
            tabId: 'tab-1',
            target: {
              tag: 'a',
              label: '  Add   domain  ',
              href: '/dashboard/domains/new?code=quokka-code&from=list',
              elementId: 'add-domain',
              x: 120,
              y: 48,
              button: 0,
              keys: ['meta'],
            },
          },
          {
            kind: 'submit',
            at: at + 1,
            sequence: 2,
            path: '/dashboard/domains/new',
            target: { tag: 'form', label: 'Add domain', fields: ['name', 'region'] },
          },
          {
            kind: 'query',
            at: at + 2,
            sequence: 3,
            path: '/dashboard/emails',
            query: '?q=welcome&status=bounced',
            from: '?q=welcome',
          },
        ],
      })
      expect(answer.status).toBe(204)
      const rows = await activityOf(world.store)
      expect(rows.map((row) => [row.kind, row.name, row.path, row.query])).toEqual([
        ['click', 'Add domain', '/dashboard/domains', 'page=2&token=%5Bhidden%5D'],
        ['submit', 'Add domain', '/dashboard/domains/new', null],
        ['query', '/dashboard/emails', '/dashboard/emails', 'q=welcome&status=bounced'],
      ])
      const [click, form, query] = rows
      expect(click).toMatchObject({
        userId: me.userId,
        activeWorkspaceId: me.workspaceId,
        title: 'Domains',
        surface: 'dashboard',
        via: null,
        viewId: 'view-1',
        tabId: 'tab-1',
        sequence: 1,
        clientAt: at,
        ip: ada.address,
        countryCode: 'DE',
        userAgent: MAC_CHROME,
        browser: 'chrome',
        system: 'macos',
        device: 'desktop',
        target: {
          tag: 'a',
          label: 'Add domain',
          href: '/dashboard/domains/new?code=%5Bhidden%5D&from=list',
          elementId: 'add-domain',
          checked: null,
          fields: null,
        },
        details: { x: 120, y: 48, button: 0, keys: ['meta'] },
      })
      expect(form?.target?.fields).toEqual(['name', 'region'])
      expect(query?.details).toEqual({ from: 'q=welcome' })
      expect(JSON.stringify(rows)).not.toContain('quokka')
    })

    test('a link that opens a file or an unsubscribe page by itself is recorded without its token', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      const me = await ada.signIn('ada@example.com')
      const at = Date.now()
      const links = [
        'https://api.example.com/v1/downloads/quokka.signed?dl=1',
        'https://api.example.com/v1/inline/quokka.signed',
        '/v1/unsubscribe/quokka.signed',
        'https://api.example.com/v1/files/img_1',
      ]
      const answer = await ada.send({
        workspaceId: me.workspaceId,
        events: links.map((href, sequence) => ({
          kind: 'click',
          at: at + sequence,
          sequence,
          path: '/dashboard/received',
          target: { tag: 'a', href },
        })),
      })
      expect(answer.status).toBe(204)
      const rows = await activityOf(world.store)
      expect(rows.map((row) => row.target?.href)).toEqual([
        'https://api.example.com/v1/downloads/[hidden]?dl=1',
        'https://api.example.com/v1/inline/[hidden]',
        '/v1/unsubscribe/[hidden]',
        'https://api.example.com/v1/files/img_1',
      ])
      expect(JSON.stringify(rows)).not.toContain('quokka')
    })

    test('nobody signed in is not recorded, and the answer is the same', async () => {
      const world = worldOf(kind)
      const stranger = world.browser()
      const answer = await stranger.send({ events: [{ kind: 'click', at: Date.now(), path: '/pricing' }] })
      expect(answer.status).toBe(204)
      expect(await activityOf(world.store)).toEqual([])
    })

    test('a page from another site is refused, and nothing is kept', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const answer = await ada.send({ events: [{ kind: 'click', at: Date.now(), path: '/' }] }, 'https://evil.example')
      expect(answer.status).toBe(403)
      expect(await activityOf(world.store)).toEqual([])
    })

    test('what a browser may not tell is refused, and the answer names it', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const action = await ada.send({ events: [{ kind: 'action', at: Date.now(), path: '/' }] })
      expect(action.status).toBe(422)
      expect(JSON.stringify(action.body)).toContain('kind')
      const none = await ada.send({ events: [] })
      expect(none.status).toBe(422)
      const pathless = await ada.send({ events: [{ kind: 'click', at: Date.now(), path: 'dashboard' }] })
      expect(pathless.status).toBe(422)
      const many = await ada.send({
        events: Array.from({ length: 51 }, () => ({ kind: 'click', at: Date.now(), path: '/' })),
      })
      expect(many.status).toBe(422)
      expect(await activityOf(world.store)).toEqual([])
    })

    test('a workspace the person is not in is not named, and their own is', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      const me = await ada.signIn('ada@example.com')
      await ada.send({ workspaceId: 'ws_someone_else', events: [{ kind: 'click', at: Date.now(), path: '/dashboard' }] })
      const [row] = await activityOf(world.store)
      expect(row?.activeWorkspaceId).toBe(me.workspaceId)
    })

    test('a clock far ahead or far behind is brought back within ten minutes', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const now = Date.now()
      await ada.send({
        events: [
          { kind: 'click', at: now + 86_400_000, path: '/a' },
          { kind: 'click', at: now - 86_400_000, path: '/b' },
        ],
      })
      const rows = await activityOf(world.store)
      const ahead = rows.find((row) => row.path === '/a')
      const behind = rows.find((row) => row.path === '/b')
      expect(ahead?.createdAt).toBeLessThanOrEqual(Date.now())
      expect(behind?.createdAt).toBeGreaterThanOrEqual(now - DASHBOARD_ACTIVITY_CLOCK_SLACK_MS)
      expect(ahead?.clientAt).toBe(now + 86_400_000)
    })

    test(`one person is kept to ${DASHBOARD_ACTIVITY_PER_USER} batches a minute`, async () => {
      const minute = 60_000
      setSystemTime(Math.floor(Date.now() / minute) * minute + minute / 2)
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      for (let sent = 0; sent < DASHBOARD_ACTIVITY_PER_USER + 3; sent += 1) {
        await ada.send({ events: [{ kind: 'click', at: Date.now(), path: '/dashboard' }] })
      }
      expect((await activityOf(world.store)).filter((row) => row.kind === 'click').length).toBe(
        DASHBOARD_ACTIVITY_PER_USER,
      )
    })

    test('a server of one own records nothing, and still answers', async () => {
      const world = worldOf(kind, { selfHosted: true })
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const answer = await ada.send({ events: [{ kind: 'click', at: Date.now(), path: '/dashboard' }] })
      expect(answer.status).toBe(204)
      expect(await activityOf(world.store)).toEqual([])
    })

    test('a change made through the API is kept with what it was done to, and a read is not', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      const me = await ada.signIn('ada@example.com')
      const made = await ada.call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Readers' })
      expect(made.status).toBe(200)
      await ada.call('GET', API_PATHS.DASHBOARD_AUDIENCES)
      const refused = await ada.call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: '' })
      expect(refused.status).toBe(422)
      const actions = (await activityOf(world.store)).filter((row) => row.kind === 'action')
      expect(actions.map((row) => [row.name, row.outcome, row.via])).toEqual([
        ['audiences.create', 'done', 'api'],
        ['audiences.create', 'refused', 'api'],
      ])
      const [done, no] = actions
      expect(done).toMatchObject({
        userId: me.userId,
        activeWorkspaceId: me.workspaceId,
        subjectId: made.body.id,
        ip: ada.address,
        browser: 'chrome',
        details: { effect: 'write', input: { name: 'Readers' }, resultObject: 'audience', errorCode: null },
      })
      expect(no?.details).toMatchObject({
        errorCode: 'validation_error',
        errorMessage: 'name cannot be empty.',
        input: { name: '' },
      })
    })
  })
}

describe('what is kept of an action', () => {
  test('a value named like a secret is hidden at any depth, in an input or a query', () => {
    expect(
      activityDataOf({
        name: 'Readers',
        password: 'hunter2',
        apiKey: 're_123',
        resendKey: 're_456',
        keyId: 'key_1',
        nested: { token: 't', list: [{ code: '123456' }] },
      }),
    ).toEqual({
      name: 'Readers',
      password: '[hidden]',
      apiKey: '[hidden]',
      resendKey: '[hidden]',
      keyId: 'key_1',
      nested: { token: '[hidden]', list: [{ code: '[hidden]' }] },
    })
    expect(dashboardActivityHides('state')).toBe(true)
    expect(dashboardActivityHides('status')).toBe(false)
    expect(dashboardActivityHides('setupCode')).toBe(true)
    expect(dashboardActivityHides('errorCode')).toBe(false)
    expect(dashboardActivityHides('country_code')).toBe(false)
    expect(dashboardActivityQuery('?state=x&status=sent&setup_code=1')).toBe(
      'state=%5Bhidden%5D&status=sent&setup_code=%5Bhidden%5D',
    )
    expect(dashboardActivityQuery('')).toBeNull()
    expect(dashboardActivityQuery('?')).toBeNull()
  })

  test('a secret in an address inside an address is hidden too, however deep it sits', () => {
    const within = (address: string) => `/auth?next=${encodeURIComponent(address)}`
    const read = (query: string) => new URLSearchParams(dashboardActivityQuery(query) ?? '').get('next')
    expect(read('?next=/emails')).toBe('/emails')
    expect(read(`?next=${encodeURIComponent('/emails?status=sent&page=2')}`)).toBe('/emails?status=sent&page=2')
    expect(read(`?next=${encodeURIComponent('/invitation?token=inv_1&from=mail')}`)).toBe('/invitation?token=%5Bhidden%5D&from=mail')
    let address = '/invitation?token=inv_1'
    for (let depth = 0; depth < 6; depth += 1) {
      expect(decodeURIComponent(dashboardActivityQuery(`?next=${encodeURIComponent(address)}`) ?? '')).not.toContain('inv_1')
      address = within(address)
    }
    const deep = `?next=${encodeURIComponent(address)}`
    expect(dashboardActivityQuery(deep)).not.toContain('inv_1')
    expect(dashboardActivityQuery(`?${'x=?'.repeat(680)}`)?.length).toBeLessThanOrEqual(2048)
  })

  test('long text, long lists and deep values are cut, and a value too large is named so', () => {
    const kept = activityDataOf({ html: 'x'.repeat(5000), list: Array.from({ length: 60 }, (_, at) => at) }) as {
      html: string
      list: unknown[]
    }
    expect(kept.html.length).toBeLessThan(2100)
    expect(kept.html.endsWith('[more]')).toBe(true)
    expect(kept.list.length).toBe(51)
    expect(kept.list.at(-1)).toBe('[more]')
    const deep = activityDataOf({ a: { b: { c: { d: { e: { f: { g: 1 } } } } } } })
    expect(JSON.stringify(deep)).toContain('[deeper]')
    const huge = activityDataOf(
      Array.from({ length: 50 }, () =>
        Object.fromEntries(
          Array.from({ length: 50 }, (_, at) => [`k${at}`, Array.from({ length: 50 }, () => 'y'.repeat(300))]),
        ),
      ),
    )
    expect(huge).toBe('[too large]')
  })

  test('names the way in by the address the request came to', () => {
    expect(activityWayOf(API_PATHS.DASHBOARD_TRPC)).toBe('dashboard')
    expect(activityWayOf(`${API_PATHS.DASHBOARD_TRPC}/audiences.create`)).toBe('dashboard')
    expect(activityWayOf(API_PATHS.DASHBOARD_MCP)).toBe('mcp')
    expect(activityWayOf(API_PATHS.DASHBOARD_AUDIENCES)).toBe('api')
  })

  test('is kept for a person and a program they signed in, and never for a plain key or a read', () => {
    const store = memoryDashboardStore()
    const ports: DashboardPorts = { ...dashboardPorts(), now: () => 1000 }
    const actor: DashboardActor = {
      kind: 'key',
      workspaceId: 'ws_1',
      userId: null,
      keyId: 'key_1',
      name: 'Claude',
      email: '',
      image: null,
      role: null,
      scopes: [],
      domainId: null,
      mode: 'live',
    }
    const change: DashboardActivityAction = {
      method: 'audiences.create',
      effect: 'write',
      input: { name: 'A' },
      startedAt: 900,
      outcome: 'done',
    }
    expect(actionRowOf({ actor, store, ports }, change)).toBeNull()
    const program = actionRowOf({ actor: { ...actor, personId: 'usr_1' }, store, ports, via: 'mcp' }, change)
    expect(program).toMatchObject({ userId: 'usr_1', via: 'mcp', details: { keyId: 'key_1', keyName: 'Claude', durationMs: 100 } })
    expect(
      actionRowOf({ actor: { ...actor, personId: 'usr_1' }, store, ports }, { ...change, effect: 'read' }),
    ).toBeNull()
    expect(
      actionRowOf(
        { actor: { ...actor, kind: 'session', userId: 'usr_2', keyId: null }, store, ports },
        { ...change, method: 'account.remove' },
      ),
    ).toBeNull()
  })
})
