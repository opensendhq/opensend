import { describe, expect, test } from 'bun:test'
import { DASHBOARD_HOUSEKEEPING } from '#api/constants/dashboard-emails'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const privacy = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), '../../../packages/app/constants/site-privacy.ts'),
  'utf8',
)

const keyOf = (collection: string): string | undefined =>
  Object.entries(DASHBOARD_COLLECTIONS).find(([, value]) => value === collection)?.[0]

describe('the privacy page', () => {
  test('names everything the service deletes by itself, so its table of times is whole', () => {
    const unnamed = DASHBOARD_HOUSEKEEPING.map((rule) => rule.collection).filter(
      (collection) => !privacy.includes(`[DASHBOARD_COLLECTIONS.${keyOf(collection)}]`),
    )
    expect(unnamed).toEqual([])
  })
})
