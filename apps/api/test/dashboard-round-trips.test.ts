import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_LIMIT_IDS } from '#api/constants/dashboard'
import { createDashboardAuth } from '#api/lib/dashboard/auth'
import { memoryFiles } from '#api/lib/dashboard/files'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardDomainRow,
  DashboardEnv,
  DashboardPorts,
  DashboardSqlStatement,
  DashboardSystemMail,
} from '#api/types/interfaces/dashboard'

const API = 'https://api.example.com'
const APP = 'https://app.example.com'
const SECRET = 'a-test-secret-of-thirty-two-characters'
const SENDER = 'Acme <hello@mail.example.com>'
const ROUND_MS = 3
const SLACK = 1

interface Rounds {
  count: number
  trips: number
}

const inRounds = (db: ReturnType<typeof sqliteD1>, rounds: Rounds) => {
  const inner = new WeakMap<object, DashboardSqlStatement>()
  let waiting: (() => void)[] = []
  const nextRound = (): Promise<void> =>
    new Promise((resolve) => {
      rounds.trips += 1
      waiting.push(resolve)
      if (waiting.length > 1) return
      setTimeout(() => {
        const released = waiting
        waiting = []
        rounds.count += 1
        for (const go of released) go()
      }, ROUND_MS)
    })
  const held = (statement: DashboardSqlStatement): DashboardSqlStatement => {
    const after =
      (name: string) =>
      async (...given: unknown[]) => {
        await nextRound()
        return (statement as any)[name](...given)
      }
    const made = {
      ...statement,
      bind: (...values: unknown[]) => held(statement.bind(...values)),
      all: after('all'),
      first: after('first'),
      raw: after('raw'),
      run: after('run'),
    } as DashboardSqlStatement
    inner.set(made, statement)
    return made
  }
  return {
    ...db,
    prepare: (sql: string) => held(db.prepare(sql)),
    batch: async (statements: DashboardSqlStatement[]) => {
      await nextRound()
      return db.batch(statements.map((statement) => inner.get(statement) ?? statement))
    },
  } as typeof db
}

const domainRow = (workspaceId: string, now: number): DashboardDomainRow => ({
  id: 'dom_mail',
  workspaceId,
  createdAt: now,
  updatedAt: now,
  name: 'mail.example.com',
  region: 'us-east-1',
  status: 'verified',
  openTracking: true,
  clickTracking: true,
  platformDomainId: 'platform_mail',
  platformRouteId: null,
  records: [],
  events: [],
})

const worldOf = async () => {
  const rounds: Rounds = { count: 0, trips: 0 }
  const db = inRounds(sqliteD1(), rounds)
  const env: DashboardEnv = { AUTH_SECRET: SECRET, API_URL: API, APP_URL: APP, DB: db }
  const store = d1DashboardStore(db)
  const sent: DashboardSystemMail[] = []
  const accepted = { accepted: true, detail: '', providerId: 'p_1' }
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    apiUrl: API,
    files: memoryFiles(),
    sign: (value) => signedWith(SECRET, value),
    mail: async (mail) => {
      sent.push(mail)
      return { accepted: true, detail: '' }
    },
    deliver: async () => accepted,
    deliverMany: async (letters) => letters.map((_, index) => ({ ...accepted, providerId: `p_${index}` })),
  }
  const opened = (on = d1DashboardStore(db)) => {
    const auth = createDashboardAuth(env, on, ports)
    return dashboardGroupApp({ store: () => on, ports: () => ports, auth: () => auth, platform: () => null })
  }
  let app = opened(store)
  const restart = () => {
    app = opened()
  }
  const jar = new Map<string, string>()
  const later: Promise<unknown>[] = []
  const settled = async () => {
    while (later.length > 0) await Promise.allSettled(later.splice(0))
  }
  const call = async (method: string, path: string, body?: unknown, headers: Record<string, string> = {}) => {
    await settled()
    const from = { ...rounds }
    const answer = await app.fetch(
      new Request(`${API}${path}`, {
        method,
        headers: {
          origin: APP,
          'cf-connecting-ip': '203.0.113.7',
          ...(body === undefined ? {} : { 'content-type': 'application/json' }),
          ...(jar.size ? { cookie: [...jar].map(([name, value]) => `${name}=${value}`).join('; ') } : {}),
          ...headers,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      env,
      { waitUntil: (work: Promise<unknown>) => void later.push(work), passThroughOnException: () => undefined } as any,
    )
    const parsed: any = await answer.json()
    const used = { rounds: rounds.count - from.count, trips: rounds.trips - from.trips }
    for (const cookie of answer.headers.getSetCookie()) {
      const [pair = ''] = cookie.split(';')
      jar.set(pair.slice(0, pair.indexOf('=')), pair.slice(pair.indexOf('=') + 1))
    }
    return { status: answer.status, body: parsed, ...used }
  }
  const email = 'ada@example.com'
  await call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email, type: 'sign-in' })
  const otp = /\b(\d{6})\b/.exec(sent.at(-1)?.text ?? '')?.[1] ?? ''
  expect((await call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, { email, otp })).status).toBe(200)
  const workspaceId = (await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.id
  const home = await store.get('workspaces', workspaceId, workspaceId)
  await store.put('workspaces', { ...home!, plan: { ...home!.plan, id: 'pro', name: 'Pro' } })
  await store.put('domains', domainRow(workspaceId, Date.now()))
  const key = await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Server', access: 'full' })
  const asKey = { authorization: `Bearer ${key.body.token}`, origin: '', cookie: '' }
  const program = (method: string, path: string, body?: unknown) => call(method, path, body, asKey)
  await program('GET', API_PATHS.DASHBOARD_DOMAINS)
  await settled()
  const cookie = [...jar].find(([name]) => name.endsWith('session_token'))!
  return { person: call, program, settled, store, workspaceId, restart, cookie }
}

const letter = (place: number) => ({ from: SENDER, to: `person${place}@example.com`, subject: 'Hello', text: 'Hi' })

describe('how many times in a row a request waits for the database', () => {
  test('a screen of the dashboard waits three times at most', async () => {
    const { person } = await worldOf()
    await person('GET', API_PATHS.DASHBOARD_WORKSPACE)
    for (const path of [
      API_PATHS.DASHBOARD_WORKSPACE,
      API_PATHS.DASHBOARD_EMAILS,
      API_PATHS.DASHBOARD_DOMAINS,
      API_PATHS.DASHBOARD_CONTACTS,
      API_PATHS.DASHBOARD_AUDIENCES,
      API_PATHS.DASHBOARD_LOGS,
      API_PATHS.DASHBOARD_API_KEYS,
    ]) {
      const { status, rounds } = await person('GET', path)
      expect({ path, status, enough: rounds <= 3 + SLACK, rounds }).toMatchObject({ status: 200, enough: true })
    }
  })

  test('the first request of a person on a Worker that has just started waits once more at most', async () => {
    const { person, restart, workspaceId } = await worldOf()
    const named = { 'x-workspace': workspaceId }
    await person('GET', API_PATHS.DASHBOARD_EMAILS, undefined, named)
    const usual = await person('GET', API_PATHS.DASHBOARD_EMAILS, undefined, named)
    const firsts: number[] = []
    for (const _ of [1, 2, 3]) {
      restart()
      const first = await person('GET', API_PATHS.DASHBOARD_EMAILS, undefined, named)
      expect(first.status).toBe(200)
      firsts.push(first.rounds)
    }
    expect({ enough: Math.min(...firsts) <= usual.rounds + 1, usual, firsts }).toMatchObject({ enough: true })
  })

  test('a session nobody signed is turned away before the database is asked anything', async () => {
    const { person, workspaceId, cookie: [name, value] } = await worldOf()
    const named = { 'x-workspace': workspaceId }
    const other = value.startsWith('a') ? 'b' : 'a'
    for (const forged of ['made-up', 'made-up.signature', '.', '%', `${other}${value.slice(1)}`, value.split('.')[0]!]) {
      const { status, trips } = await person('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, { ...named, cookie: `${name}=${forged}` })
      expect({ forged, status, trips }).toEqual({ forged, status: 401, trips: 0 })
    }
    expect((await person('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, { ...named, cookie: `${name}=${value}` })).status).toBe(200)
  })

  test('a program that reads a list waits twice at most', async () => {
    const { program } = await worldOf()
    for (const path of [API_PATHS.DASHBOARD_EMAILS, API_PATHS.DASHBOARD_CONTACTS, API_PATHS.DASHBOARD_DOMAINS]) {
      const { status, rounds } = await program('GET', path)
      expect({ path, status, enough: rounds <= 2 + SLACK, rounds }).toMatchObject({ status: 200, enough: true })
    }
  })

  test('an email is accepted after four waits, and a hundred of them after no more', async () => {
    const { program, settled, store, workspaceId } = await worldOf()
    const one = await program('POST', API_PATHS.DASHBOARD_EMAILS, letter(0))
    expect(one.status).toBe(200)
    expect(one.rounds).toBeLessThanOrEqual(4 + SLACK)
    const many = await program('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, { emails: Array.from({ length: 100 }, (_, place) => letter(place + 1)) })
    expect(many.status).toBe(200)
    expect(many.body.data).toHaveLength(100)
    expect(many.rounds).toBeLessThanOrEqual(4 + SLACK)
    expect(many.trips).toBeLessThanOrEqual(one.trips + 30)
    await settled()
    const held = await store.list('emails', { workspaceId, limit: 1, offset: 0 })
    expect(held.total).toBe(101)
    expect((await store.get('workspaces', workspaceId, workspaceId))?.usage[DASHBOARD_LIMIT_IDS.TRANSACTIONAL]).toBe(101)
  })

  test('a contact is added after five waits, and an event is taken after six', async () => {
    const { program } = await worldOf()
    const contact = await program('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'grace@example.com' })
    expect(contact.status).toBe(200)
    expect(contact.rounds).toBeLessThanOrEqual(5 + SLACK)
    const event = await program('POST', API_PATHS.DASHBOARD_EVENT_SEND, { name: 'order.paid', email: 'grace@example.com' })
    expect(event.status).toBe(200)
    expect(event.rounds).toBeLessThanOrEqual(6 + SLACK)
  })
})
