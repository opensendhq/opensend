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

const scriptFor = (env: Record<string, string>): string => {
  const run = Bun.spawnSync(
    ['bun', '-e', `import { DASHBOARD_BOOT_REDIRECT } from ${JSON.stringify(ROOT_FILE)}; console.log(DASHBOARD_BOOT_REDIRECT)`],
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

describe('where a page goes before it is painted', () => {
  test('one app that serves both keeps every address, and only guards the dashboard', () => {
    const script = scriptFor({})
    expect(leaves(script, '/docs/sending')).toBeNull()
    expect(leaves(script, '/')).toBeNull()
    expect(leaves(script, '/', SIGNED_IN)).toBe('/dashboard')
    expect(leaves(script, '/?noredirect=1', SIGNED_IN)).toBeNull()
    expect(leaves(script, '/dashboard/emails?x=1')).toBe('/auth?next=%2Fdashboard%2Femails%3Fx%3D1')
    expect(leaves(script, '/dashboard/emails', SIGNED_IN)).toBeNull()
    expect(leaves(script, '/auth', SIGNED_IN)).toBe('/dashboard')
    expect(leaves(script, '/auth?next=/dashboard/domains', SIGNED_IN)).toBe('/dashboard/domains')
  })

  test('the site sends every dashboard address to the app, with its query and its fragment', () => {
    const script = scriptFor({ VITE_PUBLIC_APP_URL: APP, VITE_PUBLIC_SITE_URL: SITE })
    expect(leaves(script, '/dashboard/emails?x=1#top')).toBe(`${APP}/dashboard/emails?x=1#top`)
    expect(leaves(script, '/dashboard')).toBe(`${APP}/dashboard`)
    expect(leaves(script, '/auth')).toBe(`${APP}/auth`)
    expect(leaves(script, '/invitation?token=abc')).toBe(`${APP}/invitation?token=abc`)
    expect(leaves(script, '/setup')).toBe(`${APP}/setup`)
    expect(leaves(script, '/reset-password?token=abc')).toBe(`${APP}/reset-password?token=abc`)
    expect(leaves(script, '/', SIGNED_IN)).toBe(`${APP}/dashboard`)
    expect(leaves(script, '/?noredirect=1', SIGNED_IN)).toBeNull()
    expect(leaves(script, '/')).toBeNull()
    expect(leaves(script, '/docs/sending')).toBeNull()
    expect(leaves(script, '/dashboards')).toBeNull()
    expect(leaves(script, '/authors')).toBeNull()
  })

  test('the app sends every other address to the site, opens its root on the dashboard and guards it', () => {
    const script = scriptFor({ VITE_PUBLIC_SURFACE: 'dashboard', VITE_PUBLIC_SITE_URL: SITE })
    expect(leaves(script, '/')).toBe('/dashboard')
    expect(leaves(script, '/', SIGNED_IN)).toBe('/dashboard')
    expect(leaves(script, '/?noredirect=1', SIGNED_IN)).toBe(`${SITE}/?noredirect=1`)
    expect(leaves(script, '/docs/sending?x=1#send')).toBe(`${SITE}/docs/sending?x=1#send`)
    expect(leaves(script, '/pricing')).toBe(`${SITE}/pricing`)
    expect(leaves(script, '/dashboard/emails')).toBe('/auth?next=%2Fdashboard%2Femails')
    expect(leaves(script, '/dashboard/emails', SIGNED_IN)).toBeNull()
    expect(leaves(script, '/auth')).toBeNull()
    expect(leaves(script, '/auth', SIGNED_IN)).toBe('/dashboard')
  })

  test('an app with no site address of its own, as on a server of one\'s own, names the public site', () => {
    const script = scriptFor({ VITE_PUBLIC_SURFACE: 'dashboard' })
    expect(leaves(script, '/docs/self-hosting')).toBe(`${PRODUCT_SITE_URL}/docs/self-hosting`)
    expect(leaves(script, '/')).toBe('/dashboard')
    expect(leaves(script, '/setup')).toBeNull()
  })
})

describe('where a link followed inside a running app leads', () => {
  test('the app has a page at its own home address, the one that hands a visitor over', () => {
    const routes: { index: boolean; path: string | null; file: string }[] = JSON.parse(
      printed(
        `import routes from ${JSON.stringify(APP_ROUTES_FILE)}; console.log(JSON.stringify(routes.map(({ index, path, file }) => ({ index: index === true, path: path ?? null, file }))))`,
        {},
        APP_FOLDER,
      ),
    )
    const everythingElse = routes.find((entry) => entry.path === '/*')
    const home = routes.find((entry) => entry.index)
    expect(everythingElse).toBeDefined()
    expect(home?.file).toBe(everythingElse?.file)
  })

  test('from the app, the logo reaches the homepage and keeps the flag that holds a signed-in visitor there', () => {
    const [flagged, bare, docs, inside, signIn] = linksFor(
      { VITE_PUBLIC_SURFACE: 'dashboard', VITE_PUBLIC_SITE_URL: SITE },
      ['/?noredirect=1', '/', '/docs/sending?x=1#send', '/dashboard/emails', '/auth'],
    )
    expect(flagged).toBe(`${SITE}/?noredirect=1`)
    expect(bare).toBe('/dashboard')
    expect(docs).toBe(`${SITE}/docs/sending?x=1#send`)
    expect(inside).toBeNull()
    expect(signIn).toBeNull()
  })

  test('from the site, Sign in and every other dashboard address reach the app', () => {
    const [signIn, screen, pricing, home] = linksFor(
      { VITE_PUBLIC_APP_URL: APP, VITE_PUBLIC_SITE_URL: SITE },
      ['/auth', '/dashboard/emails?x=1', '/pricing', '/'],
    )
    expect(signIn).toBe(`${APP}/auth`)
    expect(screen).toBe(`${APP}/dashboard/emails?x=1`)
    expect(pricing).toBeNull()
    expect(home).toBeNull()
  })

  test('one app that serves both hands nothing over', () => {
    expect(linksFor({}, ['/auth', '/dashboard/emails', '/pricing', '/', '/?noredirect=1'])).toEqual([
      null,
      null,
      null,
      null,
      null,
    ])
  })
})

describe('where the sidebar\'s logo leads', () => {
  test('on our cloud it leads from the dashboard\'s first page to the homepage, and to that page from every other', () => {
    const cloud = { VITE_PUBLIC_SURFACE: 'dashboard', VITE_PUBLIC_SITE_URL: SITE, VITE_PUBLIC_APP_URL: APP }
    expect(brandFor({})).toEqual({ first: '/?noredirect=1', other: '/dashboard' })
    expect(brandFor(cloud)).toEqual({ first: '/?noredirect=1', other: '/dashboard' })
    expect(linksFor(cloud, ['/?noredirect=1'])).toEqual([`${SITE}/?noredirect=1`])
  })

  test('on a server of one\'s own, which has no site, it leads to the dashboard\'s first page and stays in the app', () => {
    const own = { VITE_PUBLIC_SURFACE: 'dashboard' }
    expect(brandFor(own)).toEqual({ first: '/dashboard', other: '/dashboard' })
    expect(linksFor(own, ['/dashboard'])).toEqual([null])
  })
})
