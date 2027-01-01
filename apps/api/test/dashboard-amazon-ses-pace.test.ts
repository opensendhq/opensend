import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { FAKE_AMAZON_LIMITS } from '#api/constants/fake-amazon-ses'
import { fillPath } from '#api/constants/paths'
import { amazonSesKeyChecked } from '#api/lib/dashboard/amazon-ses-key-check'
import { fakeAmazonSes } from '#api/testing/fake-amazon-ses'
import type { FakeAmazonLimit } from '#api/types/types/fake-amazon-ses'
import { amazonWorld, KEY, letter, STORES, SUB } from '#api-test/amazon-ses-world'
import { virtualTime } from '#api-test/virtual-time'

const SECOND = 1_000
const LIMITED: [FakeAmazonLimit, number][] = [
  [FAKE_AMAZON_LIMITS.EACH, 8],
  [FAKE_AMAZON_LIMITS.ALL, 25],
]

describe.each(LIMITED)('when Amazon takes one request a second for %s of its operations', (limit, seconds) => {
  test('a key is checked in one go', async () => {
    const { clock, wait, run } = virtualTime()
    const api = fakeAmazonSes(KEY, () => clock.now)
    api.state.limit = limit
    const tools = { now: () => clock.now, wait }
    const checked = await run(amazonSesKeyChecked(KEY, null, tools, api.fetcher))
    expect(checked).toMatchObject({ problem: null })
    expect(checked.accountId).not.toBeNull()
    api.state.lacking = ['ses:GetAccount', 'ses:ListSuppressedDestinations']
    const { problem } = await run(amazonSesKeyChecked(KEY, null, tools, api.fetcher))
    expect(problem).toContain('ses:GetAccount, ses:ListSuppressedDestinations')
  })

  describe.each(Object.keys(STORES))('on the %s store', (kind) => {
    test('a domain is added, checked and removed, and mail leaves meanwhile', async () => {
      const { clock, wait, run } = virtualTime()
      const { api, call, publishes } = amazonWorld(kind, { clock, wait })
      api.state.limit = limit
      const from = clock.now
      const made = await run(call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: SUB }))
      expect(made.body.status).toBe('pending')
      expect(clock.now - from).toBeLessThan(seconds * SECOND)
      publishes(made.body)
      api.verify(SUB)
      const path = fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: made.body.id })
      expect((await run(call('POST', path))).body.status).toBe('verified')
      const other = await run(call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'mail.shop.other.test' }))
      expect(other.status).toBe(200)
      const checks = [path, fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: other.body.id }), path]
      const started = clock.now
      const [sent, ...looked] = await run(
        Promise.all([
          call('POST', API_PATHS.DASHBOARD_EMAILS, letter).then((answer) => ({ ...answer, at: clock.now })),
          ...checks.map((each) => call('POST', each)),
        ]),
      )
      expect(sent!.status).toBe(200)
      expect((sent as any).at - started).toBeLessThan(2 * SECOND)
      expect(looked.map(({ status }) => status)).toEqual([200, 200, 200])
      const gone = await run(call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: other.body.id })))
      expect(gone.status).toBe(200)
      expect(Object.keys(api.state.identities)).toEqual([SUB])
    })

    test('several addresses are suppressed at once', async () => {
      const { clock, wait, run } = virtualTime()
      const { api, call, ready } = amazonWorld(kind, { clock, wait })
      await run(ready())
      api.state.limit = limit
      const listed = ['a', 'b', 'c', 'd', 'e'].map((name) => `${name}@example.com`)
      const added = await run(
        Promise.all(listed.map((email) => call('POST', API_PATHS.DASHBOARD_SUPPRESSIONS, { email }))),
      )
      expect(added.map(({ status }) => status)).toEqual(listed.map(() => 200))
      expect((await run(call('GET', API_PATHS.DASHBOARD_SUPPRESSIONS))).body.data).toHaveLength(5)
    })

    test('a long list is read page by page, and rests for as long as that asks for', async () => {
      const { clock, wait, run } = virtualTime()
      const { api, call, ready, did } = amazonWorld(kind, { clock, wait })
      await run(ready())
      api.state.pageMax = 100
      const [tenant] = Object.values(api.state.tenants)
      for (let at = 0; at < 1_150; at += 1) {
        tenant!.listed.push({ address: `r${at}@example.com`, reason: 'BOUNCE', at: clock.now, byHand: false })
      }
      clock.now += 10 * 60 * SECOND
      api.state.limit = limit
      const read = () => did('ListSuppressedDestinations').length
      const before = read()
      const from = clock.now
      expect((await run(call('GET', `${API_PATHS.DASHBOARD_SUPPRESSIONS}?limit=100`))).body.hasMore).toBe(true)
      const lasted = clock.now - from
      expect(lasted).toBeGreaterThan(10 * SECOND)
      const once = read() - before
      expect(once).toBeGreaterThanOrEqual(13)
      clock.now += 5 * lasted
      await run(call('GET', API_PATHS.DASHBOARD_SUPPRESSIONS))
      for (let second = 0; second < 10; second += 1) await run(wait(SECOND))
      expect(read() - before).toBe(once)
      clock.now += 6 * lasted
      await run(call('GET', API_PATHS.DASHBOARD_SUPPRESSIONS))
      while (read() - before === once) await run(wait(SECOND))
      expect(read() - before).toBeGreaterThan(once)
    })
  })
})
