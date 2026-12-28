import { afterEach, describe, expect, test } from 'bun:test'
import { ADMIN_ROLE_TRAILING_COMMA } from '#api/constants/admin-role'
import { API_PATHS } from '#api/constants/api-paths'
import { dashboardSandboxAddress } from '#api/constants/dashboard-sandbox'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { fillPath } from '#api/constants/paths'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardEnv, DashboardSqlDatabase, DashboardSqlStatement } from '#api/types/interfaces/dashboard'
import { valuesOf } from '#api/constants/sets'
import { handleDashboardSchedule } from '#api/workers/dashboard'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const COLLECTIONS = new Set<unknown>(valuesOf(DASHBOARD_COLLECTIONS))
const CONFIG = JSON.parse(
  readFileSync(join(import.meta.dir, '..', 'wrangler.dashboard.jsonc'), 'utf8').replaceAll(ADMIN_ROLE_TRAILING_COMMA, '$1'),
)
const LAST = ['broadcasts', 'inbox_emails']
const realFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = realFetch
})

const worldOf = (broken: string[] = []) => {
  const db = sqliteD1()
  const claimed: string[] = []
  const watched = new Proxy(db, {
    get: (target, name) => {
      const held = Reflect.get(target, name)
      if (name !== 'prepare') return typeof held === 'function' ? held.bind(target) : held
      return (sql: string) => {
        const statement = target.prepare(sql)
        const bind = statement.bind.bind(statement)
        statement.bind = (...values) => {
          const claims = sql.startsWith('UPDATE') && sql.includes('ORDER BY')
          const collection = claims ? values.find((value) => COLLECTIONS.has(value)) : undefined
          if (typeof collection === 'string') {
            claimed.push(collection)
            if (broken.includes(collection)) throw new Error(`no ${collection} today`)
          }
          return bind(...values)
        }
        return statement
      }
    },
  })
  const env: DashboardEnv = { DB: watched, COOKIE_DOMAIN: 'localhost' }
  return { store: d1DashboardStore(db), claimed, run: () => handleDashboardSchedule({}, env) }
}

const countedDatabase = (db: DashboardSqlDatabase) => {
  const asked = { queries: 0 }
  const counted = (statement: DashboardSqlStatement): DashboardSqlStatement => ({
    ...statement,
    bind: (...values) => counted(statement.bind(...values)),
    all: () => {
      asked.queries += 1
      return statement.all()
    },
    first: () => {
      asked.queries += 1
      return statement.first()
    },
    run: () => {
      asked.queries += 1
      return statement.run()
    },
  })
  const database: DashboardSqlDatabase = {
    prepare: (sql) => counted(db.prepare(sql)),
    batch: (statements) => {
      asked.queries += 1
      return db.batch(statements)
    },
  }
  return { asked, database }
}

describe('the schedule of every minute', () => {
  test('comes to the broadcasts and then to the agents last, so that a long one keeps nothing else waiting', async () => {
    const { claimed, run } = worldOf()
    await run()
    expect(claimed.length).toBeGreaterThan(5)
    expect(claimed.slice(-2)).toEqual(LAST)
    expect(claimed.indexOf('inbox_emails')).toBeLessThan(claimed.indexOf('automation_runs'))
    expect(claimed.filter((collection) => collection === 'broadcasts')).toHaveLength(1)
    expect(claimed.indexOf('held_emails')).toBeLessThan(claimed.indexOf('automation_runs'))
  })

  test('a job that fails keeps none of the later ones from running, and the failure is still reported', async () => {
    const whole = worldOf()
    await whole.run()
    const { store, claimed, run } = worldOf(['held_emails', 'automation_runs'])
    await store.put('throttles', { id: 'old', workspaceId: 'ws_a', createdAt: 1, updatedAt: 1, count: 1 })
    await expect(run()).rejects.toThrow('no held_emails today')
    expect(new Set(claimed)).toEqual(new Set(whole.claimed))
    expect(claimed.slice(-2)).toEqual(LAST)
    expect(await store.get('throttles', 'ws_a', 'old')).toBeNull()
  })

  test('the busiest minute one customer can cause stays far under what the Worker may ask for', async () => {
    const { asked, database } = countedDatabase(sqliteD1())
    const env: DashboardEnv = { DB: database, COOKIE_DOMAIN: 'localhost', DASHBOARD_DEMO: 'on' }
    const store = d1DashboardStore(database, () => demoSeed(Date.now()))
    const ports = dashboardPorts()
    const app = dashboardGroupApp({ store: () => store, ports: () => ports, auth: () => null, platform: () => null })
    const call = async (path: string, body?: unknown) => {
      const headers = { 'content-type': 'application/json' }
      const request = new Request(`http://localhost${path}`, { method: 'POST', headers, body: JSON.stringify(body ?? {}) })
      const answer = await app.fetch(request, env)
      expect(answer.status).toBe(200)
      return (await answer.json()) as { id: string }
    }
    globalThis.fetch = (async () => new Response(null, { status: 200 })) as unknown as typeof fetch
    await call(API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/mail', events: ['contact.updated'] })
    const audience = await call(API_PATHS.DASHBOARD_AUDIENCES, { name: 'Readers' })
    const flow = await call(API_PATHS.DASHBOARD_AUTOMATIONS, {
      name: 'Busy',
      trigger: { kind: 'event', event: 'go' },
      steps: [
        { id: 'pause', kind: 'delay', amount: 1, unit: 'days' },
        ...Array.from({ length: 40 }, (_, index) => ({
          id: `s${index}`,
          kind: index % 2 ? 'remove_from_audience' : 'add_to_audience',
          audienceId: audience.id,
        })),
      ],
    })
    await call(fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id: flow.id }))
    for (let index = 0; index < 50; index += 1) {
      await call(API_PATHS.DASHBOARD_CONTACTS, { email: `person${index}@example.com` })
      await call(API_PATHS.DASHBOARD_EVENT_SEND, { name: 'go', email: `person${index}@example.com` })
    }
    const waiting = await store.list('automation_runs', { workspaceId: 'ws_demo', filters: { automationId: flow.id }, limit: 100, offset: 0 })
    expect(waiting.rows).toHaveLength(50)
    for (const { workspaceId, id } of waiting.rows) {
      await store.adjust('automation_runs', workspaceId, id, { at: Date.now(), set: { dueAt: 1 } })
    }
    asked.queries = 0
    await handleDashboardSchedule({}, env)
    expect(asked.queries).toBeGreaterThan(10_000)
    expect(asked.queries).toBeLessThan(CONFIG.limits.subrequests / 4)
  })

  test('no job waits for the server of a customer: their webhooks are queued, and one job sends them', async () => {
    const { store, claimed, run } = worldOf()
    const { rows, workspace } = demoSeed(Date.now())
    const [email] = rows.emails ?? []
    const posts: { claims: number; type: string }[] = []
    globalThis.fetch = (async (_url: unknown, init: RequestInit) => {
      posts.push({ claims: claimed.length, type: JSON.parse(String(init.body)).type })
      return new Response(null, { status: 200 })
    }) as unknown as typeof fetch
    await store.put('workspaces', workspace)
    await store.put('webhooks', {
      id: 'wh_1',
      workspaceId: workspace.id,
      createdAt: 1,
      updatedAt: 1,
      url: 'https://hooks.acme.test/mail',
      events: ['email.sent', 'email.delivered'],
      status: 'enabled',
      secret: `whsec_${btoa('the secret of this endpoint')}`,
      lastDeliveryAt: null,
      lastStatus: null,
    })
    await store.put('emails', { ...email!, id: 'em_test', mode: 'test', status: 'queued', to: [dashboardSandboxAddress('delivered')], events: [] })
    await store.put('sandbox_runs', { id: 'em_test', workspaceId: workspace.id, createdAt: 1, updatedAt: 1, dueAt: 1 })
    await run()
    expect(posts.map((post) => post.type)).toEqual(['email.sent', 'email.delivered'])
    const sending = claimed.indexOf('webhook_deliveries') + 1
    expect(sending).toBeGreaterThan(claimed.indexOf('sandbox_runs'))
    expect(sending).toBeGreaterThan(claimed.indexOf('automation_runs'))
    expect(posts.every((post) => post.claims === sending)).toBe(true)
    expect((await store.get('emails', workspace.id, 'em_test'))?.status).toBe('delivered')
  })
})
