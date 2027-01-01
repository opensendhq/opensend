import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { FAKE_RESEND_FULL_KEY } from '#api/constants/fake-resend'
import { fillPath } from '#api/constants/paths'
import { advanceImports } from '#api/lib/dashboard/import-run'
import { serverOwnerNamed } from '#api/lib/dashboard/server'
import { fakeAmazonSes } from '#api/testing/fake-amazon-ses'
import { fakeResend } from '#api/testing/fake-resend'
import { amazonWorld, envOf, KEY, MINUTE, REGION, STORES, SUB, WORKSPACE } from '#api-test/amazon-ses-world'

const SECOND = 1_000
const PUT = 'PutSuppressedDestination'
const SILENT_REGION = 'eu-central-2'
const BOXED =
  'Amazon takes an address onto the list by hand only once this AWS account is out of the sandbox. Bounces and complaints are added by themselves. This list stays behind until then. Run the import again afterwards, before you send to many people: what is already here is kept.'

const importing = (kind: string, region: string = REGION) => {
  const clock = { now: Date.now() }
  const refusing = { address: '' }
  const source = fakeResend()
  const key = { ...KEY, region }
  const amazon = fakeAmazonSes(key, () => clock.now)
  const slept = async (ms: number) => {
    clock.now += ms
  }
  const world = amazonWorld(kind, {
    env: envOf(key),
    api: {
      ...amazon,
      fetcher: (async (input, init) => {
        const written = typeof init?.body === 'string' ? init.body : new TextDecoder().decode(init?.body as Uint8Array)
        if (refusing.address && init?.method === 'PUT' && written.includes(refusing.address)) {
          return Response.json(
            { message: 'Address not valid.' },
            { status: 400, headers: { 'x-amzn-errortype': 'BadRequestException' } },
          )
        }
        return amazon.fetcher(input, init)
      }) as typeof fetch,
    },
    clock,
    wait: slept,
    override: { read: source.read, sleep: slept },
  })
  const shown = async (id: string) =>
    (await world.call('GET', fillPath(API_PATHS.DASHBOARD_IMPORT, { id }))).body
  const inspected = async () => {
    const { body } = await world.call('POST', API_PATHS.DASHBOARD_IMPORT_INSPECT, { apiKey: FAKE_RESEND_FULL_KEY })
    return Object.fromEntries(body.resources.map(({ resource, note }: any) => [resource, note]))
  }
  const started = async (resources?: string[]): Promise<string> => {
    const body = { apiKey: FAKE_RESEND_FULL_KEY, ...(resources ? { resources } : {}) }
    return (await world.call('POST', API_PATHS.DASHBOARD_IMPORTS, body)).body.id
  }
  const step = async (id: string) => {
    await advanceImports(world.store, world.ports)
    return (await world.store.get('imports', WORKSPACE, id))!
  }
  const finished = async (id: string, every: number = 2 * SECOND) => {
    for (let tick = 0; tick < 400; tick += 1) {
      const { status } = await step(id)
      if (status !== 'queued' && status !== 'running') break
      clock.now += every
    }
    return shown(id)
  }
  const listed = (emails: string[]) => {
    source.state.account.suppressions = emails.map((email, index) => ({ id: `s-${index}`, email, origin: 'bounce' }))
  }
  const held = () => Object.values(amazon.state.tenants).flatMap((tenant) => tenant.listed)
  return { ...world, api: amazon, finished, held, inspected, listed, refusing, shown, source, started, step }
}

const reportOf = (body: any, resource: string) => body.report.find((entry: any) => entry.resource === resource)

const many = (count: number): string[] => Array.from({ length: count }, (_, index) => `gone${index}@example.com`)

describe.each(Object.keys(STORES))('an import on a server that sends through Amazon SES on the %s store', (kind) => {
  test('says before it starts that the suppression list stays behind in the sandbox', async () => {
    const { api, clock, inspected } = importing(kind)
    api.state.account.production = false
    const boxed = await inspected()
    expect(boxed.suppressions).toBe(BOXED)
    expect(boxed.domains).toBe('They arrive waiting for their DNS records, which are different here.')
    expect(boxed.broadcasts).toBe('Only the drafts. Broadcasts that were sent or are queued stay at Resend.')
    api.state.account.production = true
    clock.now += SECOND
    expect((await inspected()).suppressions).toBe('')
  })

  test('counts a list the sandbox keeps out, says why once, and brings it over later', async () => {
    const { api, did, finished, held, listed, started, store } = importing(kind)
    api.state.account.production = false
    listed(many(1_230))
    const first = await finished(await started())
    expect(first).toMatchObject({ status: 'completed', error: null })
    expect(reportOf(first, 'suppressions')).toEqual({
      resource: 'suppressions',
      found: 1_230,
      created: 0,
      reused: 0,
      skipped: 1_230,
      notes: [{ name: 'Suppression list', reason: BOXED, domainId: null }],
    })
    expect(did(PUT)).toHaveLength(0)
    expect(did('GetAccount').length).toBeLessThan(40)
    expect(reportOf(first, 'domains').created).toBeGreaterThan(0)
    expect(reportOf(first, 'templates').found).toBeGreaterThan(0)
    api.state.account.production = true
    listed(many(12))
    const second = await finished(await started(['suppressions']))
    expect(reportOf(second, 'suppressions')).toMatchObject({ found: 12, created: 12, skipped: 0, notes: [] })
    expect(held().map(({ address }) => address).toSorted()).toEqual(many(12).toSorted())
    expect(await store.get('suppression_notes', WORKSPACE, 'gone0@example.com')).not.toBeNull()
  })

  test('brings a long list over, and leaves whoever is on it already as they are', async () => {
    const { api, call, did, finished, held, listed, ready, started } = importing(kind)
    await ready()
    const [tenant] = Object.values(api.state.tenants)
    tenant!.listed = [
      { address: 'Gone3@Example.com', reason: 'COMPLAINT', at: Date.now() - MINUTE * 60, byHand: false },
      { address: 'gone7@example.com', reason: 'BOUNCE', at: Date.now() - MINUTE * 60, byHand: false },
    ]
    listed([...many(233), 'GONE232@example.com', 'not an address'])
    const done = await finished(await started(['suppressions']))
    expect(done).toMatchObject({ status: 'completed', error: null })
    expect(reportOf(done, 'suppressions')).toMatchObject({
      found: 235,
      created: 234,
      skipped: 1,
      notes: [{ name: 'not an address', reason: 'Not an email address, so it was left out.' }],
    })
    expect(did(PUT)).toHaveLength(231)
    expect(did('GetSuppressedDestination')).toHaveLength(0)
    expect(held()).toHaveLength(233)
    expect(held().find(({ address }) => address.toLowerCase() === 'gone3@example.com')).toMatchObject({
      address: 'Gone3@Example.com',
      reason: 'COMPLAINT',
    })
    const { body } = await call('GET', `${API_PATHS.DASHBOARD_SUPPRESSIONS}?q=gone3@example.com`)
    expect(body.data).toEqual([expect.objectContaining({ reason: 'complaint', removable: false })])
  })

  test('stops within a page when its time is over, and goes on from there', async () => {
    const { api, clock, finished, held, listed, ready, shown, started, step } = importing(kind)
    await ready()
    listed(many(130))
    api.state.limit = 'all'
    const id = await started(['suppressions'])
    const reached: number[] = []
    for (let turn = 0; turn < 3; turn += 1) {
      const from = clock.now
      const { cursor, status } = await step(id)
      expect(status).toBe('running')
      expect(clock.now - from).toBeLessThan(40 * SECOND)
      const { found, created } = reportOf(await shown(id), 'suppressions')
      expect(created).toBe(found)
      expect(cursor.after).toBe(`s-${found - 1}`)
      reached.push(found)
      clock.now += MINUTE
    }
    expect(reached[0]).toBeGreaterThanOrEqual(10)
    expect(reached[0]).toBeLessThan(50)
    expect(new Set(reached).size).toBe(3)
    const done = await finished(id, MINUTE)
    expect(reportOf(done, 'suppressions')).toMatchObject({ found: 130, created: 130, skipped: 0, notes: [] })
    expect(new Set(held().map(({ address }) => address))).toEqual(new Set(many(130)))
  })

  test('names an address Amazon does not take, and brings the others', async () => {
    const { finished, held, listed, ready, refusing, started } = importing(kind)
    await ready()
    listed(many(14))
    refusing.address = 'gone4@example.com'
    const done = await finished(await started(['suppressions']))
    expect(reportOf(done, 'suppressions')).toMatchObject({
      found: 14,
      created: 13,
      skipped: 1,
      notes: [{ name: 'gone4@example.com', reason: 'AWS answered: Address not valid.' }],
    })
    expect(held()).toHaveLength(13)
  })

  test('says once what the access key may not do', async () => {
    const { api, finished, held, listed, ready, started } = importing(kind)
    await ready()
    listed(many(35))
    api.state.lacking = ['ses:PutSuppressedDestination']
    const { found, created, notes, skipped } = reportOf(await finished(await started(['suppressions'])), 'suppressions')
    expect({ found, created, skipped }).toEqual({ found: 35, created: 0, skipped: 35 })
    expect(notes).toEqual([
      { name: 'Suppression list', reason: expect.stringContaining('ses:PutSuppressedDestination'), domainId: null },
    ])
    expect(held()).toEqual([])
  })

  test('tries again later when Amazon does not answer, and loses nobody', async () => {
    const { api, clock, finished, held, listed, ready, started, step } = importing(kind)
    await ready()
    listed(many(25))
    const id = await started(['suppressions'])
    api.state.down = true
    expect(await step(id)).toMatchObject({ status: 'running', attempts: 1 })
    api.state.down = false
    clock.now += 2 * MINUTE
    const done = await finished(id)
    expect(done).toMatchObject({ status: 'completed', error: null })
    expect(reportOf(done, 'suppressions')).toMatchObject({ found: 25, created: 25, skipped: 0 })
    expect(held()).toHaveLength(25)
  })

  test('tells an endpoint of each address that is new, once', async () => {
    const { call, clock, finished, listed, ready, started, store } = importing(kind)
    await ready()
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.example.com/in', events: ['suppression.added'] })
    await call('POST', API_PATHS.DASHBOARD_SUPPRESSIONS, { email: 'gone1@example.com' })
    const told = async (): Promise<string[]> =>
      (await store.list('webhook_deliveries', { workspaceId: WORKSPACE, filters: { type: 'suppression.added' }, limit: 100, offset: 0 })).rows
        .map((row: any) => JSON.parse(row.body ?? row.payload).data.email)
        .toSorted()
    expect(await told()).toEqual(['gone1@example.com'])
    clock.now += 2 * MINUTE
    listed(many(3))
    await finished(await started(['suppressions']))
    expect(await told()).toEqual(['gone0@example.com', 'gone1@example.com', 'gone2@example.com'])
    clock.now += 2 * MINUTE
    const again = await finished(await started(['suppressions']))
    expect(reportOf(again, 'suppressions')).toMatchObject({ found: 3, created: 3, skipped: 0 })
    expect(await told()).toHaveLength(3)
  })

  test('brings a domain the account has already only where the owner of the server owns the workspace', async () => {
    const domainsOf = async (owner: string) => {
      const { api, finished, ports, started, store } = importing(kind)
      await serverOwnerNamed(store, ports, 'user_owner')
      const { rows } = await store.list('members', { workspaceId: WORKSPACE, limit: 1, offset: 0 })
      for (const { id } of (await store.list('domains', { workspaceId: WORKSPACE, limit: 50, offset: 0 })).rows) {
        await store.remove('domains', WORKSPACE, id)
      }
      await store.put('members', { ...rows[0]!, id: 'mem_owner', userId: owner, role: 'owner' })
      api.state.identities['acme.dev'] = {
        name: 'acme.dev',
        verified: true,
        signing: true,
        origin: 'AWS_SES',
        dkim: 'SUCCESS',
        tokens: ['one', 'two', 'three'],
        zone: '',
        mailFrom: '',
        mailFromStatus: '',
        forwarding: true,
        tags: {},
      }
      const report = reportOf(await finished(await started(['domains'])), 'domains')
      const { rows: here } = await store.list('domains', { workspaceId: WORKSPACE, limit: 50, offset: 0 })
      const statuses = Object.fromEntries(here.map(({ name, status }) => [name, status]))
      return { report, statuses }
    }
    const { report, statuses } = await domainsOf('user_owner')
    expect(report).toMatchObject({ found: 3, created: 3, skipped: 0, notes: [] })
    expect(statuses).toMatchObject({ 'acme.dev': 'verified', 'mail.example.com': 'pending', 'loja.example.com.br': 'pending' })
    const elsewhere = await domainsOf('user_guest')
    expect(elsewhere.report).toMatchObject({
      found: 3,
      created: 2,
      skipped: 1,
      notes: [{ name: 'acme.dev', reason: expect.stringContaining('only the owner of the server can add it here') }],
    })
    expect(Object.keys(elsewhere.statuses)).not.toContain('acme.dev')
  })

  test('says where no mail can arrive that its inboxes stay empty', async () => {
    const { finished, inspected, started } = importing(kind, SILENT_REGION)
    expect((await inspected()).inboxes).toEndWith('No mail arrives in them here. Amazon SES receives no mail in Europe (Zurich).')
    const inboxes = reportOf(await finished(await started(['domains', 'inboxes'])), 'inboxes')
    expect(inboxes.created).toBeGreaterThan(0)
    expect(inboxes.notes[0]).toMatchObject({
      name: 'Mail',
      reason: expect.stringContaining('stays empty. Amazon SES receives no mail in Europe (Zurich).'),
    })
    const elsewhere = importing(kind)
    expect((await elsewhere.inspected()).inboxes).not.toContain('No mail arrives')
    const usual = reportOf(await elsewhere.finished(await elsewhere.started(['domains', 'inboxes'])), 'inboxes')
    expect(usual.notes[0].reason).toEndWith('fills with what arrives once its domain receives here.')
  })

  test('refuses an inbox where no mail can arrive, and says why at once', async () => {
    const refusedIn = async (region: string, address: string, forwarding: boolean) => {
      const { call, ready, store } = importing(kind, region)
      for (const { id } of (await store.list('domains', { workspaceId: WORKSPACE, limit: 50, offset: 0 })).rows) {
        await store.remove('domains', WORKSPACE, id)
      }
      const { records } = await ready()
      expect(records.some(({ type, host }: any) => type === 'MX' && host === '@')).toBe(region === REGION)
      const { services } = (await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body
      expect(services).toContainEqual({ id: 'sending', state: 'ok' })
      expect(services).toContainEqual({ id: 'receiving', state: region === REGION ? 'ok' : 'off' })
      const { status, body } = await call('POST', API_PATHS.DASHBOARD_INBOXES, { address, forwarding })
      return { status, code: body.error?.code, message: body.error?.message }
    }
    const [here, elsewhere] = [`help@${SUB}`, 'help@not-added.example']
    for (const address of [here, elsewhere]) {
      expect(await refusedIn(SILENT_REGION, address, true)).toEqual({
        status: 422,
        code: 'forwarding_off',
        message: 'No mail can be forwarded to this server. Amazon SES receives no mail in Europe (Zurich).',
      })
      expect(await refusedIn(SILENT_REGION, address, false)).toEqual({
        status: 422,
        code: 'inbox_domain',
        message:
          'An inbox needs a domain that receives mail, and none can on this server. Amazon SES receives no mail in Europe (Zurich).',
      })
    }
    expect((await refusedIn(REGION, here, true)).code).toBeUndefined()
    expect((await refusedIn(REGION, here, false)).code).toBeUndefined()
    expect((await refusedIn(REGION, elsewhere, false)).message).toStartWith('An inbox needs an address on a verified domain')
  })
})
