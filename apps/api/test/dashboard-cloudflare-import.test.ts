import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { FAKE_RESEND_FULL_KEY } from '#api/constants/fake-resend'
import { fillPath } from '#api/constants/paths'
import { advanceImports } from '#api/lib/dashboard/import-run'
import { serverOwnerNamed } from '#api/lib/dashboard/server'
import { deliverDueWebhooks } from '#api/lib/dashboard/webhook-delivery'
import { fakeCloudflareEmail } from '#api/testing/fake-cloudflare-email'
import { fakeResend } from '#api/testing/fake-resend'
import { cloudflareWorld, ENV, MINUTE, STORES, TOKEN, WORKSPACE } from '#api-test/cloudflare-world'
import type { DashboardEnv } from '#api/types/interfaces/dashboard'

const SECOND = 1_000
const BULK = '/suppressions/bulk'

const importing = (
  kind: string,
  zones: string[] = ['acme.dev', 'example.com.br'],
  env: DashboardEnv = ENV,
) => {
  const clock = { now: Date.now() }
  const lost = { name: '' }
  const source = fakeResend()
  const cloudflare = fakeCloudflareEmail(TOKEN, () => clock.now)
  const slept = async (ms: number) => {
    clock.now += ms
  }
  const world = cloudflareWorld(kind, {
    env,
    api: {
      ...cloudflare,
      fetcher: (async (input, init) => {
        if (lost.name && String(input).includes(lost.name)) throw new TypeError('fetch failed')
        return cloudflare.fetcher(input, init)
      }) as typeof fetch,
    },
    clock,
    wait: slept,
    override: { read: source.read, sleep: slept },
  })
  for (const name of zones) world.api.zone(name)
  const shown = async (id: string) =>
    (await world.call('GET', fillPath(API_PATHS.DASHBOARD_IMPORT, { id }))).body
  const started = async (resources?: string[]): Promise<string> => {
    const body = { apiKey: FAKE_RESEND_FULL_KEY, ...(resources ? { resources } : {}) }
    return (await world.call('POST', API_PATHS.DASHBOARD_IMPORTS, body)).body.id
  }
  const step = async (id: string) => {
    await advanceImports(world.store, world.ports)
    return (await world.store.get('imports', WORKSPACE, id))!
  }
  const finished = async (id: string, every: number = 2 * SECOND) => {
    for (let tick = 0; tick < 200; tick += 1) {
      const { status } = await step(id)
      if (status !== 'queued' && status !== 'running') break
      clock.now += every
    }
    return shown(id)
  }
  const listed = (emails: string[]) => {
    source.state.account.suppressions = emails.map((email, index) => ({ id: `s-${index}`, email, origin: 'bounce' }))
  }
  const bulks = () => world.api.state.calls.filter(({ path }) => path.endsWith(BULK))
  return { ...world, bulks, finished, listed, lost, shown, source, started, step }
}

const reportOf = (body: any, resource: string) => body.report.find((entry: any) => entry.resource === resource)

const many = (count: number): string[] => Array.from({ length: count }, (_, index) => `gone${index}@example.com`)

describe.each(Object.keys(STORES))('an import on a server that sends through Cloudflare on the %s store', (kind) => {
  test('says before it starts what is different there', async () => {
    const { call } = importing(kind)
    const { body } = await call('POST', API_PATHS.DASHBOARD_IMPORT_INSPECT, { apiKey: FAKE_RESEND_FULL_KEY })
    const notes = Object.fromEntries(body.resources.map(({ resource, note }: any) => [resource, note]))
    expect(notes.domains).toBe(
      'Cloudflare writes their DNS records, so there are none to publish. Each one only sends until you turn on receiving. One whose zone the Cloudflare account does not hold is left out and named.',
    )
    expect(notes.suppressions).toBe('')
    expect(notes.broadcasts).toContain('Only the drafts.')
    expect(notes.broadcasts).toContain('Cloudflare Email carries transactional email only')
    expect(notes.automations).toContain('They arrive as drafts')
    expect(notes.automations).toContain('turn off the setting that respects unsubscribes')
  })

  test('says ahead that no domain comes into a workspace the owner of the server does not own', async () => {
    const { call, ports, store } = importing(kind)
    expect(await serverOwnerNamed(store, ports, 'usr_elsewhere')).toBe(true)
    const { body } = await call('POST', API_PATHS.DASHBOARD_IMPORT_INSPECT, { apiKey: FAKE_RESEND_FULL_KEY })
    const notes = Object.fromEntries(body.resources.map(({ resource, note }: any) => [resource, note]))
    expect(notes.domains).toBe(
      'They do not come over into this workspace: only the owner of this server can add a domain, because the service it sends through asks for no proof that it is yours.',
    )
  })

  test('brings over the domains whose zone is there, verified, and says what cannot leave through it', async () => {
    const { call, finished, started } = importing(kind, ['acme.dev'])
    const done = await finished(await started())
    expect(done.status).toBe('completed')
    const domains = reportOf(done, 'domains')
    expect(domains).toMatchObject({ found: 3, created: 1, reused: 1, skipped: 1 })
    expect(domains.notes).toEqual([
      {
        name: 'loja.example.com.br',
        reason: expect.stringContaining('No zone of the Cloudflare account holds this domain'),
        domainId: null,
      },
    ])
    const { data } = (await call('GET', API_PATHS.DASHBOARD_DOMAINS)).body
    expect(data.find(({ name }: any) => name === 'acme.dev')).toMatchObject({ status: 'verified' })
    const drafts = (resource: string) =>
      reportOf(done, resource).notes.find(({ name }: any) => name === 'Drafts').reason
    expect(drafts('broadcasts')).toContain('transactional email only')
    expect(drafts('automations')).toContain('Every automation arrives as a draft')
    expect(drafts('automations')).toContain('turn off the setting that respects unsubscribes')
  })

    test('copies a long suppression list in a few requests, never more than ten lists a minute', async () => {
      const { api, bulks, finished, listed, started, waits } = importing(kind)
      await finished(await started(['domains']))
      const before = api.state.calls.length
      listed(many(6_200))
      const done = await finished(await started(['suppressions']))
      expect(done).toMatchObject({ status: 'completed', error: null })
      expect(reportOf(done, 'suppressions')).toMatchObject({
        found: 6_200,
        created: 6_200,
        skipped: 0,
        notes: [],
      })
      expect(new Set(api.state.suppressions.map(({ email }) => email)).size).toBe(6_200)
      expect(bulks()).toHaveLength(13)
      expect(api.state.calls.length - before).toBe(26)
      expect(waits.filter((ms) => ms > 0 && ms <= 6_500).length).toBeGreaterThan(5)
    })

  test('names no region, since a server that sends through Cloudflare has none', async () => {
    const { finished, started } = importing(kind)
    const domains = reportOf(await finished(await started(['domains'])), 'domains')
    expect(domains).toMatchObject({ found: 3, created: 2, reused: 1, skipped: 0 })
    expect(domains.notes).toEqual([])
  })

  test('offers no records to publish for a domain that Cloudflare has not verified yet', async () => {
    const { api, call, finished, started } = importing(kind, ['acme.dev'])
    api.state.silent = ['dns/status']
    const domains = reportOf(await finished(await started(['domains'])), 'domains')
    const { data } = (await call('GET', API_PATHS.DASHBOARD_DOMAINS)).body
    expect(data.find(({ name }: any) => name === 'acme.dev')).toMatchObject({ status: 'pending' })
    expect(domains.notes.map(({ reason }: any) => reason).join(' ')).not.toContain('DNS connection')
    expect(domains.notes.every(({ domainId }: any) => domainId === null)).toBe(true)
  })

  test('copies a long suppression list in a few requests, never more than ten lists a minute', async () => {
    const { api, bulks, finished, listed, started, waits } = importing(kind)
    await finished(await started(['domains']))
    const before = api.state.calls.length
    listed(many(6_200))
    const done = await finished(await started(['suppressions']))
    expect(done).toMatchObject({ status: 'completed', error: null })
    expect(reportOf(done, 'suppressions')).toMatchObject({ found: 6_200, created: 6_200, skipped: 0, notes: [] })
    expect(new Set(api.state.suppressions.map(({ email }) => email)).size).toBe(6_200)
    expect(bulks()).toHaveLength(13)
    expect(api.state.calls.length - before).toBe(26)
    expect(waits.filter((ms) => ms > 0 && ms <= 6_500).length).toBeGreaterThan(5)
  })

  test('tells an endpoint of each address that is new, and of none that was on the list', async () => {
    const { call, clock, finished, listed, outbox, ports, started, store } = importing(kind)
    await finished(await started(['domains']))
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.example.com/in', events: ['suppression.added'] })
    await call('POST', API_PATHS.DASHBOARD_SUPPRESSIONS, { email: 'gone1@example.com' })
    const told = async (): Promise<string[]> =>
      (await store.list('webhook_deliveries', { workspaceId: WORKSPACE, filters: { type: 'suppression.added' }, limit: 100, offset: 0 })).rows
        .map(({ body }) => JSON.parse(body).data.email)
        .toSorted()
    expect(await told()).toEqual(['gone1@example.com'])
    clock.now += 2 * MINUTE
    listed(many(3))
    await finished(await started(['suppressions']))
    expect(await told()).toEqual(['gone0@example.com', 'gone1@example.com', 'gone2@example.com'])
    expect(outbox).toHaveLength(1)
    await deliverDueWebhooks(store, ports)
    expect(outbox).toHaveLength(3)
    clock.now += 2 * MINUTE
    const again = await finished(await started(['suppressions']))
    expect(reportOf(again, 'suppressions')).toMatchObject({ found: 3, created: 3, skipped: 0 })
    expect(await told()).toHaveLength(3)
  })

  test('asks once more for what Cloudflare failed at, and names what never got on the list', async () => {
    const { api, bulks, finished, listed, started } = importing(kind)
    await finished(await started(['domains']))
    const [zone] = api.state.zones
    api.state.suppressions.push({
      id: 'kept',
      accountId: zone!.accountId,
      email: 'kept@example.com',
      reason: 'complaint',
      readOnly: true,
      note: null,
      createdAt: Date.UTC(2026, 11, 1),
      expiresAt: null,
      scope: { type: 'account' },
    })
    api.state.balking = ['late@example.com', 'never@example.com', 'never@example.com']
    listed(['kept@example.com', 'late@example.com', 'never@example.com', 'not an address', 'Mixed@Example.com'])
    const done = await finished(await started(['suppressions']))
    expect(done.status).toBe('completed')
    expect(reportOf(done, 'suppressions')).toMatchObject({
      found: 5,
      created: 3,
      skipped: 2,
      notes: [
        { name: 'not an address', reason: 'Not an email address, so it was left out.' },
        { name: 'never@example.com', reason: 'Cloudflare answered: Unexpected error' },
      ],
    })
    expect(bulks()).toHaveLength(2)
    expect(api.state.suppressions.map(({ email }) => email).toSorted()).toEqual([
      'kept@example.com',
      'late@example.com',
      'mixed@example.com',
    ])
  })

  test('says why the list stays behind while no domain is there', async () => {
    const { bulks, finished, started } = importing(kind, [])
    const suppressions = reportOf(await finished(await started(['suppressions'])), 'suppressions')
    expect(suppressions).toMatchObject({ found: 3, created: 0, skipped: 3 })
    expect(suppressions.notes[0].reason).toContain('Add and verify a domain first')
    expect(bulks()).toHaveLength(0)
  })

  test('waits longer each time while Cloudflare takes nothing, for ten minutes in all', async () => {
    const { api, clock, finished, started, step } = importing(kind)
    await finished(await started(['domains']))
    const id = await started(['suppressions'])
    api.state.shutUntil = clock.now + 9 * MINUTE
    const waited: number[] = []
    for (let tick = 0; tick < 4; tick += 1) {
      const { attempts, dueAt, lastError } = await step(id)
      expect(attempts).toBe(tick + 1)
      expect(lastError).toContain('The sending platform takes no more requests right now.')
      waited.push(Math.round((dueAt! - clock.now) / MINUTE))
      clock.now = dueAt!
    }
    expect(waited).toEqual([1, 2, 3, 4])
    const done = await finished(id)
    expect(done).toMatchObject({ status: 'completed', error: null })
    expect(reportOf(done, 'suppressions')).toMatchObject({ found: 3, created: 3 })
  })

  test('counts a domain once when Cloudflare stops answering halfway through them', async () => {
    const { finished, lost, shown, started, step } = importing(kind)
    lost.name = 'example.com.br'
    const id = await started(['domains'])
    expect(await step(id)).toMatchObject({ status: 'running', attempts: 1 })
    expect(reportOf(await shown(id), 'domains')).toMatchObject({ found: 2, created: 1, reused: 1 })
    lost.name = ''
    const done = await finished(id, MINUTE)
    expect(done.status).toBe('completed')
    expect(reportOf(done, 'domains')).toMatchObject({ found: 3, created: 2, reused: 1, skipped: 0 })
  })
})
