import { beforeEach, describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_BROADCAST_ASIDE_GROUPS,
  DASHBOARD_BROADCAST_CHUNK,
  DASHBOARD_BROADCAST_LANES,
  DASHBOARD_BROADCAST_LEASE_MS,
  DASHBOARD_BROADCAST_PAGES,
  DASHBOARD_BROADCAST_ROUNDS_MS,
  DASHBOARD_BROADCAST_SENDER_GONE,
} from '#api/constants/dashboard-broadcasts'
import { DASHBOARD_LIMIT_LOOK_MS, DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import { dashboardMembershipId } from '#api/constants/dashboard-people'
import { fillPath } from '#api/constants/paths'
import { advanceDueBroadcasts } from '#api/lib/dashboard/broadcast-send'
import { dashboardPlatform } from '#api/lib/dashboard/platform'
import { dashboardPorts, platformPortsOf } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { settleBillingChange } from '#api/lib/dashboard/workspace-orders'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { fakePlatform } from '#api/testing/fake-platform'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardBroadcastRow, DashboardEnv, DashboardPorts, DashboardSeed, DashboardStore } from '#api/types/interfaces/dashboard'

const ORIGIN = 'http://localhost'
const OWNER = 'nm_live_owner'
const WORKSPACE = 'ws_demo'
const NOW = Date.UTC(2026, 10, 27, 10, 0, 0)
const NEXT_MONTH = Date.UTC(2026, 11, 1)
const MINUTE = 60_000
const DAY = 86_400_000
const SENDER = 'Acme <hello@mail.example.com>'
const STARTER = DASHBOARD_PLANS.starter.limits.marketing!
const ROUND = DASHBOARD_BROADCAST_CHUNK * DASHBOARD_BROADCAST_LANES
const ENV: DashboardEnv = {
  DASHBOARD_DEMO: 'on',
  COOKIE_DOMAIN: 'localhost',
  NEXTMAIL_API_KEY: OWNER,
  NEXTMAIL_API_URL: 'https://platform.test',
  API_URL: 'https://api.opensend.test',
  AUTH_SECRET: 'a secret that is long enough to seal with',
}

const STORES: Record<string, (seed: DashboardSeed) => DashboardStore> = {
  memory: (seed) => memoryDashboardStore(seed),
  d1: (seed) => d1DashboardStore(sqliteD1(), () => seed),
}

let makeStore = STORES.memory!

const world = (used = 0, planId = 'starter') => {
  const seed = demoSeed(NOW)
  const store = makeStore({
    rows: { members: seed.rows.members, domains: seed.rows.domains },
    workspace: {
      ...seed.workspace,
      plan: { id: planId, name: '', limits: {}, renewsAt: NEXT_MONTH, interval: 'month', paidUntil: NOW + 20 * DAY },
      usage: { marketing: used },
    },
  })
  const api = fakePlatform(OWNER, Date.now)
  const clock = { now: NOW }
  const line = { sends: 0, lostAnswer: 0, cutFrom: 0, never: '', during: async () => {} }
  const fetcher = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = new Request(input, init)
    const sends = request.method === 'POST' && new URL(request.url).pathname.endsWith(API_PATHS.EMAILS)
    if (!sends) return api.fetcher(request)
    line.sends += 1
    const turn = line.sends
    if (line.cutFrom > 0 && turn >= line.cutFrom) throw new TypeError('the line was cut')
    if (line.never && (await request.clone().text()).includes(`"${line.never}"`)) throw new TypeError('never taken')
    const answer = await api.fetcher(request)
    if (turn === line.lostAnswer) throw new TypeError('the answer was lost')
    await line.during()
    return answer
  }) as typeof fetch
  const base: DashboardPorts = { ...dashboardPorts(), now: () => clock.now }
  const platform = dashboardPlatform(ENV, store, base, { fetcher, maxRetries: 0 })
  const ports: DashboardPorts = {
    ...base,
    ...platformPortsOf(platform, ENV),
    apiUrl: ENV.API_URL ?? null,
    sign: (value) => signedWith(ENV.AUTH_SECRET ?? '', value),
  }
  const app = dashboardGroupApp({ store: () => store, ports: () => ports, auth: () => null, platform: () => platform })
  const call = async (method: string, path: string, body?: unknown) => {
    const answer = await app.fetch(
      new Request(`${ORIGIN}${path}`, {
        method,
        headers: body === undefined ? {} : { 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      ENV,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  const readers = async (count: number, more: Record<string, unknown> = {}) => {
    await platform!.keyFor(WORKSPACE)
    const audience = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Readers' })).body
    const people = new Map<string, string>()
    for (let index = 0; index < count; index += 1) {
      const email = `r${index}@example.com`
      const made = await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email, firstName: `R${index}`, audienceIds: [audience.id], ...more })
      people.set(email, made.body.id)
    }
    return { audienceId: audience.id as string, people }
  }
  const edited = (id: string, body: Record<string, unknown>) =>
    call('PATCH', fillPath(API_PATHS.DASHBOARD_CONTACT, { id }), body)
  const drafted = async (audienceId: string, more: Record<string, unknown> = {}) =>
    (await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'News', subject: 'News for {{first_name}}', from: SENDER, audienceId, html: '<p>News</p>', ...more })).body.id as string
  const sent = (id: string, scheduledAt?: number) =>
    call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id }), scheduledAt ? { scheduledAt: new Date(scheduledAt).toISOString() } : {})
  const read = async (id: string) => (await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id }))).body
  const mailed = () => api.state.emails.map((each) => (each.body.to as string[])[0]!)
  const tick = async (passes = MINUTE) => {
    clock.now += passes
    return advanceDueBroadcasts(store, ports)
  }
  const ticks = async (count: number, passes = MINUTE) => {
    for (let turn = 0; turn < count; turn += 1) await tick(passes)
  }
  const used_ = async () => (await store.get('workspaces', WORKSPACE, WORKSPACE))!.usage.marketing
  const slow = () => {
    const { deliverMany } = ports
    ports.deliverMany = async (...given) => {
      clock.now += DASHBOARD_BROADCAST_ROUNDS_MS
      return deliverMany!(...given)
    }
  }
  return { store, ports, api, clock, line, call, readers, edited, drafted, sent, read, mailed, tick, ticks, used: used_, slow }
}

const twiceIn = (mails: string[]): string[] => mails.filter((mail, index) => mails.indexOf(mail) !== index)

describe.each(Object.keys(STORES))('a broadcast on its way, on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('reads, changes and sends one the version before wrote', async () => {
    const { store, call, readers, drafted, sent, read, mailed } = world()
    const { audienceId } = await readers(3)
    const id = await drafted(audienceId)
    const { pausedReason, pausedDetail, failedDetail, going, aside, after, dueAt, ...before } = (await store.get('broadcasts', WORKSPACE, id))!
    expect({ pausedReason, pausedDetail, failedDetail, going, aside, after, dueAt }).toEqual({ pausedReason: null, pausedDetail: '', failedDetail: '', going: [], aside: {}, after: null, dueAt: null })
    await store.remove('broadcasts', WORKSPACE, id)
    await store.insert('broadcasts', before as unknown as DashboardBroadcastRow)
    expect(await read(id)).toMatchObject({ status: 'draft', pausedReason: null, pausedDetail: '', failedDetail: '' })
    expect((await call('GET', API_PATHS.DASHBOARD_BROADCASTS)).body.data).toMatchObject([{ id, pausedReason: null }])
    expect((await call('PATCH', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id }), { name: 'Later news' })).status).toBe(200)
    expect((await sent(id)).body).toMatchObject({ status: 'sent', recipients: 3, pausedReason: null })
    expect(mailed()).toHaveLength(3)
  })

  test('reaches everybody once, while readers leave and come back', async () => {
    const { readers, edited, drafted, sent, read, mailed, tick, used } = world()
    const { audienceId, people } = await readers(90)
    const id = await drafted(audienceId)
    expect((await sent(id)).body).toMatchObject({ status: 'sending', recipients: DASHBOARD_BROADCAST_CHUNK })
    const had = mailed()
    const waiting = [...people.keys()].filter((email) => !had.includes(email))
    const left = [...had.slice(0, 5), ...waiting.slice(0, 7)]
    for (const email of left) await edited(people.get(email)!, { status: 'unsubscribed' })
    for (const email of had.slice(0, 5)) await edited(people.get(email)!, { status: 'subscribed' })
    expect(await tick()).toBe(1)
    const all = mailed()
    expect(twiceIn(all)).toEqual([])
    expect(new Set(all)).toEqual(new Set([...people.keys()].filter((email) => !waiting.slice(0, 7).includes(email))))
    expect(await read(id)).toMatchObject({ status: 'sent', recipients: 83, failed: 0, pausedReason: null })
    expect(await used()).toBe(83)
    expect(await tick()).toBe(0)
  })

  test('sends several groups at once, and starts no new round after half a minute', async () => {
    const { readers, drafted, sent, read, tick, slow, clock } = world()
    const { audienceId } = await readers(ROUND + 40)
    const id = await drafted(audienceId)
    await sent(id, NOW + DAY)
    clock.now = NOW + DAY
    slow()
    await tick()
    expect(await read(id)).toMatchObject({ status: 'sending', recipients: ROUND })
    await tick()
    expect(await read(id)).toMatchObject({ status: 'sent', recipients: ROUND + 40 })
  })

  test('loses nobody and mails nobody twice when the service is cut off in the middle', async () => {
    const { readers, edited, drafted, sent, read, mailed, tick, line, used } = world()
    const { audienceId, people } = await readers(20)
    const id = await drafted(audienceId)
    line.lostAnswer = 8
    line.cutFrom = 9
    expect((await sent(id)).body).toMatchObject({ status: 'sending', recipients: 7, failed: 0 })
    expect(mailed()).toHaveLength(8)
    expect(await used()).toBe(7)
    await tick()
    expect(mailed()).toHaveLength(8)
    expect(await read(id)).toMatchObject({ status: 'sending', recipients: 7, failed: 0 })
    const leaver = [...people.keys()].find((email) => !mailed().includes(email))!
    await edited(people.get(leaver)!, { status: 'unsubscribed' })
    line.lostAnswer = 0
    line.cutFrom = 0
    await tick()
    expect(twiceIn(mailed())).toEqual([])
    expect(new Set(mailed())).toEqual(new Set([...people.keys()].filter((email) => email !== leaver)))
    expect(await read(id)).toMatchObject({ status: 'sent', recipients: 19, failed: 0 })
    expect(await used()).toBe(19)
  })

  test('counts an email the service had taken, though the reader has another name by now', async () => {
    const { readers, edited, drafted, sent, read, mailed, tick, line } = world()
    const { audienceId, people } = await readers(3)
    const id = await drafted(audienceId)
    line.lostAnswer = 2
    await sent(id)
    const [, second] = mailed()
    expect(await read(id)).toMatchObject({ status: 'sending', recipients: 1 })
    await edited(people.get(second!)!, { firstName: 'Ada' })
    await tick()
    expect(mailed()).toHaveLength(3)
    expect(twiceIn(mailed())).toEqual([])
    expect(await read(id)).toMatchObject({ status: 'sent', recipients: 3, failed: 0 })
  })

  test('goes on without somebody the service does not take, and asks for them again at the end', async () => {
    const { store, readers, drafted, sent, read, mailed, ticks, line, used, clock } = world()
    const { audienceId, people } = await readers(ROUND + 40)
    const id = await drafted(audienceId)
    const never = [...people.keys()][7]!
    line.never = never
    await sent(id, NOW + DAY)
    clock.now = NOW + DAY
    await ticks(4)
    expect(twiceIn(mailed())).toEqual([])
    expect(new Set(mailed())).toEqual(new Set([...people.keys()].filter((email) => email !== never)))
    expect(await read(id)).toMatchObject({ status: 'sending', recipients: ROUND + 39, failed: 0 })
    expect(await store.get('broadcasts', WORKSPACE, id)).toMatchObject({ going: [], aside: { [people.get(never)!]: expect.any(Number) } })
    expect(await used()).toBe(ROUND + 39)
    const { sends } = line
    await ticks(3)
    expect(line.sends).toBe(sends + 3)
    line.never = ''
    await ticks(1)
    expect(twiceIn(mailed())).toEqual([])
    expect(new Set(mailed())).toEqual(new Set(people.keys()))
    expect(await read(id)).toMatchObject({ status: 'sent', recipients: ROUND + 40, failed: 0 })
  })

  test('gives up on nobody while its workspace cannot be connected, however many days that lasts', async () => {
    const outages: ((api: ReturnType<typeof fakePlatform>, isOut: boolean) => void)[] = [
      ({ state }, isOut) => {
        state.down = isOut
      },
      ({ state }, isOut) => {
        state.refuseProfiles = isOut ? { status: 403, code: 'workspace_limit', message: 'No more workspaces.' } : null
      },
    ]
    for (const outage of outages) {
      const { api, store, readers, drafted, sent, read, mailed, ticks } = world()
      const { audienceId, people } = await readers(3)
      const id = await drafted(audienceId)
      await store.remove('platform_links', WORKSPACE, 'link')
      outage(api, true)
      expect((await sent(id)).body).toMatchObject({ status: 'sending', recipients: 0, failed: 0 })
      await ticks(3, DAY)
      expect(await read(id)).toMatchObject({ status: 'sending', recipients: 0, failed: 0 })
      outage(api, false)
      await ticks(2, DAY)
      expect(await read(id)).toMatchObject({ status: 'sent', recipients: 3, failed: 0 })
      expect(mailed().toSorted()).toEqual([...people.keys()].toSorted())
    }
  })

  test('counts somebody as not sent when the service did not take them for a day', async () => {
    const { store, readers, drafted, sent, read, mailed, tick, ticks, line, used } = world()
    const { audienceId, people } = await readers(30)
    const id = await drafted(audienceId)
    line.never = [...people.keys()][3]!
    await sent(id)
    await ticks(4)
    expect(await read(id)).toMatchObject({ status: 'sending', recipients: 29, failed: 0 })
    await tick(DAY)
    expect(await read(id)).toMatchObject({ status: 'sent', recipients: 29, failed: 1 })
    expect(await store.get('broadcasts', WORKSPACE, id)).toMatchObject({ going: [], aside: {}, dueAt: null })
    expect(mailed()).toHaveLength(29)
    expect(await used()).toBe(29)
    expect(await tick()).toBe(0)
  })

  test('waits for a domain that lost its verification, and reaches everybody once it is back', async () => {
    const { store, clock, readers, drafted, sent, read, mailed, tick } = world()
    const { audienceId } = await readers(ROUND + 10)
    const [domain] = (await store.list('domains', { workspaceId: WORKSPACE, filters: { name: 'mail.example.com' }, limit: 1, offset: 0 })).rows
    const turned = (status: string) =>
      store.adjust('domains', WORKSPACE, domain!.id, { at: clock.now, set: { status } })
    const later = await drafted(audienceId)
    await sent(later, NOW + 10 * MINUTE)
    const going = await drafted(audienceId)
    await sent(going)
    const begun = { status: 'sending', recipients: DASHBOARD_BROADCAST_CHUNK, failed: 0 }
    expect(await read(going)).toMatchObject(begun)
    await turned('pending')
    await tick(10 * MINUTE)
    expect(await read(going)).toMatchObject({ ...begun, pausedReason: 'sender' })
    expect(await read(later)).toMatchObject({ status: 'scheduled', pausedReason: 'sender' })
    expect(await tick()).toBe(0)
    expect(await tick(5 * MINUTE)).toBe(2)
    await turned('verified')
    await tick(5 * MINUTE)
    await tick()
    for (const id of [going, later]) {
      expect(await read(id)).toMatchObject({ status: 'sent', recipients: ROUND + 10, failed: 0, pausedReason: null })
      expect(await store.get('broadcasts', WORKSPACE, id)).toMatchObject({ unverifiedSince: null })
    }
    expect(mailed()).toHaveLength(2 * (ROUND + 10))
  })

  test('counts whoever is left as not sent once its domain was unverified for a day, and at once when it is gone', async () => {
    const { store, clock, readers, drafted, sent, read, mailed, tick } = world()
    const { audienceId } = await readers(10)
    const [domain] = (await store.list('domains', { workspaceId: WORKSPACE, filters: { name: 'mail.example.com' }, limit: 1, offset: 0 })).rows
    const id = await drafted(audienceId)
    await sent(id, NOW + MINUTE)
    await store.adjust('domains', WORKSPACE, domain!.id, { at: clock.now, set: { status: 'pending' } })
    await tick()
    await tick(DAY - MINUTE)
    expect(await read(id)).toMatchObject({ status: 'scheduled' })
    await tick(6 * MINUTE)
    const unsent = { status: 'sent', recipients: 0, failed: 10, failedDetail: DASHBOARD_BROADCAST_SENDER_GONE }
    expect(await read(id)).toMatchObject(unsent)

    await store.adjust('domains', WORKSPACE, domain!.id, { at: clock.now, set: { status: 'verified' } })
    const next = await drafted(audienceId)
    await sent(next, clock.now + MINUTE)
    await store.remove('domains', WORKSPACE, domain!.id)
    await tick(2 * MINUTE)
    expect(await read(next)).toMatchObject(unsent)
    expect(mailed()).toEqual([])
  })

  test('a group that had to be cut because its letters are large costs no turn of its minute', async () => {
    const { ports, readers, drafted, sent, read, mailed, tick } = world()
    const groups: number[] = []
    const { deliverMany } = ports
    ports.deliverMany = async (letters, tracking) => {
      groups.push(letters.length)
      return deliverMany!(letters, tracking)
    }
    const { audienceId } = await readers(2 * DASHBOARD_BROADCAST_CHUNK)
    const ids: string[] = []
    for (let index = 0; index < DASHBOARD_BROADCAST_LANES; index += 1) {
      ids.push(await drafted(audienceId, { subject: 'News', html: 'x'.repeat(150_000) }))
      await sent(ids.at(-1)!, NOW + MINUTE)
    }
    await tick(MINUTE)
    for (const id of ids) {
      expect(await read(id)).toMatchObject({ recipients: 2 * DASHBOARD_BROADCAST_CHUNK, failed: 0 })
    }
    await tick(MINUTE)
    for (const id of ids) expect((await read(id)).status).toBe('sent')
    expect(Math.max(...groups)).toBeLessThan(DASHBOARD_BROADCAST_CHUNK)
    expect(mailed()).toHaveLength(2 * DASHBOARD_BROADCAST_CHUNK * DASHBOARD_BROADCAST_LANES)
  })

  test('forgets somebody it set aside who has left since', async () => {
    const { readers, edited, drafted, sent, read, mailed, ticks, line } = world()
    const { audienceId, people } = await readers(3)
    const id = await drafted(audienceId)
    const never = [...people.keys()][1]!
    line.never = never
    await sent(id)
    await ticks(3)
    expect(await read(id)).toMatchObject({ status: 'sending', recipients: 2 })
    line.never = ''
    await edited(people.get(never)!, { status: 'unsubscribed' })
    await ticks(1)
    expect(await read(id)).toMatchObject({ status: 'sent', recipients: 2, failed: 0 })
    expect(mailed()).toHaveLength(2)
  })

  test('gives up on nobody while others wait for their turn, however long the service is away', async () => {
    const { readers, drafted, sent, read, mailed, ticks, line, clock } = world()
    const { audienceId, people } = await readers(ROUND + 40)
    const id = await drafted(audienceId)
    await sent(id, NOW + DAY)
    clock.now = NOW + DAY
    line.cutFrom = 1
    await ticks(12, DAY / 4)
    expect(mailed()).toHaveLength(0)
    expect(await read(id)).toMatchObject({ status: 'sending', recipients: 0, failed: 0 })
    line.cutFrom = 0
    await ticks(2)
    expect(twiceIn(mailed())).toEqual([])
    expect(new Set(mailed())).toEqual(new Set(people.keys()))
    expect(await read(id)).toMatchObject({ status: 'sent', recipients: ROUND + 40, failed: 0 })
  })

  test('sets no more than a few hundred aside, and keeps them while others wait for their turn', async () => {
    const { store, readers, drafted, sent, read, mailed, ticks, line, clock } = world()
    const { audienceId, people } = await readers(DASHBOARD_BROADCAST_CHUNK * 4)
    const id = await drafted(audienceId)
    const full = DASHBOARD_BROADCAST_CHUNK * DASHBOARD_BROADCAST_ASIDE_GROUPS
    const [longAgo] = people.values()
    const left = Array.from({ length: full - 1 }, (_, index) => `ctc_gone${index}`)
    await sent(id, NOW + DAY)
    await store.amend('broadcasts', WORKSPACE, id, {
      at: NOW,
      set: { aside: Object.fromEntries([longAgo!, ...left].map((each) => [each, NOW - DAY])) },
    })
    clock.now = NOW + DAY
    line.cutFrom = 1
    await ticks(1)
    const { aside, failed } = (await store.get('broadcasts', WORKSPACE, id))!
    expect(Object.keys(aside).length).toBeLessThan(full)
    expect({ since: aside[longAgo!], failed }).toEqual({ since: NOW - DAY, failed: 0 })
    line.cutFrom = 0
    await ticks(2)
    expect(new Set(mailed())).toEqual(new Set(people.keys()))
    expect(await read(id)).toMatchObject({ status: 'sent', recipients: people.size, failed: 0 })
  })

  test('looks past many who do not get its topic, a few pages at a time', async () => {
    const { store, call, readers, edited, drafted, sent, read, mailed, tick } = world()
    const topic = (await call('POST', API_PATHS.DASHBOARD_TOPICS, { name: 'Launches', defaultSubscription: 'opt_out' })).body
    const looked = DASHBOARD_BROADCAST_CHUNK * DASHBOARD_BROADCAST_PAGES
    const { audienceId } = await readers(looked + 5)
    const members = await store.walk('memberships', { workspaceId: WORKSPACE, prefix: dashboardMembershipId(audienceId, ''), after: null, limit: looked * 2 })
    const chose = members.slice(-2).map((member) => member.contactId)
    for (const each of chose) await edited(each, { topics: { [topic.id]: 'opt_in' } })
    const id = await drafted(audienceId, { topicId: topic.id })
    expect((await sent(id)).body).toMatchObject({ status: 'sending', recipients: 0 })
    expect((await store.get('broadcasts', WORKSPACE, id))!.after).toBe(members[looked - 1]!.id)
    await tick()
    expect(await read(id)).toMatchObject({ status: 'sent', recipients: 2 })
    expect(mailed()).toHaveLength(2)
  })

  test('mails nobody twice when a second run starts before a slow one ended', async () => {
    const { store, ports, readers, drafted, sent, read, mailed, clock, line, used } = world()
    const { audienceId, people } = await readers(60)
    const id = await drafted(audienceId)
    await sent(id, NOW + DAY)
    clock.now = NOW + DAY
    const second = { begun: false }
    line.during = async () => {
      if (second.begun) return
      second.begun = true
      expect(await advanceDueBroadcasts(store, ports)).toBe(0)
      clock.now += DASHBOARD_BROADCAST_LEASE_MS + MINUTE
      expect(await advanceDueBroadcasts(store, ports)).toBe(1)
    }
    await advanceDueBroadcasts(store, ports)
    expect(second.begun).toBe(true)
    expect(twiceIn(mailed())).toEqual([])
    expect(new Set(mailed())).toEqual(new Set(people.keys()))
    expect(await read(id)).toMatchObject({ status: 'sent', recipients: 60, failed: 0 })
    expect(await used()).toBe(60)
    expect((await store.list('emails', { workspaceId: WORKSPACE, limit: 1, offset: 0 })).total).toBe(60)
  })
})

describe.each(Object.keys(STORES))('a broadcast at the limit, on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  const heldAt = async (left: number, count: number) => {
    const held = world()
    const { audienceId, people } = await held.readers(count)
    const id = await held.drafted(audienceId)
    await held.sent(id, NOW + DAY)
    await held.store.adjust('workspaces', WORKSPACE, WORKSPACE, { at: NOW, add: { 'usage.marketing': STARTER - left } })
    held.clock.now = NOW + DAY
    await held.tick()
    return { ...held, id, people }
  }

  test('sends what is left, says why it waits and goes on by itself when the month turns', async () => {
    const { read, mailed, tick, clock, id, people, used } = await heldAt(30, 50)
    expect(mailed()).toHaveLength(30)
    expect(await used()).toBe(STARTER)
    expect(await read(id)).toMatchObject({ status: 'sending', recipients: 30, pausedReason: 'limit' })
    expect(await tick()).toBe(0)
    clock.now = NEXT_MONTH
    await tick()
    expect(twiceIn(mailed())).toEqual([])
    expect(new Set(mailed())).toEqual(new Set(people.keys()))
    expect(await read(id)).toMatchObject({ status: 'sent', recipients: 50, pausedReason: null })
    expect(await used()).toBe(20)
  })

  test('cuts a group that waits to what is left', async () => {
    const { store, readers, drafted, sent, read, mailed, tick, line, used, clock } = world()
    const { audienceId, people } = await readers(DASHBOARD_BROADCAST_CHUNK)
    const id = await drafted(audienceId)
    line.cutFrom = 6
    await sent(id)
    expect(await read(id)).toMatchObject({ status: 'sending', recipients: 5, pausedReason: null })
    line.cutFrom = 0
    await store.adjust('workspaces', WORKSPACE, WORKSPACE, { at: NOW, add: { 'usage.marketing': STARTER - 15 } })
    await tick()
    expect(await read(id)).toMatchObject({ status: 'sending', recipients: 15, pausedReason: 'limit' })
    expect(await used()).toBe(STARTER)
    clock.now = NEXT_MONTH
    await tick()
    expect(twiceIn(mailed())).toEqual([])
    expect(new Set(mailed())).toEqual(new Set(people.keys()))
    expect(await read(id)).toMatchObject({ status: 'sent', recipients: DASHBOARD_BROADCAST_CHUNK, failed: 0, pausedReason: null })
  })

  test('goes on at once when the workspace moves to a larger plan', async () => {
    const { store, ports, read, mailed, tick, clock, id } = await heldAt(30, 50)
    await settleBillingChange(store, ports, {
      workspaceId: WORKSPACE,
      planId: 'pro',
      interval: 'month',
      active: true,
      ended: false,
      renewsAt: clock.now + 30 * DAY,
    })
    expect(await tick()).toBe(1)
    expect(mailed()).toHaveLength(50)
    expect(await read(id)).toMatchObject({ status: 'sent', recipients: 50, pausedReason: null })
  })

  test('looks again within the hour, for room that opened in another way', async () => {
    const { store, read, tick, clock, id } = await heldAt(30, 50)
    await store.adjust('workspaces', WORKSPACE, WORKSPACE, { at: clock.now, add: { 'usage.marketing': -100 } })
    expect(await tick()).toBe(0)
    clock.now += DASHBOARD_LIMIT_LOOK_MS
    expect(await tick()).toBe(1)
    expect(await read(id)).toMatchObject({ status: 'sent', recipients: 50 })
  })

  test('is finished, not waiting, when the last of the room was enough', async () => {
    const { read, id, used } = await heldAt(50, 50)
    expect(await used()).toBe(STARTER)
    expect(await read(id)).toMatchObject({ status: 'sent', recipients: 50, pausedReason: null })
  })

  test('holds up nobody else, however many of one workspace wait', async () => {
    const { store, ports, readers, drafted, sent, clock, mailed } = world()
    const { audienceId } = await readers(2)
    const ids: string[] = []
    for (let index = 0; index < DASHBOARD_BROADCAST_LANES * 3; index += 1) {
      ids.push(await drafted(audienceId))
      await sent(ids.at(-1)!, NOW + DAY)
    }
    const workspace = (await store.get('workspaces', WORKSPACE, WORKSPACE))!
    await store.put('workspaces', { ...workspace, id: 'ws_other', workspaceId: 'ws_other', usage: {}, createdAt: NOW + 1 })
    for (const name of ['domains', 'audiences', 'contacts', 'memberships'] as const) {
      const { rows } = await store.list(name, { workspaceId: WORKSPACE, limit: 100, offset: 0 })
      for (const each of rows) await store.put(name, { ...each, workspaceId: 'ws_other' })
    }
    const planned = (await store.get('broadcasts', WORKSPACE, ids[0]!))!
    await store.put('broadcasts', { ...planned, id: 'bc_other', workspaceId: 'ws_other', dueAt: NOW + DAY + 1 })
    await store.adjust('workspaces', WORKSPACE, WORKSPACE, { at: NOW, add: { 'usage.marketing': STARTER } })
    clock.now = NOW + DAY + 1
    for (let minute = 0; minute < 4; minute += 1) {
      await advanceDueBroadcasts(store, ports)
      clock.now += MINUTE
    }
    expect(await store.get('broadcasts', 'ws_other', 'bc_other')).toMatchObject({ status: 'sent', recipients: 2 })
    expect(mailed()).toHaveLength(2)
    expect(await advanceDueBroadcasts(store, ports)).toBe(0)
  })

  test('may be planned for the next month when this one is used up, up to a whole month', async () => {
    const { readers, drafted, sent } = world(STARTER)
    const { audienceId } = await readers(3)
    const now = await sent(await drafted(audienceId))
    expect({ status: now.status, code: now.body.error?.code }).toEqual({ status: 403, code: 'email_limit' })
    expect((await sent(await drafted(audienceId), NEXT_MONTH - 1)).body.error?.code).toBe('email_limit')
    expect((await sent(await drafted(audienceId), NEXT_MONTH + DAY)).body.status).toBe('scheduled')
  })

  test('counts only the readers of its topic against what is left', async () => {
    const { call, readers, drafted, sent, mailed, edited, used } = world(STARTER - 2)
    const topic = (await call('POST', API_PATHS.DASHBOARD_TOPICS, { name: 'Launches', defaultSubscription: 'opt_out' })).body
    const { audienceId, people } = await readers(5)
    const chose = [...people].slice(0, 2)
    for (const [, id] of chose) await edited(id, { topics: { [topic.id]: 'opt_in' } })
    const whole = await sent(await drafted(audienceId))
    expect(whole.body.error?.code).toBe('email_limit')
    const some = await sent(await drafted(audienceId, { topicId: topic.id }))
    expect(some.body).toMatchObject({ status: 'sent', recipients: 2 })
    expect(new Set(mailed())).toEqual(new Set(chose.map(([email]) => email)))
    expect(await used()).toBe(STARTER)
  })
})
