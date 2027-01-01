import { PRODUCT_NAME } from '#api/constants/product-config'
import { SDK_LICENSE_MIT_HEADING } from '#api/constants/sdk-languages'
import { describe, expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const REPOSITORY = resolve(import.meta.dir, '../../..')
const LICENCE = 'LICENSE'
const LISTING = 'LICENSING.md'
const TAKEN_FOR_A_LICENCE = /(un)?licen[sc]e|copy(ing|right)|^ofl|^patents/i
const NAMED_PATH = /`((?:apps|packages|scripts|sdks)\/[^`]+)`/g

const read = (path: string): string => readFileSync(join(REPOSITORY, path), 'utf8')

const isThere = (path: string): boolean =>
  path.includes('*')
    ? [...new Bun.Glob(path).scanSync({ cwd: REPOSITORY })].length > 0
    : existsSync(join(REPOSITORY, path))

describe('the licence of the repository', () => {
  test('is the MIT text and nothing else, so that GitHub names it', () => {
    const text = read(LICENCE)
    expect(text.startsWith(`${SDK_LICENSE_MIT_HEADING}\n\nCopyright (c) `)).toBe(true)
    expect(text.split('\n')[2]?.endsWith(` ${PRODUCT_NAME}`)).toBe(true)
    expect(text.split('\n\n')).toHaveLength(5)
    expect(text.endsWith('SOFTWARE.\n')).toBe(true)
  })

  test('is the only file at the root that GitHub takes for a licence', () => {
    const files = readdirSync(REPOSITORY, { withFileTypes: true })
      .filter((entry) => entry.isFile() && TAKEN_FOR_A_LICENCE.test(entry.name))
      .map(({ name }) => name)
    expect(files).toEqual([LICENCE])
  })

  test('has a list of what it does not cover, whose paths exist', () => {
    const named = [...read(LISTING).matchAll(NAMED_PATH)].map(([, path]) => path ?? '')
    expect(named.length).toBeGreaterThan(10)
    expect(named.filter((path) => !isThere(path))).toEqual([])
    for (const path of ['README.md', 'CONTRIBUTING.md', 'TRADEMARKS.md', 'apps/web/LICENSE', 'apps/admin/LICENSE'])
      expect({ path, names: read(path).includes(LISTING) }).toEqual({ path, names: true })
  })
})
