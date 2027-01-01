import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { cloudflareEmailLooked } from '#api/lib/dashboard/cloudflare-email-looks'
import { servicesOf } from '#api/lib/dashboard/services'
import { fakeCloudflareEmail } from '#api/testing/fake-cloudflare-email'
import type { DashboardContext } from '#api/types/interfaces/dashboard'
import { APEX, cloudflareWorld, HOUR, MINUTE, STORES, SUB, TOKEN, WORKSPACE, ZONE } from '#api-test/cloudflare-world'

const MAIL = `mail.${ZONE}`
const SALES = `sales@${SUB}`
const SENDERS = '/email/sending/subdomains'
const RULES = '/email/routing/rules'
const STANDING = '/email/sending/reputation'
const NOTHING = { senders: [], subscriptions: [], queues: 0, workers: 0, rules: [] }

const crossing = (kind: string) => {
  const clock = { now: Date.now() }
  const api = fakeCloudflareEmail(TOKEN, () => clock.now)
  const line: {
    before: ((method: string, path: string) => Promise<void> | void) | null
    after: ((method: string, path: string) => Promise<void> | void) | null
  } = { before: null, after: null }
  const fetcher = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = new Request(input, init)
    const { method } = request
    const path = new URL(request.url).pathname
    await line.before?.(method, path)
    const answer = await api.fetcher(request)
    await line.after?.(method, path)
    return answer
  }) as typeof fetch
  const world = cloudflareWorld(kind, { api: { ...api, fetcher }, clock })
  world.found[`MX ${SUB}`] = ['12 route1.mx.cloudflare.net']
  const during = (
    at: (method: string, path: string) => boolean,
    work: () => Promise<unknown>,
    side: keyof typeof line = 'before',
  ) => {
    const begun: { work: Promise<unknown> | null } = { work: null }
    line[side] = async (method, path) => {
      if (begun.work || !at(method, path)) return
      begun.work = work()
      await Bun.sleep(4)
    }
    return begun
  }
  const lost = (at: (method: string, path: string) => boolean, times = 1) => {
    let left = times
    line.after = (method, path) => {
      if (left === 0 || !at(method, path)) return
      left -= 1
      throw new DOMException('The operation timed out.', 'TimeoutError')
    }
  }
  const look = async (ms = 0) => {
    clock.now += ms
    await cloudflareEmailLooked({ store: world.store, ports: world.ports, platform: null }, world.cloudflare!)
  }
  const rowOf = async (id: string) => (await world.store.get('domains', WORKSPACE, id))!
  const marksOf = async (id: string) => world.cloudflare!.marksOf(await rowOf(id))
  const statesOf = async (id: string) =>
    (await rowOf(id)).records.filter((record) => record.id.startsWith('receiving')).map(({ status }) => status)
  const remove = (id: string) => world.call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id }))
  const add = (name: string) => world.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name })
  const inbox = (address: string) => world.call('POST', API_PATHS.DASHBOARD_INBOXES, { address })
  const ruled = () => api.state.rules.map(({ matchers }) => matchers[0]?.value)
  const left = () => ({
    senders: api.state.senders.map(({ name }) => name),
    subscriptions: api.state.subscriptions.map(({ domain }) => domain),
    queues: api.state.queues.length,
    workers: api.state.workers.length,
    rules: ruled(),
  })
  const receivingShown = async () => {
    const context = { store: world.store, ports: world.ports, actor: { workspaceId: WORKSPACE } } as DashboardContext
    return (await servicesOf(context)).find(({ id }) => id === 'receiving')!.state
  }
  return { ...world, api, line, during, lost, look, rowOf, marksOf, statesOf, remove, add, inbox, ruled, left, receivingShown }
}

describe.each(Object.keys(STORES))('Cloudflare Email, two things at once (%s)', (kind) => {
  test.each([true, false])('receiving that is set up while its domain is looked at stays set up (an inbox before: %p)', async (early) => {
    const world = crossing(kind)
    const { id } = await world.domainAdded(SUB)
    if (early) await world.inbox(`early@${SUB}`)
    const begun = world.during((_, path) => path.endsWith(STANDING), () => world.published(id))
    await world.look(13 * HOUR)
    expect(await begun.work).toMatchObject({ status: 200, body: { outcome: 'published' } })
    expect(await world.marksOf(id)).toMatchObject({ made: true, heard: true, receiving: 'listed' })
    expect(await world.statesOf(id)).not.toHaveLength(0)
    expect((await world.inbox(SALES)).status).toBe(200)
    expect(world.ruled()).toContain(SALES)
    await world.look(13 * HOUR)
    expect(await world.marksOf(id)).toMatchObject({ receiving: 'listed' })
    expect((await world.statesOf(id)).every((status) => status === 'verified')).toBe(true)
    expect(world.ruled()).toContain(SALES)
  })

  test('a domain that is removed while it is checked or looked at leaves nothing at Cloudflare', async () => {
    for (const act of ['check', 'look']) {
      const world = crossing(kind)
      const { id } = await world.receives(SUB)
      await world.inbox(SALES)
      world.clock.now += 13 * HOUR
      const begun = world.during((method, path) => method === 'GET' && path.endsWith(SENDERS), () => world.remove(id))
      if (act === 'look') await world.look()
      else await world.verified(id)
      expect(await begun.work).toMatchObject({ status: 200 })
      expect(world.left()).toEqual(NOTHING)
      await world.look(13 * HOUR)
      expect(world.left()).toEqual(NOTHING)
    }
  })

  test('a domain that is checked or looked at while it is removed leaves nothing either', async () => {
    for (const act of ['check', 'look']) {
      const world = crossing(kind)
      const zone = world.api.zone(ZONE)
      world.api.state.senders.push({ tag: 'before', zoneId: zone.id, name: SUB, enabled: true, drops: true })
      const { id } = await world.receives(SUB)
      world.clock.now += 13 * HOUR
      const begun = world.during(
        (method, path) => method === 'GET' && path.endsWith('/queues'),
        () => (act === 'look' ? world.look() : world.verified(id)),
      )
      expect((await world.remove(id)).status).toBe(200)
      await begun.work
      expect(world.left()).toEqual({ ...NOTHING, senders: [SUB] })
    }
  })

  test('the last domains removed together leave no queue and no Worker', async () => {
    const world = crossing(kind)
    const one = await world.domainAdded(SUB)
    const two = await world.domainAdded(MAIL)
    const answers = await Promise.all([world.remove(one.id), world.remove(two.id)])
    expect(answers.map(({ status }) => status)).toEqual([200, 200])
    expect(world.left()).toEqual(NOTHING)
  })

  test('a domain that is added while the last one is removed is heard', async () => {
    const world = crossing(kind)
    const { id } = await world.domainAdded(SUB)
    world.clock.now += HOUR
    const begun = world.during((method, path) => method === 'DELETE' && path.includes('/consumers/'), () => world.add(MAIL))
    expect((await world.remove(id)).status).toBe(200)
    const added = (await begun.work) as { status: number; body: { id: string } }
    expect(added).toMatchObject({ status: 200, body: { status: 'verified' } })
    expect(await world.marksOf(added.body.id)).toMatchObject({ heard: true })
    expect(world.left()).toEqual({ senders: [MAIL], subscriptions: [MAIL], queues: 1, workers: 1, rules: [] })
  })

  test('two domains that are added at the same moment are both heard', async () => {
    const world = crossing(kind)
    world.api.zone(ZONE)
    const made = await Promise.all([world.add(SUB), world.add(MAIL)])
    for (const { body } of made) {
      expect(body).toMatchObject({ status: 'verified' })
      expect(await world.marksOf(body.id)).toMatchObject({ heard: true })
    }
    expect(world.left().subscriptions.toSorted()).toEqual([MAIL, SUB])
    expect(world.api.state.queues.map(({ consumers }) => consumers.length)).toEqual([1])
    expect(world.api.state.workers).toHaveLength(1)
  })

  test('the rule of an inbox that is being made survives a look at its domain', async () => {
    const world = crossing(kind)
    await world.receives(SUB)
    world.clock.now += 13 * HOUR
    const begun = world.during((method, path) => method === 'POST' && path.endsWith(RULES), () => world.look(), 'after')
    expect((await world.inbox(SALES)).status).toBe(200)
    await begun.work
    expect(world.ruled()).toEqual([SALES])
    expect(await world.arrive({ to: SALES })).toMatchObject({ taken: true })
  })

  test('a rule whose inbox was never made is cleared once it is no longer new', async () => {
    const world = crossing(kind)
    const { id } = await world.receives(SUB)
    await world.ports.addresses!.keep(SALES)
    expect(world.ruled()).toEqual([SALES])
    await world.verified(id)
    expect(world.ruled()).toEqual([SALES])
    world.clock.now += 6 * MINUTE
    await world.verified(id)
    expect(world.ruled()).toEqual([])
  })

  test('a rule that could not be deleted with its inbox goes at the next check, however new it is', async () => {
    const world = crossing(kind)
    const { id } = await world.receives(SUB)
    await world.ports.addresses!.keep(SALES)
    world.api.state.silent = [RULES]
    await world.ports.addresses!.drop(SALES)
    world.api.state.silent = []
    expect(world.ruled()).toEqual([SALES])
    await world.verified(id)
    expect(world.ruled()).toEqual([])
  })
})

describe.each(Object.keys(STORES))('Cloudflare Email, a call that failed (%s)', (kind) => {
  test.each(['/event_subscriptions/subscriptions', '/queues'])('%s, while a domain is added, is made good within minutes', async (path) => {
    const world = crossing(kind)
    world.api.zone(ZONE)
    world.api.state.silent = [path]
    const { id } = await world.domainAdded(SUB)
    expect(await world.marksOf(id)).toMatchObject({ heard: false })
    expect(await world.receivingShown()).not.toBe('ok')
    world.api.state.silent = []
    await world.look(5 * MINUTE)
    expect(await world.marksOf(id)).toMatchObject({ heard: true })
    expect(world.left()).toEqual({ senders: [SUB], subscriptions: [SUB], queues: 1, workers: 1, rules: [] })
  })

  test('a queue or a reader somebody made at the same moment is taken as it is', async () => {
    const world = crossing(kind)
    world.api.zone(ZONE)
    world.lost((method, path) => method === 'POST' && path.endsWith('/queues'))
    const { id } = await world.domainAdded(SUB)
    expect(await world.marksOf(id)).toMatchObject({ heard: true })
    const again = crossing(kind)
    again.api.zone(ZONE)
    again.lost((method, path) => method === 'POST' && path.endsWith('/consumers'))
    const other = await again.domainAdded(SUB)
    expect(await again.marksOf(other.id)).toMatchObject({ heard: true })
    expect(again.api.state.queues.map(({ consumers }) => consumers.length)).toEqual([1])
  })

  test('a sending domain whose answer was lost was made here, and goes with its domain', async () => {
    const world = crossing(kind)
    world.api.zone(ZONE)
    world.lost((method, path) => method === 'POST' && path.endsWith(SENDERS))
    const { id, status } = await world.domainAdded(SUB)
    expect(status).toBe('verified')
    expect(await world.marksOf(id)).toMatchObject({ made: true })
    expect((await world.remove(id)).status).toBe(200)
    expect(world.left()).toEqual(NOTHING)
  })

  test.each([
    { ms: MINUTE, made: true },
    { ms: 11 * MINUTE, made: false },
  ])('so was one nobody could look for at once, but not one that stands there later: %o', async ({ ms, made }) => {
    const world = crossing(kind)
    world.api.zone(ZONE)
    let asked = false
    world.lost((method, path) => {
      if (!path.endsWith(SENDERS)) return false
      asked ||= method === 'POST'
      return asked
    }, 20)
    expect(await world.add(SUB)).toMatchObject({ status: 503, body: { error: { code: 'platform_unreachable' } } })
    world.line.after = null
    world.clock.now += ms
    const { body } = await world.add(SUB)
    expect(await world.marksOf(body.id)).toMatchObject({ made })
    expect((await world.remove(body.id)).status).toBe(200)
    expect(world.left()).toEqual({ ...NOTHING, senders: made ? [] : [SUB] })
  })

  test('receiving set up half way at a main domain leaves no rule behind', async () => {
    const world = crossing(kind)
    const { id } = await world.domainAdded(APEX)
    let led = false
    world.line.before = (method, path) => {
      if (method === 'PUT' && path.endsWith('/rules/catch_all')) led = true
      else if (led && method === 'GET' && path.endsWith(RULES)) throw new TypeError('fetch failed')
    }
    expect((await world.published(id)).status).toBe(503)
    world.line.before = null
    expect(Object.values(world.api.state.catchAlls)).toMatchObject([{ enabled: true }])
    expect(await world.marksOf(id)).toMatchObject({ receiving: null })
    expect((await world.remove(id)).status).toBe(200)
    expect(Object.values(world.api.state.catchAlls)).toMatchObject([{ enabled: false }])
    expect(world.left()).toEqual(NOTHING)
  })

  test('a removal without receiving goes on when the rules may not be read, and one with it does not', async () => {
    const world = crossing(kind)
    const sending = await world.domainAdded(MAIL)
    const receiving = await world.receives(SUB)
    world.api.state.lacking = ['Email Routing Rules: Edit']
    expect((await world.remove(sending.id)).status).toBe(200)
    expect((await world.remove(receiving.id)).status).not.toBe(200)
    expect(world.left()).toMatchObject({ senders: [SUB], subscriptions: [SUB] })
  })

  test('the standing of the account that nobody could read stays as it was', async () => {
    const world = crossing(kind)
    const { id } = await world.domainAdded(SUB)
    world.api.state.standing = 'suspended'
    const { mode } = world.api.state
    world.api.state.mode = 'verified_only'
    await world.look(13 * HOUR)
    const before = await world.rowOf(id)
    expect(before.status).toBe('failed')
    expect(before.events.at(-1)!.detail).toContain('sends only to addresses verified there')
    world.api.state.silent = [STANDING, '/email/sending/limits']
    await world.look(13 * HOUR)
    expect(await world.rowOf(id)).toMatchObject({ status: 'failed', events: before.events })
    world.api.state.silent = []
    world.api.state.standing = 'healthy'
    world.api.state.mode = mode
    await world.look(13 * HOUR)
    expect((await world.rowOf(id)).status).toBe('verified')
  })

  test('receiving counts as fine only when every domain is heard', async () => {
    const world = crossing(kind)
    const unheard = await world.domainAdded(SUB)
    const heard = await world.domainAdded(MAIL)
    expect(await world.receivingShown()).toBe('ok')
    const taken = world.api.state.subscriptions.find(({ domain }) => domain === SUB)!
    Object.assign(taken, { name: 'somebody-else', queueId: 'queue_of_somebody_else' })
    await world.verified(unheard.id)
    const troubled = await world.receivingShown()
    expect(troubled).not.toBe('ok')
    await world.verified(heard.id)
    expect(await world.receivingShown()).toBe(troubled)
    expect((await world.remove(unheard.id)).status).toBe(200)
    expect(await world.receivingShown()).toBe('ok')
  })
})
