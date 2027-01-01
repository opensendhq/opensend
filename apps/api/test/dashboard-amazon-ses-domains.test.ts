import { describe, expect, test } from 'bun:test'
import { AMAZON_SES_IDLE_MS } from '#api/constants/amazon-ses'
import { AMAZON_SES_POLICY } from '#api/constants/amazon-ses-names'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { dashboardAmazonSes } from '#api/lib/dashboard/amazon-ses'
import { dashboardHash } from '#api/lib/dashboard/ports'
import { ACCOUNT, amazonWorld, APEX, ENV, envOf, HOUR, KEY, letter, MINUTE, REGION, STORES, SUB, WORKSPACE } from '#api-test/amazon-ses-world'

type World = ReturnType<typeof amazonWorld>

const lines = (records: any[]) => records.map(({ type, host, status }) => `${type} ${host} ${status}`)
const service = async ({ call }: World, id: string) =>
  (await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.services.find((each: any) => each.id === id)
const only = <Value>(held: Record<string, Value>): Value => {
  const values = Object.values(held)
  expect(values).toHaveLength(1)
  return values[0]!
}
const removed = ({ call }: World, id: string) =>
  call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id }))
const arnOf = (kind: string, resource: string) => `arn:aws:${kind}:${REGION}:${ACCOUNT}:${resource}`

describe.each(Object.keys(STORES))('a domain at Amazon SES on the %s store', (kind) => {
  test("is offered only on a server of one's own that holds a whole key", () => {
    const store = STORES[kind]!()
    const tools = { now: Date.now, hash: dashboardHash, lookup: async () => [], wait: async () => undefined }
    expect(dashboardAmazonSes({ ...ENV, SELF_HOSTED: '' }, store, tools)).toBeNull()
    for (const name of ['AWS_SES_REGION', 'AWS_SES_ACCESS_KEY_ID', 'AWS_SES_SECRET_ACCESS_KEY']) {
      expect(dashboardAmazonSes({ ...ENV, [name]: ' ' }, store, tools)).toBeNull()
    }
    expect(dashboardAmazonSes(ENV, store, tools)).not.toBeNull()
  })

  test('is taken with its own signing, its own bounce address and a way back for what happens', async () => {
    const world = amazonWorld(kind)
    const { api, domainAdded, checked, store, clock } = world
    const made = await domainAdded()
    expect(made.status).toBe('pending')
    expect(made.records.map(({ type, host, value, priority }: any) => [type, host, value, priority])).toEqual([
      ['CNAME', expect.stringMatching(/^dkima\d+\._domainkey$/), expect.stringMatching(/^dkima\d+\.dkim\.amazonses\.test$/), null],
      ['CNAME', expect.stringMatching(/^dkimb\d+\._domainkey$/), expect.stringMatching(/^dkimb\d+\.dkim\.amazonses\.test$/), null],
      ['CNAME', expect.stringMatching(/^dkimc\d+\._domainkey$/), expect.stringMatching(/^dkimc\d+\.dkim\.amazonses\.test$/), null],
      ['MX', 'ses-bounce', `feedback-smtp.${REGION}.amazonses.com`, 10],
      ['TXT', 'ses-bounce', 'v=spf1 include:amazonses.com ~all', null],
      ['TXT', '_dmarc', 'v=DMARC1; p=none;', null],
      ['MX', '@', `inbound-smtp.${REGION}.amazonaws.com`, 10],
    ])
    expect(new Set(made.records.map(({ id }: any) => id)).size).toBe(7)
    expect(made.records.every(({ status }: any) => status === 'pending')).toBe(true)

    const set = only(api.state.sets)
    const name = set.name
    expect(name).toMatch(/^opensend-[0-9a-f]{10}$/)
    expect(only(api.state.identities)).toMatchObject({
      name: SUB,
      forwarding: false,
      mailFrom: `ses-bounce.${SUB}`,
      tags: { opensend: name },
    })
    expect(only(set.destinations)).toEqual({
      enabled: true,
      types: ['SEND', 'REJECT', 'BOUNCE', 'COMPLAINT', 'DELIVERY', 'OPEN', 'CLICK', 'DELIVERY_DELAY'],
      topicArn: arnOf('sns', name),
    })
    expect(only(api.state.topics).subscriptions).toEqual([{ endpoint: arnOf('sqs', name), raw: true }])
    expect(only(api.state.queues).attributes).toMatchObject({ MessageRetentionPeriod: '1209600' })
    expect(only(api.state.tenants)).toMatchObject({
      name: `${name}-${WORKSPACE}`,
      reasons: ['BOUNCE', 'COMPLAINT'],
      scope: 'TENANT',
      resources: [arnOf('ses', `configuration-set/${name}`), arnOf('ses', `identity/${SUB}`)],
    })
    expect(only(api.state.buckets)).toMatchObject({ name: `${name}-${ACCOUNT}-${REGION}`, region: REGION })
    expect(only(api.state.buckets).lifecycle).toContain('<Days>15</Days>')
    expect(api.state.active).toBe(name)
    expect(only(api.state.ruleSets).rules).toEqual([
      expect.objectContaining({ enabled: true, scans: true, recipients: [SUB], prefix: `${SUB}/`, topicArn: arnOf('sns', name) }),
    ])

    const row = await store.get('domains', WORKSPACE, made.id)
    expect(row!.platformDomainId).toBe(`ses:${REGION}:${ACCOUNT}:${SUB}`)
    expect(await store.get('platform_links', WORKSPACE, 'link')).toMatchObject({
      state: 'ready',
      platformWorkspaceId: `ses:${REGION}:${ACCOUNT}:${name}-${WORKSPACE}`,
      keyId: `ses:${REGION}:${KEY.accessKeyId}`,
      keyToken: null,
      refusal: null,
    })
    const everything = JSON.stringify([
      await store.rows('domains', { workspaceId: WORKSPACE, limit: 10, offset: 0 }),
      await store.rows('platform_links', { workspaceId: WORKSPACE, limit: 10, offset: 0 }),
      made,
    ])
    expect(everything).not.toContain(KEY.secretAccessKey)

    const writesOf = async () => {
      const before = api.state.calls.length
      const again = await checked(made.id)
      expect(again.events).toHaveLength(made.events.length)
      const operations = api.state.calls.slice(before).map(({ operation }) => operation)
      return operations.filter((operation) => /^(Create|Put|Set|Update|Subscribe|Delete)/.test(operation))
    }
    expect(await writesOf()).toEqual(['CreateTenantResourceAssociation'])
    clock.now += MINUTE + 1
    const partsOf = () =>
      structuredClone([api.state.sets, api.state.topics, only(api.state.queues).attributes, api.state.ruleSets, api.state.identities])
    const parts = partsOf()
    expect(await writesOf()).not.toContain('CreateEmailIdentity')
    expect(partsOf()).toEqual(parts)
    expect(await writesOf()).toEqual(['CreateTenantResourceAssociation'])
  })

  test('is looked at once after a start, so that what changed meanwhile shows', async () => {
    const first = amazonWorld(kind)
    const { api, clock, ready, store } = first
    const made = await ready()
    clock.now += HOUR
    Object.assign(api.state.identities[SUB]!, { verified: false, dkim: 'PENDING' })
    const restarted = amazonWorld(kind, { api, clock, store })
    await restarted.turn()
    expect(await store.get('domains', WORKSPACE, made.id)).toMatchObject({ status: 'pending' })
  })

  test('that another account took is let go without a word about it to this one', async () => {
    const world = amazonWorld(kind)
    const { did, domainAdded, store } = world
    const made = await domainAdded()
    const row = (await store.get('domains', WORKSPACE, made.id))!
    await store.replace('domains', { ...row, platformDomainId: `ses:${REGION}:999999999999:${SUB}` })
    expect((await removed(world, made.id)).status).toBe(200)
    expect(did('DeleteTenantResourceAssociation')).toEqual([])
    expect(await store.get('domains', WORKSPACE, made.id)).toBeNull()
  })

  test('finds everything again after a restart, and nothing of a server with another secret', async () => {
    const first = amazonWorld(kind)
    await first.domainAdded()
    const restarted = amazonWorld(kind, { store: first.store, api: first.api, clock: first.clock })
    const kept = await restarted.domainAdded(APEX)
    expect(kept.status).toBe('pending')
    const { sets, topics, queues, tenants, ruleSets, buckets } = first.api.state
    expect([sets, topics, queues, tenants, ruleSets, buckets].map((held) => Object.keys(held).length)).toEqual([1, 1, 1, 1, 1, 1])
    expect(only(topics).subscriptions).toHaveLength(1)

    const other = amazonWorld(kind, { env: { ...ENV, AUTH_SECRET: 'another secret that is long enough too' }, api: first.api, clock: first.clock })
    await other.domainAdded('another.test')
    expect(Object.keys(sets)).toHaveLength(2)
    expect(Object.keys(queues)).toHaveLength(2)
  })

  test('says what it waits for until Amazon has seen the records, and shows each one as it appears', async () => {
    const { api, domainAdded, checked, publishes } = amazonWorld(kind)
    const made = await domainAdded()
    expect(made.events.at(-1).detail).toContain('Add these records')
    publishes(made, ({ type, host }) => type === 'CNAME' && !host.startsWith('dkimc'))
    expect(lines((await checked(made.id)).records)).toEqual([
      expect.stringMatching(/^CNAME dkima\S+ verified$/),
      expect.stringMatching(/^CNAME dkimb\S+ verified$/),
      expect.stringMatching(/^CNAME dkimc\S+ pending$/),
      'MX ses-bounce pending',
      'TXT ses-bounce pending',
      'TXT _dmarc pending',
      'MX @ pending',
    ])
    publishes(made, ({ type, host }) => type === 'CNAME' && host.startsWith('dkimc'))
    const seen = await checked(made.id)
    expect(seen.status).toBe('pending')
    expect(seen.events.at(-1).detail).toContain('Amazon')

    api.verify(SUB)
    publishes(made, ({ type }) => type !== 'CNAME')
    const done = await checked(made.id)
    expect(done.status).toBe('verified')
    expect(new Set(done.events.map(({ id }: any) => id)).size).toBe(done.events.length)
    expect(done.records.every(({ status }: any) => status === 'verified')).toBe(true)
  })

  test('says that a proxy hides the signing records, and mistakes neither a wildcard nor a wrong record for one', async () => {
    const { api, checked, domainAdded, found, publishes } = amazonWorld(kind)
    const made = await domainAdded()
    const names = made.records.filter(({ type }: any) => type === 'CNAME').map(({ host }: any) => `${host}.${SUB}`)
    const nobodys = `A no-such-record._domainkey.${SUB}`
    const told = async () => (await checked(made.id)).events.at(-1).detail
    for (const name of names) found[`A ${name}`] = ['104.21.5.6', '172.67.133.7']
    expect(await told()).toContain('Switch the proxy off for all three')
    expect(await told()).not.toContain('Add these records')
    found[nobodys] = ['203.0.113.10']
    expect(await told()).toContain('Add these records')
    delete found[nobodys]
    for (const name of names) {
      found[`CNAME ${name}`] = ['wrong.dkim.amazonses.com.']
      found[`A ${name}`] = ['203.0.113.10']
    }
    expect(await told()).toContain('Add these records')

    for (const name of names) {
      delete found[`CNAME ${name}`]
      found[`A ${name}`] = ['104.21.5.6']
    }
    publishes(made, ({ type, host }) => type === 'CNAME' && !host.startsWith('dkimc'))
    expect(await told()).toContain('Switch the proxy off')
    publishes(made, ({ type }) => type === 'CNAME')
    expect(await told()).toContain('The records are in place')
    api.verify(SUB)
    expect((await checked(made.id)).status).toBe('verified')
  })

  test('keeps the DMARC policy that is there, also the one of a parent, and proposes one where there is none', async () => {
    const { domainAdded, found, checked } = amazonWorld(kind)
    found[`TXT _dmarc.${APEX}`] = ['v=DMARC1; p=reject; rua=mailto:dmarc@acme.test']
    const sub = await domainAdded(SUB)
    expect(sub.records.some(({ host }: any) => host === '_dmarc')).toBe(false)
    found[`TXT _dmarc.${SUB}`] = ['v=DMARC1; p=quarantine']
    expect((await checked(sub.id)).records.find(({ host }: any) => host === '_dmarc')).toMatchObject({
      value: 'v=DMARC1; p=quarantine',
      status: 'verified',
    })
  })

  test('does not ask for the mail of a domain that goes to another service', async () => {
    const world = amazonWorld(kind)
    const { domainAdded, found, checked } = world
    found[`MX ${APEX}`] = ['1 smtp.google.com.', '5 alt1.google.com.']
    const made = await domainAdded(APEX)
    expect(made.records.some(({ id }: any) => id === 'receiving')).toBe(false)
    expect(made.records.filter(({ host }: any) => host === '@')).toEqual([])
    expect(made.events.at(-1).detail).toContain('goes to another mail service')
    expect(made.events.at(-1).detail).toContain('wait until the domain is verified')
    expect(made.events.at(-1).detail).toContain(`replace the MX records of that service with inbound-smtp.${REGION}.amazonaws.com, priority 10`)
    found[`MX ${APEX}`] = ['1 smtp.google.com.', `10 inbound-smtp.${REGION}.amazonaws.com.`]
    const mixed = await checked(made.id)
    expect(mixed.records.find(({ host }: any) => host === '@')).toMatchObject({ type: 'MX', status: 'verified' })
    found[`MX ${APEX}`] = [`10 INBOUND-SMTP.${REGION}.amazonaws.com`]
    const own = await checked(made.id)
    expect(own.records.find(({ host }: any) => host === '@')).toMatchObject({ type: 'MX', status: 'verified' })
    expect(own.events.at(-1).detail ?? '').not.toContain('another')
  })

  test('only sends in a Region where Amazon receives nothing', async () => {
    const { api, domainAdded, did } = amazonWorld(kind, { env: envOf({ ...KEY, region: 'eu-central-2' }) })
    const made = await domainAdded()
    expect(made.records.map(({ type, host }: any) => `${type} ${host}`)).not.toContain('MX @')
    expect(made.events.at(-1).detail).toContain('Europe (Zurich)')
    expect(did('DescribeActiveReceiptRuleSet')).toEqual([])
    expect(Object.keys(api.state.buckets)).toEqual([])
  })

  test('puts its rule beside the ones the account has, and leaves theirs alone', async () => {
    const world = amazonWorld(kind)
    const { api, domainAdded } = world
    const theirs = { name: 'to-a-function', enabled: true, scans: false, tls: 'Require', recipients: ['other.test'], bucket: '', prefix: '', topicArn: '' }
    api.state.ruleSets.company = { name: 'company', rules: [theirs] }
    api.state.active = 'company'
    const made = await domainAdded()
    expect(api.state.active).toBe('company')
    expect(Object.keys(api.state.ruleSets)).toEqual(['company'])
    expect(api.state.ruleSets.company.rules).toEqual([expect.objectContaining({ recipients: [SUB] }), theirs])
    expect((await removed(world, made.id)).status).toBe(200)
    expect(api.state.ruleSets.company.rules).toEqual([theirs])
    expect(api.state.active).toBe('company')
  })

  test('writes its rule again when somebody changed or removed it', async () => {
    const { api, domainAdded, checked } = amazonWorld(kind)
    const made = await domainAdded()
    const set = only(api.state.ruleSets)
    set.rules[0]!.enabled = false
    await checked(made.id)
    expect(set.rules).toEqual([expect.objectContaining({ enabled: true, recipients: [SUB] })])
    set.rules = []
    await checked(made.id)
    expect(set.rules).toEqual([expect.objectContaining({ enabled: true, recipients: [SUB] })])
    api.state.active = ''
    api.state.ruleSets = {}
    await checked(made.id)
    expect(only(api.state.ruleSets).rules).toEqual([expect.objectContaining({ recipients: [SUB] })])
    expect(api.state.active).not.toBe('')
  })

  test('sends all the same when it cannot receive, and says why', async () => {
    const world = amazonWorld(kind)
    const { api, domainAdded, checked } = world
    api.state.takenBuckets = [`${await world.amazon.stem()}-${ACCOUNT}-${REGION}`]
    const made = await domainAdded()
    expect(made.records.some(({ id }: any) => id === 'receiving')).toBe(false)
    expect(made.events.at(-1).detail).toContain('Another AWS account holds the S3 bucket')
    api.verify(SUB)
    const hosts = async () => (await checked(made.id)).records.map(({ type, host }: any) => `${type} ${host}`)
    expect(await hosts()).not.toContain('MX @')
    expect((await checked(made.id)).status).toBe('verified')
    api.state.takenBuckets = []
    expect(await hosts()).toContain('MX @')
    api.state.lacking = ['ses:DescribeActiveReceiptRuleSet']
    expect(await hosts()).toContain('MX @')
  })

  test('leaves a domain the owner had at Amazon already as it is, when it comes and when it goes', async () => {
    const world = amazonWorld(kind)
    const { api, domainAdded, checked } = world
    api.state.identities[APEX] = {
      name: APEX,
      verified: true,
      signing: true,
      origin: 'EXTERNAL',
      dkim: 'SUCCESS',
      tokens: ['own-selector'],
      zone: '',
      mailFrom: `bounce.${APEX}`,
      mailFromStatus: 'SUCCESS',
      forwarding: true,
      tags: { team: 'growth' },
    }
    const before = structuredClone(api.state.identities[APEX])
    const made = await domainAdded(APEX)
    expect(made.status).toBe('verified')
    expect(made.records.map(({ type, host }: any) => `${type} ${host}`)).toEqual(['MX bounce', 'TXT bounce', 'TXT _dmarc', 'MX @'])
    expect(api.state.identities[APEX]).toEqual(before)
    await checked(made.id)
    expect((await removed(world, made.id)).status).toBe(200)
    expect(api.state.identities[APEX]).toEqual(before)
    expect(only(api.state.tenants).resources).toEqual([expect.stringContaining(':configuration-set/')])
  })

  test('leaves alone what another server of the same account made there, also when its signing failed', async () => {
    const world = amazonWorld(kind)
    const { api, checked, did, domainAdded } = world
    api.state.identities[APEX] = {
      name: APEX,
      verified: true,
      signing: true,
      origin: 'EXTERNAL',
      dkim: 'FAILED',
      tokens: ['own-selector'],
      zone: '',
      mailFrom: `bounce.${APEX}`,
      mailFromStatus: 'SUCCESS',
      forwarding: true,
      tags: { opensend: 'opensend-0123456789' },
    }
    const before = structuredClone(api.state.identities[APEX])
    const made = await domainAdded(APEX)
    await checked(made.id)
    expect(did('PutEmailIdentityDkimSigningAttributes')).toEqual([])
    expect((await removed(world, made.id)).status).toBe(200)
    expect(api.state.identities[APEX]).toEqual(before)
  })

  test('is tied to its workspace again when somebody removed the tenant, and nothing is called paused for it', async () => {
    const { api, checked, ready } = amazonWorld(kind)
    const made = await ready()
    api.state.tenants = {}
    const again = await checked(made.id)
    expect([again.status, again.events.at(-1).detail]).toEqual(['verified', ''])
    expect(only(api.state.tenants).resources).toContain(arnOf('ses', `identity/${SUB}`))
  })

  test('has its mail once it proved itself, also while its records are gone, and none before', async () => {
    const { api, arrive, checked, clock, domainAdded, drained, publishes, store } = amazonWorld(kind)
    const received = async () => (await store.rows('inbound', { workspaceId: WORKSPACE, limit: 9, offset: 0 })).length
    const made = await domainAdded()
    await checked(made.id)
    arrive()
    clock.now += 1_000
    await drained(3)
    expect(await received()).toBe(0)
    publishes(made)
    api.verify(SUB)
    expect((await checked(made.id)).status).toBe('verified')
    clock.now += 10 * MINUTE
    await drained()
    expect(await received()).toBe(1)
    Object.assign(api.state.identities[SUB]!, { verified: false, dkim: 'FAILED' })
    expect((await checked(made.id)).status).toBe('pending')
    arrive()
    clock.now += 1_000
    await drained()
    expect(await received()).toBe(2)
  })

  test('has a rule whose name Amazon takes, however long the domain is', async () => {
    const world = amazonWorld(kind)
    const { api, checked, domainAdded } = world
    const name = `${'a'.repeat(40)}.${'b'.repeat(40)}.test`
    const made = await domainAdded(name)
    await checked(made.id)
    expect(only(api.state.ruleSets).rules).toEqual([expect.objectContaining({ name: expect.stringMatching(/^opensend-[0-9a-f]{10}-[0-9a-f]{10,40}$/), recipients: [name] })])
    expect((await removed(world, made.id)).status).toBe(200)
    expect(only(api.state.ruleSets).rules).toEqual([])
  })

  test('makes a part that is gone again once in five minutes, not with each email', async () => {
    const { api, call, clock, did, ready } = amazonWorld(kind)
    await ready()
    const status = async () => (await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status
    api.state.tenants = {}
    expect(await status()).toBe(200)
    const made = did('CreateTenant').length
    api.state.tenants = {}
    expect([await status(), await status()]).toEqual([422, 422])
    expect(did('CreateTenant')).toHaveLength(made)
    clock.now += 5 * MINUTE
    expect(await status()).toBe(200)
  })

  test('starts the signing again when Amazon gave up on the records', async () => {
    const { api, domainAdded, checked, did } = amazonWorld(kind)
    const made = await domainAdded()
    const identity = api.state.identities[SUB]!
    const tokens = identity.tokens
    identity.dkim = 'FAILED'
    identity.mailFromStatus = 'FAILED'
    const again = await checked(made.id)
    expect(again.status).toBe('pending')
    expect(identity).toMatchObject({ dkim: 'PENDING', mailFromStatus: 'PENDING', tokens })
    expect(did('PutEmailIdentityDkimSigningAttributes')).toHaveLength(1)
    identity.dkim = 'FAILED'
    api.fail('PutEmailIdentityDkimSigningAttributes', { status: 400, code: 'LimitExceededException', message: 'Too often today.' })
    expect((await checked(made.id)).status).toBe('pending')
  })

  test('belongs to one workspace of the server only', async () => {
    const { call, domainAdded, store, clock } = amazonWorld(kind)
    await domainAdded()
    const row = (await store.rows('domains', { workspaceId: WORKSPACE, limit: 1, offset: 0, filters: { name: SUB } }))[0]!
    await store.remove('domains', WORKSPACE, row.id)
    await store.insert('domains', { ...row, workspaceId: 'ws_other', updatedAt: clock.now })
    const refused = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: SUB })
    expect(refused.status).toBe(409)
  })

  test('asks a subdomain for signing records of its own, also when Amazon takes it for verified through its parent', async () => {
    const { api, call, checked, domainAdded } = amazonWorld(kind)
    const [sub, apex] = [await domainAdded(SUB), await domainAdded(APEX)]
    api.verify(APEX)
    expect((await checked(apex.id)).status).toBe('verified')
    expect((await checked(sub.id)).status).toBe('pending')
    const refused = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(refused.body.error.code).toBe('email_domain_missing')
    expect(api.state.sends).toHaveLength(0)
    api.verify(SUB)
    expect((await checked(sub.id)).status).toBe('verified')
    api.state.identities[SUB]!.dkim = 'TEMPORARY_FAILURE'
    expect((await checked(sub.id)).status).toBe('verified')
  })

  test('says that the account is in the sandbox, under review or stopped', async () => {
    const { api, domainAdded, checked } = amazonWorld(kind)
    api.state.account.production = false
    const made = await domainAdded()
    api.verify(SUB)
    const boxed = await checked(made.id)
    expect(boxed.status).toBe('verified')
    expect(boxed.events.at(-1).detail).toContain('sandbox')
    api.state.account.production = true
    api.state.account.enforcement = 'PROBATION'
    expect((await checked(made.id)).events.at(-1).detail).toContain('review')
    api.state.account.enforcement = 'SHUTDOWN'
    const stopped = await checked(made.id)
    expect(stopped.status).toBe('failed')
    expect(stopped.events.at(-1).detail).toContain('stopped the sending')
    api.state.account.enforcement = 'HEALTHY'
    expect((await checked(made.id)).status).toBe('verified')
  })

  test('takes with it what was made for it, and all the rest goes with the workspace', async () => {
    const world = amazonWorld(kind)
    const { api, domainAdded, call } = world
    const [first, second] = [await domainAdded(SUB), await domainAdded(APEX)]
    expect((await removed(world, first.id)).status).toBe(200)
    expect(Object.keys(api.state.identities)).toEqual([APEX])
    expect(only(api.state.ruleSets).rules).toHaveLength(1)
    expect(Object.keys(api.state.queues)).toHaveLength(1)
    expect((await removed(world, second.id)).status).toBe(200)
    expect(api.state.identities).toEqual({})
    expect(only(api.state.ruleSets).rules).toEqual([])

    api.state.buckets[Object.keys(api.state.buckets)[0]!]!.objects.set('left/over', new Uint8Array(3))
    await world.amazon.release(WORKSPACE)
    const { sets, tenants, topics, queues, buckets, ruleSets, active } = api.state
    expect([sets, tenants, topics, queues, buckets, ruleSets].map((held) => Object.keys(held))).toEqual([[], [], [], [], [], []])
    expect(active).toBe('')
    expect((await call('GET', API_PATHS.DASHBOARD_DOMAINS)).body.data.some((row: any) => row.name === SUB)).toBe(false)
  })

  test('stays while Amazon does not answer, so nothing is left behind there, and goes when the key is gone', async () => {
    const world = amazonWorld(kind)
    const { api, domainAdded, call } = world
    const made = await domainAdded()
    api.state.down = true
    const kept = await removed(world, made.id)
    expect(kept.status).toBe(503)
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: made.id }))).status).toBe(200)
    api.state.down = false
    api.state.key = { ...KEY, accessKeyId: 'AKIAANOTHERKEYENTIRE' }
    expect((await removed(world, made.id)).status).toBe(200)
  })

  test('names the action a policy lacks, and takes the domain once it is there', async () => {
    const world = amazonWorld(kind)
    const { api, call, clock } = world
    api.state.lacking = ['ses:CreateTenant']
    const refused = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: SUB })
    expect(refused.status).toBe(409)
    expect(refused.body.error.message).toContain('ses:CreateTenant')
    expect((await service(world, 'sending')).state).toBe('down')
    api.state.lacking = []
    clock.now += MINUTE + 1
    expect((await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: SUB })).status).toBe(200)
    expect((await service(world, 'sending')).state).toBe('ok')
  })

  test('refuses a key Amazon does not know, in words that say what to do', async () => {
    const { api, call } = amazonWorld(kind)
    api.state.key = { ...KEY, secretAccessKey: 'another-secret-of-forty-characters-01234' }
    const refused = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: SUB })
    expect(refused.status).toBe(409)
    expect(refused.body.error.message).toContain('access key')
    expect(refused.body.error.message).not.toContain(KEY.secretAccessKey)
  })

  test('signs with the time of Amazon when the clock of this server is wrong', async () => {
    const { api, domainAdded } = amazonWorld(kind)
    api.state.ahead = 3 * 60 * MINUTE
    expect((await domainAdded()).status).toBe('pending')
    expect(Object.keys(api.state.identities)).toEqual([SUB])
  })

  test('waits until what it made has spread at Amazon', async () => {
    const { api, domainAdded, waits } = amazonWorld(kind)
    api.fail('CreateConfigurationSetEventDestination', { times: 2, status: 400, code: 'BadRequestException', message: 'Could not publish to the topic.' })
    api.fail('CreateReceiptRule', { times: 1, status: 400, code: 'InvalidS3Configuration', message: 'Could not write to bucket' })
    const made = await domainAdded()
    expect(made.records.map(({ type, host }: any) => `${type} ${host}`)).toContain('MX @')
    expect(waits).toEqual(expect.arrayContaining([1_500, 3_000]))
    expect(Object.keys(only(api.state.sets).destinations)).toHaveLength(1)
  })

  test('asks again when Amazon says it is asked too fast, or that two changes met', async () => {
    const { api, domainAdded, waits } = amazonWorld(kind)
    api.fail('CreateEmailIdentity', { times: 1, status: 429, code: 'TooManyRequestsException', message: 'Rate exceeded' })
    api.fail('CreateConfigurationSet', { times: 1, status: 500, code: 'ConcurrentModificationException', message: '' })
    expect((await domainAdded()).status).toBe('pending')
    expect(waits.filter((ms) => ms === 1_100)).toHaveLength(2)
  })

  test('makes the shared parts again when somebody removed them', async () => {
    const { api, ready, call, clock } = amazonWorld(kind)
    await ready()
    api.state.tenants = {}
    api.state.sets = {}
    clock.now += MINUTE + 1
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(sent.status).toBe(200)
    expect(api.state.sends).toHaveLength(1)
    expect(only(api.state.tenants).resources).toHaveLength(2)
    expect(Object.keys(only(api.state.sets).destinations)).toHaveLength(1)
  })

  test('goes on reading what Amazon reports when a part that was removed cannot be made again at once', async () => {
    const { amazon, api, call, clock, drained, ready, turn } = amazonWorld(kind)
    await ready()
    await drained()
    api.state.tenants = {}
    api.fail('CreateTenant', { status: 400, code: 'LimitExceededException', message: 'Too many tenants.' })
    const refused = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(refused.status).toBeGreaterThanOrEqual(400)
    expect(await amazon.isLinked()).toBe(true)
    expect(await turn()).not.toBe(AMAZON_SES_IDLE_MS)
    clock.now += MINUTE + 1
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status).toBe(200)
    expect(only(api.state.tenants).resources).toHaveLength(2)
  })

  test('hands out the page at the DNS provider that takes the records, while one is still missing', async () => {
    const world = amazonWorld(kind)
    const { api, call, clock, domainAdded, checked, did } = world
    const setupOf = async (id: string) =>
      (await call('GET', fillPath(API_PATHS.DASHBOARD_DOMAIN_DNS, { id }))).body.setupUrl
    api.state.setupUrl = 'https://dcc.dns.example/apply?domain=acme.test'
    const made = await domainAdded()
    expect(await setupOf(made.id)).toBe(api.state.setupUrl)
    expect(await setupOf(made.id)).toBe(api.state.setupUrl)
    const asked = did('CreateDnsSetupUrl')
    expect(asked).toHaveLength(1)
    expect(asked[0]).toMatchObject({ body: { Dkim: {}, MailFrom: {}, Dmarc: {} } })
    clock.now += 10 * MINUTE
    await setupOf(made.id)
    expect(did('CreateDnsSetupUrl')).toHaveLength(2)
    clock.now -= HOUR
    await setupOf(made.id)
    await setupOf(made.id)
    expect(did('CreateDnsSetupUrl')).toHaveLength(3)
    clock.now += HOUR
    world.publishes(made, ({ host }) => host !== '@')
    api.verify(SUB)
    await checked(made.id)
    clock.now += 10 * MINUTE
    expect(await setupOf(made.id)).toBeNull()
    expect(did('CreateDnsSetupUrl')).toHaveLength(3)
  })

  test('hands out no page where the provider has none, Amazon fails, or the address is no https one', async () => {
    const { api, call, clock, domainAdded, did } = amazonWorld(kind)
    const made = await domainAdded()
    const setupOf = async () => {
      const { status, body } = await call('GET', fillPath(API_PATHS.DASHBOARD_DOMAIN_DNS, { id: made.id }))
      expect(status).toBe(200)
      return body.setupUrl
    }
    expect(await setupOf()).toBeNull()
    clock.now += MINUTE
    expect(await setupOf()).toBeNull()
    expect(did('CreateDnsSetupUrl')).toHaveLength(1)
    clock.now += 9 * MINUTE
    api.state.setupUrl = 'javascript:alert(1)'
    expect(await setupOf()).toBeNull()
    clock.now += 10 * MINUTE
    api.state.setupUrl = 'https://dcc.dns.example/apply'
    api.state.lacking = ['ses:CreateDnsSetupUrl']
    expect(await setupOf()).toBeNull()
    api.state.lacking = []
    api.state.down = true
    clock.now += MINUTE
    expect(await setupOf()).toBeNull()
    api.state.down = false
    clock.now += MINUTE
    expect(await setupOf()).toBe(api.state.setupUrl)
  })

  test('can be told another address for Amazon, and asks for everything there', async () => {
    const world = amazonWorld(kind, { env: { ...ENV, AWS_SES_API_URL: 'https://amazon.internal.test' } })
    expect((await world.domainAdded()).status).toBe('pending')
    expect(only(world.api.state.buckets).name).toContain(ACCOUNT)
  })
})

test('the policy it asks for names every action it uses, and nothing outside its own names', () => {
  const [mail, pipes] = AMAZON_SES_POLICY.Statement
  expect(mail!.Action.every((action) => action.startsWith('ses:'))).toBe(true)
  expect(pipes!.Resource.every((resource) => resource.endsWith(':opensend-*'))).toBe(true)
})
