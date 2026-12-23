import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_GLOBAL_SCOPE,
  DASHBOARD_LOG_PATH_MAX,
  DASHBOARD_LOG_TOOL_MAX,
  DASHBOARD_ROLE_SCOPES,
} from '#api/constants/dashboard'
import { DASHBOARD_ACTIVITY_DAY_CHARACTERS } from '#api/constants/dashboard-activity'
import { DASHBOARD_PUBLIC_REQUEST_MAX_MEGABYTES } from '#api/constants/dashboard-requests'
import {
  DASHBOARD_DATABASE_CROWDED,
  DASHBOARD_DATABASE_REFUSAL,
  DASHBOARD_TEXT_COUNTED,
  DASHBOARD_TEXT_MONTH_MAX,
  DASHBOARD_TEXT_SPENT,
} from '#api/constants/dashboard-text'
import { DASHBOARD_VISIT_DAY_CHARACTERS } from '#api/constants/dashboard-visits'
import { MIB } from '#api/constants/images'
import { recordActivity } from '#api/lib/dashboard/activity'
import { tellOfFullDatabase } from '#api/lib/dashboard/database-watch'
import { dashboardErrorOf } from '#api/lib/dashboard/errors'
import { ensureHome } from '#api/lib/dashboard/membership'
import { runDashboardMethod } from '#api/lib/dashboard/method'
import { dashboardMethods } from '#api/lib/dashboard/methods'
import { nextMonthOf } from '#api/lib/dashboard/plan-usage'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { storageRoomOf } from '#api/lib/dashboard/storage'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { textLeftNow, textSettled } from '#api/lib/dashboard/text-room'
import { recordVisit } from '#api/lib/dashboard/visits'
import { advanceAutomations } from '#api/lib/dashboard/automation-engine'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardContext, DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(),
  d1: () => d1DashboardStore(sqliteD1()),
}
const SPENT = DASHBOARD_TEXT_SPENT.message
const FULL = DASHBOARD_DATABASE_REFUSAL.message

const worldOf = async (kind: string) => {
  const store = STORES[kind]!()
  const clock = { now: Date.UTC(2026, 10, 27, 10, 0, 0) }
  const posted: string[] = []
  const mailed: any[] = []
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    now: () => clock.now,
    post: async (url) => {
      posted.push(url)
      return { status: 200 }
    },
    mail: async (mail) => {
      mailed.push(mail)
      return { accepted: true, detail: '' }
    },
    support: 'support@example.com',
  }
  const user = { id: 'user_test', name: 'Owner', email: 'owner@example.com', image: null }
  const workspaceId = await ensureHome(store, ports, user)
  const workspace = async (): Promise<any> => store.get('workspaces', workspaceId, workspaceId)
  const spend = async (text: number) => {
    const row = await workspace()
    await store.replace('workspaces', { ...row, updatedAt: clock.now + 1, usage: { ...row.usage, text } })
    store.growth.take(workspaceId)
  }
  const contextNow = async (): Promise<DashboardContext> => ({
    store,
    ports,
    actor: {
      kind: 'session',
      workspaceId,
      userId: user.id,
      keyId: null,
      name: user.name,
      email: user.email,
      image: null,
      role: 'owner',
      scopes: DASHBOARD_ROLE_SCOPES.owner,
      domainId: null,
      mode: 'live',
      textLeft: await textLeftNow(store, clock.now, workspaceId),
    },
  })
  const call = async (name: string, input: Record<string, unknown>): Promise<any> => {
    const method = dashboardMethods().find((each) => each.name === name)
    if (!method) throw new Error(`there is no method ${name}`)
    clock.now += 1
    const answer = await runDashboardMethod(method, await contextNow(), input)
    await textSettled(store, clock.now)
    return answer
  }
  const refusal = async (name: string, input: Record<string, unknown>): Promise<string> => {
    try {
      await call(name, input)
      return 'done'
    } catch (cause) {
      return dashboardErrorOf(cause).message
    }
  }
  const rows = async (collection: DashboardCollection): Promise<any[]> => {
    const shared = ['activity', 'visits'].includes(collection)
    const page = await store.list(collection, {
      workspaceId: shared ? DASHBOARD_GLOBAL_SCOPE : workspaceId,
      limit: Number.MAX_SAFE_INTEGER,
      offset: 0,
    })
    return page.rows
  }
  const kept = async (): Promise<number> => {
    let bytes = 0
    for (const collection of ['templates', 'contacts', 'webhook_deliveries', 'emails'] as DashboardCollection[]) {
      for (const row of await rows(collection)) bytes += Buffer.byteLength(JSON.stringify(row))
    }
    return bytes
  }
  return { store, ports, clock, posted, mailed, user, workspaceId, workspace, spend, contextNow, call, refusal, rows, kept }
}

const auth = (user: unknown): any => ({ userOf: async () => user })
const visitFrom = (address: string): Request =>
  new Request('https://api.example.com/v1/visits', { headers: { 'cf-connecting-ip': address, 'user-agent': 'Mozilla/5.0' } })

const flow = {
  name: 'Welcome',
  trigger: { kind: 'event', event: 'user.signed_up' },
  steps: [{ id: 'pause', kind: 'delay', amount: 1, unit: 'hours' }],
}

describe.each(Object.keys(STORES))('what a workspace writes, on the %s store', (kind) => {
  test('every new row counts its bytes for the workspace that pays for it', async () => {
    const { store, clock } = await worldOf(kind)
    const base = { createdAt: clock.now, updatedAt: clock.now }
    const long = '漢'.repeat(2_000)
    const note = (id: string, workspaceId: string, extra = {}): any => ({ id, workspaceId, ...base, name: long, ...extra })
    await store.put('templates', note('tpl_1', 'ws_a'))
    const one = store.growth.of('ws_a')
    expect(one).toBeGreaterThan(6_000)
    await store.insert('templates', note('tpl_2', 'ws_a'))
    await store.insert('templates', note('tpl_2', 'ws_a'))
    await store.putMany('templates', [note('tpl_3', 'ws_a'), note('tpl_4', 'ws_b')])
    await store.insertMany('templates', [note('tpl_4', 'ws_b'), note('tpl_5', 'ws_b')])
    expect(store.growth.of('ws_a')).toBe(3 * one)
    expect(store.growth.of('ws_b')).toBe(2 * one)
    await store.put('inbound', note('in_1', 'ws_c'))
    await store.put('visits', note('vis_1', DASHBOARD_GLOBAL_SCOPE))
    await store.put('activity', note('act_1', DASHBOARD_GLOBAL_SCOPE, { activeWorkspaceId: 'ws_d' }))
    expect(store.growth.of('ws_c')).toBe(0)
    expect(store.growth.of(DASHBOARD_GLOBAL_SCOPE)).toBe(0)
    expect(store.growth.of('ws_d')).toBeGreaterThan(6_000)
  })

  test('a row that is written again counts for what it grew by', async () => {
    const { store, clock } = await worldOf(kind)
    const row = (length: number, at: number): any => ({
      id: 'tpl_1',
      workspaceId: 'ws_a',
      createdAt: clock.now,
      updatedAt: at,
      name: 'x'.repeat(length),
    })
    await store.put('templates', row(2_000, clock.now))
    const first = store.growth.take('ws_a')
    await store.replace('templates', row(2_000, clock.now + 1))
    expect(store.growth.of('ws_a')).toBe(0)
    await store.replace('templates', row(5_000, clock.now + 2))
    const grown = store.growth.take('ws_a')
    expect(grown).toBeGreaterThanOrEqual(3_000)
    expect(grown).toBeLessThan(first + 5_000)
    await store.replace('templates', row(10, clock.now + 3))
    expect(store.growth.of('ws_a')).toBe(0)
    await store.replaceMany('templates', [row(4_000, clock.now + 4)])
    expect(store.growth.take('ws_a')).toBeGreaterThan(3_900)
    await store.amend('templates', 'ws_a', 'tpl_1', { at: clock.now + 5, set: { note: 'y'.repeat(3_000) } })
    expect(store.growth.take('ws_a')).toBeGreaterThanOrEqual(3_000)
    await store.adjust('templates', 'ws_a', 'tpl_1', { at: clock.now + 6, set: { other: 'z'.repeat(3_000) } })
    expect(store.growth.take('ws_a')).toBeGreaterThanOrEqual(3_000)
    await store.adjust('templates', 'ws_a', 'tpl_1', { at: clock.now + 7, add: { count: 1 } })
    expect(store.growth.of('ws_a')).toBe(0)
  })

  test('one free workspace fills no database, whatever it sets off', async () => {
    const { store, call, refusal, spend, workspace, kept } = await worldOf(kind)
    for (let n = 0; n < 100; n += 1) {
      await call('webhooks.create', { url: `https://example.com/${n}`, events: ['contact.updated'] })
    }
    const names = Array.from({ length: 50 }, (_, n) => `p_${n}`)
    for (const key of names) await call('contactProperties.create', { key, type: 'string' })
    const properties = Object.fromEntries(names.map((name) => [name, '漢'.repeat(500)]))
    const contact = await call('contacts.create', { email: 'who@example.com', properties })
    const start = DASHBOARD_TEXT_MONTH_MAX - 20_000_000
    await spend(start)
    const before = await kept()
    for (let n = 0; n < 30; n += 1) await refusal('contacts.update', { id: contact.id, firstName: `N${n}` })
    const written = (await kept()) - before
    expect(written).toBeGreaterThan(2_000_000)
    expect(written).toBeLessThan(21_000_000)
    expect((await workspace()).usage.text).toBeLessThanOrEqual(DASHBOARD_TEXT_MONTH_MAX)
    expect(store.growth.of((await workspace()).id)).toBeLessThan(DASHBOARD_TEXT_COUNTED)
  }, 60_000)

  test('requests that arrive together share what is left', async () => {
    const { store, call, spend, workspace, contextNow, kept, ports } = await worldOf(kind)
    for (let n = 0; n < 100; n += 1) {
      await call('webhooks.create', { url: `https://example.com/${n}`, events: ['contact.updated'] })
    }
    const names = Array.from({ length: 50 }, (_, n) => `p_${n}`)
    for (const key of names) await call('contactProperties.create', { key, type: 'string' })
    const properties = Object.fromEntries(names.map((name) => [name, 'x'.repeat(500)]))
    const contact = await call('contacts.create', { email: 'who@example.com', properties })
    await spend(DASHBOARD_TEXT_MONTH_MAX - 25_000_000)
    const before = await kept()
    const method = dashboardMethods().find((each) => each.name === 'contacts.update')!
    const contexts = await Promise.all(Array.from({ length: 40 }, () => contextNow()))
    await Promise.all(
      contexts.map((context, n) =>
        runDashboardMethod(method, context, { id: contact.id, firstName: `N${n}` }).catch(() => null),
      ),
    )
    expect((await kept()) - before).toBeLessThan(26_000_000)
    await textSettled(store, ports.now())
    expect((await workspace()).usage.text).toBeLessThanOrEqual(DASHBOARD_TEXT_MONTH_MAX)
  }, 60_000)

  test('a workspace that wrote its month reads, deletes, unsubscribes and pauses, and writes nothing new', async () => {
    const { call, refusal, spend, rows, posted } = await worldOf(kind)
    const template = await call('templates.create', { name: 'Hello', subject: 'Hi', html: '<p>Hi</p>' })
    const contact = await call('contacts.create', { email: 'who@example.com' })
    const automation = await call('automations.create', flow)
    await call('automations.publish', { id: automation.id })
    await call('webhooks.create', { url: 'https://example.com/hook', events: ['contact.updated', 'contact.created'] })
    await spend(DASHBOARD_TEXT_MONTH_MAX)
    const recorded = (await rows('activity')).length
    for (const [name, input] of [
      ['templates.create', { name: 'More', subject: 'Hi', html: '<p>Hi</p>' }],
      ['templates.update', { id: template.id, name: 'More' }],
      ['templates.duplicate', { id: template.id }],
      ['contacts.create', { email: 'other@example.com' }],
      ['events.send', { name: 'user.signed_up', email: 'who@example.com' }],
      ['emails.send', { from: 'a@example.com', to: 'b@example.com', subject: 'Hi', html: '<p>Hi</p>' }],
    ] as [string, Record<string, unknown>][]) {
      expect([name, await refusal(name, input)]).toEqual([name, SPENT])
    }
    expect((await call('templates.list', {})).data).toHaveLength(1)
    expect(await refusal('contacts.update', { id: contact.id, status: 'unsubscribed' })).toBe('done')
    expect(await refusal('automations.pause', { id: automation.id })).toBe('done')
    expect(await refusal('workspace.update', { name: 'Renamed' })).toBe('done')
    expect(await refusal('templates.remove', { id: template.id })).toBe('done')
    expect((await rows('activity')).length).toBe(recorded)
    expect((await rows('webhook_deliveries')).length).toBe(0)
    expect(posted).toEqual([])
  })

  test('the first of the month and a paid plan give it room again', async () => {
    const { store, clock, refusal, spend, workspace } = await worldOf(kind)
    const input = { name: 'Hello', subject: 'Hi', html: '<p>Hi</p>' }
    await spend(DASHBOARD_TEXT_MONTH_MAX)
    expect(await refusal('templates.create', input)).toBe(SPENT)
    clock.now = nextMonthOf(clock.now) + 1
    expect(await refusal('templates.create', { ...input, html: 'x'.repeat(20_000) })).toBe('done')
    expect((await workspace()).usage.text).toBeLessThan(200_000)
    await spend(DASHBOARD_TEXT_MONTH_MAX)
    expect(await refusal('templates.create', { ...input, name: 'Two' })).toBe(SPENT)
    const row = await workspace()
    await store.replace('workspaces', { ...row, updatedAt: clock.now + 1, plan: { ...row.plan, id: 'pro', name: 'Pro' } })
    expect(await refusal('templates.create', { ...input, name: 'Two' })).toBe('done')
  })

  test('a run waits while there is no room, and an event starts none', async () => {
    const { store, ports, clock, call, spend, rows, workspaceId } = await worldOf(kind)
    const automation = await call('automations.create', {
      ...flow,
      steps: [
        { id: 'pause', kind: 'delay', amount: 1, unit: 'hours' },
        { id: 'seen', kind: 'update_contact', lastName: 'Seen' },
      ],
    })
    await call('automations.publish', { id: automation.id })
    await call('contacts.create', { email: 'who@example.com' })
    await call('events.send', { name: 'user.signed_up', email: 'who@example.com' })
    const [run] = await rows('automation_runs')
    expect(run.status).toBe('waiting')
    await spend(DASHBOARD_TEXT_MONTH_MAX)
    clock.now += 2 * 3_600_000
    await advanceAutomations(store, ports)
    const held: any = await store.get('automation_runs', workspaceId, run.id)
    expect([held.status, held.dueAt > clock.now]).toEqual(['waiting', true])
    await spend(0)
    clock.now += 2 * 3_600_000
    await advanceAutomations(store, ports)
    expect(((await store.get('automation_runs', workspaceId, run.id)) as any).status).toBe('completed')
  })

  test('a database that is nearly full stops free workspaces and tells the team once a day', async () => {
    const { store, ports, clock, call, refusal, mailed, workspace, workspaceId } = await worldOf(kind)
    const input = { name: 'Hello', subject: 'Hi', html: '<p>Hi</p>' }
    expect(await tellOfFullDatabase(store, ports)).toBe(false)
    store.growth.sized(DASHBOARD_DATABASE_CROWDED)
    expect(await refusal('templates.create', input)).toBe(FULL)
    expect((await call('templates.list', {})).data).toEqual([])
    expect(await storageRoomOf(store, clock.now, workspaceId)).toBe(0)
    expect(await recordVisit(store, ports, null, visitFrom('203.0.113.1'), { path: '/' } as any)).toBe(false)
    expect(await tellOfFullDatabase(store, ports)).toBe(true)
    expect(await tellOfFullDatabase(store, ports)).toBe(false)
    expect(mailed.map(({ to, subject }) => [to, subject.includes('80 percent')])).toEqual([['support@example.com', true]])
    clock.now += 86_400_000
    expect(await tellOfFullDatabase(store, ports)).toBe(true)
    const row = await workspace()
    await store.replace('workspaces', { ...row, updatedAt: clock.now + 1, plan: { ...row.plan, id: 'pro', name: 'Pro' } })
    expect(await refusal('templates.create', input)).toBe('done')
    store.growth.sized(DASHBOARD_DATABASE_CROWDED - 1)
    expect(await tellOfFullDatabase(store, ports)).toBe(false)
  })

  test('visits and the record of what a person does have a most a day', async () => {
    const { store, ports, clock, user, rows, workspaceId } = await worldOf(kind)
    const count = async (kindOf: string, subject: string, amount: number) => {
      const id = `${kindOf}:${await ports.hash(`${kindOf}:${subject}`)}:${Math.floor(clock.now / 86_400_000)}`
      await store.put('throttles', { id, workspaceId: DASHBOARD_GLOBAL_SCOPE, createdAt: clock.now, updatedAt: clock.now, count: amount })
    }
    expect(await recordVisit(store, ports, null, visitFrom('203.0.113.1'), { path: '/pricing' } as any)).toBe(true)
    await count('visit_day', DASHBOARD_GLOBAL_SCOPE, DASHBOARD_VISIT_DAY_CHARACTERS)
    expect(await recordVisit(store, ports, null, visitFrom('203.0.113.2'), { path: '/pricing' } as any)).toBe(false)
    expect(await rows('visits')).toHaveLength(1)
    const event = { kind: 'click', path: '/emails', at: clock.now, target: { tag: 'button', label: 'Send' } }
    const input: any = { workspaceId, events: [event, event] }
    expect(await recordActivity(store, ports, auth(user), visitFrom('203.0.113.1'), input)).toBe(2)
    await count('activity_day', user.id, DASHBOARD_ACTIVITY_DAY_CHARACTERS)
    expect(await recordActivity(store, ports, auth(user), visitFrom('203.0.113.1'), input)).toBe(0)
  })
})

describe('what a request leaves in the logs', () => {
  const appOf = async () => {
    const world = await worldOf('d1')
    const key = await world.call('apiKeys.create', { name: 'Agent', access: 'full' })
    const app = dashboardGroupApp({
      store: () => world.store,
      ports: () => world.ports,
      auth: () => auth(null),
      platform: () => null,
    })
    const env: any = { COOKIE_DOMAIN: 'localhost', APP_URL: 'http://localhost:1111', API_URL: 'http://localhost:2222' }
    const post = async (path: string, body: string, headers: Record<string, string> = {}) =>
      app.fetch(
        new Request(`http://localhost:2222${path}`, {
          method: 'POST',
          headers: { authorization: `Bearer ${key.token}`, 'content-type': 'application/json', ...headers },
          body,
        }),
        env,
      )
    return { ...world, post, app, env }
  }
  const toolCall = (name: string, id = 1) => ({ jsonrpc: '2.0', id, method: 'tools/call', params: { name, arguments: {} } })

  test('a batch that is refused leaves one line, and a tool name or an address is cut', async () => {
    const { post, rows } = await appOf()
    const many = Array.from({ length: 4_000 }, (_, id) => toolCall('emails_list', id))
    expect((await post(API_PATHS.DASHBOARD_MCP, JSON.stringify(many))).status).toBe(400)
    expect(await rows('logs')).toHaveLength(1)
    await post(API_PATHS.DASHBOARD_MCP, JSON.stringify(toolCall('x'.repeat(1_000_000))))
    await post(`${API_PATHS.DASHBOARD_EMAILS}/${'y'.repeat(10_000)}`, '{}')
    const logs = await rows('logs')
    expect(logs).toHaveLength(3)
    expect(Math.max(...logs.map((row) => row.tool?.length ?? 0))).toBe(DASHBOARD_LOG_TOOL_MAX)
    expect(Math.max(...logs.map((row) => row.path.length))).toBe(DASHBOARD_LOG_PATH_MAX)
  })

  test('a workspace with no room leaves no line', async () => {
    const { post, rows, spend } = await appOf()
    await post(API_PATHS.DASHBOARD_TEMPLATES, JSON.stringify({ name: 'T', html: '<p>Hi</p>' }))
    const before = (await rows('logs')).length
    await spend(DASHBOARD_TEXT_MONTH_MAX)
    const answer = await post(API_PATHS.DASHBOARD_TEMPLATES, JSON.stringify({ name: 'U', html: '<p>Hi</p>' }))
    const { error }: any = await answer.json()
    expect([answer.status, error.code, error.message]).toEqual([403, 'limit_reached', SPENT])
    expect(await rows('logs')).toHaveLength(before)
  })

  test('a key that is refused is told so, however large the request is', async () => {
    const { app, env } = await appOf()
    const body = JSON.stringify({ html: 'x'.repeat(DASHBOARD_PUBLIC_REQUEST_MAX_MEGABYTES * MIB + 1) })
    for (const path of [API_PATHS.DASHBOARD_EMAILS, API_PATHS.DASHBOARD_MCP]) {
      const ask = (sent: string, headers: Record<string, string>) =>
        app.fetch(
          new Request(`http://localhost:2222${path}`, {
            method: 'POST',
            headers: { 'content-type': 'application/json', ...headers },
            body: sent,
          }),
          env,
        )
      const small = await ask('{}', { authorization: 'Bearer os_wrong' })
      const large = await ask(body, { authorization: 'Bearer os_wrong' })
      expect([large.status, large.headers.get('www-authenticate')]).toEqual([401, small.headers.get('www-authenticate')])
      expect(((await large.json()) as any).error.code).toBe(((await small.json()) as any).error.code)
      expect((await ask(body, {})).status).toBe(422)
    }
  })
})
