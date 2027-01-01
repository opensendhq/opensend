import { beforeEach, describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import {
  FAKE_RESEND_FULL_KEY,
  FAKE_RESEND_HOOK_SECRET,
  FAKE_RESEND_SENDING_KEY,
} from '#api/constants/fake-resend'
import { fillPath } from '#api/constants/paths'
import { refused } from '#api/lib/dashboard/errors'
import { advanceImports } from '#api/lib/dashboard/import-run'
import { dashboardPorts, vaultOf } from '#api/lib/dashboard/ports'
import { webhookSecretOf } from '#api/lib/dashboard/webhook-delivery'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import type { DashboardEnv, DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'
import { fakeResend } from '#api/testing/fake-resend'
import { sqliteD1 } from '#api/testing/sqlite-d1'

const ORIGIN = 'http://localhost'
const DEMO: DashboardEnv = { DASHBOARD_DEMO: 'on', COOKIE_DOMAIN: 'localhost' }
const WS = 'ws_demo'
const SECRET = 'an-auth-secret-that-is-long-enough-to-seal'

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(Date.now())),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(Date.now())),
}

let makeStore = STORES.memory!

const worldWith = (override: Partial<DashboardPorts> = {}) => {
  const store = makeStore()
  const source = fakeResend()
  const slept: number[] = []
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    lookup: async () => [],
    read: source.read,
    sleep: async (ms) => {
      slept.push(ms)
    },
    vault: vaultOf(SECRET),
    ...override,
  }
  const app = dashboardGroupApp({ store: () => store, ports: () => ports, auth: () => null, platform: () => null })
  const call = async (method: string, path: string, body?: unknown) => {
    const answer = await app.fetch(
      new Request(`${ORIGIN}${path}`, {
        method,
        headers: body === undefined ? {} : { 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      DEMO,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  const finish = async (id: string, ticks = 60) => {
    for (let tick = 0; tick < ticks; tick += 1) {
      await advanceImports(store, ports)
      const row = await store.get('imports', WS, id)
      if (row && row.status !== 'queued' && row.status !== 'running') break
    }
    return (await call('GET', fillPath(API_PATHS.DASHBOARD_IMPORT, { id }))).body
  }
  const all = async (collection: DashboardCollection) =>
    (await store.list(collection, { workspaceId: WS, limit: 10_000, offset: 0, oldestFirst: true })).rows as any[]
  return { store, source, ports, slept, call, finish, all }
}

const reportOf = (body: any, resource: string) =>
  body.report.find((entry: any) => entry.resource === resource)

describe.each(Object.keys(STORES))('an import from Resend on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('counts what a key can read, and says what an import brings over', async () => {
    const { call, source, store } = worldWith()
    const seen = await call('POST', API_PATHS.DASHBOARD_IMPORT_INSPECT, { apiKey: FAKE_RESEND_FULL_KEY })
    expect(seen.status).toBe(200)
    expect(seen.body.object).toBe('import_inventory')
    const byResource = Object.fromEntries(seen.body.resources.map((entry: any) => [entry.resource, entry]))
    expect(byResource.domains).toMatchObject({ count: 3, more: false, importable: true })
    expect(byResource.domains.note).toContain('DNS records')
    expect(byResource.contacts).toMatchObject({ count: 5, importable: true })
    expect(byResource.contacts.note).toContain('comes over once')
    expect(byResource.api_keys.note).toContain('enroll')
    expect(byResource.suppressions.note).toContain('No sending provider is connected')
    expect(byResource.templates.count).toBe(2)
    expect(byResource.api_keys.count).toBe(2)
    expect(byResource.topics).toMatchObject({ count: 1, importable: true })
    expect(byResource.topics.note).toContain('one request for each contact')
    expect(byResource.contact_properties).toMatchObject({ count: 1, importable: true })
    expect(byResource.automations).toMatchObject({ count: 4, more: false, importable: true })
    expect(byResource.automations.note).toContain('drafts')
    expect(byResource.events).toMatchObject({ count: 5, more: false, importable: true })
    expect(byResource.events.note).toContain('stay at Resend')
    expect(byResource.inboxes).toMatchObject({ count: 2, more: false, importable: true })
    expect(byResource.inboxes.note).toContain('mail stay at Resend')
    expect(seen.body.resources.every((entry: any) => entry.importable)).toBe(true)
    expect(source.calls.every((entry) => entry.token === FAKE_RESEND_FULL_KEY)).toBe(true)
    expect((await store.list('imports', { workspaceId: WS, limit: 10, offset: 0 })).total).toBe(0)
    const sending = await call('POST', API_PATHS.DASHBOARD_IMPORT_INSPECT, { apiKey: FAKE_RESEND_SENDING_KEY })
    expect(sending.status).toBe(422)
    expect(sending.body.error.code).toBe('import_key_restricted')
    const unknown = await call('POST', API_PATHS.DASHBOARD_IMPORT_INSPECT, {
      apiKey: 're_0000000000000000000000000000',
    })
    expect(unknown.body.error.code).toBe('key_unknown')
    const wrong = await call('POST', API_PATHS.DASHBOARD_IMPORT_INSPECT, { apiKey: 'nope' })
    expect(wrong.status).toBe(422)
    expect(wrong.body.error.message).toContain('apiKey')
  })

  test('brings an account over, and says what came and what did not', async () => {
    const { call, finish, all, store, ports } = worldWith()
    const peopleBefore = (await store.get('workspaces', WS, WS))!.usage.contacts ?? 0
    const started = await call('POST', API_PATHS.DASHBOARD_IMPORTS, { apiKey: FAKE_RESEND_FULL_KEY })
    expect(started.status).toBe(200)
    expect(started.body).toMatchObject({ object: 'import', source: 'resend', status: 'queued', step: null })
    expect(started.body.resources).toEqual([
      'domains',
      'inboxes',
      'suppressions',
      'audiences',
      'contacts',
      'contact_properties',
      'topics',
      'templates',
      'broadcasts',
      'webhooks',
      'events',
      'automations',
      'api_keys',
    ])
    expect(JSON.stringify(started.body)).not.toContain(FAKE_RESEND_FULL_KEY)
    const sealed = await store.get('imports', WS, started.body.id)
    expect(sealed?.credential).toBeTruthy()
    expect(JSON.stringify(sealed)).not.toContain(FAKE_RESEND_FULL_KEY)

    const done = await finish(started.body.id)
    expect(done.status).toBe('completed')
    expect(done.error).toBeNull()
    expect(done.finishedAt).not.toBeNull()
    expect((await store.get('imports', WS, started.body.id))?.credential).toBeNull()

    expect(reportOf(done, 'domains')).toMatchObject({ found: 3, created: 2, reused: 1, skipped: 0 })
    const domains = await all('domains')
    const acme = domains.find((row) => row.name === 'acme.dev')
    expect(acme).toMatchObject({ region: 'eu-west-1', status: 'pending', openTracking: true, clickTracking: true })
    expect(domains.find((row) => row.name === 'loja.example.com.br').region).toBe('us-east-1')
    expect(reportOf(done, 'domains').notes[0]).toMatchObject({ name: 'loja.example.com.br' })
    expect(reportOf(done, 'domains').notes[0].reason).toContain('sa-east-1')

    expect(reportOf(done, 'suppressions')).toMatchObject({ found: 0, created: 0 })
    expect(reportOf(done, 'suppressions').notes[0].reason).toContain('No sending provider')

    expect(reportOf(done, 'audiences')).toMatchObject({ found: 2, created: 1, reused: 1 })
    const audiences = await all('audiences')
    const customers = audiences.find((row) => row.name === 'Customers')
    const newsletter = audiences.find((row) => row.name === 'Newsletter')
    expect(audiences.find((row) => row.name === 'Resend contacts')).toBeUndefined()
    expect(audiences.filter((row) => row.name === 'Newsletter')).toHaveLength(1)

    expect(reportOf(done, 'contacts')).toMatchObject({ found: 5, created: 5, reused: 0, skipped: 0 })
    const contacts = await all('contacts')
    expect(contacts).toHaveLength(5)
    const told = (rows: any[]) => rows.map((row) => `${row.email}:${row.status}`).sort()
    const inAudience = (id: string) => told(contacts.filter((row) => row.audienceIds.includes(id)))
    expect(inAudience(customers.id)).toEqual(['ada@example.com:subscribed', 'grace@example.com:subscribed'])
    expect(inAudience(newsletter.id)).toEqual(['grace@example.com:subscribed', 'linus@example.com:unsubscribed'])
    expect(told(contacts.filter((row) => row.audienceIds.length === 0))).toEqual([
      'alan@example.com:unsubscribed',
      'margaret@example.com:subscribed',
    ])
    const grace = contacts.find((row) => row.email === 'grace@example.com')
    expect([...grace.audienceIds].sort()).toEqual([customers.id, newsletter.id].sort())
    expect(contacts.find((row) => row.email === 'ada@example.com')).toMatchObject({
      firstName: 'Ada',
      lastName: 'Lovelace',
      unsubscribedAt: null,
      properties: {},
      topics: {},
    })
    expect(customers).toMatchObject({ contacts: 2, subscribed: 2, unsubscribed: 0 })
    const memberships = await all('memberships')
    expect(memberships.map((row) => row.id).sort()).toEqual(
      [
        `${customers.id}.${contacts.find((row) => row.email === 'ada@example.com').id}`,
        `${customers.id}.${grace.id}`,
        `${newsletter.id}.${grace.id}`,
        `${newsletter.id}.${contacts.find((row) => row.email === 'linus@example.com').id}`,
      ].sort(),
    )
    expect(memberships.find((row) => row.email === 'linus@example.com')).toMatchObject({ status: 'unsubscribed' })
    expect((await store.get('workspaces', WS, WS))!.usage.contacts).toBe(peopleBefore + 5)

    expect(reportOf(done, 'contact_properties')).toMatchObject({ found: 1, created: 1, skipped: 0, notes: [] })
    expect(await store.get('contact_properties', WS, 'prop_plan')).toMatchObject({ key: 'plan', type: 'string', fallback: 'free' })
    expect(reportOf(done, 'topics')).toMatchObject({ found: 1, created: 1, skipped: 0 })
    const [topic] = await all('topics')
    expect(topic).toMatchObject({ name: 'Product news', description: 'What we shipped.', defaultSubscription: 'opt_in', visibility: 'public' })
    const after = await all('contacts')
    expect(after.find((row) => row.email === 'ada@example.com')).toMatchObject({ properties: { plan: 'pro' }, topics: {} })
    expect(after.find((row) => row.email === 'grace@example.com')).toMatchObject({ properties: {}, topics: { [topic.id]: 'opt_out' } })

    expect(reportOf(done, 'templates')).toMatchObject({ found: 2, created: 2, skipped: 0 })
    const templates = await all('templates')
    const shipped = templates.find((row) => row.alias === 'order-shipped')
    expect(shipped).toMatchObject({
      name: 'Order shipped',
      status: 'published',
      subject: 'Your order {{ORDER}} is on its way',
      html: '<p>Hi {{NAME}}, order {{ORDER}} left the warehouse.</p>',
      text: 'Hi {{NAME}}, order {{ORDER}} left the warehouse.',
      from: 'Acme <orders@mail.example.com>',
      replyTo: 'help@mail.example.com',
      defaults: { NAME: 'there' },
    })
    const reset = templates.find((row) => row.alias === 'password-reset-resend')
    expect(reset).toMatchObject({ status: 'draft', defaults: { MINUTES: '30' } })
    expect(reset.html).toContain('{{MINUTES}}')
    expect(reset.html).toContain('{{{user.link}}}')
    const templateNotes = reportOf(done, 'templates').notes.map((note: any) => note.reason).join(' ')
    expect(templateNotes).toContain('user.link')
    expect(templateNotes).toContain('password-reset-resend')

    expect(reportOf(done, 'broadcasts')).toMatchObject({ found: 2, created: 1, skipped: 1 })
    const draft = (await all('broadcasts')).find((row) => row.name === 'Winter update')
    expect(draft).toMatchObject({
      status: 'draft',
      audienceId: customers.id,
      topicId: topic.id,
      subject: 'News for {{first_name}}',
      scheduledAt: null,
    })
    expect(draft.html).toBe('<p>Hi {{first_name}}</p><p><a href="{{unsubscribe_url}}">Unsubscribe</a></p>')
    expect((await all('broadcasts')).some((row) => row.name === 'Autumn update')).toBe(false)

    expect(reportOf(done, 'webhooks')).toMatchObject({ found: 2, created: 2, skipped: 0 })
    const hook = (await all('webhooks')).find((row) => row.url === 'https://hooks.example.com/resend')
    expect(hook).toMatchObject({
      status: 'enabled',
      format: 'resend',
      events: ['email.sent', 'email.bounced', 'contact.created', 'inbox.email.received'],
    })
    const people = (await all('webhooks')).find((row) => row.url === 'https://hooks.example.com/contacts')
    expect(people).toMatchObject({ format: 'resend', events: ['contact.created', 'contact.deleted'] })
    expect(hook.secret).not.toBe(FAKE_RESEND_HOOK_SECRET)
    expect(await webhookSecretOf(ports, hook)).toBe(FAKE_RESEND_HOOK_SECRET)
    const hookNotes = reportOf(done, 'webhooks').notes.map((note: any) => note.reason).join(' ')
    expect(hookNotes).toContain('inbox.painted')
    expect(hookNotes).not.toContain('inbox.email.received')
    expect(hookNotes).not.toContain('contact.created')

    expect(reportOf(done, 'api_keys')).toMatchObject({ found: 2, created: 0, skipped: 2 })
    expect(reportOf(done, 'api_keys').notes.map((note: any) => note.name)).toEqual(['Production', 'Staging'])
  })

  test('brings inboxes over with their labels and agent, before their domain is verified', async () => {
    const { call, finish, all } = worldWith({ model: null })
    const started = await call('POST', API_PATHS.DASHBOARD_IMPORTS, {
      apiKey: FAKE_RESEND_FULL_KEY,
      resources: ['inboxes', 'domains'],
    })
    expect(started.body.resources).toEqual(['domains', 'inboxes'])
    const done = await finish(started.body.id)
    expect(done.status).toBe('completed')
    expect(reportOf(done, 'inboxes')).toMatchObject({ found: 2, created: 2, reused: 0, skipped: 0 })
    const notes = reportOf(done, 'inboxes').notes.map((note: any) => [note.name, note.reason])
    expect(notes).toEqual([
      ['Mail', expect.stringContaining('stay at Resend')],
      ['support@mail.example.com', expect.stringContaining('No model is connected')],
    ])
    const inboxes = await all('inboxes')
    expect(inboxes.find((row) => row.address === 'support@mail.example.com')).toMatchObject({
      domain: 'mail.example.com',
      name: 'Customer Support',
      fromName: 'Acme Support',
      labels: [
        { id: '7c9e6679-7425-40de-944b-e07fc1f90ae7', name: 'Billing', color: '#2563EB' },
        { id: '7c9e6679-7425-40de-944b-e07fc1f90ae8', name: 'Bug', color: '#DC2626' },
      ],
      agent: {
        instructions: 'Label every question about an invoice Billing and draft a short answer.',
        tone: 'concise_casual',
        actions: ['draft_reply', 'add_labels'],
      },
      lastReceivedAt: null,
    })
    expect(inboxes.find((row) => row.address === 'hello@acme.dev')).toMatchObject({
      name: 'hello@acme.dev',
      fromName: null,
      labels: [],
      agent: { instructions: null, tone: null, actions: [] },
    })
    expect((await all('domains')).find((row) => row.name === 'acme.dev').status).toBe('pending')
  })

  test('brings an inbox that is forwarded over with an address of its own to forward to', async () => {
    const { call, finish, all, source } = worldWith()
    const [support, hello] = source.state.account.inboxes
    support!.receiving_address = 'b3e2b2b6@inbound.resend.example'
    const started = await call('POST', API_PATHS.DASHBOARD_IMPORTS, {
      apiKey: FAKE_RESEND_FULL_KEY,
      resources: ['inboxes', 'domains'],
    })
    const done = await finish(started.body.id)
    expect(reportOf(done, 'inboxes')).toMatchObject({ found: 2, created: 2, skipped: 0 })
    const notes = reportOf(done, 'inboxes').notes.filter((note: any) => note.name === support!.email_address)
    expect(notes.map((note: any) => note.reason)).toContainEqual(expect.stringContaining('an address of its own'))
    const inboxes = await all('inboxes')
    const moved = inboxes.find((row) => row.address === 'support@mail.example.com')
    expect(moved.receivingAddress).toMatch(/^fwd-[0-9a-f]{32}@mail\.example\.com$/)
    expect(inboxes.find((row) => row.address === hello!.email_address!.toLowerCase()).receivingAddress).toBeNull()
  })

  test('says so when an inbox was forwarded and nothing receives here yet', async () => {
    const { call, finish, all, source, store } = worldWith()
    source.state.account.inboxes[0]!.receiving_address = 'b3e2b2b6@inbound.resend.example'
    for (const row of await all('domains')) {
      await store.put('domains', { ...row, records: row.records.filter((record: any) => record.type !== 'MX') })
    }
    const started = await call('POST', API_PATHS.DASHBOARD_IMPORTS, {
      apiKey: FAKE_RESEND_FULL_KEY,
      resources: ['inboxes', 'domains'],
    })
    const done = await finish(started.body.id)
    expect(reportOf(done, 'inboxes')).toMatchObject({ found: 2, created: 2, skipped: 0 })
    const reasons = reportOf(done, 'inboxes').notes.map((note: any) => note.reason)
    expect(reasons).toContainEqual(expect.stringContaining('no address to forward to yet'))
    expect((await all('inboxes')).map((row) => row.receivingAddress)).toEqual([null, null])
  })

  test('leaves an inbox whose domain is not here, and one that was here already as it is', async () => {
    const { call, finish, all, source } = worldWith()
    const mine = await call('POST', API_PATHS.DASHBOARD_INBOXES, {
      address: 'support@mail.example.com',
      name: 'Ours',
    })
    const started = await call('POST', API_PATHS.DASHBOARD_IMPORTS, {
      apiKey: FAKE_RESEND_FULL_KEY,
      resources: ['inboxes'],
    })
    const done = await finish(started.body.id)
    const report = reportOf(done, 'inboxes')
    expect(report).toMatchObject({ found: 2, skipped: 1 })
    expect(report.notes.find((note: any) => note.name === 'hello@acme.dev').reason).toContain(
      'acme.dev is not in this workspace',
    )
    expect(source.calls.filter((entry) => entry.path.includes('e2c7f2/'))).toEqual([])
    expect(mine.status).toBe(200)
    expect(report).toMatchObject({ created: 0, reused: 1 })
    expect(report.notes.find((note: any) => note.name === 'support@mail.example.com').reason).toContain(
      'here already',
    )
    expect(await all('inboxes')).toHaveLength(1)
    expect((await all('inboxes'))[0]).toMatchObject({ name: 'Ours', labels: [] })
  })

  test('sends from a template by the id it had at Resend', async () => {
    const { call, finish } = worldWith()
    const started = await call('POST', API_PATHS.DASHBOARD_IMPORTS, {
      apiKey: FAKE_RESEND_FULL_KEY,
      resources: ['templates'],
    })
    expect((await finish(started.body.id)).status).toBe('completed')
    const sent = await call('POST', API_PATHS.DASHBOARD_RESEND_EMAILS, {
      to: 'ada@example.com',
      template: { id: '34a080c9-b17d-4187-ad80-5af20266e535', variables: { ORDER: '1042' } },
    })
    expect(sent.status).toBe(200)
    const read = await call('GET', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: sent.body.id }))
    expect(read.body).toMatchObject({
      from: 'Acme <orders@mail.example.com>',
      subject: 'Your order 1042 is on its way',
      html: '<p>Hi there, order 1042 left the warehouse.</p>',
      replyTo: 'help@mail.example.com',
    })
  })

  test('brings automations over as drafts, step by step, and names what it leaves out', async () => {
    const { call, finish, all, source } = worldWith()
    const before = (await all('automations')).length
    const started = await call('POST', API_PATHS.DASHBOARD_IMPORTS, { apiKey: FAKE_RESEND_FULL_KEY })
    const done = await finish(started.body.id)
    expect(done.status).toBe('completed')
    const report = reportOf(done, 'automations')
    expect(report).toMatchObject({ found: 4, created: 3, reused: 0, skipped: 1 })
    expect(report.notes.every((note: any) => note.domainId === null)).toBe(true)
    expect(report.notes.map(({ name, reason }: any) => ({ name, reason }))).toEqual([
      {
        name: 'Drafts',
        reason:
          'Every automation arrives as a draft, whatever its status at Resend. Check each one and publish it yourself: nothing runs before.',
      },
      { name: 'Order follow-up', reason: 'Step sorry: the fallback of ORDER in its subject was dropped.' },
      {
        name: 'Data removal',
        reason:
          'Step farewell: its template f3b1c2d4-5e6f-4a7b-8c9d-00000000dead was not brought over, so the step names it as Resend did. Bring the templates over, or choose one, before you publish.',
      },
      {
        name: 'Win back',
        reason: 'Step offer: its template Password reset is a draft here. Publish the template before the automation.',
      },
      {
        name: 'Win back',
        reason:
          'Step offer: its topic was not brought over, so it would send to everyone. Choose a topic before you publish.',
      },
      {
        name: 'Win back',
        reason: 'Step rejoin: its segment was not brought over, so it has no audience. Choose one before you publish.',
      },
      {
        name: 'Cart reminder',
        reason: 'Left out: step worth_it nests its rules deeper than a condition here can. Build it again here by hand.',
      },
    ])

    const rows = await all('automations')
    expect(rows).toHaveLength(before + 3)
    const named = (name: string) => rows.find((row) => row.name === name)
    for (const name of ['Order follow-up', 'Data removal', 'Win back']) {
      expect(named(name)).toMatchObject({ status: 'draft', version: 0, publishedAt: null, live: null })
    }
    expect(named('Cart reminder')).toBeUndefined()

    const templates = await all('templates')
    const shipped = templates.find((row) => row.alias === 'order-shipped')
    const reset = templates.find((row) => row.alias === 'password-reset-resend')
    const customers = (await all('audiences')).find((row) => row.name === 'Customers')
    const topic = (await all('topics')).find((row) => row.name === 'Product news')
    const follow = await call('GET', fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id: named('Order follow-up').id }))
    expect(follow.body).toMatchObject({ status: 'draft', trigger: { kind: 'event', event: 'order.paid' } })
    expect(follow.body.steps).toEqual([
      {
        id: 'confirm',
        kind: 'send_email',
        template: shipped.id,
        variables: { ORDER: '{{order_id}}', NAME: '{{first_name}}' },
        from: 'Acme <orders@mail.example.com>',
        subject: 'Order {{ORDER}} is confirmed',
        replyTo: 'help@mail.example.com',
        topicId: topic.id,
        next: 'wait_for_shipping',
      },
      {
        id: 'wait_for_shipping',
        kind: 'wait_for_event',
        event: 'order.shipped',
        amount: 3,
        unit: 'days',
        match: 'all',
        conditions: [{ kind: 'data', field: 'order_id', operator: 'equals', value: '{{order_id}}' }],
        yes: 'big_order',
        no: 'late',
      },
      {
        id: 'big_order',
        kind: 'condition',
        match: 'all',
        conditions: [
          { kind: 'data', field: 'total', operator: 'greater_or_equal', value: 100 },
          { kind: 'waited', event: 'order.shipped', field: 'carrier', operator: 'exists' },
        ],
        yes: 'vip',
        no: 'tracking',
      },
      { id: 'late', kind: 'delay', amount: 1, unit: 'days', next: 'sorry' },
      { id: 'vip', kind: 'add_to_audience', audienceId: customers.id, next: 'mark' },
      {
        id: 'tracking',
        kind: 'send_email',
        template: shipped.id,
        variables: { ORDER: '{{order_id}}' },
        next: null,
      },
      {
        id: 'sorry',
        kind: 'send_email',
        template: shipped.id,
        variables: { ORDER: '{{order_id}}' },
        subject: 'Order {{ORDER}} is running late',
        next: null,
      },
      {
        id: 'mark',
        kind: 'update_contact',
        firstName: '{{given_name}}',
        subscription: 'subscribed',
        properties: { plan: 'pro', last_order: '{{order_id}}' },
        next: 'tracking',
      },
    ])
    expect(follow.body.problems.filter((problem: any) => problem.blocking)).toEqual([])
    expect(source.calls.some((entry) => entry.path === '/templates/order-shipped')).toBe(true)

    const removal = await call('GET', fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id: named('Data removal').id }))
    expect(removal.body.trigger).toEqual({ kind: 'event', event: 'user.deleted' })
    expect(removal.body.steps).toEqual([
      { id: 'grace', kind: 'delay', amount: 30, unit: 'minutes', next: 'choose' },
      {
        id: 'choose',
        kind: 'condition',
        match: 'any',
        conditions: [
          { kind: 'subscribed', not: true },
          { kind: 'data', field: 'reason', operator: 'equals', value: 'gdpr' },
        ],
        yes: 'forget',
        no: 'farewell',
      },
      { id: 'forget', kind: 'delete_contact', next: null },
      {
        id: 'farewell',
        kind: 'send_email',
        template: 'f3b1c2d4-5e6f-4a7b-8c9d-00000000dead',
        from: 'Acme <hello@mail.example.com>',
        next: null,
      },
    ])

    const back = await call('GET', fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id: named('Win back').id }))
    expect(back.body.trigger).toEqual({ kind: 'event', event: 'subscription.canceled' })
    expect(back.body.steps).toEqual([
      { id: 'pause', kind: 'delay', amount: 2, unit: 'weeks', next: 'still_free' },
      {
        id: 'still_free',
        kind: 'condition',
        match: 'all',
        conditions: [{ kind: 'contact', field: 'plan', operator: 'equals', value: 'free' }],
        yes: 'offer',
        no: null,
      },
      { id: 'offer', kind: 'send_email', template: reset.id, next: 'rejoin' },
      { id: 'rejoin', kind: 'add_to_audience', next: null },
    ])
    expect(back.body.problems).toContainEqual(
      expect.objectContaining({ step: 'rejoin', field: 'audienceId', blocking: true }),
    )
  })

  test('brings automations over before their templates, segments and topics, and says so', async () => {
    const { call, finish, all } = worldWith()
    const started = await call('POST', API_PATHS.DASHBOARD_IMPORTS, {
      apiKey: FAKE_RESEND_FULL_KEY,
      resources: ['automations'],
    })
    const done = await finish(started.body.id)
    expect(done.status).toBe('completed')
    const report = reportOf(done, 'automations')
    expect(report).toMatchObject({ found: 4, created: 3, skipped: 1 })
    const reasons = report.notes
      .filter((note: any) => note.name === 'Order follow-up')
      .map((note: any) => note.reason)
    expect(reasons).toEqual([
      'Step confirm: its template 34a080c9-b17d-4187-ad80-5af20266e535 was not brought over, so the step names it as Resend did. Bring the templates over, or choose one, before you publish.',
      'Step confirm: its topic was not brought over, so it would send to everyone. Choose a topic before you publish.',
      'Step vip: its segment was not brought over, so it has no audience. Choose one before you publish.',
      'Step tracking: its template order-shipped was not brought over, so the step names it as Resend did. Bring the templates over, or choose one, before you publish.',
      'Step sorry: its template 34a080c9-b17d-4187-ad80-5af20266e535 was not brought over, so the step names it as Resend did. Bring the templates over, or choose one, before you publish.',
      'Step sorry: the fallback of ORDER in its subject was dropped.',
    ])
    const follow = (await all('automations')).find((row) => row.name === 'Order follow-up')
    const read = await call('GET', fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id: follow.id }))
    const step = (id: string) => read.body.steps.find((entry: any) => entry.id === id)
    expect(step('confirm').template).toBe('34a080c9-b17d-4187-ad80-5af20266e535')
    expect(step('confirm').topicId).toBeUndefined()
    expect(step('tracking').template).toBe('order-shipped')
    expect(step('vip').audienceId).toBeUndefined()
  })

  test('brings event definitions over with their types, and says what stays at Resend', async () => {
    const { call, finish, all } = worldWith()
    const started = await call('POST', API_PATHS.DASHBOARD_IMPORTS, {
      apiKey: FAKE_RESEND_FULL_KEY,
      resources: ['events'],
    })
    const done = await finish(started.body.id)
    expect(done.status).toBe('completed')
    expect(done.resources).toEqual(['events'])
    const report = reportOf(done, 'events')
    expect(report).toMatchObject({ found: 5, created: 3, reused: 1, skipped: 1 })
    expect(report.notes.every((note: any) => note.domainId === null)).toBe(true)
    expect(report.notes.slice(0, 2).map(({ name, reason }: any) => ({ name, reason }))).toEqual([
      {
        name: 'Sent events',
        reason:
          'Resend cannot list the events that were sent, so their history stays there. Only the definitions come over.',
      },
      {
        name: 'subscription.canceled',
        reason: 'The types of cancel-reason were left out, since a name or a type here cannot be the same.',
      },
    ])
    expect(report.notes[2].name).toBe('contact.upgraded')
    expect(report.notes[2].reason).toContain('belong to the built-in events')
    expect(report.notes).toHaveLength(3)
    const events = await all('events')
    const named = (name: string) => events.find((row) => row.name === name)
    expect(named('order.shipped')).toMatchObject({ schema: { order_id: 'string', carrier: 'string' }, received: 0 })
    expect(named('user.deleted').schema).toBeNull()
    expect(named('subscription.canceled').schema).toEqual({ plan: 'string', churned: 'boolean' })
    expect(named('order.paid').schema).toEqual({ total: 'number' })
    expect(named('contact.upgraded')).toBeUndefined()
    const listed = await call('GET', `${API_PATHS.DASHBOARD_EVENTS}?limit=100`)
    expect(listed.body.data.map((event: any) => event.name)).toEqual(
      expect.arrayContaining(['order.shipped', 'user.deleted', 'subscription.canceled']),
    )
  })

  test('answers the Resend dialect with the ids things had at Resend', async () => {
    const { call, finish, all } = worldWith()
    const started = await call('POST', API_PATHS.DASHBOARD_IMPORTS, { apiKey: FAKE_RESEND_FULL_KEY })
    expect((await finish(started.body.id)).status).toBe('completed')
    const segment = '78261eea-8f8b-4381-83c6-79fa7120f1cf'
    const customers = (await all('audiences')).find((row) => row.name === 'Customers')
    const template = await call('GET', fillPath(API_PATHS.DASHBOARD_RESEND_TEMPLATE, { id: '34a080c9-b17d-4187-ad80-5af20266e535' }))
    expect(template.status).toBe(200)
    expect(template.body).toMatchObject({
      alias: 'order-shipped',
      status: 'published',
      subject: 'Your order {{{ORDER}}} is on its way',
      reply_to: ['help@mail.example.com'],
    })
    const members = await call('GET', fillPath(API_PATHS.DASHBOARD_RESEND_SEGMENT_CONTACTS, { id: segment }))
    expect(members.body.data.map((contact: any) => contact.email).sort()).toEqual(['ada@example.com', 'grace@example.com'])
    const added = await call('POST', fillPath(API_PATHS.DASHBOARD_RESEND_AUDIENCE_CONTACTS, { id: segment }), {
      email: 'new@example.com',
      first_name: 'New',
    })
    expect(added.body.object).toBe('contact')
    expect((await all('contacts')).find((row) => row.email === 'new@example.com').audienceIds).toEqual([customers.id])
    const global = await call('POST', API_PATHS.DASHBOARD_RESEND_CONTACTS, { email: 'loose@example.com' })
    expect(global.status).toBe(200)
    expect((await all('contacts')).find((row) => row.email === 'loose@example.com').audienceIds).toEqual([])
    const ada = 'e169aa45-1ecf-4183-9955-b1499d5701d3'
    const known = await call('GET', fillPath(API_PATHS.DASHBOARD_RESEND_CONTACT, { id: ada }))
    expect(known.body).toMatchObject({ object: 'contact', email: 'ada@example.com', first_name: 'Ada' })
    const theirs = await call('GET', fillPath(API_PATHS.DASHBOARD_RESEND_CONTACT_SEGMENTS, { id: ada }))
    expect(theirs.body.data.map((entry: any) => entry.name)).toEqual(['Customers'])
    const topicAt = await call('GET', fillPath(API_PATHS.DASHBOARD_RESEND_TOPIC, { id: 'b6d24b8e-af0b-4c3c-be0c-0000000000t1' }))
    expect(topicAt.body).toMatchObject({ object: 'topic', name: 'Product news', default_subscription: 'opt_in' })
    const propertyAt = await call('GET', fillPath(API_PATHS.DASHBOARD_RESEND_CONTACT_PROPERTY, { id: 'b6d24b8e-af0b-4c3c-be0c-0000000000p1' }))
    expect(propertyAt.body).toMatchObject({ object: 'contact_property', key: 'plan', type: 'string', fallback_value: 'free' })
    const graceTopics = await call('GET', fillPath(API_PATHS.DASHBOARD_RESEND_CONTACT_TOPICS, { id: '520784e2-887d-4c25-b53c-4ad46ad38100' }))
    expect(graceTopics.body.data).toEqual([
      { id: topicAt.body.id, name: 'Product news', description: 'What we shipped.', subscription: 'opt_out' },
    ])
    const off = await call('PATCH', fillPath(API_PATHS.DASHBOARD_RESEND_CONTACT, { id: ada }), { unsubscribed: true })
    expect(off.status).toBe(200)
    expect((await all('contacts')).find((row) => row.email === 'ada@example.com').status).toBe('unsubscribed')
    const broadcast = await call('POST', API_PATHS.DASHBOARD_RESEND_BROADCASTS, {
      segment_id: segment,
      from: 'Acme <news@mail.example.com>',
      subject: 'Hello',
      html: '<p>Hello</p>',
    })
    expect(broadcast.status).toBe(200)
    expect((await all('broadcasts')).find((row) => row.id === broadcast.body.id)).toMatchObject({
      audienceId: customers.id,
      name: 'Untitled',
      status: 'draft',
    })
    const draft = await call('GET', fillPath(API_PATHS.DASHBOARD_RESEND_BROADCAST, { id: '559ac32e-9ef5-46fb-82a1-b76b840c0f7b' }))
    expect(draft.body).toMatchObject({ name: 'Winter update', subject: 'News for {{{FIRST_NAME}}}' })
    const domain = await call('GET', fillPath(API_PATHS.DASHBOARD_RESEND_DOMAIN, { id: '4dd369bc-aa82-4ff3-97de-514ae3000ee0' }))
    expect(domain.body).toMatchObject({ object: 'domain', name: 'acme.dev' })
    const support = 'b3e2b2b6-3f0e-4c8e-9ad3-2f43a1e2c7f1'
    const billing = '7c9e6679-7425-40de-944b-e07fc1f90ae7'
    const held = (await all('inboxes')).find((row) => row.address === 'support@mail.example.com')
    const inbox = await call('GET', fillPath(API_PATHS.DASHBOARD_RESEND_INBOX, { inbox: support }))
    expect(inbox.body).toMatchObject({
      object: 'inbox',
      id: held.id,
      name: 'Customer Support',
      email_address: 'support@mail.example.com',
      from_name: 'Acme Support',
    })
    const agent = await call('GET', fillPath(API_PATHS.DASHBOARD_RESEND_INBOX_AGENT, { inbox: support }))
    expect(agent.body).toMatchObject({ tone: 'concise_casual', actions: ['draft_reply', 'add_labels'] })
    const renamed = await call(
      'PATCH',
      fillPath(API_PATHS.DASHBOARD_RESEND_INBOX_LABEL, { inbox: support, label: billing }),
      { name: 'Invoices' },
    )
    expect(renamed.status).toBe(200)
    const labels = await call('GET', fillPath(API_PATHS.DASHBOARD_RESEND_INBOX_LABELS, { inbox: support }))
    expect(labels.body.data.map((label: any) => [label.id, label.name])).toContainEqual([billing, 'Invoices'])
    const native = await call('GET', fillPath(API_PATHS.DASHBOARD_INBOX, { id: support }))
    expect(native.body.id).toBe(held.id)
    const nobody = await call('GET', fillPath(API_PATHS.DASHBOARD_RESEND_INBOX, { inbox: 'b3e2b2b6-0000' }))
    expect([nobody.status, nobody.body.message]).toEqual([404, 'Inbox not found.'])
  })

  test('can be run again: nothing is made twice, and a later unsubscribe is picked up', async () => {
    const { call, finish, all, source } = worldWith()
    const first = await call('POST', API_PATHS.DASHBOARD_IMPORTS, { apiKey: FAKE_RESEND_FULL_KEY })
    await finish(first.body.id)
    const before = {
      audiences: (await all('audiences')).length,
      contacts: (await all('contacts')).length,
      templates: (await all('templates')).length,
      domains: (await all('domains')).length,
      broadcasts: (await all('broadcasts')).length,
      webhooks: (await all('webhooks')).length,
      events: (await all('events')).length,
      automations: (await all('automations')).length,
      inboxes: (await all('inboxes')).length,
    }
    const support = source.state.account.inboxes[0]!
    support.name = 'Renamed there'
    source.state.account.contacts.find((contact) => contact.email === 'grace@example.com')!.unsubscribed = true
    source.state.account.contacts.push({
      id: '9a3d1c6e-2f4b-4c8a-8d2e-7f1a5b6c9d03',
      email: 'katherine@example.com',
      first_name: 'Katherine',
      last_name: 'Johnson',
      unsubscribed: false,
      segments: ['78261eea-8f8b-4381-83c6-79fa7120f1cf'],
    })
    const second = await call('POST', API_PATHS.DASHBOARD_IMPORTS, { apiKey: FAKE_RESEND_FULL_KEY })
    const done = await finish(second.body.id)
    expect(done.status).toBe('completed')
    expect(reportOf(done, 'domains')).toMatchObject({ found: 3, created: 0, reused: 3 })
    expect(reportOf(done, 'inboxes')).toMatchObject({ found: 2, created: 0, reused: 2, skipped: 0 })
    expect((await all('inboxes')).map((row) => row.name)).toContain('Customer Support')
    expect(reportOf(done, 'audiences')).toMatchObject({ created: 0, reused: 2 })
    expect(reportOf(done, 'templates')).toMatchObject({ created: 0, reused: 2 })
    expect(reportOf(done, 'broadcasts')).toMatchObject({ created: 0, reused: 1, skipped: 1 })
    expect(reportOf(done, 'webhooks')).toMatchObject({ created: 0, reused: 2 })
    expect(reportOf(done, 'contacts')).toMatchObject({ found: 6, created: 1, reused: 5, skipped: 0 })
    expect(reportOf(done, 'contact_properties')).toMatchObject({ found: 1, created: 0, reused: 1 })
    expect(reportOf(done, 'topics')).toMatchObject({ found: 1, created: 0, reused: 1 })
    expect(reportOf(done, 'events')).toMatchObject({ found: 5, created: 0, reused: 4, skipped: 1 })
    expect(reportOf(done, 'automations')).toMatchObject({ found: 4, created: 0, reused: 3, skipped: 1 })
    expect({
      audiences: (await all('audiences')).length,
      contacts: (await all('contacts')).length,
      templates: (await all('templates')).length,
      domains: (await all('domains')).length,
      broadcasts: (await all('broadcasts')).length,
      webhooks: (await all('webhooks')).length,
      events: (await all('events')).length,
      automations: (await all('automations')).length,
      inboxes: (await all('inboxes')).length,
    }).toEqual({ ...before, contacts: before.contacts + 1 })
    const graces = (await all('contacts')).filter((row) => row.email === 'grace@example.com')
    expect(graces).toHaveLength(1)
    expect(graces[0]).toMatchObject({ status: 'unsubscribed' })
    expect(graces[0].unsubscribedAt).not.toBeNull()
    expect((await all('memberships')).filter((row) => row.email === 'grace@example.com').map((row) => row.status)).toEqual([
      'unsubscribed',
      'unsubscribed',
    ])
    const katherine = (await all('contacts')).find((row) => row.email === 'katherine@example.com')
    expect(katherine.audienceIds).toHaveLength(1)
    const customers = (await all('audiences')).find((row) => row.name === 'Customers')
    expect(customers).toMatchObject({ contacts: 3, subscribed: 2, unsubscribed: 1 })
  })

  test('reads a long list a slice at a time, waits between requests and comes back after a busy answer', async () => {
    const { call, all, source, store, ports, slept } = worldWith()
    for (let index = 0; index < 450; index += 1) {
      source.state.account.contacts.push({
        id: `c-${String(index).padStart(4, '0')}`,
        email: `person${index}@example.com`,
        first_name: null,
        last_name: null,
        unsubscribed: index % 10 === 0,
        segments: index % 2 === 0 ? ['78261eea-8f8b-4381-83c6-79fa7120f1cf'] : [],
      })
    }
    const started = await call('POST', API_PATHS.DASHBOARD_IMPORTS, {
      apiKey: FAKE_RESEND_FULL_KEY,
      resources: ['audiences', 'contacts'],
    })
    source.state.busy = 2
    const tight: DashboardPorts = { ...ports }
    let ticks = 0
    for (; ticks < 40; ticks += 1) {
      await advanceImports(store, tight)
      const row = await store.get('imports', WS, started.body.id)
      if (row?.status === 'completed' || row?.status === 'failed') break
      await store.adjust('imports', WS, started.body.id, { at: Date.now(), set: { dueAt: Date.now() } })
    }
    const done = (await call('GET', fillPath(API_PATHS.DASHBOARD_IMPORT, { id: started.body.id }))).body
    expect(done.status).toBe('completed')
    expect(reportOf(done, 'contacts')).toMatchObject({ found: 455, created: 455, skipped: 0 })
    const contacts = await all('contacts')
    expect(new Set(contacts.map((row) => row.email)).size).toBe(contacts.length)
    expect(contacts.filter((row) => row.email.startsWith('person'))).toHaveLength(450)
    expect(slept.filter((ms) => ms === 250).length).toBeGreaterThan(5)
    expect(slept.some((ms) => ms >= 1000)).toBe(true)
    const customers = (await all('audiences')).find((row) => row.name === 'Customers')
    const members = contacts.filter((row) => row.audienceIds.includes(customers.id))
    expect(members.length).toBe(227)
    expect(customers.contacts).toBe(members.length)
    expect((await all('memberships')).filter((row) => row.audienceId === customers.id)).toHaveLength(members.length)
    expect(customers.unsubscribed).toBe(members.filter((row) => row.status === 'unsubscribed').length)
  })

  test('stops at the plan: what has no room is left out and said so', async () => {
    const { call, finish, store, all } = worldWith()
    const held = (await store.get('workspaces', WS, WS))!.usage.contacts ?? 0
    await store.adjust('workspaces', WS, WS, {
      at: Date.now(),
      set: { 'plan.limits.contacts': held + 3, 'plan.limits.domains': 4 },
    })
    const started = await call('POST', API_PATHS.DASHBOARD_IMPORTS, { apiKey: FAKE_RESEND_FULL_KEY })
    const done = await finish(started.body.id)
    expect(done.status).toBe('completed')
    expect(reportOf(done, 'domains')).toMatchObject({ created: 1, reused: 1, skipped: 1 })
    expect(reportOf(done, 'contacts')).toMatchObject({ found: 5, created: 3, skipped: 2 })
    expect(reportOf(done, 'contacts').notes.map((note: any) => note.name)).toEqual(['Plan limit'])
    const placed = await all('contacts')
    expect(placed.length).toBe(3)
    expect((await store.get('workspaces', WS, WS))!.usage.contacts).toBe(held + 3)
    const joined = await all('memberships')
    expect(joined.every((row) => placed.some((contact) => contact.id === row.contactId))).toBe(true)
  })

  test('can be canceled, refuses a second one meanwhile, and fails cleanly when the key stops working', async () => {
    const { call, finish, source, store } = worldWith()
    const started = await call('POST', API_PATHS.DASHBOARD_IMPORTS, { apiKey: FAKE_RESEND_FULL_KEY })
    const twice = await call('POST', API_PATHS.DASHBOARD_IMPORTS, { apiKey: FAKE_RESEND_FULL_KEY })
    expect(twice.status).toBe(409)
    expect(twice.body.error.code).toBe('import_running')
    const canceled = await call('POST', fillPath(API_PATHS.DASHBOARD_IMPORT_CANCEL, { id: started.body.id }))
    expect(canceled.body.status).toBe('canceled')
    expect((await store.get('imports', WS, started.body.id))?.credential).toBeNull()
    expect((await finish(started.body.id)).status).toBe('canceled')
    const again = await call('POST', fillPath(API_PATHS.DASHBOARD_IMPORT_CANCEL, { id: started.body.id }))
    expect(again.status).toBe(409)
    expect(again.body.error.code).toBe('import_ended')

    const next = await call('POST', API_PATHS.DASHBOARD_IMPORTS, { apiKey: FAKE_RESEND_FULL_KEY })
    expect(next.status).toBe(200)
    delete source.state.keys[FAKE_RESEND_FULL_KEY]
    const failed = await finish(next.body.id)
    expect(failed.status).toBe('failed')
    expect(failed.error).toContain('Resend does not know this key')
    expect((await store.get('imports', WS, next.body.id))?.credential).toBeNull()
    const listed = await call('GET', `${API_PATHS.DASHBOARD_IMPORTS}?status=failed`)
    expect(listed.body.data.map((entry: any) => entry.id)).toEqual([next.body.id])
  })

  test('copies the suppression list to the provider, a few at a time, when one is connected', async () => {
    const added: string[] = []
    const { call, finish, source } = worldWith({
      suppressions: {
        tellsAdded: true,
        pageMost: 100,
        list: async () => ({ items: [], hasMore: false, next: null }),
        add: async (_workspaceId, email) => {
          if (email === 'angry@example.com') throw refused('suppression_refused')
          added.push(email)
          return { id: `sup_${added.length}`, email, reason: 'manual', detail: null, removable: true, createdAt: Date.now() }
        },
        get: async (_workspaceId, id) => {
          throw refused(id ? 'suppression_missing' : 'suppression_refused')
        },
        remove: async () => undefined,
      },
    })
    for (let index = 0; index < 60; index += 1) {
      source.state.account.suppressions.push({
        id: `s-${String(index).padStart(3, '0')}`,
        email: `gone${index}@example.com`,
        origin: 'bounce',
      })
    }
    const started = await call('POST', API_PATHS.DASHBOARD_IMPORTS, {
      apiKey: FAKE_RESEND_FULL_KEY,
      resources: ['suppressions'],
    })
    const done = await finish(started.body.id)
    expect(done.status).toBe('completed')
    expect(reportOf(done, 'suppressions')).toMatchObject({ found: 63, created: 62, skipped: 1 })
    expect(reportOf(done, 'suppressions').notes).toEqual([
      {
        name: 'angry@example.com',
        reason: 'The sending platform would not change the suppression list.',
        domainId: null,
      },
    ])
    expect(added).toHaveLength(62)
    expect(added).toContain('bounced@example.com')
    expect(added).toContain('gone59@example.com')
    expect(source.calls.filter((entry) => entry.path.startsWith('/suppressions')).length).toBe(3)
    const seen = await call('POST', API_PATHS.DASHBOARD_IMPORT_INSPECT, { apiKey: FAKE_RESEND_FULL_KEY })
    expect(seen.body.resources.find((entry: any) => entry.resource === 'suppressions').note).toBe('')
  })

  test('refuses to start with a bad key, with something it does not know, or with no secret to seal the key', async () => {
    const world = worldWith()
    const sending = await world.call('POST', API_PATHS.DASHBOARD_IMPORTS, { apiKey: FAKE_RESEND_SENDING_KEY })
    expect(sending.body.error.code).toBe('import_key_restricted')
    const unknown = await world.call('POST', API_PATHS.DASHBOARD_IMPORTS, {
      apiKey: FAKE_RESEND_FULL_KEY,
      resources: ['paintings'],
    })
    expect(unknown.status).toBe(422)
    expect(unknown.body.error.message).toContain('resources')
    world.source.state.down = true
    const down = await world.call('POST', API_PATHS.DASHBOARD_IMPORTS, { apiKey: FAKE_RESEND_FULL_KEY })
    expect(down.status).toBe(503)
    expect(down.body.error.code).toBe('source_unreachable')
    expect((await world.store.list('imports', { workspaceId: WS, limit: 10, offset: 0 })).total).toBe(0)
    const sealless = worldWith({ vault: null })
    const off = await sealless.call('POST', API_PATHS.DASHBOARD_IMPORTS, { apiKey: FAKE_RESEND_FULL_KEY })
    expect(off.status).toBe(409)
    expect(off.body.error.code).toBe('import_off')
  })
})
