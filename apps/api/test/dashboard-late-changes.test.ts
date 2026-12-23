import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { FAKE_RESEND_FULL_KEY } from '#api/constants/fake-resend'
import { fillPath } from '#api/constants/paths'
import { advanceAutomations } from '#api/lib/dashboard/automation-engine'
import { unsubscribeTokenOf } from '#api/lib/dashboard/broadcast-send'
import { advanceImports } from '#api/lib/dashboard/import-run'
import { dashboardPlatform } from '#api/lib/dashboard/platform'
import { dashboardPorts, platformPortsOf, vaultOf } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { fakePlatform } from '#api/testing/fake-platform'
import { fakeResend } from '#api/testing/fake-resend'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardEnv,
  DashboardPorts,
  DashboardSeed,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'

const WS = 'ws_demo'
const SENDER = 'Acme <hello@mail.example.com>'
const OWNER = 'nm_live_owner'
const SECRET = 'a secret that is long enough to seal with'
const NOW = Date.UTC(2026, 10, 27, 10, 0, 0)
const HOUR = 3_600_000
const DAY = 24 * HOUR
const ENV: DashboardEnv = {
  DASHBOARD_DEMO: 'on',
  COOKIE_DOMAIN: 'localhost',
  NEXTMAIL_API_KEY: OWNER,
  NEXTMAIL_API_URL: 'https://platform.test',
  API_URL: 'https://api.opensend.test',
  AUTH_SECRET: SECRET,
}

const bareSeed = (): DashboardSeed => {
  const { workspace, rows } = demoSeed(NOW)
  const { members, domains, audiences } = rows
  return { workspace, rows: { members, domains, audiences } }
}

const STORES: Record<string, (seed: () => DashboardSeed) => DashboardStore> = {
  memory: (seed) => memoryDashboardStore(seed()),
  d1: (seed) => d1DashboardStore(sqliteD1(), seed),
}

const callerOf = (store: DashboardStore, ports: DashboardPorts, platform: any) => {
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => null,
    platform: () => platform,
  })
  return async (method: string, path: string, body?: unknown) => {
    const answer = await app.fetch(
      new Request(`http://localhost${path}`, {
        method,
        headers: body === undefined ? {} : { 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      ENV,
    )
    const text = await answer.text()
    return { status: answer.status, body: (text.startsWith('{') ? JSON.parse(text) : text) as any }
  }
}

const personIn = async (store: DashboardStore, email: string) =>
  (await store.findMany('contacts', 'email', email)).find((row) => row.workspaceId === WS)!

const automated = (kind: string) => {
  const store = STORES[kind]!(bareSeed)
  const api = fakePlatform(OWNER, Date.now)
  const clock = { now: NOW }
  const during: { act: (() => Promise<unknown>) | null } = { act: null }
  const base: DashboardPorts = { ...dashboardPorts(), now: () => clock.now }
  const platform = dashboardPlatform(ENV, store, base, { fetcher: api.fetcher, maxRetries: 0 })
  const ready = { ...base, ...platformPortsOf(platform, ENV) }
  const ports: DashboardPorts = {
    ...ready,
    apiUrl: ENV.API_URL ?? '',
    sign: (value) => signedWith(SECRET, value),
    deliver: async (...given) => {
      const { act } = during
      during.act = null
      await act?.()
      return ready.deliver!(...given)
    },
  }
  const call = callerOf(store, ports, platform)
  const built = async (body: Record<string, unknown>): Promise<string> => {
    const made = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, body)
    const path = fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id: made.body.id })
    expect((await call('POST', path)).body.status).toBe('active')
    return made.body.id
  }
  const event = (name: string, email: string) =>
    call('POST', API_PATHS.DASHBOARD_EVENT_SEND, { name, email })
  const later = (ms: number) => {
    clock.now += ms
    return advanceAutomations(store, ports)
  }
  const mails = () => api.state.emails.map((mail: any) => mail.body)
  const leaves = async (email: string) => {
    const { id } = await personIn(store, email)
    const token = (await unsubscribeTokenOf(ports, WS, id)) ?? ''
    clock.now += 1
    return call('POST', fillPath(API_PATHS.DASHBOARD_UNSUBSCRIBE, { token }))
  }
  const runOf = async (automationId: string) =>
    (await call('GET', fillPath(API_PATHS.DASHBOARD_RUNS, { automationId }))).body.data[0]
  return { store, during, call, built, event, later, mails, leaves, runOf }
}

const mailStep = (id: string, subject: string, next: string | null) => ({
  id,
  kind: 'send_email',
  from: SENDER,
  subject,
  html: `<p>${subject}</p><a href="{{unsubscribe_url}}">Leave</a>`,
  next,
})

describe.each(Object.keys(STORES))('what changes while a step is at work, on the %s store', (kind) => {
  test.each([
    { kind: 'update_contact', firstName: 'Ada' },
    { kind: 'add_to_audience', audienceId: 'aud_01' },
  ])('an unsubscribe during a mail survives the step after it: $kind', async (middle) => {
    const { store, during, call, built, event, later, mails, leaves } = automated(kind)
    await built({
      name: 'Welcome',
      trigger: { kind: 'event', event: 'user.signed_up' },
      steps: [
        mailStep('hello', 'Hello', 'mark'),
        { ...middle, id: 'mark', next: 'wait' },
        { id: 'wait', kind: 'delay', amount: 1, unit: 'hours', next: 'second' },
        mailStep('second', 'Second', null),
      ],
    })
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'ada@example.net' })
    during.act = () => leaves('ada@example.net')
    await event('user.signed_up', 'ada@example.net')
    await later(0)
    expect(await personIn(store, 'ada@example.net')).toMatchObject({
      status: 'unsubscribed',
      unsubscribedAt: NOW + 1,
      ...(middle.firstName ? { firstName: 'Ada' } : { audienceIds: ['aud_01'] }),
    })
    await later(2 * HOUR)
    expect(mails().map((mail: any) => mail.subject)).toEqual(['Hello'])
  })

  test('two mails in a row: the second waits for nothing and still sees the unsubscribe', async () => {
    const { during, call, built, event, later, mails, leaves } = automated(kind)
    await built({
      name: 'Pair',
      trigger: { kind: 'event', event: 'user.signed_up' },
      steps: [mailStep('one', 'One', 'two'), mailStep('two', 'Two', null)],
    })
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'ada@example.net' })
    during.act = () => leaves('ada@example.net')
    await event('user.signed_up', 'ada@example.net')
    await later(HOUR)
    expect(mails().map((mail: any) => mail.subject)).toEqual(['One'])
  })

  test('a contact deleted during a mail gets no other one', async () => {
    const { store, during, call, built, event, later, mails, runOf } = automated(kind)
    const id = await built({
      name: 'Pair',
      trigger: { kind: 'event', event: 'user.signed_up' },
      steps: [mailStep('one', 'One', 'two'), mailStep('two', 'Two', null)],
    })
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'ada@example.net' })
    const person = await personIn(store, 'ada@example.net')
    during.act = () => call('DELETE', fillPath(API_PATHS.DASHBOARD_CONTACT, { id: person.id }))
    await event('user.signed_up', 'ada@example.net')
    await later(HOUR)
    expect(mails().map((mail: any) => mail.subject)).toEqual(['One'])
    expect(await runOf(id)).toMatchObject({ reason: 'contact_deleted' })
  })

  test.each(['canceled', 'exited'])('a run that is %s during a mail stays so', async (ending) => {
    const { during, call, built, event, later, mails, runOf } = automated(kind)
    const id = await built({
      name: 'Trial',
      trigger: { kind: 'event', event: 'trial.started' },
      settings: { exitOn: ['order.paid'] },
      steps: [
        mailStep('one', 'One', 'wait'),
        { id: 'wait', kind: 'delay', amount: 1, unit: 'days', next: 'two' },
        mailStep('two', 'Two', null),
      ],
    })
    during.act = async () => {
      if (ending === 'exited') return event('order.paid', 'ada@example.net')
      const run = await runOf(id)
      return call('POST', fillPath(API_PATHS.DASHBOARD_RUN_CANCEL, { automationId: id, id: run.id }))
    }
    await event('trial.started', 'ada@example.net')
    await later(0)
    expect((await runOf(id)).status).toBe(ending)
    await later(2 * DAY)
    expect((await runOf(id)).status).toBe(ending)
    expect(mails().map((mail: any) => mail.subject)).toEqual(['One'])
    const shown = await call('GET', fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id }))
    expect(shown.body.stats).toMatchObject({ active: 0, completed: 0 })
  })

  test.each([
    ['unsubscribed', []],
    ['subscribed', ['Offer']],
  ])('someone who became a contact during a run and is %s is treated as one', async (status, sent) => {
    const { store, call, built, event, later, mails } = automated(kind)
    await built({
      name: 'Trial',
      trigger: { kind: 'event', event: 'trial.started' },
      steps: [
        { id: 'wait', kind: 'delay', amount: 1, unit: 'days', next: 'offer' },
        mailStep('offer', 'Offer', null),
      ],
    })
    await event('trial.started', 'nora@example.net')
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'nora@example.net' })
    const { id } = await personIn(store, 'nora@example.net')
    await call('PATCH', fillPath(API_PATHS.DASHBOARD_CONTACT, { id }), { status })
    await later(DAY + HOUR)
    expect(mails().map((mail: any) => mail.subject)).toEqual(sent)
    for (const mail of mails()) {
      expect(mail.html).toContain(`href="${ENV.API_URL}`)
      expect(mail.headers['List-Unsubscribe']).toContain(ENV.API_URL)
    }
  })
})

const imported = (kind: string) => {
  const store = STORES[kind]!(() => demoSeed(Date.now()))
  const source = fakeResend()
  const during: { path: string; act: (() => Promise<unknown>) | null } = { path: '', act: null }
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    lookup: async () => [],
    sleep: async () => undefined,
    vault: vaultOf(SECRET),
    apiUrl: ENV.API_URL ?? '',
    sign: (value) => signedWith(SECRET, value),
    read: async (...given) => {
      const answer = await source.read(...given)
      if (during.act && new URL(given[0]).pathname.endsWith(during.path)) {
        const { act } = during
        during.act = null
        await act()
      }
      return answer
    },
  }
  const call = callerOf(store, ports, null)
  const importAll = async () => {
    const made = await call('POST', API_PATHS.DASHBOARD_IMPORTS, { apiKey: FAKE_RESEND_FULL_KEY })
    for (let tick = 0; tick < 60; tick += 1) {
      await advanceImports(store, ports)
      const job = await store.get('imports', WS, made.body.id)
      if (job?.finishedAt) return job.status
    }
    return 'running'
  }
  const leaves = async (email: string) => {
    const { id } = await personIn(store, email)
    const token = (await unsubscribeTokenOf(ports, WS, id)) ?? ''
    return call('POST', fillPath(API_PATHS.DASHBOARD_UNSUBSCRIBE, { token }))
  }
  return { store, source, during, call, importAll, leaves }
}

describe.each(Object.keys(STORES))('what changes while an import reads, on the %s store', (kind) => {
  test.each([
    ['ada@example.com', 'e169aa45-1ecf-4183-9955-b1499d5701d3', ''],
    ['grace@example.com', '520784e2-887d-4c25-b53c-4ad46ad38100', '/topics'],
  ])('%s unsubscribes while Resend is asked and stays unsubscribed', async (email, id, part) => {
    const { store, during, importAll, leaves } = imported(kind)
    during.path = `/contacts/${id}${part}`
    during.act = () => leaves(email)
    expect(await importAll()).toBe('completed')
    expect(during.act).toBeNull()
    expect((await personIn(store, email)).status).toBe('unsubscribed')
  })

  test('a topic somebody left here stays left when the account is imported again', async () => {
    const { store, source, call, importAll } = imported(kind)
    const { topics, contacts } = source.state.account
    topics[0]!.default_subscription = 'opt_out'
    const reader = contacts.find((contact) => contact.email === 'grace@example.com')!
    reader.topics = { [topics[0]!.id!]: 'opt_in' }
    await importAll()
    const held = await personIn(store, 'grace@example.com')
    const [topic] = Object.keys(held.topics ?? {})
    expect(held.topics).toEqual({ [topic!]: 'opt_in' })
    await call('PATCH', fillPath(API_PATHS.DASHBOARD_CONTACT, { id: held.id }), {
      topics: { [topic!]: 'opt_out' },
    })
    expect(await importAll()).toBe('completed')
    expect((await personIn(store, 'grace@example.com')).topics).toEqual({ [topic!]: 'opt_out' })
  })
})

const crossing = (store: DashboardStore, act: () => Promise<unknown>): DashboardStore => {
  let done = false
  const get = async (collection: DashboardCollection, workspaceId: string, id: string) => {
    const row = await store.get(collection, workspaceId, id)
    if (!done && collection === 'contacts') {
      done = true
      await act()
    }
    return row
  }
  return { ...store, get: get as DashboardStore['get'] }
}

describe.each(Object.keys(STORES))('two changes of one contact at once, on the %s store', (kind) => {
  test.each([
    ['a new name', 'PATCH', API_PATHS.DASHBOARD_CONTACT, { firstName: 'Augusta' }],
    ['a new property', 'PATCH', API_PATHS.DASHBOARD_CONTACT, { properties: { plan: 'pro' } }],
  ])('%s and an unsubscribe are both kept', async (_what, method, path, body) => {
    const store = STORES[kind]!(bareSeed)
    const ports = { ...dashboardPorts(), sign: (value: string) => signedWith(SECRET, value) }
    const call = callerOf(store, ports, null)
    const made = await call('POST', API_PATHS.DASHBOARD_CONTACTS, {
      email: 'ada@example.net',
      audienceIds: ['aud_01'],
    })
    const audience = () => store.get('audiences', WS, 'aud_01')
    const before = await audience()
    const at = fillPath(path, { id: made.body.id })
    const racing = crossing(store, () => call('PATCH', at, { status: 'unsubscribed' }))
    const answer = await callerOf(racing, ports, null)(method, at, body)
    expect(answer.status).toBe(200)
    expect(answer.body).toMatchObject({ status: 'unsubscribed', ...body })
    expect(await personIn(store, 'ada@example.net')).toMatchObject({ status: 'unsubscribed', ...body })
    const after = await audience()
    expect(after!.unsubscribed! - before!.unsubscribed!).toBe(1)
    expect(after!.subscribed! - before!.subscribed!).toBe(-1)
  })
})
