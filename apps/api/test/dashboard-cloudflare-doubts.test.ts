import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { cloudflareEmailPortsOf } from '#api/lib/dashboard/cloudflare-email-ports'
import { handOverHeldEmails } from '#api/lib/dashboard/email-holds'
import { cloudflareWorld, ENV, HOUR, letter, MINUTE, STORES, SUB, WORKSPACE } from '#api-test/cloudflare-world'

type World = ReturnType<typeof cloudflareWorld>

const EMAILS = API_PATHS.DASHBOARD_EMAILS
const DAY = 24 * HOUR
const ADA = 'ada@example.com'
const GRACE = 'grace@example.com'
const HI = { recipient: ADA, subject: 'Hi' }
const FULL = { bounce: { type: 'soft', reason: '452 full' } }
const TAKEN = { acked: 1, retried: 0 }
const AGAIN = { acked: 0, retried: 1 }
const LIMIT: any = { status: 429, code: 10004, message: 'sending limit' }
const LOST: any = { status: 0, code: 0, lost: true }

const own = (mark: string) => `0101018f7d0c4d9a-msg-${mark}`

const localOf = (messageId: string) => messageId.slice(1, -1).split('@')[0]!

const sent = async ({ call, clock }: World, more: Record<string, unknown> = {}): Promise<string> => {
  const made = await call('POST', EMAILS, { ...letter, ...more })
  clock.now += 1_000
  return made.body.id
}

const later = (world: World, ms: number, more: Record<string, unknown> = {}) =>
  sent(world, { ...more, scheduledAt: new Date(world.clock.now + ms).toISOString() })

const rowOf = async ({ store }: World, id: string) => (await store.get('emails', WORKSPACE, id))!

const statusesOf = (world: World, ids: string[]) =>
  Promise.all(ids.map(async (id) => (await rowOf(world, id)).status))

const minutes = async ({ api, clock, ports, store }: World, count: number) => {
  for (let minute = 0; minute < count; minute += 1) {
    clock.now += MINUTE
    await handOverHeldEmails(store, ports)
    await api.pump()
  }
}

describe.each(Object.keys(STORES))('a report among emails that look alike, on the %s store', (kind) => {
  const begun = async (given: Parameters<typeof cloudflareWorld>[1] = {}) => {
    const world = cloudflareWorld(kind, given)
    await world.domainAdded()
    return world
  }
  const restarted = ({ store, api, clock }: World) => cloudflareWorld(kind, { store, api, clock })
  const counted = ({ store, api, clock }: World) => {
    const reads: string[] = []
    const rows = (async (collection: any, query: any) => {
      if (collection === 'emails') reads.push(query.filters?.status ?? 'all')
      return store.rows(collection, query)
    }) as World['store']['rows']
    return { reads, world: cloudflareWorld(kind, { store: { ...store, rows }, api, clock }) }
  }

  test.each([false, true])('is never given to one that a limit keeps back, which still leaves (after a restart: %p)', async (isLater) => {
    const before = await begun()
    const { api, clock, ports, store } = before
    const first = await sent(before)
    const second = await later(before, 90 * MINUTE)
    clock.now += 90 * MINUTE
    api.state.faults.push(LIMIT)
    await handOverHeldEmails(store, ports)
    expect(await rowOf(before, second)).toMatchObject({ status: 'queued', providerId: null })
    const world = isLater ? restarted(before) : before
    clock.now += 5_000
    expect(await world.told('bounced', { ...HI, messageId: own('first'), ...FULL })).toEqual(TAKEN)
    expect(await statusesOf(world, [first, second])).toEqual(['bounced', 'queued'])
    expect((await rowOf(world, second)).providerId).toBeNull()
    await minutes(world, 3)
    expect(api.state.sends).toHaveLength(2)
    expect((await rowOf(world, second)).providerId).toBe(api.state.sends[1]!.messageId)
  })

  test.each([false, true])('goes to the one that left while others are still kept back (after a restart: %p)', async (isLater) => {
    const before = await begun()
    const { api, clock, ports, store } = before
    const ids = [await later(before, MINUTE), await later(before, 2 * MINUTE), await later(before, 3 * MINUTE)]
    for (let minute = 0; minute < 100; minute += 1) {
      clock.now += MINUTE
      api.state.faults = [LIMIT, LIMIT, LIMIT]
      await handOverHeldEmails(store, ports)
    }
    expect(api.state.sends).toHaveLength(0)
    api.state.faults = [null as any, LIMIT, LIMIT]
    clock.now += MINUTE
    await handOverHeldEmails(store, ports)
    api.state.faults = []
    expect(api.state.sends).toHaveLength(1)
    const [left] = await Promise.all(ids.map(async (id) => ((await rowOf(before, id)).providerId ? id : null))).then((all) => all.filter(Boolean))
    const world = isLater ? restarted(before) : before
    clock.now += 5_000
    expect(await world.told('bounced', { ...HI, messageId: own('left'), ...FULL })).toEqual(TAKEN)
    for (const id of ids) expect((await rowOf(world, id)).status).toBe(id === left ? 'bounced' : 'queued')
    await minutes(world, 5)
    expect(api.state.sends).toHaveLength(3)
  })

  test.each(['whole', 'without its host'])('goes to the one whose answer was lost, when the others had theirs already (ids told %s)', async (form) => {
    const world = await begun()
    const { api, clock, ports, store } = world
    const ids: string[] = []
    for (let index = 0; index < 3; index += 1) {
      ids.push(await later(world, 10 * MINUTE))
      clock.now += 10 * MINUTE
      if (index === 2) api.state.faults.push(LOST)
      await handOverHeldEmails(store, ports)
      clock.now += 5_000
      const { messageId } = api.state.sends[index]!
      expect(await world.told('delivered', { ...HI, messageId: form === 'whole' ? messageId : localOf(messageId) })).toEqual(TAKEN)
    }
    await minutes(world, 40)
    expect(api.state.sends).toHaveLength(3)
    expect(await statusesOf(world, ids)).toEqual(['delivered', 'delivered', 'delivered'])
  })

  test.each([
    ['one id for all of them', ['one', 'two', 'one', 'two']],
    ['an id for each of them', ['one-ada', 'two-grace', 'one-grace', 'two-ada']],
  ])('is told apart when those to several people cross, with %s', async (_, marks) => {
    const world = await begun()
    const both = { to: [ADA, GRACE] }
    const ids = [await sent(world, both), await sent(world, both)]
    for (const [index, recipient] of [ADA, GRACE, GRACE, ADA].entries()) {
      expect(await world.told('delivered', { ...HI, recipient, messageId: own(marks[index]!) })).toEqual(TAKEN)
    }
    for (const id of ids) {
      const { events } = await rowOf(world, id)
      expect(events.filter(({ type }) => type === 'delivered')).toHaveLength(2)
    }
  })

  test.each([
    ['was reported already', true, ADA],
    ['was never reported', false, ADA],
    ['was reported already, and they are written with capitals', true, 'Ada@Example.com'],
  ])('finds somebody in Cc after a restart, when an older one to them %s', async (_, isTold, cc) => {
    const before = await begun()
    const first = await sent(before)
    if (isTold) await before.told('delivered', { ...HI, messageId: own('first') })
    before.clock.now += 2 * HOUR
    const second = await sent(before, { to: GRACE, cc: [cc] })
    const world = restarted(before)
    expect(await world.told('bounced', { ...HI, messageId: own('second'), ...FULL })).toEqual(TAKEN)
    expect(await statusesOf(world, [first, second])).toEqual([isTold ? 'delivered' : 'queued', 'bounced'])
  })

  test('finds somebody in Cc after a restart, when it was scheduled ten days before', async () => {
    const before = await begun()
    const { clock, ports, store } = before
    const id = await later(before, 10 * DAY, { to: GRACE, cc: [ADA] })
    clock.now += 10 * DAY
    await handOverHeldEmails(store, ports)
    clock.now += MINUTE
    const world = restarted(before)
    expect(await world.told('bounced', { ...HI, messageId: own('late'), ...FULL })).toEqual(TAKEN)
    expect(await statusesOf(world, [id])).toEqual(['bounced'])
  })

  test.each([false, true])('is found under its id with another host (after a restart: %p)', async (isLater) => {
    const before = await begun()
    const id = await sent(before)
    const world = isLater ? restarted(before) : before
    const messageId = `<${localOf(before.api.state.sends[0]!.messageId)}@email.cloudflare.net>`
    expect(await world.told('bounced', { ...HI, messageId, ...FULL })).toEqual(TAKEN)
    expect(await statusesOf(world, [id])).toEqual(['bounced'])
  })

  test('is found after a restart by an id without its host, and no email is read for it', async () => {
    const before = await begun()
    const id = await sent(before)
    const { reads, world } = counted(before)
    const messageId = localOf(before.api.state.sends[0]!.messageId)
    expect(await world.told('bounced', { ...HI, messageId, ...FULL })).toEqual(TAKEN)
    expect(await statusesOf(world, [id])).toEqual(['bounced'])
    expect(reads).toEqual([])
  })

  test.each([1_000, 2 * HOUR])('is not lost to a letter of the server itself that had its own (%p ms later)', async (wait) => {
    const env = { ...ENV, MAIL_FROM: `Acme <hello@${SUB}>` }
    const world = await begun({ env })
    const mail = cloudflareEmailPortsOf(world.cloudflare!, env, world.store, world.links.downloadFile).mail!
    const id = await sent(world)
    world.clock.now += 20_000
    await mail({ to: ADA, subject: 'Hi', text: 'A letter of the server' } as any)
    world.clock.now += 1_000
    for (const mark of ['letter', 'letter']) expect(await world.told('delivered', { ...HI, messageId: own(mark) })).toEqual(TAKEN)
    expect(await statusesOf(world, [id])).toEqual(['queued'])
    world.clock.now += wait
    expect(await world.told('bounced', { ...HI, messageId: own('email'), ...FULL })).toEqual(TAKEN)
    expect(await statusesOf(world, [id])).toEqual(['bounced'])
  })

  test('does not keep an email back that Cloudflare refuses while the report comes', async () => {
    const first = await begun()
    const { api, clock } = first
    let isDuring = false
    const asked = { ...api, fetcher: (async (...given: Parameters<typeof api.fetcher>) => {
      if (isDuring && String(given[0]).endsWith('/email/sending/send')) {
        isDuring = false
        expect(await world.told('delivered', { ...HI, messageId: own('another') })).toEqual(AGAIN)
      }
      return api.fetcher(...given)
    }) as typeof api.fetcher }
    const world = cloudflareWorld(kind, { store: first.store, api: asked, clock })
    const id = await later(world, MINUTE)
    clock.now += MINUTE
    isDuring = true
    api.state.faults.push(LIMIT)
    await handOverHeldEmails(world.store, world.ports)
    expect(isDuring).toBe(false)
    expect(await rowOf(world, id)).toMatchObject({ status: 'queued', providerId: null })
    clock.now += 2 * MINUTE
    await handOverHeldEmails(world.store, world.ports)
    expect(api.state.sends).toHaveLength(1)
    expect((await rowOf(world, id)).providerId).toBe(api.state.sends[0]!.messageId)
  })

  test.each([true, false])('is waited for ten minutes after a restart, when the answer was lost before it (it comes: %p)', async (comes) => {
    const before = await begun()
    const { api, clock, ports, store } = before
    const id = await later(before, MINUTE)
    clock.now += MINUTE
    api.state.faults.push(LOST)
    await handOverHeldEmails(store, ports)
    expect(api.state.sends).toHaveLength(1)
    const world = restarted(before)
    await minutes(world, 5)
    expect(api.state.sends).toHaveLength(1)
    if (comes) {
      expect(await world.told('delivered', { ...HI, messageId: own('late') })).toEqual(TAKEN)
      await minutes(world, 30)
      expect(api.state.sends).toHaveLength(1)
      expect(await statusesOf(world, [id])).toEqual(['delivered'])
      return
    }
    await minutes(world, 8)
    expect(api.state.sends).toHaveLength(2)
    expect((await rowOf(world, id)).providerId).toBe(api.state.sends[1]!.messageId)
  })

  test('finds an email after a restart whose second try was told to wait, so that it leaves once', async () => {
    const before = await begun()
    const { api, clock, ports, store } = before
    const id = await later(before, MINUTE)
    clock.now += MINUTE
    api.state.faults.push(LOST)
    await handOverHeldEmails(store, ports)
    api.state.faults.push(LIMIT)
    for (let minute = 0; minute < 15 && api.state.faults.length > 0; minute += 1) await minutes(before, 1)
    expect(api.state.faults).toEqual([])
    expect(api.state.sends).toHaveLength(1)
    const world = restarted(before)
    expect(await world.told('delivered', { ...HI, messageId: own('late') })).toEqual(TAKEN)
    await minutes(world, 30)
    expect(api.state.sends).toHaveLength(1)
    expect(await statusesOf(world, [id])).toEqual(['delivered'])
  })

  test('reads no emails for one it does not know, but once in the end', async () => {
    const before = await begun()
    await sent(before)
    const { api, clock } = before
    const { reads, world } = counted(before)
    const foreign = { recipient: 'someone@example.org', subject: 'Not ours' }
    clock.now += 2 * HOUR
    reads.length = 0
    expect(await world.told('delivered', { ...foreign, messageId: own('foreign') })).toEqual(AGAIN)
    clock.now += 5 * MINUTE
    expect(await api.pump()).toEqual(AGAIN)
    expect(reads).toEqual([])
    clock.now += 6 * MINUTE
    expect(await api.pump()).toEqual(TAKEN)
    expect(reads.toSorted()).toEqual(['all', 'all', 'queued', 'queued'])
    clock.now += 8 * DAY
    reads.length = 0
    expect(await world.told('delivered', { ...foreign, messageId: own('next') })).toEqual(AGAIN)
    clock.now += 11 * MINUTE
    expect(await api.pump()).toEqual(TAKEN)
    expect(reads).toEqual([])
  })
})
