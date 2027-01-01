import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { cloudflareEmailPortsOf } from '#api/lib/dashboard/cloudflare-email-ports'
import { handOverHeldEmails } from '#api/lib/dashboard/email-holds'
import { fakeCloudflareEmail } from '#api/testing/fake-cloudflare-email'
import { API, cloudflareWorld, ENV, HOUR, letter, MINUTE, ORIGIN, STORES, SUB, TOKEN, WORKSPACE, ZONE } from '#api-test/cloudflare-world'

type World = ReturnType<typeof cloudflareWorld>

const EMAILS = API_PATHS.DASHBOARD_EMAILS
const DAY = 24 * HOUR
const ADA = 'ada@example.com'
const HI = { recipient: ADA, subject: 'Hi' }
const ABUSE = { complaint: { type: 'abuse' } }
const TAKEN = { acked: 1, retried: 0 }
const AGAIN = { acked: 0, retried: 1 }

const own = (mark: string) => `0101018f7d0c4d9a-msg-${mark}`

const sent = async ({ call, clock }: World, more: Record<string, unknown> = {}): Promise<string> => {
  const made = await call('POST', EMAILS, { ...letter, ...more })
  clock.now += 1_000
  return made.body.id
}

const rowOf = async ({ store }: World, id: string) => (await store.get('emails', WORKSPACE, id))!

const told = (world: World) =>
  world.told('bounced', { ...HI, messageId: own('late'), bounce: { type: 'hard', reason: '550 no such user' } })

const typesOf = async (world: World, id: string) => (await rowOf(world, id)).events.map(({ type }) => type)

const statusesOf = (world: World, ids: string[]) => Promise.all(ids.map(async (id) => (await rowOf(world, id)).status))

describe.each(Object.keys(STORES))('a report under an id that Cloudflare gave it alone, on the %s store', (kind) => {
  const begun = async (given: Parameters<typeof cloudflareWorld>[1] = {}) => {
    const world = cloudflareWorld(kind, given)
    await world.domainAdded()
    return world
  }
  const restarted = ({ store, api, clock }: World) => cloudflareWorld(kind, { store, api, clock })

  test.each([[['first', 'second']], [['second', 'first']]])('is given to the one of two like emails that left just before it (%p)', async (order) => {
    const world = await begun()
    const { clock, told } = world
    const first = await sent(world)
    const firstAt = clock.now - 500
    clock.now += 20_000
    const second = await sent(world)
    const secondAt = clock.now - 500
    for (const name of order) {
      if (name === 'second') await told('delivered', { ...HI, messageId: own('second'), at: secondAt })
      else await told('bounced', { ...HI, messageId: own('first'), at: firstAt, bounce: { type: 'soft', reason: '452 full' } })
    }
    expect(await statusesOf(world, [first, second])).toEqual(['bounced', 'delivered'])
  })

  test.each([false, true])('is given to each of several like emails once, however late they come (after a restart: %p)', async (isLater) => {
    const before = await begun()
    const ids = [await sent(before), await sent(before), await sent(before)]
    before.clock.now += 5 * MINUTE
    const world = isLater ? restarted(before) : before
    for (const mark of ['a', 'b', 'c']) expect(await world.told('delivered', { ...HI, messageId: own(mark) })).toEqual(TAKEN)
    expect(await statusesOf(world, ids)).toEqual(['delivered', 'delivered', 'delivered'])
    for (const id of ids) expect((await typesOf(world, id)).filter((type) => type === 'delivered')).toHaveLength(1)
  })

  test('is told apart when two deliveries come at the same moment', async () => {
    const world = await begun()
    const { api, app, clock } = world
    const ids = [await sent(world), await sent(world)]
    const deliveries: Request[] = []
    api.reachedBy(async (request) => {
      deliveries.push(new Request(request.url.replace(API, ORIGIN), request))
      return Response.json({ outcome: 'accepted', again: [] })
    })
    for (const mark of ['a', 'b']) {
      clock.now += 1_000
      expect(await world.told('delivered', { ...HI, messageId: own(mark) })).toEqual(TAKEN)
    }
    expect(deliveries).toHaveLength(2)
    const answers = await Promise.all(deliveries.map(async (delivery) => (await app.fetch(delivery, ENV)).json()))
    expect(answers).toEqual([{ outcome: 'accepted', again: [] }, { outcome: 'accepted', again: [] }])
    expect(await statusesOf(world, ids)).toEqual(['delivered', 'delivered'])
  })

  test('is told apart also when each looked before the other wrote anything down', async () => {
    const before = await begun()
    const ids = [await sent(before), await sent(before)]
    const { store } = before
    const slow: World['store'] = {
      ...store,
      getMany: async (...asked) => {
        const found = await store.getMany(...asked)
        await Bun.sleep(5)
        return found
      },
    }
    const world = cloudflareWorld(kind, { store: slow, api: before.api, clock: before.clock })
    const { api, app, clock } = world
    const deliveries: Request[] = []
    api.reachedBy(async (request) => {
      deliveries.push(new Request(request.url.replace(API, ORIGIN), request))
      return Response.json({ outcome: 'accepted', again: [] })
    })
    clock.now += 1_000
    await world.told('delivered', { ...HI, messageId: own('a') })
    await world.told('bounced', { ...HI, messageId: own('b'), bounce: { type: 'soft', reason: '452 full' } })
    await Promise.all(deliveries.map((delivery) => app.fetch(delivery, ENV)))
    expect((await statusesOf(world, ids)).toSorted()).toEqual(['bounced', 'delivered'])
  })

  test('goes to the email its id stands for, also when a later one is nearer', async () => {
    const world = await begun()
    const { clock, told } = world
    const both = { to: [ADA, 'grace@example.com'] }
    const first = await sent(world, both)
    await told('delivered', { ...HI, messageId: own('first') })
    clock.now += 20_000
    const second = await sent(world, both)
    await told('bounced', { ...HI, recipient: 'grace@example.com', messageId: own('first'), bounce: { type: 'soft', reason: '452 full' } })
    expect(await statusesOf(world, [first, second])).toEqual(['bounced', 'queued'])
  })

  test('finds its email when it comes hours after it', async () => {
    const world = await begun()
    const id = await sent(world)
    world.clock.now += 5 * HOUR
    await told(world)
    expect(await rowOf(world, id)).toMatchObject({ status: 'bounced' })
  })

  test('is remembered with its email, also when the server was started again', async () => {
    const before = await begun()
    const news = await sent(before, { subject: 'News of May' })
    await before.told('delivered', { recipient: ADA, subject: 'News of May', messageId: own('news') })
    before.clock.now += HOUR
    const invoice = await sent(before, { subject: 'Invoice 12' })
    await before.told('delivered', { recipient: ADA, subject: 'Invoice 12', messageId: own('invoice') })
    before.clock.now += DAY
    const world = restarted(before)
    expect(await world.told('complained', { recipient: ADA, messageId: own('news'), ...ABUSE })).toEqual(AGAIN)
    world.clock.now += 3 * MINUTE
    expect(await world.api.pump()).toEqual(TAKEN)
    expect(await statusesOf(world, [news, invoice])).toEqual(['complained', 'delivered'])
  })

  test.each([['one id for all', () => own('all')], ['an id for each', (who: string) => own(who.split('@')[0]!)]])('finds everybody an email went to after a restart (%s)', async (_, idOf) => {
    const before = await begun()
    const people = ['audit@example.com', 'linus@example.com', ADA]
    const contract = await sent(before, { cc: ['linus@example.com'], bcc: ['audit@example.com'], subject: 'Contract' })
    const others = []
    for (let index = 0; index < 30; index += 1) others.push(await sent(before, { to: `person${index}@example.com` }))
    const world = restarted(before)
    for (const recipient of people) {
      expect(await world.told('delivered', { recipient, subject: 'Contract', messageId: idOf(recipient) })).toEqual(TAKEN)
    }
    expect((await typesOf(world, contract)).filter((type) => type === 'delivered')).toHaveLength(3)
    expect(new Set(await statusesOf(world, others))).toEqual(new Set(['queued']))
  })

  test('finds an email to the address that everything is sent from', async () => {
    const before = await begun()
    const order = await sent(before, { to: `hello@${SUB}`, subject: 'New order' })
    for (let index = 0; index < 30; index += 1) await sent(before, { to: `person${index}@example.com` })
    const world = restarted(before)
    expect(await world.told('delivered', { recipient: `hello@${SUB}`, subject: 'New order', messageId: own('order') })).toEqual(TAKEN)
    expect(await rowOf(world, order)).toMatchObject({ status: 'delivered' })
  })

  test('finds an email that was scheduled more than a week before', async () => {
    const before = await begun()
    const { clock, ports, store } = before
    const id = await sent(before, { scheduledAt: new Date(clock.now + 10 * DAY).toISOString() })
    clock.now += 10 * DAY
    await handOverHeldEmails(store, ports)
    clock.now += MINUTE
    const world = restarted(before)
    expect(await world.told('delivered', { ...HI, messageId: own('late') })).toEqual(TAKEN)
    expect(await rowOf(world, id)).toMatchObject({ status: 'delivered' })
  })

  test.each([[true, false], [false, false], [true, true]])('is taken for the email in doubt and not for an older one like it, so that it leaves once (older one reported: %p, after a restart: %p)', async (isReported, isLater) => {
    const before = await begun()
    const old = await sent(before)
    if (isReported) await before.told('delivered', { ...HI, messageId: own('old') })
    const between = restarted(before)
    const { api, clock, ports, store } = between
    clock.now += DAY
    const held = await sent(between, { scheduledAt: new Date(clock.now + HOUR).toISOString() })
    clock.now += HOUR
    api.state.faults.push({ status: 0, code: 0, lost: true })
    await handOverHeldEmails(store, ports)
    expect(api.state.sends).toHaveLength(2)
    clock.now += 5_000
    const world = isLater ? restarted(between) : between
    expect(await world.told('delivered', { ...HI, messageId: own('held') })).toEqual(TAKEN)
    for (let minute = 0; minute < 30; minute += 1) {
      clock.now += MINUTE
      await handOverHeldEmails(store, world.ports)
    }
    expect(api.state.sends).toHaveLength(2)
    expect(await statusesOf(world, [old, held])).toEqual([isReported ? 'delivered' : 'queued', 'delivered'])
  })

  test('gives a complaint, which names no subject, to an email only when no other could be meant', async () => {
    const world = await begun()
    const only = await sent(world, { to: 'grace@example.com' })
    const ids = [await sent(world, { subject: 'News of May' }), await sent(world, { subject: 'Invoice 12' })]
    expect(await world.told('complained', { recipient: ADA, messageId: own('one'), ...ABUSE })).toEqual(AGAIN)
    world.clock.now += 11 * MINUTE
    expect(await world.api.pump()).toEqual(TAKEN)
    expect(await statusesOf(world, ids)).toEqual(['queued', 'queued'])
    await world.told('complained', { recipient: 'grace@example.com', messageId: own('two'), ...ABUSE })
    expect(await rowOf(world, only)).toMatchObject({ status: 'complained' })
  })

  test('is taken at once for a letter of the server itself, and reaches no email', async () => {
    const env = { ...ENV, MAIL_FROM: `Acme <hello@${SUB}>` }
    const world = await begun({ env })
    const mail = cloudflareEmailPortsOf(world.cloudflare!, env, world.store, async () => ({ bytes: null }) as any).mail!
    const id = await sent(world)
    expect(await mail({ to: ADA, subject: 'Your code', text: '123456' })).toMatchObject({ accepted: true })
    expect(await world.told('delivered', { recipient: ADA, subject: 'Your code', messageId: own('code') })).toEqual(TAKEN)
    expect(await rowOf(world, id)).toMatchObject({ status: 'queued' })
  })

  test('is never given to an email that left another way', async () => {
    const world = await begun()
    const id = await sent(world)
    const row = await rowOf(world, id)
    await world.store.replace('emails', { ...row, id, providerId: '0102019a-aaaa-000000', status: 'sent' })
    expect(await restarted(world).told('delivered', { ...HI, messageId: own('one') })).toEqual(AGAIN)
    expect(await rowOf(world, id)).toMatchObject({ status: 'sent' })
  })

  test('still counts when its domain was removed meanwhile', async () => {
    const world = await begun()
    const { api, call, domainAdded, store } = world
    await domainAdded(ZONE)
    const id = await sent(world)
    api.tell('delivered', { ...HI, sender: `hello@${SUB}`, messageId: own('one') })
    const [domain] = await store.findMany('domains', 'name', SUB)
    expect((await call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: domain!.id }))).status).toBe(200)
    expect(await api.pump()).toEqual(TAKEN)
    expect(await rowOf(world, id)).toMatchObject({ status: 'delivered' })
  })

  test('goes by the id when it is the one of the answer without its host', async () => {
    const before = await begun()
    const ids = [await sent(before), await sent(before)]
    const world = restarted(before)
    const [first] = world.api.state.sends
    const bare = first!.messageId.slice(1).split('@')[0]!
    expect(await world.told('delivered', { ...HI, messageId: bare })).toEqual(TAKEN)
    expect(await statusesOf(world, ids)).toEqual(['delivered', 'queued'])
  })

  test.each([5 * MINUTE, -5 * MINUTE])('is compared by the time at Cloudflare, whatever the clock of the server says (off by %p ms)', async (off) => {
    const clock = { now: Date.now() }
    const world = await begun({ clock, api: fakeCloudflareEmail(TOKEN, () => clock.now - off) })
    const first = await sent(world)
    const firstAt = clock.now - off - 500
    clock.now += 20_000
    const second = await sent(world)
    await world.told('bounced', { ...HI, messageId: own('first'), at: firstAt, bounce: { type: 'soft', reason: '452 full' } })
    await world.told('delivered', { ...HI, messageId: own('second') })
    expect(await statusesOf(world, [first, second])).toEqual(['bounced', 'delivered'])
    const bounced = (await rowOf(world, first)).events.find(({ type }) => type === 'bounced')
    expect(bounced!.at).toBe(firstAt + off)
  })
})
