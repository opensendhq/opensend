import { describe, expect, test } from 'bun:test'
import { DASHBOARD_PLATFORM_LINK_ID } from '#api/constants/dashboard-platform'
import { serviceLinks } from '#api/lib/dashboard/service-link'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardStore } from '#api/types/interfaces/dashboard'

const WORKSPACE = 'ws_1'
const MINUTE = 60_000

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(),
  d1: () => d1DashboardStore(sqliteD1()),
}

const held = () => {
  const done = Promise.withResolvers<void>()
  return { until: done.promise, over: () => done.resolve() }
}

const worldOf = (kind: string) => {
  const store = STORES[kind]!()
  const clock = { now: Date.UTC(2026, 11, 31, 10, 0, 0) }
  const asked: string[] = []
  const linksOf = (mark: string, answer: () => Promise<string> = async () => 'account') =>
    serviceLinks({
      store,
      now: () => clock.now,
      mark,
      prepared: async () => {
        asked.push(mark)
        return { platformWorkspaceId: await answer() }
      },
      complete: ({ platformWorkspaceId }) => Boolean(platformWorkspaceId),
      failureOf: (error) => ({ code: (error as Error).message, message: '', unreachable: false }),
      reasonOf: (code) => `It says ${code}.`,
      refusedNoted: () => undefined,
    })
  const linkNow = () => store.get('platform_links', WORKSPACE, DASHBOARD_PLATFORM_LINK_ID)
  return { asked, clock, linkNow, linksOf, store }
}

for (const kind of Object.keys(STORES)) {
  describe(`the link of a workspace to a service on ${kind}`, () => {
    test('is set up once for a hundred requests that find it with another key', async () => {
      const { asked, clock, linkNow, linksOf } = worldOf(kind)
      await linksOf('first').linked(WORKSPACE)
      clock.now += 10 * MINUTE
      const { linked } = linksOf('second')
      const found = await Promise.all(Array.from({ length: 100 }, () => linked(WORKSPACE)))
      expect(new Set(found.map(({ keyId, state }) => `${keyId} ${state}`))).toEqual(new Set(['second ready']))
      expect(asked).toEqual(['first', 'second'])
      expect(await linkNow()).toMatchObject({ keyId: 'second', state: 'ready', refusal: null, attempts: 2 })
    })

    test('is refused to everyone who waited after one question, and asked again a minute later', async () => {
      const { asked, clock, linksOf } = worldOf(kind)
      const answers = { key: false }
      const { linked } = linksOf('mark', async () => {
        if (!answers.key) throw new Error('key_refused')
        return 'account'
      })
      const said = await Promise.allSettled(Array.from({ length: 40 }, () => linked(WORKSPACE)))
      const reasons = new Set(said.map((each) => (each.status === 'rejected' ? each.reason.message : '')))
      expect([...reasons]).toEqual([expect.stringContaining('It says key_refused.')])
      expect(asked).toHaveLength(1)
      answers.key = true
      clock.now += MINUTE - 1
      await expect(linked(WORKSPACE)).rejects.toMatchObject({ code: 'platform_link_refused' })
      expect(asked).toHaveLength(1)
      clock.now += 1
      expect(await linked(WORKSPACE)).toMatchObject({ state: 'ready', attempts: 2 })
      expect(asked).toHaveLength(2)
    })

    test('is asked again at once after the clock was set back, and not an hour later', async () => {
      const { asked, clock, linksOf } = worldOf(kind)
      const answers = { key: false }
      const { linked } = linksOf('mark', async () => {
        if (!answers.key) throw new Error('key_refused')
        return 'account'
      })
      await expect(linked(WORKSPACE)).rejects.toMatchObject({ code: 'platform_link_refused' })
      answers.key = true
      clock.now -= 60 * MINUTE
      expect(await linked(WORKSPACE)).toMatchObject({ state: 'ready', attempts: 2 })
      expect(asked).toHaveLength(2)
    })

    test('is asked at once by a server that was started again with the right key', async () => {
      const { asked, clock, linksOf } = worldOf(kind)
      const wrong = linksOf('mark', () => Promise.reject(new Error('key_refused')))
      await expect(wrong.linked(WORKSPACE)).rejects.toMatchObject({ code: 'platform_link_refused' })
      clock.now += 1_000
      expect(await linksOf('mark').linked(WORKSPACE)).toMatchObject({ state: 'ready', refusal: null })
      expect(asked).toHaveLength(2)
    })

    test('keeps a set-up that worked when an older one fails after it', async () => {
      const { linkNow, linksOf } = worldOf(kind)
      const slow = held()
      const late = linksOf('mark', async () => {
        await slow.until
        throw new Error('late')
      }).linked(WORKSPACE)
      await Bun.sleep(5)
      await linksOf('mark').linked(WORKSPACE)
      const before = await linkNow()
      slow.over()
      expect(await late).toMatchObject({ state: 'ready', refusal: null })
      expect(await linkNow()).toEqual(before)
    })

    test('is set up anew when that is asked for, after the one that is running', async () => {
      const { asked, linkNow, linksOf } = worldOf(kind)
      const slow = held()
      const { linked, renewed } = linksOf('mark', async () => {
        if (asked.length === 1) await slow.until
        return `account ${asked.length}`
      })
      const first = linked(WORKSPACE)
      await Bun.sleep(5)
      const second = renewed(WORKSPACE)
      await Bun.sleep(5)
      expect(asked).toHaveLength(1)
      slow.over()
      const both = await Promise.all([first, second])
      expect(both.map(({ platformWorkspaceId }) => platformWorkspaceId)).toEqual(['account 1', 'account 2'])
      expect(await linkNow()).toMatchObject({ platformWorkspaceId: 'account 2', attempts: 2 })
    })

    test('takes a note of what is wrong and changes nothing else', async () => {
      const { linkNow, linksOf, store } = worldOf(kind)
      const { linked, noted } = linksOf('mark')
      await linked(WORKSPACE)
      const { get } = store
      store.get = (async (...asking: Parameters<typeof get>) => {
        const row = await get(...asking)
        store.get = get
        await store.amend('platform_links', WORKSPACE, DASHBOARD_PLATFORM_LINK_ID, { at: 1, set: { keyId: 'newer' } })
        return row
      }) as typeof get
      await noted(WORKSPACE, 'events:none')
      expect(await linkNow()).toMatchObject({ keyId: 'newer', refusal: 'events:none', state: 'ready' })
      await noted(WORKSPACE, null)
      expect(await linkNow()).toMatchObject({ keyId: 'newer', refusal: null })
      await noted('ws_none', 'events:none')
      expect(await store.get('platform_links', 'ws_none', DASHBOARD_PLATFORM_LINK_ID)).toBeNull()
    })
  })
}
