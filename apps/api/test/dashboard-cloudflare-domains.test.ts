import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { CLOUDFLARE_EMAIL_PERMISSIONS } from '#api/constants/cloudflare-names'
import { fillPath } from '#api/constants/paths'
import { cloudflareTokenProblem, dashboardCloudflareEmail } from '#api/lib/dashboard/cloudflare-email'
import { dashboardHash } from '#api/lib/dashboard/ports'
import { FAKE_CLOUDFLARE_ACCOUNT } from '#api/constants/fake-cloudflare-email'
import { fakeCloudflareEmail } from '#api/testing/fake-cloudflare-email'
import { API, APEX, cloudflareWorld, ENV, HOUR, letter, STORES, SUB, TOKEN, WORKSPACE, ZONE } from '#api-test/cloudflare-world'

const ACCOUNT = `accounts/${FAKE_CLOUDFLARE_ACCOUNT}`
const GLOBAL_KEY = '0123456789abcdef0123456789abcdef01234'
const NEEDS = CLOUDFLARE_EMAIL_PERMISSIONS
const lines = (records: any[]) => records.map(({ type, host, status }) => `${type} ${host} ${status}`)
const service = async (world: ReturnType<typeof cloudflareWorld>, id: string) =>
  (await world.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.services.find((each: any) => each.id === id)

describe.each(Object.keys(STORES))('a domain at Cloudflare on the %s store', (kind) => {
  test('is offered only on a server of one\'s own that holds a token', () => {
    const store = STORES[kind]!()
    const tools = { now: Date.now, hash: dashboardHash, lookup: async () => [], wait: async () => undefined }
    expect(dashboardCloudflareEmail({ ...ENV, SELF_HOSTED: '' }, store, tools)).toBeNull()
    expect(dashboardCloudflareEmail({ ...ENV, CLOUDFLARE_EMAIL_TOKEN: ' ' }, store, tools)).toBeNull()
    expect(dashboardCloudflareEmail(ENV, store, tools)).not.toBeNull()
  })

  test('is taken in one step: Cloudflare writes the records, and one Worker and one queue lead back here', async () => {
    const { api, call, domainAdded, store, clock } = cloudflareWorld(kind)
    const made = await domainAdded()
    expect(made.status).toBe('verified')
    expect(lines(made.records)).toEqual([
      'MX cf-bounce verified',
      'MX cf-bounce verified',
      'TXT cf-bounce verified',
      'TXT cf-bounce._domainkey verified',
      'TXT _dmarc verified',
      'MX @ pending',
      'MX @ pending',
      'MX @ pending',
      'TXT @ pending',
    ])
    expect(new Set(made.records.map((record: any) => record.id)).size).toBe(9)
    expect(made.records[3].value).toBe('v=DKIM1; h=sha256; k=rsa; p=MIIBIjAN')
    expect(made.records[0]).toMatchObject({ value: 'route1.mx.cloudflare.net', priority: 12 })

    const [zone] = api.state.zones
    expect(api.state.senders).toEqual([
      expect.objectContaining({ name: SUB, zoneId: zone!.id, enabled: true, drops: true }),
    ])
    const [queue] = api.state.queues
    const [worker] = api.state.workers
    expect(api.state.queues).toHaveLength(1)
    expect(api.state.workers).toHaveLength(1)
    expect(worker!.name).toMatch(/^opensend-mail-[0-9a-f]{10}$/)
    expect(queue!.name).toBe(worker!.name)
    expect(queue!.consumers).toEqual([
      expect.objectContaining({ script: worker!.name, settings: expect.objectContaining({ batch_size: 25, max_retries: 100 }) }),
    ])
    expect(worker!.bindings).toEqual([
      { type: 'plain_text', name: 'SERVER_URL', text: API },
      { type: 'plain_text', name: 'RELAY_VERSION', text: expect.stringMatching(/^[0-9a-f]{32}$/) },
      { type: 'secret_text', name: 'SERVER_SECRET', text: expect.stringMatching(/^[0-9a-f]{64}$/) },
    ])
    expect(JSON.stringify(worker)).not.toContain(TOKEN)
    expect(JSON.stringify(worker)).not.toContain(ENV.AUTH_SECRET!)
    expect(api.state.subscriptions).toEqual([
      expect.objectContaining({
        domain: SUB,
        zoneId: zone!.id,
        queueId: queue!.id,
        enabled: true,
        events: ['message.delivered', 'message.deferred', 'message.bounced', 'message.failed', 'message.rejected', 'message.complained'],
      }),
    ])

    const row = await store.get('domains', WORKSPACE, made.id)
    expect(row).toMatchObject({
      platformDomainId: `cloudflare:${FAKE_CLOUDFLARE_ACCOUNT}:${zone!.id}:${api.state.senders[0]!.tag}`,
      platformRouteId: 'linked+made+heard',
    })
    const link = await store.get('platform_links', WORKSPACE, 'link')
    expect(link).toMatchObject({ state: 'ready', keyId: 'cloudflare', keyToken: null, webhookSecret: null, refusal: null })
    expect(JSON.stringify(await store.rows('domains', { workspaceId: WORKSPACE, limit: 10, offset: 0 }))).not.toContain(TOKEN)

    clock.now += 60_001
    const uploads = api.made(`PUT ${ACCOUNT}/workers/scripts/${worker!.name}`).length
    const again = await call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: made.id }))
    expect(again.body.status).toBe('verified')
    expect(again.body.events).toHaveLength(made.events.length)
    expect(api.made(`PUT ${ACCOUNT}/workers/scripts/${worker!.name}`)).toHaveLength(uploads)
    expect([api.state.senders, api.state.queues, api.state.workers, api.state.subscriptions].map((held) => held.length)).toEqual([1, 1, 1, 1])
    expect(api.state.queues[0]!.consumers).toHaveLength(1)
  })

  test('shares the Worker and the queue with every other domain of the account', async () => {
    const { api, domainAdded } = cloudflareWorld(kind)
    await domainAdded(SUB)
    await domainAdded(APEX)
    expect(api.state.queues).toHaveLength(1)
    expect(api.state.workers).toHaveLength(1)
    expect(api.state.subscriptions.map(({ domain }) => domain)).toEqual([SUB, APEX])
  })

  test('says what to do when no zone of the account holds it, and when the zone is not live yet', async () => {
    const { api, call } = cloudflareWorld(kind)
    api.zone('another.test')
    const asked = () => call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: SUB })
    const refused = await asked()
    expect(refused.status).toBe(409)
    expect(refused.body.error).toMatchObject({ code: 'domain_refused', message: expect.stringContaining('No zone of the Cloudflare account holds this domain') })
    expect(api.state.senders).toHaveLength(0)
    expect(api.state.workers).toHaveLength(0)

    const zone = api.zone(ZONE, { status: 'pending' })
    const waiting = await asked()
    expect(waiting.status).toBe(409)
    expect(waiting.body.error.message).toContain('Point the nameservers')
    expect((await call('GET', API_PATHS.DASHBOARD_DOMAINS)).body.data.some((row: any) => row.name === SUB)).toBe(false)
    zone.status = 'active'
    expect((await asked()).body.status).toBe('verified')
  })

  test('looks for the zone from the whole name up, so a zone of its own wins over its parent', async () => {
    const { api, domainAdded } = cloudflareWorld(kind)
    api.zone(ZONE)
    const own = api.zone(SUB)
    await domainAdded(SUB)
    expect(api.state.senders).toEqual([expect.objectContaining({ zoneId: own.id })])
    const looked = api.made('GET zones').find(({ query }) => query.name)
    expect(looked!.query.name).toBe(SUB)
  })

  test('waits for records Cloudflare has not written yet, and has it write them', async () => {
    const { api, domainAdded, verified } = cloudflareWorld(kind)
    api.state.dns[SUB] = { status: 'unconfigured', errors: [{ code: 'mx.missing' }, { code: 'dkim.missing' }] }
    const made = await domainAdded()
    expect(made.status).toBe('pending')
    expect(made.events.at(-1).detail).toContain('Verify again in a minute')
    expect(lines(made.records).slice(0, 2)).toEqual(['MX cf-bounce pending', 'MX cf-bounce pending'])
    expect(api.made(`POST zones/${api.state.zones[0]!.id}/email/sending/subdomains/${api.state.senders[0]!.tag}/dns`)).toHaveLength(1)
    api.state.dns[SUB] = { status: 'unconfigured', errors: [], repairs: true }
    const again = await verified(made.id)
    expect(again.status).toBe('verified')
    expect(lines(again.records)[0]).toBe('MX cf-bounce verified')
  })

  test('names the record that stands in the way', async () => {
    const { api, domainAdded } = cloudflareWorld(kind)
    const foreign = { type: 'TXT', name: `cf-bounce.${SUB}`, content: '"v=spf1 -all"', ttl: 1 }
    api.state.dns[SUB] = { status: 'misconfigured', errors: [{ code: 'spf.foreign', existing: foreign }] }
    const made = await domainAdded()
    expect(made.status).toBe('pending')
    expect(made.events.at(-1).detail).toContain(`At cf-bounce.${SUB}: another SPF record stands where Cloudflare writes its own.`)
    expect(made.events.at(-1).detail).not.toContain('Verify again in a minute')
    expect(lines(made.records).slice(0, 5)).toEqual([
      'MX cf-bounce verified',
      'MX cf-bounce verified',
      'TXT cf-bounce pending',
      'TXT cf-bounce._domainkey verified',
      'TXT _dmarc verified',
    ])
  })

  test('says on a main domain what the DMARC record Cloudflare writes does to other senders, and shows the one that is there', async () => {
    const { clock, dns, domainAdded, found, verified } = cloudflareWorld(kind)
    const name = `TXT _dmarc.${APEX}`
    const policy = (domain: any) => domain.records.find(({ host }: any) => host === '_dmarc').value
    const note = (domain: any) => domain.events.at(-1).detail
    const made = await domainAdded(APEX)
    expect(made.status).toBe('verified')
    expect(note(made)).toContain('If another service also sends from this domain, change that record to p=none there')
    expect(policy(made)).toBe('v=DMARC1; p=reject;')

    found[name] = ['google-site-verification=1', 'v=DMARC1; p=reject;']
    clock.now += 2 * 60 * 60_000
    expect(note(await verified(made.id))).toContain('the DMARC record Cloudflare writes')
    dns.silent = true
    expect(note(await verified(made.id))).toContain('the DMARC record Cloudflare writes')
    dns.silent = false

    found[name] = ['v=DMARC1; p=none; rua=mailto:dmarc@acme.test']
    const changed = await verified(made.id)
    expect(note(changed)).not.toContain('DMARC')
    expect(policy(changed)).toBe('v=DMARC1; p=none; rua=mailto:dmarc@acme.test')
    dns.silent = true
    const unseen = await verified(made.id)
    expect(note(unseen)).not.toContain('DMARC')
    expect(policy(unseen)).toBe('v=DMARC1; p=none; rua=mailto:dmarc@acme.test')
    dns.silent = false

    delete found[name]
    expect(note(await verified(made.id))).not.toContain('DMARC')
  })

  test('says it of a new domain too while the DNS answers nothing', async () => {
    const { dns, domainAdded } = cloudflareWorld(kind)
    dns.silent = true
    expect((await domainAdded(APEX)).events.at(-1).detail).toContain('the DMARC record Cloudflare writes')
  })

  test('says nothing of it on a subdomain, where nobody else sends from', async () => {
    const { domainAdded } = cloudflareWorld(kind)
    expect((await domainAdded(SUB)).events.at(-1).detail).toBe('')
  })

  test('takes records somebody unlocked as good', async () => {
    const { api, domainAdded } = cloudflareWorld(kind)
    api.state.dns[SUB] = { status: 'unlocked', errors: [] }
    expect((await domainAdded()).status).toBe('verified')
  })

  test('says that the account sends only to verified addresses, and fails while it is suspended', async () => {
    const { api, domainAdded, verified } = cloudflareWorld(kind)
    api.state.mode = 'verified_only'
    const made = await domainAdded()
    expect(made.status).toBe('verified')
    expect(made.events.at(-1).detail).toContain('Workers Paid')
    api.state.standing = 'suspended'
    const stopped = await verified(made.id)
    expect(stopped.status).toBe('failed')
    expect(stopped.events.at(-1).title).toBe('Not verified')
    expect(stopped.events.at(-1).detail).toContain('suspended the sending')
    api.state.standing = 'healthy'
    api.state.mode = 'arbitrary'
    expect((await verified(made.id)).status).toBe('verified')
  })

  test('notes a reason once, also after a publish, and drops it once it is gone', async () => {
    const { api, call, domainAdded, verified } = cloudflareWorld(kind)
    api.state.mode = 'verified_only'
    const made = await domainAdded()
    const noted = made.events.length
    expect((await verified(made.id)).events).toHaveLength(noted)
    const published = await call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_PUBLISH, { id: made.id }), {})
    expect(published.status).toBe(200)
    expect(published.body.domain.events.slice(noted).map(({ title, detail }: any) => [title, detail])).toEqual([
      ['Records published', `4 records written in the zone ${ZONE}.`],
      ['Every record verified', expect.stringContaining('only the mail of addresses that have an inbox here')],
    ])
    const again = await call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_PUBLISH, { id: made.id }), {})
    expect(again.body.domain.events.slice(noted + 2).map(({ title }: any) => title)).toEqual(['Records published'])
    expect((await verified(made.id)).events).toHaveLength(noted + 3)
  })

  test('drops a reason that no longer holds', async () => {
    const { api, domainAdded, verified } = cloudflareWorld(kind)
    api.state.mode = 'verified_only'
    const made = await domainAdded()
    expect(made.events.at(-1).detail).toContain('Workers Paid')
    api.state.mode = 'arbitrary'
    const freed = await verified(made.id)
    expect(freed.status).toBe('verified')
    expect(freed.events).toHaveLength(made.events.length + 1)
    expect(freed.events.at(-1).detail).toBe('')
    expect(new Set(freed.events.map(({ id }: any) => id)).size).toBe(freed.events.length)
    expect((await verified(made.id)).events).toHaveLength(freed.events.length)
  })

  test('belongs to one workspace of the server only', async () => {
    const { api, call, domainAdded, ports, store, verified } = cloudflareWorld(kind)
    const mine = await domainAdded()
    const other = { id: 'dom_other', workspaceId: 'ws_other', createdAt: Date.now() + 1_000, updatedAt: Date.now(), name: SUB, status: 'pending', region: 'us-east-1', openTracking: true, clickTracking: false, platformDomainId: null, platformRouteId: null, records: [], events: [] }
    await expect(ports.domains!.add(other as any)).rejects.toMatchObject({ code: 'domain_refused', message: expect.stringContaining('Another workspace of this server has this domain.') })
    await store.put('domains', other as any)
    await expect(ports.domains!.check(other as any)).rejects.toMatchObject({ code: 'domain_refused' })
    expect((await verified(mine.id)).status).toBe('verified')
    expect(api.state.senders).toHaveLength(1)
    expect((await call('GET', API_PATHS.DASHBOARD_DOMAINS)).body.data.filter((row: any) => row.name === SUB)).toHaveLength(1)
  })

  test('takes with it what was made for it, and the Worker with the last domain', async () => {
    const { api, call, receives } = cloudflareWorld(kind)
    const first = await receives(SUB)
    const second = await receives(APEX)
    await call('POST', API_PATHS.DASHBOARD_INBOXES, { address: `support@${SUB}` })
    expect(api.state.rules).toHaveLength(1)
    expect(api.state.catchAlls[api.state.zones[0]!.id]).toMatchObject({ enabled: true })

    expect((await call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: first.id }))).status).toBe(200)
    expect(api.state.senders.map(({ name }) => name)).toEqual([APEX])
    expect(api.state.subscriptions.map(({ domain }) => domain)).toEqual([APEX])
    expect(api.state.rules).toHaveLength(0)
    expect(api.state.workers).toHaveLength(1)

    expect((await call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: second.id }))).status).toBe(200)
    expect(api.state.catchAlls[api.state.zones[0]!.id]).toMatchObject({ enabled: false, actions: [{ type: 'drop' }] })
    expect([api.state.senders, api.state.subscriptions, api.state.queues, api.state.workers].map((held) => held.length)).toEqual([0, 0, 0, 0])
    expect(api.state.routings[0]!.enabled).toBe(true)
  })

  test('leaves a sending domain it did not make at Cloudflare as it is, when it comes and when it goes', async () => {
    const { api, call, domainAdded } = cloudflareWorld(kind)
    const zone = api.zone(ZONE)
    api.state.senders.push({ tag: 'theirs', zoneId: zone.id, name: SUB, enabled: true, drops: false })
    const made = await domainAdded()
    expect(made.status).toBe('verified')
    expect(api.state.senders[0]).toMatchObject({ tag: 'theirs', drops: false })
    await call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: made.id }))
    expect(api.state.senders.map(({ tag }) => tag)).toEqual(['theirs'])
    expect(api.state.workers).toHaveLength(0)
  })

  test('can go when its zone has left the account, and when the token was taken away', async () => {
    const first = cloudflareWorld(kind)
    const made = await first.domainAdded()
    first.api.state.zones[0]!.name = 'moved.test'
    expect((await first.call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: made.id }))).status).toBe(200)
    expect(first.api.state.subscriptions).toHaveLength(0)
    expect(first.api.state.workers).toHaveLength(0)

    const second = cloudflareWorld(kind)
    const held = await second.domainAdded()
    second.api.state.token = 'another_token_that_is_forty_characters_x'
    expect((await second.call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: held.id }))).status).toBe(200)
    expect((await second.call('GET', API_PATHS.DASHBOARD_DOMAINS)).body.data.some((row: any) => row.id === held.id)).toBe(false)
  })

  test('stays while Cloudflare does not answer, so nothing is left behind there', async () => {
    const { api, call, domainAdded } = cloudflareWorld(kind)
    const made = await domainAdded()
    api.state.down = true
    expect((await call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: made.id }))).status).toBe(503)
    api.state.down = false
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: made.id }))).status).toBe(200)
  })

  test('still sends where Cloudflare may report nothing here, and says so', async () => {
    const world = cloudflareWorld(kind)
    const { api, call, domainAdded, store, verified } = world
    api.state.lacking = [NEEDS.WORKERS]
    const made = await domainAdded()
    expect(made.status).toBe('verified')
    expect(made.events.at(-1).detail).toContain('lacks a permission at Cloudflare: Workers Scripts: Edit.')
    expect(made.events.at(-1).detail).toContain('what becomes of an email is not known here')
    expect((await store.get('domains', WORKSPACE, made.id))!.platformRouteId).toBe('linked+made')
    expect((await service(world, 'sending')).state).toBe('ok')
    expect((await service(world, 'receiving')).state).toBe('degraded')
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(sent.body.status).toBe('sent')

    api.state.lacking = []
    const again = await verified(made.id)
    expect(again.status).toBe('verified')
    expect((await store.get('domains', WORKSPACE, made.id))!.platformRouteId).toBe('linked+made+heard')
    expect((await service(world, 'receiving')).state).toBe('ok')
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).body.status).toBe('queued')
  })

  test('makes no Worker for a server Cloudflare cannot reach', async () => {
    const { api, domainAdded, published } = cloudflareWorld(kind, { env: { ...ENV, API_URL: 'http://192.168.1.4:3000' } })
    const made = await domainAdded()
    expect(made.status).toBe('verified')
    expect(made.events.at(-1).detail).toContain('not a public https address')
    expect(api.state.workers).toHaveLength(0)
    expect(api.state.queues).toHaveLength(0)
    const refused = await published(made.id)
    expect(refused.status).toBe(409)
    expect(refused.body.error).toMatchObject({ code: 'dns_refused', message: expect.stringContaining('not a public https address') })
    expect(api.state.routings.some(({ enabled }) => enabled)).toBe(false)
  })

  test('says of a Global API Key in the settings file what it is, and lets a domain go that it cannot reach', async () => {
    const { api, domainAdded, store } = cloudflareWorld(kind)
    const made = await domainAdded()
    const { call } = cloudflareWorld(kind, { api, store, env: { ...ENV, CLOUDFLARE_EMAIL_TOKEN: GLOBAL_KEY } })
    await store.remove('platform_links', WORKSPACE, 'link')
    const refused = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: `other.${ZONE}` })
    expect(refused.body.error).toMatchObject({ code: 'platform_link_refused', message: expect.stringContaining('This is the Global API Key of Cloudflare') })
    expect(await store.get('platform_links', WORKSPACE, 'link')).toMatchObject({ state: 'refused', refusal: 'global_key' })
    expect((await call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: made.id }))).status).toBe(200)
    expect(await store.get('domains', WORKSPACE, made.id)).toBeNull()
  })

  test('names the address a token may not be used from, and leaves its domains where they are until it may', async () => {
    const { api, call, domainAdded, store } = cloudflareWorld(kind)
    const made = await domainAdded()
    const sentence = 'The API token may not be used from 2001:db8::17, the address Cloudflare sees this server at.'
    api.state.barredFrom = '2001:db8::17'
    expect(await cloudflareTokenProblem(TOKEN, 'https://cloudflare.test', { fetcher: api.fetcher })).toStartWith(sentence)
    const kept = await call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: made.id }))
    expect(kept.status).toBe(409)
    expect(kept.body.error).toMatchObject({ code: 'domain_refused', message: expect.stringContaining(sentence) })
    await store.remove('platform_links', WORKSPACE, 'link')
    const refused = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: `other.${ZONE}` })
    expect(refused.body.error).toMatchObject({ code: 'platform_link_refused', message: expect.stringContaining(sentence) })
    expect(await store.get('platform_links', WORKSPACE, 'link')).toMatchObject({ refusal: 'place_refused|2001:db8::17' })
    api.state.barredFrom = ''
    expect((await call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: made.id }))).status).toBe(200)
  })

  test('refuses a token Cloudflare does not know, and tries again a minute later when Cloudflare does not answer', async () => {
    const first = cloudflareWorld(kind)
    first.api.zone(ZONE)
    first.api.state.token = 'another_token_that_is_forty_characters_x'
    const refused = await first.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: SUB })
    expect(refused.status).toBe(409)
    expect(refused.body.error).toMatchObject({ code: 'platform_link_refused', message: expect.stringContaining('did not accept the API token') })
    expect(await first.store.get('platform_links', WORKSPACE, 'link')).toMatchObject({ state: 'refused', refusal: 'token_refused' })

    const second = cloudflareWorld(kind)
    second.api.zone(ZONE)
    second.api.state.down = true
    const late = await second.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: SUB })
    expect(late.status).toBe(503)
    expect(late.body.error.code).toBe('platform_unreachable')
    expect(await second.store.get('platform_links', WORKSPACE, 'link')).toMatchObject({ state: 'pending' })
    second.api.state.down = false
    second.clock.now += 60_001
    expect((await second.domainAdded()).status).toBe('verified')
  })

  test('keeps a domain whose records Cloudflare could not read out yet, so what was made there is not lost', async () => {
    const { api, call, domainAdded, store, verified } = cloudflareWorld(kind)
    api.state.silent = ['dns/status', 'email/routing']
    const made = await domainAdded()
    expect(made.status).toBe('pending')
    expect(made.records).toEqual([])
    expect(made.events.at(-1).detail).toContain('Verify again in a minute')
    expect((await store.get('domains', WORKSPACE, made.id))!.platformRouteId).toBe('linked+made+heard')
    api.state.silent = []
    expect((await verified(made.id)).status).toBe('verified')
    api.state.silent = ['dns/status']
    expect((await call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: made.id }))).status).toBe(503)
    expect((await store.get('domains', WORKSPACE, made.id))!.status).toBe('verified')
    api.state.silent = []
    await call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: made.id }))
    expect(api.state.senders).toHaveLength(0)
  })

  test('uploads the Worker again when what it holds is not what this server would write', async () => {
    const { api, call, clock, domainAdded } = cloudflareWorld(kind)
    await domainAdded()
    const [worker] = api.state.workers
    const route = `PUT ${ACCOUNT}/workers/scripts/${worker!.name}`
    worker!.bindings.find(({ name }) => name === 'RELAY_VERSION')!.text = 'an older version'
    worker!.script = 'export default {}'
    await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(api.made(route)).toHaveLength(1)
    clock.now += 12 * HOUR + 1
    await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(api.made(route)).toHaveLength(2)
    expect(worker!.script).toContain('async queue(batch, env)')
  })

  test('names every permission a token lacks, and takes one that holds them all', async () => {
    const api = fakeCloudflareEmail(TOKEN)
    const problem = (token: string = TOKEN) => cloudflareTokenProblem(token, 'https://cloudflare.test', { fetcher: api.fetcher })
    expect(await problem()).toContain('sees no domain at Cloudflare')
    api.zone(ZONE)
    expect(await problem()).toBeNull()
    expect(await problem('short')).toContain('did not accept the API token')
    expect(await problem('another_token_that_is_forty_characters_x')).toContain('did not accept the API token')
    api.state.lacking = [NEEDS.ZONE]
    expect(await problem()).toContain('holds Zone: Read')
    api.state.lacking = [NEEDS.WORKERS]
    expect(await problem()).toBe('The API token lacks a permission at Cloudflare: Workers Scripts: Edit.')
    api.state.lacking = [NEEDS.SENDING, NEEDS.ROUTING_RULES, NEEDS.ZONE_SETTINGS]
    expect(await problem()).toBe('The API token lacks permissions at Cloudflare: Email Sending: Edit, Zone Settings: Edit, Email Routing Rules: Edit.')
    api.state.down = true
    expect(await problem()).toBeNull()
    expect(await cloudflareTokenProblem(TOKEN, 'http://plain.test', { fetcher: api.fetcher })).toContain('not an https address')
  })

  test('says that a Global API Key is not a token, in its old form and in its new one', async () => {
    const api = fakeCloudflareEmail(TOKEN)
    api.zone(ZONE)
    const problem = (token: string) => cloudflareTokenProblem(token, 'https://cloudflare.test', { fetcher: api.fetcher })
    for (const key of [GLOBAL_KEY, `cfk_${'aB3'.repeat(14)}0f0f0f`]) {
      expect(await problem(key)).toStartWith('This is the Global API Key of Cloudflare')
    }
    for (const token of [`cfut_${'aB3'.repeat(14)}0f0f0f`, `cfat_${'aB3'.repeat(14)}0f0f0f`]) {
      expect(await problem(token)).toContain('did not accept the API token')
    }
  })
})
