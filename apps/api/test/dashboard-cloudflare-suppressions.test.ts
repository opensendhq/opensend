import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { FAKE_CLOUDFLARE_ACCOUNT } from '#api/constants/fake-cloudflare-email'
import { fillPath } from '#api/constants/paths'
import type { FakeCloudflareSuppression } from '#api/types/interfaces/fake-cloudflare-email'
import { cloudflareWorld, STORES, SUB, WORKSPACE, ZONE } from '#api-test/cloudflare-world'

type World = ReturnType<typeof cloudflareWorld>

const OTHER = 'b'.repeat(32)
const listed = (more: Partial<FakeCloudflareSuppression>): FakeCloudflareSuppression => ({
  id: 'supp_x',
  accountId: FAKE_CLOUDFLARE_ACCOUNT,
  email: 'ada@example.com',
  reason: 'manual',
  readOnly: false,
  note: null,
  createdAt: Date.UTC(2026, 11, 30),
  expiresAt: null,
  scope: { type: 'account' },
  ...more,
})
const page = async ({ call }: World, query = '') => (await call('GET', `${API_PATHS.DASHBOARD_SUPPRESSIONS}${query}`)).body
const idsOf = (body: any) => body.data.map(({ id }: any) => id)
const one = (id: string) => fillPath(API_PATHS.DASHBOARD_SUPPRESSION, { id })

describe.each(Object.keys(STORES))('the suppression list of Cloudflare on the %s store', (kind) => {
  test('is empty while the workspace has no domain there, and says so when an address is added', async () => {
    const world = cloudflareWorld(kind)
    expect(await page(world)).toMatchObject({ data: [], connected: true, hasMore: false })
    const refused = await world.call('POST', API_PATHS.DASHBOARD_SUPPRESSIONS, { email: 'stop@example.com' })
    expect(refused.status).toBe(422)
    expect(refused.body.error).toMatchObject({ code: 'suppression_refused', message: expect.stringContaining('Add and verify a domain first') })
  })

  test('takes an address, gives it back once, and lets it go', async () => {
    const world = cloudflareWorld(kind)
    const { api, call, domainAdded, ports } = world
    const shown = (id: string) => ports.suppressions!.get(WORKSPACE, id)
    await domainAdded()
    const added = await call('POST', API_PATHS.DASHBOARD_SUPPRESSIONS, { email: 'Stop@Example.com' })
    expect(added.status).toBe(200)
    expect(added.body).toMatchObject({ email: 'stop@example.com', reason: 'manual', removable: true })
    const again = await call('POST', API_PATHS.DASHBOARD_SUPPRESSIONS, { email: 'stop@example.com' })
    expect(again.body.id).toBe(added.body.id)
    expect(api.state.suppressions).toEqual([expect.objectContaining({ email: 'stop@example.com', scope: { type: 'account' } })])
    expect(await shown(added.body.id)).toMatchObject({ id: added.body.id, email: 'stop@example.com' })
    expect((await call('DELETE', one(added.body.id))).status).toBe(200)
    expect(api.state.suppressions).toHaveLength(0)
    expect((await call('DELETE', one(added.body.id))).status).toBe(404)
    await expect(shown(added.body.id)).rejects.toMatchObject({ code: 'suppression_missing' })
  })

  test.each(['Rate limit exceeded', 'email.sending.error.throttled'])('says how many lists it takes a minute, when Cloudflare answers "%s"', async (said) => {
    const { api, domainAdded, ports } = cloudflareWorld(kind)
    await domainAdded()
    api.state.listsOften = said
    const handed = (index: number) => ports.suppressions!.together!.add(WORKSPACE, [`gone${index}@example.com`])
    for (let index = 0; index < 10; index += 1) await handed(index)
    await expect(handed(10)).rejects.toMatchObject({
      code: 'platform_unreachable',
      message: expect.stringContaining('takes ten lists of addresses a minute'),
    })
    expect(api.state.suppressions).toHaveLength(10)
  })

  test('shows why an address is there and until when, and keeps what only Cloudflare can lift', async () => {
    const world = cloudflareWorld(kind)
    const { api, call, domainAdded } = world
    await domainAdded()
    api.state.suppressions = [
      listed({ id: 'a', email: 'gone@example.com', reason: 'hard_bounce', scope: { type: 'sending_domain', value: SUB } }),
      listed({ id: 'b', email: 'full@example.com', reason: 'soft_bounce', expiresAt: Date.UTC(2027, 0, 2), scope: { type: 'sending_domain', value: SUB } }),
      listed({ id: 'c', email: 'angry@example.com', reason: 'complaint', readOnly: true }),
      listed({ id: 'd', email: 'note@example.com', note: 'Asked by phone' }),
      listed({ id: 'e', email: 'other@example.com', reason: 'hard_bounce', scope: { type: 'sending_domain', value: 'elsewhere.test' } }),
    ]
    const { data } = await page(world)
    expect(data).toEqual([
      expect.objectContaining({ id: 'a', reason: 'bounce', removable: true, detail: expect.stringContaining(SUB) }),
      expect.objectContaining({ id: 'b', reason: 'bounce', detail: expect.stringContaining('2027-01-02') }),
      expect.objectContaining({ id: 'c', reason: 'complaint', removable: false }),
      expect.objectContaining({ id: 'd', reason: 'manual', detail: 'Asked by phone' }),
    ])
    const kept = await call('DELETE', one('c'))
    expect(kept.status).toBe(422)
    expect(kept.body.error).toMatchObject({ code: 'suppression_refused', message: expect.stringContaining('Cloudflare') })
    expect((await call('DELETE', one('e'))).status).toBe(404)
    expect(api.state.suppressions).toHaveLength(5)
  })

  test('goes through a long list page by page, and through every account that holds a domain', async () => {
    const world = cloudflareWorld(kind)
    const { api, domainAdded } = world
    await domainAdded(SUB)
    api.zone('second.test', { accountId: OTHER, accountName: 'Second' })
    await domainAdded('second.test')
    api.state.suppressions = [
      ...Array.from({ length: 5 }, (_, index) => listed({ id: `one_${index}`, email: `one${index}@example.com` })),
      ...Array.from({ length: 3 }, (_, index) => listed({ id: `two_${index}`, email: `two${index}@example.com`, accountId: OTHER })),
    ]
    const seen: string[] = []
    let next = ''
    for (let turn = 0; turn < 10; turn += 1) {
      const body = await page(world, `?limit=2${next ? `&cursor=${encodeURIComponent(next)}` : ''}`)
      seen.push(...idsOf(body))
      next = body.next ?? ''
      expect(body.hasMore).toBe(next !== '')
      if (!next) break
    }
    expect(seen).toEqual(['one_0', 'one_1', 'one_2', 'one_3', 'one_4', 'two_0', 'two_1', 'two_2'])
  })

  test('fills a page although the entries of another domain are left out of it', async () => {
    const world = cloudflareWorld(kind)
    const { api, domainAdded } = world
    await domainAdded(SUB)
    api.state.suppressions = [
      ...Array.from({ length: 6 }, (_, index) => listed({ id: `other_${index}`, email: `o${index}@example.com`, reason: 'hard_bounce', scope: { type: 'sending_domain', value: ZONE } })),
      ...Array.from({ length: 3 }, (_, index) => listed({ id: `ours_${index}`, email: `u${index}@example.com` })),
    ]
    const first = await page(world, '?limit=2')
    expect(idsOf(first)).toEqual(['ours_0', 'ours_1'])
    const second = await page(world, `?limit=2&cursor=${encodeURIComponent(first.next)}`)
    expect(idsOf(second)).toEqual(['ours_2'])
    expect(second.hasMore).toBe(false)
  })

  test('finds an address by the whole of it, by its start and by a part, and filters by reason', async () => {
    const world = cloudflareWorld(kind)
    const { api, domainAdded } = world
    await domainAdded(SUB)
    api.state.suppressions = [
      listed({ id: 'a', email: 'ada@example.com' }),
      listed({ id: 'b', email: 'ada@example.net', reason: 'hard_bounce' }),
      listed({ id: 'c', email: 'grace@example.com', reason: 'soft_bounce' }),
      listed({ id: 'd', email: 'linus@example.org', reason: 'complaint' }),
    ]
    expect(idsOf(await page(world, '?q=ada@example.com'))).toEqual(['a'])
    expect(idsOf(await page(world, '?q=ada@'))).toEqual(['a', 'b'])
    expect(idsOf(await page(world, '?q=EXAMPLE.com'))).toEqual(['a', 'c'])
    expect(idsOf(await page(world, '?reason=bounce'))).toEqual(['b', 'c'])
    expect(idsOf(await page(world, '?reason=complaint'))).toEqual(['d'])
    expect(idsOf(await page(world, '?reason=bounce&q=grace'))).toEqual(['c'])
  })

  const everyId = async (world: World, query: string) => {
    const seen: string[] = []
    const sizes: number[] = []
    let next = ''
    for (let turn = 0; turn < 40; turn += 1) {
      const body = await page(world, `?${query}${next ? `&cursor=${encodeURIComponent(next)}` : ''}`)
      seen.push(...idsOf(body))
      sizes.push(body.data.length)
      next = body.next ?? ''
      expect(body.hasMore).toBe(next !== '')
      if (!next) break
    }
    return { seen, sizes }
  }

  test('gives every match of a search, a page at a time and in every account', async () => {
    const world = cloudflareWorld(kind)
    const { api, domainAdded } = world
    await domainAdded(SUB)
    api.zone('second.test', { accountId: OTHER, accountName: 'Second' })
    await domainAdded('second.test')
    const start = Date.UTC(2026, 11, 30)
    api.state.suppressions = Array.from({ length: 60 }, (_, index) =>
      listed({
        id: `match_${index}`,
        email: `${index % 2 ? 'person' : 'other'}${index}@example.com`,
        createdAt: start - index,
        ...(index >= 50 ? { accountId: OTHER } : {}),
      }),
    )
    const matches = Array.from({ length: 30 }, (_, index) => `match_${index * 2 + 1}`)
    const { seen, sizes } = await everyId(world, 'q=person&limit=10')
    expect(seen).toEqual(matches)
    expect(sizes).toEqual([10, 10, 10])
    expect((await everyId(world, 'q=person&limit=100')).sizes).toEqual([30])
    const exact = await page(world, '?q=person1@example.com&limit=1')
    expect(idsOf(exact)).toEqual(['match_1'])
  })

  test('goes on after the entry it showed last, although the list changed in between', async () => {
    const world = cloudflareWorld(kind)
    const { api, domainAdded } = world
    await domainAdded(SUB)
    const start = Date.UTC(2026, 11, 30)
    api.state.suppressions = Array.from({ length: 6 }, (_, index) =>
      listed({ id: `s${index}`, email: `person${index}@example.com`, createdAt: start - index }),
    )
    for (const query of ['limit=2', 'q=person&limit=2']) {
      const first = await page(world, `?${query}`)
      expect(idsOf(first)).toEqual(['s0', 's1'])
      const [newest] = api.state.suppressions
      api.state.suppressions = [
        listed({ id: 'new', email: 'person9@example.com', createdAt: start + 1 }),
        ...api.state.suppressions.slice(1),
      ]
      const second = await page(world, `?${query}&cursor=${encodeURIComponent(first.next)}`)
      expect(idsOf(second)).toEqual(['s2', 's3'])
      api.state.suppressions = [newest!, ...api.state.suppressions.slice(1)]
    }
  })

  test('finds one address behind thousands, and says that there is more to look through', async () => {
    const world = cloudflareWorld(kind)
    const { api, domainAdded } = world
    await domainAdded(SUB)
    const start = Date.UTC(2026, 11, 30)
    const many = (length: number, more: Partial<FakeCloudflareSuppression>) =>
      Array.from({ length }, (_, index) =>
        listed({ id: `many_${index}`, email: `p${index}@example.com`, createdAt: start, ...more }),
      )
    const last = listed({ id: 'last', email: 'ada@lovelace.example', createdAt: start - 1 })
    api.state.suppressions = [...many(5_000, {}), last]
    const before = api.state.calls.length
    expect(idsOf(await page(world, '?q=lovelace'))).toEqual(['last'])
    expect(api.state.calls.length - before).toBe(6)
    api.state.suppressions = [...many(5_000, { scope: { type: 'sending_domain', value: ZONE } }), last]
    expect(idsOf(await page(world, '?limit=5'))).toEqual(['last'])
    api.state.suppressions = [...many(20_001, {}), last]
    const first = await page(world, '?q=lovelace')
    expect(first).toMatchObject({ data: [], hasMore: true })
    expect(await page(world, `?q=lovelace&cursor=${encodeURIComponent(first.next)}`)).toMatchObject({
      data: [{ id: 'last' }],
      hasMore: false,
    })
  })

  test('says what is wrong when Cloudflare refuses the token or does not answer', async () => {
    const world = cloudflareWorld(kind)
    const { api, call, domainAdded } = world
    await domainAdded()
    api.state.lacking = ['Email Sending: Edit']
    const refused = await call('GET', API_PATHS.DASHBOARD_SUPPRESSIONS)
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toContain('Email Sending: Edit')
    api.state.lacking = []
    api.state.down = true
    expect((await call('GET', API_PATHS.DASHBOARD_SUPPRESSIONS)).status).toBe(503)
  })
})
