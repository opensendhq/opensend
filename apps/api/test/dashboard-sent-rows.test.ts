import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from 'bun:test'
import {
  DASHBOARD_BODY_MAX,
  DASHBOARD_GLOBAL_SCOPE,
  DASHBOARD_ROLE_SCOPES,
} from '#api/constants/dashboard'
import { DASHBOARD_EMAIL_EVENTS_MAX } from '#api/constants/dashboard-emails'
import { DASHBOARD_PLATFORM_EVENTS } from '#api/constants/dashboard-platform'
import { advanceDueBroadcasts } from '#api/lib/dashboard/broadcast-send'
import { emailMoved } from '#api/lib/dashboard/email-move'
import { DashboardError } from '#api/lib/dashboard/errors'
import { memoryFiles } from '#api/lib/dashboard/files'
import { ensureHome } from '#api/lib/dashboard/membership'
import { runDashboardMethod } from '#api/lib/dashboard/method'
import { dashboardMethods } from '#api/lib/dashboard/methods'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { advanceSandbox } from '#api/lib/dashboard/sandbox'
import { signedWith } from '#api/lib/dashboard/seal'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { fakeImages } from '#api/testing/fake-images'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardContext,
  DashboardEmailRow,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'

const START = Date.UTC(2026, 11, 23, 9)
const SENDER = 'Acme <hello@mail.example.com>'
const SECRET = 'a-test-secret-of-thirty-two-characters'
const PICTURE = 'https://a.co'
const PERSON = { id: 'usr_ada', name: 'Ada Lovelace', email: 'ada@example.com', image: null }
const POISON = { a: `url(${PICTURE})`.repeat(29), b: '\u0001'.repeat(500) }

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(),
  d1: () => d1DashboardStore(sqliteD1()),
}

beforeEach(() => {
  spyOn(console, 'error').mockImplementation(() => undefined)
  spyOn(console, 'warn').mockImplementation(() => undefined)
})

afterEach(() => {
  mock.restore()
})

const worldOf = async (kind: string) => {
  const store = STORES[kind]!()
  const clock = { now: START }
  const mailed: string[] = []
  const agreed = async () => ({ accepted: true, detail: '', providerId: null })
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    now: () => clock.now,
    apiUrl: 'https://api.example.com',
    files: memoryFiles(),
    download: fakeImages().download,
    sign: (value) => signedWith(SECRET, value),
    deliver: async ({ email }) => {
      mailed.push(...email.to)
      return { accepted: true, detail: '', providerId: `p_${email.id}` }
    },
    deliverMany: async (letters) =>
      letters.map(({ email }) => {
        mailed.push(...email.to)
        return { accepted: true, detail: '', providerId: `p_${email.id}` }
      }),
    scheduling: { cancel: agreed, move: agreed },
  }
  const workspaceId = await ensureHome(store, ports, PERSON)
  await store.put('domains', {
    id: 'dom_mail',
    workspaceId,
    createdAt: START,
    updatedAt: START,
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
  const context: DashboardContext = {
    store,
    ports,
    actor: {
      kind: 'session',
      workspaceId,
      userId: PERSON.id,
      keyId: null,
      name: PERSON.name,
      email: PERSON.email,
      image: null,
      role: 'owner',
      scopes: DASHBOARD_ROLE_SCOPES.owner,
      domainId: null,
      mode: 'live',
    },
  }
  const call = async (name: string, input: Record<string, unknown>): Promise<any> => {
    const method = dashboardMethods().find((entry) => entry.name === name)
    if (!method) throw new Error(`there is no method ${name}`)
    return runDashboardMethod(method, context, input)
  }
  const workspace = async () => (await store.get('workspaces', workspaceId, workspaceId))!
  const emails = async () => (await store.list('emails', { workspaceId, limit: 200, offset: 0 })).rows
  const readers = async (count: number): Promise<string> => {
    const audience = await call('audiences.create', { name: 'Readers' })
    for (let index = 0; index < count; index += 1) {
      await call('contacts.create', { email: `person${index}@example.net`, audienceIds: [audience.id] })
    }
    return audience.id
  }
  return { store, ports, clock, mailed, workspaceId, call, workspace, emails, readers }
}

const codeOf = async (asked: Promise<unknown>): Promise<string> => {
  try {
    await asked
    return 'done'
  } catch (error) {
    return error instanceof DashboardError ? error.code : String(error)
  }
}

const letterTo = (to: string) => ({ from: SENDER, to, subject: 'Hello', text: 'Hi' })

describe.each(Object.keys(STORES))('mail that left is counted, on the %s store', (kind) => {
  test('an address no server could take is refused before anything leaves', async () => {
    const { call, mailed, workspace } = await worldOf(kind)
    const endless = `delivered+${'a'.repeat(2_000_000)}@opensend.test`
    expect(await codeOf(call('emails.batch', { emails: [letterTo(endless), letterTo('grace@example.net')] }))).toBe('validation_error')
    expect(await codeOf(call('emails.send', letterTo(endless)))).toBe('validation_error')
    const longest = `${'a'.repeat(242)}@example.net`
    expect(longest).toHaveLength(254)
    expect(await codeOf(call('emails.send', letterTo(`a${longest}`)))).toBe('validation_error')
    expect(mailed).toEqual([])
    expect(await codeOf(call('emails.send', letterTo(longest)))).toBe('done')
    expect((await workspace()).usage.transactional).toBe(1)
  })

  test('a letter that outgrows the database with the addresses of its pictures is refused before it leaves', async () => {
    const { call, mailed, workspace, emails } = await worldOf(kind)
    expect((await call('images.add', { url: PICTURE })).status).toBe('ready')
    const heavy = {
      ...letterTo('grace@example.net'),
      text: '\u0001'.repeat(DASHBOARD_BODY_MAX),
      html: `<style>${`url(${PICTURE})`.repeat(11_000)}</style>`,
    }
    expect(await codeOf(call('emails.send', heavy))).toBe('send_refused')
    expect(mailed).toEqual([])
    expect(await emails()).toEqual([])
    expect((await workspace()).usage.transactional ?? 0).toBe(0)
    expect(await codeOf(call('emails.send', { ...heavy, text: 'Hi' }))).toBe('done')
    expect(mailed).toEqual(['grace@example.net'])
  })

  test('one letter that outgrows the database never hides the others of its broadcast', async () => {
    const world = await worldOf(kind)
    const { call, store, ports, clock, mailed } = world
    expect((await call('images.add', { url: PICTURE })).status).toBe('ready')
    await call('contactProperties.create', { key: 'a', type: 'string' })
    await call('contactProperties.create', { key: 'b', type: 'string' })
    const audienceId = await world.readers(24)
    await call('contacts.create', { email: 'delivered@opensend.test', audienceIds: [audienceId], properties: POISON })
    const { id } = await call('broadcasts.create', {
      name: 'News',
      subject: 'Hello',
      from: SENDER,
      audienceId,
      html: `<p>News</p><style>${'{{a}}'.repeat(238)}</style>${'{{b}}'.repeat(545)}`,
    })
    await call('broadcasts.send', { id })
    for (let minute = 0; minute < 3; minute += 1) {
      clock.now += 60_000
      await advanceDueBroadcasts(store, ports)
    }
    expect(mailed.toSorted()).toEqual(Array.from({ length: 24 }, (_, index) => `person${index}@example.net`).toSorted())
    expect(await store.get('broadcasts', world.workspaceId, id)).toMatchObject({ status: 'sent', recipients: 24, failed: 1 })
    expect((await world.emails()).filter((row) => row.broadcastId === id)).toHaveLength(24)
    expect((await world.workspace()).usage.marketing).toBe(24)
  })

  test('a batch the database could not take whole is stored one by one, and what stays out is counted too', async () => {
    const { call, store, mailed, workspace, emails } = await worldOf(kind)
    const [many, one] = [store.insertMany.bind(store), store.insert.bind(store)]
    store.insertMany = (async (...asked: Parameters<typeof many>) => {
      if (asked[0] === 'emails') throw new Error('too big')
      return many(...asked)
    }) as typeof store.insertMany
    const people = ['a@example.net', 'b@example.net', 'c@example.net']
    expect(await codeOf(call('emails.batch', { emails: people.map(letterTo) }))).toBe('done')
    expect((await emails()).flatMap((row) => row.to).toSorted()).toEqual(people)
    expect((await workspace()).usage.transactional).toBe(3)
    store.insert = (async (...asked: Parameters<typeof one>) => {
      if (asked[0] === 'emails' && (asked[1] as DashboardEmailRow).to.includes('b@example.net')) {
        throw new Error('still too big')
      }
      return one(...asked)
    }) as typeof store.insert
    const partly = await call('emails.batch', { emails: people.map(letterTo) })
    expect(partly.data.map((item: { error: unknown }) => item.error)).toEqual([null, null, null])
    expect(await emails()).toHaveLength(5)
    expect((await workspace()).usage.transactional).toBe(6)
    expect(await codeOf(call('emails.batch', { emails: [letterTo('b@example.net')] }))).not.toBe('done')
    expect(mailed).toHaveLength(7)
    expect((await workspace()).usage.transactional).toBe(7)
  })

  test('somebody whose email can never be stored is counted once and given up in the end', async () => {
    const world = await worldOf(kind)
    const { call, store, ports, clock, mailed } = world
    const audienceId = await world.readers(3)
    const [many, one] = [store.insertMany.bind(store), store.insert.bind(store)]
    const unstorable = (row: DashboardEmailRow): boolean => row.to.includes('person1@example.net')
    store.insertMany = (async (...asked: Parameters<typeof many>) => {
      if (asked[0] === 'emails' && (asked[1] as DashboardEmailRow[]).some(unstorable)) throw new Error('no')
      return many(...asked)
    }) as typeof store.insertMany
    store.insert = (async (...asked: Parameters<typeof one>) => {
      if (asked[0] === 'emails' && unstorable(asked[1] as DashboardEmailRow)) throw new Error('no')
      return one(...asked)
    }) as typeof store.insert
    const { id } = await call('broadcasts.create', { name: 'News', subject: 'Hello', from: SENDER, audienceId, html: '<p>News</p>' })
    await call('broadcasts.send', { id })
    for (let hour = 0; hour < 26; hour += 1) {
      const before = mailed.length
      clock.now += 3_600_000
      await advanceDueBroadcasts(store, ports)
      expect(mailed.length - before).toBeLessThanOrEqual(1)
    }
    expect(await store.get('broadcasts', world.workspaceId, id)).toMatchObject({ status: 'sent', recipients: 2, failed: 1 })
    expect(mailed.filter((address) => address !== 'person1@example.net').toSorted()).toEqual(['person0@example.net', 'person2@example.net'])
    expect((await world.workspace()).usage.marketing).toBe(3)
  })

  test('a mail that is opened again and again stops growing, and what matters still lands', async () => {
    const { call, store, ports, workspaceId } = await worldOf(kind)
    const { id } = await call('emails.send', letterTo('grace@example.net'))
    const heard = async (index: number, type: string, status: DashboardEmailRow['status']) => {
      const row = (await store.get('emails', workspaceId, id))!
      await emailMoved(store, ports, row, { id: `evt_${index}`, type, status, at: START + index, detail: '', recipients: 1 })
    }
    for (let index = 0; index < DASHBOARD_EMAIL_EVENTS_MAX + 20; index += 1) {
      await heard(index, DASHBOARD_PLATFORM_EVENTS.EMAIL_OPENED, 'opened')
    }
    const opened = (await store.get('emails', workspaceId, id))!
    expect(opened.events).toHaveLength(DASHBOARD_EMAIL_EVENTS_MAX)
    await heard(999, DASHBOARD_PLATFORM_EVENTS.EMAIL_COMPLAINED, 'complained')
    const complained = (await store.get('emails', workspaceId, id))!
    expect(complained.status).toBe('complained')
    expect(complained.events.at(-1)?.type).toBe('complained')
  })

  test('a test email whose end fails holds up nobody behind it', async () => {
    const { call, store, ports, clock, workspaceId } = await worldOf(kind)
    const later = new Date(START + 60_000).toISOString()
    const ids: string[] = []
    for (const name of ['delivered+first', 'delivered+second', 'delivered+third']) {
      ids.push((await call('emails.send', { ...letterTo(`${name}@opensend.test`), scheduledAt: later })).id)
    }
    clock.now = START + 120_000
    const read = store.get.bind(store)
    store.get = (async (...asked: Parameters<typeof read>) => {
      if (asked[0] === 'emails' && asked[2] === ids[0]) throw new Error('unreadable')
      return read(...asked)
    }) as typeof store.get
    await advanceSandbox(store, ports)
    store.get = read
    const statuses = await Promise.all(ids.map(async (id) => (await store.get('emails', workspaceId, id))!.status))
    expect(statuses.slice(1)).toEqual(['delivered', 'delivered'])
    expect(statuses[0]).toBe('scheduled')
  })
})

describe.each(Object.keys(STORES))('what a month used, on the %s store', (kind) => {
  const used = async () => {
    const world = await worldOf(kind)
    const { store, workspaceId, workspace, call } = world
    await store.adjust('workspaces', workspaceId, workspaceId, {
      at: START,
      add: { 'usage.transactional': 100, 'usage.test': 40, 'usage.text': 9_000 },
    })
    expect(await codeOf(call('emails.send', letterTo('grace@example.net')))).toBe('email_limit')
    return { ...world, name: (await workspace()).name }
  }

  test('stays used when the free workspace is closed and opened again, until the month turns', async () => {
    const { store, ports, clock, workspaceId, call, name, mailed } = await used()
    const domain = (await store.get('domains', workspaceId, 'dom_mail'))!
    await call('workspace.close', { confirm: name })
    expect(await store.get('workspaces', workspaceId, workspaceId)).toBeNull()
    expect(await ensureHome(store, ports, PERSON)).toBe(workspaceId)
    const again = (await store.get('workspaces', workspaceId, workspaceId))!
    expect(again.usage).toMatchObject({ transactional: 100, test: 40, text: 9_000 })
    await store.put('domains', domain)
    expect(await codeOf(call('emails.send', letterTo('grace@example.net')))).toBe('email_limit')
    await store.adjust('workspaces', workspaceId, workspaceId, { at: START, add: { 'usage.received': 3 } })
    await call('workspace.close', { confirm: name })
    const { id } = await call('workspace.create', { name: 'Another' })
    expect((await store.get('workspaces', id, id))!.usage).toMatchObject({ transactional: 100, received: 3 })
    clock.now = Date.UTC(2027, 0, 1, 1)
    await store.removeWorkspace(id)
    expect(await ensureHome(store, ports, PERSON)).toBe(workspaceId)
    expect((await store.get('workspaces', workspaceId, workspaceId))!.usage.transactional ?? 0).toBe(0)
    await store.put('domains', domain)
    expect(await codeOf(call('emails.send', letterTo('grace@example.net')))).toBe('done')
    expect(mailed).toEqual(['grace@example.net'])
  })

  test('names nobody where it is kept', async () => {
    const { store, call, name } = await used()
    const kept = async () =>
      (await store.list('throttles', { workspaceId: DASHBOARD_GLOBAL_SCOPE, limit: 50, offset: 0 })).rows.filter((row) => row.usage)
    await call('workspace.close', { confirm: name })
    const [row, ...others] = await kept()
    expect(others).toEqual([])
    expect(JSON.stringify(row)).not.toContain(PERSON.id)
    expect(JSON.stringify(row)).not.toContain(PERSON.email)
    expect(row!.createdAt).toBe(Date.UTC(2027, 0, 1))
  })
})
