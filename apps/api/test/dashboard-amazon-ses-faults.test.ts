import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { AMAZON_SES_LISTED_CHANGES_MAX } from '#api/constants/amazon-ses'
import { fillPath } from '#api/constants/paths'
import { amazonSesListedNoted } from '#api/lib/dashboard/amazon-ses-suppressions'
import { awsClient } from '#api/lib/dashboard/aws-client'
import { awsRest } from '#api/lib/dashboard/aws-protocols'
import { advanceDueBroadcasts } from '#api/lib/dashboard/broadcast-send'
import { fakeAmazonSes } from '#api/testing/fake-amazon-ses'
import { amazonWorld, APEX, DAY, envOf, HOUR, KEY, letter, MINUTE, STORES, SUB, WORKSPACE } from '#api-test/amazon-ses-world'

type World = ReturnType<typeof amazonWorld>

const EMAILS = API_PATHS.DASHBOARD_EMAILS
const LIST = API_PATHS.DASHBOARD_SUPPRESSIONS
const ADA = 'ada@example.com'
const BROKEN = { status: 500, code: 'InternalFailure', message: 'Please try again.' }
const NOTHING = { identities: [], rules: [], ties: [] }
const SILENT = 'The DNS of this domain did not answer just now'
const UNREACHED = 'No DNS lookup of this server was answered in the last hour'
const ELSEWHERE = 'The mail of this domain goes to another mail service'

const partsAt = ({ api: { state } }: Pick<World, 'api'>) =>
  Object.fromEntries(
    [state.tenants, state.sets, state.topics, state.queues, state.buckets, state.ruleSets].map((part, place) => [place, Object.keys(part).length]),
  )

const heldAt = ({ api: { state } }: Pick<World, 'api'>) => ({
  identities: Object.keys(state.identities),
  rules: Object.values(state.ruleSets).flatMap(({ rules }) => rules.flatMap(({ recipients }) => recipients)),
  ties: Object.values(state.tenants).flatMap(({ resources }) => resources.filter((each) => each.includes(':identity/'))),
})

const domainOf = async ({ store }: World, id: string) => (await store.get('domains', WORKSPACE, id))!

const noteOf = async (world: World, id: string) => (await domainOf(world, id)).events.at(-1)!.detail

const recordsOf = async (world: World, id: string) =>
  (await domainOf(world, id)).records.map(({ id: record, status }) => `${record} ${status}`)

const statusOf = async ({ store }: World, id: string) => (await store.get('emails', WORKSPACE, id))?.status

const received = ({ store }: World) => store.rows('inbound', { workspaceId: WORKSPACE, limit: 50, offset: 0 })

const removed = ({ call }: World, id: string) => call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id }))

const minutesOn = async ({ clock, turn }: World, minutes: number) => {
  for (let minute = 0; minute < minutes; minute += 1) {
    clock.now += MINUTE + 1
    await turn()
  }
}

const watched = (behind = 0) => {
  const clock = { now: Date.now() }
  const amazon = fakeAmazonSes(KEY, () => clock.now - behind)
  const hook: { before: ((operation: string) => void) | null; after: ((operation: string) => unknown) | null } = { before: null, after: null }
  const operationOf = (init?: RequestInit, input?: unknown) => {
    const target = new Headers(init?.headers).get('x-amz-target')
    return target?.split('.').at(-1) ?? (String(input).endsWith('/outbound-emails') ? 'SendEmail' : '')
  }
  const fetcher = (async (input: RequestInfo | URL, init?: RequestInit) => {
    hook.before?.(operationOf(init, input))
    const answer = await amazon.fetcher(input, init)
    await hook.after?.(amazon.state.calls.at(-1)!.operation)
    return answer
  }) as typeof fetch
  return { clock, hook, api: { ...amazon, fetcher } }
}

describe.each(Object.keys(STORES))('a domain that is deleted at a bad moment, on the %s store', (kind) => {
  test('is gone for good when a check of it is under way', async () => {
    const { hook, ...given } = watched()
    const world = amazonWorld(kind, given)
    const { checked, clock, ready, store, turn } = world
    const { id } = await ready()
    const deleting: ReturnType<typeof removed>[] = []
    hook.after = (operation) => {
      if (operation === 'GetEmailIdentity' && deleting.length === 0) deleting.push(removed(world, id))
    }
    await checked(id)
    expect((await deleting[0]!).status).toBe(200)
    clock.now += HOUR
    await turn()
    expect(heldAt(world)).toEqual(NOTHING)
    expect(await store.get('domains', WORKSPACE, id)).toBeNull()
  })

  test.each(['DeleteTenantResourceAssociation', 'DeleteEmailIdentity'])('takes its mail again within a minute when Amazon failed at %s', async (operation) => {
    const world = amazonWorld(kind)
    const { api, arrive, clock, drained, ready, turn } = world
    const { id } = await ready()
    await drained()
    const before = heldAt(world)
    clock.now += 2 * MINUTE
    await turn()
    api.fail(operation, { ...BROKEN, times: 4 })
    expect((await removed(world, id)).status).toBe(503)
    expect(heldAt(world).rules).toEqual([])
    await minutesOn(world, 1)
    expect(heldAt(world)).toEqual(before)
    arrive()
    clock.now += 1_000
    await drained()
    expect(await received(world)).toHaveLength(1)
    expect((await removed(world, id)).status).toBe(200)
    expect(heldAt(world)).toEqual(NOTHING)
  })
})

describe.each(Object.keys(STORES))('a domain that is looked at while it is being deleted, on the %s store', (kind) => {
  test.each([
    ['a look', 'ses:CreateTenantResourceAssociation'],
    ['a look', 'ses:PutEmailIdentityMailFromAttributes'],
    ['a check', 'ses:CreateTenantResourceAssociation'],
  ])('is gone for good when %s comes right after and is refused %s', async (way, right) => {
    const { hook, ...given } = watched()
    const world = amazonWorld(kind, given)
    const { api, checked, clock, drained, ready, store, turn } = world
    const { id } = await ready()
    await drained()
    clock.now += 12 * HOUR + 1
    const asked: Promise<unknown>[] = []
    hook.after = (operation) => {
      if (operation !== 'DeleteEmailIdentity' || asked.length > 0) return
      api.state.lacking = [right]
      asked.push(way === 'a check' ? checked(id) : turn())
    }
    expect((await removed(world, id)).status).toBe(200)
    await Promise.all(asked)
    expect(asked).toHaveLength(1)
    api.state.lacking = []
    await minutesOn(world, 5)
    expect(heldAt(world)).toEqual(NOTHING)
    expect(await store.get('domains', WORKSPACE, id)).toBeNull()
  })
})

describe.each(Object.keys(STORES))('a domain Amazon refuses something of, on the %s store', (kind) => {
  const TIE = 'ses:CreateTenantResourceAssociation'

  test('leaves nothing behind when it is new, also what was still being made at that moment', async () => {
    const { hook, ...given } = watched()
    const world = amazonWorld(kind, given)
    const { api, call, ready } = world
    await ready()
    const before = heldAt(world)
    api.state.lacking = [TIE]
    hook.after = (operation) => (operation === 'DescribeActiveReceiptRuleSet' ? Bun.sleep(5) : undefined)
    const refused = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'other.test' })
    expect(refused.body.error.message).toContain(TIE)
    expect(heldAt(world)).toEqual(before)
  })

  test('leaves nothing behind when the workspace lost its place at Amazon and may get no new one', async () => {
    const world = amazonWorld(kind)
    const { api, call, ready } = world
    await ready()
    const { identities, rules } = heldAt(world)
    for (const name of Object.keys(api.state.tenants)) delete api.state.tenants[name]
    api.state.lacking = ['ses:CreateTenant']
    const refused = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'other.test' })
    expect(refused.body.error.message).toContain('ses:CreateTenant')
    expect(heldAt(world)).toMatchObject({ identities, rules })
  })

  test('leaves nothing behind either when an earlier try of it got no answer', async () => {
    const world = amazonWorld(kind)
    const { api, call, ready } = world
    await ready()
    const before = heldAt(world)
    const added = () => call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'other.test' })
    api.fail('CreateEmailIdentity', { lost: true, kept: true })
    expect((await added()).status).toBe(503)
    expect(heldAt(world).identities).toContain('other.test')
    api.state.lacking = [TIE]
    expect((await added()).body.error.message).toContain(TIE)
    expect(heldAt(world)).toEqual(before)
  })

  test('says so once in its history, as a refused check, and no longer than a quarter of an hour after the right is back', async () => {
    const world = amazonWorld(kind)
    const { api, clock, drained, ready } = world
    const { id } = await ready()
    await drained()
    await minutesOn(world, 5)
    const told = (await domainOf(world, id)).events.length
    api.state.lacking = ['ses:GetTenant', TIE]
    clock.now += 12 * HOUR + 1
    await minutesOn(world, 90)
    const { events, records, status } = await domainOf(world, id)
    expect(events).toHaveLength(told + 1)
    expect(events.at(-1)).toMatchObject({ title: 'The check was refused', status: 'verified' })
    expect(events.at(-1)!.detail).toContain('ses:GetTenant')
    expect([...new Set([status, ...records.map((record) => record.status)])].join()).toBe('verified')
    api.state.lacking = [TIE]
    await minutesOn(world, 16)
    expect(await noteOf(world, id)).toContain(TIE)
    api.state.lacking = []
    await minutesOn(world, 16)
    expect(await noteOf(world, id)).toBe('')
  })

  test('stays whole when it is there already', async () => {
    const world = amazonWorld(kind)
    const { api, call, ready } = world
    const { id } = await ready()
    const before = heldAt(world)
    api.state.lacking = [TIE]
    const refused = await call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id }))
    expect(refused.body.error.message).toContain(TIE)
    expect(heldAt(world)).toEqual(before)
    expect((await domainOf(world, id)).status).toBe('verified')
  })
})

describe.each(Object.keys(STORES))('the queue while something about it is refused, on the %s store', (kind) => {
  test.each(['sns:Subscribe', 'sns:SetTopicAttributes', 'ses:UpdateConfigurationSetEventDestination'])('is read on when the key may no longer do %s, and the domain says so until it may again', async (action) => {
    const world = amazonWorld(kind)
    const { api, arrive, call, clock, did, drained, ready, turn } = world
    const { id } = await ready()
    await drained()
    const sent = await call('POST', EMAILS, letter)
    arrive()
    api.state.lacking = [action]
    clock.now += 12 * HOUR + 1
    await turn()
    expect(await statusOf(world, sent.body.id)).toBe('sent')
    expect(await received(world)).toHaveLength(1)
    const triedIn = async (turns: number) => {
      const before = did(action.split(':')[1]!).length
      for (let again = 0; again < turns; again += 1) await turn()
      return did(action.split(':')[1]!).length - before
    }
    await triedIn(2)
    expect(await triedIn(5)).toBe(0)
    await minutesOn(world, 3)
    expect(await noteOf(world, id)).toContain(`The access key may not do this at AWS: ${action}.`)
    expect((await domainOf(world, id)).status).toBe('verified')
    const told = (await domainOf(world, id)).events.length
    await minutesOn(world, 5)
    expect((await domainOf(world, id)).events).toHaveLength(told)
    api.state.lacking = []
    await minutesOn(world, 3)
    expect(await noteOf(world, id)).toBe('')
  })

  test('is found by its name when the server starts at such a time', async () => {
    const before = amazonWorld(kind)
    const { api, call, clock, drained, ready, store } = before
    await ready()
    await drained()
    const sent = await call('POST', EMAILS, letter)
    api.state.lacking = ['sns:Subscribe']
    clock.now += 1_000
    const world = amazonWorld(kind, { api, clock, store })
    await world.drained()
    expect(await statusOf(world, sent.body.id)).toBe('sent')
  })

  test('still says that an email left whose answer was lost, so it leaves once', async () => {
    const world = amazonWorld(kind)
    const { api, call, clock, drained, ports, ready, store, turn } = world
    await ready()
    await drained()
    const audience = await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'News' })
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: ADA, audienceIds: [audience.body.id] })
    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'News', subject: 'News', audienceId: audience.body.id, from: `news@${SUB}`, html: '<p>Hi</p>' })
    api.state.lacking = ['sns:Subscribe']
    clock.now += 12 * HOUR + 1
    await turn()
    api.fail('SendEmail', { lost: true, kept: true })
    await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }))
    for (let minute = 0; minute < 30; minute += 1) {
      await advanceDueBroadcasts(store, ports)
      await minutesOn(world, 1)
    }
    expect(api.state.sends).toHaveLength(1)
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: draft.body.id }))).body.status).toBe('sent')
  })

  test('hands on what the other connections brought when one of them fails', async () => {
    const { hook, ...given } = watched()
    const world = amazonWorld(kind, given)
    const { amazon, api, call, clock, drained, ready, turn } = world
    await ready()
    await drained()
    for (let sent = 0; sent < 45; sent += 1) await call('POST', EMAILS, letter)
    clock.now += 1_000
    amazon.flow.lanes = 4
    let asked = 0
    hook.before = (operation) => {
      if (operation !== 'ReceiveMessage') return
      asked += 1
      if (asked === 2) throw new TypeError('The socket connection was closed unexpectedly')
    }
    expect(await turn()).toBe(0)
    const { messages } = Object.values(api.state.queues)[0]!
    expect(messages).toHaveLength(15)
    expect(messages.every(({ visibleAt }) => visibleAt <= clock.now)).toBe(true)
    hook.before = () => {
      throw new TypeError('fetch failed')
    }
    expect(await turn()).toBeGreaterThan(0)
  })

  test('says nothing of a delete that was not answered, and does it with the next turn', async () => {
    const world = amazonWorld(kind)
    const { api, call, clock, drained, ready } = world
    const { id } = await ready()
    await drained()
    const told = (await domainOf(world, id)).events.length
    await call('POST', EMAILS, letter)
    api.fail('DeleteMessageBatch', { ...BROKEN, times: 4 })
    clock.now += 1_000
    await drained(2)
    expect(api.waiting()).toBe(1)
    await minutesOn(world, 5)
    expect(api.waiting()).toBe(0)
    expect((await domainOf(world, id)).events).toHaveLength(told)
  })

  test('says once that nothing may be deleted from it, and looks at no domain each minute for that', async () => {
    const world = amazonWorld(kind)
    const { api, call, did, drained, ready } = world
    const { id } = await ready()
    await drained()
    await minutesOn(world, 2)
    api.state.lacking = ['sqs:DeleteMessage']
    const sent = await call('POST', EMAILS, letter)
    const [looks, told] = [did('GetEmailIdentity').length, (await domainOf(world, id)).events.length]
    await minutesOn(world, 60)
    expect(await statusOf(world, sent.body.id)).toBe('sent')
    expect(did('GetEmailIdentity').length - looks).toBeLessThanOrEqual(2)
    expect((await domainOf(world, id)).events).toHaveLength(told + 1)
    expect(await noteOf(world, id)).toContain('The access key may not do this at AWS: sqs:DeleteMessage.')
    api.state.lacking = []
    await minutesOn(world, 10)
    expect(api.waiting()).toBe(0)
    expect(await noteOf(world, id)).toBe('')
  })
})

describe.each(Object.keys(STORES))('the looks at a domain, on the %s store', (kind) => {
  test('leave five refusals in its history at most, the newest among them', async () => {
    const world = amazonWorld(kind)
    const { api, clock, drained, ready } = world
    const { id } = await ready()
    await drained()
    clock.now += 12 * HOUR + 1
    const rights = ['ses:GetTenant', 'ses:CreateTenantResourceAssociation']
    for (let round = 0; round < 12; round += 1) {
      api.state.lacking = [rights[round % 2]!]
      await minutesOn(world, 16)
    }
    const { events } = await domainOf(world, id)
    const refusals = events.filter(({ title }) => title === 'The check was refused')
    expect(refusals).toHaveLength(5)
    expect(refusals.at(-1)!.detail).toContain('ses:CreateTenantResourceAssociation')
    expect(new Set(events.map((event) => event.id)).size).toBe(events.length)
    api.state.lacking = []
    await minutesOn(world, 16)
    expect(await noteOf(world, id)).toBe('')
  })

  test('come at their usual time when the clock is set back by a day, and not a day late', async () => {
    const world = amazonWorld(kind)
    const { api, clock, domainAdded, drained, publishes } = world
    const made = await domainAdded()
    await drained()
    await minutesOn(world, 5)
    clock.now -= DAY
    publishes(made)
    api.verify(SUB)
    await minutesOn(world, 3)
    expect((await domainOf(world, made.id)).status).toBe('verified')
  })
})

describe.each(Object.keys(STORES))('a refusal of the queue that is over, on the %s store', (kind) => {
  test('is no longer named once nothing waits to be deleted, also when nothing new comes', async () => {
    const world = amazonWorld(kind)
    const { api, call, drained, ready } = world
    const { id } = await ready()
    await drained()
    await minutesOn(world, 2)
    api.state.lacking = ['sqs:DeleteMessage']
    await call('POST', EMAILS, letter)
    await minutesOn(world, 3)
    expect(await noteOf(world, id)).toContain('sqs:DeleteMessage')
    api.state.lacking = []
    for (const queue of Object.values(api.state.queues)) queue.messages = []
    await minutesOn(world, 2)
    expect(await noteOf(world, id)).toContain('sqs:DeleteMessage')
    await minutesOn(world, 6)
    expect(await noteOf(world, id)).toBe('')
  })

  test.each([HOUR, DAY])('is asked about again within minutes when the clock is set back by %p ms', async (back) => {
    const world = amazonWorld(kind)
    const { api, clock, did, drained, ready, turn } = world
    const { id } = await ready()
    await drained()
    api.state.lacking = ['sns:Subscribe']
    clock.now += 12 * HOUR + 1
    await turn()
    await minutesOn(world, 2)
    expect(await noteOf(world, id)).toContain('sns:Subscribe')
    clock.now -= back
    api.state.lacking = []
    await minutesOn(world, 2)
    expect(await noteOf(world, id)).toBe('')
    const looks = did('GetEmailIdentity').length
    await minutesOn(world, 30)
    expect(did('GetEmailIdentity')).toHaveLength(looks)
  })
})

describe('the clock of the server', () => {
  test.each([20 * MINUTE, -20 * MINUTE])('is set right for every request that is under way (%p ms off)', async (ahead) => {
    const clock = { now: Date.now() }
    const api = fakeAmazonSes(KEY, () => clock.now)
    const ask = awsClient({ key: KEY, now: () => clock.now, wait: async () => undefined, fetcher: api.fetcher })
    const three = () =>
      Promise.all(Array.from({ length: 3 }, () => awsRest(ask, { method: 'GET', path: '/v2/email/account', needs: 'ses:GetAccount' })))
    api.state.ahead = ahead
    expect(await three()).toHaveLength(3)
    api.state.ahead = 0
    expect(await three()).toHaveLength(3)
    api.state.key = { ...KEY, secretAccessKey: 'another' }
    await expect(three()).rejects.toMatchObject({ code: 'key_refused' })
  })
})

describe.each(Object.keys(STORES))('a server whose clock is wrong, on the %s store', (kind) => {
  test.each([['broadcast', 11 * MINUTE], ['broadcast', HOUR], ['batch', HOUR], ['batch', -HOUR]])('hears of every email of a %s that is still being handed over (%p ms off)', async (way, behind) => {
    const { hook, ...given } = watched(behind)
    const world = amazonWorld(kind, given)
    const { api, call, clock, drained, ports, ready, store, turn } = world
    await ready()
    await drained()
    api.state.account.rate = 14
    const people = Array.from({ length: 40 }, (_, place) => `reader${place}@example.com`)
    let left = 0
    hook.after = (operation) => {
      if (operation !== 'SendEmail') return undefined
      left += 1
      return left % 10 === 0 ? turn() : undefined
    }
    if (way === 'broadcast') {
      const audience = await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'News' })
      for (const email of people) await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email, audienceIds: [audience.body.id] })
      const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'News', subject: 'News', audienceId: audience.body.id, from: `news@${SUB}`, html: '<p>Hi</p>' })
      await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }))
      await advanceDueBroadcasts(store, ports)
    } else {
      await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, { emails: people.map((to) => ({ ...letter, to })) })
    }
    hook.after = null
    for (let round = 0; round < 10; round += 1) {
      clock.now += 2 * MINUTE
      await drained()
      await advanceDueBroadcasts(store, ports)
    }
    const rows = (await store.rows('emails', { workspaceId: WORKSPACE, limit: 500, offset: 0 })).filter(({ to }) => String(to).includes('reader'))
    expect(rows.map(({ status }) => status)).toEqual(people.map(() => 'sent'))
    expect(api.state.sends).toHaveLength(40)
    expect(api.waiting()).toBe(0)
  }, 30_000)

  test('sends on when its clock is set back by an hour, and keeps a pause no longer than it was meant', async () => {
    const world = amazonWorld(kind)
    const { api, call, clock, did, drained, ready } = world
    await ready()
    await drained()
    api.state.account.rate = 1
    const status = async () => (await call('POST', EMAILS, letter)).status
    expect([await status(), await status()]).toEqual([200, 200])
    clock.now -= HOUR
    expect([await status(), await status()]).toEqual([200, 200])
    const asked = did('GetAccount').length
    clock.now += MINUTE
    expect([await status(), await status(), await status()]).toEqual([200, 200, 200])
    expect(did('GetAccount')).toHaveLength(asked + 1)
    api.fail('SendEmail', { status: 429, code: 'LimitExceededException', message: 'Daily message quota exceeded' })
    expect(await status()).toBe(503)
    clock.now += MINUTE
    expect(await status()).toBe(503)
    clock.now -= HOUR
    expect(await status()).toBe(503)
    clock.now += 10 * MINUTE
    expect(await status()).toBe(200)
  })
})

describe.each(Object.keys(STORES))('a DNS that does not answer, on the %s store', (kind) => {
  test('changes nothing about what was read before', async () => {
    const world = amazonWorld(kind)
    const { api, checked, clock, dns, domainAdded, found, publishes } = world
    found[`MX ${APEX}`] = ['1 aspmx.l.google.com.']
    found[`TXT _dmarc.${APEX}`] = ['v=DMARC1; p=reject; rua=mailto:dmarc@acme.test']
    const made = await domainAdded(APEX)
    publishes(made)
    await checked(made.id)
    const [records, note] = [await recordsOf(world, made.id), await noteOf(world, made.id)]
    expect(records).toEqual(['dkim-1 verified', 'dkim-2 verified', 'dkim-3 verified', 'bounce-mx verified', 'bounce-txt verified', 'dmarc verified'])
    expect(note).toContain('The mail of this domain goes to another mail service')
    dns.silent = true
    clock.now += 2 * MINUTE
    await checked(made.id)
    expect([await recordsOf(world, made.id), await noteOf(world, made.id)]).toEqual([records, note])
    api.verify(APEX)
    await checked(made.id)
    expect(await recordsOf(world, made.id)).toEqual(records)
    expect(await noteOf(world, made.id)).toContain('The mail of this domain goes to another mail service')
  })

  test('leaves each record as it was, those that were there and those that were not', async () => {
    const world = amazonWorld(kind)
    const { checked, dns, domainAdded, publishes } = world
    const made = await domainAdded(APEX)
    publishes({ ...made, records: made.records.slice(0, 1) })
    await checked(made.id)
    const records = await recordsOf(world, made.id)
    expect(records.slice(0, 3)).toEqual(['dkim-1 verified', 'dkim-2 pending', 'dkim-3 pending'])
    dns.silent = true
    await checked(made.id)
    expect(await recordsOf(world, made.id)).toEqual(records)
  })

  test('is told once when only one of the two lookups got no answer, and what the other said stays', async () => {
    const world = amazonWorld(kind)
    const { checked, dns, domainAdded, found } = world
    found[`MX ${APEX}`] = ['1 aspmx.l.google.com.']
    dns.silent = `TXT _dmarc.${APEX}`
    const { id } = await domainAdded(APEX)
    const [records, note] = [await recordsOf(world, id), await noteOf(world, id)]
    expect(records).not.toContain('dmarc pending')
    expect(note).toContain('The mail of this domain goes to another mail service')
    expect(note.split(SILENT)).toHaveLength(2)
    dns.silent = true
    await checked(id)
    expect([await recordsOf(world, id), await noteOf(world, id)]).toEqual([records, note])
    dns.silent = `MX ${APEX}`
    await checked(id)
    expect(await recordsOf(world, id)).toEqual([...records, 'dmarc pending'])
    dns.silent = true
    await checked(id)
    expect(await recordsOf(world, id)).toEqual([...records, 'dmarc pending'])
  })

  test('leaves the two records out that could do harm, until it does', async () => {
    const world = amazonWorld(kind)
    const { clock, dns, domainAdded, turn } = world
    await domainAdded('other.test')
    dns.silent = true
    const { id } = await domainAdded(APEX)
    const kept = ['dkim-1 pending', 'dkim-2 pending', 'dkim-3 pending', 'bounce-mx pending', 'bounce-txt pending']
    expect(await recordsOf(world, id)).toEqual(kept)
    expect(await noteOf(world, id)).toContain(SILENT)
    clock.now += 2 * MINUTE
    await turn()
    expect(await recordsOf(world, id)).toEqual(kept)
    expect(await noteOf(world, id)).toContain(SILENT)
    dns.silent = false
    clock.now += 2 * MINUTE
    await turn()
    expect(await recordsOf(world, id)).toEqual([...kept, 'dmarc pending', 'receiving pending'])
    expect(await noteOf(world, id)).not.toContain(SILENT)
  })

  test('has the MX record within minutes of its answer, also when everything else is in place by then', async () => {
    const world = amazonWorld(kind)
    const { api, dns, domainAdded, publishes } = world
    dns.silent = `MX ${APEX}`
    const made = await domainAdded(APEX)
    publishes(made)
    api.verify(APEX)
    await minutesOn(world, 5)
    const { records, status } = await domainOf(world, made.id)
    expect([status, ...new Set(records.map((record) => record.status))]).toEqual(['verified', 'verified'])
    expect(await recordsOf(world, made.id)).not.toContain('receiving pending')
    dns.silent = false
    await minutesOn(world, 3)
    expect(await recordsOf(world, made.id)).toContain('receiving pending')
  })

  test('takes a record off the list that was only guessed, as soon as other names answer', async () => {
    const world = amazonWorld(kind)
    const { checked, dns, domainAdded } = world
    dns.silent = true
    const { id } = await domainAdded(APEX)
    expect(await recordsOf(world, id)).toContain('receiving pending')
    dns.silent = `MX ${APEX}`
    await checked(id)
    expect(await recordsOf(world, id)).not.toContain('receiving pending')
    expect(await noteOf(world, id)).toContain(SILENT)
    expect(await noteOf(world, id)).not.toContain(UNREACHED)
  })

  test('keeps what was read while a refusal stands in the history', async () => {
    const world = amazonWorld(kind)
    const { api, checked, dns, domainAdded, found } = world
    found[`MX ${APEX}`] = ['1 aspmx.l.google.com.']
    const { id } = await domainAdded(APEX)
    const records = await recordsOf(world, id)
    dns.silent = `MX ${APEX}`
    api.state.lacking = ['ses:GetTenant']
    await minutesOn(world, 4)
    expect(await noteOf(world, id)).toContain('ses:GetTenant')
    api.state.lacking = []
    await checked(id)
    expect(await recordsOf(world, id)).toEqual(records)
    expect(await noteOf(world, id)).toContain(ELSEWHERE)
  })

  test('lists both again with the warning when a firewall closes later', async () => {
    const world = amazonWorld(kind)
    const { api, call, clock, dns, domainAdded, drained, ready } = world
    await ready()
    await drained()
    dns.silent = true
    clock.now += HOUR + 1
    const { id } = await domainAdded('other.test')
    expect((await recordsOf(world, id)).slice(5)).toEqual(['dmarc pending', 'receiving pending'])
    expect(await noteOf(world, id)).toContain(UNREACHED)
    api.verify('other.test')
    await minutesOn(world, 3)
    const inbox = { address: 'hello@other.test', name: 'Hello' }
    expect((await call('POST', API_PATHS.DASHBOARD_INBOXES, inbox)).status).toBe(200)
  })

  test('names no firewall when it is the servers of the domain that are broken', async () => {
    const world = amazonWorld(kind)
    const { dns, domainAdded } = world
    dns.broken = true
    const { id } = await domainAdded(APEX)
    expect(await recordsOf(world, id)).not.toContain('receiving pending')
    expect(await noteOf(world, id)).toContain(SILENT)
    expect(await noteOf(world, id)).not.toContain(UNREACHED)
  })

  test('says nothing of the MX record of another Region after a move', async () => {
    const before = amazonWorld(kind)
    const { clock, ready, store } = before
    const { id } = await ready()
    expect((await domainOf(before, id)).records.at(-1)).toMatchObject({ value: 'inbound-smtp.eu-west-1.amazonaws.com', status: 'verified' })
    const key = { ...KEY, region: 'us-east-1' }
    const moved = amazonWorld(kind, { store, clock, env: envOf(key), api: fakeAmazonSes(key, () => clock.now) })
    moved.dns.silent = true
    await moved.checked(id)
    expect((await domainOf(moved, id)).records.at(-1)).toMatchObject({ value: 'inbound-smtp.us-east-1.amazonaws.com', status: 'pending' })
    expect(await noteOf(moved, id)).toContain(UNREACHED)
  })

  test('has both listed with a warning where no lookup was ever answered, so that mail can still come', async () => {
    const world = amazonWorld(kind)
    const { api, call, checked, dns, domainAdded, found } = world
    dns.silent = true
    const { id } = await domainAdded(APEX)
    const listed = async () => (await recordsOf(world, id)).slice(5)
    expect(await listed()).toEqual(['dmarc pending', 'receiving pending'])
    expect(await noteOf(world, id)).toContain(UNREACHED)
    api.verify(APEX)
    await checked(id)
    expect(await listed()).toEqual(['dmarc pending', 'receiving pending'])
    expect(await noteOf(world, id)).toContain(UNREACHED)
    const inbox = { address: `hello@${APEX}`, name: 'Hello' }
    expect((await call('POST', API_PATHS.DASHBOARD_INBOXES, inbox)).status).toBe(200)
    found[`MX ${APEX}`] = ['1 aspmx.l.google.com.']
    dns.silent = false
    await checked(id)
    expect(await listed()).toEqual(['dmarc pending'])
    expect(await noteOf(world, id)).toContain('The mail of this domain goes to another mail service')
    expect(await noteOf(world, id)).not.toContain(UNREACHED)
  })
})

describe.each(Object.keys(STORES))('the suppression list, on the %s store', (kind) => {
  const bounced = async (world: World) => {
    const { call, clock, ready, told } = world
    await ready()
    const sent = await call('POST', EMAILS, letter)
    clock.now += 1_000
    await told(sent.body.id, 'Bounce', { bounceType: 'Permanent', bounceSubType: 'General', bouncedRecipients: [{ emailAddress: ADA }] })
    return Object.values(world.api.state.tenants)[0]!
  }
  const searched = async ({ call }: World) =>
    (await call('GET', `${LIST}?q=${encodeURIComponent(ADA)}`)).body.data.map(({ email, reason }: any) => `${email} ${reason}`)

  test('is asked again about an address that somebody took off at Amazon', async () => {
    const world = amazonWorld(kind)
    const tenant = await bounced(world)
    expect(await searched(world)).toEqual([`${ADA} bounce`])
    tenant.listed = []
    world.clock.now += 3 * MINUTE
    expect((await world.call('GET', fillPath(API_PATHS.DASHBOARD_SUPPRESSION, { id: ADA }))).status).toBe(404)
    world.clock.now += 30 * DAY
    expect(await searched(world)).toEqual([])
    expect((await world.call('POST', LIST, { email: ADA })).status).toBe(200)
    expect(tenant.listed.map(({ address }) => address)).toEqual([ADA])
    expect(await searched(world)).toEqual([`${ADA} manual`])
  })

  test('lets go of an address that is off the list at Amazon already', async () => {
    const world = amazonWorld(kind)
    const tenant = await bounced(world)
    tenant.listed = []
    expect((await world.call('DELETE', fillPath(API_PATHS.DASHBOARD_SUPPRESSION, { id: ADA }))).status).toBe(200)
    expect(await searched(world)).toEqual([])
  })

  test('is read once for a page, a change made here and the page after it', async () => {
    const world = amazonWorld(kind)
    const { call, did, ready } = world
    await ready()
    const shown = async () => (await call('GET', LIST)).body.data.map(({ email, reason }: any) => `${email} ${reason}`)
    expect(await shown()).toEqual([])
    const reads = did('ListSuppressedDestinations').length
    expect(reads).toBeGreaterThan(0)
    await call('POST', LIST, { email: ADA })
    expect(await shown()).toEqual([`${ADA} manual`])
    expect(did('ListSuppressedDestinations')).toHaveLength(reads)
  })

  test('is not remembered without end while nobody opens it', async () => {
    const world = amazonWorld(kind)
    const { amazon, clock, ready } = world
    await ready()
    const wave = (stem: string) =>
      amazonSesListedNoted(amazon, WORKSPACE, Array.from({ length: AMAZON_SES_LISTED_CHANGES_MAX / 2 }, (_, place) => `${stem}${place}@example.com`), 'bounce')
    for (const stem of ['a', 'b', 'c', 'd']) {
      await wave(stem)
      clock.now += 3 * MINUTE
    }
    expect(amazon.listed.get(WORKSPACE)!.changed.size).toBeLessThanOrEqual(AMAZON_SES_LISTED_CHANGES_MAX)
  })
})

describe.each(Object.keys(STORES))('the last workspace that is closed while Amazon does not answer, on the %s store', (kind) => {
  test.each(['DeleteTenant', 'DeleteTopic', 'DeleteQueue', 'GetCallerIdentity', 'everything'])('is told so and leaves nothing with the next try (%s)', async (fault) => {
    const world = amazonWorld(kind)
    const { amazon, api, drained, ready } = world
    const { id } = await ready()
    await drained()
    expect((await removed(world, id)).status).toBe(200)
    if (fault === 'everything') api.state.down = true
    else api.fail(fault, { ...BROKEN, times: 4 })
    await expect(amazon.release(WORKSPACE)).rejects.toMatchObject({ code: 'platform_unreachable' })
    api.state.down = false
    api.state.faults = []
    await amazon.release(WORKSPACE)
    expect(partsAt(world)).toEqual({ 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 })
  })

  test.each([
    ['DeleteTenant', { 0: 1, 1: 1, 2: 0, 3: 0, 4: 0, 5: 0 }],
    ['DeleteTopic', { 0: 0, 1: 0, 2: 1, 3: 0, 4: 0, 5: 0 }],
    ['DeleteQueue', { 0: 0, 1: 0, 2: 0, 3: 1, 4: 0, 5: 0 }],
  ])('takes everything else away all the same (%s)', async (fault, left) => {
    const world = amazonWorld(kind)
    const { amazon, api, drained, ready } = world
    const { id } = await ready()
    await drained()
    expect((await removed(world, id)).status).toBe(200)
    api.fail(fault, { ...BROKEN, times: 4 })
    await expect(amazon.release(WORKSPACE)).rejects.toMatchObject({ code: 'platform_unreachable' })
    expect(partsAt(world)).toEqual(left)
  })
})
