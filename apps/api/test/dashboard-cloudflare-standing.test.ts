import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { CLOUDFLARE_EMAIL_LISTED_GAP_MS } from '#api/constants/cloudflare-email'
import { FAKE_CLOUDFLARE_ACCOUNT } from '#api/constants/fake-cloudflare-email'
import { fillPath } from '#api/constants/paths'
import { cloudflareTokenProblem } from '#api/lib/dashboard/cloudflare-email'
import { cloudflareEmailLooked, cloudflareEmailLooksBegun } from '#api/lib/dashboard/cloudflare-email-looks'
import { cloudflareRelayNameOf } from '#api/lib/dashboard/cloudflare-email-relay'
import { fakeCloudflareEmail } from '#api/testing/fake-cloudflare-email'
import { APEX, cloudflareWorld, ENV, HOUR, letter, MINUTE, STORES, SUB, TOKEN, WORKSPACE, ZONE } from '#api-test/cloudflare-world'

type World = ReturnType<typeof cloudflareWorld>

const NEEDS = { SENDING: 'Email Sending: Edit', WORKERS: 'Workers Scripts: Edit' }
const HALF_DAY = 12 * HOUR
const depsOf = ({ store, ports }: World) => ({ store, ports, platform: null })
const looks = (world: World) => cloudflareEmailLooked(depsOf(world), world.cloudflare!)
const rowOf = async ({ store }: World, id: string) => (await store.get('domains', WORKSPACE, id))!
const detailOf = async (world: World, id: string) => (await rowOf(world, id)).events.at(-1)!.detail
const removed = ({ call }: World, id: string) => call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id }))
const lookedAfter = async (world: World, id: string, wait: number) => {
  const { at } = world.cloudflare!.looks
  const before = at.get(id) ?? 0
  world.clock.now += wait + 1_000
  await looks(world)
  return (at.get(id) ?? 0) > before
}

describe.each(Object.keys(STORES))('a domain at Cloudflare that is looked at by itself, on the %s store', (kind) => {
  test('says so when its sending was removed there, makes nothing by itself, and comes back when somebody checks it', async () => {
    const world = cloudflareWorld(kind)
    const { api, call, clock, domainAdded, verified } = world
    clock.now += MINUTE
    const made = await domainAdded()
    api.state.senders = []
    expect(await lookedAfter(world, made.id, HALF_DAY)).toBe(true)
    expect(await rowOf(world, made.id)).toMatchObject({ status: 'failed' })
    expect(await detailOf(world, made.id)).toContain('no longer set up for sending at Cloudflare. Check it again here')
    expect((await rowOf(world, made.id)).records.every(({ status }) => status === 'pending')).toBe(true)
    expect(api.state.senders).toHaveLength(0)
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status).toBeGreaterThanOrEqual(400)
    const back = await verified(made.id)
    expect(back.status).toBe('verified')
    expect(back.events.at(-1).detail).toBe('')
    expect(api.state.senders).toHaveLength(1)
  })

  test('says so when its zone left the account, and is well again by itself once the zone is back', async () => {
    const world = cloudflareWorld(kind)
    const { api, clock, domainAdded } = world
    clock.now += MINUTE
    const made = await domainAdded()
    const { zones } = api.state
    api.state.zones = [{ ...zones[0]!, id: 'zone_other', name: 'other.test' }]
    expect(await lookedAfter(world, made.id, HALF_DAY)).toBe(true)
    expect(await rowOf(world, made.id)).toMatchObject({ status: 'failed' })
    expect(await detailOf(world, made.id)).toContain('No zone of the Cloudflare account holds this domain')
    api.state.zones = zones
    expect(await lookedAfter(world, made.id, 2 * MINUTE)).toBe(true)
    expect(await rowOf(world, made.id)).toMatchObject({ status: 'verified' })
    expect(await detailOf(world, made.id)).toBe('')
  })

  test('keeps what it knew while the token lacks a permission or Cloudflare does not answer', async () => {
    const world = cloudflareWorld(kind)
    const { api, clock, domainAdded } = world
    clock.now += MINUTE
    const made = await domainAdded()
    const { records } = await rowOf(world, made.id)
    api.state.lacking = [NEEDS.SENDING]
    expect(await lookedAfter(world, made.id, HALF_DAY)).toBe(true)
    expect(await rowOf(world, made.id)).toMatchObject({ status: 'verified' })
    expect(await detailOf(world, made.id)).toContain('lacks a permission at Cloudflare: Email Sending: Edit')
    expect((await rowOf(world, made.id)).records).toEqual(records)
    api.state.lacking = []
    api.state.down = true
    const { events } = await rowOf(world, made.id)
    expect(await lookedAfter(world, made.id, HALF_DAY)).toBe(true)
    expect(await rowOf(world, made.id)).toMatchObject({ status: 'verified', events })
    api.state.down = false
    expect(await lookedAfter(world, made.id, HALF_DAY)).toBe(true)
    expect(await detailOf(world, made.id)).toBe('')
  })

  test('calls a refused check by its name, and still knows what it had read before it', async () => {
    const world = cloudflareWorld(kind)
    const { api, clock, dns, found, published, domainAdded } = world
    clock.now += MINUTE
    const { id } = await domainAdded()
    await published(id)
    api.state.standing = 'suspended'
    found[`MX ${SUB}`] = ['1 aspmx.l.google.com.']
    expect(await lookedAfter(world, id, HALF_DAY)).toBe(true)
    const read = await detailOf(world, id)
    expect(read).toContain('has suspended the sending of this account')
    expect(read).toContain('lead to another mail service')
    api.state.lacking = [NEEDS.SENDING]
    expect(await lookedAfter(world, id, HALF_DAY)).toBe(true)
    const { events, status } = await rowOf(world, id)
    expect(events.at(-1)).toMatchObject({ title: 'The check was refused', status })
    expect(events.at(-1)!.detail).toContain('lacks a permission at Cloudflare: Email Sending: Edit')
    api.state.lacking = []
    api.state.silent = ['email/sending/reputation']
    dns.silent = true
    expect(await lookedAfter(world, id, 2 * MINUTE)).toBe(true)
    expect(await detailOf(world, id)).toBe(read)
  })

  test('tells the Worker the new address of a server that moved, before anything is sent', async () => {
    const first = cloudflareWorld(kind)
    first.clock.now -= HOUR
    await first.receives(APEX)
    const addressOf = () => first.api.state.workers[0]!.bindings.find(({ name }) => name === 'SERVER_URL')!.text
    expect(addressOf()).toBe(ENV.API_URL!)
    const moved = cloudflareWorld(kind, { env: { ...ENV, API_URL: 'https://moved.opensend.test' }, store: first.store, api: first.api })
    await looks(moved)
    expect(addressOf()).toBe('https://moved.opensend.test')
    expect(moved.api.state.workers).toHaveLength(1)
  })

  test('is looked at often while it waits, seldom when all is well, and at once after a refusal', async () => {
    const world = cloudflareWorld(kind)
    const { api, call, clock, cloudflare, domainAdded } = world
    clock.now += MINUTE
    api.state.dns[SUB] = { status: 'unconfigured', errors: [{ code: 'mx.missing' }] }
    const { id } = await domainAdded()
    expect([await lookedAfter(world, id, MINUTE), await lookedAfter(world, id, MINUTE)]).toEqual([false, true])
    clock.now += HOUR
    expect(await lookedAfter(world, id, 0)).toBe(true)
    expect([await lookedAfter(world, id, 14 * MINUTE), await lookedAfter(world, id, MINUTE)]).toEqual([false, true])
    clock.now += 24 * HOUR
    expect(await lookedAfter(world, id, 0)).toBe(true)
    expect([await lookedAfter(world, id, 59 * MINUTE), await lookedAfter(world, id, MINUTE)]).toEqual([false, true])
    clock.now += 96 * HOUR
    expect(await lookedAfter(world, id, 0)).toBe(true)
    expect([await lookedAfter(world, id, 11 * HOUR), await lookedAfter(world, id, HOUR)]).toEqual([false, true])

    delete api.state.dns[SUB]
    expect(await lookedAfter(world, id, HALF_DAY)).toBe(true)
    expect(await rowOf(world, id)).toMatchObject({ status: 'verified' })
    expect([await lookedAfter(world, id, 11 * HOUR), await lookedAfter(world, id, HOUR)]).toEqual([false, true])

    api.state.senders = []
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status).toBeGreaterThanOrEqual(400)
    expect(cloudflare!.looks.doubted.has(SUB)).toBe(true)
    expect(await lookedAfter(world, id, MINUTE)).toBe(true)
    expect(await rowOf(world, id)).toMatchObject({ status: 'failed' })
    expect(cloudflare!.looks.doubted.size).toBe(0)
  })

  test('goes on being looked at while its mail does not come, and stops when it does', async () => {
    const world = cloudflareWorld(kind)
    const { api, clock, receives } = world
    clock.now += MINUTE
    const { id } = await receives(SUB)
    api.state.routings[0]!.names = []
    expect(await lookedAfter(world, id, HALF_DAY)).toBe(true)
    expect(await rowOf(world, id)).toMatchObject({ status: 'verified' })
    expect(await detailOf(world, id)).toContain('MX records that Cloudflare needs for this domain are missing')
    expect([await lookedAfter(world, id, MINUTE), await lookedAfter(world, id, MINUTE)]).toEqual([false, true])
    api.state.routings[0]!.names = [SUB]
    expect(await lookedAfter(world, id, 2 * MINUTE)).toBe(true)
    expect(await detailOf(world, id)).not.toContain('missing')
    expect(await lookedAfter(world, id, HOUR)).toBe(false)
  })

  test('holds up nobody: the looks run one round at a time, beside the minute that started them', async () => {
    const world = cloudflareWorld(kind)
    const { api, cloudflare, domainAdded } = world
    await domainAdded()
    let release = (): void => undefined
    const { store } = world
    const held = { ...store, findMany: () => new Promise<never[]>((done) => { release = () => done([]) }) }
    cloudflareEmailLooksBegun({ ...depsOf(world), store: held as typeof store }, cloudflare)
    const { running } = cloudflare!.looks
    expect(running).not.toBeNull()
    cloudflareEmailLooksBegun(depsOf(world), cloudflare)
    expect(cloudflare!.looks.running).toBe(running)
    release()
    cloudflare!.looks.running = null
    cloudflareEmailLooksBegun({ ...depsOf(world), store: { ...store, findMany: () => Promise.reject(new Error('locked')) } as typeof store }, cloudflare)
    await cloudflare!.looks.running
    expect(cloudflare!.looks.running).toBeNull()
    cloudflareEmailLooksBegun(depsOf(world), null)
    expect(api.state.workers).toHaveLength(1)
  })
})

describe.each(Object.keys(STORES))('what is at Cloudflare already when a domain comes, on the %s store', (kind) => {
  test('names a recipient on the list that would stop a whole email, and switches that off where it made the domain', async () => {
    const world = cloudflareWorld(kind)
    const { api, domainAdded, verified } = world
    const zone = api.zone(ZONE)
    api.state.senders.push({ tag: 'theirs', zoneId: zone.id, name: APEX, enabled: true, drops: false })
    const theirs = await domainAdded(APEX)
    expect(theirs.status).toBe('verified')
    expect(theirs.events.at(-1).detail).toContain('one recipient on the suppression list stops the whole email. Turn on "Drop suppressed recipients"')
    expect(api.state.senders[0]!.drops).toBe(false)
    api.state.senders[0]!.drops = true
    expect((await verified(theirs.id)).events.at(-1).detail).toBe('')

    const ours = await domainAdded(SUB)
    api.state.senders[1]!.drops = false
    const again = await verified(ours.id)
    expect(api.state.senders[1]!.drops).toBe(true)
    expect(again.events.at(-1).detail).toBe('')
  })

  test('switches on a sending domain that was off, and leaves it there when the domain goes', async () => {
    const world = cloudflareWorld(kind)
    const { api, domainAdded } = world
    const zone = api.zone(ZONE)
    api.state.senders.push({ tag: 'theirs', zoneId: zone.id, name: SUB, enabled: false, drops: false })
    const made = await domainAdded()
    expect(made.status).toBe('verified')
    expect(api.state.senders).toEqual([expect.objectContaining({ tag: 'theirs', enabled: true, drops: true })])
    expect((await removed(world, made.id)).status).toBe(200)
    expect(api.state.senders.map(({ tag }) => tag)).toEqual(['theirs'])
  })

  test('names the subscription that takes its reports, and replaces one an earlier start of this server left', async () => {
    const world = cloudflareWorld(kind)
    const { api, cloudflare, domainAdded, verified } = world
    const zone = api.zone(ZONE)
    const taken = { id: 'sub_other', accountId: FAKE_CLOUDFLARE_ACCOUNT, name: 'reports of my own', enabled: true, zoneId: zone.id, domain: SUB, queueId: 'queue_other', events: [] }
    api.state.subscriptions.push(taken)
    const made = await domainAdded()
    expect(made.status).toBe('verified')
    expect(made.events.at(-1).detail).toContain('Another subscription at Cloudflare, reports of my own, already takes the reports about this domain')
    expect(made.events.at(-1).detail).toContain('what becomes of an email is not known here')
    expect(api.state.subscriptions).toEqual([taken])

    taken.name = `${await cloudflareRelayNameOf(cloudflare!)}-${SUB}`
    const again = await verified(made.id)
    expect(again.events.at(-1).detail).toBe('')
    expect(api.state.subscriptions).toEqual([expect.objectContaining({ name: taken.name, queueId: api.state.queues[0]!.id, domain: SUB })])
    expect(api.state.subscriptions[0]!.id).not.toBe('sub_other')
    expect((await removed(world, made.id)).status).toBe(200)
    expect(api.state.subscriptions).toHaveLength(0)
  })

  test('takes its report subscription away even when somebody deleted the queue', async () => {
    const world = cloudflareWorld(kind)
    const { api, domainAdded } = world
    const made = await domainAdded()
    api.state.subscriptions.push({ id: 'sub_mine', accountId: FAKE_CLOUDFLARE_ACCOUNT, name: 'mine', enabled: true, zoneId: api.state.zones[0]!.id, domain: 'another.test', queueId: 'queue_mine', events: [] })
    api.state.queues = []
    expect((await removed(world, made.id)).status).toBe(200)
    expect(api.state.subscriptions.map(({ id }) => id)).toEqual(['sub_mine'])
    expect(api.state.workers).toHaveLength(0)
  })

  test('takes back what it made there when adding the domain fails half way', async () => {
    const api = fakeCloudflareEmail(TOKEN)
    const refusing = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = new Request(input, init)
      if (!request.url.endsWith('/dns/status')) return api.fetcher(request)
      return Response.json({ success: false, errors: [{ code: 10001, message: 'No status' }], result: null }, { status: 400 })
    }) as typeof fetch
    const world = cloudflareWorld(kind, { api: { ...api, fetcher: refusing } })
    api.zone(ZONE)
    const refused = await world.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: SUB })
    expect(refused.status).toBe(409)
    expect(refused.body.error.code).toBe('domain_refused')
    expect([api.state.senders, api.state.subscriptions, api.state.queues, api.state.workers].map((held) => held.length)).toEqual([0, 0, 0, 0])
    expect(await world.store.findMany('domains', 'name', SUB)).toHaveLength(0)
  })

  test('leaves the Worker and the queue to a domain that is being added while the last one goes', async () => {
    const world = cloudflareWorld(kind)
    const { api, clock, domainAdded, store } = world
    const made = await domainAdded()
    const row = await rowOf(world, made.id)
    const adding = { ...row, id: 'domain_adding', name: `new.${ZONE}`, platformDomainId: null, platformRouteId: null, createdAt: clock.now }
    await store.put('domains', adding)
    expect((await removed(world, made.id)).status).toBe(200)
    expect([api.state.queues, api.state.workers].map((held) => held.length)).toEqual([1, 1])
    await store.replace('domains', { ...adding, createdAt: clock.now - 11 * MINUTE })
    const last = await domainAdded()
    expect((await removed(world, last.id)).status).toBe(200)
    expect([api.state.queues, api.state.workers].map((held) => held.length)).toEqual([0, 0])
  })

  test('lets a domain go whose zone the token no longer sees and whose account it may not touch', async () => {
    const world = cloudflareWorld(kind)
    const { api, domainAdded } = world
    const made = await domainAdded()
    api.state.zones = [{ ...api.state.zones[0]!, id: 'zone_other', name: 'other.test' }]
    api.state.lacking = [NEEDS.WORKERS]
    expect((await removed(world, made.id)).status).toBe(200)
    expect(await world.store.findMany('domains', 'name', SUB)).toHaveLength(0)
  })
})

describe('the clock of a server that sends through Cloudflare', () => {
  test('keeps nothing for longer than was meant when it is set back', async () => {
    const world = cloudflareWorld('memory')
    const { api, clock, domainAdded, waits } = world
    await domainAdded()
    const link = world.cloudflare!
    const account = FAKE_CLOUDFLARE_ACCOUNT
    const handing: any = { waits: false, asked: false }
    const zonesAsked = () => api.made('GET zones').length

    link.pause(account, { until: clock.now + 10 * MINUTE, reason: 'full' })
    expect(link.pausedFor(account, handing)).toBe('full')
    clock.now -= HOUR
    expect(link.pausedFor(account, handing)).toBeNull()

    await link.listTurn(account)
    await link.listTurn(account)
    expect(waits.splice(0)).toEqual([CLOUDFLARE_EMAIL_LISTED_GAP_MS])
    clock.now -= HOUR
    await link.listTurn(account)
    expect(waits).toEqual([])

    const relay = { url: 'https://relay.test' } as any
    link.relayDue(account)
    link.relayNoted(account, relay)
    link.addressNoted(`support@${SUB}`, true)
    await link.zoneOf(ZONE)
    const asked = zonesAsked()
    await link.zoneOf(ZONE)
    expect([link.relayDue(account), link.relayOf(account), link.addressIsNew(`support@${SUB}`), zonesAsked()]).toEqual([false, relay, true, asked])
    clock.now -= 24 * HOUR
    await link.zoneOf(ZONE)
    expect([link.relayDue(account), link.relayOf(account), link.addressIsNew(`support@${SUB}`), zonesAsked()]).toEqual([true, null, false, asked + 1])
  })
})

describe('the token of a Cloudflare account', () => {
  test('is taken only when it sees every account the domains of the server are in', async () => {
    const api = fakeCloudflareEmail(TOKEN)
    api.zone('mine.test', { accountId: 'acc_mine', accountName: 'Mine' })
    const problem = (accounts: string[]) => cloudflareTokenProblem(TOKEN, 'https://cloudflare.test', { accounts, fetcher: api.fetcher })
    expect(await problem([])).toBeNull()
    expect(await problem(['acc_mine'])).toBeNull()
    expect(await problem(['acc_other'])).toContain('belongs to another Cloudflare account than the domains of this server')
    expect(await problem(['acc_mine', 'acc_other'])).toContain('belongs to another Cloudflare account')
    api.zone('other.test', { accountId: 'acc_other', accountName: 'Other' })
    expect(await problem(['acc_mine', 'acc_other'])).toBeNull()
  })

  test('is held to what it may do in the account the domains are in, and else to the one it does most in', async () => {
    const api = fakeCloudflareEmail(TOKEN)
    api.zone('narrow.test', { accountId: 'acc_narrow', accountName: 'Narrow' })
    api.zone('wide.test', { accountId: 'acc_wide', accountName: 'Wide' })
    const narrowing = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = new Request(input, init)
      const narrow = api.state.zones.find(({ accountId }) => accountId === 'acc_narrow')!
      if (!request.url.includes('acc_narrow/') && !request.url.includes(narrow.id)) return api.fetcher(request)
      return Response.json({ success: false, errors: [{ code: 10000, message: 'Authentication error' }], result: null }, { status: 403 })
    }) as typeof fetch
    const problem = (accounts: string[]) => cloudflareTokenProblem(TOKEN, 'https://cloudflare.test', { accounts, fetcher: narrowing })
    expect(await problem([])).toBeNull()
    expect(await problem(['acc_wide'])).toBeNull()
    expect(await problem(['acc_narrow'])).toContain('lacks permissions at Cloudflare')
  })
})
