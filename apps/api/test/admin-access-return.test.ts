import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from 'bun:test'
import { ADMIN_ACCESS_APPLICATION } from '#api/constants/admin-access'
import { ADMIN_API_PATHS } from '#api/constants/admin-api-paths'
import { ADMIN_ACCESS, ADMIN_ERROR_CODES } from '#api/constants/admin-contract'
import { forgetAdminAccessKeys } from '#api/lib/admin/access-keys'
import { adminAccessReturnUrl } from '#api/lib/admin/access-return'
import { adminGroupApp } from '#api/routes/admin-group'
import { ADMIN_WORLD, ADMIN_WORLD_HOSTED as HOSTED } from '#api/constants/admin-world'
import { accessTeam } from '#api/testing/admin-world'

const { API, PANEL } = ADMIN_WORLD

const access = await accessTeam()
const adminApp = adminGroupApp({ auth: () => null, ports: () => null })
const HOME = `${PANEL}/`
const RETURN = ADMIN_API_PATHS.ACCESS_RETURN
const PARAM = ADMIN_ACCESS.RETURN_PARAM
const TOKEN_HEADER = ADMIN_ACCESS_APPLICATION.TOKEN_HEADER
const realFetch = globalThis.fetch

beforeEach(() => {
  forgetAdminAccessKeys()
  globalThis.fetch = mock(async () => Response.json(access.published)) as unknown as typeof fetch
  spyOn(console, 'warn').mockImplementation(() => {})
  spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  globalThis.fetch = realFetch
  forgetAdminAccessKeys()
  mock.restore()
})

const back = async (to: string | null, headers: Record<string, string> = {}) => {
  const search = to === null ? '' : `?${new URLSearchParams({ [PARAM]: to })}`
  return adminApp.fetch(
    new Request(`${API}${RETURN}${search}`, {
      redirect: 'manual',
      headers: { [TOKEN_HEADER]: access.valid, ...headers },
    }),
    HOSTED,
  )
}

const GOOD: [string, string][] = [
  ['/', HOME],
  ['/auth', `${PANEL}/auth`],
  ['/workspaces', `${PANEL}/workspaces`],
  ['/workspaces/ws_1?tab=limits#danger', `${PANEL}/workspaces/ws_1?tab=limits#danger`],
  ['/users?q=a%20b&page=2', `${PANEL}/users?q=a%20b&page=2`],
  ['/a/../b', `${PANEL}/b`],
  ['/%0d%0aSet-Cookie:x=1', `${PANEL}/%0d%0aSet-Cookie:x=1`],
]

const HOSTILE: string[] = [
  '',
  'workspaces',
  'https://evil.example/',
  'http://evil.example',
  `${PANEL}/workspaces`,
  '//evil.example/path',
  '///evil.example',
  '/\\evil.example',
  '\\\\evil.example',
  '/\t/evil.example',
  '/\n/evil.example',
  'javascript:alert(1)',
  'data:text/html,hi',
  '//user:secret@evil.example',
  `https:${PANEL.replace('https:', '')}.evil.example/`,
  ' /workspaces',
]

describe('the way back from the Access sign-in', () => {
  test('a path of the panel is kept, with its query and fragment', async () => {
    for (const [to, location] of GOOD) {
      const response = await back(to)
      expect(response.status).toBe(302)
      expect(response.headers.get('location')).toBe(location)
      expect(adminAccessReturnUrl(PANEL, to)).toBe(location)
    }
  })

  test('anything that is not a path of the panel goes to its root', async () => {
    for (const to of HOSTILE) {
      const response = await back(to)
      expect(response.status).toBe(302)
      expect(response.headers.get('location')).toBe(HOME)
      expect(adminAccessReturnUrl(PANEL, to)).toBe(HOME)
    }
    expect((await back(null)).headers.get('location')).toBe(HOME)
    expect(adminAccessReturnUrl(PANEL, undefined)).toBe(HOME)
  })

  test('a name and password in front of the panel host are dropped', async () => {
    const host = new URL(PANEL).host
    expect(adminAccessReturnUrl(PANEL, `//user:secret@${host}/users`)).toBe(`${PANEL}/users`)
    const response = await back(`//user:secret@${host}/users`)
    expect(response.headers.get('location')).toBe(`${PANEL}/users`)
  })

  test('the return route needs the Access token like every other route', async () => {
    const response = await adminApp.fetch(new Request(`${API}${RETURN}?${PARAM}=/users`), HOSTED)
    expect(response.status).toBe(403)
    expect(response.headers.get(ADMIN_ACCESS.MARK_HEADER)).toBe(ADMIN_ACCESS.REFUSED_VALUE)
    expect(response.headers.get('location')).toBeNull()
    const body = (await response.json()) as { error: { code: string } }
    expect(body.error.code).toBe(ADMIN_ERROR_CODES.ADMIN_ACCESS_REQUIRED)
  })

  test('a cross-site navigation or an opaque origin is accepted there, and only there', async () => {
    const navigations: Record<string, string>[] = [
      { 'sec-fetch-site': 'cross-site', 'sec-fetch-mode': 'navigate' },
      { origin: 'null', 'sec-fetch-site': 'cross-site' },
      { origin: ADMIN_ACCESS_APPLICATION.TEAM_URL },
    ]
    for (const headers of navigations) {
      const response = await back('/users', headers)
      expect(response.status).toBe(302)
      expect(response.headers.get('location')).toBe(`${PANEL}/users`)
      expect(response.headers.get(ADMIN_ACCESS.MARK_HEADER)).toBe(ADMIN_ACCESS.PASSED_VALUE)
      const elsewhere = await adminApp.fetch(
        new Request(`${API}${ADMIN_API_PATHS.HEALTH}`, {
          headers: { [TOKEN_HEADER]: access.valid, ...headers },
        }),
        HOSTED,
      )
      expect(elsewhere.status).toBe(403)
      const body = (await elsewhere.json()) as { error: { code: string } }
      expect(body.error.code).toBe(ADMIN_ERROR_CODES.ADMIN_ORIGIN_REFUSED)
      expect(elsewhere.headers.get(ADMIN_ACCESS.MARK_HEADER)).toBe(ADMIN_ACCESS.PASSED_VALUE)
    }
  })

  test('only GET reaches the return route', async () => {
    const response = await adminApp.fetch(
      new Request(`${API}${RETURN}?${PARAM}=/users`, {
        method: 'POST',
        headers: {
          [TOKEN_HEADER]: access.valid,
          origin: PANEL,
          [ADMIN_ACCESS.REQUESTED_WITH_HEADER]: ADMIN_ACCESS.REQUESTED_WITH_VALUE,
        },
      }),
      HOSTED,
    )
    expect(response.status).toBe(404)
    expect(response.headers.get('location')).toBeNull()
  })

  test('the redirect carries the security headers', async () => {
    const response = await back('/users')
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(response.headers.get('referrer-policy')).toBe('no-referrer')
    expect(response.headers.get('strict-transport-security')).toContain('max-age=')
  })

  test('with no panel address there is nowhere to go back to', async () => {
    const response = await adminApp.fetch(
      new Request(`${API}${RETURN}?${PARAM}=/users`, { headers: { [TOKEN_HEADER]: access.valid } }),
      { ...HOSTED, ADMIN_APP_URL: undefined },
    )
    expect(response.status).toBe(503)
    expect(response.headers.get('location')).toBeNull()
    const body = (await response.json()) as { error: { code: string } }
    expect(body.error.code).toBe(ADMIN_ERROR_CODES.ADMIN_UNAVAILABLE)
  })
})
