import { describe, expect, test } from 'bun:test'
import adminWorker from '@/worker'
import {
  ADMIN_ROBOTS,
  ADMIN_WORKER_HEADERS,
  ADMIN_WORKER_IMMUTABLE,
  ADMIN_WORKER_ROBOTS_TXT,
} from '@/constants/admin-worker'
import { ADMIN_WORKER_PATHS } from '@/constants/admin-worker-paths'
import {
  ADMIN_TEST_ACCESS_HEADER,
  ADMIN_TEST_API,
  ADMIN_TEST_ENV,
  ADMIN_TEST_KEYED_TOKEN,
  ADMIN_TEST_LOCAL_PANEL,
  ADMIN_TEST_METHODS_REFUSED,
  ADMIN_TEST_ODD_ID,
  ADMIN_TEST_PANEL,
  ADMIN_TEST_SCRIPT,
  ADMIN_TEST_SHELL,
  ADMIN_TEST_TOKENLESS_ASKS,
  ADMIN_TEST_USER_ID,
} from '@/constants/admin-tests'
import { ADMIN_TEST_PATHS } from '@/constants/admin-test-paths'
import { ADMIN_METHODS } from '@repo/api/constants/admin'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { valuesOf } from '@repo/api/constants/sets'

process.env[ADMIN_TEST_ENV] = ADMIN_TEST_API

const { adminBrandPictures, adminContentPolicy } = await import('@/constants/admin')

const fetched: string[] = []

const assets = {
  fetch: async (request: Request): Promise<Response> => {
    const { pathname } = new URL(request.url)
    fetched.push(pathname)
    if (pathname === ADMIN_APP_PATHS.HOME) {
      return new Response(ADMIN_TEST_SHELL, { headers: { 'content-type': 'text/html' } })
    }
    if (pathname === ADMIN_TEST_PATHS.SCRIPT) {
      return new Response(ADMIN_TEST_SCRIPT, { headers: { 'content-type': 'text/javascript' } })
    }
    return new Response(null, { status: 404 })
  },
}

const ask = (path: string, method: string = ADMIN_METHODS.GET): Promise<Response> =>
  adminWorker.fetch(new Request(`${ADMIN_TEST_LOCAL_PANEL}${path}`, { method }), { ASSETS: assets })

const askHosted = (path: string, headers: Record<string, string> = {}): Promise<Response> =>
  adminWorker.fetch(new Request(`${ADMIN_TEST_PANEL}${path}`, { headers }), { ASSETS: assets })

const expectGuarded = (response: Response): void => {
  for (const [name, value] of Object.entries(ADMIN_WORKER_HEADERS)) {
    expect(response.headers.get(name)).toBe(value)
  }
}

describe('Cloudflare Access in front of the panel Worker', () => {
  test('on its own address it serves nothing, not even the shell or a script, without a token Access signed', async () => {
    fetched.length = 0
    for (const headers of ADMIN_TEST_TOKENLESS_ASKS) {
      for (const path of [ADMIN_APP_PATHS.HOME, ADMIN_TEST_PATHS.SCRIPT, ADMIN_WORKER_PATHS.ROBOTS]) {
        const answer = await askHosted(path, headers)
        expect(answer.status).toBe(403)
        expect(await answer.text()).toBe('')
        expectGuarded(answer)
      }
    }
    expect(fetched).toEqual([])
  })

  test('when the keys of the team cannot be read, it says it is unavailable and still serves nothing', async () => {
    const realFetch = globalThis.fetch
    globalThis.fetch = (async () => {
      throw new Error('the team keys are out of reach')
    }) as unknown as typeof fetch
    try {
      fetched.length = 0
      const answer = await askHosted(ADMIN_APP_PATHS.HOME, { [ADMIN_TEST_ACCESS_HEADER]: ADMIN_TEST_KEYED_TOKEN })
      expect(answer.status).toBe(503)
      expectGuarded(answer)
      expect(fetched).toEqual([])
    } finally {
      globalThis.fetch = realFetch
    }
  })

  test('only a request to a loopback address skips the check, which is local development', async () => {
    expect((await ask(ADMIN_APP_PATHS.HOME)).status).toBe(200)
    expect((await askHosted(ADMIN_APP_PATHS.HOME)).status).toBe(403)
  })
})

describe('every answer of the panel Worker', () => {
  test('says no indexing and carries the security headers, whatever was asked', async () => {
    const answers = [
      await ask(ADMIN_APP_PATHS.HOME),
      await ask(ADMIN_APP_PATHS.SIGN_IN),
      await ask(ADMIN_TEST_PATHS.MISSING),
      await ask(ADMIN_TEST_PATHS.SCRIPT),
      await ask(ADMIN_TEST_PATHS.MISSING_SCRIPT),
      await ask(ADMIN_WORKER_PATHS.ROBOTS),
      await ask(ADMIN_APP_PATHS.HOME, 'POST'),
    ]
    for (const answer of answers) expectGuarded(answer)
    expect(ADMIN_WORKER_HEADERS).toEqual({
      'X-Robots-Tag': 'noindex, nofollow',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Content-Security-Policy': "frame-ancestors 'none'; base-uri 'none'; object-src 'none'",
      'X-Frame-Options': 'DENY',
    })
    expect(ADMIN_ROBOTS).toBe('noindex, nofollow')
  })

  test('robots.txt disallows everything', async () => {
    const robots = await ask(ADMIN_WORKER_PATHS.ROBOTS)
    expect(robots.status).toBe(200)
    expect(await robots.text()).toBe('User-agent: *\nDisallow: /\n')
    expect(ADMIN_WORKER_ROBOTS_TXT).toBe('User-agent: *\nDisallow: /\n')
  })
})

describe('what the panel Worker answers', () => {
  test('its pages are the shell, with or without a trailing slash', async () => {
    for (const path of [
      ADMIN_APP_PATHS.HOME,
      ADMIN_APP_PATHS.SIGN_IN,
      ADMIN_TEST_PATHS.SIGN_IN_SLASH,
      ADMIN_APP_PATHS.USERS,
      ADMIN_TEST_PATHS.USERS_SLASH,
      ADMIN_TEST_PATHS.USER_EMPTY,
      ADMIN_APP_PATHS.WORKSPACES,
      ADMIN_APP_PATHS.VISITS,
    ]) {
      const answer = await ask(path)
      expect([path, answer.status]).toEqual([path, 200])
      expect(await answer.text()).toBe(ADMIN_TEST_SHELL)
    }
  })

  test('the page of one user or one workspace is the shell, whatever its id', async () => {
    for (const path of [
      ADMIN_TEST_PATHS.USER,
      ADMIN_TEST_PATHS.USER_SLASH,
      ADMIN_TEST_PATHS.WORKSPACE,
      ADMIN_TEST_PATHS.VISIT,
      ADMIN_TEST_PATHS.DOMAIN,
      ADMIN_TEST_PATHS.MAILBOX,
      fillPath(ADMIN_APP_PATHS.USER, { id: ADMIN_TEST_ODD_ID }),
      fillPath(ADMIN_APP_PATHS.WORKSPACE, { id: ADMIN_TEST_ODD_ID }),
    ]) {
      const answer = await ask(path)
      expect([path, answer.status]).toEqual([path, 200])
      expect(await answer.text()).toBe(ADMIN_TEST_SHELL)
    }
  })

  test('every page the app has is a page the Worker answers', async () => {
    for (const pattern of valuesOf(ADMIN_APP_PATHS)) {
      const answer = await ask(pattern.replace(':id', ADMIN_TEST_USER_ID))
      expect([pattern, answer.status]).toEqual([pattern, 200])
    }
  })

  test('any other address is the shell with a 404, so the app shows its not-found page', async () => {
    for (const path of [
      ADMIN_TEST_PATHS.MISSING,
      ADMIN_TEST_PATHS.MISSING_DEEP,
      ADMIN_TEST_PATHS.DEEP,
      ADMIN_TEST_PATHS.WORKSPACE_DEEP,
      ADMIN_TEST_PATHS.VISITS_DEEP,
      ADMIN_TEST_PATHS.MAILBOXES_BARE,
      ADMIN_TEST_PATHS.MAILBOX_DEEP,
      ADMIN_TEST_PATHS.NEAR_USERS,
    ]) {
      const answer = await ask(path)
      expect([path, answer.status]).toEqual([path, 404])
      expect(await answer.text()).toBe(ADMIN_TEST_SHELL)
    }
  })

  test('a built file is served as it is, kept for a year, and a missing one is a plain 404', async () => {
    const script = await ask(ADMIN_TEST_PATHS.SCRIPT)
    expect(script.status).toBe(200)
    expect(await script.text()).toBe(ADMIN_TEST_SCRIPT)
    expect(script.headers.get('cache-control')).toBe(ADMIN_WORKER_IMMUTABLE)
    const missing = await ask(ADMIN_TEST_PATHS.MISSING_SCRIPT)
    expect(missing.status).toBe(404)
    expect(await missing.text()).toBe('')
    expect((await ask(ADMIN_APP_PATHS.HOME)).headers.get('cache-control')).toBeNull()
  })

  test('only reads are answered: every other method is a 404 that touches no file', async () => {
    fetched.length = 0
    for (const method of ADMIN_TEST_METHODS_REFUSED) {
      const answer = await ask(ADMIN_APP_PATHS.HOME, method)
      expect(answer.status).toBe(404)
    }
    expect(fetched).toEqual([])
  })
})

describe('the policy the built page carries', () => {
  test('calls go to the page itself and the admin API address it was built with, nowhere else', () => {
    const policy = adminContentPolicy(`${ADMIN_TEST_API}${ADMIN_APP_PATHS.HOME}`, '')
    expect(policy).toContain("default-src 'self'")
    expect(policy).toContain(`connect-src 'self' ${ADMIN_TEST_API}`)
    expect(policy.match(/connect-src/g)).toHaveLength(1)
    expect(policy).toContain("object-src 'none'")
    expect(policy).toContain("base-uri 'none'")
    expect(policy).toContain("img-src 'self' data: blob:;")
  })

  test('the only pictures of another address are our own logo and its neighbours on the app', () => {
    const brand = adminBrandPictures('https://app.example.test')
    expect(brand).toBe('https://app.example.test/brand/')
    expect(adminBrandPictures('')).toBe('')
    const policy = adminContentPolicy(ADMIN_TEST_API, brand)
    expect(policy).toContain("img-src 'self' data: blob: https://app.example.test/brand/;")
    expect(policy.match(/img-src/g)).toHaveLength(1)
  })
})
