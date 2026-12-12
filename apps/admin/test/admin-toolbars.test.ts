import { describe, expect, test } from 'bun:test'
import {
  ADMIN_TEST_COMPONENTS_FOLDER,
  ADMIN_TEST_FILTER_MENU,
  ADMIN_TEST_LONE_FILTER,
  ADMIN_TEST_SEARCH_CLASS,
  ADMIN_TEST_SEARCH_FIELD,
  ADMIN_TEST_SOURCE_FILE,
} from '@/constants/admin-tests'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const folder = join(import.meta.dir, '..', ADMIN_TEST_COMPONENTS_FOLDER)

const components = (): [string, string][] =>
  readdirSync(folder)
    .filter((name) => ADMIN_TEST_SOURCE_FILE.test(name))
    .map((name) => [name, readFileSync(join(folder, name), 'utf8')])

describe('a toolbar of the admin', () => {
  test('starts with its search, which pushes the filters to the end', () => {
    const fields = components().flatMap(([name, source]) =>
      [...source.matchAll(ADMIN_TEST_SEARCH_FIELD)].map((match) => [
        name,
        match[0].includes(ADMIN_TEST_SEARCH_CLASS),
      ]),
    )
    expect(fields.length).toBeGreaterThan(0)
    expect(fields.filter(([, first]) => !first)).toEqual([])
  })

  test('keeps its filters in one menu, never a row of separate dropdowns', () => {
    const lone = components()
      .filter(([, source]) => source.includes(ADMIN_TEST_LONE_FILTER))
      .map(([name]) => name)
    expect(lone).toEqual([])
    expect(components().some(([, source]) => ADMIN_TEST_FILTER_MENU.test(source))).toBe(true)
  })
})
