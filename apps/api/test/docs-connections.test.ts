import { describe, expect, setSystemTime, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DASHBOARD_ACCESS_SCOPES } from '#api/constants/dashboard'
import { DASHBOARD_IDEMPOTENCY_HEADER } from '#api/constants/dashboard-emails'
import {
  DASHBOARD_KEY_ACCESS,
  DASHBOARD_NAMESPACES,
  DASHBOARD_WEBHOOK_EVENTS,
} from '#api/constants/dashboard-sets'
import { DOCS_PATHS } from '#api/constants/docs-paths'
import { PRODUCT_API_URL } from '#api/constants/product-config'
import { valuesOf } from '#api/constants/sets'
import { dashboardMethods } from '#api/lib/dashboard/methods'

const APP = join(import.meta.dir, '../../../packages/app')
const GUIDE_FILE = join(APP, 'constants/docs-pages-connections.ts')
const NAV_FILE = join(APP, 'constants/docs-nav.ts')
const PAGES_FILE = join(APP, 'constants/docs-pages.ts')
const SETTINGS_FILE = join(APP, 'constants/dashboard-settings.tsx')
const INDEX_FILE = join(APP, 'constants/docs-index.generated.ts')
const RENDERED: string[] = JSON.parse(
  readFileSync(join(import.meta.dir, '../../web/prerender-routes.json'), 'utf8'),
)
const SITE = 'https://example.com'
const NAMED = /`([a-z]+(?:\.[a-z_]+)+)`/g
const LATE_SECONDS = 360

interface Delivery {
  headers: Record<string, string>
  body: string
  secret: string
}

interface Shown {
  path: string
  listed: boolean
  sections: { id: string; prose: string[] }[]
  js: string
  python: string
  request: string
  delivery: Delivery
  rows: { id: string; guide: string }[]
}

const shownWith = (env: Record<string, string>): Shown => {
  const code = [
    `import { DOCS_CONNECTIONS_CHECK_JS, DOCS_CONNECTIONS_CHECK_PYTHON, DOCS_CONNECTIONS_SEND_REQUEST, DOCS_PAGE_CONNECTIONS } from ${JSON.stringify(GUIDE_FILE)}`,
    `import { docsPagePath } from ${JSON.stringify(NAV_FILE)}`,
    `import { DOCS_PAGES } from ${JSON.stringify(PAGES_FILE)}`,
    `import { DASHBOARD_SETTINGS_CONNECTIONS } from ${JSON.stringify(SETTINGS_FILE)}`,
    `import { DOCS_INDEX } from ${JSON.stringify(INDEX_FILE)}`,
    "const prose = (block) => block.kind === 'text' || block.kind === 'note' ? [block.text] : block.kind === 'list' || block.kind === 'steps' ? block.items : block.kind === 'table' ? block.rows.flat() : []",
    'console.log(JSON.stringify({ path: docsPagePath(DOCS_PAGE_CONNECTIONS.slug), listed: DOCS_PAGES.includes(DOCS_PAGE_CONNECTIONS), sections: DOCS_PAGE_CONNECTIONS.sections.map((section) => ({ id: section.id, prose: section.blocks.flatMap(prose) })), js: DOCS_CONNECTIONS_CHECK_JS, python: DOCS_CONNECTIONS_CHECK_PYTHON, request: DOCS_CONNECTIONS_SEND_REQUEST, delivery: DOCS_INDEX.delivery, rows: DASHBOARD_SETTINGS_CONNECTIONS.map((row) => ({ id: row.id, guide: row.guide })) }))',
  ].join('\n')
  const run = Bun.spawnSync(['bun', '-e', code], {
    env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '', ...env },
    cwd: APP,
  })
  const out = run.stdout.toString().trim()
  if (run.exitCode !== 0 || out === '') throw new Error(run.stderr.toString())
  return JSON.parse(out)
}

const signedAt = (delivery: Delivery): number =>
  Number(/t=(\d+)/.exec(delivery.headers['opensend-signature'] ?? '')?.[1])

const methodNamed = (name: string) => dashboardMethods().find((method) => method.name === name)

const shown = shownWith({})

describe('the guide to connecting other tools', () => {
  test('is a page of the docs that the build renders, at the address of the registry', () => {
    expect(shown.path).toBe(DOCS_PATHS.CONNECTIONS)
    expect(shown.listed).toBe(true)
    expect(RENDERED).toContain(DOCS_PATHS.CONNECTIONS)
  })

  test('is what each connection of the settings opens, one section each, on the site', () => {
    const sections = shown.sections.map((section) => section.id)
    const guides = shown.rows.map((row) => row.guide)
    expect(new Set(guides).size).toBe(shown.rows.length)
    for (const guide of guides) {
      const [path, section] = guide.split('#')
      expect(path).toBe(DOCS_PATHS.CONNECTIONS)
      expect(sections).toContain(section ?? '')
    }
    const app = shownWith({ VITE_PUBLIC_SURFACE: 'dashboard', VITE_PUBLIC_SITE_URL: SITE })
    expect(app.rows.map((row) => row.guide)).toEqual(guides.map((guide) => `${SITE}${guide}`))
  })

  test('names only methods and events there are, and the access each method needs', () => {
    const named = [
      ...new Set(
        shown.sections.flatMap((section) =>
          section.prose.flatMap((text) => [...text.matchAll(NAMED)].map((match) => match[1] ?? '')),
        ),
      ),
    ]
    const namespaces: string[] = valuesOf(DASHBOARD_NAMESPACES)
    const methods = named.filter((name) => namespaces.includes(name.split('.')[0] ?? ''))
    const events = named.filter((name) => !methods.includes(name))
    expect(methods.length).toBeGreaterThan(5)
    expect(events.length).toBeGreaterThan(5)
    for (const name of methods) expect({ name, exists: Boolean(methodNamed(name)) }).toEqual({ name, exists: true })
    const webhookEvents: string[] = valuesOf(DASHBOARD_WEBHOOK_EVENTS)
    for (const name of events) expect({ name, event: webhookEvents.includes(name) }).toEqual({ name, event: true })

    const sending: string[] = [...DASHBOARD_ACCESS_SCOPES[DASHBOARD_KEY_ACCESS.SENDING]]
    expect(sending).toContain(methodNamed('emails.send')?.scope ?? '')
    for (const name of ['events.send', 'emails.get', 'emails.list', 'logs.list', 'metrics.get', 'metrics.inspect']) {
      const scope = methodNamed(name)?.scope ?? ''
      expect({ name, scope: scope !== '', sending: sending.includes(scope) }).toEqual({ name, scope: true, sending: false })
    }
  })

  test('prints the request of emails.send as the method takes it', () => {
    const method = methodNamed('emails.send')
    const [head = '', body = ''] = shown.request.split('\n\n')
    const lines = head.split('\n')
    expect(lines[0]).toBe(`${method?.http.method} ${PRODUCT_API_URL}${method?.http.path}`)
    expect(lines.some((line) => line.startsWith(`${DASHBOARD_IDEMPOTENCY_HEADER}: `))).toBe(true)
    expect(method?.input.safeParse(JSON.parse(body)).success).toBe(true)
  })

  test('checks a signature in JavaScript the way the API signs a delivery', () => {
    const { delivery } = shown
    const at = signedAt(delivery)
    const isSigned = new Function('require', `${shown.js}\nreturn isSigned`)(
      createRequire(import.meta.url),
    )
    const signature = delivery.headers['opensend-signature']
    try {
      setSystemTime(new Date(at * 1000))
      expect(isSigned(delivery.body, signature, delivery.secret)).toBe(true)
      expect(isSigned(`${delivery.body} `, signature, delivery.secret)).toBe(false)
      expect(isSigned(delivery.body, signature, `${delivery.secret}0`)).toBe(false)
      expect(isSigned(delivery.body, null, delivery.secret)).toBe(false)
      setSystemTime(new Date((at + LATE_SECONDS) * 1000))
      expect(isSigned(delivery.body, signature, delivery.secret)).toBe(false)
    } finally {
      setSystemTime()
    }
  })

  test.skipIf(!Bun.which('python3'))('checks a signature in Python the way the API signs a delivery', () => {
    const { delivery } = shown
    const at = signedAt(delivery)
    const folder = mkdtempSync(join(tmpdir(), 'docs-connections-'))
    try {
      const script = join(folder, 'check.py')
      const input = join(folder, 'delivery.json')
      writeFileSync(
        input,
        JSON.stringify({
          body: delivery.body,
          signature: delivery.headers['opensend-signature'],
          secret: delivery.secret,
          cases: [
            [delivery.body, delivery.secret, at],
            [`${delivery.body} `, delivery.secret, at],
            [delivery.body, `${delivery.secret}0`, at],
            [delivery.body, delivery.secret, at + LATE_SECONDS],
          ],
        }),
      )
      writeFileSync(
        script,
        [
          shown.python,
          '',
          'import json',
          'import sys',
          '',
          'given = json.load(open(sys.argv[1]))',
          'answers = []',
          'for body, secret, now in given["cases"]:',
          '    time.time = lambda now=now: now',
          '    answers.append(is_signed(body, given["signature"], secret))',
          'answers.append(is_signed(given["body"], None, given["secret"]))',
          'print(json.dumps(answers))',
        ].join('\n'),
      )
      const run = Bun.spawnSync(['python3', '-I', script, input])
      expect(run.stderr.toString()).toBe('')
      expect(JSON.parse(run.stdout.toString())).toEqual([true, false, false, false, false])
    } finally {
      rmSync(folder, { recursive: true, force: true })
    }
  })
})
