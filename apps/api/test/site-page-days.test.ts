import { describe, expect, test } from 'bun:test'
import { join } from 'node:path'

const PRODUCT_CODE = join(import.meta.dir, '../../../packages/app')
const TODAY = '2026-12-23'

type Day = { digest: string; day: string | null }
type Days = { days: Record<string, Day>; changed: string[] }

const SCRIPT = `
import { sitePageDays, sitePageDaysRead, sitePageDigest } from '@/lib/site-page-days'
const now = new Date('${TODAY}T10:00:00.000Z')
const held = {
  '/same': { digest: 'a', day: '2026-12-01' },
  '/unknown': { digest: 'b', day: null },
  '/edited': { digest: 'c', day: '2026-12-01' },
  '/gone': { digest: 'd', day: '2026-12-01' },
}
console.log(JSON.stringify({
  first: sitePageDays({ '/same': 'a' }, null, now),
  next: sitePageDays({ '/same': 'a', '/unknown': 'b', '/edited': 'x', '/new': 'n' }, held, now),
  kept: sitePageDaysRead(held),
  refused: [null, [], {}, 'text', { '/': 'a' }, { '/': { digest: 1, day: null } }, { '/': { digest: 'a' } }].map(sitePageDaysRead),
  digests: [sitePageDigest('one'), sitePageDigest('one'), sitePageDigest('two')],
}))`

const run = Bun.spawnSync(['bun', '-e', SCRIPT], {
  cwd: PRODUCT_CODE,
  env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '' },
})
if (run.exitCode !== 0) throw new Error(run.stderr.toString())
const result = JSON.parse(run.stdout.toString()) as {
  first: Days
  next: Days
  kept: Record<string, Day> | null
  refused: (Record<string, Day> | null)[]
  digests: string[]
}

describe('the day a page of the site last changed', () => {
  test('is not known while no earlier list was read, and nobody is told', () => {
    expect(result.first).toEqual({ days: { '/same': { digest: 'a', day: null } }, changed: [] })
  })

  test('stays while the text stays, and is today for a page that is new or was edited', () => {
    expect(result.next.days).toEqual({
      '/same': { digest: 'a', day: '2026-12-01' },
      '/unknown': { digest: 'b', day: null },
      '/edited': { digest: 'x', day: TODAY },
      '/new': { digest: 'n', day: TODAY },
    })
    expect(result.next.changed.sort()).toEqual(['/edited', '/gone', '/new'])
  })

  test('is read only from a list that has the shape of one', () => {
    expect(result.kept).not.toBeNull()
    expect(result.refused.every((list) => list === null)).toBe(true)
  })

  test('follows the text and nothing else', () => {
    const [one, again, two] = result.digests
    expect(one).toBe(again as string)
    expect(one).not.toBe(two as string)
  })
})
