import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { FAKE_CLOUDFLARE_ACCOUNT } from '#api/constants/fake-cloudflare-email'
import { fillPath } from '#api/constants/paths'
import { noteDashboardHost } from '#api/lib/dashboard/host'
import { APEX, cloudflareWorld, ENV, HOUR, STORES, SUB, WORKSPACE, ZONE } from '#api-test/cloudflare-world'

type World = ReturnType<typeof cloudflareWorld>

const listOf = async ({ call }: World, path: string) => (await call('GET', path)).body.data as any[]
const inbound = (world: World) => listOf(world, API_PATHS.DASHBOARD_INBOUND)
const threads = (world: World) => listOf(world, API_PATHS.DASHBOARD_THREADS)
const letters = (world: World, id: string) => listOf(world, fillPath(API_PATHS.DASHBOARD_THREAD_EMAILS, { id }))
const opened = async ({ call }: World, address: string, more: Record<string, unknown> = {}) =>
  call('POST', API_PATHS.DASHBOARD_INBOXES, { address, ...more })
const placeOf = async ({ store }: World, id: string) => (await store.get('domains', WORKSPACE, id))!.platformRouteId
const TAKEN = { taken: true, rejected: null, failed: null }
const literal = (value: string, script: string) =>
  expect.objectContaining({ enabled: true, matchers: [{ type: 'literal', field: 'to', value }], actions: [{ type: 'worker', value: [script] }] })

describe.each(Object.keys(STORES))('receiving through Cloudflare on the %s store', (kind) => {
  test('turns receiving on for a whole zone in one step, with a rule that takes every address', async () => {
    const world = cloudflareWorld(kind)
    const { api, call, domainAdded, published, verified } = world
    const made = await domainAdded(APEX)
    const [zone] = api.state.zones
    const before = await call('GET', fillPath(API_PATHS.DASHBOARD_DOMAIN_DNS, { id: made.id }))
    expect(before.body).toMatchObject({ zone: 'resolved', zoneName: ZONE, connectionId: null, candidates: [], state: 'unmanaged' })
    expect(made.records.filter(({ type, host }: any) => type === 'MX' && host === '@').map(({ status }: any) => status)).toEqual(['pending', 'pending', 'pending'])
    expect(api.state.routings[0]).toMatchObject({ enabled: false })

    const done = await published(made.id)
    expect(done.status).toBe(200)
    expect(done.body).toMatchObject({ object: 'domain_publish', outcome: 'published', zoneName: ZONE, connectionId: null, kept: 0, conflicts: [], failures: [], left: [] })
    expect(done.body.written.map(({ type, name }: any) => `${type} ${name}`)).toEqual([`MX ${ZONE}`, `MX ${ZONE}`, `MX ${ZONE}`, `TXT ${ZONE}`, `TXT cf2024-1._domainkey.${ZONE}`])
    expect(done.body.written.map(({ purpose }: any) => purpose)).toEqual(['mx', 'mx', 'mx', 'spf', 'dkim'])
    const [worker] = api.state.workers
    expect(api.state.catchAlls[zone!.id]).toMatchObject({ enabled: true, matchers: [{ type: 'all' }], actions: [{ type: 'worker', value: [worker!.name] }] })
    expect(api.state.routings[0]).toMatchObject({ enabled: true, subaddress: true })
    expect(api.state.rules).toHaveLength(0)
    expect(await placeOf(world, made.id)).toBe('linked+made+heard+all')
    expect(done.body.domain.records.map(({ status }: any) => status)).toEqual(Array.from({ length: 10 }, () => 'verified'))
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_DOMAIN_DNS, { id: made.id }))).body.state).toBe('ready')

    const again = await published(made.id)
    expect(again.body).toMatchObject({ outcome: 'published', kept: 5, written: [], conflicts: [], failures: [] })
    expect((await verified(made.id)).status).toBe('verified')
    expect(await placeOf(world, made.id)).toBe('linked+made+heard+all')
  })

  test('needs no DNS connection, and says who writes the records', async () => {
    const { call } = cloudflareWorld(kind)
    const { DASHBOARD_DOMAIN_CONNECTION, DASHBOARD_DOMAIN_CONNECTIONS, DASHBOARD_DOMAIN_CONNECTIONS_CLAIM } = API_PATHS
    const listed = await call('GET', DASHBOARD_DOMAIN_CONNECTIONS)
    expect(listed.body).toEqual({ object: 'list', data: [], connected: false, connectable: false })
    const refused = [
      await call('POST', DASHBOARD_DOMAIN_CONNECTIONS),
      await call('POST', DASHBOARD_DOMAIN_CONNECTIONS_CLAIM, { code: `dnsclaim_${'0'.repeat(32)}` }),
      await call('DELETE', fillPath(DASHBOARD_DOMAIN_CONNECTION, { id: 'dnsl_1' })),
    ]
    for (const { status, body } of refused) {
      expect(status).toBe(409)
      expect(body.error).toMatchObject({
        code: 'dns_off',
        message: 'This server needs no DNS connection, so nothing was changed. Cloudflare writes the records of a domain by itself.',
      })
    }
  })

  test('takes the mail of a zone whole: its text, its files and who wrote it, once', async () => {
    const world = cloudflareWorld(kind)
    const { arrive, call, files, outbox, receives } = world
    await receives(APEX)
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/in', events: ['email.received'] })
    const mail = {
      to: `anything@${ZONE}`,
      envelopeFrom: 'bounce@mailer.example.net',
      messageId: '<q1@example.net>',
      text: 'See the picture.',
      html: '<p>See <img src="cid:logo@acme"></p>',
      headers: [['authentication-results', 'mx.cloudflare.net; dkim=pass header.d=example.net; dmarc=pass header.from=example.net; spf=pass smtp.mailfrom=example.net']] as [string, string][],
      files: [
        { filename: 'logo.png', contentType: 'image/png', content: '12345', contentId: 'logo@acme', inline: true },
        { filename: 'scan.pdf', contentType: 'application/pdf', content: 'x'.repeat(300_000) },
      ],
    }
    expect(await arrive(mail)).toEqual(TAKEN)
    const [kept, ...others] = await inbound(world)
    expect(others).toEqual([])
    expect(kept).toMatchObject({ from: 'grace@example.net', to: `anything@${ZONE}`, subject: 'A question' })
    const shown = (await call('GET', fillPath(API_PATHS.DASHBOARD_INBOUND_EMAIL, { id: kept.id }))).body
    expect(shown.text).toBe('See the picture.')
    expect(shown.files).toEqual([
      expect.objectContaining({ filename: 'logo.png', state: 'stored', contentId: 'logo@acme', disposition: 'inline', size: 5 }),
      expect.objectContaining({ filename: 'scan.pdf', state: 'stored', disposition: 'attachment', size: 300_000 }),
    ])
    const stored = await files.get(`inbound/${WORKSPACE}/${kept.id}/${shown.files[0].id}`)
    expect(await new Response(stored!.body).text()).toBe('12345')
    expect(outbox.map(({ body }) => body.type)).toEqual(['email.received'])

    expect(await arrive(mail)).toEqual(TAKEN)
    expect(await inbound(world)).toHaveLength(1)
    expect(outbox).toHaveLength(1)
  })

  test('gives each inbox of a subdomain a rule of its own, and takes it away with the inbox', async () => {
    const world = cloudflareWorld(kind)
    const { api, arrive, call, domainAdded, published, verified } = world
    const made = await domainAdded(SUB)
    const early = await opened(world, `early@${SUB}`)
    expect(early.status).toBe(200)
    expect(api.state.rules).toHaveLength(0)

    const done = await published(made.id)
    expect(done.body).toMatchObject({ outcome: 'published', conflicts: [], failures: [] })
    expect(await placeOf(world, made.id)).toBe('linked+made+heard+listed')
    const script = api.state.workers[0]!.name
    expect(api.state.rules).toEqual([literal(`early@${SUB}`, script)])
    expect(api.state.catchAlls).toEqual({})
    expect(done.body.domain.events.at(-1).detail).toContain('only the mail of addresses that have an inbox here')

    const support = await opened(world, `support@${SUB}`)
    expect(support.status).toBe(200)
    expect(api.state.rules).toEqual([literal(`early@${SUB}`, script), literal(`support@${SUB}`, script)])
    expect(await arrive({ to: `support@${SUB}` })).toEqual(TAKEN)
    expect(await arrive({ to: `support+orders@${SUB}`, subject: 'About an order' })).toEqual(TAKEN)
    expect((await arrive({ to: `nobody@${SUB}` })).taken).toBe(false)
    expect((await threads(world)).map(({ subject, inboxId }) => [subject, inboxId])).toEqual(
      expect.arrayContaining([['A question', support.body.id], ['About an order', support.body.id]]),
    )

    expect((await call('DELETE', fillPath(API_PATHS.DASHBOARD_INBOX, { id: early.body.id }))).status).toBe(200)
    expect(api.state.rules).toEqual([literal(`support@${SUB}`, script)])
    api.state.rules = []
    await verified(made.id)
    expect(api.state.rules).toEqual([literal(`support@${SUB}`, script)])
  })

  test('takes an inbox away here even when Cloudflare is away, and clears its rule at the next check', async () => {
    const world = cloudflareWorld(kind)
    const { api, call, receives, verified } = world
    const made = await receives(SUB)
    const inbox = await opened(world, `support@${SUB}`)
    api.state.down = true
    expect((await call('DELETE', fillPath(API_PATHS.DASHBOARD_INBOX, { id: inbox.body.id }))).status).toBe(200)
    expect(api.state.rules).toHaveLength(1)
    api.state.down = false
    await verified(made.id)
    expect(api.state.rules).toHaveLength(0)
  })

  test('makes no inbox whose mail Cloudflare leads somewhere else, and says so', async () => {
    const world = cloudflareWorld(kind)
    const { api, call, domainAdded, published } = world
    const made = await domainAdded(SUB)
    const theirs = { id: 'theirs', zoneId: api.state.zones[0]!.id, name: 'Mine', enabled: true, matchers: [{ type: 'literal', field: 'to', value: `sales@${SUB}` }], actions: [{ type: 'forward', value: ['me@example.net'] }] }
    api.state.rules.push(theirs)
    await opened(world, `sales@${SUB}`)
    const done = await published(made.id)
    expect(done.body.outcome).toBe('published')
    expect(done.body.conflicts).toEqual([
      expect.objectContaining({ name: `sales@${SUB}`, type: null, replaceable: false, detail: expect.stringContaining('already leads the mail of this address somewhere else') }),
    ])
    expect(done.body.domain.events.at(-1).detail).toContain(`sales@${SUB}: Cloudflare already leads the mail of this address somewhere else`)
    expect(api.state.rules).toEqual([theirs])

    api.state.rules.push({ ...theirs, id: 'theirs_too', matchers: [{ type: 'literal', field: 'to', value: `jobs@${SUB}` }] })
    const refused = await opened(world, `jobs@${SUB}`)
    expect(refused.status).toBe(409)
    expect(refused.body.error).toMatchObject({ code: 'dns_refused', message: expect.stringContaining('Remove that routing rule there first') })
    expect((await call('GET', API_PATHS.DASHBOARD_INBOXES)).body.data.map(({ address }: any) => address)).toEqual([`sales@${SUB}`])
    expect(api.state.rules).toHaveLength(2)
  })

  test('leaves the catch-all of somebody else alone, and gives each inbox a rule instead', async () => {
    const world = cloudflareWorld(kind)
    const { api, arrive, domainAdded, published } = world
    const made = await domainAdded(APEX)
    const [zone] = api.state.zones
    const theirs = { name: 'All mail', enabled: true, matchers: [{ type: 'all' }], actions: [{ type: 'forward', value: ['me@example.net'] }] }
    api.state.catchAlls[zone!.id] = theirs
    const inbox = await opened(world, `support@${ZONE}`)
    expect(inbox.status).toBe(200)
    const done = await published(made.id)
    expect(done.body).toMatchObject({ outcome: 'published', conflicts: [], failures: [] })
    expect(done.body.domain.events.at(-1).detail).toContain('Cloudflare holds a catch-all rule of your own for this domain')
    expect(api.state.catchAlls[zone!.id]).toEqual(theirs)
    expect(await placeOf(world, made.id)).toBe('linked+made+heard+listed')
    expect(api.state.rules).toEqual([literal(`support@${ZONE}`, api.state.workers[0]!.name)])
    expect(await arrive({ to: `support@${ZONE}` })).toEqual(TAKEN)
    expect(await threads(world)).toHaveLength(1)
  })

  test('changes nothing while the mail of the domain goes to another service, and says what to do', async () => {
    const world = cloudflareWorld(kind)
    const { api, domainAdded, found, published } = world
    const made = await domainAdded(APEX)
    api.state.foreignMx = [ZONE]
    found[`MX ${ZONE}`] = ['1 aspmx.l.google.com.']
    const done = await published(made.id)
    expect(done.status).toBe(200)
    expect(done.body.conflicts).toEqual([
      expect.objectContaining({ name: ZONE, type: 'MX', found: ['1 aspmx.l.google.com'], replaceable: false, detail: expect.stringContaining('goes to another mail service. Nothing was changed.') }),
    ])
    expect(done.body.written).toEqual([])
    expect(api.state.routings[0]).toMatchObject({ enabled: false, subaddress: false })
    expect(api.state.catchAlls).toEqual({})
    expect(await placeOf(world, made.id)).toBe('linked+made+heard')
    expect(done.body.domain.records.slice(5).map(({ status }: any) => status)).toEqual(Array.from({ length: 5 }, () => 'pending'))
    expect(done.body.domain.status).toBe('verified')
  })

  test('leaves the setting for addresses with a plus as somebody set it', async () => {
    const world = cloudflareWorld(kind)
    const { api, domainAdded, published } = world
    const made = await domainAdded(APEX)
    api.state.routings = [{ zoneId: api.state.zones[0]!.id, enabled: true, status: 'ready', subaddress: false, names: [ZONE] }]
    const done = await published(made.id)
    expect(done.body).toMatchObject({ outcome: 'published', kept: 5, written: [] })
    expect(api.state.routings[0]!.subaddress).toBe(false)
  })

  test('waits until Cloudflare has spread the Worker everywhere before a rule can lead to it', async () => {
    const first = cloudflareWorld(kind)
    const made = await first.domainAdded(APEX)
    first.api.state.spreading = 2
    expect((await first.published(made.id)).body.failures).toEqual([])
    expect(first.waits).toEqual([1_000, 2_000])

    const second = cloudflareWorld(kind)
    const late = await second.domainAdded(APEX)
    second.api.state.spreading = 100
    const done = await second.published(late.id)
    expect(done.body.failures).toEqual([expect.objectContaining({ name: ZONE, error: expect.stringContaining('still spreading the Worker') })])
    expect(second.waits).toEqual([1_000, 2_000, 4_000, 8_000, 15_000])
    second.api.state.spreading = 0
    expect((await second.published(late.id)).body.failures).toEqual([])
    expect(await placeOf(second, late.id)).toBe('linked+made+heard+all')
  })

  test('receives mail that another service forwards, at an address of its own that has a rule too', async () => {
    const world = cloudflareWorld(kind)
    const { api, arrive, call, domainAdded, receives } = world
    api.state.foreignMx = [ZONE]
    await domainAdded(APEX)
    await receives(SUB)
    const address = `help@${ZONE}`
    const made = await opened(world, address, { forwarding: true })
    expect(made.status).toBe(200)
    const to = made.body.receivingAddress
    expect(to).toMatch(new RegExp(`^fwd-[0-9a-f]{32}@${SUB}$`))
    const script = api.state.workers[0]!.name
    expect(api.state.rules).toEqual([literal(to, script)])
    expect(await arrive({ to, headers: [['to', address]], envelopeFrom: 'help+caf@elsewhere.test', subject: 'Forwarded to you' })).toEqual(TAKEN)
    const [thread] = await threads(world)
    expect(thread).toMatchObject({ inboxId: made.body.id, subject: 'Forwarded to you' })

    const path = fillPath(API_PATHS.DASHBOARD_INBOX, { id: made.body.id })
    expect((await call('PATCH', path, { forwarding: false })).body.receivingAddress).toBeNull()
    expect(api.state.rules).toHaveLength(0)
    const again = (await call('PATCH', path, { forwarding: true })).body.receivingAddress
    expect(again).not.toBe(to)
    expect(api.state.rules).toEqual([literal(again, script)])
    await call('DELETE', path)
    expect(api.state.rules).toHaveLength(0)
  })

  test('joins an answer to its thread by the headers of the message, and answers with the headers of its thread', async () => {
    const world = cloudflareWorld(kind)
    const { api, arrive, call, receives } = world
    await receives(SUB)
    await opened(world, `support@${SUB}`)
    await arrive({
      subject: 'Where is my order?',
      text: 'It never came.',
      messageId: '<g1@example.net>',
      headers: [['reply-to', '=?UTF-8?Q?Orders=2C_Grace?= <orders@example.net>'], ['cc', 'Bo <bo@example.net>, "Lee, Kim" <kim@example.net>']],
    })
    const [first] = await threads(world)
    const [question] = await letters(world, first.id)
    expect(question).toMatchObject({ replyTo: ['Orders, Grace <orders@example.net>'], cc: ['Bo <bo@example.net>', 'Lee, Kim <kim@example.net>'] })

    const answered = await call('POST', fillPath(API_PATHS.DASHBOARD_THREAD_REPLY, { id: first.id }), { text: 'It is on its way.' })
    expect(answered.status).toBe(200)
    const { body, messageId } = api.state.sends.at(-1)!
    expect(body.to).toEqual([{ address: 'orders@example.net' }])
    expect(body.headers).toMatchObject({ 'In-Reply-To': '<g1@example.net>', References: `<${first.id}@${SUB}> <g1@example.net>` })

    await arrive({ subject: 'Thanks, and one more thing', headers: [['in-reply-to', '<unknown@example.net>'], ['references', (body.headers as any).References]] })
    expect(await threads(world)).toHaveLength(1)
    await arrive({ subject: 'And another', headers: [['in-reply-to', messageId]] })
    expect(await threads(world)).toHaveLength(1)
    await arrive({ subject: 'Something else' })
    expect(await threads(world)).toHaveLength(2)
    expect((await letters(world, first.id)).map(({ subject }) => subject)).toEqual(['Where is my order?', 'Re: Where is my order?', 'Thanks, and one more thing', 'And another'])
  })

  test('believes only what Cloudflare itself wrote about the sender', async () => {
    const world = cloudflareWorld(kind)
    const { arrive, receives } = world
    await receives(SUB)
    await opened(world, `support@${SUB}`)
    const said = (authority: string, dmarc: string): [string, string] => ['authentication-results', `${authority}; dkim=${dmarc} header.d=example.net; dmarc=${dmarc} header.from=example.net; spf=${dmarc} smtp.mailfrom=example.net`]
    const checkOf = async (headers: [string, string][]) => {
      await arrive({ headers })
      return (await inbound(world))[0].senderCheck
    }
    expect(await checkOf([said('mx.cloudflare.net', 'pass')])).toBe('verified')
    expect(await checkOf([said('mx.cloudflare.net', 'fail'), said('mx.cloudflare.net', 'pass')])).toBe('failed')
    expect(await checkOf([said('mx.example.net', 'pass')])).toBeNull()
    expect(await checkOf([said('mx.cloudflare.net', 'pass'), ['from', 'Somebody <boss@acme.test>']])).toBeNull()
    expect(await checkOf([])).toBeNull()
  })

  test('says no to mail that has no home here, in words its sender gets to read', async () => {
    const world = cloudflareWorld(kind)
    const { api, arrive, call, receives } = world
    const made = await receives(APEX)
    const script = api.state.workers[0]!.name
    await call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: made.id }))
    api.state.catchAlls[api.state.zones[0]!.id] = { name: '', enabled: true, matchers: [{ type: 'all' }], actions: [{ type: 'worker', value: [script] }] }
    expect((await arrive({ to: `support@${ZONE}` })).taken).toBe(false)

    await receives(SUB)
    api.state.catchAlls[api.state.zones[0]!.id] = { name: '', enabled: true, matchers: [{ type: 'all' }], actions: [{ type: 'worker', value: [api.state.workers[0]!.name] }] }
    expect(await arrive({ to: `support@${ZONE}` })).toEqual({ taken: false, rejected: 'There is no mailbox at this address.', failed: null })
    expect(await inbound(world)).toHaveLength(0)
  })

  test('turns away a message it cannot read or that is too large, and nothing of it is kept', async () => {
    const world = cloudflareWorld(kind)
    const { api, call, receives } = world
    await receives(APEX)
    const refused = { taken: false, rejected: 'This message is too large or has too many parts for this mailbox.', failed: null }
    expect(await api.arrive({ from: 'grace@example.net', to: `support@${ZONE}`, raw: 'not a message' })).toEqual(refused)
    expect(await api.arrive({ from: 'grace@example.net', to: `support@${ZONE}`, raw: `{"text":"${'x'.repeat(27_300_000)}"}` })).toEqual(refused)
    expect((await call('GET', API_PATHS.DASHBOARD_INBOUND)).body.data).toHaveLength(0)
  })

  test('lets Cloudflare hold on to a message while this server is away or cannot read mail', async () => {
    const world = cloudflareWorld(kind)
    const { arrive, reach, receives, store } = world
    await receives(APEX)
    const mail = { to: `support@${ZONE}`, messageId: '<held@example.net>' }
    reach.down = true
    expect((await arrive(mail)).failed).not.toBeNull()
    reach.down = false
    reach.status = 502
    expect((await arrive(mail)).failed).toContain('The server did not take the message: 502')
    reach.status = 0
    noteDashboardHost(store, { setupCode: null, engine: false, running: 'cloudflare', platformUrl: null } as any)
    expect((await arrive(mail)).failed).toContain('did not take the message: 503')
    expect(await inbound(world)).toHaveLength(0)
  })

  test('lets Cloudflare hold on to a message that something in front of this server calls too large', async () => {
    const world = cloudflareWorld(kind)
    const { arrive, reach, receives } = world
    await receives(APEX)
    const mail = { to: `support@${ZONE}`, messageId: '<large@example.net>' }
    reach.status = 413
    expect(await arrive(mail)).toEqual({ taken: false, rejected: null, failed: expect.stringContaining('did not take the message: 413') })
    reach.status = 200
    expect(await arrive(mail)).toEqual({ taken: false, rejected: null, failed: expect.stringContaining('did not take the message: 200') })
    reach.status = 0
    expect(await arrive(mail)).toEqual(TAKEN)
    expect(await inbound(world)).toHaveLength(1)
  })

  test('takes nothing that its own Worker did not sign, that was changed on the way, or that is old', async () => {
    const world = cloudflareWorld(kind)
    const { api, app, arrive, receives } = world
    await receives(APEX)
    const [worker] = api.state.workers
    const secret = worker!.bindings.find(({ name }) => name === 'SERVER_SECRET')!
    const right = secret.text
    secret.text = 'f'.repeat(64)
    expect((await arrive({ to: `support@${ZONE}` })).failed).toContain('401')
    secret.text = right

    const caught: Request[] = []
    api.reachedBy(async (request) => {
      caught.push(request.clone())
      return new Response(JSON.stringify({ outcome: 'accepted', again: [] }), { status: 200 })
    })
    await arrive({ to: `support@${ZONE}` })
    const [seen] = caught
    const sent = await seen!.arrayBuffer()
    const posted = (headers: Headers, body: BodyInit) =>
      app.fetch(new Request('http://localhost/webhooks/cloudflare/mail', { method: 'POST', headers, body }), ENV)
    const changed = new TextEncoder().encode(new TextDecoder().decode(sent).replace('Hello', 'Hallo'))
    expect((await posted(seen!.headers, changed)).status).toBe(401)
    const other = new Headers(seen!.headers)
    other.set('x-opensend-relay-facts', encodeURIComponent(JSON.stringify({ from: 'grace@example.net', to: `boss@${ZONE}` })))
    expect((await posted(other, sent)).status).toBe(401)
    world.clock.now += 16 * 60_000
    expect((await posted(seen!.headers, sent)).status).toBe(401)
    world.clock.now -= 16 * 60_000
    expect((await posted(seen!.headers, sent)).status).toBe(200)
    expect(await inbound(world)).toHaveLength(1)
  })

  test('reads nothing of what a stranger posts, however much it is', async () => {
    const { app, clock } = cloudflareWorld(kind)
    const headers = { 'x-opensend-relay-at': String(clock.now), 'x-opensend-relay-signature': 'f'.repeat(64) }
    for (const path of [API_PATHS.DASHBOARD_HOOK_CLOUDFLARE, API_PATHS.DASHBOARD_HOOK_CLOUDFLARE_MAIL]) {
      const read = { parts: 0 }
      const body = new ReadableStream<Uint8Array>(
        {
          pull: (controller) => {
            read.parts += 1
            if (read.parts > 1_000) return controller.close()
            controller.enqueue(new Uint8Array(65_536))
          },
        },
        { highWaterMark: 0 },
      )
      const answer = await app.fetch(new Request(`http://localhost${path}`, { method: 'POST', headers, body }), ENV)
      expect(`${path} ${answer.status} ${read.parts}`).toBe(`${path} 401 0`)
    }
  })

  test('keeps two letters apart that carry no id, and takes the same one only once', async () => {
    const world = cloudflareWorld(kind)
    const { arrive, receives } = world
    await receives(APEX)
    const bare = { to: `support@${ZONE}`, messageId: null, date: null }
    await arrive({ ...bare, text: 'One' })
    await arrive({ ...bare, text: 'Two' })
    await arrive({ ...bare, text: 'One' })
    expect(await inbound(world)).toHaveLength(2)
    const reused = { to: `support@${ZONE}`, messageId: '<same@example.net>' }
    await arrive({ ...reused, text: 'Three' })
    await arrive({ ...reused, text: 'Four' })
    expect(await inbound(world)).toHaveLength(4)
  })

  test('takes on an account whose rules run over many pages', async () => {
    const world = cloudflareWorld(kind)
    const { api, domainAdded, published } = world
    const made = await domainAdded(SUB)
    const zoneId = api.state.zones[0]!.id
    for (let index = 0; index < 120; index += 1) {
      api.state.rules.push({ id: `r${index}`, zoneId, name: '', enabled: true, matchers: [{ type: 'literal', field: 'to', value: `person${index}@${ZONE}` }], actions: [{ type: 'forward', value: ['me@example.net'] }] })
    }
    api.state.rules.push({ id: 'last', zoneId, name: '', enabled: true, matchers: [{ type: 'literal', field: 'to', value: `sales@${SUB}` }], actions: [{ type: 'forward', value: ['me@example.net'] }] })
    await opened(world, `sales@${SUB}`)
    expect((await published(made.id)).body.conflicts).toHaveLength(1)
    expect(api.state.rules).toHaveLength(121)
  })

  test('makes the Worker and the queue again when somebody deleted them', async () => {
    const world = cloudflareWorld(kind)
    const { api, arrive, call, clock, receives, verified } = world
    const made = await receives(APEX)
    api.state.queues = []
    api.state.workers = []
    api.state.subscriptions = []
    clock.now += 13 * HOUR
    expect((await verified(made.id)).status).toBe('verified')
    clock.now -= 13 * HOUR
    expect(api.state.queues[0]!.consumers).toHaveLength(1)
    expect(api.state.workers).toHaveLength(1)
    expect(api.state.subscriptions).toEqual([expect.objectContaining({ domain: ZONE, queueId: api.state.queues[0]!.id })])
    expect(await arrive({ to: `support@${ZONE}` })).toEqual(TAKEN)
    expect((await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.services.find(({ id }: any) => id === 'receiving').state).toBe('ok')
    expect(api.made(`DELETE accounts/${FAKE_CLOUDFLARE_ACCOUNT}/queues/${api.state.queues[0]!.id}`)).toHaveLength(0)
  })
})
