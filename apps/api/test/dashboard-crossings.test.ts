import { describe, expect, test } from 'bun:test'
import { DASHBOARD_ROLE_SCOPES } from '#api/constants/dashboard'
import { advanceDueBroadcasts } from '#api/lib/dashboard/broadcast-send'
import { handOverHeldEmails } from '#api/lib/dashboard/email-holds'
import { emailMoved } from '#api/lib/dashboard/email-move'
import { DashboardError } from '#api/lib/dashboard/errors'
import { memoryFiles } from '#api/lib/dashboard/files'
import { ensureHome } from '#api/lib/dashboard/membership'
import { runDashboardMethod } from '#api/lib/dashboard/method'
import { dashboardMethods } from '#api/lib/dashboard/methods'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { totpCodeAt, totpStepAt } from '#api/lib/dashboard/totp'
import { confirmTwoFactor, startTwoFactor } from '#api/lib/dashboard/two-factor'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardContext,
  DashboardDomainRow,
  DashboardEmailMove,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'

const SECRET = 'a-test-secret-of-thirty-two-characters'
const SENDER = 'Acme <hello@mail.example.com>'
const HOUR = 3_600_000

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(),
  d1: () => d1DashboardStore(sqliteD1()),
}

const domainRow = (workspaceId: string, name: string, now: number): DashboardDomainRow => ({
  id: `dom_${name}`,
  workspaceId,
  createdAt: now,
  updatedAt: now,
  name,
  region: 'us-east-1',
  status: 'verified',
  openTracking: true,
  clickTracking: true,
  platformDomainId: `platform_${name}`,
  platformRouteId: null,
  records: [],
  events: [],
})

const worldOf = async (kind: string) => {
  const store = STORES[kind]!()
  const clock = { now: Date.UTC(2026, 10, 27, 10, 0, 0) }
  const mailed: { from: string; to: string; html: string }[] = []
  const during: { act: (() => Promise<unknown>) | null } = { act: null }
  const accepted = async (letter: any, index = 0) => {
    const { act } = during
    during.act = null
    await act?.()
    mailed.push({ from: letter.email.from, to: letter.email.to[0], html: letter.email.html ?? '' })
    return { accepted: true, detail: '', providerId: `p_${mailed.length}_${index}` }
  }
  const agreed = async () => ({ accepted: true, detail: '', providerId: null })
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    now: () => clock.now,
    apiUrl: 'https://api.example.com',
    files: memoryFiles(),
    sign: (value) => signedWith(SECRET, value),
    deliver: (letter) => accepted(letter),
    deliverMany: async (batch) => {
      const results = []
      for (const [index, letter] of batch.entries()) results.push(await accepted(letter, index))
      return results
    },
    scheduling: { cancel: agreed, move: agreed },
  }
  const workspaceId = await ensureHome(store, ports, {
    id: 'user_test',
    name: 'Owner',
    email: 'owner@example.com',
    image: null,
  })
  const home = await store.get('workspaces', workspaceId, workspaceId)
  await store.put('workspaces', { ...home!, plan: { ...home!.plan, id: 'pro', name: 'Pro' } })
  await store.put('domains', domainRow(workspaceId, 'mail.example.com', clock.now))
  const context: DashboardContext = {
    store,
    ports,
    actor: {
      kind: 'session',
      workspaceId,
      userId: 'user_test',
      keyId: null,
      name: 'Owner',
      email: 'owner@example.com',
      image: null,
      role: 'owner',
      scopes: DASHBOARD_ROLE_SCOPES.owner,
      domainId: null,
      mode: 'live',
    },
  }
  const call = async (name: string, input: Record<string, unknown>, on = store): Promise<any> => {
    const method = dashboardMethods().find((each) => each.name === name)
    if (!method) throw new Error(`there is no method ${name}`)
    clock.now += 1
    return runDashboardMethod(method, { ...context, store: on }, input)
  }
  const row = (collection: DashboardCollection, id: string): Promise<any> =>
    store.get(collection, workspaceId, id)
  return { store, ports, clock, mailed, during, context, workspaceId, call, row }
}

const crossing = (
  store: DashboardStore,
  after: keyof DashboardStore | (keyof DashboardStore)[],
  watched: DashboardCollection,
  change: () => Promise<unknown>,
): DashboardStore => {
  let done = false
  const crossed = (name: keyof DashboardStore) => {
    const real = store[name] as (...given: unknown[]) => Promise<unknown>
    return async (...given: unknown[]) => {
      const answer = await real(...given)
      if (!done && given[0] === watched) {
        done = true
        await change()
      }
      return answer
    }
  }
  return {
    ...store,
    ...Object.fromEntries([after].flat().map((name) => [name, crossed(name)])),
  }
}

const codeOf = async (work: Promise<unknown>): Promise<string> => {
  try {
    await work
    return 'done'
  } catch (error) {
    return error instanceof DashboardError ? error.code : String(error)
  }
}

const block = (text: string) => ({ body: [{ id: 'a', kind: 'Text', text }] })
const retold = (id: string) => ({ id, operations: [{ op: 'update', id: 'a', set: { text: 'New' } }] })
const flow = {
  name: 'Welcome',
  trigger: { kind: 'event', event: 'user.signed_up' },
  steps: [{ id: 'pause', kind: 'delay', amount: 1, unit: 'days' }],
}

const EDITS: [string, DashboardCollection, string, (id: string) => Record<string, unknown>, string[]][] = [
  ['templates.create', 'templates', 'templates.update', (id) => ({ id, name: 'Again' }), []],
  ['templates.create', 'templates', 'templates.edit', retold, []],
  ['templates.create', 'templates', 'templates.publish', (id) => ({ id }), []],
  ['templates.create', 'templates', 'templates.restore', (id) => ({ id, version: 1 }), ['templates.publish']],
  ['topics.create', 'topics', 'topics.update', (id) => ({ id, name: 'Again' }), []],
  ['events.create', 'events', 'events.update', (id) => ({ id, schema: { total: 'number' } }), []],
  ['contactProperties.create', 'contact_properties', 'contactProperties.update', (id) => ({ id, fallback: 'x' }), []],
  ['webhooks.create', 'webhooks', 'webhooks.update', (id) => ({ id, events: ['email.opened'] }), []],
  ['automations.create', 'automations', 'automations.update', (id) => ({ id, name: 'Again' }), []],
  ['automations.create', 'automations', 'automations.publish', (id) => ({ id }), []],
  ['automations.create', 'automations', 'automations.pause', (id) => ({ id }), ['automations.publish']],
  ['automations.create', 'automations', 'automations.resume', (id) => ({ id }), ['automations.publish', 'automations.pause']],
  ['automations.create', 'automations', 'automations.restore', (id) => ({ id, version: 1 }), ['automations.publish']],
]

const MADE: Record<string, Record<string, unknown>> = {
  'templates.create': { name: 'Welcome', subject: 'Hello', design: block('Old') },
  'topics.create': { name: 'Offers', defaultSubscription: 'opt_in' },
  'events.create': { name: 'order.paid' },
  'contactProperties.create': { key: 'bio', type: 'string' },
  'webhooks.create': { url: 'https://example.com/hooks', events: ['email.delivered'] },
  'automations.create': flow,
}

describe.each(Object.keys(STORES))('a change that crosses another one, on the %s store', (kind) => {
  test('an email that went out is answered as sent, even when what is counted about it cannot be written', async () => {
    const { store, mailed, call, row, workspaceId } = await worldOf(kind)
    const failing: DashboardStore = {
      ...store,
      adjust: async (collection, ...given) => {
        if (collection === 'metric_days') throw new Error('the database is away')
        return store.adjust(collection, ...given)
      },
    }
    const letter = { from: SENDER, to: 'grace@example.com', subject: 'Hello', text: 'Hi' }
    const usual = await call('emails.send', letter)
    const answer = await call('emails.send', letter, failing)
    expect(mailed).toHaveLength(2)
    expect({ status: answer.status, to: answer.to, steps: answer.events.length }).toEqual({ status: usual.status, to: usual.to, steps: usual.events.length })
    expect((await row('emails', answer.id)).providerId).toBe('p_2_0')
    expect((await store.list('metric_days', { workspaceId, limit: 5, offset: 0 })).rows.map((day) => day.sent)).toEqual([1])
  })

  test('a key whose time is over is not in the list and is gone from the workspace', async () => {
    const { store, clock, call, row, workspaceId } = await worldOf(kind)
    const key = (id: string, expiresAt: number | null) =>
      store.put('api_keys', {
        id, workspaceId, createdAt: clock.now, updatedAt: clock.now, name: id, access: 'full', mode: 'live', hash: `hash_${id}`, preview: id, lastUsedAt: null, domainId: null, domain: null, expiresAt,
      })
    await key('key_over', clock.now - 1)
    await key('key_running', clock.now + HOUR)
    await key('key_lasting', null)
    const listed = await call('apiKeys.list', {})
    expect(listed.data.map((entry: { id: string }) => entry.id).toSorted()).toEqual(['key_lasting', 'key_running'])
    expect(listed.total).toBe(2)
    expect(await row('api_keys', 'key_over')).toBeNull()
  })

  test.each(EDITS)('%s, then %s %s: what is deleted meanwhile stays deleted', async (make, collection, change, inputOf, before) => {
    const { store, call, workspaceId, row } = await worldOf(kind)
    const { id } = await call(make, MADE[make]!)
    for (const step of before) await call(step, { id })
    const gone = () => store.remove(collection, workspaceId, id)
    const racing = crossing(store, ['get', 'getMany'], collection, gone)
    expect(await codeOf(call(change, inputOf(id), racing))).toBe('not_found')
    expect(await row(collection, id)).toBeNull()
  })

  test('two edits of one template by operations both stand', async () => {
    const { store, call } = await worldOf(kind)
    const { id } = await call('templates.create', {
      name: 'Welcome',
      subject: 'Hello',
      design: { body: [{ id: 'a', kind: 'Text', text: 'One' }, { id: 'b', kind: 'Text', text: 'Two' }] },
    })
    const edit = (block: string, text: string) => ({ id, operations: [{ op: 'update', id: block, set: { text } }] })
    const racing = crossing(store, 'get', 'templates', () => call('templates.edit', edit('b', 'Second')))
    const answer = await call('templates.edit', edit('a', 'First'), racing)
    expect(answer.design.body.map((each: any) => each.text)).toEqual(['First', 'Second'])
  })

  test('an endpoint switched off while somebody edits it stays off, and keeps the edit', async () => {
    const { store, call, row } = await worldOf(kind)
    const { id } = await call('webhooks.create', MADE['webhooks.create']!)
    const racing = crossing(store, 'get', 'webhooks', () => call('webhooks.update', { id, status: 'disabled' }))
    const answer = await call('webhooks.update', { id, events: ['email.opened'] }, racing)
    expect(answer).toMatchObject({ status: 'disabled', events: ['email.opened'] })
    expect(await row('webhooks', id)).toMatchObject({ status: 'disabled', events: ['email.opened'] })
  })

  test('a small change in the millisecond of the last one is seen by the edit it crosses', async () => {
    const { store, clock, workspaceId, call, row } = await worldOf(kind)
    const { id } = await call('contacts.create', { email: 'ada@example.net' })
    const at = (await row('contacts', id)).updatedAt
    const change = () => store.amend('contacts', workspaceId, id, { at, set: { lastName: 'Lovelace' } })
    const racing = crossing(store, 'get', 'contacts', change)
    clock.now = at - 1
    const answer = await call('contacts.update', { id, firstName: 'Augusta' }, racing)
    expect(answer).toMatchObject({ firstName: 'Augusta', lastName: 'Lovelace' })
    expect(await row('contacts', id)).toMatchObject({ firstName: 'Augusta', lastName: 'Lovelace' })
  })

  const scheduled = async () => {
    const world = await worldOf(kind)
    const { call, clock } = world
    const audience = await call('audiences.create', { name: 'Readers' })
    for (const name of ['one', 'two']) {
      await call('contacts.create', { email: `${name}@example.net`, audienceIds: [audience.id] })
    }
    const { id } = await call('broadcasts.create', {
      name: 'News',
      subject: 'Hello',
      from: SENDER,
      audienceId: audience.id,
      design: block('Old'),
    })
    const at = clock.now + HOUR
    await call('broadcasts.send', { id, scheduledAt: new Date(at).toISOString() })
    return { ...world, id, at }
  }

  test.each<[string, (id: string) => Record<string, unknown>]>([
    ['broadcasts.update', (id) => ({ id, name: 'Again' })],
    ['broadcasts.edit', retold],
  ])('a scheduled broadcast deleted during %s is not mailed', async (change, inputOf) => {
    const { store, ports, clock, mailed, call, row, id, at } = await scheduled()
    const racing = crossing(store, 'get', 'broadcasts', () => call('broadcasts.remove', { id }))
    expect(await codeOf(call(change, inputOf(id), racing))).toBe('not_found')
    clock.now = at + 1
    await advanceDueBroadcasts(store, ports)
    expect(await row('broadcasts', id)).toBeNull()
    expect(mailed).toEqual([])
  })

  test('an edit that crosses the turn that sends a broadcast is refused, and nothing goes out twice', async () => {
    const { store, ports, clock, mailed, call, row, id, at } = await scheduled()
    clock.now = at + 1
    const racing = crossing(store, 'get', 'broadcasts', () => advanceDueBroadcasts(store, ports))
    expect(await codeOf(call('broadcasts.update', { id, name: 'Again' }, racing))).toBe('broadcast_sent')
    for (let turn = 0; turn < 3; turn += 1) {
      clock.now += 301_000
      await advanceDueBroadcasts(store, ports)
    }
    expect(mailed.map((letter) => letter.to).toSorted()).toEqual(['one@example.net', 'two@example.net'])
    expect((await row('broadcasts', id)).status).toBe('sent')
  })

  test('an audience changed while the first turn begins gets the broadcast, and the one before it does not', async () => {
    const { store, ports, clock, mailed, call, id, at } = await scheduled()
    const other = await call('audiences.create', { name: 'Partners' })
    await call('contacts.create', { email: 'partner@example.net', audienceIds: [other.id] })
    clock.now = at + 1
    const racing = crossing(store, 'get', 'workspaces', () => call('broadcasts.update', { id, audienceId: other.id }))
    await advanceDueBroadcasts(racing, ports)
    clock.now += 301_000
    await advanceDueBroadcasts(store, ports)
    expect(mailed.map((letter) => letter.to)).toEqual(['partner@example.net'])
  })

  test('a scheduled broadcast moved to the domain of another workspace reaches nobody', async () => {
    const { store, ports, clock, mailed, call, row, id, at } = await scheduled()
    await store.put('domains', domainRow('ws_other', 'bank.example.net', clock.now))
    await call('broadcasts.update', { id, from: 'Bank <ceo@bank.example.net>' })
    clock.now = at + 1
    await advanceDueBroadcasts(store, ports)
    expect(mailed).toEqual([])
    expect(await row('broadcasts', id)).toMatchObject({ status: 'sent', recipients: 0, failed: 2 })
  })

  test('a scheduled email whose domain left the workspace is not sent', async () => {
    const { store, ports, clock, mailed, call, row, workspaceId } = await worldOf(kind)
    const topic = await call('topics.create', MADE['topics.create']!)
    const at = clock.now + HOUR
    const { id } = await call('emails.send', {
      from: SENDER,
      to: 'reader@example.net',
      subject: 'Offer',
      html: '<p>Offer</p>',
      topicId: topic.id,
      scheduledAt: new Date(at).toISOString(),
    })
    await store.remove('domains', workspaceId, 'dom_mail.example.com')
    clock.now = at + 1
    await handOverHeldEmails(store, ports)
    expect(mailed).toEqual([])
    const kept = await row('emails', id)
    expect(kept.status).toBe('failed')
    expect(kept.events.at(-1).detail).toContain('no longer verified in this workspace')
    expect(await row('held_emails', id)).toBeNull()
  })

  test('an edit that crosses a pause leaves the automation paused, and keeps the edit', async () => {
    const { store, call, row } = await worldOf(kind)
    const { id } = await call('automations.create', flow)
    await call('automations.publish', { id })
    for (const [change, input] of [
      ['automations.update', { id, name: 'Again' }],
      ['automations.publish', { id }],
      ['automations.restore', { id, version: 1 }],
    ] as [string, Record<string, unknown>][]) {
      const racing = crossing(store, 'get', 'automations', () => call('automations.pause', { id, runs: 'cancel' }))
      expect((await call(change, input, racing)).status).toBe('paused')
      expect(await row('automations', id)).toMatchObject({ status: 'paused', pauseMode: 'cancel', name: 'Again' })
      await call('automations.resume', { id })
    }
  })

  const held = async () => {
    const world = await worldOf(kind)
    const { call, clock } = world
    const topic = await call('topics.create', MADE['topics.create']!)
    const at = clock.now + HOUR
    const { id } = await call('emails.send', {
      from: SENDER,
      to: 'reader@example.net',
      subject: 'Offer',
      html: '<p>Offer</p>',
      topicId: topic.id,
      scheduledAt: new Date(at).toISOString(),
    })
    clock.now = at + 1
    return { ...world, id }
  }

  const MOMENTS: [keyof DashboardStore, DashboardCollection][] = [
    ['get', 'emails'],
    ['get', 'topics'],
    ['replace', 'held_emails'],
  ]

  test.each(MOMENTS)('a cancel that lands after the schedule does %s on %s holds', async (after, collection) => {
    const { store, ports, clock, mailed, call, row, id } = await held()
    const answers: string[] = []
    const racing = crossing(store, after, collection, async () => {
      answers.push((await call('emails.cancel', { id })).status)
    })
    await handOverHeldEmails(racing, ports)
    clock.now += 301_000
    await handOverHeldEmails(store, ports)
    expect(answers).toEqual(['canceled'])
    expect(mailed).toEqual([])
    expect((await row('emails', id)).status).toBe('canceled')
    expect(await row('held_emails', id)).toBeNull()
  })

  test.each(MOMENTS)('a move that lands after the schedule does %s on %s sends the email once, at its new time', async (after, collection) => {
    const { store, ports, clock, mailed, call, row, id } = await held()
    const later = clock.now + 2 * HOUR
    const racing = crossing(store, after, collection, () =>
      call('emails.update', { id, scheduledAt: new Date(later).toISOString() }),
    )
    await handOverHeldEmails(racing, ports)
    clock.now += 301_000
    await handOverHeldEmails(store, ports)
    expect(mailed).toEqual([])
    expect(await row('emails', id)).toMatchObject({ status: 'scheduled', scheduledAt: later })
    clock.now = later + 1
    await handOverHeldEmails(store, ports)
    expect(mailed.map((letter) => letter.to)).toEqual(['reader@example.net'])
    expect(await row('held_emails', id)).toBeNull()
  })

  test('a move that comes after the email went out is refused, and does not send it again', async () => {
    const { store, ports, clock, mailed, call, row, id } = await held()
    const racing = crossing(store, 'get', 'emails', () => handOverHeldEmails(store, ports))
    const later = new Date(clock.now + 2 * HOUR).toISOString()
    expect(await codeOf(call('emails.update', { id, scheduledAt: later }, racing))).toBe('email_not_scheduled')
    clock.now += 3 * HOUR
    await handOverHeldEmails(store, ports)
    expect(mailed).toHaveLength(1)
    expect((await row('emails', id)).status).toBe('queued')
  })

  const delivered = (at: number): DashboardEmailMove => ({
    id: 'evt_1',
    type: 'email.delivered',
    status: 'delivered',
    at,
    detail: '',
    recipients: 1,
  })

  test('what the platform says while an email is handed over is kept', async () => {
    const { store, ports, clock, during, row, id } = await held()
    during.act = async () => emailMoved(store, ports, await row('emails', id), delivered(clock.now))
    await handOverHeldEmails(store, ports)
    const kept = await row('emails', id)
    expect(kept.status).toBe('delivered')
    expect(kept.providerId).not.toBeNull()
    expect(await row('held_emails', id)).toBeNull()
  })

  test('two events of one email both stand, in whichever order they are written', async () => {
    const { store, ports, clock, row, id } = await held()
    await handOverHeldEmails(store, ports)
    const read = await row('emails', id)
    await emailMoved(store, ports, read, delivered(clock.now + 1))
    await emailMoved(store, ports, read, {
      ...delivered(clock.now),
      id: 'evt_0',
      type: 'email.sent',
      status: 'sent',
    })
    const kept = await row('emails', id)
    expect(kept.status).toBe('delivered')
    expect(kept.events.map((event: any) => event.type)).toEqual(expect.arrayContaining(['sent', 'delivered']))
  })

  test('an event about an email that is gone does not bring it back', async () => {
    const { store, ports, clock, workspaceId, row, id } = await held()
    await handOverHeldEmails(store, ports)
    const read = await row('emails', id)
    await store.removeWorkspace(workspaceId)
    expect(await emailMoved(store, ports, read, delivered(clock.now))).toBeNull()
    expect((await store.list('emails', { workspaceId, limit: 5, offset: 0 })).total).toBe(0)
  })

  test('a workspace closed while its email is handed over leaves nothing behind', async () => {
    const { store, ports, during, workspaceId } = await held()
    during.act = () => store.removeWorkspace(workspaceId)
    await handOverHeldEmails(store, ports)
    for (const collection of ['emails', 'held_emails'] as DashboardCollection[]) {
      expect((await store.list(collection, { workspaceId, limit: 5, offset: 0 })).total).toBe(0)
    }
  })

  test('a set-up of two-factor that is begun again does not switch off one that was just confirmed', async () => {
    const { store, ports, clock } = await worldOf(kind)
    const person = { id: 'user_test', email: 'owner@example.com' }
    const deps = { store, ports, secret: SECRET }
    const begun = await startTwoFactor(deps, person)
    const code = await totpCodeAt(begun!.secret, totpStepAt(clock.now))
    const racing = crossing(store, 'get', 'two_factors', async () => {
      expect(Array.isArray(await confirmTwoFactor(deps, person.id, code))).toBe(true)
    })
    expect(await startTwoFactor({ ...deps, store: racing }, person)).toBeNull()
    const kept: any = (await store.findMany('two_factors', 'id', person.id))[0]
    expect(kept.confirmedAt).not.toBeNull()
    expect(kept.backupCodes.length).toBeGreaterThan(0)
  })

  test('a code of an earlier set-up does not confirm the one begun meanwhile', async () => {
    const { store, ports, clock } = await worldOf(kind)
    const person = { id: 'user_test', email: 'owner@example.com' }
    const deps = { store, ports, secret: SECRET }
    const begun = await startTwoFactor(deps, person)
    const code = await totpCodeAt(begun!.secret, totpStepAt(clock.now))
    const racing = crossing(store, 'get', 'two_factors', async () => {
      clock.now += 1
      await startTwoFactor(deps, person)
    })
    expect(await confirmTwoFactor({ ...deps, store: racing }, person.id, code)).toBe('two_factor_setup_gone')
    const kept: any = (await store.findMany('two_factors', 'id', person.id))[0]
    expect(kept.confirmedAt).toBeNull()
  })

  test('of two retries that cross after the first try died, one sends and the other is told to wait', async () => {
    const { store, clock, mailed, call } = await worldOf(kind)
    const letter = { from: SENDER, to: 'grace@example.com', subject: 'Hello', text: 'Hi', idempotencyKey: 'order-1042' }
    const cutOff: DashboardStore = {
      ...store,
      put: async (collection, row) => (collection === 'idempotency' ? row : store.put(collection, row)),
    }
    await call('emails.send', letter, cutOff)
    expect(await codeOf(call('emails.send', letter))).toBe('idempotency_busy')
    clock.now += 61_000
    const answers: string[] = []
    const crossed = crossing(store, 'get', 'idempotency', async () => {
      answers.push(await codeOf(call('emails.send', letter)))
    })
    answers.push(await codeOf(call('emails.send', letter, crossed)))
    expect(answers).toEqual(['done', 'idempotency_busy'])
    expect(mailed).toHaveLength(2)
    expect(await codeOf(call('emails.send', letter))).toBe('done')
    expect(mailed).toHaveLength(2)
  })

  test('a key used again after its day is kept while its email is on the way', async () => {
    const { store, clock, mailed, during, call, workspaceId } = await worldOf(kind)
    const letter = { from: SENDER, to: 'grace@example.com', subject: 'Hello', text: 'Hi', idempotencyKey: 'daily-digest' }
    await call('emails.send', letter)
    clock.now += 25 * HOUR
    const kept: number[] = []
    during.act = async () => {
      await store.removeBefore('idempotency', clock.now - 24 * HOUR, 100)
      kept.push((await store.rows('idempotency', { workspaceId, limit: 5, offset: 0 })).length)
    }
    await call('emails.send', letter)
    expect(mailed).toHaveLength(2)
    expect(kept).toEqual([1])
  })
})
