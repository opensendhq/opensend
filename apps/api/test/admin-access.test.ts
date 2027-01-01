import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from 'bun:test'
import {
  ADMIN_COOKIE_PREFIX,
  ADMIN_CORS_ALLOW_HEADERS,
  ADMIN_CORS_ALLOW_METHODS,
  ADMIN_CORS_EXPOSE_HEADERS,
  ADMIN_SECURITY_HEADERS,
  ADMIN_WORKER_NAME,
} from '#api/constants/admin'
import {
  ADMIN_ACCESS_APPLICATION,
  ADMIN_ACCESS_KEYS,
  ADMIN_ACCESS_VERIFY_OPTIONS,
  ADMIN_LOCAL_HOSTNAMES,
  ADMIN_LOCAL_PROTOCOL,
} from '#api/constants/admin-access'
import { ADMIN_API_PATHS } from '#api/constants/admin-api-paths'
import { ADMIN_APP_PATHS } from '#api/constants/admin-app-paths'
import { ADMIN_ACCESS, ADMIN_ERROR_CODES } from '#api/constants/admin-contract'
import { DASHBOARD_WORKER_HEADER, DASHBOARD_WORKER_NAME } from '#api/constants/dashboard'
import { adminAccessRefusal } from '#api/lib/admin/access'
import { forgetAdminAccessKeys } from '#api/lib/admin/access-keys'
import { adminAppOrigin } from '#api/lib/admin/config'
import { handleAdminRequest } from '#api/workers/admin'
import type { AdminEnv } from '#api/types/interfaces/admin'
import { SignJWT } from 'jose'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  ADMIN_WORLD,
  ADMIN_WORLD_HOSTED as HOSTED,
  ADMIN_WORLD_KEY_ID as TEAM_KID,
} from '#api/constants/admin-world'
import { accessTeam, adminWorld } from '#api/testing/admin-world'

const { API, PANEL } = ADMIN_WORLD

const access = await accessTeam()
const VALID = access.valid
const TOKEN_HEADER = ADMIN_ACCESS_APPLICATION.TOKEN_HEADER
const MARK = ADMIN_ACCESS.MARK_HEADER
const REQUIRED = ADMIN_ERROR_CODES.ADMIN_ACCESS_REQUIRED
const UNAVAILABLE = ADMIN_ERROR_CODES.ADMIN_ACCESS_UNAVAILABLE
const SESSION = ADMIN_API_PATHS.SESSION
const HEALTH = ADMIN_API_PATHS.HEALTH
const METHODS = ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE']
const LINE_BREAK_PATHS = [
  '/%0A',
  '/%0a',
  '/x%0Ay',
  '/%0D',
  '/%0D%0A',
  '/%E2%80%A8',
  '/%E2%80%A9',
  '/health%0A',
  '/session%0A',
  '/auth/%0A',
  '/auth/sign-out%0A',
  '/sign-in/%0A',
  '/access/return%0A',
]

const realFetch = globalThis.fetch
let served = mock(async (): Promise<Response> => Response.json(access.published))
let world = adminWorld()
let env: AdminEnv = world.env

interface CallOptions {
  method?: string
  token?: string | null
  origin?: string | null
  headers?: Record<string, string>
  body?: string
}

const call = async (path: string, options: CallOptions = {}, base: string = API) => {
  const method = options.method ?? 'GET'
  const headers: Record<string, string> = {
    ...(options.origin === null ? {} : { origin: options.origin ?? PANEL }),
    ...(options.token ? { [TOKEN_HEADER]: options.token } : {}),
    [ADMIN_ACCESS.REQUESTED_WITH_HEADER]: ADMIN_ACCESS.REQUESTED_WITH_VALUE,
    'content-type': 'application/json',
    ...options.headers,
  }
  const body = method === 'GET' || method === 'HEAD' ? undefined : (options.body ?? '{}')
  return world.app.fetch(new Request(`${base}${path}`, { method, headers, body }), env)
}

const codeOf = async (response: Response): Promise<string | null> => {
  const text = await response.text()
  try {
    return (JSON.parse(text) as { error?: { code?: string } }).error?.code ?? null
  } catch {
    return null
  }
}

const expectAccessRefusal = async (response: Response, method: string, code: string) => {
  expect(response.status).toBe(code === REQUIRED ? 403 : 503)
  expect(response.headers.get(MARK)).toBe(ADMIN_ACCESS.REFUSED_VALUE)
  expect(response.headers.getSetCookie()).toEqual([])
  for (const [name, value] of Object.entries(ADMIN_SECURITY_HEADERS)) {
    expect(response.headers.get(name)).toBe(value)
  }
  if (method !== 'HEAD') expect(await codeOf(response)).toBe(code)
}

const concrete = (path: string): string =>
  path.replaceAll(/:[A-Za-z]+/g, 'w1').replaceAll('*', 'anything')

const concretePaths = (): string[] => [
  ...new Set(world.app.routes.map((route) => concrete(route.path))),
]

const configure = (overrides: AdminEnv): void => {
  env = { ...world.env, ...overrides }
}

const badTokens = async (): Promise<[string, string][]> => {
  const nowSeconds = Math.floor(Date.now() / 1000)
  const [published] = access.published.keys
  const claims = {
    type: ADMIN_ACCESS_APPLICATION.TOKEN_TYPE,
    iss: ADMIN_ACCESS_APPLICATION.TEAM_URL,
    aud: ADMIN_ACCESS_APPLICATION.AUDIENCE,
    exp: nowSeconds + 300,
  }
  const hmac = await new SignJWT({ type: ADMIN_ACCESS_APPLICATION.TOKEN_TYPE })
    .setProtectedHeader({ alg: 'HS256', kid: TEAM_KID })
    .setIssuer(ADMIN_ACCESS_APPLICATION.TEAM_URL)
    .setAudience(ADMIN_ACCESS_APPLICATION.AUDIENCE)
    .setExpirationTime('5m')
    .sign(new TextEncoder().encode(JSON.stringify(published)))
  const none = [
    Buffer.from(JSON.stringify({ alg: 'none', kid: TEAM_KID })).toString('base64url'),
    Buffer.from(JSON.stringify(claims)).toString('base64url'),
    '',
  ].join('.')
  const withoutExpiry = await new SignJWT({ type: ADMIN_ACCESS_APPLICATION.TOKEN_TYPE })
    .setProtectedHeader({ alg: ADMIN_ACCESS_KEYS.ALGORITHM, kid: TEAM_KID })
    .setIssuer(ADMIN_ACCESS_APPLICATION.TEAM_URL)
    .setAudience(ADMIN_ACCESS_APPLICATION.AUDIENCE)
    .sign(access.team.privateKey)
  return [
    ['a tampered signature', `${VALID.slice(0, -4)}AAAA`],
    ['forged with another key', await access.tokenFor({ key: access.foreign.privateKey })],
    ['expired', await access.tokenFor({ expiresIn: '-10m' })],
    ['no expiry', withoutExpiry],
    ['another issuer', await access.tokenFor({ issuer: 'https://another-team.cloudflareaccess.com' })],
    ['another audience', await access.tokenFor({ audience: 'a'.repeat(64) })],
    ['another application of the same team', await access.tokenFor({ audience: 'cf162dcd2106cd4d4f39274e9357a2b70fe36c310291283e41f6eff3614b4f20' })],
    ['the meta type', await access.tokenFor({ claims: { type: 'meta' } })],
    ['no type', await access.tokenFor({ claims: { type: undefined } })],
    ['HS256 with the public key as its secret', hmac],
    ['alg none', none],
    ['a key id the team never published', await access.tokenFor({ key: access.foreign.privateKey, kid: 'someone-elses-key' })],
    ['not a token', 'not-a-token'],
  ]
}

const BAD_TOKENS = await badTokens()

beforeEach(() => {
  forgetAdminAccessKeys()
  served = mock(async (): Promise<Response> => Response.json(access.published))
  globalThis.fetch = served as unknown as typeof fetch
  spyOn(console, 'warn').mockImplementation(() => {})
  spyOn(console, 'error').mockImplementation(() => {})
  world = adminWorld()
  env = world.env
})

afterEach(() => {
  globalThis.fetch = realFetch
  forgetAdminAccessKeys()
  mock.restore()
})

describe('every path of the admin API is behind Cloudflare Access', () => {
  test('the walk covers every route the app mounts, and the registry names each of them', () => {
    const paths = concretePaths()
    const registered = Object.values(ADMIN_API_PATHS)
      .filter((path) => path !== ADMIN_API_PATHS.AUTH)
      .map(concrete)
    expect(registered).toContain('/users/w1')
    expect(registered).toContain('/workspaces/w1')
    for (const path of registered) expect(paths).toContain(path)
    expect(paths.toSorted()).toEqual([...registered, '/anything'].toSorted())
    for (const path of paths) expect(path.startsWith('/')).toBe(true)
    for (const path of registered.filter((entry) => entry.startsWith(`${ADMIN_API_PATHS.AUTH}/`))) {
      expect(world.app.routes.filter((route) => route.path === path).map((route) => route.method)).toEqual(['POST'])
    }
  })

  test('every route and method refuses a request without a token, before reading any key', async () => {
    for (const path of [...concretePaths(), '/', '/nothing-here', '/auth/get-session']) {
      for (const method of METHODS) {
        const response = await call(path, { method })
        await expectAccessRefusal(response, method, REQUIRED)
      }
    }
    expect(served).toHaveBeenCalledTimes(0)
  })

  test('a path holding an encoded line break refuses too', async () => {
    for (const path of LINE_BREAK_PATHS) {
      for (const method of METHODS) {
        await expectAccessRefusal(await call(path, { method }), method, REQUIRED)
      }
      const passed = await call(path, { token: VALID })
      expect(passed.status).toBe(404)
      expect(passed.headers.get(MARK)).toBe(ADMIN_ACCESS.PASSED_VALUE)
      expect(passed.headers.get('cache-control')).toBe(ADMIN_SECURITY_HEADERS['Cache-Control'] ?? '')
      expect(await codeOf(passed)).toBe(ADMIN_ERROR_CODES.ADMIN_NOT_FOUND)
    }
    expect(served).toHaveBeenCalledTimes(1)
  })

  test('a preflight to a line-break path reads no key and reaches nothing', async () => {
    const response = await call('/%0A', { method: 'OPTIONS', token: VALID })
    expect(response.status).toBe(204)
    expect(response.headers.get(MARK)).toBeNull()
    expect(served).toHaveBeenCalledTimes(0)
  })

  for (const [name, token] of BAD_TOKENS) {
    test(`a token that is ${name} is refused on every route and method`, async () => {
      for (const path of [...concretePaths(), '/%0A', '/nothing-here']) {
        for (const method of METHODS) {
          await expectAccessRefusal(await call(path, { method, token }), method, REQUIRED)
        }
      }
    })
  }

  test('a valid token passes on to the route, which answers for itself', async () => {
    const me = await call(SESSION, { token: VALID })
    expect(me.status).toBe(401)
    expect(me.headers.get(MARK)).toBe(ADMIN_ACCESS.PASSED_VALUE)
    expect(await codeOf(me)).toBe(ADMIN_ERROR_CODES.ADMIN_SIGNED_OUT)
    expect((await call(HEALTH, { token: VALID })).status).toBe(200)
    expect((await call(ADMIN_API_PATHS.SIGN_IN_OPTIONS, { token: VALID })).status).toBe(200)
    expect((await call(ADMIN_API_PATHS.SIGN_IN_DEV_CODE, { token: VALID })).status).toBe(404)
    expect((await call(ADMIN_API_PATHS.ACCESS_RETURN, { token: VALID })).status).toBe(302)
    expect((await call(ADMIN_API_PATHS.AUTH_SEND_CODE, { token: VALID, method: 'POST' })).status).toBe(400)
    expect((await call(ADMIN_API_PATHS.AUTH_SIGN_IN_CODE, { token: VALID, method: 'POST' })).status).toBe(400)
    expect((await call(ADMIN_API_PATHS.AUTH_SIGN_OUT, { token: VALID, method: 'POST' })).status).toBe(401)

    for (const path of concretePaths()) {
      for (const method of METHODS) {
        const response = await call(path, { method, token: VALID })
        expect(response.headers.get(MARK)).toBe(ADMIN_ACCESS.PASSED_VALUE)
        expect([REQUIRED, UNAVAILABLE]).not.toContain((await codeOf(response)) ?? '')
        expect(response.status).not.toBe(503)
        for (const [name, value] of Object.entries(ADMIN_SECURITY_HEADERS)) {
          expect(response.headers.get(name)).toBe(value)
        }
      }
    }
    expect(served).toHaveBeenCalledTimes(1)
  })

  test('every answer past the check is marked as passed, whatever the route then says', async () => {
    const foreignOrigin = await call(SESSION, { token: VALID, origin: 'https://evil.example' })
    expect(foreignOrigin.status).toBe(403)
    expect(foreignOrigin.headers.get(MARK)).toBe(ADMIN_ACCESS.PASSED_VALUE)
    expect(await codeOf(foreignOrigin)).toBe(ADMIN_ERROR_CODES.ADMIN_ORIGIN_REFUSED)
    for (const path of ['/nothing-here', '/', '/auth/get-session', ...LINE_BREAK_PATHS]) {
      const unknown = await call(path, { token: VALID })
      expect(unknown.status).toBe(404)
      expect(unknown.headers.get(MARK)).toBe(ADMIN_ACCESS.PASSED_VALUE)
      expect(await codeOf(unknown)).toBe(ADMIN_ERROR_CODES.ADMIN_NOT_FOUND)
    }
    const back = await call(ADMIN_API_PATHS.ACCESS_RETURN, { token: VALID })
    expect(back.status).toBe(302)
    expect(back.headers.get(MARK)).toBe(ADMIN_ACCESS.PASSED_VALUE)
  })

  test('a route that throws answers 500 in the same shape, marked as passed', async () => {
    const gone = (): never => {
      throw new Error('the database is gone')
    }
    world = adminWorld({
      auth: () => ({
        options: gone,
        sendCode: gone,
        signIn: gone,
        signOut: gone,
        adminOf: gone,
        devCodeFor: gone,
      }),
    })
    for (const [method, path] of [
      ['GET', SESSION],
      ['POST', ADMIN_API_PATHS.AUTH_SEND_CODE],
    ] as const) {
      const response = await call(path, { method, token: VALID })
      expect(response.status).toBe(500)
      expect(response.headers.get(MARK)).toBe(ADMIN_ACCESS.PASSED_VALUE)
      expect(response.headers.get('cache-control')).toBe('no-store')
      const text = await response.clone().text()
      expect(text).not.toContain('the database is gone')
      expect(await codeOf(response)).toBe(ADMIN_ERROR_CODES.ADMIN_FAILED)
    }
    await expectAccessRefusal(await call(SESSION), 'GET', REQUIRED)
  })

  test('a preflight carries no mark', async () => {
    for (const path of [SESSION, ADMIN_API_PATHS.AUTH_SEND_CODE, '/%0A']) {
      const preflight = await call(path, {
        method: 'OPTIONS',
        headers: { 'access-control-request-method': 'POST' },
      })
      expect(preflight.headers.get(MARK)).toBeNull()
    }
    expect(served).toHaveBeenCalledTimes(0)
  })

  test('an admin session cookie without the Access token is refused like any other request', async () => {
    const signedIn = adminWorld({ token: VALID })
    const ada = signedIn.browser()
    expect((await ada.signIn('ada@example.test')).status).toBe(200)
    const real = [...ada.jar].map(([name, value]) => `${name}=${value}`).join('; ')
    world = signedIn
    env = signedIn.env
    served.mockClear()
    forgetAdminAccessKeys()
    for (const cookie of [
      real,
      `__Secure-${ADMIN_COOKIE_PREFIX}.session_token=signed-in.value`,
      `${ADMIN_COOKIE_PREFIX}.session_token=signed-in.value; ${ADMIN_COOKIE_PREFIX}.session_data=cached`,
    ]) {
      for (const [method, path] of [
        ['GET', SESSION],
        ['POST', ADMIN_API_PATHS.AUTH_SIGN_OUT],
        ['POST', ADMIN_API_PATHS.AUTH_SEND_CODE],
      ] as const) {
        const response = await call(path, { method, headers: { cookie } })
        await expectAccessRefusal(response, method, REQUIRED)
      }
    }
    expect(served).toHaveBeenCalledTimes(0)
    expect(signedIn.rows('admin_auth_sessions')).toHaveLength(1)
  })

  test('the token is read from the Access header alone', async () => {
    const response = await call(SESSION, {
      headers: { cookie: `CF_Authorization=${VALID}`, authorization: `Bearer ${VALID}` },
    })
    await expectAccessRefusal(response, 'GET', REQUIRED)
    const query = await call(`${SESSION}?${TOKEN_HEADER}=${VALID}&jwt=${VALID}`)
    await expectAccessRefusal(query, 'GET', REQUIRED)
    expect(served).toHaveBeenCalledTimes(0)
  })

  test('keys that cannot be read answer 503, marked, never a pass', async () => {
    served.mockImplementation(async () => {
      throw new TypeError('fetch failed')
    })
    for (const path of [...concretePaths(), '/%0A']) {
      for (const method of METHODS) {
        await expectAccessRefusal(await call(path, { method, token: VALID }), method, UNAVAILABLE)
      }
    }
    const fresh = await call(SESSION, { token: VALID, origin: PANEL })
    expect(fresh.headers.get('access-control-allow-origin')).toBe(PANEL)
    expect(fresh.headers.get('access-control-expose-headers')).toContain(MARK)
  })
})

describe('a Worker that does not know its panel', () => {
  const UNSET: [string, string | undefined][] = [
    ['missing', undefined],
    ['empty', ''],
    ['not an address', 'adm.example.test'],
    ['a scheme a browser has no origin for', 'file:///panel'],
    ['a javascript address', 'javascript:void(0)'],
    ['the word null', 'null'],
  ]

  for (const [name, value] of UNSET) {
    test(`with a panel address that is ${name}, nothing is let through`, async () => {
      configure({ ADMIN_APP_URL: value })
      expect(adminAppOrigin(env)).toBeNull()
      for (const path of [...concretePaths(), '/%0A', '/nothing-here']) {
        for (const method of METHODS) {
          await expectAccessRefusal(await call(path, { method }), method, REQUIRED)
          const withToken = await call(path, { method, token: VALID })
          expect(withToken.status).toBe(503)
          expect(withToken.headers.get(MARK)).toBe(ADMIN_ACCESS.PASSED_VALUE)
          expect(withToken.headers.get('access-control-allow-origin')).toBeNull()
          expect(withToken.headers.get('location')).toBeNull()
          if (method !== 'HEAD') {
            expect(await codeOf(withToken)).toBe(ADMIN_ERROR_CODES.ADMIN_UNAVAILABLE)
          }
        }
      }
      for (const origin of ['null', '', 'https://evil.example']) {
        const local = await call(HEALTH, { origin })
        await expectAccessRefusal(local, 'GET', REQUIRED)
      }
      expect(await adminAccessRefusal(new Request(`${API}/%0A`), null)).toBe(REQUIRED)
    })
  }
})

describe('the panel and the browser', () => {
  test('a preflight from the panel needs no token and allows what the panel sends', async () => {
    for (const path of [SESSION, ADMIN_API_PATHS.AUTH_SEND_CODE, ADMIN_API_PATHS.AUTH_SIGN_IN_CODE]) {
      const response = await call(path, {
        method: 'OPTIONS',
        headers: {
          'access-control-request-method': 'POST',
          'access-control-request-headers': `content-type,${ADMIN_ACCESS.REQUESTED_WITH_HEADER.toLowerCase()}`,
        },
      })
      expect(response.status).toBe(204)
      expect(response.headers.get('access-control-allow-origin')).toBe(PANEL)
      expect(response.headers.get('access-control-allow-credentials')).toBe('true')
      const allowed = (response.headers.get('access-control-allow-headers') ?? '').toLowerCase()
      expect(allowed.split(',')).toEqual(['content-type', ADMIN_ACCESS.REQUESTED_WITH_HEADER.toLowerCase()])
      const methods = response.headers.get('access-control-allow-methods') ?? ''
      expect(methods.split(',')).toEqual(['GET', 'POST', 'OPTIONS'])
      expect(response.headers.get('access-control-max-age')).toBe('600')
      expect(response.headers.get(MARK)).toBeNull()
      expect(await response.text()).toBe('')
    }
    expect(served).toHaveBeenCalledTimes(0)
  })

  test('the panel can read an answer, a refusal and its mark, with credentials', async () => {
    const refusal = await call(SESSION)
    await expectAccessRefusal(refusal, 'GET', REQUIRED)
    const passed = await call(HEALTH, { token: VALID })
    for (const response of [refusal, passed]) {
      expect(response.headers.get('access-control-allow-origin')).toBe(PANEL)
      expect(response.headers.get('access-control-allow-credentials')).toBe('true')
      expect(response.headers.get('vary')?.toLowerCase()).toContain('origin')
      const exposed = (response.headers.get('access-control-expose-headers') ?? '').toLowerCase()
      expect(exposed.split(',')).toEqual([MARK.toLowerCase()])
    }
  })

  test('another origin is given nothing to read, refusal or not, preflight or not', async () => {
    const others = [
      'https://evil.example',
      'https://adm.example.test.evil.example',
      'http://adm.example.test',
      'https://adm.example.test:8443',
      API,
      'null',
    ]
    for (const origin of others) {
      await expectAccessRefusal(await call(SESSION, { origin }), 'GET', REQUIRED)
      for (const response of [
        await call(SESSION, { origin }),
        await call(HEALTH, { origin, token: VALID }),
        await call(ADMIN_API_PATHS.AUTH_SEND_CODE, {
          origin,
          method: 'OPTIONS',
          headers: { 'access-control-request-method': 'POST' },
        }),
      ]) {
        expect(response.headers.get('access-control-allow-origin')).toBeNull()
      }
    }
    const noOrigin = await call(HEALTH, { origin: null, token: VALID })
    expect(noOrigin.status).toBe(403)
    expect(((await noOrigin.json()) as { error: { code: string } }).error.code).toBe(
      ADMIN_ERROR_CODES.ADMIN_ORIGIN_REFUSED,
    )
    expect(noOrigin.headers.get('access-control-allow-origin')).toBeNull()
  })

  test('the origin is never a wildcard', async () => {
    for (const origin of [PANEL, 'https://evil.example', null]) {
      const response = await call(HEALTH, { origin, token: VALID })
      expect(response.headers.get('access-control-allow-origin')).not.toBe('*')
    }
  })
})

describe('the local switch', () => {
  const LOCAL_ORIGINS = ['http://localhost:3333', 'http://127.0.0.1:3333', 'http://[::1]:3333']
  const CHECKED_ORIGINS = [
    'https://localhost:3333',
    'https://127.0.0.1:3333',
    'http://localhost.evil.example:3333',
    'http://notlocalhost:3333',
    'http://evil.localhost:3333',
    'http://x127.0.0.1.example:3333',
    'http://127.0.0.2:3333',
    'http://0.0.0.0:3333',
    'http://admin.example.test',
    PANEL,
  ]

  test('a panel on a loopback host over plain http skips the check', async () => {
    for (const origin of LOCAL_ORIGINS) {
      configure({ ADMIN_APP_URL: origin, ADMIN_API_URL: 'http://localhost:4444' })
      const response = await call(HEALTH, { origin }, 'http://localhost:4444')
      expect(response.status).toBe(200)
      expect(response.headers.get(MARK)).toBe(ADMIN_ACCESS.PASSED_VALUE)
      expect(response.headers.get('strict-transport-security')).toBeNull()
      const unmatched = await call('/%0A', { origin }, 'http://localhost:4444')
      expect(unmatched.status).toBe(404)
      expect(unmatched.headers.get(MARK)).toBe(ADMIN_ACCESS.PASSED_VALUE)
    }
    expect(served).toHaveBeenCalledTimes(0)
  })

  test('every other panel origin is checked, whatever the environment is called', async () => {
    const before = process.env.NODE_ENV
    for (const name of ['test', 'development', 'local', 'production']) {
      process.env.NODE_ENV = name
      for (const origin of CHECKED_ORIGINS) {
        configure({
          ADMIN_APP_URL: origin,
          ADMIN_API_URL: 'http://localhost:4444',
          ...({ NODE_ENV: name, ENVIRONMENT: name, AUTH_DEV_CODES: 'on' } as AdminEnv),
        })
        const response = await call(HEALTH, { origin }, 'http://localhost:4444')
        await expectAccessRefusal(response, 'GET', REQUIRED)
        await expectAccessRefusal(
          await call('/%0A', { origin }, 'http://localhost:4444'),
          'GET',
          REQUIRED,
        )
      }
    }
    process.env.NODE_ENV = before
  })

  test('a request that only claims to be local is checked', async () => {
    const claims: Record<string, string>[] = [
      { host: 'localhost:4444' },
      { origin: 'http://localhost:3333' },
      { 'x-forwarded-host': 'localhost' },
      { 'cf-connecting-ip': '127.0.0.1' },
    ]
    for (const headers of claims) {
      await expectAccessRefusal(await call(HEALTH, { headers }), 'GET', REQUIRED)
      await expectAccessRefusal(await call(HEALTH, { headers }, 'http://localhost:4444'), 'GET', REQUIRED)
    }
  })

  test('a missing or unreadable panel origin is checked', async () => {
    const request = new Request(`http://localhost:4444${SESSION}`)
    expect(await adminAccessRefusal(request, null)).toBe(REQUIRED)
    expect(await adminAccessRefusal(request, '')).toBe(REQUIRED)
    expect(await adminAccessRefusal(request, 'not an origin')).toBe(REQUIRED)
    expect(await adminAccessRefusal(request, PANEL)).toBe(REQUIRED)
    expect(await adminAccessRefusal(request, 'https://localhost:3333')).toBe(REQUIRED)
    expect(await adminAccessRefusal(request, 'http://localhost:3333')).toBeNull()
  })

  test('a loopback panel address opens nothing on a request that is not itself on a loopback host', async () => {
    const loopbacks = [
      'http://localhost:3333',
      'http://127.0.0.1:3333',
      'http://127.1:3333',
      'http://LOCALHOST',
      'http://0x7f.0.0.1',
      'http://user@localhost',
      'http://[::1]:3333',
      'http://[0:0:0:0:0:0:0:1]:3333',
    ]
    const hosted = [API, 'https://localhost:4444', 'http://api-adm.example.test', 'http://localhost.evil.example:4444', 'http://10.0.0.5:4444']
    for (const panel of loopbacks) {
      configure({ ADMIN_APP_URL: panel, ADMIN_API_URL: API })
      for (const base of hosted) {
        for (const path of [HEALTH, SESSION, ADMIN_API_PATHS.AUTH_SEND_CODE, '/%0A']) {
          for (const method of ['GET', 'POST']) {
            await expectAccessRefusal(await call(path, { method, origin: panel }, base), method, REQUIRED)
          }
        }
        expect(await adminAccessRefusal(new Request(`${base}${SESSION}`), panel)).toBe(REQUIRED)
      }
      for (const local of ['http://localhost:4444', 'http://127.0.0.1:4444', 'http://[::1]:4444']) {
        expect(await adminAccessRefusal(new Request(`${local}${SESSION}`), panel)).toBeNull()
      }
      const passed = await call(HEALTH, { token: VALID, origin: new URL(panel).origin })
      expect(passed.status).toBe(200)
      expect(passed.headers.get(MARK)).toBe(ADMIN_ACCESS.PASSED_VALUE)
    }
    expect(served).toHaveBeenCalledTimes(1)
  })
})

describe('which Worker answered', () => {
  const context = { waitUntil: () => {}, passThroughOnException: () => {} } as never

  test('every answer names the admin Worker, a refusal included', async () => {
    expect(ADMIN_WORKER_NAME).not.toBe(DASHBOARD_WORKER_NAME)
    expect(ADMIN_WORKER_NAME).toBe(`${DASHBOARD_WORKER_NAME}-admin`)
    const refusal = await handleAdminRequest(new Request(`${API}${HEALTH}`), HOSTED, context)
    await expectAccessRefusal(refusal, 'GET', REQUIRED)
    const passed = await handleAdminRequest(
      new Request(`${API}${HEALTH}`, {
        headers: {
          [TOKEN_HEADER]: VALID,
          origin: PANEL,
          [ADMIN_ACCESS.REQUESTED_WITH_HEADER]: ADMIN_ACCESS.REQUESTED_WITH_VALUE,
        },
      }),
      HOSTED,
      context,
    )
    const lineBreak = await handleAdminRequest(new Request(`${API}/%0A`), HOSTED, context)
    const preflight = await handleAdminRequest(
      new Request(`${API}${HEALTH}`, { method: 'OPTIONS', headers: { origin: PANEL } }),
      HOSTED,
      context,
    )
    expect(passed.status).toBe(200)
    for (const response of [refusal, passed, lineBreak, preflight]) {
      expect(response.headers.get(DASHBOARD_WORKER_HEADER)).toBe(ADMIN_WORKER_NAME)
    }
  })

  test('the deployed Worker has sign-in off without a database or a secret, and says so', async () => {
    const options = await handleAdminRequest(
      new Request(`${API}${ADMIN_API_PATHS.SIGN_IN_OPTIONS}`, {
        headers: {
          [TOKEN_HEADER]: VALID,
          origin: PANEL,
          [ADMIN_ACCESS.REQUESTED_WITH_HEADER]: ADMIN_ACCESS.REQUESTED_WITH_VALUE,
        },
      }),
      HOSTED,
      context,
    )
    expect(await options.json()).toEqual({ signIn: false, devCodes: false })
  })
})

describe('the Worker as configured', () => {
  const read = (file: string): string => readFileSync(join(import.meta.dir, '..', file), 'utf8')
  const parsed = (file: string): any =>
    JSON.parse(read(file).replaceAll(/,(\s*[}\]])/g, '$1'))
  const admin = parsed('wrangler.admin.jsonc')
  const api = parsed('wrangler.dashboard.jsonc')
  const scripts = JSON.parse(read('package.json')).scripts as Record<string, string>
  const upload = ['wrangler', 'deploy'].join(' ')

  test('it is its own Worker on the same runtime settings and the same database and file store, with nothing else bound', () => {
    expect(admin.name).toBe(ADMIN_WORKER_NAME)
    expect(admin.name).not.toBe(api.name)
    expect(admin.main).toBe('src/workers/admin.ts')
    expect(admin.compatibility_date).toBe(api.compatibility_date)
    expect(admin.compatibility_flags).toEqual(api.compatibility_flags)
    expect(admin.workers_dev).toBe(false)
    expect(admin.preview_urls).toBe(false)
    expect(admin.cache).toEqual({ enabled: false })
    expect(admin.observability).toEqual(api.observability)
    expect(admin.d1_databases).toEqual([
      {
        binding: 'DB',
        database_name: api.d1_databases[0].database_name,
        database_id: api.d1_databases[0].database_id,
      },
    ])
    expect(admin.r2_buckets).toEqual(api.r2_buckets)
    for (const absent of ['triggers', 'routes', 'vars', 'services', 'kv_namespaces']) {
      expect(admin[absent]).toBeUndefined()
    }
    expect(Object.keys(admin.env)).toEqual(['local'])
  })

  test("a local run shares the API's database, which is production's, remotely, and migrates nothing", () => {
    expect(admin.env.local.name).toBe(`${ADMIN_WORKER_NAME}-local`)
    const [shared] = api.env.local.d1_databases
    const [deployed] = admin.d1_databases
    expect(admin.env.local.d1_databases).toEqual([
      {
        binding: 'DB',
        database_name: shared.database_name,
        database_id: shared.database_id,
        remote: true,
      },
    ])
    expect(admin.env.local.r2_buckets).toEqual(api.env.local.r2_buckets)
    expect([shared.database_id, shared.remote]).toEqual([deployed.database_id, true])
    expect(JSON.stringify(admin)).not.toContain('migrations_dir')
    expect(Object.keys(admin.env.local).toSorted()).toEqual(['d1_databases', 'name', 'r2_buckets'])
  })

  test('its scripts: a local run, a secrets sync of its own and a build that only Workers Builds runs', () => {
    expect(scripts['dev:admin']).toBe(
      '../../scripts/envless.sh server local ../../scripts/dev-admin-api.sh',
    )
    expect(scripts['secrets:push:admin']).toContain('bun scripts/push-secrets.ts --push --admin')
    expect(scripts['secrets:push:admin']).toContain('../../scripts/envless.sh server prod ')
    expect(scripts['secrets:push']).not.toContain('--admin')
    const build = scripts['deploy:admin'] ?? ''
    const steps = build.split(' && ')
    expect(steps[0]).toBe('bun ../../scripts/workers-ci/index.ts')
    expect(steps[1]).toBe('bun ../../scripts/worker-separation/index.ts')
    expect(steps[2]).toContain('bun scripts/push-secrets.ts --push --admin')
    expect(steps[3]).toBe(
      `../../scripts/on-node.sh node_modules/.bin/${upload} -c wrangler.admin.jsonc'`,
    )
    expect(steps[4]).toBe('bun ../../scripts/admin-smoke/index.ts')
    expect(steps).toHaveLength(5)
    expect(scripts.deploy?.split(' && ').slice(0, 2)).toEqual([
      'bun ../../scripts/workers-ci/index.ts',
      'bun ../../scripts/worker-separation/index.ts',
    ])
    expect(build).not.toContain('migrat')
    expect(build).not.toContain('wrangler.dashboard.jsonc')
    expect(scripts.deploy).not.toContain('wrangler.admin.jsonc')
    expect(scripts.deploy).not.toContain('--admin')
  })
})

describe('the rules as written down', () => {
  test('the application and the token', () => {
    expect(ADMIN_ACCESS_APPLICATION).toEqual({
      TEAM_URL: 'https://blog-5id-pages.cloudflareaccess.com',
      AUDIENCE: 'f97fdda65b681f365670ddac0397f1c6443716723140101192014a38e093c5d7',
      TOKEN_HEADER: 'Cf-Access-Jwt-Assertion',
      TOKEN_TYPE: 'app',
      ALGORITHMS: ['RS256'],
      REQUIRED_CLAIMS: ['exp'],
      CLOCK_TOLERANCE_SECONDS: 60,
    })
    expect(ADMIN_ACCESS_VERIFY_OPTIONS).toEqual({
      issuer: 'https://blog-5id-pages.cloudflareaccess.com',
      audience: 'f97fdda65b681f365670ddac0397f1c6443716723140101192014a38e093c5d7',
      algorithms: ['RS256'],
      requiredClaims: ['exp'],
      clockTolerance: 60,
    })
  })

  test('the keys', () => {
    expect(ADMIN_ACCESS_KEYS).toEqual({
      URL: 'https://blog-5id-pages.cloudflareaccess.com/cdn-cgi/access/certs',
      TTL: 3_600_000,
      REFETCH_COOLDOWN: 30_000,
      MAX_STALE: 86_400_000,
      TIMEOUT: 5_000,
      REDIRECT: 'manual',
      KEY_TYPE: 'RSA',
      KEY_USE: 'sig',
      KEY_OPERATION: 'verify',
      KEY_KIND: 'public',
      ALGORITHM: 'RS256',
      MIN_KEY_BITS: 2048,
    })
  })

  test('what the panel shares with the Worker, and what it may send and read', () => {
    expect(ADMIN_ACCESS).toEqual({
      MARK_HEADER: 'X-Admin-Access',
      PASSED_VALUE: 'passed',
      REFUSED_VALUE: 'refused',
      REQUESTED_WITH_HEADER: 'X-Requested-With',
      REQUESTED_WITH_VALUE: 'XMLHttpRequest',
      RETURN_PARAM: 'to',
      SIGN_IN_STATUS: 401,
    })
    expect(ADMIN_LOCAL_PROTOCOL).toBe('http:')
    expect(ADMIN_LOCAL_HOSTNAMES).toEqual(['localhost', '127.0.0.1', '[::1]'])
    expect(ADMIN_CORS_ALLOW_HEADERS).toEqual(['Content-Type', 'X-Requested-With'])
    expect(ADMIN_CORS_ALLOW_METHODS).toEqual(['GET', 'POST', 'OPTIONS'])
    expect(ADMIN_CORS_EXPOSE_HEADERS).toEqual(['X-Admin-Access'])
    expect(ADMIN_APP_PATHS).toEqual({
      HOME: '/',
      SIGN_IN: '/auth',
      USERS: '/users',
      USER: '/users/:id',
      WORKSPACES: '/workspaces',
      WORKSPACE: '/workspaces/:id',
      DOMAINS: '/domains',
      DOMAIN: '/domains/:id',
      MAILBOX: '/domains/:id/mailboxes/:address',
      SENDS: '/sends',
      SEND: '/sends/:id',
      SYSTEM_MAILS: '/platform-mail',
      SYSTEM_MAIL: '/platform-mail/:id',
      SYSTEM_MAIL_LETTER: '/platform-mail/letters/:id',
      VISITS: '/visits',
      VISIT: '/visits/:id',
      ACTIVITY: '/activity/:id',
    })
  })

  test('the files the panel imports pull in nothing but types', () => {
    const shared = [
      'src/constants/admin-contract.ts',
      'src/constants/admin-api-paths.ts',
      'src/constants/admin-app-paths.ts',
    ]
    for (const file of shared) {
      const source = readFileSync(join(import.meta.dir, '..', file), 'utf8')
      const imports = source.split('\n').filter((line) => /^\s*import\b/.test(line))
      expect(imports.length).toBeGreaterThan(0)
      for (const line of imports) expect(line.startsWith('import type ')).toBe(true)
    }
  })
})
