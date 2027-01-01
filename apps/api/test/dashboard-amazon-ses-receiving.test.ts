import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { AMAZON_SES_IDLE_MS, AMAZON_SES_REFUSED_MS, AMAZON_SES_TROUBLED_MS } from '#api/constants/amazon-ses'
import { FAKE_AMAZON_ACCOUNT } from '#api/constants/fake-amazon-ses'
import { serverOwnerNamed } from '#api/lib/dashboard/server'
import { fakeAllows } from '#api/testing/fake-amazon-door'
import { fakeAmazonSes } from '#api/testing/fake-amazon-ses'
import { amazonWorld, APEX, DAY, HOUR, KEY, letter, MINUTE, REGION, STORES, SUB, WORKSPACE } from '#api-test/amazon-ses-world'

type World = ReturnType<typeof amazonWorld>

const listOf = async ({ call }: World, path: string) => (await call('GET', path)).body.data as any[]
const inbound = (world: World) => listOf(world, API_PATHS.DASHBOARD_INBOUND)
const threads = (world: World, query = '') => listOf(world, `${API_PATHS.DASHBOARD_THREADS}${query}`)
const letters = (world: World, id: string) => listOf(world, fillPath(API_PATHS.DASHBOARD_THREAD_EMAILS, { id }))
const opened = ({ call }: World, address: string, more: Record<string, unknown> = {}) =>
  call('POST', API_PATHS.DASHBOARD_INBOXES, { address, ...more })
const only = <Value>(held: Record<string, Value>): Value => {
  const values = Object.values(held)
  expect(values).toHaveLength(1)
  return values[0]!
}
const GONE: Record<string, (state: World['api']['state']) => void> = {
  'the bucket': (state) => {
    state.buckets = {}
  },
  'the policy of the bucket': (state) => {
    for (const bucket of Object.values(state.buckets)) bucket.policy = ''
  },
  'the topic': (state) => {
    state.topics = {}
  },
  'the policy of the topic': (state) => {
    for (const topic of Object.values(state.topics)) topic.policy = ''
  },
  'the subscription': (state) => {
    for (const topic of Object.values(state.topics)) topic.subscriptions = []
  },
  'the queue': (state) => {
    state.queues = {}
  },
  'the configuration set': (state) => {
    state.sets = {}
  },
  'the event destination': (state) => {
    for (const set of Object.values(state.sets)) set.destinations = {}
  },
  'the receipt rule': (state) => {
    for (const set of Object.values(state.ruleSets)) set.rules = []
  },
  'the tenant': (state) => {
    state.tenants = {}
  },
}
const objectsOf = ({ api }: World) => [...only(api.state.buckets).objects.keys()].filter((key) => !key.endsWith('AMAZON_SES_SETUP_NOTIFICATION'))

describe.each(Object.keys(STORES))('receiving through Amazon SES on the %s store', (kind) => {
  test('opens its topic, its queue and its bucket to this account alone', async () => {
    const { api, ready } = amazonWorld(kind)
    await ready()
    const [topicArn] = Object.keys(api.state.topics)
    const [queueName] = Object.keys(api.state.queues)
    const [bucketName] = Object.keys(api.state.buckets)
    const rule = `arn:aws:ses:${REGION}:${FAKE_AMAZON_ACCOUNT}:receipt-rule-set/any:receipt-rule/any`
    const doors = [
      { policy: only(api.state.topics).policy, service: 'ses.amazonaws.com', action: 'sns:Publish', resource: topicArn!, arn: rule },
      { policy: only(api.state.queues).attributes.Policy!, service: 'sns.amazonaws.com', action: 'sqs:SendMessage', resource: `arn:aws:sqs:${REGION}:${FAKE_AMAZON_ACCOUNT}:${queueName}`, arn: topicArn! },
      { policy: only(api.state.buckets).policy, service: 'ses.amazonaws.com', action: 's3:PutObject', resource: `arn:aws:s3:::${bucketName}/mail`, arn: rule },
    ]
    for (const { policy, ...asked } of doors) {
      const own = { ...asked, account: FAKE_AMAZON_ACCOUNT }
      const foreign = { ...own, account: '9'.repeat(12), arn: asked.arn.replace(FAKE_AMAZON_ACCOUNT, '9'.repeat(12)) }
      const answers = [own, foreign, { ...own, service: 'events.amazonaws.com' }, { ...own, action: '*' }].map((source) => fakeAllows(policy, source))
      expect(`${asked.action} ${answers}`).toBe(`${asked.action} true,false,false,false`)
    }
  })

  test('takes a message whole, once: its text, its files and who wrote it, and leaves nothing of it at Amazon', async () => {
    const world = amazonWorld(kind)
    const { api, arrive, call, drained, files, outbox, ready } = world
    await ready()
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/in', events: ['email.received'] })
    const key = arrive({
      to: `anything@${SUB}`,
      envelopeFrom: 'bounce@mailer.example.net',
      text: 'See the picture.',
      html: '<p>See <img src="cid:logo@acme"></p>',
      files: [
        { filename: 'logo.png', contentType: 'image/png', content: '12345', contentId: 'logo@acme', inline: true },
        { filename: 'scan.pdf', contentType: 'application/pdf', content: 'x'.repeat(300_000) },
      ],
    })
    expect(objectsOf(world)).toEqual([key!])
    const copy = structuredClone(only(api.state.queues).messages.at(-1)!)
    await drained()
    const [kept, ...others] = await inbound(world)
    expect(others).toEqual([])
    expect(kept).toMatchObject({ from: 'grace@example.net', to: `anything@${SUB}`, subject: 'A question', senderCheck: 'verified' })
    const shown = (await call('GET', fillPath(API_PATHS.DASHBOARD_INBOUND_EMAIL, { id: kept.id }))).body
    expect(shown.text).toBe('See the picture.')
    expect(shown.files).toEqual([
      expect.objectContaining({ filename: 'logo.png', state: 'stored', contentId: 'logo@acme', disposition: 'inline', size: 5 }),
      expect.objectContaining({ filename: 'scan.pdf', state: 'stored', disposition: 'attachment', size: 300_000 }),
    ])
    const stored = await files.get(`inbound/${WORKSPACE}/${kept.id}/${shown.files[0].id}`)
    expect(await new Response(stored!.body).text()).toBe('12345')
    expect(objectsOf(world)).toEqual([])
    expect(outbox.map(({ body }) => body.type)).toEqual(['email.received'])

    only(api.state.queues).messages.push({ ...copy, visibleAt: 0 })
    await drained()
    expect(api.waiting()).toBe(0)
    expect(await inbound(world)).toHaveLength(1)
    expect(outbox).toHaveLength(1)
  })

  test('keeps a mail that comes before its domain has proved itself, and gives it out once it has', async () => {
    const world = amazonWorld(kind)
    const { api, arrive, clock, domainAdded, drained, publishes, turn } = world
    const made = await domainAdded()
    await drained()
    publishes(made)
    api.verify(SUB)
    arrive({ subject: 'Early' })
    await drained(2)
    expect(await inbound(world)).toEqual([])
    expect(objectsOf(world)).toHaveLength(1)
    clock.now += 2 * MINUTE + 1_000
    await turn()
    clock.now += MINUTE
    await drained()
    expect(await inbound(world)).toEqual([expect.objectContaining({ subject: 'Early' })])
    expect(objectsOf(world)).toEqual([])
  })

  test('looks at once at a domain that waits for its proof since days when a mail comes for it', async () => {
    const world = amazonWorld(kind)
    const { api, arrive, clock, domainAdded, drained, publishes, turn } = world
    const made = await domainAdded()
    clock.now += 5 * DAY
    await drained()
    clock.now += HOUR
    publishes(made)
    api.verify(SUB)
    await turn()
    expect((await listOf(world, API_PATHS.DASHBOARD_DOMAINS))[0]).toMatchObject({ status: 'pending' })
    arrive({ subject: 'At last' })
    await turn()
    clock.now += MINUTE + 1_000
    await turn()
    clock.now += MINUTE
    await drained()
    expect(await inbound(world)).toEqual([expect.objectContaining({ subject: 'At last' })])
  })

  test('gives nobody the mail of a domain that was added here first and that its owner then proved at Amazon', async () => {
    const world = amazonWorld(kind)
    const { api, arrive, clock, domainAdded, drained, ports, store, turn } = world
    await serverOwnerNamed(store, ports, 'user_of_the_server')
    const made = await domainAdded()
    await drained()
    api.state.identities[SUB] = { ...only(api.state.identities), verified: true, dkim: 'SUCCESS', tags: {} }
    arrive({ subject: 'For the company' })
    await drained(2)
    expect(await inbound(world)).toEqual([])
    clock.now += 2 * MINUTE + 1_000
    await turn()
    clock.now += HOUR
    await drained()
    expect(api.waiting()).toBe(0)
    expect(await inbound(world)).toEqual([])
    expect(await store.get('domains', WORKSPACE, made.id)).toMatchObject({ status: 'pending', platformDomainId: null })
  })

  for (const part of Object.keys(GONE)) {
    test(`has ${part} back after a check, and mail and reports come again`, async () => {
      const world = amazonWorld(kind)
      const { api, arrive, call, checked, clock, drained, ready, told } = world
      const { id } = await ready()
      await drained()
      GONE[part]!(api.state)
      clock.now += MINUTE + 1_000
      expect((await checked(id)).status).toBe('verified')
      arrive({ subject: 'After the check' })
      await drained()
      expect(await inbound(world)).toEqual([expect.objectContaining({ subject: 'After the check' })])
      const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
      expect(sent.status).toBe(200)
      expect((await told(sent.body.id, 'Delivery')).status).toBe('delivered')
    })
  }

  test('has a part back by itself with the look of the next half day', async () => {
    const world = amazonWorld(kind)
    const { api, arrive, clock, drained, ready, turn } = world
    await ready()
    await drained()
    GONE['the subscription']!(api.state)
    clock.now += 12 * HOUR + 1_000
    await turn()
    arrive({ subject: 'After the look' })
    await drained()
    expect(await inbound(world)).toEqual([expect.objectContaining({ subject: 'After the look' })])
  })

  test('believes what Amazon found out about the sender, and nothing where a message names several', async () => {
    const world = amazonWorld(kind)
    const { arrive, drained, ready } = world
    await ready()
    const checkOf = async (verdicts: Record<string, string>, headers: [string, string][] = []) => {
      arrive({ verdicts, headers })
      await drained()
      return (await inbound(world))[0].senderCheck
    }
    expect(await checkOf({ dmarc: 'FAIL', spf: 'PASS' })).toBe('failed')
    expect(await checkOf({ dmarc: 'GRAY', spf: 'FAIL', dkim: 'FAIL' })).toBe('unknown')
    expect(await checkOf({ dmarc: 'PASS' })).toBe('verified')
    expect(await checkOf({ dmarc: 'PASS' }, [['from', 'Somebody <boss@acme.test>']])).toBe('unknown')
  })

  test('puts what Amazon takes for spam or a virus aside', async () => {
    const world = amazonWorld(kind)
    const { arrive, drained, ready } = world
    await ready()
    await opened(world, `support@${SUB}`)
    arrive({ subject: 'You have won', verdicts: { spam: 'FAIL' } })
    arrive({ subject: 'Good morning', verdicts: { spam: 'GRAY' } })
    await drained()
    const all = await inbound(world)
    expect(all).toHaveLength(2)
    expect((await threads(world, '?folder=spam')).map(({ subject }) => subject)).toEqual(['You have won'])
    expect((await threads(world, '?folder=inbox')).map(({ subject }) => subject)).toEqual(['Good morning'])
  })

  test('gives a message to each of the people here it was written to, and to nobody else', async () => {
    const world = amazonWorld(kind)
    const { arrive, drained, ready } = world
    await ready()
    const [support, sales] = [await opened(world, `support@${SUB}`), await opened(world, `sales@${SUB}`)]
    arrive({ to: [`support@${SUB}`, `Sales@${SUB}`, 'someone@elsewhere.test'], subject: 'To both of you' })
    await drained()
    const held = await threads(world)
    expect(held.map(({ inboxId }) => inboxId).toSorted()).toEqual([support.body.id, sales.body.id].toSorted())
    expect(objectsOf(world)).toEqual([])
  })

  test('takes a message whatever the capitals of the address it was written to', async () => {
    const world = amazonWorld(kind)
    const { arrive, drained, ready } = world
    await ready()
    const support = await opened(world, `support@${SUB}`)
    const written = [`Support@${SUB}`, 'support@Send.Acme.test', 'SUPPORT@SEND.ACME.TEST']
    for (const to of written) arrive({ to, subject: to })
    await drained()
    expect((await inbound(world)).map(({ subject }) => subject).toSorted()).toEqual(written.toSorted())
    const held = await threads(world)
    expect(held).toHaveLength(3)
    expect(new Set(held.map(({ inboxId }) => inboxId))).toEqual(new Set([support.body.id]))
    expect(objectsOf(world)).toEqual([])
  })

  test('finds a message whose key Amazon names without the folder it lies in', async () => {
    const world = amazonWorld(kind)
    const { api, arrive, drained, ready } = world
    await ready()
    api.state.bareKeys = true
    arrive({ subject: 'Bare' })
    await drained()
    expect((await inbound(world)).map(({ subject }) => subject)).toEqual(['Bare'])
    expect(objectsOf(world)).toEqual([])
  })

  test('leaves a message for somebody who is not here where it is, for the bucket to clear', async () => {
    const world = amazonWorld(kind)
    const { api, arrive, drained, ready, store } = world
    const made = await ready()
    const row = (await store.get('domains', WORKSPACE, made.id))!
    await store.remove('domains', WORKSPACE, made.id)
    const key = arrive({ to: `support@${SUB}` })
    await drained()
    expect(api.waiting()).toBe(0)
    expect(objectsOf(world)).toEqual([key!])
    expect(await inbound(world)).toHaveLength(0)
    await store.insert('domains', row)
  })

  test('keeps no message it cannot read, and does not ask for it again', async () => {
    const world = amazonWorld(kind)
    const { api, drained, ready, did } = world
    await ready()
    const key = api.arrive({ from: 'grace@example.net', to: `support@${SUB}`, raw: 'not a message' })
    await drained()
    expect(api.waiting()).toBe(0)
    expect(did('GetObject')).toHaveLength(1)
    expect(await inbound(world)).toHaveLength(0)
    expect(objectsOf(world)).toEqual([key!])
  })

  test('comes back to a message while the bucket does not answer, and while this server cannot read mail', async () => {
    const world = amazonWorld(kind)
    const { api, arrive, clock, drained, hosted, reads, ready, turn } = world
    await ready()
    await drained()
    arrive()
    api.fail('GetObject', { times: 4, status: 503, code: 'ServiceUnavailable', message: 'Please try again.' })
    await turn()
    expect(api.waiting()).toBe(1)
    reads.mail = false
    hosted()
    clock.now += 3_000
    await turn()
    expect(api.waiting()).toBe(1)
    expect(await inbound(world)).toHaveLength(0)
    reads.mail = true
    hosted()
    expect(only(api.state.queues).messages[0]!.visibleAt - clock.now).toBe(4_000)
    clock.now += 4_001
    await drained()
    expect(api.waiting()).toBe(0)
    expect(await inbound(world)).toHaveLength(1)
  })

  test('joins an answer to its thread by the headers of the message, and answers with the headers of its thread', async () => {
    const world = amazonWorld(kind)
    const { api, arrive, call, clock, drained, ready } = world
    await ready()
    await opened(world, `support@${SUB}`)
    arrive({ subject: 'Where is my order?', text: 'It never came.', messageId: '<g1@example.net>' })
    await drained()
    const [first] = await threads(world)
    const answered = await call('POST', fillPath(API_PATHS.DASHBOARD_THREAD_REPLY, { id: first.id }), { text: 'It is on its way.' })
    expect(answered.status).toBe(200)
    const { body, messageId } = api.state.sends.at(-1)! as any
    const headers = Object.fromEntries(body.Content.Simple.Headers.map(({ Name, Value }: any) => [Name, Value]))
    expect(headers).toMatchObject({ 'In-Reply-To': '<g1@example.net>', References: `<${first.id}@${SUB}> <g1@example.net>` })
    clock.now += 1_000
    await drained()

    arrive({ subject: 'Thanks', headers: [['in-reply-to', `<${messageId}@${REGION}.amazonses.com>`]] })
    await drained()
    arrive({ subject: 'And one more thing', headers: [['references', headers.References]] })
    await drained()
    expect(await threads(world)).toHaveLength(1)
    arrive({ subject: 'Something else' })
    await drained()
    expect(await threads(world)).toHaveLength(2)
    expect((await letters(world, first.id)).map(({ subject }) => subject)).toEqual(['Where is my order?', 'Re: Where is my order?', 'Thanks', 'And one more thing'])
  })

  test('joins an answer to its thread also when Amazon reported the email before it was filed', async () => {
    const held = STORES[kind]!()
    let world: World | null = null
    let early = false
    const store = new Proxy(held, {
      get(target, name) {
        const own = target[name as keyof typeof target] as any
        if (name !== 'insert') return typeof own === 'function' ? own.bind(target) : own
        return async (collection: string, row: unknown) => {
          if (early && collection === 'inbox_emails') {
            early = false
            await world!.drained()
          }
          return own.call(target, collection, row)
        }
      },
    })
    world = amazonWorld(kind, { store })
    const { api, arrive, call, drained, ready } = world
    await ready()
    await drained()
    await opened(world, `support@${SUB}`)
    early = true
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, from: `support@${SUB}`, subject: 'Your order' })
    await drained()
    expect(early).toBe(false)
    const own = `<${api.state.sends.at(-1)!.messageId}@${REGION}.amazonses.com>`
    expect((await store.get('inbox_emails', WORKSPACE, sent.body.id))!.messageId).toBe(own)
    arrive({ from: 'ada@example.com', subject: 'Something else', headers: [['in-reply-to', own], ['references', own]] })
    await drained()
    const [thread, ...others] = await threads(world)
    expect(others).toEqual([])
    expect(await letters(world, thread.id)).toHaveLength(2)
  })

  test('receives mail that another service forwards, at an address of its own', async () => {
    const world = amazonWorld(kind)
    const { arrive, drained, found, ready } = world
    found[`MX ${APEX}`] = ['1 smtp.google.com.']
    expect((await ready(APEX)).status).toBe('verified')
    await ready(SUB)
    const address = `help@${APEX}`
    const made = await opened(world, address, { forwarding: true })
    expect(made.status).toBe(200)
    const to = made.body.receivingAddress
    expect(to).toMatch(new RegExp(`^fwd-[0-9a-f]{32}@${SUB}$`))
    arrive({ to, headers: [['to', address]], envelopeFrom: 'help+caf@elsewhere.test', subject: 'Forwarded to you' })
    await drained()
    expect(await threads(world)).toEqual([expect.objectContaining({ inboxId: made.body.id, subject: 'Forwarded to you' })])
  })
})

describe.each(Object.keys(STORES))('the queue of Amazon SES on the %s store', (kind) => {
  const looksOf = ({ did }: World) => did('GetEmailIdentity').length

  test('is not asked at all while no workspace sends through Amazon', async () => {
    const { api, turn } = amazonWorld(kind)
    expect(await turn()).toBe(AMAZON_SES_IDLE_MS)
    expect(api.state.calls).toHaveLength(0)
  })

  test('is emptied of the test messages of Amazon, of the mail of the server itself and of what it does not know', async () => {
    const world = amazonWorld(kind)
    const { api, did, drained, ready, store } = world
    await ready()
    expect(api.waiting()).toBeGreaterThan(0)
    const queue = only(api.state.queues)
    const received = (action: Record<string, string>) =>
      JSON.stringify({ notificationType: 'Received', mail: { messageId: 'm-1', source: 'ada@example.net' }, receipt: { recipients: [`support@${SUB}`], action } })
    const strange = [
      'not json',
      '{}',
      '[]',
      'null',
      JSON.stringify({ eventType: 'Send' }),
      JSON.stringify({ notificationType: 'Received', mail: {}, receipt: {} }),
      received({ type: 'S3', bucketName: 'the-bucket-of-another-program', objectKey: 'a/letter' }),
      received({ type: 'SNS', topicArn: 'arn:aws:sns:eu-west-1:1:theirs' }),
      received({ type: 'S3', bucketName: only(api.state.buckets).name, objectKey: '' }),
    ]
    for (const [place, body] of strange.entries()) queue.messages.push({ id: `strange-${place}`, handle: '', body, taken: 0, visibleAt: 0 })
    await drained()
    expect(api.waiting()).toBe(0)
    expect(did('GetObject')).toEqual([])
    expect(await store.rows('inbound', { workspaceId: WORKSPACE, limit: 5, offset: 0 })).toEqual([])
  })

  test('is read as well when somebody turned the raw delivery of the topic off', async () => {
    const world = amazonWorld(kind)
    const { api, arrive, call, clock, drained, ready, store } = world
    await ready()
    only(api.state.topics).subscriptions[0]!.raw = false
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    arrive()
    clock.now += 1_000
    await drained()
    expect((await store.get('emails', WORKSPACE, sent.body.id))!.status).toBe('sent')
    expect(await inbound(world)).toHaveLength(1)
  })

  test('is read through more connections while much waits, and through one again after that', async () => {
    const world = amazonWorld(kind)
    const { amazon, api, call, clock, drained, ready, did } = world
    await ready()
    await drained()
    for (let sent = 0; sent < 60; sent += 1) await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    clock.now += 1_000
    const before = did('ReceiveMessage').length
    expect(api.waiting()).toBe(60)
    const pauses = await drained()
    expect(pauses.length).toBeLessThanOrEqual(4)
    expect(did('ReceiveMessage').length - before).toBeGreaterThan(pauses.length)
    for (let quiet = 0; quiet < 3; quiet += 1) await world.turn()
    expect(amazon.flow.lanes).toBe(1)
  })

  test('is left alone the moment the server stops', async () => {
    const { api, ready, turn } = amazonWorld(kind)
    await ready()
    const waiting = api.waiting()
    expect(await turn(AbortSignal.abort())).toBe(0)
    expect(api.waiting()).toBe(waiting)
  })

  test('gives a message back when the server stops while it is fetched, and takes it at the next start', async () => {
    const clock = { now: Date.now() }
    const amazon = fakeAmazonSes(KEY, () => clock.now)
    const stop = new AbortController()
    let stops = false
    const fetcher = (async (input: RequestInfo | URL, init?: RequestInit) => {
      if (stops && init?.method === 'GET' && String(input).includes('s3')) {
        stop.abort()
        init.signal?.throwIfAborted()
      }
      return amazon.fetcher(input, init)
    }) as typeof fetch
    const world = amazonWorld(kind, { api: { ...amazon, fetcher }, clock })
    const { api, arrive, did, drained, ready, turn } = world
    await ready()
    await drained()
    for (const subject of ['First', 'Second']) arrive({ subject })
    stops = true
    await turn(stop.signal)
    stops = false
    expect(stop.signal.aborted).toBe(true)
    expect(did('GetObject')).toHaveLength(0)
    expect(await inbound(world)).toEqual([])
    expect(api.waiting()).toBe(2)
    clock.now += 5_000
    await drained()
    expect((await inbound(world)).map(({ subject }) => subject).toSorted()).toEqual(['First', 'Second'])
    expect(objectsOf(world)).toEqual([])
  })

  test('is made again when somebody deleted it, with everything that leads to it', async () => {
    const world = amazonWorld(kind)
    const { amazon, api, arrive, clock, drained, ready, turn } = world
    await ready()
    await drained()
    const name = await amazon.stem()
    delete api.state.queues[name]
    api.state.goneQueues[name] = clock.now
    expect(await turn()).toBe(AMAZON_SES_TROUBLED_MS)
    clock.now += MINUTE + 1
    await turn()
    expect(Object.keys(api.state.queues)).toEqual([name])
    arrive()
    await drained()
    expect(await inbound(world)).toHaveLength(1)
  })

  test('says on the domains that it cannot be read, and takes that back once it can', async () => {
    const world = amazonWorld(kind)
    const { api, call, clock, drained, ready, turn } = world
    const made = await ready()
    await drained()
    const noteOf = async () =>
      (await call('GET', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: made.id }))).body.events.at(-1).detail ?? ''
    const before = await noteOf()
    clock.now += 1_000
    api.state.lacking = ['sqs:ReceiveMessage']
    expect(await turn()).toBe(AMAZON_SES_REFUSED_MS)
    clock.now += MINUTE + 1
    await turn()
    expect(await noteOf()).toContain('sqs:ReceiveMessage')
    api.state.lacking = []
    clock.now += MINUTE + 1
    await turn()
    clock.now += MINUTE + 1
    await turn()
    expect(await noteOf()).toBe(before)
  })

  test('waits a little while Amazon does not answer', async () => {
    const { api, drained, ready, turn } = amazonWorld(kind)
    await ready()
    await drained()
    api.state.down = true
    expect(await turn()).toBe(AMAZON_SES_TROUBLED_MS)
    api.state.down = false
    expect(await turn()).toBeLessThan(AMAZON_SES_TROUBLED_MS)
  })

  test('looks at the domains meanwhile: often at first, less often later, and twice a day once they are verified', async () => {
    const world = amazonWorld(kind)
    const { api, call, clock, domainAdded, publishes, store, turn } = world
    const made = await domainAdded()
    const status = async () => (await store.get('domains', WORKSPACE, made.id))!.status
    const looks = async (ms: number) => {
      clock.now += ms
      const before = looksOf(world)
      await turn()
      return looksOf(world) - before
    }
    expect(await looks(MINUTE)).toBe(0)
    expect(await looks(MINUTE + 1)).toBe(1)
    clock.now += 2 * HOUR
    expect(await looks(0)).toBe(1)
    expect(await looks(5 * MINUTE)).toBe(0)
    publishes(made)
    api.verify(SUB)
    expect(await looks(11 * MINUTE)).toBe(1)
    expect(await status()).toBe('verified')
    expect(await looks(6 * HOUR)).toBe(0)
    api.state.identities[SUB]!.dkim = 'TEMPORARY_FAILURE'
    expect(await looks(6 * HOUR + MINUTE)).toBe(1)
    const row = (await call('GET', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: made.id }))).body
    expect(row.events.at(-1).detail).toContain('no longer finds the DKIM records')
  })

  test('goes on looking at a verified domain while a record of it is not there yet', async () => {
    const world = amazonWorld(kind)
    const { api, clock, domainAdded, publishes, store, turn } = world
    const made = await domainAdded()
    const stateOf = async () => {
      const { records, status } = (await store.get('domains', WORKSPACE, made.id))!
      return [status, records.filter((record) => record.status !== 'verified').map(({ type }) => type)]
    }
    const looks = async (ms: number) => {
      clock.now += ms
      const before = looksOf(world)
      await turn()
      return looksOf(world) - before
    }
    const isSigning = ({ type }: any) => type === 'CNAME'
    publishes(made, isSigning)
    api.verify(SUB)
    expect(await looks(2 * MINUTE + 1)).toBe(1)
    expect(await stateOf()).toEqual(['verified', ['TXT', 'MX']])
    expect([await looks(MINUTE), await looks(MINUTE + 1)]).toEqual([0, 1])
    publishes(made, (record) => !isSigning(record))
    expect(await looks(2 * MINUTE + 1)).toBe(1)
    expect(await stateOf()).toEqual(['verified', []])
    expect(await looks(6 * HOUR)).toBe(0)
  })
})

describe.each(Object.keys(STORES))('the suppression list of Amazon SES on the %s store', (kind) => {
  const LIST = API_PATHS.DASHBOARD_SUPPRESSIONS
  const page = async ({ call }: World, query = '') => (await call('GET', `${LIST}${query}`)).body
  const idsOf = (body: any) => body.data.map(({ id }: any) => id)
  const one = (id: string) => fillPath(API_PATHS.DASHBOARD_SUPPRESSION, { id })
  const listed = ({ api, clock }: World, ...held: [string, string][]) => {
    only(api.state.tenants).listed = held.map(([address, reason], place) => ({ address, reason, at: clock.now - place * MINUTE, byHand: false }))
  }

  test('is empty at first, and is the one of the workspace and of nobody else', async () => {
    const world = amazonWorld(kind)
    await world.ready()
    expect(await page(world)).toMatchObject({ data: [], connected: true, hasMore: false })
    expect(only(world.api.state.tenants).scope).toBe('TENANT')
  })

  test('takes an address, gives it back once, and lets it go', async () => {
    const world = amazonWorld(kind)
    const { api, call, clock, ready, store } = world
    await ready()
    const added = await call('POST', LIST, { email: 'Stop@Example.com' })
    expect(added.status).toBe(200)
    expect(added.body).toMatchObject({ email: 'stop@example.com', reason: 'manual', removable: true })
    const again = await call('POST', LIST, { email: 'stop@example.com' })
    expect(again.body.id).toBe(added.body.id)
    expect(only(api.state.tenants).listed).toEqual([expect.objectContaining({ address: 'stop@example.com', byHand: true })])
    clock.now += 10 * MINUTE
    expect((await page(world)).data).toEqual([expect.objectContaining({ email: 'stop@example.com', reason: 'manual' })])
    expect((await call('DELETE', one(added.body.id))).status).toBe(200)
    expect(only(api.state.tenants).listed).toEqual([])
    expect((await page(world)).data).toEqual([])
    expect(await store.get('suppression_notes', WORKSPACE, 'stop@example.com')).toBeNull()
    clock.now += 10 * MINUTE
    expect((await call('DELETE', one(added.body.id))).status).toBe(404)
  })

  test('keeps whoever complained, and lets a bounced address go', async () => {
    const world = amazonWorld(kind)
    const { api, call, ready } = world
    await ready()
    listed(world, ['Angry.Person@example.com', 'COMPLAINT'], ['gone@example.com', 'BOUNCE'])
    expect((await page(world)).data).toEqual([
      expect.objectContaining({ email: 'angry.person@example.com', reason: 'complaint', removable: false }),
      expect.objectContaining({ email: 'gone@example.com', reason: 'bounce', removable: true }),
    ])
    const kept = await call('DELETE', one('Angry.Person@example.com'))
    expect(kept.status).toBe(422)
    expect(kept.body.error).toMatchObject({ code: 'suppression_refused', message: expect.stringContaining('complained') })
    expect((await call('DELETE', one('gone@example.com'))).status).toBe(200)
    expect(only(api.state.tenants).listed.map(({ address }) => address)).toEqual(['Angry.Person@example.com'])
  })

  test('keeps nobody who adds an address waiting for a long list, nor for one that cannot be read', async () => {
    const world = amazonWorld(kind)
    const { api, call, ready, waits } = world
    await ready()
    listed(world, ...Array.from({ length: 30 }, (_, index): [string, string] => [`gone${index}@example.com`, 'BOUNCE']))
    const opened = Promise.withResolvers<void>()
    api.state.slow.ListSuppressedDestinations = opened.promise
    const added = await call('POST', LIST, { email: 'stop@example.com' })
    expect(added.body).toMatchObject({ id: 'stop@example.com', reason: 'manual' })
    expect(waits).toContain(3_000)
    opened.resolve()
    expect((await page(world, '?limit=100')).data).toHaveLength(31)

    const shut = amazonWorld(kind)
    await shut.ready()
    shut.api.state.lacking = ['ses:ListSuppressedDestinations']
    expect((await shut.call('POST', LIST, { email: 'stop@example.com' })).status).toBe(200)
  })

  test('knows an address that Amazon keeps in other letters, and lists it once', async () => {
    const world = amazonWorld(kind)
    const { api, call, ready } = world
    await ready()
    listed(world, ['Ada.Love@Example.com', 'BOUNCE'], ['Angry.Person@example.com', 'COMPLAINT'])
    const again = await call('POST', LIST, { email: 'ada.love@example.com' })
    expect(again.status).toBe(200)
    expect(again.body).toMatchObject({ id: 'Ada.Love@Example.com', email: 'ada.love@example.com', reason: 'bounce' })
    expect(only(api.state.tenants).listed).toHaveLength(2)
    expect((await call('DELETE', one('angry.person@example.com'))).status).toBe(422)
    expect((await call('DELETE', one('ada.love@example.com'))).status).toBe(200)
    expect(only(api.state.tenants).listed.map(({ address }) => address)).toEqual(['Angry.Person@example.com'])
    expect((await call('DELETE', one('ada.love@example.com'))).status).toBe(404)
  })

  test('asks Amazon about an address the list still shows but no longer holds', async () => {
    const world = amazonWorld(kind)
    const { api, call, ready } = world
    await ready()
    listed(world, ['Ada.Love@Example.com', 'BOUNCE'])
    await page(world)
    only(api.state.tenants).listed = []
    const added = await call('POST', LIST, { email: 'ada.love@example.com' })
    expect(added.body).toMatchObject({ id: 'ada.love@example.com', reason: 'manual' })
    expect(only(api.state.tenants).listed).toEqual([expect.objectContaining({ address: 'ada.love@example.com', byHand: true })])
  })

  test('goes through a long list page by page, newest first, also while it grows', async () => {
    const world = amazonWorld(kind)
    const { api, ready } = world
    await ready()
    api.state.pageMax = 100
    listed(world, ...Array.from({ length: 250 }, (_, place): [string, string] => [`p${String(place).padStart(3, '0')}@example.com`, 'BOUNCE']))
    const seen: string[] = []
    let next = ''
    for (let turn = 0; turn < 10; turn += 1) {
      const body = await page(world, `?limit=60${next ? `&cursor=${encodeURIComponent(next)}` : ''}`)
      seen.push(...idsOf(body))
      if (turn === 1) await world.call('POST', LIST, { email: 'new@example.com' })
      next = body.next ?? ''
      expect(body.hasMore).toBe(next !== '')
      if (!next) break
    }
    expect(seen).toHaveLength(250)
    expect(new Set(seen).size).toBe(250)
    expect(seen[0]).toBe('p000@example.com')
  })

  test('finds an address by the whole of it and by a part, and filters by reason', async () => {
    const world = amazonWorld(kind)
    await world.ready()
    listed(world, ['ada@example.com', 'BOUNCE'], ['ada@example.net', 'BOUNCE'], ['grace@example.com', 'COMPLAINT'])
    expect(idsOf(await page(world, '?q=ada@example.com'))).toEqual(['ada@example.com'])
    expect(idsOf(await page(world, '?q=ADA'))).toEqual(['ada@example.com', 'ada@example.net'])
    expect(idsOf(await page(world, '?reason=complaint'))).toEqual(['grace@example.com'])
    expect(idsOf(await page(world, '?reason=manual'))).toEqual([])
  })

  test('says that Amazon takes no address by hand in its sandbox', async () => {
    const world = amazonWorld(kind)
    const { api, call, ready, amazon } = world
    api.state.account.production = false
    await ready()
    await amazon.pace.account(true)
    const refused = await call('POST', LIST, { email: 'stop@example.com' })
    expect(refused.status).toBe(422)
    expect(refused.body.error).toMatchObject({ code: 'suppression_refused', message: expect.stringContaining('out of the sandbox') })
    api.state.account.production = true
    await amazon.pace.account(true)
    api.fail('PutSuppressedDestination', { status: 400, code: 'BadRequestException', message: 'The address is too odd.' })
    const odd = await call('POST', LIST, { email: 'stop@example.com' })
    expect(odd.body.error.message).toContain('The address is too odd.')
  })

  test('says why an address is on it: by hand until it bounces, and at once', async () => {
    const world = amazonWorld(kind)
    const { call, clock, ready, told } = world
    await ready()
    const reasons = async () => (await page(world)).data.map(({ email, reason }: any) => `${email} ${reason}`)
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    await call('POST', LIST, { email: 'ada@example.com' })
    clock.now += 10 * MINUTE
    expect(await reasons()).toEqual(['ada@example.com manual'])
    await told(sent.body.id, 'Bounce', { bounceType: 'Permanent', bounceSubType: 'General', bouncedRecipients: [{ emailAddress: 'ada@example.com' }] })
    expect(await reasons()).toEqual(['ada@example.com bounce'])
    clock.now += 10 * MINUTE
    expect(await reasons()).toEqual(['ada@example.com bounce'])
  })

  test('says what is wrong when Amazon refuses the key or does not answer', async () => {
    const world = amazonWorld(kind)
    const { api, call, ready } = world
    await ready()
    api.state.lacking = ['ses:ListSuppressedDestinations']
    const refused = await call('GET', LIST)
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toContain('ses:ListSuppressedDestinations')
    api.state.lacking = []
    api.state.down = true
    expect((await call('GET', LIST)).status).toBe(503)
  })
})
