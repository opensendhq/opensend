import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { CLOUDFLARE_EMAIL_RULE_ADDRESS_MAX } from '#api/constants/cloudflare-email'
import { FAKE_CLOUDFLARE_SUBDOMAIN_ANSWERS } from '#api/constants/fake-cloudflare-email'
import { fillPath } from '#api/constants/paths'
import { inboxAddressesDropped } from '#api/lib/dashboard/inbox-addresses'
import { wipeWorkspace } from '#api/lib/dashboard/workspace-close'
import { fakeCloudflareEmail } from '#api/testing/fake-cloudflare-email'
import { APEX, cloudflareWorld, STORES, SUB, TOKEN, WORKSPACE, ZONE } from '#api-test/cloudflare-world'

type World = ReturnType<typeof cloudflareWorld>

const TAKEN = { taken: true, rejected: null, failed: null }
const MX = ['12 route1.mx.cloudflare.net.', '34 route2.mx.cloudflare.net.', '56 route3.mx.cloudflare.net.']
const opened = ({ call }: World, address: string) => call('POST', API_PATHS.DASHBOARD_INBOXES, { address })
const markOf = async ({ store }: World, id: string) => (await store.get('domains', WORKSPACE, id))!.platformRouteId
const lastDetail = (domain: any) => domain.events.at(-1).detail as string
const receivingRows = (domain: any) => domain.records.slice(5)
const statuses = (rows: any[]) => rows.map(({ status }) => status)
const rule = (id: string, zoneId: string, address: string, enabled = true, action: any = { type: 'forward', value: ['me@example.net'] }) => ({
  id,
  zoneId,
  name: 'Mine',
  enabled,
  matchers: [{ type: 'literal', field: 'to', value: address }],
  actions: [action],
})
const all = (action: any, enabled = true) => ({ name: 'All mail', enabled, matchers: [{ type: 'all' }], actions: [action] })
const forward = { type: 'forward', value: ['me@example.net'] }

describe.each(Object.keys(STORES))('the rules at Cloudflare that lead mail here, on the %s store', (kind) => {
  test.each(Object.values(FAKE_CLOUDFLARE_SUBDOMAIN_ANSWERS))('reads the records of a subdomain when Cloudflare has %s which one was asked for', async (answer) => {
    const world = cloudflareWorld(kind)
    const { api, arrive, domainAdded, published } = world
    api.state.subdomains = answer
    const made = await domainAdded(SUB)
    const done = await published(made.id)
    expect(done.body).toMatchObject({ outcome: 'published', kept: 0, conflicts: [], failures: [] })
    expect(done.body.written.map(({ type, name }: any) => `${type} ${name}`)).toEqual([`MX ${SUB}`, `MX ${SUB}`, `MX ${SUB}`, `TXT ${SUB}`])
    const rows = receivingRows(done.body.domain)
    expect(rows.map(({ type, host }: any) => [type, host])).toEqual([['MX', '@'], ['MX', '@'], ['MX', '@'], ['TXT', '@']])
    expect(statuses(rows)).toEqual(['verified', 'verified', 'verified', 'verified'])
    expect((await opened(world, `support@${SUB}`)).status).toBe(200)
    expect(await arrive({ to: `support@${SUB}` })).toEqual(TAKEN)
    const again = await published(made.id)
    const told = answer === FAKE_CLOUDFLARE_SUBDOMAIN_ANSWERS.TOLD
    expect([again.body.kept, again.body.written.length]).toEqual(told ? [4, 0] : [0, 4])
  })

  test('says which mail does not come while records of a subdomain are missing, and trusts Cloudflare over an empty look at DNS', async () => {
    const world = cloudflareWorld(kind)
    const { api, domainAdded, found, published, verified } = world
    const made = await domainAdded(SUB)
    await published(made.id)
    expect(statuses(receivingRows(await verified(made.id)))).toEqual(['verified', 'verified', 'verified', 'verified'])
    api.state.routings[0]!.names = []
    const lost = await verified(made.id)
    expect(statuses(receivingRows(lost))).toEqual(['pending', 'pending', 'pending', 'pending'])
    expect(lastDetail(lost)).toContain('MX records that Cloudflare needs for this domain are missing')
    expect(lost.status).toBe('verified')
    found[`MX ${SUB}`] = ['10 mail.elsewhere.test.']
    expect(lastDetail(await verified(made.id))).toContain('lead to another mail service')
    found[`MX ${SUB}`] = []
    const back = await published(made.id)
    expect(back.body.written).toHaveLength(4)
    expect(statuses(receivingRows(back.body.domain))).toEqual(['verified', 'verified', 'verified', 'verified'])
  })

  test.each([APEX, SUB])('waits for the public DNS where %s led its mail to another service until now', async (name) => {
    const { domainAdded, found, published, verified } = cloudflareWorld(kind)
    const made = await domainAdded(name)
    found[`MX ${name}`] = ['10 mail.elsewhere.test.']
    const done = await published(made.id)
    expect(done.body).toMatchObject({ outcome: 'published', conflicts: [], failures: [] })
    expect(statuses(receivingRows(done.body.domain).filter(({ type }: any) => type === 'MX'))).toEqual(['pending', 'pending', 'pending'])
    expect(lastDetail(done.body.domain)).toContain('the old ones can still be answered for a while')
    found[`MX ${name}`] = ['12 route1.mx.cloudflare.net.']
    const caught = await verified(made.id)
    expect(statuses(receivingRows(caught).filter(({ type }: any) => type === 'MX'))).toEqual(['verified', 'verified', 'verified'])
    expect(lastDetail(caught)).not.toContain('another mail service')
  })

  test('says that a rule of somebody else takes the mail of one address before the rule for every address does', async () => {
    const world = cloudflareWorld(kind)
    const { api, arrive, call, receives, published, verified } = world
    const made = await receives(APEX)
    const zoneId = api.state.zones[0]!.id
    expect((await opened(world, `support@${ZONE}`)).status).toBe(200)
    api.state.rules.push(rule('theirs', zoneId, `support@${ZONE}`), rule('off', zoneId, `jobs@${ZONE}`, false))
    expect(lastDetail(await verified(made.id))).toContain(`support@${ZONE}: Cloudflare already leads the mail of this address somewhere else`)
    expect((await published(made.id)).body.conflicts).toEqual([
      expect.objectContaining({ name: `support@${ZONE}`, replaceable: false }),
    ])
    expect(await markOf(world, made.id)).toBe('linked+made+heard+all')

    api.state.rules.push(rule('theirs_too', zoneId, `sales@${ZONE}`))
    const refused = await opened(world, `sales@${ZONE}`)
    expect(refused.status).toBe(409)
    expect(refused.body.error).toMatchObject({ code: 'dns_refused', message: expect.stringContaining('Remove that routing rule there first') })
    expect((await opened(world, `jobs@${ZONE}`)).status).toBe(200)
    expect(await arrive({ to: `jobs@${ZONE}` })).toEqual(TAKEN)
    api.state.silent = ['routing/rules']
    expect((await opened(world, `later@${ZONE}`)).status).toBe(200)
    api.state.silent = []
    expect((await call('GET', API_PATHS.DASHBOARD_INBOXES)).body.data).toHaveLength(3)
    expect(api.state.rules).toHaveLength(3)
  })

  test('takes the rule for every address only when nobody uses it', async () => {
    const other = { type: 'worker', value: ['opensend-mail-0000000000'] }
    const cases = [
      { held: all({ type: 'drop' }), mode: 'all', says: null },
      { held: all({ type: 'drop' }, false), mode: 'all', says: null },
      { held: all(other, false), mode: 'all', says: null },
      { held: all(forward), mode: 'listed', says: 'a catch-all rule of your own' },
      { held: all(forward, false), mode: 'listed', says: 'a catch-all rule of your own' },
      { held: all({ type: 'worker', value: ['my-own-worker'] }, false), mode: 'listed', says: 'a catch-all rule of your own' },
      { held: all(other), mode: 'listed', says: 'leads to opensend-mail-0000000000, the Worker of another server' },
    ]
    for (const { held, mode, says } of cases) {
      const world = cloudflareWorld(kind)
      const { api, domainAdded, published } = world
      const made = await domainAdded(APEX)
      const zoneId = api.state.zones[0]!.id
      api.state.catchAlls[zoneId] = held
      const done = await published(made.id)
      expect(done.body).toMatchObject({ outcome: 'published', conflicts: [], failures: [] })
      expect(await markOf(world, made.id)).toBe(`linked+made+heard+${mode}`)
      if (says) expect(lastDetail(done.body.domain)).toContain(says)
      if (mode === 'listed') expect(api.state.catchAlls[zoneId]).toEqual(held)
      else expect(api.state.catchAlls[zoneId]!.actions[0]!.value).toEqual([api.state.workers[0]!.name])
    }
  })

  test('says so when somebody led the rule for every address away, and gives each inbox a rule when it is set up again', async () => {
    const world = cloudflareWorld(kind)
    const { api, arrive, receives, published, verified } = world
    const made = await receives(APEX)
    await opened(world, `support@${ZONE}`)
    const zoneId = api.state.zones[0]!.id
    api.state.catchAlls[zoneId] = all(forward)
    const lost = await verified(made.id)
    expect(lastDetail(lost)).toContain('no longer leads to this server')
    expect(await markOf(world, made.id)).toBe('linked+made+heard+all')
    expect(api.state.rules).toHaveLength(0)
    const back = await published(made.id)
    expect(await markOf(world, made.id)).toBe('linked+made+heard+listed')
    expect(lastDetail(back.body.domain)).not.toContain('no longer leads')
    expect(await arrive({ to: `support@${ZONE}` })).toEqual(TAKEN)
  })

  test('receives on a domain that keeps an SPF record of its own, and does not ask for a change to it', async () => {
    const world = cloudflareWorld(kind)
    const { api, domainAdded, found, published, verified } = world
    const made = await domainAdded(APEX)
    const zoneId = api.state.zones[0]!.id
    found[`TXT ${ZONE}`] = ['v=spf1 include:_spf.google.com ~all', 'google-site-verification=abc']
    const done = await published(made.id)
    expect(done.body.written.map(({ type, name }: any) => `${type} ${name}`)).toEqual([`MX ${ZONE}`, `MX ${ZONE}`, `MX ${ZONE}`, `TXT cf2024-1._domainkey.${ZONE}`])
    Object.assign(api.state.routings[0]!, { status: 'misconfigured' })
    found[`MX ${ZONE}`] = MX
    const seen = await verified(made.id)
    expect(statuses(receivingRows(seen))).toEqual(['verified', 'verified', 'verified', 'verified'])
    expect(lastDetail(seen)).toContain('Mail arrives here without a change to it')
    const posts = () => api.made(`POST zones/${zoneId}/email/routing/dns`).length
    const before = posts()
    expect((await published(made.id)).body).toMatchObject({ outcome: 'published', kept: 4, written: [] })
    expect(posts()).toBe(before)

    found[`MX ${ZONE}`] = []
    const unready = await verified(made.id)
    expect(statuses(receivingRows(unready))).toEqual(['pending', 'pending', 'pending', 'pending'])
    expect(lastDetail(unready)).toContain('does not call the Email Routing of this domain ready: misconfigured')
    api.state.routings[0]!.enabled = false
    expect(lastDetail(await verified(made.id))).toContain('Email Routing is switched off for this domain')
  })

  test('keeps what it knew of a domain while the DNS does not answer', async () => {
    const { api, dns, domainAdded, found, published, verified } = cloudflareWorld(kind)
    const [sub, apex] = [await domainAdded(SUB), await domainAdded(APEX)]
    found[`TXT ${ZONE}`] = ['v=spf1 include:_spf.google.com ~all']
    for (const { id } of [sub, apex]) await published(id)
    Object.assign(api.state.routings[0]!, { status: 'misconfigured' })
    found[`MX ${ZONE}`] = MX
    found[`MX ${SUB}`] = ['10 mail.elsewhere.test.']
    const shown = async () => {
      const seen = []
      for (const { id } of [sub, apex]) {
        const domain = await verified(id)
        seen.push([domain.records.map(({ id: record, status }: any) => `${record} ${status}`), lastDetail(domain)])
      }
      return seen
    }
    const before = await shown()
    expect(before[0]![1]).toContain('lead to another mail service')
    expect(before[1]![1]).toContain('Mail arrives here without a change to it')
    dns.silent = true
    expect(await shown()).toEqual(before)
    expect((await published(apex.id)).body).toMatchObject({ outcome: 'published', kept: 4, written: [] })
    dns.silent = false
    found[`MX ${SUB}`] = MX
    expect((await shown())[0]![1]).not.toContain('another mail service')
  })

  test.each([true, false])('has the records of a zone written again while the DNS does not answer, but not where only its SPF record differs (Cloudflare names the missing ones: %p)', async (names) => {
    for (const isOwn of [false, true]) {
      const { api, dns, domainAdded, found, published, verified } = cloudflareWorld(kind)
      api.state.zoneTold = names
      const made = await domainAdded(APEX)
      const posts = () => api.made(`POST zones/${api.state.zones[0]!.id}/email/routing/dns`).length
      if (isOwn) found[`TXT ${ZONE}`] = ['v=spf1 include:_spf.google.com ~all']
      await published(made.id)
      found[`MX ${ZONE}`] = MX
      expect(statuses(receivingRows(await verified(made.id)))).not.toContain('pending')
      dns.silent = true
      const routing = api.state.routings[0]!
      routing.status = 'misconfigured'
      let before = posts()
      expect((await published(made.id)).body).toMatchObject({ outcome: 'published', failures: [] })
      expect(posts() - before).toBe(isOwn || names ? 0 : 1)

      Object.assign(routing, { status: 'misconfigured', names: [] })
      const lost = await verified(made.id)
      if (names || !isOwn) expect(lastDetail(lost)).toContain('does not call the Email Routing of this domain ready: misconfigured')
      expect(statuses(receivingRows(lost)).includes('pending')).toBe(names)
      before = posts()
      await published(made.id)
      expect(posts() - before).toBe(isOwn && !names ? 0 : 1)
      if (isOwn && !names) continue
      expect(statuses(receivingRows(await verified(made.id)))).not.toContain('pending')
    }
  })

  test('goes on receiving when Cloudflare refuses to switch on what is on, and says so where it never was', async () => {
    const api = fakeCloudflareEmail(TOKEN)
    const refuses = { next: false }
    const fetcher = (async (input: string, init?: RequestInit) => {
      const isSwitch = init?.method === 'POST' && input.endsWith('/email/routing/dns')
      if (!isSwitch || !refuses.next) return api.fetcher(input, init)
      refuses.next = false
      return Response.json({ success: false, errors: [{ code: 2099, message: 'It is on already' }] }, { status: 400 })
    }) as unknown as typeof fetch
    const world = cloudflareWorld(kind, { api: { ...api, fetcher } })
    const { arrive, domainAdded, published } = world
    const made = await domainAdded(SUB)
    refuses.next = true
    const never = await published(made.id)
    expect(never.body.error.message).toContain('It is on already')
    expect((await published(made.id)).body).toMatchObject({ outcome: 'published', failures: [] })
    refuses.next = true
    expect((await published(made.id)).body).toMatchObject({ outcome: 'published', failures: [] })
    expect(refuses.next).toBe(false)
    expect((await opened(world, `support@${SUB}`)).status).toBe(200)
    expect(await arrive({ to: `support@${SUB}` })).toEqual(TAKEN)
  })

  test('asks for a change where a rule of the same address is off, and says who holds one Cloudflare calls taken', async () => {
    const world = cloudflareWorld(kind)
    const { api, receives } = world
    await receives(SUB)
    const zoneId = api.state.zones[0]!.id
    api.state.rules.push(rule('off', zoneId, `support@${SUB}`, false))
    const refused = await opened(world, `support@${SUB}`)
    expect(refused.status).toBe(409)
    expect(refused.body.error.message).toContain('that is switched off holds this address. Delete that rule there first.')
    const ours = { type: 'worker', value: [api.state.workers[0]!.name] }
    api.state.rules = [rule('ours', zoneId, `support@${SUB}`, false, ours)]
    expect((await opened(world, `support@${SUB}`)).status).toBe(200)
    expect(api.state.rules).toEqual([expect.objectContaining({ enabled: true, actions: [ours] })])
  })

  test('makes no inbox at an address that is too long for a rule, says so, and leaves a whole zone out of it', async () => {
    const world = cloudflareWorld(kind)
    const { api, arrive, call, receives } = world
    const region = `customers-of-the-northern-region.${ZONE}`
    await receives(region)
    const most = `${'a'.repeat(CLOUDFLARE_EMAIL_RULE_ADDRESS_MAX - region.length - 1)}@${region}`
    expect(most).toHaveLength(90)
    expect((await opened(world, most)).status).toBe(200)
    expect(await arrive({ to: most })).toEqual(TAKEN)
    const refused = await opened(world, `a${most}`)
    expect(refused.status).toBe(409)
    expect(refused.body.error.message).toContain('at most 90 characters in a routing rule, and this one has more. Use a shorter address, or one at a shorter domain.')
    expect((await call('GET', API_PATHS.DASHBOARD_INBOXES)).body.data.map(({ address }: any) => address)).not.toContain(`a${most}`)
    expect(api.state.rules).toHaveLength(1)

    const wide = cloudflareWorld(kind)
    const name = `customers-of-the-northern-region-${ZONE}`
    wide.api.zone(name)
    await wide.receives(name)
    const long = `${'a'.repeat(64)}@${name}`
    expect(long.length).toBeGreaterThan(CLOUDFLARE_EMAIL_RULE_ADDRESS_MAX)
    expect((await opened(wide, long)).status).toBe(200)
    expect(await wide.arrive({ to: long })).toEqual(TAKEN)
  })

  test('leaves no rule for the forwarding address of an inbox that was not made', async () => {
    const world = cloudflareWorld(kind, { override: { forwardingDomain: SUB } })
    const { api, call, receives } = world
    await receives(SUB)
    const zoneId = api.state.zones.find(({ name }) => name === ZONE)!.id
    const address = `support@${SUB}`
    const held = () => api.state.rules.map(({ matchers }) => matchers[0]!.value)
    const made = () => call('POST', API_PATHS.DASHBOARD_INBOXES, { address, forwarding: true })
    api.state.rules = [rule('theirs', zoneId, address, false)]
    expect((await made()).status).toBe(409)
    expect(held()).toEqual([address])

    api.state.rules = []
    const both = await Promise.all([made(), made()])
    expect(both.map(({ status }) => status).toSorted()).toEqual([200, 409])
    const { body } = both.find(({ status }) => status === 200)!
    expect(held().toSorted()).toEqual([address, body.receivingAddress].toSorted())
  })

  test('keeps the rule of an address when an inbox left in another workspace goes, and drops it with its own', async () => {
    const world = cloudflareWorld(kind)
    const { api, arrive, call, receives, store } = world
    await receives(SUB)
    const inbox = (await opened(world, `support@${SUB}`)).body
    const row = (await store.get('inboxes', WORKSPACE, inbox.id))!
    const left = { ...row, id: 'inbox_left', workspaceId: 'ws_before' }
    await store.put('inboxes', left)
    await inboxAddressesDropped(store, world.ports, left)
    expect(await arrive({ to: `support@${SUB}` })).toEqual(TAKEN)
    expect(api.state.rules).toHaveLength(1)
    expect((await call('DELETE', fillPath(API_PATHS.DASHBOARD_INBOX, { id: inbox.id }))).status).toBe(200)
    expect(api.state.rules).toHaveLength(0)
  })

  test('takes away the rule of a forwarding address at the domain of another workspace when its own workspace closes', async () => {
    const world = cloudflareWorld(kind, { override: { forwardingDomain: SUB } })
    const { api, arrive, call, domainAdded, ports, receives, store } = world
    api.state.foreignMx = [ZONE]
    await domainAdded(APEX)
    await receives(SUB)
    const [own, guest] = [`own@${ZONE}`, `guest@${ZONE}`]
    const made = async (address: string) =>
      (await call('POST', API_PATHS.DASHBOARD_INBOXES, { address, forwarding: true })).body
    const stays = await made(own)
    const goes = await made(guest)
    const row = (await store.get('inboxes', WORKSPACE, goes.id))!
    await store.put('inboxes', { ...row, workspaceId: 'ws_guest' })
    await store.remove('inboxes', WORKSPACE, goes.id)
    expect(api.state.rules.map(({ matchers }) => matchers[0]!.value).toSorted()).toEqual([stays.receivingAddress, goes.receivingAddress].toSorted())
    const context = { store, ports, actor: { workspaceId: 'ws_guest' } }
    await wipeWorkspace(context as any, { id: 'ws_guest', image: null } as any)
    expect(api.state.rules.map(({ matchers }) => matchers[0]!.value)).toEqual([stays.receivingAddress])
    expect((await arrive({ to: goes.receivingAddress })).taken).toBe(false)
    expect((await arrive({ to: stays.receivingAddress })).taken).toBe(true)
  })

  test('says so on a subdomain when somebody switched Email Routing off for the zone, and nothing where it never was on', async () => {
    const world = cloudflareWorld(kind)
    const { api, published, receives, verified } = world
    const made = await receives(SUB)
    const quiet = await verified(made.id)
    expect(api.state.routings[0]!.enabled).toBe(false)
    expect(lastDetail(quiet)).not.toContain('Email Routing was switched off')
    expect(statuses(receivingRows(quiet))).toEqual(['verified', 'verified', 'verified', 'verified'])

    api.state.routings[0]!.enabled = true
    expect(statuses(receivingRows(await verified(made.id)))).toEqual(['verified', 'verified', 'verified', 'verified'])
    expect(await markOf(world, made.id)).toContain('routed')
    api.state.routings[0]!.enabled = false
    const off = await verified(made.id)
    expect(lastDetail(off)).toContain('Email Routing was switched off for the main domain at Cloudflare')
    expect(off.status).toBe('verified')
    expect(statuses(receivingRows(off))).toEqual(['pending', 'pending', 'pending', 'pending'])
    expect(lastDetail(await verified(made.id))).toContain('Email Routing was switched off')

    api.state.routings[0]!.enabled = true
    expect(statuses(receivingRows(await verified(made.id)))).toEqual(['verified', 'verified', 'verified', 'verified'])
    api.state.routings[0]!.enabled = false
    await verified(made.id)
    const again = await published(made.id)
    expect(statuses(receivingRows(again.body.domain))).toEqual(['verified', 'verified', 'verified', 'verified'])
  })

  test('goes on without the rule of an inbox that goes, also beside a rule for every address', async () => {
    const world = cloudflareWorld(kind)
    const { api, call, receives } = world
    await receives(APEX)
    const inbox = await opened(world, `support@${ZONE}`)
    const asked = api.state.calls.length
    expect((await call('DELETE', fillPath(API_PATHS.DASHBOARD_INBOX, { id: inbox.body.id }))).status).toBe(200)
    expect(api.state.calls.length).toBe(asked)
  })
})
