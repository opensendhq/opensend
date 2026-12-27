import { describe, expect, test } from 'bun:test'
import { join } from 'node:path'
import {
  DASHBOARD_SIGNED_IN_COOKIE,
  DASHBOARD_SIGNED_IN_VALUE,
} from '#api/constants/dashboard-auth'
import { PRODUCT_SITE_URL } from '#api/constants/product-config'

const ROOT_FILE = join(import.meta.dir, '../../../packages/app/constants/dashboard-root.ts')
const SURFACE_FILE = join(import.meta.dir, '../../../packages/app/lib/web-surface.ts')
const APP_FOLDER = join(import.meta.dir, '../../dashboard')
const APP_ROUTES_FILE = join(APP_FOLDER, 'app/routes.ts')

const APP = 'https://app.example.com'
const SITE = 'https://example.com'
const SIGNED_IN = `${DASHBOARD_SIGNED_IN_COOKIE}=${DASHBOARD_SIGNED_IN_VALUE}`

const scriptFor = (env: Record<string, string>, name = 'DASHBOARD_BOOT_REDIRECT'): string => {
  const run = Bun.spawnSync(
    ['bun', '-e', `import { ${name} } from ${JSON.stringify(ROOT_FILE)}; console.log(${name})`],
    {
      env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '', ...env },
      cwd: join(import.meta.dir, '../../../packages/app'),
    },
  )
  const script = run.stdout.toString().trim()
  if (run.exitCode !== 0 || script === '') throw new Error(run.stderr.toString())
  return script
}

const printed = (code: string, env: Record<string, string>, cwd: string): string => {
  const run = Bun.spawnSync(['bun', '-e', code], {
    env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '', ...env },
    cwd,
  })
  const out = run.stdout.toString().trim()
  if (run.exitCode !== 0 || out === '') throw new Error(run.stderr.toString())
  return out
}

const linksFor = (env: Record<string, string>, addresses: string[]): (string | null)[] =>
  JSON.parse(
    printed(
      `import { surfaceTargetOf } from ${JSON.stringify(SURFACE_FILE)}; console.log(JSON.stringify(${JSON.stringify(addresses)}.map((address) => { const url = new URL(address, 'https://here.example'); return surfaceTargetOf({ pathname: url.pathname, search: url.search, hash: url.hash }) })))`,
      env,
      join(import.meta.dir, '../../../packages/app'),
    ),
  )

const brandFor = (env: Record<string, string>): { first: string; other: string } =>
  JSON.parse(
    printed(
      `import { brandTargetOf } from ${JSON.stringify(SURFACE_FILE)}; console.log(JSON.stringify({ first: brandTargetOf(true), other: brandTargetOf(false) }))`,
      env,
      join(import.meta.dir, '../../../packages/app'),
    ),
  )

const leaves = (script: string, address: string, cookie = ''): string | null => {
  const url = new URL(address, 'https://here.example')
  let target: string | null = null
  const location = {
    pathname: url.pathname,
    search: url.search,
    hash: url.hash,
    replace: (to: string) => {
      target = to
    },
  }
  const document = { cookie, documentElement: { style: {} } }
  new Function('location', 'document', script)(location, document)
  return target
}

const openedAt = (script: string, address: string, cookie = ''): { address: string; left: string | null } => {
  const url = new URL(address, 'https://here.example')
  let left: string | null = null
  const location = {
    get href() {
      return url.href
    },
    get pathname() {
      return url.pathname
    },
    get search() {
      return url.search
    },
    get hash() {
      return url.hash
    },
    replace: (to: string) => {
      left = to
    },
  }
  const history = {
    state: { kept: true },
    replaceState: (state: unknown, _title: string, to: URL | string) => {
      expect(state).toEqual({ kept: true })
      url.href = new URL(to, url).href
    },
  }
  const document = { cookie, documentElement: { style: {} } }
  new Function('location', 'history', 'document', script)(location, history, document)
  return { address: `${url.pathname}${url.search}${url.hash}`, left }
}

describe('where a page goes before it is painted', () => {
  test('the site sends every app address to the app, an old dashboard address without its prefix', () => {
    const script = scriptFor({ VITE_PUBLIC_APP_URL: APP, VITE_PUBLIC_SITE_URL: SITE })
    expect(leaves(script, '/dashboard/emails?x=1#top')).toBe(`${APP}/emails?x=1#top`)
    expect(leaves(script, '/dashboard')).toBe(`${APP}/`)
    expect(leaves(script, '/auth')).toBe(`${APP}/auth`)
    expect(leaves(script, '/invitation?token=abc')).toBe(`${APP}/invitation?token=abc`)
    expect(leaves(script, '/setup')).toBe(`${APP}/setup`)
    expect(leaves(script, '/reset-password?token=abc')).toBe(`${APP}/reset-password?token=abc`)
    expect(leaves(script, '/authorize?client_id=x')).toBe(`${APP}/authorize?client_id=x`)
    expect(leaves(script, '/', SIGNED_IN)).toBe(`${APP}/`)
    expect(leaves(script, '/?noredirect=1', SIGNED_IN)).toBeNull()
    expect(leaves(script, '/')).toBeNull()
    expect(leaves(script, '/docs/sending')).toBeNull()
    expect(leaves(script, '/templates')).toBeNull()
    expect(leaves(script, '/dashboards')).toBeNull()
    expect(leaves(script, '/authors')).toBeNull()
  })

  test('the app keeps its pages at its root, sends every other address to the site and guards the rest', () => {
    const script = scriptFor({ VITE_PUBLIC_SURFACE: 'dashboard', VITE_PUBLIC_SITE_URL: SITE })
    expect(leaves(script, '/')).toBe('/auth?next=%2F')
    expect(leaves(script, '/', SIGNED_IN)).toBeNull()
    expect(leaves(script, '/?noredirect=1', SIGNED_IN)).toBeNull()
    expect(leaves(script, '/emails?x=1')).toBe('/auth?next=%2Femails%3Fx%3D1')
    expect(leaves(script, '/emails', SIGNED_IN)).toBeNull()
    expect(leaves(script, '/templates/tpl_1', SIGNED_IN)).toBeNull()
    expect(leaves(script, '/authorize?client_id=x')).toBe('/auth?next=%2Fauthorize%3Fclient_id%3Dx')
    expect(leaves(script, '/docs/sending?x=1#send')).toBe(`${SITE}/docs/sending?x=1#send`)
    expect(leaves(script, '/pricing')).toBe(`${SITE}/pricing`)
    expect(leaves(script, '/dashboard/emails?x=1')).toBe('/emails?x=1')
    expect(leaves(script, '/dashboard')).toBe('/')
    expect(leaves(script, '/auth')).toBeNull()
    expect(leaves(script, '/invitation?token=abc')).toBeNull()
    expect(leaves(script, '/auth', SIGNED_IN)).toBe('/')
    expect(leaves(script, '/auth?next=/domains', SIGNED_IN)).toBe('/domains')
    expect(leaves(script, '/auth?next=//evil.example/x', SIGNED_IN)).toBe('/')
    expect(leaves(script, '/auth?next=/auth', SIGNED_IN)).toBe('/')
  })

  test('the root of the app is its first screen at once, with no request in between', () => {
    const script = scriptFor({ VITE_PUBLIC_SURFACE: 'dashboard', VITE_PUBLIC_SITE_URL: SITE })
    expect(openedAt(script, '/', SIGNED_IN)).toEqual({ address: '/emails', left: null })
    expect(openedAt(script, '/?workspace=ws_1#top', SIGNED_IN)).toEqual({ address: '/emails?workspace=ws_1#top', left: null })
    expect(openedAt(script, '/')).toEqual({ address: '/', left: '/auth?next=%2F' })
    expect(openedAt(script, '/domains', SIGNED_IN)).toEqual({ address: '/domains', left: null })
    const site = scriptFor({ VITE_PUBLIC_APP_URL: APP, VITE_PUBLIC_SITE_URL: SITE })
    expect(openedAt(site, '/')).toEqual({ address: '/', left: null })
    expect(openedAt(site, '/', SIGNED_IN)).toEqual({ address: '/', left: `${APP}/` })
  })

  test('that screen is the one the app calls its first', () => {
    const paths = printed(
      `import { DASHBOARD_DEFAULT_SCREEN, DASHBOARD_SCREEN_PATHS } from '@/constants/dashboard'; import { DASHBOARD_HOME_PATH } from '@/constants/dashboard-gate'; console.log(JSON.stringify([DASHBOARD_SCREEN_PATHS[DASHBOARD_DEFAULT_SCREEN], DASHBOARD_HOME_PATH]))`,
      {},
      join(import.meta.dir, '../../../packages/app'),
    )
    expect(JSON.parse(paths)).toEqual(['/emails', '/emails'])
  })

  test('an app with no site address of its own, as on a server of one\'s own, names the public site', () => {
    const script = scriptFor({ VITE_PUBLIC_SURFACE: 'dashboard' })
    expect(leaves(script, '/docs/self-hosting')).toBe(`${PRODUCT_SITE_URL}/docs/self-hosting`)
    expect(leaves(script, '/')).toBe('/auth?next=%2F')
    expect(leaves(script, '/setup')).toBeNull()
  })
})

describe('an address made to lead away', () => {
  const AWAY = [
    '/dashboard//evil.example/sign-in',
    '/dashboard///evil.example',
    '/dashboard/\\evil.example/sign-in',
    '/dashboard/\\/evil.example?x=1#top',
    '/dashboard//evil.example%2F..',
  ]

  test('stays on the host it was opened on, or goes to the app, whichever page reads it', () => {
    const own = { VITE_PUBLIC_SURFACE: 'dashboard' }
    const script = scriptFor(own)
    const links = linksFor(own, AWAY)
    AWAY.forEach((address, index) => {
      for (const target of [leaves(script, address), leaves(script, address, SIGNED_IN), links[index]!]) {
        expect({ address, origin: new URL(target!, 'https://here.example').origin }).toEqual({ address, origin: 'https://here.example' })
        expect(target).toStartWith('/evil.example')
      }
    })
    const site = { VITE_PUBLIC_APP_URL: APP, VITE_PUBLIC_SITE_URL: SITE }
    const fromSite = scriptFor(site)
    for (const address of AWAY) expect(new URL(leaves(fromSite, address)!).origin).toBe(APP)
    for (const target of linksFor(site, AWAY)) expect(new URL(target!).origin).toBe(APP)
  })

  test('is not followed after a sign-in either', () => {
    const script = scriptFor({ VITE_PUBLIC_SURFACE: 'dashboard' })
    const first = leaves(script, `/auth?next=${encodeURIComponent('/dashboard//evil.example/sign-in')}`, SIGNED_IN)
    expect(first).toBe('/dashboard//evil.example/sign-in')
    expect(leaves(script, first!, SIGNED_IN)).toBe('/evil.example/sign-in')
  })
})

describe('the token a payment comes back with', () => {
  test('is out of the address before anything reads it, and the rest of the address stays', () => {
    const script = scriptFor({ VITE_PUBLIC_SURFACE: 'dashboard', VITE_PUBLIC_SITE_URL: SITE }, 'DASHBOARD_PREPAINT')
    expect(openedAt(script, '/settings?tab=billing&customer_session_token=polar_cst_1#plan', SIGNED_IN)).toEqual({
      address: '/settings?tab=billing#plan',
      left: null,
    })
    expect(openedAt(script, '/?workspace=ws_1&paid=1&customer_session_token=polar_cst_1&customer_session_token=2', SIGNED_IN)).toEqual({
      address: '/emails?workspace=ws_1&paid=1',
      left: null,
    })
    expect(openedAt(script, '/settings?customer_session_token=polar_cst_1')).toEqual({
      address: '/settings',
      left: '/auth?next=%2Fsettings',
    })
    expect(openedAt(script, '/emails?x=%20a&y=1', SIGNED_IN)).toEqual({ address: '/emails?x=%20a&y=1', left: null })
  })
})

describe('where a link followed inside a running app leads', () => {
  test('the app\'s root is the dashboard itself, and every other address has the page that hands a visitor over', () => {
    const routes: { index: boolean; path: string | null; file: string }[] = JSON.parse(
      printed(
        `import routes from ${JSON.stringify(APP_ROUTES_FILE)}; const flat = (list) => list.flatMap((entry) => [entry, ...flat(entry.children ?? [])]); console.log(JSON.stringify(flat(routes).map(({ index, path, file }) => ({ index: index === true, path: path ?? null, file }))))`,
        {},
        APP_FOLDER,
      ),
    )
    expect(routes.find((entry) => entry.path === '/*')).toBeDefined()
    expect(routes.find((entry) => entry.path === '/')?.file).toBe('dashboard/index.tsx')
    expect(routes.some((entry) => entry.index)).toBe(false)
  })

  test('from the app, a site address leaves for the site, an old dashboard address loses its prefix, and its own pages stay', () => {
    expect(
      linksFor({ VITE_PUBLIC_SURFACE: 'dashboard', VITE_PUBLIC_SITE_URL: SITE }, [
        '/docs/sending?x=1#send',
        '/dashboard/emails?x=1',
        '/emails',
        '/auth',
        '/',
        '/pricing',
      ]),
    ).toEqual([`${SITE}/docs/sending?x=1#send`, '/emails?x=1', null, null, null, `${SITE}/pricing`])
  })

  test('from the site, Sign in and every old dashboard address reach the app, and the site keeps its own', () => {
    expect(
      linksFor({ VITE_PUBLIC_APP_URL: APP, VITE_PUBLIC_SITE_URL: SITE }, [
        '/auth',
        '/dashboard/emails?x=1',
        '/pricing',
        '/',
        '/templates',
      ]),
    ).toEqual([`${APP}/auth`, `${APP}/emails?x=1`, null, null, null])
  })
})

describe('where the sidebar\'s logo leads', () => {
  test('on our cloud it leads from the dashboard\'s first page to the homepage, and to that page from every other', () => {
    const cloud = { VITE_PUBLIC_SURFACE: 'dashboard', VITE_PUBLIC_SITE_URL: SITE, VITE_PUBLIC_APP_URL: APP }
    expect(brandFor(cloud)).toEqual({ first: `${SITE}/?noredirect=1`, other: '/' })
  })

  test('on a server of one\'s own, which has no site, it leads to the dashboard\'s first page and stays in the app', () => {
    const own = { VITE_PUBLIC_SURFACE: 'dashboard' }
    expect(brandFor(own)).toEqual({ first: '/', other: '/' })
    expect(linksFor(own, ['/'])).toEqual([null])
  })
})
