import { beforeEach, describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_ACCESS_SCOPES, DASHBOARD_DAY_MS } from '#api/constants/dashboard'
import { fillPath, openApiPath } from '#api/constants/paths'
import { SECURITY_TXT_EXPIRES, SECURITY_TXT_RENEW_DAYS } from '#api/constants/security-txt'
import { dashboardToolName } from '#api/lib/dashboard/catalog'
import { dashboardToolOf } from '#api/lib/dashboard/mcp'
import { permits } from '#api/lib/dashboard/method'
import { dashboardMethods, dashboardToolMethods } from '#api/lib/dashboard/methods'
import { countMetric } from '#api/lib/dashboard/metrics'
import { dashboardPorts, vaultOf } from '#api/lib/dashboard/ports'
import { sealed } from '#api/lib/dashboard/seal'
import { FAKE_RESEND_HOOK_SECRET } from '#api/constants/fake-resend'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import type {
  DashboardEnv,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import { commandMethods, commandOf } from '@open-send/cli/names'
import { OPENSEND_METHODS } from '@open-send/sdk/constants/methods.generated'

const ORIGIN = 'http://localhost'
const DEMO: DashboardEnv = { DASHBOARD_DEMO: 'on', COOKIE_DOMAIN: 'localhost' }
const CLOSED: DashboardEnv = { COOKIE_DOMAIN: 'localhost' }

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(Date.now())),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(Date.now())),
}

let makeStore = STORES.memory!

const appWith = (
  lookup: DashboardPorts['lookup'] = async () => [],
  extra: Partial<DashboardPorts> = {},
) => {
  const store = makeStore()
  const ports: DashboardPorts = { ...dashboardPorts(), lookup, ...extra }
  const app = dashboardGroupApp({ store: () => store, ports: () => ports, auth: () => null, platform: () => null })
  const call = async (env: DashboardEnv, method: string, path: string, body?: unknown, token?: string) => {
    const answer = await app.fetch(
      new Request(`${ORIGIN}${path}`, {
        method,
        headers: {
          ...(body === undefined ? {} : { 'content-type': 'application/json' }),
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      env,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  return { store, call, app }
}

describe.each(Object.keys(STORES))('the dashboard group on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('says what is not connected, instead of calling everything normal', async () => {
    const { call } = appWith()
    const workspace = await call(DEMO, 'GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(workspace.body.services).toEqual([
      { id: 'api', state: 'ok' },
      { id: 'sending', state: 'off' },
      { id: 'receiving', state: 'off' },
      { id: 'webhooks', state: 'ok' },
      { id: 'payments', state: 'off' },
      { id: 'assistant', state: 'off' },
      { id: 'images', state: 'off' },
    ])
  })

  test('answers an empty suppression list, and refuses to change it, while no provider is connected', async () => {
    const { call } = appWith()
    const listed = await call(DEMO, 'GET', API_PATHS.DASHBOARD_SUPPRESSIONS)
    expect(listed.body).toEqual({ object: 'list', data: [], hasMore: false, next: null, connected: false })
    const added = await call(DEMO, 'POST', API_PATHS.DASHBOARD_SUPPRESSIONS, { email: 'ada@example.com' })
    expect(added.status).toBe(503)
    expect(added.body.error.code).toBe('platform_not_linked')
  })

  test('refuses every request while no identity is installed', async () => {
    const { call } = appWith()
    const answer = await call(CLOSED, 'GET', API_PATHS.DASHBOARD_DOMAINS)
    expect(answer.status).toBe(401)
    expect(answer.body.error.code).toBe('unauthorized')
  })

  test('answers health without a credential', async () => {
    const { call } = appWith()
    expect((await call(CLOSED, 'GET', API_PATHS.DASHBOARD_HEALTH)).status).toBe(200)
  })

  test('lists, filters and searches the demo domains', async () => {
    const { call } = appWith()
    const all = await call(DEMO, 'GET', API_PATHS.DASHBOARD_DOMAINS)
    expect(all.status).toBe(200)
    expect(all.body.total).toBe(3)
    expect(all.body.data[0].object).toBe('domain')
    const pending = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_DOMAINS}?status=pending`)
    expect(pending.body.data.map((domain: any) => domain.name)).toEqual(['news.example.com'])
    const found = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_DOMAINS}?q=example.org`)
    expect(found.body.total).toBe(1)
  })

  test('adds a domain, refuses a second copy and a bad name, then deletes it', async () => {
    const { call } = appWith()
    const made = await call(DEMO, 'POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'Send.Example.DEV' })
    expect(made.status).toBe(200)
    expect(made.body.name).toBe('send.example.dev')
    expect(made.body.status).toBe('pending')
    expect(made.body.records).toEqual([])
    const twice = await call(DEMO, 'POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'send.example.dev' })
    expect(twice.status).toBe(409)
    const bad = await call(DEMO, 'POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'https://nope' })
    expect(bad.status).toBe(422)
    const gone = await call(DEMO, 'DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: made.body.id }))
    expect(gone.body).toEqual({ object: 'domain', id: made.body.id, deleted: true })
    const missing = await call(DEMO, 'GET', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: made.body.id }))
    expect(missing.status).toBe(404)
  })

  test('verifies a domain only when DNS answers with every record', async () => {
    const silent = appWith(async () => [])
    const pending = await silent.call(
      DEMO,
      'POST',
      fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: 'dom_01' }),
    )
    expect(pending.body.status).toBe('pending')
    const answering = appWith(async (name, type) =>
      type === 'MX'
        ? [name.startsWith('send.') ? '10 feedback.mail.example.net.' : '10 inbound.mail.example.net.']
        : name.startsWith('send.')
          ? ['v=spf1 include:mail.example.net ~all']
          : name.startsWith('_dmarc.')
            ? ['v=DMARC1; p=none;']
            : ['p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQC8f2c41d09b7e45a1'],
    )
    const verified = await answering.call(
      DEMO,
      'POST',
      fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: 'dom_02' }),
    )
    expect(verified.body.status).toBe('verified')
    expect(verified.body.records.every((record: any) => record.status === 'verified')).toBe(true)
  })

  test('creates a key that works as a bearer token, within its access, and logs its requests', async () => {
    const { call } = appWith()
    const sending = await call(DEMO, 'POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'CI' })
    expect(sending.body.token.startsWith('os_')).toBe(true)
    expect(sending.body.access).toBe('sending')
    const refused = await call(CLOSED, 'GET', API_PATHS.DASHBOARD_DOMAINS, undefined, sending.body.token)
    expect(refused.status).toBe(403)
    const full = await call(DEMO, 'POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Ops', access: 'full' })
    const listed = await call(CLOSED, 'GET', API_PATHS.DASHBOARD_DOMAINS, undefined, full.body.token)
    expect(listed.status).toBe(200)
    expect(listed.body.total).toBe(3)
    const keys = await call(DEMO, 'GET', API_PATHS.DASHBOARD_API_KEYS)
    expect(keys.body.data.some((key: any) => 'token' in key || 'hash' in key)).toBe(false)
    expect(keys.body.data.find((key: any) => key.id === full.body.id).lastUsedAt).not.toBeNull()
  })

  test('refuses an unknown bearer token even while the demo is on', async () => {
    const { call } = appWith()
    const answer = await call(DEMO, 'GET', API_PATHS.DASHBOARD_DOMAINS, undefined, 'os_nope')
    expect(answer.status).toBe(401)
  })

  test('tells a key that is not valid apart from no credential at all, on every surface', async () => {
    const { call, app } = appWith()
    const noKey = 'Sign in, or send an API key as a Bearer token in the Authorization header.'
    const badKey = 'The API key is not valid: it expired, was revoked, was mistyped, or was made on another server.'
    const none = await call(CLOSED, 'GET', API_PATHS.DASHBOARD_DOMAINS)
    expect([none.status, none.body.error.code, none.body.error.message]).toEqual([401, 'unauthorized', noKey])
    for (const token of ['os_made_up', 're_made_up_0123456789abcdef', 'not-a-key']) {
      const refused = await call(CLOSED, 'GET', API_PATHS.DASHBOARD_DOMAINS, undefined, token)
      expect({ token, status: refused.status, code: refused.body.error.code, message: refused.body.error.message }).toEqual({
        token,
        status: 401,
        code: 'unauthorized',
        message: badKey,
      })
    }
    const key = await call(DEMO, 'POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Soon gone', access: 'full' })
    expect((await call(CLOSED, 'GET', API_PATHS.DASHBOARD_DOMAINS, undefined, key.body.token)).status).toBe(200)
    await call(DEMO, 'DELETE', fillPath(API_PATHS.DASHBOARD_API_KEY, { id: key.body.id }))
    const revoked = await call(CLOSED, 'GET', API_PATHS.DASHBOARD_DOMAINS, undefined, key.body.token)
    expect([revoked.status, revoked.body.error.message]).toEqual([401, badKey])
    const bearer = { authorization: `Bearer ${key.body.token}`, 'content-type': 'application/json' }
    const mcp = await app.fetch(
      new Request(`${ORIGIN}${API_PATHS.DASHBOARD_MCP}`, {
        method: 'POST',
        headers: bearer,
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
      }),
      CLOSED,
    )
    expect(mcp.status).toBe(401)
    expect(mcp.headers.get('www-authenticate')).toContain('resource_metadata=')
    expect(((await mcp.json()) as any).error.message).toBe(badKey)
    const trpc = await app.fetch(
      new Request(`${ORIGIN}${API_PATHS.DASHBOARD_TRPC}/domains.list?input=${encodeURIComponent(JSON.stringify({ json: {} }))}`, {
        headers: bearer,
      }),
      CLOSED,
    )
    expect(trpc.status).toBe(401)
    expect(JSON.stringify(await trpc.json())).toContain(badKey)
    const resend = await app.fetch(new Request(`${ORIGIN}${API_PATHS.DASHBOARD_RESEND_DOMAINS}`, { headers: bearer }), CLOSED)
    expect(await resend.json()).toMatchObject({ name: 'invalid_api_key', message: badKey })
    const resendNobody = await app.fetch(new Request(`${ORIGIN}${API_PATHS.DASHBOARD_RESEND_DOMAINS}`), CLOSED)
    expect(await resendNobody.json()).toMatchObject({ name: 'missing_api_key', message: noKey })
  })

  test('keeps the request id a client sends only when it is short and plain', async () => {
    const { app, call } = appWith()
    const key = await call(DEMO, 'POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Ids', access: 'full' })
    const asked = (id: string) =>
      app.fetch(
        new Request(`${ORIGIN}${API_PATHS.DASHBOARD_DOMAINS}`, {
          headers: { authorization: `Bearer ${key.body.token}`, 'x-request-id': id },
        }),
        CLOSED,
      )
    expect((await asked('trace_01-AB')).headers.get('x-request-id')).toBe('trace_01-AB')
    expect((await asked('x'.repeat(64))).headers.get('x-request-id')).toBe('x'.repeat(64))
    const refused = ['x'.repeat(65), 'has space', 'semi;colon', '<b>', 'é']
    for (const id of refused) {
      const own = (await asked(id)).headers.get('x-request-id') ?? ''
      expect({ id, own: /^req_[a-f0-9]{16}$/.test(own) }).toEqual({ id, own: true })
    }
    const logged = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_LOGS}?keyId=${key.body.id}&limit=50`)
    const ids: string[] = logged.body.data.map((log: any) => log.requestId)
    expect(ids).toContain('trace_01-AB')
    expect(ids.filter((id) => refused.includes(id))).toEqual([])
    expect(ids.every((id) => id.length <= 64)).toBe(true)
  })

  test('reports the workspace with live counts in its limits', async () => {
    const { call } = appWith()
    const workspace = await call(DEMO, 'GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(workspace.body.name).toBe('Acme Mail')
    expect(workspace.body.viewer.name).toBe('Ada Lovelace')
    const limit = (id: string) => workspace.body.limits.find((entry: any) => entry.id === id)
    expect(limit('domains')).toEqual({ id: 'domains', used: 3, limit: 5 })
    expect(limit('members').used).toBe(6)
    const today = new Date()
    const from = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1)).toISOString()
    const month = await call(
      DEMO,
      'GET',
      `${API_PATHS.DASHBOARD_METRICS}?range=custom&from=${from}&to=${today.toISOString()}`,
    )
    expect(month.status).toBe(200)
    expect(limit('transactional').used + limit('marketing').used).toBe(month.body.totals.sent)
    expect(limit('transactional').used).toBeGreaterThan(limit('marketing').used)
  })

  test('a burst of domains gets no further than the plan, and no name twice', async () => {
    const { call } = appWith()
    const names = ['one', 'two', 'three', 'four', 'five', 'six', 'six', 'six']
    const answers = await Promise.all(
      names.map((name) => call(DEMO, 'POST', API_PATHS.DASHBOARD_DOMAINS, { name: `${name}.example.net` })),
    )
    const codes = answers.flatMap((answer) => (answer.status === 200 ? [] : [answer.body.error.code]))
    expect(codes.every((code) => ['domain_limit', 'domain_taken'].includes(code))).toBe(true)
    const listed = (await call(DEMO, 'GET', API_PATHS.DASHBOARD_DOMAINS)).body
    expect(listed.total).toBeLessThanOrEqual(5)
    expect(new Set(listed.data.map((domain: any) => domain.name)).size).toBe(listed.total)
    const [free] = names
    if (listed.total < 5) {
      expect((await call(DEMO, 'POST', API_PATHS.DASHBOARD_DOMAINS, { name: `${free}.example.net` })).status).toBe(200)
    }
  })

  test('refuses a domain past what the plan allows, and takes one again after a delete', async () => {
    const { call } = appWith()
    const first = await call(DEMO, 'POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'one.example.net' })
    const second = await call(DEMO, 'POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'two.example.net' })
    expect([first.status, second.status]).toEqual([200, 200])
    const third = await call(DEMO, 'POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'three.example.net' })
    expect(third.status).toBe(403)
    expect(third.body.error.code).toBe('domain_limit')
    const removed = await call(
      DEMO,
      'DELETE',
      fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: first.body.id }),
    )
    expect(removed.status).toBe(200)
    const again = await call(DEMO, 'POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'three.example.net' })
    expect(again.status).toBe(200)
  })

  test('invites within the seats of the plan, changes a role, and keeps the owner as owner', async () => {
    const { call } = appWith()
    const owner = await call(DEMO, 'POST', API_PATHS.DASHBOARD_MEMBERS, {
      email: 'root@example.com',
      role: 'owner',
    })
    expect(owner.status).toBe(422)
    const invited = await call(DEMO, 'POST', API_PATHS.DASHBOARD_MEMBERS, {
      email: 'Hedy@Example.com',
      role: 'viewer',
    })
    expect(invited.status).toBe(200)
    expect(invited.body.email).toBe('hedy@example.com')
    expect(invited.body.status).toBe('invited')
    expect(invited.body.invitedBy).toBe('Ada Lovelace')
    const twice = await call(DEMO, 'POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'hedy@example.com' })
    expect(twice.body.error.code).toBe('member_taken')
    const promoted = await call(
      DEMO,
      'PATCH',
      fillPath(API_PATHS.DASHBOARD_MEMBER, { id: invited.body.id }),
      { role: 'admin' },
    )
    expect(promoted.body.role).toBe('admin')
    const members = await call(DEMO, 'GET', API_PATHS.DASHBOARD_MEMBERS)
    const top = members.body.data.find((member: any) => member.role === 'owner')
    const demoted = await call(DEMO, 'PATCH', fillPath(API_PATHS.DASHBOARD_MEMBER, { id: top.id }), {
      role: 'member',
    })
    expect(demoted.status).toBe(409)
    expect(demoted.body.error.code).toBe('owner_role')
    const removed = await call(DEMO, 'DELETE', fillPath(API_PATHS.DASHBOARD_MEMBER, { id: top.id }))
    expect(removed.body.error.code).toBe('owner_stays')
    for (const name of ['a', 'b', 'c']) {
      const seat = await call(DEMO, 'POST', API_PATHS.DASHBOARD_MEMBERS, {
        email: `${name}@example.com`,
      })
      expect(seat.status).toBe(200)
    }
    const full = await call(DEMO, 'POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'd@example.com' })
    expect(full.status).toBe(403)
    expect(full.body.error.code).toBe('member_limit')
  })

  test('saves the steps of an automation in the copy that is edited, and reads them back', async () => {
    const { call } = appWith()
    const path = fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id: 'auto_welcome' })
    const before = await call(DEMO, 'GET', path)
    expect(before.body.steps.map((step: any) => step.kind)).toEqual([
      'send_email',
      'delay',
      'condition',
      'send_email',
      'delay',
      'send_email',
      'send_email',
    ])
    expect(before.body).toMatchObject({ status: 'active', version: 1, changed: false, problems: [] })
    expect(before.body.stats).toMatchObject({ entered: 2480, active: 312 })
    const saved = await call(DEMO, 'PATCH', path, {
      steps: [...before.body.steps.slice(0, 2), { id: 'leave', kind: 'exit' }],
    })
    expect(saved.status).toBe(200)
    expect(saved.body.changed).toBe(true)
    const after = await call(DEMO, 'GET', path)
    expect(after.body.steps.map((step: any) => step.kind)).toEqual(['send_email', 'delay', 'exit'])
    expect(after.body.steps[1].next).toBe('opened')
    expect(after.body.problems.map((problem: any) => problem.code)).toContain('unknown_step')
    const bad = await call(DEMO, 'PATCH', path, { steps: [{ id: 'x', kind: 'teleport' }] })
    expect(bad.status).toBe(422)
    const listed = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_AUTOMATIONS}?status=paused`)
    expect(listed.body.data.map((row: any) => row.id)).toEqual(['auto_winback'])
    expect(listed.body.data[0].stats.entered).toBe(1140)
    expect('steps' in listed.body.data[0]).toBe(false)
  })

  test('renames the workspace and saves its unsubscribe page, one without touching the other', async () => {
    const { call } = appWith()
    const renamed = await call(DEMO, 'PATCH', API_PATHS.DASHBOARD_WORKSPACE, { name: 'Acme Post' })
    expect(renamed.body.name).toBe('Acme Post')
    expect(renamed.body.unsubscribePage.title).toBe('You are unsubscribed')
    const page = { ...renamed.body.unsubscribePage, title: 'Sorry to see you go', accent: '#30a46c' }
    const saved = await call(DEMO, 'PATCH', API_PATHS.DASHBOARD_WORKSPACE, { unsubscribePage: page })
    expect(saved.body.name).toBe('Acme Post')
    expect(saved.body.unsubscribePage).toEqual(page)
    const bad = await call(DEMO, 'PATCH', API_PATHS.DASHBOARD_WORKSPACE, {
      unsubscribePage: { ...page, accent: 'green' },
    })
    expect(bad.status).toBe(422)
    const read = await call(DEMO, 'GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(read.body.unsubscribePage.accent).toBe('#30a46c')
    const mailed = await call(DEMO, 'PATCH', API_PATHS.DASHBOARD_WORKSPACE, {
      billingEmail: ' Accounts@Example.com ',
    })
    expect(mailed.body.billingEmail).toBe('accounts@example.com')
    expect(mailed.body.name).toBe('Acme Post')
    const wrong = await call(DEMO, 'PATCH', API_PATHS.DASHBOARD_WORKSPACE, { billingEmail: 'nope' })
    expect(wrong.status).toBe(422)
  })

  test('serves the same methods over tRPC', async () => {
    const { call } = appWith()
    const listed = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_TRPC}/domains.list?input=${encodeURIComponent(JSON.stringify({ json: {} }))}`)
    expect(listed.status).toBe(200)
    expect(listed.body.result.data.json.total).toBe(3)
    const closed = await call(CLOSED, 'GET', `${API_PATHS.DASHBOARD_TRPC}/domains.list?input=${encodeURIComponent(JSON.stringify({ json: {} }))}`)
    expect(closed.status).toBe(401)
  })

  test('an error over tRPC shows no stack, whatever went wrong', async () => {
    const { call } = appWith()
    const cases = [
      [CLOSED, 'domains.list', {}, 401],
      [DEMO, 'domains.list', { limit: 'many' }, 400],
      [DEMO, 'domains.get', { id: 'dom_nobody' }, 404],
      [DEMO, 'domains.nothing', {}, 404],
    ] as const
    for (const [env, name, input, status] of cases) {
      const query = encodeURIComponent(JSON.stringify({ json: input }))
      const answer = await call(env, 'GET', `${API_PATHS.DASHBOARD_TRPC}/${name}?input=${query}`)
      expect([name, answer.status]).toEqual([name, status])
      expect(Object.keys(answer.body.error.json.data)).toContain('code')
      expect(Object.keys(answer.body.error.json.data)).not.toContain('stack')
    }
  })

  test('queues an email from a verified domain and counts it', async () => {
    const { call } = appWith()
    const refused = await call(DEMO, 'POST', API_PATHS.DASHBOARD_EMAILS, {
      from: 'news@news.example.com',
      to: 'ada@example.com',
      subject: 'Hello',
      text: 'Hi',
    })
    expect(refused.status).toBe(422)
    const empty = await call(DEMO, 'POST', API_PATHS.DASHBOARD_EMAILS, {
      from: 'Acme <hello@mail.example.com>',
      to: 'ada@example.com',
      subject: 'Hello',
    })
    expect(empty.status).toBe(422)
    const usedOf = async () => {
      const workspace = await call(DEMO, 'GET', API_PATHS.DASHBOARD_WORKSPACE)
      return workspace.body.limits.find((entry: any) => entry.id === 'transactional').used
    }
    const before = await usedOf()
    const sent = await call(DEMO, 'POST', API_PATHS.DASHBOARD_EMAILS, {
      from: 'Acme <hello@mail.example.com>',
      to: ['ada@example.com', 'grace@example.com'],
      subject: 'Hello',
      text: 'Hi',
    })
    expect(sent.status).toBe(200)
    expect(sent.body.status).toBe('queued')
    expect(sent.body.events).toHaveLength(1)
    const listed = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_EMAILS}?q=hello&status=queued`)
    expect(listed.body.data[0].id).toBe(sent.body.id)
    expect('html' in listed.body.data[0]).toBe(false)
    expect(await usedOf()).toBe(before + 2)
    const today = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_METRICS}?range=today`)
    expect(today.body.totals.sent).toBeGreaterThanOrEqual(2)
    expect(today.body.days).toHaveLength(1)
    expect(today.body.days[0].day).toBe(new Date().toISOString().slice(0, 10))
    expect(today.body.from).toBe(`${today.body.days[0].day}T00:00:00.000Z`)
  })

  test('schedules a broadcast for its audience and refuses a second send of a sent one', async () => {
    const { call } = appWith()
    const missing = await call(DEMO, 'POST', API_PATHS.DASHBOARD_BROADCASTS, {
      name: 'Nope',
      audienceId: 'aud_none',
    })
    expect(missing.status).toBe(422)
    const draft = await call(DEMO, 'POST', API_PATHS.DASHBOARD_BROADCASTS, {
      name: 'December update',
      audienceId: 'aud_03',
    })
    expect(draft.body.status).toBe('draft')
    expect(draft.body.audienceName).toBe('Beta testers')
    expect(draft.body.recipients).toBe(244)
    const send = () =>
      call(DEMO, 'POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }), {})
    const path = fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: draft.body.id })
    expect((await send()).body.error.code).toBe('email_no_subject')
    await call(DEMO, 'PATCH', path, { subject: 'What is new in December' })
    expect((await send()).body.error.code).toBe('email_no_body')
    await call(DEMO, 'PATCH', path, { text: 'Hello {{first_name}}.' })
    const scheduled = await send()
    expect(scheduled.body.status).toBe('scheduled')
    const again = await call(
      DEMO,
      'POST',
      fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: 'bc_04' }),
      {},
    )
    expect(again.status).toBe(409)
  })

  test('edits a broadcast until it starts sending, and counts the new audience', async () => {
    const { call } = appWith()
    const draft = await call(DEMO, 'POST', API_PATHS.DASHBOARD_BROADCASTS, {
      name: 'December update',
      audienceId: 'aud_03',
      text: 'First words',
    })
    const path = fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: draft.body.id })
    const edited = await call(DEMO, 'PATCH', path, {
      subject: 'What is new in December',
      html: '<p>Hello {{FIRST_NAME}}</p>',
      text: null,
    })
    expect(edited.status).toBe(200)
    expect(edited.body).toMatchObject({
      name: 'December update',
      subject: 'What is new in December',
      html: '<p>Hello {{FIRST_NAME}}</p>',
      text: null,
      audienceId: 'aud_03',
      recipients: 244,
    })
    const read = await call(DEMO, 'GET', path)
    expect(read.body.subject).toBe('What is new in December')
    const moved = await call(DEMO, 'PATCH', path, { audienceId: 'aud_01' })
    expect(moved.body.audienceId).toBe('aud_01')
    expect(moved.body.audienceName).not.toBe('Beta testers')
    expect(moved.body.recipients).not.toBe(244)
    expect((await call(DEMO, 'PATCH', path, { audienceId: 'aud_none' })).status).toBe(422)
    expect((await call(DEMO, 'PATCH', path, { subject: ' ' })).status).toBe(422)
    const sent = await call(DEMO, 'PATCH', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: 'bc_04' }), {
      name: 'Too late',
    })
    expect(sent.status).toBe(409)
    expect(sent.body.error.code).toBe('broadcast_sent')
  })

  test('creates templates with unique aliases, publishes and filters them', async () => {
    const { call } = appWith()
    const made = await call(DEMO, 'POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Order Confirmation!' })
    expect(made.body.alias).toBe('order-confirmation')
    expect(made.body.status).toBe('draft')
    const twice = await call(DEMO, 'POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'order confirmation' })
    expect(twice.status).toBe(409)
    const published = await call(
      DEMO,
      'POST',
      fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: made.body.id }),
    )
    expect(published.body.status).toBe('published')
    const drafts = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_TEMPLATES}?status=draft`)
    expect(drafts.body.total).toBe(2)
  })

  test('pauses only an active automation and resumes it', async () => {
    const { call } = appWith()
    const paused = await call(
      DEMO,
      'POST',
      fillPath(API_PATHS.DASHBOARD_AUTOMATION_PAUSE, { id: 'auto_welcome' }),
    )
    expect(paused.body.status).toBe('paused')
    const refused = await call(
      DEMO,
      'POST',
      fillPath(API_PATHS.DASHBOARD_AUTOMATION_PAUSE, { id: 'auto_teams' }),
    )
    expect(refused.status).toBe(409)
    const resumed = await call(
      DEMO,
      'POST',
      fillPath(API_PATHS.DASHBOARD_AUTOMATION_RESUME, { id: 'auto_welcome' }),
    )
    expect(resumed.body.status).toBe('active')
  })

  test('adds a webhook over https only, shows its secret once and switches it off', async () => {
    const { call } = appWith()
    const plain = await call(DEMO, 'POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'http://example.com/hook' })
    expect(plain.status).toBe(422)
    const made = await call(DEMO, 'POST', API_PATHS.DASHBOARD_WEBHOOKS, {
      url: 'https://example.com/hooks/mail',
      events: ['email.delivered', 'email.bounced'],
    })
    expect(made.body.secret.startsWith('whsec_')).toBe(true)
    const listed = await call(DEMO, 'GET', API_PATHS.DASHBOARD_WEBHOOKS)
    expect(listed.body.total).toBe(1)
    expect('secret' in listed.body.data[0]).toBe(false)
    const off = await call(DEMO, 'PATCH', fillPath(API_PATHS.DASHBOARD_WEBHOOK, { id: made.body.id }), {
      status: 'disabled',
    })
    expect(off.body.status).toBe('disabled')
  })

  test('keeps a signing secret sealed, signs with it, and still signs with one kept in clear before', async () => {
    const posts: { body: string; headers: Record<string, string> }[] = []
    const { call, store } = appWith(undefined, {
      vault: vaultOf('a-test-secret-that-is-long-enough-for-sealing'),
      post: (_url, body, headers) => {
        posts.push({ body, headers })
        return Promise.resolve({ status: 200 })
      },
    })
    const signedHex = async (key: Uint8Array<ArrayBuffer>, text: string) => {
      const imported = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
      return new Uint8Array(await crypto.subtle.sign('HMAC', imported, new TextEncoder().encode(text)))
    }
    const nativeOk = async (secret: string, post: (typeof posts)[number]) => {
      const [stamp = '', signature] = (post.headers['opensend-signature'] ?? '').split(',')
      const wanted = Buffer.from(await signedHex(new TextEncoder().encode(secret), `${stamp.slice(2)}.${post.body}`))
      return signature === `v1=${wanted.toString('hex')}`
    }
    const testPath = (id: string) => fillPath(API_PATHS.DASHBOARD_WEBHOOK_TEST, { id })

    const made = await call(DEMO, 'POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://example.com/hooks/sealed' })
    const secret: string = made.body.secret
    expect(secret.startsWith('whsec_')).toBe(true)
    const row = (await store.get('webhooks', 'ws_demo', made.body.id))!
    expect(row.secret.startsWith('v1.')).toBe(true)
    expect(row.secret).not.toContain(secret.slice('whsec_'.length))
    const tested = await call(DEMO, 'POST', testPath(made.body.id))
    expect(tested.body).toMatchObject({ state: 'delivered', status: 200, error: '' })
    expect(await nativeOk(secret, posts.at(-1)!)).toBe(true)
    expect((await store.get('webhooks', 'ws_demo', made.body.id))!.secret).toBe(row.secret)

    await store.put('webhooks', { ...row, id: 'wh_clear', secret: 'whsec_kept_in_clear_before_sealing' })
    expect((await call(DEMO, 'POST', testPath('wh_clear'))).body.state).toBe('delivered')
    expect(await nativeOk('whsec_kept_in_clear_before_sealing', posts.at(-1)!)).toBe(true)

    const resend = await call(DEMO, 'POST', API_PATHS.DASHBOARD_WEBHOOKS, {
      url: 'https://example.com/hooks/resend',
      format: 'resend',
      secret: FAKE_RESEND_HOOK_SECRET,
    })
    expect(resend.body.secret).toBe(FAKE_RESEND_HOOK_SECRET)
    expect((await store.get('webhooks', 'ws_demo', resend.body.id))!.secret.startsWith('v1.')).toBe(true)
    expect((await call(DEMO, 'POST', testPath(resend.body.id))).body.state).toBe('delivered')
    const svix = posts.at(-1)!
    const svixKey = Uint8Array.from(atob(FAKE_RESEND_HOOK_SECRET.slice('whsec_'.length)), (char) => char.charCodeAt(0))
    const svixWanted = Buffer.from(
      await signedHex(svixKey, `${svix.headers['svix-id']}.${svix.headers['svix-timestamp']}.${svix.body}`),
    ).toString('base64')
    expect(svix.headers['svix-signature']).toBe(`v1,${svixWanted}`)

    const elsewhere = await sealed('another-secret-that-is-long-enough-to-seal', 'whsec_sealed_elsewhere')
    await store.put('webhooks', { ...row, id: 'wh_foreign', secret: elsewhere })
    const sentBefore = posts.length
    const foreign = await call(DEMO, 'POST', testPath('wh_foreign'))
    expect(foreign.body).toMatchObject({ state: 'pending', status: 0, attempts: 1 })
    expect(foreign.body.error).toContain('can no longer be read')
    expect(posts).toHaveLength(sentBefore)
  })

  test('takes a custom range as days or timestamps and refuses one it cannot read', async () => {
    const { call } = appWith()
    const today = new Date().toISOString()
    const start = new Date(Date.now() - 6 * 86_400_000).toISOString()
    const asDays = await call(
      DEMO,
      'GET',
      `${API_PATHS.DASHBOARD_METRICS}?range=custom&from=${start.slice(0, 10)}&to=${today.slice(0, 10)}`,
    )
    const asMoments = await call(
      DEMO,
      'GET',
      `${API_PATHS.DASHBOARD_METRICS}?range=custom&from=${start}&to=${today}`,
    )
    expect(asDays.status).toBe(200)
    expect(asDays.body.days).toHaveLength(7)
    expect(asMoments.body.totals).toEqual(asDays.body.totals)
    for (const query of ['range=custom', 'range=custom&from=soon&to=later', `range=custom&from=${today}&to=${start}`]) {
      const refused = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_METRICS}?${query}`)
      expect(refused.status).toBe(422)
      expect(refused.body.error.code).toBe('range_invalid')
    }
    const listed = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_EMAILS}?range=custom&from=nope&to=nope`)
    expect(listed.status).toBe(422)
  })

  test('refuses to count a custom range of thousands of years before it makes its days', async () => {
    const { call } = appWith()
    for (const path of [API_PATHS.DASHBOARD_METRICS, API_PATHS.DASHBOARD_METRICS_STATISTICS]) {
      for (const from of ['-271821-05-01', '0001-01-01', '2016-01-01']) {
        const started = performance.now()
        const answer = await call(DEMO, 'GET', `${path}?range=custom&from=${from}&to=2026-11-01`)
        expect(answer.status).toBe(422)
        expect(answer.body.error.message).toMatch(/(?:holds at most 3,660|cover 365) days/)
        expect(performance.now() - started).toBeLessThan(200)
      }
    }
    const decade = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_METRICS}?range=custom&from=2016-11-01&to=2026-11-01`)
    expect(decade.status).toBe(200)
  })

  test('lists what was made between any two days, however far apart they are', async () => {
    const { call } = appWith()
    const lists = [
      API_PATHS.DASHBOARD_EMAILS,
      API_PATHS.DASHBOARD_AUDIENCES,
      API_PATHS.DASHBOARD_INBOUND,
      API_PATHS.DASHBOARD_LOGS,
    ]
    const today = new Date().toISOString().slice(0, 10)
    for (const path of lists) {
      const whole = await call(DEMO, 'GET', path)
      for (const from of ['-271821-05-01', '0001-01-01', '1970-01-01', '2016-01-01']) {
        const started = performance.now()
        const answer = await call(DEMO, 'GET', `${path}?range=custom&from=${from}&to=%2B275760-01-01`)
        expect(answer.status).toBe(200)
        expect(answer.body.total).toBe(whole.body.total)
        expect(performance.now() - started).toBeLessThan(200)
      }
      const before = await call(DEMO, 'GET', `${path}?range=custom&from=0001-01-01&to=2000-01-01`)
      expect(before.body).toMatchObject({ data: [], total: 0, hasMore: false })
      const last = await call(DEMO, 'GET', `${path}?range=custom&from=2000-01-01&to=${today}`)
      expect(last.body.total).toBe(whole.body.total)
      const turned = await call(DEMO, 'GET', `${path}?range=custom&from=${today}&to=0001-01-01`)
      expect(turned.body.error.code).toBe('range_invalid')
    }
  })

  test('answers metrics for a period with totals, rates, days and domains', async () => {
    const { call } = appWith()
    const month = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_METRICS}?range=month`)
    expect(month.status).toBe(200)
    expect(month.body.days.length).toBeGreaterThan(27)
    expect(month.body.domains.map((entry: any) => entry.domain)).toEqual([
      'mail.example.com',
      'news.example.com',
      'example.org',
    ])
    expect(month.body.rates.delivered).toBeGreaterThan(0.95)
    const one = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_METRICS}?range=month&domain=example.org`)
    expect(one.body.totals.sent).toBeLessThan(month.body.totals.sent)
  })

  test('answers one entry for each day of a period, with zeros where nothing was counted', async () => {
    const { call, store } = appWith()
    const now = Date.now()
    const keyOf = (back: number) => new Date(now - back * DASHBOARD_DAY_MS).toISOString().slice(0, 10)
    const domain = 'gaps.example.com'
    await countMetric(store, now - 4 * DASHBOARD_DAY_MS, 'ws_demo', domain, { sent: 3, delivered: 3 })
    await countMetric(store, now, 'ws_demo', domain, { sent: 1 })
    const read = async (query: string, from: string = domain) =>
      (await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_METRICS}?${query}&domain=${from}`)).body
    const week = await read('range=week')
    expect(week.days.map((entry: any) => [entry.day, entry.sent])).toEqual([
      [keyOf(6), 0],
      [keyOf(5), 0],
      [keyOf(4), 3],
      [keyOf(3), 0],
      [keyOf(2), 0],
      [keyOf(1), 0],
      [keyOf(0), 1],
    ])
    expect(week.totals).toMatchObject({ sent: 4, delivered: 3 })
    expect((await read('range=month')).days).toHaveLength(30)
    expect((await read('range=year')).days).toHaveLength(365)
    expect((await read('range=today')).days).toEqual([
      { day: keyOf(0), sent: 1, delivered: 0, opened: 0, clicked: 0, bounced: 0, complained: 0 },
    ])
    const ever = await read('range=all')
    expect(ever.days.map((entry: any) => entry.day)).toEqual([4, 3, 2, 1, 0].map(keyOf))
    const long = await read(`range=custom&from=${keyOf(400)}&to=${keyOf(0)}`)
    expect(long.days.map((entry: any) => entry.day)).toEqual([4, 3, 2, 1, 0].map(keyOf))
    const past = await read(`range=custom&from=${keyOf(8)}&to=${keyOf(1)}`)
    expect([past.days.length, past.days[0].day, past.days.at(-1).day, past.totals.sent]).toEqual([
      8,
      keyOf(8),
      keyOf(1),
      3,
    ])
    const quiet = await read('range=week', 'quiet.example.com')
    expect(quiet.days.map((entry: any) => entry.sent)).toEqual([0, 0, 0, 0, 0, 0, 0])
    expect((await read('range=all', 'quiet.example.com')).days).toEqual([])
  })

  test('refuses a change that would leave a contact with more than 50 properties', async () => {
    const { call } = appWith()
    const fifty = Object.fromEntries(Array.from({ length: 50 }, (_, index) => [`extra_${index}`, index]))
    const made = await call(DEMO, 'POST', API_PATHS.DASHBOARD_CONTACTS, {
      email: 'full@example.com',
      properties: fifty,
    })
    expect(made.status).toBe(200)
    const tooMany = await call(DEMO, 'POST', API_PATHS.DASHBOARD_CONTACTS, {
      email: 'over@example.com',
      properties: { ...fifty, one_more: true },
    })
    const one = fillPath(API_PATHS.DASHBOARD_CONTACT, { id: made.body.id })
    const over = await call(DEMO, 'PATCH', one, { properties: { one_more: true } })
    expect([over.status, over.body.error.code]).toEqual([tooMany.status, tooMany.body.error.code])
    expect([over.status, over.body.error.code, over.body.error.message]).toEqual([
      422,
      'validation_error',
      'A contact takes at most 50 properties.',
    ])
    const held = (await call(DEMO, 'GET', one)).body.properties
    expect([Object.keys(held).length, 'one_more' in held]).toEqual([50, false])
    const swapped = await call(DEMO, 'PATCH', one, { properties: { extra_0: null, one_more: true } })
    expect(swapped.status).toBe(200)
    expect([Object.keys(swapped.body.properties).length, swapped.body.properties.one_more]).toEqual([50, true])
    const changed = await call(DEMO, 'PATCH', one, { properties: { extra_1: 'now text' }, firstName: 'Full' })
    expect([changed.status, changed.body.properties.extra_1, changed.body.firstName]).toEqual([200, 'now text', 'Full'])
  })

  test('pages, searches and dates the audiences of one contact like any other list', async () => {
    const { call } = appWith()
    const made: string[] = []
    for (const name of ['Alpha news', 'Beta testers', 'Gamma news']) {
      made.push((await call(DEMO, 'POST', API_PATHS.DASHBOARD_AUDIENCES, { name })).body.id)
    }
    const joiner = await call(DEMO, 'POST', API_PATHS.DASHBOARD_CONTACTS, {
      email: 'joiner@example.com',
      audienceIds: made,
    })
    expect(joiner.body.audienceIds).toEqual(made)
    const theirs = `${API_PATHS.DASHBOARD_AUDIENCES}?contact=joiner@example.com`
    const list = async (query: string = '') => (await call(DEMO, 'GET', `${theirs}${query}`)).body
    const idsOf = (page: any): string[] => page.data.map((each: any) => each.id)
    const first = await list('&limit=2')
    expect([idsOf(first), first.total, first.hasMore]).toEqual([[made[0], made[1]], 3, true])
    const next = await list(`&limit=2&after=${made[1]}`)
    expect([idsOf(next), next.total, next.hasMore]).toEqual([[made[2]], 3, false])
    const walked: string[] = []
    let page = await list('&limit=1')
    walked.push(...idsOf(page))
    for (let turn = 0; page.hasMore && turn < 10; turn += 1) {
      page = await list(`&limit=1&after=${walked.at(-1)}`)
      walked.push(...idsOf(page))
    }
    expect(walked).toEqual(made)
    const back = await list(`&limit=1&before=${made[2]}`)
    expect([idsOf(back), back.hasMore]).toEqual([[made[1]], true])
    const start = await list(`&limit=2&before=${made[2]}`)
    expect([idsOf(start), start.hasMore]).toEqual([[made[0], made[1]], false])
    const skipped = await list('&limit=1&offset=1')
    expect([idsOf(skipped), skipped.hasMore]).toEqual([[made[1]], true])
    const news = await list('&q=NEWS')
    expect([idsOf(news), news.total, news.hasMore]).toEqual([[made[0], made[2]], 2, false])
    expect(idsOf(await list(`&q=news&after=${made[0]}`))).toEqual([made[2]])
    expect(idsOf(await list('&after=aud_nope'))).toEqual([])
    expect(idsOf(await list('&range=today'))).toEqual(made)
    const before = await list('&range=custom&from=2020-01-01&to=2020-01-31')
    expect([idsOf(before), before.total]).toEqual([[], 0])
    const both = await call(DEMO, 'GET', `${theirs}&after=${made[0]}&before=${made[2]}`)
    const plain = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_AUDIENCES}?after=${made[0]}&before=${made[2]}`)
    expect([both.status, both.body.error.code]).toEqual([plain.status, plain.body.error.code])
    expect(both.status).toBe(422)
    const unread = await call(DEMO, 'GET', `${theirs}&range=custom&from=soon&to=later`)
    expect(unread.body.error.code).toBe('range_invalid')
  })

  test('marks every method that sends real mail as a send', () => {
    const effectOf = (name: string) => dashboardMethods().find((method) => method.name === name)?.effect
    const senders = [
      'emails.send',
      'emails.batch',
      'broadcasts.send',
      'broadcasts.test',
      'templates.test',
      'automations.enroll',
      'automations.test',
      'runs.retry',
      'events.send',
    ]
    expect(senders.map(effectOf)).toEqual(senders.map(() => 'send'))
    for (const name of ['broadcasts.test', 'templates.test', 'runs.retry']) {
      const method = dashboardMethods().find((each) => each.name === name)!
      expect(dashboardToolOf(method, null).annotations).toMatchObject({
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: false,
        openWorldHint: true,
      })
    }
  })

  test('logs and counts only what an API key asks, and lets the dashboard read it', async () => {
    const { call } = appWith()
    const requestsOf = async () => {
      const workspace = await call(DEMO, 'GET', API_PATHS.DASHBOARD_WORKSPACE)
      return workspace.body.limits.find((entry: any) => entry.id === 'requests').used
    }
    const before = await requestsOf()
    const key = await call(DEMO, 'POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Ops', access: 'full' })
    expect(await requestsOf()).toBe(before)
    await call(CLOSED, 'GET', API_PATHS.DASHBOARD_DOMAINS, undefined, key.body.token)
    await call(CLOSED, 'GET', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: 'nope' }), undefined, key.body.token)
    expect(await requestsOf()).toBe(before + 2)
    const logs = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_LOGS}?limit=2`)
    expect(logs.body.total).toBe(9)
    expect(logs.body.data.map((log: any) => [log.method, log.path, log.status, log.outcome])).toEqual([
      ['GET', '/domains/nope', 404, 'client_error'],
      ['GET', '/domains', 200, 'success'],
    ])
    const failed = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_LOGS}?outcome=client_error`)
    expect(failed.body.total).toBe(4)
  })

  test('a log says why a request failed, what a change touched and which key asked', async () => {
    const { call } = appWith()
    const key = await call(DEMO, 'POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Ops', access: 'full' })
    const missing = await call(
      CLOSED,
      'GET',
      fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: 'nope' }),
      undefined,
      key.body.token,
    )
    const made = await call(CLOSED, 'POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Logged' }, key.body.token)
    await call(CLOSED, 'GET', API_PATHS.DASHBOARD_AUDIENCES, undefined, key.body.token)
    const mine = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_LOGS}?keyId=${key.body.id}`)
    expect(mine.body.total).toBe(3)
    const [read, change, fault] = mine.body.data
    expect(fault.error).toEqual({
      type: missing.body.error.type,
      code: missing.body.error.code,
      message: missing.body.error.message,
    })
    expect(fault.requestId).toBe(missing.body.error.requestId)
    expect(fault.resource).toBeNull()
    expect(change.error).toBeNull()
    expect(change.resource).toEqual({ object: 'audience', id: made.body.id })
    expect(change.requestId).toMatch(/^req_/)
    expect(read.error).toBeNull()
    expect(read.resource).toBeNull()
    const touched = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_LOGS}?resourceId=${made.body.id}`)
    expect(touched.body.data.map((log: any) => log.id)).toEqual([change.id])
    const seeded = await call(DEMO, 'GET', fillPath(API_PATHS.DASHBOARD_LOG, { id: 'log_07' }))
    expect(seeded.body.error.code).toBe('email_domain_missing')
    expect(seeded.body.requestId).toBe('req_07')
  })

  test('a log says whether a test key or a live key made the request', async () => {
    const { call } = appWith()
    const live = await call(DEMO, 'POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Live', access: 'sending' })
    const trial = await call(DEMO, 'POST', API_PATHS.DASHBOARD_API_KEYS, {
      name: 'Trial',
      access: 'sending',
      mode: 'test',
    })
    expect(trial.body.mode).toBe('test')
    await call(CLOSED, 'GET', API_PATHS.DASHBOARD_DOMAINS, undefined, live.body.token)
    await call(CLOSED, 'GET', API_PATHS.DASHBOARD_DOMAINS, undefined, trial.body.token)
    const byLive = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_LOGS}?keyId=${live.body.id}`)
    const byTrial = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_LOGS}?keyId=${trial.body.id}`)
    expect(byLive.body.data.map((log: any) => log.mode)).toEqual(['live'])
    expect(byTrial.body.data.map((log: any) => log.mode)).toEqual(['test'])
    const seeded = await call(DEMO, 'GET', fillPath(API_PATHS.DASHBOARD_LOG, { id: 'log_07' }))
    expect(seeded.body.mode).toBe('live')
  })

  test('a log names the tool an agent called, what it made and why a tool call failed', async () => {
    const { call } = appWith()
    const key = await call(DEMO, 'POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Agent', access: 'full' })
    const tool = (id: number, name: string, input: Record<string, unknown>) =>
      call(
        CLOSED,
        'POST',
        API_PATHS.DASHBOARD_MCP,
        { jsonrpc: '2.0', id, method: 'tools/call', params: { name, arguments: input } },
        key.body.token,
      )
    const made = await tool(1, 'audiences_create', { name: 'Made by an agent' })
    const missing = await tool(2, 'domains_get', { id: 'nope' })
    await tool(3, 'audiences_list', {})
    await call(
      CLOSED,
      'POST',
      API_PATHS.DASHBOARD_MCP,
      { jsonrpc: '2.0', id: 4, method: 'tools/list' },
      key.body.token,
    )
    expect(missing.status).toBe(200)
    expect(missing.body.result.isError).toBe(true)
    const mine = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_LOGS}?keyId=${key.body.id}`)
    const [listed, read, failed, change] = mine.body.data
    expect(mine.body.data.map((log: any) => log.path)).toEqual(['/mcp', '/mcp', '/mcp', '/mcp'])
    expect(listed.tool).toBeNull()
    expect(read.tool).toBe('audiences_list')
    expect(read.resource).toBeNull()
    expect(failed.tool).toBe('domains_get')
    expect(failed.status).toBe(200)
    expect(failed.error.code).toBe('not_found')
    expect(failed.error.message).toBe(missing.body.result.structuredContent.error.message)
    expect(change.tool).toBe('audiences_create')
    expect(change.error).toBeNull()
    expect(change.resource).toEqual({
      object: 'audience',
      id: made.body.result.structuredContent.id,
    })
    const byTool = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_LOGS}?tool=domains_get`)
    expect(byTool.body.data.map((log: any) => log.id)).toEqual([failed.id])
    const found = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_LOGS}?q=audiences_create`)
    expect(found.body.data.map((log: any) => log.id)).toEqual([change.id])
  })

  test('lists every method with its route and tool name, also for a key that only sends', async () => {
    const { call } = appWith()
    const all = await call(DEMO, 'GET', API_PATHS.DASHBOARD_METHODS)
    expect(all.status).toBe(200)
    expect(all.body.total).toBe(dashboardMethods().length)
    const send = all.body.data.find((card: any) => card.name === 'emails.send')
    expect(send.http).toEqual({ method: 'POST', path: '/v1/emails' })
    expect(send.tool).toBe('emails_send')
    expect(send.scope).toBe('emails:send')
    const keys = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_METHODS}?namespace=apiKeys`)
    expect(keys.body.data.map((card: any) => card.tool)).toEqual([
      'api_keys_create',
      'api_keys_enroll',
      'api_keys_list',
      'api_keys_remove',
    ])
    expect(keys.body.data[1].http.path).toBe('/v1/api-keys/enroll')
    expect(keys.body.data[3].http.path).toBe('/v1/api-keys/{id}')
    const created = await call(DEMO, 'POST', API_PATHS.DASHBOARD_API_KEYS, {
      name: 'Sender',
      access: 'sending',
    })
    const viaKey = await call(DEMO, 'GET', API_PATHS.DASHBOARD_METHODS, undefined, created.body.token)
    expect(viaKey.status).toBe(200)
  })

  test('describes every method in an OpenAPI document that needs no credential', async () => {
    const { call } = appWith()
    const answer = await call(CLOSED, 'GET', API_PATHS.DASHBOARD_OPENAPI)
    expect(answer.status).toBe(200)
    const document = answer.body
    expect(document.openapi).toBe('3.1.0')
    const operations = Object.values(document.paths).flatMap((verbs: any) => Object.values(verbs)) as any[]
    expect(operations.map((operation) => operation.operationId).sort()).toEqual(
      dashboardMethods()
        .map((method) => method.name)
        .sort(),
    )
    const one = document.paths['/v1/domains/{id}']
    expect(Object.keys(one).sort()).toEqual(['delete', 'get', 'patch'])
    expect(one.get.parameters).toEqual([
      { name: 'id', in: 'path', required: true, schema: expect.objectContaining({ type: 'string' }) },
    ])
    expect(one.patch.requestBody.content['application/json'].schema.properties.id).toBeUndefined()
    expect(one.patch.requestBody.content['application/json'].example.id).toBeUndefined()
    const list = document.paths['/v1/emails'].get
    expect(list.requestBody).toBeUndefined()
    expect(list.parameters.map((parameter: any) => parameter.name)).toContain('limit')
    expect(list.parameters.every((parameter: any) => parameter.in === 'query')).toBe(true)
    const send = document.paths['/v1/emails'].post
    expect(send.requestBody.required).toBe(true)
    expect(send.requestBody.content['application/json'].schema.required).toContain('to')
    expect(send['x-tool']).toBe('emails_send')
    expect(send.responses['200'].content['application/json'].schema.properties.object).toBeDefined()
    expect(send.responses['422'].content['application/json'].schema.$ref).toBe('#/components/schemas/Error')
    expect(document.components.securitySchemes.bearer.scheme).toBe('bearer')
    expect(document.externalDocs).toBeUndefined()
    expect(operations.some((operation) => operation.externalDocs)).toBe(false)
  })

  test('links each operation to its page, its SDK call, its tool and its command', async () => {
    const { call } = appWith(undefined, { appUrl: 'https://app.opensend.test', siteUrl: 'https://opensend.test' })
    const document = (await call(CLOSED, 'GET', API_PATHS.DASHBOARD_OPENAPI)).body
    expect(document.externalDocs.url).toBe('https://opensend.test/docs/api')
    const operations = Object.values(document.paths).flatMap((verbs: any) => Object.values(verbs)) as any[]
    const byName = new Map(operations.map((operation) => [operation.operationId, operation]))
    for (const method of dashboardMethods()) {
      const resource = method.namespace.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
      expect({ name: method.name, docs: byName.get(method.name).externalDocs }).toEqual({
        name: method.name,
        docs: { url: `https://opensend.test/docs/api/${resource}/${method.call}` },
      })
    }
    expect(byName.get('contactProperties.create').externalDocs.url).toBe(
      'https://opensend.test/docs/api/contact-properties/create',
    )

    const sdk = operations.filter((operation) => operation['x-sdk'])
    expect(sdk.map((operation) => operation.operationId).sort()).toEqual(
      OPENSEND_METHODS.map((method) => method.name).sort(),
    )
    expect(sdk.map((operation) => operation['x-sdk']).sort()).toEqual(
      OPENSEND_METHODS.map((method) => `opensend.${method.namespace}.${method.call}`).sort(),
    )
    expect(byName.get('emails.send')['x-sdk']).toBe('opensend.emails.send')
    expect(byName.get('workspace.close')['x-sdk']).toBeUndefined()
    expect(byName.get('ask.send')['x-sdk']).toBe('opensend.ask.send')

    const commands = new Map(commandMethods().map((method) => [method.name, commandOf(method)]))
    const commanded = operations.filter((operation) => operation['x-command'])
    expect(commanded.map((operation) => operation.operationId).sort()).toEqual(
      dashboardToolMethods()
        .map((method) => method.name)
        .sort(),
    )
    for (const operation of commanded) {
      expect({ name: operation.operationId, command: operation['x-command'] }).toEqual({
        name: operation.operationId,
        command: commands.get(operation.operationId),
      })
    }
    expect(byName.get('apiKeys.create')['x-command']).toBe('opensend api-keys create')
    expect(byName.get('ask.send')['x-command']).toBeUndefined()

    const keyed = operations.filter((operation) =>
      operation.parameters.some((parameter: any) => parameter.name === 'Idempotency-Key'),
    )
    expect(keyed.map((operation) => operation.operationId).sort()).toEqual([
      'drafts.create',
      'drafts.send',
      'emails.batch',
      'emails.send',
      'events.send',
      'threads.forward',
      'threads.reply',
    ])
    expect(byName.get('emails.send').parameters).toContainEqual({
      name: 'Idempotency-Key',
      in: 'header',
      required: false,
      description: expect.stringContaining('idempotencyKey'),
      schema: expect.objectContaining({ type: 'string' }),
    })
    expect(byName.get('emails.send').requestBody.content['application/json'].schema.properties.idempotencyKey).toBeDefined()
  })

  test('speaks MCP: one tool per method, called with the same checks', async () => {
    const { call } = appWith()
    const rpc = (body: unknown, env = DEMO, token?: string) =>
      call(env, 'POST', API_PATHS.DASHBOARD_MCP, body, token)
    const hello = await rpc({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 't', version: '1' } },
    })
    expect(hello.status).toBe(200)
    expect(hello.body.result.protocolVersion).toBe('2025-03-26')
    expect(hello.body.result.capabilities.tools).toBeDefined()
    expect(hello.body.result.serverInfo.name).toBe('opensend')
    expect(hello.body.result.capabilities.experimental['opensend/check']).toEqual({})
    const newer = await rpc({ jsonrpc: '2.0', id: 2, method: 'initialize', params: { protocolVersion: '2099-01-01' } })
    expect(newer.body.result.protocolVersion).toBe('2025-11-25')
    const listed = await rpc({ jsonrpc: '2.0', id: 'a', method: 'tools/list' })
    const tools = listed.body.result.tools
    expect(tools).toHaveLength(dashboardToolMethods().length)
    expect(new Set(tools.map((tool: any) => tool.name)).size).toBe(tools.length)
    for (const tool of tools) {
      expect(tool.name).toMatch(/^[a-z][a-z0-9_]*$/)
      expect(tool.inputSchema.type).toBe('object')
      expect(tool.description.length).toBeGreaterThan(10)
    }
    const remove = tools.find((tool: any) => tool.name === 'domains_remove')
    expect(remove.annotations).toEqual(
      expect.objectContaining({ readOnlyHint: false, destructiveHint: true }),
    )
    expect(tools.find((tool: any) => tool.name === 'domains_list').annotations.readOnlyHint).toBe(true)
    expect(remove._meta).toEqual({
      'opensend/method': 'domains.remove',
      'opensend/effect': 'destroy',
      'opensend/http': 'DELETE /v1/domains/{id}',
    })
    expect(tools.find((tool: any) => tool.name === 'emails_send')._meta['opensend/http']).toBe('POST /v1/emails')
    expect(tools.map((tool: any) => tool._meta['opensend/method']).sort()).toEqual(
      dashboardToolMethods().map((method) => method.name).sort(),
    )
    const called = await rpc({
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: { name: 'domains_list', arguments: { status: 'pending' } },
    })
    expect(called.body.result.isError).toBe(false)
    expect(called.body.result.structuredContent.total).toBe(1)
    expect(JSON.parse(called.body.result.content[0].text).data[0].name).toBe('news.example.com')
    const invalid = await rpc({
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: { name: 'domains_create', arguments: { name: 'not a domain' } },
    })
    expect(invalid.body.result.isError).toBe(true)
    expect(invalid.body.result.content[0].text).toContain('domain_invalid')
    const refusal = await call(DEMO, 'POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'not a domain' })
    const { requestId, ...sameError } = refusal.body.error
    expect(requestId).toBeDefined()
    expect(invalid.body.result.structuredContent).toEqual({ error: sameError })
    const domainsBefore = (await call(DEMO, 'GET', API_PATHS.DASHBOARD_DOMAINS)).body.total
    const checked = await rpc({
      jsonrpc: '2.0',
      id: 41,
      method: 'tools/call',
      params: { name: 'domains_create', arguments: { name: 'checked.example.com' }, _meta: { 'opensend/check': true } },
    })
    expect(checked.body.result.isError).toBe(false)
    expect(checked.body.result.structuredContent).toBeUndefined()
    expect(checked.body.result.content[0].text).toContain('Nothing was run')
    expect((await call(DEMO, 'GET', API_PATHS.DASHBOARD_DOMAINS)).body.total).toBe(domainsBefore)
    const checkedBad = await rpc({
      jsonrpc: '2.0',
      id: 42,
      method: 'tools/call',
      params: { name: 'domains_create', arguments: {}, _meta: { 'opensend/check': true } },
    })
    expect(checkedBad.body.result.isError).toBe(true)
    expect(checkedBad.body.result.structuredContent.error.code).toBe('validation_error')
    const unknown = await rpc({ jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'nope' } })
    expect(unknown.body.error.code).toBe(-32602)
    const missing = await rpc({ jsonrpc: '2.0', id: 6, method: 'resources/list' })
    expect(missing.body.error.code).toBe(-32601)
    const malformed = await rpc({ id: 7, method: 'ping' })
    expect(malformed.body.error.code).toBe(-32600)
    const pinged = await rpc([
      { jsonrpc: '2.0', id: 8, method: 'ping' },
      { jsonrpc: '2.0', method: 'notifications/initialized' },
      { jsonrpc: '2.0', id: 9, method: 'ping' },
    ])
    expect(pinged.body.map((answer: any) => answer.id)).toEqual([8, 9])
  })

  test('keeps MCP behind the same door as everything else', async () => {
    const { call } = appWith()
    const closed = await call(CLOSED, 'POST', API_PATHS.DASHBOARD_MCP, {
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/list',
    })
    expect(closed.status).toBe(401)
    const created = await call(DEMO, 'POST', API_PATHS.DASHBOARD_API_KEYS, {
      name: 'Agent',
      access: 'sending',
    })
    const narrow = await call(
      CLOSED,
      'POST',
      API_PATHS.DASHBOARD_MCP,
      { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'domains_list', arguments: {} } },
      created.body.token,
    )
    expect(narrow.status).toBe(200)
    expect(narrow.body.result.isError).toBe(true)
    expect(narrow.body.result.content[0].text).toContain('forbidden')
    expect(narrow.body.result.structuredContent.error).toMatchObject({ code: 'forbidden', type: 'permission_error' })
    const offered = await call(
      CLOSED,
      'POST',
      API_PATHS.DASHBOARD_MCP,
      { jsonrpc: '2.0', id: 21, method: 'tools/list' },
      created.body.token,
    )
    const narrowNames: string[] = offered.body.result.tools.map((tool: any) => tool.name)
    expect(narrowNames.sort()).toEqual(
      dashboardToolMethods()
        .filter((method) => permits(DASHBOARD_ACCESS_SCOPES.sending, method))
        .map((method) => dashboardToolName(method))
        .sort(),
    )
    expect(narrowNames).toEqual(expect.arrayContaining(['emails_send', 'threads_reply']))
    expect(narrowNames).not.toContain('domains_list')
    expect(narrowNames).not.toContain('threads_forward')
    const listed = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_METHODS}?namespace=threads`)
    const needs = Object.fromEntries(
      listed.body.data.map(({ name, scope, alsoNeeds }: any) => [name, [scope, alsoNeeds]]),
    )
    expect(needs['threads.forward']).toEqual(['emails:send', 'emails:read'])
    expect(needs['threads.reply']).toEqual(['emails:send', null])
    const mayNot = await call(
      CLOSED,
      'POST',
      API_PATHS.DASHBOARD_MCP,
      {
        jsonrpc: '2.0',
        id: 22,
        method: 'tools/call',
        params: { name: 'domains_create', arguments: { name: 'x.example.com' }, _meta: { 'opensend/check': true } },
      },
      created.body.token,
    )
    expect(mayNot.body.result.structuredContent.error.code).toBe('forbidden')
    const sent = await call(
      CLOSED,
      'POST',
      API_PATHS.DASHBOARD_MCP,
      {
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: {
          name: 'emails_send',
          arguments: {
            from: 'Acme <hello@mail.example.com>',
            to: 'ada@example.com',
            subject: 'From an agent',
            text: 'Hello',
          },
        },
      },
      created.body.token,
    )
    expect(sent.body.result.isError).toBe(false)
    expect(sent.body.result.structuredContent.status).toBe('queued')
    const logs = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_LOGS}?q=mcp`)
    expect(logs.body.total).toBe(4)
  })

  test('hides the verb filter of the logs from the tool, and still takes it', async () => {
    const { call } = appWith()
    const ask = (name: string, args: unknown) =>
      call(DEMO, 'POST', API_PATHS.DASHBOARD_MCP, {
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: { name, arguments: args },
      })
    const verbs = async (args: unknown): Promise<string[]> => {
      const answer = (await ask('logs_list', args)).body.result
      expect(answer.isError).toBe(false)
      return [...new Set<string>(answer.structuredContent.data.map((row: any) => row.method))]
    }
    expect(await verbs({ method: 'POST' })).toEqual(['POST'])
    expect(await verbs({ q: 'POST' })).toEqual(['POST'])
  })

  test('tells MCP clients what each tool changes, sends or reaches, in the newest protocol', async () => {
    const changes: Record<string, number[]> = {
      emails_send: [0, 1],
      emails_batch: [0, 1],
      emails_update: [1, 0],
      emails_cancel: [1, 0],
      broadcasts_create: [0, 0],
      broadcasts_update: [1, 0],
      broadcasts_edit: [0, 0],
      broadcasts_send: [0, 1],
      broadcasts_test: [0, 1],
      broadcasts_duplicate: [0, 0],
      broadcasts_remove: [1, 0],
      audiences_create: [0, 0],
      audiences_update: [1, 0],
      audiences_remove: [1, 0],
      audiences_join: [0, 0],
      audiences_leave: [1, 0],
      templates_create: [0, 0],
      templates_update: [1, 0],
      templates_edit: [0, 0],
      templates_publish: [1, 0],
      templates_test: [0, 1],
      templates_duplicate: [0, 0],
      templates_restore: [1, 0],
      templates_remove: [1, 0],
      automations_create: [0, 0],
      automations_update: [1, 0],
      automations_publish: [1, 0],
      automations_pause: [1, 0],
      automations_resume: [1, 0],
      automations_test: [0, 1],
      automations_restore: [1, 0],
      automations_backfill: [0, 1],
      automations_enroll: [0, 1],
      automations_duplicate: [0, 0],
      automations_remove: [1, 0],
      runs_cancel: [1, 0],
      runs_retry: [0, 1],
      events_send: [0, 1],
      events_create: [0, 0],
      events_update: [1, 0],
      events_remove: [1, 0],
      domains_create: [0, 0],
      domains_verify: [1, 1],
      domains_update: [1, 0],
      domains_remove: [1, 0],
      domains_connect: [0, 1],
      domains_disconnect: [1, 1],
      domains_publish: [0, 1],
      api_keys_create: [0, 0],
      api_keys_enroll: [0, 0],
      api_keys_remove: [1, 0],
      webhooks_create: [0, 0],
      webhooks_update: [1, 0],
      webhooks_remove: [1, 0],
      webhooks_test: [0, 1],
      webhooks_redeliver: [0, 1],
      imports_create: [0, 1],
      imports_cancel: [1, 1],
      images_add: [0, 1],
      images_upload: [0, 0],
      images_remove: [1, 0],
      billing_checkout: [0, 1],
      billing_portal: [0, 1],
      contacts_create: [0, 0],
      contacts_update: [1, 0],
      contacts_remove: [1, 0],
      contact_properties_create: [0, 0],
      contact_properties_update: [1, 0],
      contact_properties_remove: [1, 0],
      topics_create: [0, 0],
      topics_update: [1, 0],
      topics_remove: [1, 0],
      suppressions_create: [0, 0],
      suppressions_remove: [1, 0],
      inbound_update: [1, 0],
      inbound_remove: [1, 0],
      inboxes_create: [0, 0],
      inboxes_update: [1, 0],
      inboxes_remove: [1, 0],
      labels_create: [0, 0],
      labels_update: [1, 0],
      labels_remove: [1, 0],
      threads_reply: [0, 1],
      threads_forward: [0, 1],
      threads_update: [1, 0],
      threads_remove: [1, 0],
      notes_create: [0, 0],
      notes_remove: [1, 0],
      drafts_create: [0, 0],
      drafts_update: [1, 0],
      drafts_remove: [1, 0],
      drafts_send: [0, 1],
      workspace_update: [1, 0],
      members_invite: [0, 1],
      members_update: [1, 0],
      members_remove: [1, 0],
    }
    const reads: Record<string, number[]> = { imports_inspect: [1, 1] }
    const methods = dashboardToolMethods()
    const tools = methods.map((method) => dashboardToolOf(method, 'https://app.opensend.test'))
    for (const [index, tool] of tools.entries()) {
      const hints = tool.annotations
      const shown = [hints.idempotentHint, hints.openWorldHint].map(Number)
      const wanted = hints.readOnlyHint ? (reads[tool.name] ?? [1, 0]) : changes[tool.name]
      expect({ tool: tool.name, hints: shown }).toEqual({ tool: tool.name, hints: wanted! })
      expect(hints.destructiveHint).toBe(!hints.readOnlyHint)
      expect(hints.title).toBe(tool.title)
      expect(tool.title.length).toBeGreaterThan(0)
      expect(tool.name.length).toBeLessThanOrEqual(64)
      const method = methods[index]!
      const resource = method.namespace.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
      expect(tool._meta).toEqual({
        'opensend/method': method.name,
        'opensend/effect': method.effect,
        'opensend/http': `${method.http.method} ${openApiPath(method.http.path)}`,
        'opensend/docs': `https://app.opensend.test/docs/mcp/${resource}/${method.call}`,
      })
      const docs = `https://app.opensend.test/docs/mcp/${resource}/${method.call}`
      const told = method.asTool?.description ?? method.description
      const fields = Object.keys(tool.inputSchema.properties ?? {})
      expect(tool.description).toBe(
        fields.includes('url') ? `${told} This is part of the OpenSend API, documented at ${docs}.` : told,
      )
      expect(fields).not.toContain('method')
      expect(tool.inputSchema.$schema).toBeUndefined()
    }
    expect(tools.find((tool) => tool.name === 'contact_properties_create')!._meta).toMatchObject({
      'opensend/http': 'POST /v1/contact-properties',
      'opensend/docs': 'https://app.opensend.test/docs/mcp/contact-properties/create',
    })
    expect(tools.filter((tool) => !tool.annotations.readOnlyHint)).toHaveLength(Object.keys(changes).length)

    const { call, app } = appWith(undefined, { appUrl: 'https://app.opensend.test', siteUrl: 'https://opensend.test' })
    const document = (await call(DEMO, 'GET', API_PATHS.DASHBOARD_OPENAPI)).body
    const patterns: string[] = []
    const collect = (value: unknown): void => {
      if (Array.isArray(value)) value.forEach(collect)
      else if (value && typeof value === 'object') {
        for (const [field, inner] of Object.entries(value)) {
          if (field === 'pattern' && typeof inner === 'string') patterns.push(inner)
          else collect(inner)
        }
      }
    }
    collect(tools.map((tool) => tool.inputSchema))
    collect(document)
    expect(patterns.length).toBeGreaterThan(0)
    for (const pattern of patterns) expect(() => new RegExp(pattern, 'u')).not.toThrow()

    const names = tools.map((tool) => tool.name).sort()
    const cards = (await call(DEMO, 'GET', API_PATHS.DASHBOARD_METHODS)).body.data
    expect(cards.flatMap((card: any) => (card.tool === null ? [] : [card.tool])).sort()).toEqual(names)
    expect(cards.find((card: any) => card.name === 'workspace.close').tool).toBeNull()
    const operations = Object.values(document.paths).flatMap((verbs: any) => Object.values(verbs))
    expect(operations.flatMap((operation: any) => (operation['x-tool'] ? [operation['x-tool']] : [])).sort()).toEqual(names)

    const key = await call(DEMO, 'POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Agent', access: 'full' })
    const bearer = { authorization: `Bearer ${key.body.token}` }
    const sent = (body: unknown, headers: Record<string, string> = {}) =>
      app.fetch(
        new Request(`${ORIGIN}${API_PATHS.DASHBOARD_MCP}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', ...bearer, ...headers },
          body: JSON.stringify(body),
        }),
        CLOSED,
      )
    const hello = (await (await sent({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-11-25' } })).json()) as any
    expect(hello.result.protocolVersion).toBe('2025-11-25')
    expect(hello.result.serverInfo.websiteUrl).toBe('https://opensend.test')
    expect(hello.result.serverInfo.icons[0]).toEqual({ src: 'https://opensend.test/favicon.svg', mimeType: 'image/svg+xml', sizes: ['any'] })
    const listed = (await (await sent({ jsonrpc: '2.0', id: 4, method: 'tools/list' })).json()) as any
    expect(listed.result.tools.find((tool: any) => tool.name === 'api_keys_create')._meta).toEqual({
      'opensend/method': 'apiKeys.create',
      'opensend/effect': 'write',
      'opensend/http': 'POST /v1/api-keys',
      'opensend/docs': 'https://opensend.test/docs/mcp/api-keys/create',
    })
    const unknown = await sent({ jsonrpc: '2.0', id: 2, method: 'ping' }, { 'mcp-protocol-version': '1900-01-01' })
    expect(unknown.status).toBe(400)
    expect(((await unknown.json()) as any).error.message).toContain('2025-11-25')
    const known = await sent({ jsonrpc: '2.0', id: 3, method: 'ping' }, { 'mcp-protocol-version': '2025-06-18' })
    expect(known.status).toBe(200)
    expect((await sent({ jsonrpc: '2.0', method: 'notifications/initialized' })).status).toBe(202)
    const stream = await app.fetch(new Request(`${ORIGIN}${API_PATHS.DASHBOARD_MCP}`, { headers: bearer }), CLOSED)
    expect(stream.status).toBe(405)
    const logged = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_LOGS}?keyId=${key.body.id}`)
    expect(logged.body.data.map((log: any) => log.status).sort()).toEqual([200, 200, 200, 400])
  })

  test('takes a batch of MCP messages only from older clients, at most twenty, and logs every tool call in it', async () => {
    const { call, app } = appWith()
    const key = await call(DEMO, 'POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Batch', access: 'full' })
    const sent = (body: unknown, headers: Record<string, string> = {}) =>
      app.fetch(
        new Request(`${ORIGIN}${API_PATHS.DASHBOARD_MCP}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', authorization: `Bearer ${key.body.token}`, ...headers },
          body: JSON.stringify(body),
        }),
        CLOSED,
      )
    const ping = (id: number) => ({ jsonrpc: '2.0', id, method: 'ping' })
    const newer = await sent([ping(1), ping(2)], { 'mcp-protocol-version': '2025-06-18' })
    expect(newer.status).toBe(400)
    expect(((await newer.json()) as any).error.message).toContain('2025-06-18')
    const long = await sent(Array.from({ length: 21 }, (_, index) => ping(index)))
    expect(long.status).toBe(400)
    const two = await sent(
      [
        { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'domains_list', arguments: {} } },
        { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'audiences_list', arguments: {} } },
      ],
      { 'mcp-protocol-version': '2025-03-26' },
    )
    expect(two.status).toBe(200)
    expect(((await two.json()) as any[]).map((answer) => answer.id)).toEqual([1, 2])
    const logged = await call(DEMO, 'GET', `${API_PATHS.DASHBOARD_LOGS}?keyId=${key.body.id}`)
    expect(logged.body.data.flatMap((log: any) => (log.tool ? [log.tool] : [])).sort()).toEqual([
      'audiences_list',
      'domains_list',
    ])
  })

  test('says where to report a security problem on our cloud, and stays quiet on a server of its own', async () => {
    const cloud = appWith(undefined, { apiUrl: 'https://api.opensend.test' })
    const answer = await cloud.app.fetch(new Request(`${ORIGIN}${API_PATHS.SECURITY_TXT}`), DEMO)
    expect(answer.status).toBe(200)
    expect(answer.headers.get('content-type')).toContain('text/plain')
    const text = await answer.text()
    expect(text).toContain('Contact: mailto:support@opensend.sh')
    expect(text).toContain('Canonical: https://api.opensend.test/.well-known/security.txt')
    const expires = Date.parse(/Expires: (\S+)/.exec(text)![1]!)
    expect(expires).toBeGreaterThan(Date.now())
    const own = appWith(undefined, { selfHosted: true })
    expect((await own.app.fetch(new Request(`${ORIGIN}${API_PATHS.SECURITY_TXT}`), DEMO)).status).toBe(404)
  })

  test('keeps crawlers out of what needs a key, and out of nothing a mail program opens', async () => {
    const { app } = appWith(undefined, { apiUrl: 'https://api.opensend.test' })
    const answer = await app.fetch(new Request(`${ORIGIN}${API_PATHS.ROBOTS}`), DEMO)
    expect(answer.status).toBe(200)
    expect(answer.headers.get('content-type')).toContain('text/plain')
    const [first, ...rules] = (await answer.text()).trim().split('\n')
    expect(first).toBe('User-agent: *')
    expect(rules.every((rule) => rule.startsWith(`Disallow: ${API_PATHS.DASHBOARD}/`))).toBe(true)
    const closed = rules.map((rule) => rule.slice('Disallow: '.length))
    const isClosed = (path: string): boolean => closed.some((start) => path.startsWith(start))
    expect(
      dashboardMethods().flatMap(({ http }) => (isClosed(http.path) ? [] : [http.path])),
    ).toEqual([])
    expect(isClosed(API_PATHS.DASHBOARD_RESEND_EMAILS)).toBe(true)
    expect(
      [
        API_PATHS.DASHBOARD_FILE,
        API_PATHS.DASHBOARD_DOWNLOAD,
        API_PATHS.DASHBOARD_INLINE,
        API_PATHS.DASHBOARD_TRACKED_OPEN,
        API_PATHS.DASHBOARD_TRACKED_LINK,
        API_PATHS.DASHBOARD_UNSUBSCRIBE,
        API_PATHS.DASHBOARD_OPENAPI,
        API_PATHS.DASHBOARD_MCP,
        API_PATHS.OAUTH_SERVER_METADATA,
        API_PATHS.SECURITY_TXT,
      ].filter(isClosed),
    ).toEqual([])
  })

  test('every method has a REST route under the group root and a unique name', () => {
    const methods = dashboardMethods()
    expect(new Set(methods.map((method) => method.name)).size).toBe(methods.length)
    expect(new Set(methods.map((method) => `${method.http.method} ${method.http.path}`)).size).toBe(
      methods.length,
    )
    expect(methods.every((method) => method.http.path.startsWith(API_PATHS.DASHBOARD))).toBe(true)
  })
})

test('security.txt is moved a year ahead before it comes within the renewal days of its expiry', () => {
  const daysLeft = Math.floor((Date.parse(SECURITY_TXT_EXPIRES) - Date.now()) / DASHBOARD_DAY_MS)
  expect(daysLeft).toBeGreaterThanOrEqual(SECURITY_TXT_RENEW_DAYS)
})
