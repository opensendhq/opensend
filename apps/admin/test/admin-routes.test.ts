import { describe, expect, test } from 'bun:test'
import { ADMIN_TEST_PATHS } from '@/constants/admin-test-paths'
import { ADMIN_TEST_API, ADMIN_TEST_ENV } from '@/constants/admin-tests'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { valuesOf } from '@repo/api/constants/sets'

process.env[ADMIN_TEST_ENV] = ADMIN_TEST_API

const { adminIsRoute, adminIsUnder, adminPathOf, adminRouteMatches } = await import(
  '@/lib/admin-routes'
)
const { ADMIN_NAV, ADMIN_CRUMBS } = await import('@/constants/admin-shell')

describe('which address is which page', () => {
  test('an address loses its trailing slashes, and none at all is the first page', () => {
    expect(adminPathOf(ADMIN_TEST_PATHS.USERS_SLASH)).toBe(ADMIN_APP_PATHS.USERS)
    expect(adminPathOf(ADMIN_TEST_PATHS.USER_EMPTY)).toBe(ADMIN_APP_PATHS.USERS)
    expect(adminPathOf(ADMIN_APP_PATHS.HOME)).toBe(ADMIN_APP_PATHS.HOME)
    expect(adminPathOf('')).toBe(ADMIN_APP_PATHS.HOME)
  })

  test('a page with an id matches any one id, and nothing deeper or shallower', () => {
    expect(adminRouteMatches(ADMIN_APP_PATHS.USER, ADMIN_TEST_PATHS.USER)).toBe(true)
    expect(adminRouteMatches(ADMIN_APP_PATHS.USER, ADMIN_TEST_PATHS.USER_SLASH)).toBe(true)
    expect(adminRouteMatches(ADMIN_APP_PATHS.USER, ADMIN_APP_PATHS.USERS)).toBe(false)
    expect(adminRouteMatches(ADMIN_APP_PATHS.USER, ADMIN_TEST_PATHS.DEEP)).toBe(false)
    expect(adminRouteMatches(ADMIN_APP_PATHS.USER, ADMIN_TEST_PATHS.WORKSPACE)).toBe(false)
    expect(adminRouteMatches(ADMIN_APP_PATHS.WORKSPACE, ADMIN_TEST_PATHS.WORKSPACE)).toBe(true)
    expect(adminRouteMatches(ADMIN_APP_PATHS.USERS, ADMIN_TEST_PATHS.NEAR_USERS)).toBe(false)
    expect(adminRouteMatches(ADMIN_APP_PATHS.HOME, ADMIN_APP_PATHS.HOME)).toBe(true)
    expect(adminRouteMatches(ADMIN_APP_PATHS.HOME, ADMIN_APP_PATHS.USERS)).toBe(false)
  })

  test('only the pages of the app are pages', () => {
    const routes = valuesOf(ADMIN_APP_PATHS)
    expect(adminIsRoute(routes, ADMIN_TEST_PATHS.USER)).toBe(true)
    expect(adminIsRoute(routes, ADMIN_APP_PATHS.VISITS)).toBe(true)
    expect(adminIsRoute(routes, ADMIN_TEST_PATHS.VISIT)).toBe(true)
    expect(adminIsRoute(routes, ADMIN_TEST_PATHS.MISSING)).toBe(false)
    expect(adminIsRoute(routes, ADMIN_TEST_PATHS.VISITS_DEEP)).toBe(false)
    expect(adminIsRoute(routes, ADMIN_APP_PATHS.DOMAINS)).toBe(true)
    expect(adminIsRoute(routes, ADMIN_TEST_PATHS.DOMAIN)).toBe(true)
    expect(adminIsRoute(routes, ADMIN_TEST_PATHS.MAILBOX)).toBe(true)
    expect(adminIsRoute(routes, ADMIN_TEST_PATHS.MAILBOXES_BARE)).toBe(false)
    expect(adminIsRoute(routes, ADMIN_TEST_PATHS.MAILBOX_DEEP)).toBe(false)
    expect(adminIsRoute(routes, ADMIN_TEST_PATHS.LETTER)).toBe(true)
    expect(adminIsRoute(routes, ADMIN_TEST_PATHS.LETTER_DEEP)).toBe(false)
    expect(adminRouteMatches(ADMIN_APP_PATHS.SYSTEM_MAIL, ADMIN_TEST_PATHS.LETTER)).toBe(false)
    expect(adminRouteMatches(ADMIN_APP_PATHS.SYSTEM_MAIL_LETTER, ADMIN_TEST_PATHS.SYSTEM_MAIL)).toBe(false)
    expect(adminIsRoute([], ADMIN_APP_PATHS.HOME)).toBe(false)
  })
})

describe('what the sidebar and the breadcrumbs show for an address', () => {
  test('the entry of a list stays the current one on the page of one of its things', () => {
    expect(adminIsUnder(ADMIN_APP_PATHS.USERS, ADMIN_TEST_PATHS.USER)).toBe(true)
    expect(adminIsUnder(ADMIN_APP_PATHS.USERS, ADMIN_APP_PATHS.USERS)).toBe(true)
    expect(adminIsUnder(ADMIN_APP_PATHS.USERS, ADMIN_TEST_PATHS.USERS_SLASH)).toBe(true)
    expect(adminIsUnder(ADMIN_APP_PATHS.USERS, ADMIN_TEST_PATHS.NEAR_USERS)).toBe(false)
    expect(adminIsUnder(ADMIN_APP_PATHS.DOMAINS, ADMIN_TEST_PATHS.MAILBOX)).toBe(true)
    expect(adminIsUnder(ADMIN_APP_PATHS.USERS, ADMIN_TEST_PATHS.WORKSPACE)).toBe(false)
    expect(adminIsUnder(ADMIN_APP_PATHS.WORKSPACES, ADMIN_TEST_PATHS.WORKSPACE)).toBe(true)
  })

  test('the first page is current only on itself', () => {
    expect(adminIsUnder(ADMIN_APP_PATHS.HOME, ADMIN_APP_PATHS.HOME)).toBe(true)
    expect(adminIsUnder(ADMIN_APP_PATHS.HOME, ADMIN_APP_PATHS.USERS)).toBe(false)
    expect(adminIsUnder(ADMIN_APP_PATHS.HOME, ADMIN_TEST_PATHS.USER)).toBe(false)
  })

  test('exactly one sidebar entry is current on every page, and none on the sign-in page', () => {
    const items = ADMIN_NAV().flatMap((group) => group.items)
    const currentOn = (path: string): string[] =>
      items.flatMap((item) => (item.href && adminIsUnder(item.href, path) ? [item.id] : []))
    for (const path of [
      ADMIN_APP_PATHS.HOME,
      ADMIN_APP_PATHS.USERS,
      ADMIN_TEST_PATHS.USER,
      ADMIN_APP_PATHS.WORKSPACES,
      ADMIN_TEST_PATHS.WORKSPACE,
      ADMIN_APP_PATHS.VISITS,
      ADMIN_TEST_PATHS.SYSTEM_MAIL,
      ADMIN_TEST_PATHS.LETTER,
    ]) {
      expect([path, currentOn(path).length]).toEqual([path, 1])
    }
    expect(currentOn(ADMIN_APP_PATHS.SIGN_IN)).toEqual([])
  })

  test('every sidebar entry leads to a page of the app, and no two share an id or an address', () => {
    const items = ADMIN_NAV().flatMap((group) => group.items)
    const routes = valuesOf(ADMIN_APP_PATHS)
    for (const item of items) expect(adminIsRoute(routes, item.href ?? '')).toBe(true)
    expect(new Set(items.map((item) => item.id)).size).toBe(items.length)
    expect(new Set(items.map((item) => item.href)).size).toBe(items.length)
    for (const item of items) expect(item.label.length).toBeGreaterThan(0)
  })

  test('the page of one thing has a way back to its list, and a list has none', () => {
    const crumbOn = (path: string): string | undefined =>
      ADMIN_CRUMBS().find((entry) => adminRouteMatches(entry.pattern, path))?.href
    expect(crumbOn(ADMIN_TEST_PATHS.USER)).toBe(ADMIN_APP_PATHS.USERS)
    expect(crumbOn(ADMIN_TEST_PATHS.WORKSPACE)).toBe(ADMIN_APP_PATHS.WORKSPACES)
    expect(crumbOn(ADMIN_TEST_PATHS.VISIT)).toBe(ADMIN_APP_PATHS.VISITS)
    expect(crumbOn(ADMIN_TEST_PATHS.ACTIVITY)).toBe(ADMIN_APP_PATHS.USERS)
    expect(crumbOn(ADMIN_TEST_PATHS.DOMAIN)).toBe(ADMIN_APP_PATHS.DOMAINS)
    expect(crumbOn(ADMIN_TEST_PATHS.MAILBOX)).toBe(ADMIN_APP_PATHS.DOMAINS)
    expect(crumbOn(ADMIN_TEST_PATHS.SYSTEM_MAIL)).toBe(ADMIN_APP_PATHS.SYSTEM_MAILS)
    expect(crumbOn(ADMIN_TEST_PATHS.LETTER)).toBe(ADMIN_APP_PATHS.SYSTEM_MAILS)
    expect(crumbOn(ADMIN_APP_PATHS.DOMAINS)).toBeUndefined()
    expect(crumbOn(ADMIN_APP_PATHS.USERS)).toBeUndefined()
    expect(crumbOn(ADMIN_APP_PATHS.HOME)).toBeUndefined()
    expect(crumbOn(ADMIN_APP_PATHS.VISITS)).toBeUndefined()
  })
})
