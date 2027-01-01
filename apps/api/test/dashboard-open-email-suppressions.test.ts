import { openEmailWorld, STORES, WORKSPACE } from '#api-test/open-email-world'
import { API_PATHS } from '#api/constants/api-paths'
import { describe, expect, test } from 'bun:test'
import { fillPath } from '#api/constants/paths'

type World = ReturnType<typeof openEmailWorld>

const many = (count: number): string[] =>
  Array.from({ length: count }, (_, index) => `gone${String(index).padStart(5, '0')}@example.com`)
const added = ({ ports }: World, emails: string[]) =>
  ports.suppressions!.together!.add(WORKSPACE, emails)
const entries = ({ api }: World) => api.state.lists[0]?.entries.map(({ pattern }) => pattern) ?? []
const batches = ({ api }: World) =>
  api.state.calls.filter(({ path }) => path.endsWith('/entries/batch')).length
const pages = ({ api }: World) =>
  api.state.calls.filter(({ method, path }) => method === 'GET' && path.endsWith('/entries')).length
const held = (world: World, emails: string[], createdAt: number) => {
  for (const pattern of emails)
    world.api.state.lists[0]!.entries.push({ pattern, note: null, createdAt })
}

describe.each(Object.keys(STORES))(
  'the suppression list of OpenEmail takes many at once on the %s store',
  (kind) => {
    test('in one call of up to 500, each told once and without reading the list', async () => {
      const world = openEmailWorld(kind)
      expect(world.ports.suppressions!.together!.most).toBe(500)
      const people = many(500)
      const { added: taken, notAdded } = await added(world, ['GONE00000@example.com ', ...people])
      expect(notAdded).toEqual([])
      expect(taken.map(({ email }) => email)).toEqual(people)
      expect(taken[0]).toMatchObject({
        id: 'manual:gone00000@example.com',
        reason: 'manual',
        removable: true,
      })
      expect(Math.abs(taken[0]!.createdAt - world.clock.now)).toBeLessThan(1_000)
      expect(entries(world)).toHaveLength(500)
      expect(batches(world)).toBe(1)
      expect(pages(world)).toBe(0)
    })

    test('and tells the new ones from those that were there, with the time each came', async () => {
      const world = openEmailWorld(kind)
      await added(world, ['first@example.com'])
      world.clock.now += 3_600_000
      const earlier = world.api.state.lists[0]!.entries[0]!.createdAt * 1_000
      const again = await added(world, ['first@example.com'])
      expect(again).toEqual({ added: [], notAdded: [] })
      const mixed = await added(world, ['first@example.com', 'second@example.com'])
      expect(mixed.added.map(({ email, createdAt }) => [email, createdAt])).toEqual([
        ['first@example.com', earlier],
        ['second@example.com', Math.floor(world.clock.now / 1_000) * 1_000],
      ])
    })

    test('names the addresses OpenEmail does not take, and lists the rest', async () => {
      const world = openEmailWorld(kind)
      const { added: taken, notAdded } = await added(world, [
        'ada@example.com',
        '"odd one"@example.com',
      ])
      expect(taken.map(({ email }) => email)).toEqual(['ada@example.com'])
      expect(notAdded).toEqual([
        {
          email: '"odd one"@example.com',
          reason: 'OpenEmail does not take this address on a do-not-send list.',
        },
      ])
    })

    test('says when the list is full, and which of them are on it already', async () => {
      const world = openEmailWorld(kind)
      await added(world, ['ada@example.com'])
      world.api.state.maxEntries = 2
      const { added: taken, notAdded } = await added(world, [
        'ada@example.com',
        'bo@example.com',
        'cy@example.com',
      ])
      expect(taken).toEqual([])
      expect(notAdded).toEqual([
        {
          email: 'bo@example.com',
          reason: 'The do-not-send list of the OpenEmail account is full.',
        },
        {
          email: 'cy@example.com',
          reason: 'The do-not-send list of the OpenEmail account is full.',
        },
      ])
      const one = await world.call('POST', API_PATHS.DASHBOARD_SUPPRESSIONS, {
        email: 'dee@example.com',
      })
      expect(one.status).toBe(200)
      const refused = await world.call('POST', API_PATHS.DASHBOARD_SUPPRESSIONS, {
        email: 'eve@example.com',
      })
      expect(refused.status).toBe(422)
      expect(refused.body.error.message).toContain('is full')
    })

    test('finds an address, searches and removes one far down a long list', async () => {
      const world = openEmailWorld(kind)
      const { call } = world
      await added(world, ['aaa@example.com'])
      held(world, many(6_000), 1_767_225_600)
      const last = 'gone05999@example.com'
      const found = await call('GET', `${API_PATHS.DASHBOARD_SUPPRESSIONS}?q=${last}`)
      expect(found.body.data).toEqual([
        expect.objectContaining({ id: `manual:${last}`, email: last }),
      ])
      const part = await call('GET', `${API_PATHS.DASHBOARD_SUPPRESSIONS}?q=05999`)
      expect(part.body.data.map(({ email }: any) => email)).toEqual([last])
      const removed = await call(
        'DELETE',
        fillPath(API_PATHS.DASHBOARD_SUPPRESSION, { id: `manual:${last}` }),
      )
      expect(removed.status).toBe(200)
      expect(entries(world)).not.toContain(last)
    })
  },
)
